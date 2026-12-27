"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import {
  DashboardShell,
  customerLinks,
} from "@/components/dashboard/dashboard-shell";
import { useCart } from "@/providers/cart-provider";
import { useAuth } from "@/providers/auth-provider";
import { STORAGE_KEYS } from "@/lib/config";
import { formatPrice, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function CustomerCartPage() {
  const router = useRouter();
  const { user } = useAuth();

  const { items, count, updateQty, removeItem, clearCart, loading } = useCart();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(getLocalDate);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    setSelectedIds((previous) => {
      const availableIds = new Set(items.map((item) => item.productId));

      const validPrevious = previous.filter((id) => availableIds.has(id));

      const newIds = items
        .filter((item) => !previous.includes(item.productId))
        .map((item) => item.productId);

      return [...validPrevious, ...newIds];
    });
  }, [items]);

  useEffect(() => {
    const defaultAddress = user?.addresses?.find((address) => address.isDefault)
      ?? user?.addresses?.[0];

    if (user?.name) {
      setContactName((previous) => previous || user.name);
    }

    if (defaultAddress) {
      setContactName((previous) => previous || defaultAddress.fullName || user?.name || "");
      setContactPhone((previous) => previous || defaultAddress.phone || user?.phone || "");
      setDeliveryAddress((previous) => {
        if (previous) return previous;
        return [
          defaultAddress.line1,
          defaultAddress.line2,
          defaultAddress.city,
          defaultAddress.state,
          defaultAddress.postalCode,
          defaultAddress.country,
        ].filter(Boolean).join(", ");
      });
    } else if (user?.phone) {
      setContactPhone((previous) => previous || user.phone || "");
    }
  }, [user]);

  const toggleSelect = (productId: string) => {
    setSelectedIds((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId],
    );
  };

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.includes(item.productId)),
    [items, selectedIds],
  );

  const selectedSubtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [selectedItems],
  );

  const deliveryFee = selectedItems.length > 0 ? 50 : 0;
  const grandTotal = selectedSubtotal + deliveryFee;

  const handlePlaceOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (selectedItems.length === 0) {
      toast.error("Please select at least one item.");
      return;
    }

    if (!contactName.trim() || !contactPhone.trim()) {
      toast.error("Please enter your contact information.");
      return;
    }

    if (!deliveryAddress.trim()) {
      toast.error("Please enter your delivery address.");
      return;
    }

    if (deliveryDate < getLocalDate()) {
      toast.error("Delivery date cannot be in the past.");
      return;
    }

    window.sessionStorage.setItem(
      STORAGE_KEYS.checkoutDraft,
      JSON.stringify({
        selectedIds: selectedItems.map((item) => item.productId),
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        note: note.trim(),
      }),
    );
    router.push("/dashboard/customer/checkout");
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      toast.success("Cart cleared successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not clear cart."));
    }
  };

  return (
    <DashboardShell role="customer" links={customerLinks} title="Customer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to shop
            </Link>

            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              My Cart
            </h1>

            <p className="text-xs text-slate-500">
              {selectedItems.length} of {count} item(s) selected to order.
            </p>
          </div>

          {items.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClearCart}
              disabled={loading}
            >
              Clear cart
            </Button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border bg-white p-12 text-center">
            <ShoppingBag className="h-10 w-10 text-emerald-700" />

            <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
              Your cart is empty
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add fresh groceries from the shop to see them here.
            </p>

            <Link
              href="/shop"
              className="mt-4 rounded-full bg-[#16a34a] px-5 py-2 text-sm font-semibold text-white hover:bg-[#15803d]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Cart Items */}
            <div className="space-y-3 lg:col-span-7">
              {items.map((item) => {
                const isSelected = selectedIds.includes(item.productId);

                return (
                  <div
                    key={item.productId}
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-4 transition ${
                      isSelected
                        ? "border-emerald-500 ring-1 ring-emerald-500/30"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(item.productId)}
                        className="h-4 w-4 accent-[#16a34a]"
                        aria-label={`Select ${item.name}`}
                      />

                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={56}
                          height={56}
                          unoptimized
                          className="h-14 w-14 rounded-xl border object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-xs font-semibold text-emerald-700">
                          {item.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {item.storeName || "FresHora Store"}
                          {item.unit ? ` · ${item.unit}` : ""}
                        </p>

                        <p className="text-xs font-medium text-emerald-700">
                          {formatPrice(item.unitPrice)} each
                        </p>
                        {typeof item.stock === "number" &&
                          item.quantity >= item.stock && (
                            <p className="text-[11px] text-amber-700">
                              Maximum available stock reached
                            </p>
                          )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded-xl border">
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.productId, item.quantity - 1)
                          }
                          disabled={loading}
                          className="p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <span className="min-w-8 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.productId, item.quantity + 1)
                          }
                          disabled={
                            loading ||
                            (typeof item.stock === "number" &&
                              item.quantity >= item.stock)
                          }
                          className="p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="w-20 text-right font-bold text-slate-900">
                        {formatPrice(item.lineTotal)}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        disabled={loading}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Delivery Details & Checkout */}
            <form
              onSubmit={handlePlaceOrder}
              className="h-fit space-y-4 rounded-2xl border bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Delivery details
              </h2>

              <div className="space-y-1.5">
                <Label htmlFor="contactName">Contact name</Label>

                <Input
                  id="contactName"
                  required
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contactPhone">Contact phone</Label>

                <Input
                  id="contactPhone"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(event) => setContactPhone(event.target.value)}
                  placeholder="+880 1700-000000"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="deliveryDate">Delivery date</Label>

                <Input
                  id="deliveryDate"
                  type="date"
                  min={getLocalDate()}
                  required
                  value={deliveryDate}
                  onChange={(event) => setDeliveryDate(event.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="deliveryAddress">Delivery address</Label>

                <Input
                  id="deliveryAddress"
                  required
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                  placeholder="House, Road, Area, City"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="note">Order details (optional)</Label>

                <Textarea
                  id="note"
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Delivery notes or special requests..."
                />
              </div>

              <div className="space-y-1.5 border-t pt-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({selectedItems.length})</span>
                  <span>{formatPrice(selectedSubtotal)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Delivery fee</span>
                  <span>{formatPrice(deliveryFee)}</span>
                </div>

                <div className="flex justify-between pt-1 text-base font-bold text-slate-900">
                  <span>Total</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || selectedItems.length === 0}
                className="w-full bg-[#16a34a] hover:bg-[#15803d]"
              >
                Continue to Checkout · {formatPrice(grandTotal)}
              </Button>
            </form>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
