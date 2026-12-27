"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

import { DashboardShell, customerLinks } from "@/components/dashboard/dashboard-shell";
import { orderService } from "@/services/order.service";
import type { Order } from "@/types";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const FILTERS = [
  "all",
  "pending",
  "confirmed",
  "processing",
  "preparing",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

const CANCELLABLE = ["pending", "confirmed", "processing", "preparing"];

type OrderWithTotal = Order & { total?: number; totalAmount?: number; storeName?: string };

function extractOrders(response: unknown): OrderWithTotal[] {
  if (!response || typeof response !== "object") return [];
  const data = (response as { data?: unknown }).data;
  if (Array.isArray(data)) return data as OrderWithTotal[];
  if (data && typeof data === "object") {
    const nested = data as { orders?: unknown; items?: unknown };
    if (Array.isArray(nested.orders)) return nested.orders as OrderWithTotal[];
    if (Array.isArray(nested.items)) return nested.items as OrderWithTotal[];
  }
  return [];
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<OrderWithTotal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await orderService.listOrders();
      setOrders(extractOrders(response));
      setError("");
    } catch (loadError) {
      const message = getErrorMessage(loadError, "Could not load orders.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadOrders(); }, [loadOrders]);

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((order) => (order.status || "").toLowerCase() === filter);
  }, [orders, filter]);

  const handleCancel = async (orderId: string) => {
    try {
      await orderService.cancelOrder(orderId, "Cancelled by customer");
      toast.success("Order cancelled successfully.");
      await loadOrders();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not cancel order."));
    }
  };

  return (
    <DashboardShell role="customer" links={customerLinks} title="Customer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">My Orders</h1>
            <p className="mt-1 text-sm text-slate-500">Track and manage your grocery orders.</p>
          </div>
          <Button variant="outline" onClick={loadOrders} disabled={loading}>Refresh Orders</Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${filter === item ? "bg-[#16a34a] text-white" : "border bg-white text-slate-600 hover:bg-slate-50"}`}
            >
              {item.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border bg-white p-5">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              {error}
            </div>
          )}
          {loading ? (
            <p className="text-sm text-slate-500">Loading your orders...</p>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center">
              <h2 className="font-semibold text-slate-900">No orders found.</h2>
              <p className="mt-1 text-sm text-slate-500">Your placed orders will appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((order) => {
                const status = (order.status || "pending").toLowerCase();
                const canCancel = CANCELLABLE.includes(status);
                const amount = order.total ?? order.totalAmount ?? 0;
                const paymentMethod = order.paymentProvider === "cod" ? "Cash on Delivery" : order.paymentProvider;
                const isOpen = expandedId === order._id;
                const items = Array.isArray(order.items) ? order.items : [];
                return (
                  <div key={order._id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900">{order.orderNumber || `#${order._id.slice(-6)}`}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(order.createdAt)} • {items.length} items
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-right">
                          <p className="font-bold text-slate-900">{formatPrice(amount)}</p>
                          <p className="text-xs font-medium capitalize text-emerald-700">
                            {paymentMethod ? `${paymentMethod} • ` : ""}
                            Payment: {order.paymentStatus || "pending"} • {status.replace(/_/g, " ")}
                          </p>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={() => setExpandedId(isOpen ? null : order._id)}>
                          {isOpen ? "Hide details" : "View details"}
                        </Button>
                        <Link href={`/dashboard/customer/orders/${order._id}`} className="rounded-lg border px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                          Full details
                        </Link>
                        {canCancel && (
                          <Button type="button" variant="outline" size="sm" onClick={() => handleCancel(order._id)}>
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>

                    {isOpen && (
                      <div className="mt-4 border-t pt-4">
                        <div className="space-y-3">
                          {items.map((item, idx) => (
                            <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop"}
                                alt={item.name}
                                className="h-12 w-12 rounded-lg border object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                                <p className="text-xs text-slate-500">Qty: {item.quantity} × {formatPrice(item.unitPrice ?? 0)}</p>
                              </div>
                              <p className="text-sm font-semibold text-slate-900">{formatPrice(item.lineTotal ?? (item.quantity * (item.unitPrice ?? 0)))}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                          <p><span className="font-medium text-slate-800">Order ID:</span> {order.orderNumber || order._id}</p>
                          <p><span className="font-medium text-slate-800">Placed:</span> {formatDate(order.createdAt)}</p>
                          <p><span className="font-medium text-slate-800">Payment:</span> <span className="capitalize">{order.paymentStatus || "pending"}</span></p>
                          <p><span className="font-medium text-slate-800">Status:</span> <span className="capitalize">{status.replace(/_/g, " ")}</span></p>
                          {paymentMethod && <p><span className="font-medium text-slate-800">Payment method:</span> {paymentMethod}</p>}
                          {order.contactPhone && <p><span className="font-medium text-slate-800">Contact:</span> {order.contactPhone}</p>}
                          {typeof order.deliveryFee === 'number' && <p><span className="font-medium text-slate-800">Delivery fee:</span> {formatPrice(order.deliveryFee)}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
