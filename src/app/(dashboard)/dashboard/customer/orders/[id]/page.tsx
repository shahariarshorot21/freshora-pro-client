"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardShell, customerLinks } from "@/components/dashboard/dashboard-shell";
import { orderService } from "@/services/order.service";
import type { Order } from "@/types";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";

export default function CustomerOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await orderService.getOrder(id);
        if (active) setOrder(res.data || null);
      } catch (err) {
        if (active) setError(getErrorMessage(err, "Could not load order details."));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  const addr = order?.deliveryAddress;

  return (
    <DashboardShell role="customer" links={customerLinks} title="Customer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/dashboard/customer/orders" className="text-xs font-medium text-emerald-700 hover:underline">← Back to My Orders</Link>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">Order Details</h1>
          </div>
          {order && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold capitalize text-emerald-800">
              {order.status} • Payment: {order.paymentStatus}
            </span>
          )}
        </div>

        <div className="rounded-2xl border bg-white p-5">
          {loading ? (
            <p className="text-sm text-slate-500">Loading order details...</p>
          ) : error ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-rose-600">{error}</p>
              <p className="mt-1 text-xs text-slate-500">You can only view your own orders.</p>
              <Link href="/dashboard/customer/orders" className="mt-4 inline-block rounded-full bg-[#16a34a] px-4 py-2 text-xs font-semibold text-white">My Orders</Link>
            </div>
          ) : !order ? (
            <p className="text-sm text-slate-500">Order not found.</p>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <p><span className="font-medium text-slate-800">Order ID:</span> {order.orderNumber || order._id}</p>
                <p><span className="font-medium text-slate-800">Order date:</span> {formatDate(order.createdAt)}</p>
                <p><span className="font-medium text-slate-800">Status:</span> <span className="capitalize">{order.status.replace(/_/g, " ")}</span></p>
                <p><span className="font-medium text-slate-800">Payment status:</span> <span className="capitalize">{order.paymentStatus}</span></p>
                {order.paymentProvider && (
                  <p>
                    <span className="font-medium text-slate-800">Payment method:</span>{" "}
                    {order.paymentProvider === "cod" ? "Cash on Delivery" : order.paymentProvider}
                  </p>
                )}
                {order.contactPhone && <p><span className="font-medium text-slate-800">Contact:</span> {order.contactPhone}</p>}
              </div>

              <div className="border-t pt-4">
                <h2 className="font-semibold text-slate-900">Products</h2>
                <div className="mt-3 space-y-3">
                  {(order.items || []).map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="flex items-center gap-3 rounded-xl border p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=160&h=160&fit=crop"} alt={item.name} className="h-14 w-14 rounded-lg border object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">Qty: {item.quantity} × {formatPrice(item.unitPrice ?? 0)}</p>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">{formatPrice(item.lineTotal ?? item.quantity * (item.unitPrice ?? 0))}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="ml-auto max-w-xs space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatPrice(order.subtotal ?? 0)}</span></div>
                  <div className="flex justify-between text-slate-600"><span>Delivery fee</span><span>{formatPrice(order.deliveryFee ?? 0)}</span></div>
                  {Boolean(order.discount) && <div className="flex justify-between text-slate-600"><span>Discount</span><span>-{formatPrice(order.discount ?? 0)}</span></div>}
                  <div className="flex justify-between border-t pt-2 text-base font-bold text-slate-900"><span>Total</span><span>{formatPrice(order.total ?? 0)}</span></div>
                </div>
              </div>

              {addr && (
                <div className="border-t pt-4 text-sm text-slate-600">
                  <h2 className="font-semibold text-slate-900">Delivery information</h2>
                  <p className="mt-2">{addr.fullName} {addr.phone ? `• ${addr.phone}` : ""}</p>
                  <p>{[addr.line1, addr.line2, addr.city, addr.state, addr.postalCode, addr.country].filter(Boolean).join(", ")}</p>
                  {order.note && <p className="mt-2"><span className="font-medium text-slate-800">Note:</span> {order.note}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
