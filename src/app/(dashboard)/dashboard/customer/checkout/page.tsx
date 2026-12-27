"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";

import {
  DashboardShell,
  customerLinks,
} from "@/components/dashboard/dashboard-shell";
import { useCart } from "@/providers/cart-provider";
import { orderService } from "@/services/order.service";
import { STORAGE_KEYS } from "@/lib/config";
import { formatPrice, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Cart } from "@/types";

type Provider = "cod" | "stripe" | "sslcommerz";

type CheckoutDraft = {
  selectedIds?: string[];
  contactName?: string;
  contactPhone?: string;
  deliveryDate?: string;
  deliveryAddress?: string;
  note?: string;
};

type DemoCheckoutState = {
  checkoutUrl: string;
  orderNumber?: string;
  total: number;
  provider: Provider;
  itemSummary: string;
};

const PROVIDER_LABELS: Record<Provider, string> = {
  cod: "Cash on Delivery",
  sslcommerz: "SSLCommerz",
  stripe: "Stripe",
};

const EMPTY_CART: Cart = { items: [], subtotal: 0, deliveryFee: 0, total: 0 };

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function CustomerCheckoutPage() {
  const { clear, refresh } = useCart();
  const router = useRouter();

  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [draft, setDraft] = useState<CheckoutDraft>({});
  const [providers, setProviders] = useState<Provider[]>([]);
  const [provider, setProvider] = useState<Provider | null>(null);

  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(getLocalDate);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoModal, setDemoModal] = useState<DemoCheckoutState | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cartRes, providerRes] = await Promise.all([
          orderService.getCart(),
          orderService.paymentProviders(),
        ]);
        if (!active) return;

        setCart(cartRes.data || EMPTY_CART);
        const available = (providerRes.data?.providers || []).filter(
          (item): item is Provider =>
            item === "cod" || item === "stripe" || item === "sslcommerz",
        );
        setProviders(available);
        if (available.length > 0) setProvider(available[0]);

        let saved: CheckoutDraft = {};
        try {
          const raw = window.sessionStorage.getItem(STORAGE_KEYS.checkoutDraft);
          if (raw) saved = JSON.parse(raw) as CheckoutDraft;
        } catch {
          // Ignore a malformed or stale checkout draft.
        }
        setDraft(saved);
        setContactName(saved.contactName || "");
        setContactPhone(saved.contactPhone || "");
        setDeliveryDate(saved.deliveryDate || getLocalDate());
        setDeliveryAddress(saved.deliveryAddress || "");
        setNote(saved.note || "");
      } catch (err) {
        if (active) setError(getErrorMessage(err, "Could not load checkout details."));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const selectedItems = useMemo(() => {
    const ids = Array.isArray(draft.selectedIds) ? draft.selectedIds : null;
    if (!ids || ids.length === 0) return cart.items;
    const selected = new Set(ids);
    return cart.items.filter((item) => selected.has(item.productId));
  }, [cart.items, draft.selectedIds]);

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [selectedItems],
  );
  const deliveryFee = selectedItems.length > 0
    ? (selectedItems.length === cart.items.length ? cart.deliveryFee : cart.deliveryFee || 50)
    : 0;
  const total = subtotal + deliveryFee;

  const handlePay = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (selectedItems.length === 0) {
      toast.error("There are no items to check out.");
      return;
    }

    if (!provider || !providers.includes(provider)) {
      toast.error("Please choose a payment method.");
      return;
    }

    if (!contactName.trim() || !contactPhone.trim() || !deliveryAddress.trim()) {
      toast.error("Please complete your contact and delivery details.");
      return;
    }

    if (deliveryDate < getLocalDate()) {
      toast.error("Delivery date cannot be in the past.");
      return;
    }

    setSubmitting(true);
    try {
      // Only selected product ids are sent; all prices and totals are recomputed server-side.
      const response = await orderService.checkout({
        deliveryAddress: {
          fullName: contactName.trim(),
          phone: contactPhone.trim(),
          line1: deliveryAddress.trim(),
          city: "Dhaka",
          postalCode: "0000",
          country: "Bangladesh",
        },
        contactPhone: contactPhone.trim(),
        note: note.trim()
          ? `${note.trim()} (Preferred delivery date: ${deliveryDate})`
          : `Preferred delivery date: ${deliveryDate}`,
        productIds: selectedItems.map((item) => item.productId),
        paymentProvider: provider,
      });

      const checkoutUrl = response.data?.checkoutUrl;
      if (typeof checkoutUrl !== "string" || !checkoutUrl.trim()) {
        throw new Error("The server did not return a checkout destination.");
      }

      const serverOrder = response.data?.order as { orderNumber?: string; total?: number } | undefined;

      window.sessionStorage.removeItem(STORAGE_KEYS.checkoutDraft);
      clear();
      await refresh();

      if (provider === "cod") {
        toast.success(
          serverOrder?.orderNumber
            ? `Order #${serverOrder.orderNumber} placed. Pay on delivery.`
            : "Order placed. Pay on delivery."
        );
        router.push("/dashboard/customer/orders");
        return;
      }

      const itemSummary =
        selectedItems.length === 1
          ? selectedItems[0].name
          : `${selectedItems[0]?.name || "Items"} + ${selectedItems.length - 1} more`;

      // Open the demo checkout confirmation screen before redirecting to Stripe/gateway.
      setDemoModal({
        checkoutUrl,
        orderNumber: serverOrder?.orderNumber,
        total: typeof serverOrder?.total === "number" ? serverOrder.total : total,
        provider,
        itemSummary,
      });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not place your order."));
    } finally {
      setSubmitting(false);
    }
  };

  const proceedToGateway = () => {
    if (!demoModal?.checkoutUrl) return;
    window.location.assign(demoModal.checkoutUrl);
  };

  return (
    <DashboardShell role="customer" links={customerLinks} title="Customer">
      <div className="space-y-6">
        <div>
          <Link
            href="/dashboard/customer/cart"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to cart
          </Link>

          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Checkout
          </h1>

          <p className="text-xs text-slate-500">
            Review your delivery details and choose how you would like to pay.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-sm text-slate-500">
            Loading checkout details...
          </div>
        ) : error ? (
          <div className="rounded-2xl border bg-white p-10 text-center">
            <p className="text-sm text-rose-600">{error}</p>
            <Link
              href="/dashboard/customer/cart"
              className="mt-4 inline-block rounded-full bg-[#16a34a] px-5 py-2 text-sm font-semibold text-white hover:bg-[#15803d]"
            >
              Return to cart
            </Link>
          </div>
        ) : selectedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border bg-white p-12 text-center">
            <ShoppingBag className="h-10 w-10 text-emerald-700" />
            <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
              No items selected
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select items in your cart before checking out.
            </p>
            <Link
              href="/dashboard/customer/cart"
              className="mt-4 rounded-full bg-[#16a34a] px-5 py-2 text-sm font-semibold text-white hover:bg-[#15803d]"
            >
              Go to Cart
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handlePay}
              className="h-fit space-y-4 rounded-2xl border bg-white p-6 lg:col-span-7"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Delivery details
              </h2>

              <div className="space-y-1.5">
                <Label htmlFor="checkoutName">Contact name</Label>
                <Input
                  id="checkoutName"
                  required
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkoutPhone">Contact phone</Label>
                <Input
                  id="checkoutPhone"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(event) => setContactPhone(event.target.value)}
                  placeholder="+880 1700-000000"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkoutDate">Delivery date</Label>
                <Input
                  id="checkoutDate"
                  type="date"
                  min={getLocalDate()}
                  required
                  value={deliveryDate}
                  onChange={(event) => setDeliveryDate(event.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkoutAddress">Delivery address</Label>
                <Input
                  id="checkoutAddress"
                  required
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                  placeholder="House, Road, Area, City"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkoutNote">Order details (optional)</Label>
                <Textarea
                  id="checkoutNote"
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Delivery notes or special requests..."
                />
              </div>

              <div className="space-y-2 border-t pt-4">
                <Label>Payment method</Label>

                {providers.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    No payment method is currently available. Please contact support before placing an order.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {providers.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setProvider(item)}
                        disabled={submitting}
                        aria-pressed={provider === item}
                        className={`rounded-xl border py-2.5 text-xs font-semibold ${
                          provider === item
                            ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                            : "text-slate-600"
                        }`}
                      >
                        {PROVIDER_LABELS[item]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                disabled={submitting || providers.length === 0}
                className="w-full bg-[#16a34a] hover:bg-[#15803d]"
              >
                {submitting
                  ? "Creating order..."
                  : provider === "cod"
                    ? `Place Order · ${formatPrice(total)}`
                    : `Order Now · ${formatPrice(total)}`}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                {provider === "cod"
                  ? "Pay cash to the courier when your groceries arrive."
                  : `Review demo checkout first, then continue to ${provider ? PROVIDER_LABELS[provider] : "payment"}.`}
              </p>
            </form>

            <div className="h-fit space-y-3 rounded-2xl border bg-white p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Order Summary
              </h2>

              <div className="space-y-3">
                {selectedItems.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Qty {item.quantity} · {formatPrice(item.unitPrice)} each
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold text-slate-900">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t pt-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery fee</span>
                  <span>{formatPrice(deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-1 text-base font-bold text-slate-900">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {deliveryDate && (
                <p className="border-t pt-3 text-xs text-slate-500">
                  Preferred delivery date: {deliveryDate}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {demoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  TEST MODE
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
                  Secure demo checkout
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDemoModal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border bg-emerald-50/60 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-emerald-950">Demo payment</p>
                  <p className="text-xs text-emerald-700">
                    Next step redirects to {PROVIDER_LABELS[demoModal.provider]}
                  </p>
                </div>
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  {PROVIDER_LABELS[demoModal.provider].toUpperCase()}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {demoModal.itemSummary}
                  </p>
                  <p className="text-xs text-slate-500">
                    {contactName || "Customer"} · Delivery {deliveryDate}
                    {demoModal.orderNumber ? ` · #${demoModal.orderNumber}` : ""}
                  </p>
                </div>
                <p className="ml-3 shrink-0 text-base font-bold text-slate-900">
                  {formatPrice(demoModal.total)}
                </p>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 p-5 text-white">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-emerald-200/80">
                  <span>Demo Card</span>
                  <span className="font-bold text-white">VISA</span>
                </div>
                <p className="mt-6 font-mono text-lg tracking-[0.22em]">
                  •••• •••• •••• 4242
                </p>
                <div className="mt-5 flex items-center justify-between text-xs text-emerald-100/80">
                  <span>{contactName || "CARDHOLDER"}</span>
                  <span>12/30</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <Button
                type="button"
                onClick={proceedToGateway}
                className="h-11 w-full bg-[#16a34a] text-sm font-semibold hover:bg-[#15803d]"
              >
                Pay {formatPrice(demoModal.total)} →
              </Button>
              <button
                type="button"
                onClick={() => setDemoModal(null)}
                className="w-full py-1.5 text-center text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Back to order details
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}