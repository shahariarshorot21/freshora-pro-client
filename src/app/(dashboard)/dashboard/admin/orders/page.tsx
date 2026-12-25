"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell, adminLinks } from "@/components/dashboard/dashboard-shell";
import { orderService } from "@/services/order.service";
import type { Order } from "@/types";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";

const STATUSES = ["confirmed", "processing", "ready_for_delivery", "out_for_delivery", "delivered"];
type OrderRow = Order & { totalAmount?: number };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const res = await orderService.listOrders({ limit: 100 });
      setOrders((res.data || []) as OrderRow[]);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not load orders."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const handleStatusChange = async (orderId: string, status: string) => {
    try {
      await orderService.updateStatus(orderId, status);
      toast.success(`Order updated to ${status}.`);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update order."));
    }
  };

  return (
    <DashboardShell role="admin" links={adminLinks} title="Admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Orders</h1>
            <p className="mt-1 text-sm text-slate-500">View and manage customer orders across all stores.</p>
          </div>
          <button type="button" onClick={load} className="rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Refresh</button>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          {loading ? <p className="text-sm text-slate-500">Loading orders...</p> : orders.length === 0 ? <p className="text-sm text-slate-500">No orders found.</p> : (
            <div className="space-y-3">
              {orders.map((order) => {
                const amount = order.total ?? order.totalAmount ?? 0;
                const address = order.deliveryAddress as { fullName?: string; phone?: string } | undefined;
                const customerName = order.customer?.name || address?.fullName || "Customer";
                const customerEmail = order.customer?.email;
                const customerPhone = order.customer?.phone || order.contactPhone || address?.phone;
                return (
                  <div key={order._id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900">{order.orderNumber || `#${order._id.slice(-6)}`}</p>
                        <p className="text-xs text-slate-500">{formatDate(order.createdAt)} • {(order.items || []).length} items • {customerName}{customerEmail ? ` (${customerEmail})` : ""}{customerPhone ? ` • ${customerPhone}` : ""}</p>
                        <p className="mt-1 text-xs capitalize text-slate-500">Payment: {order.paymentStatus || "pending"} • Order: {order.status}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-slate-900">{formatPrice(amount)}</p>
                        <select
                          value={STATUSES.includes(order.status) ? order.status : "confirmed"}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className="rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold capitalize"
                        >
                          {!STATUSES.includes(order.status) && <option value={order.status}>{order.status}</option>}
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-slate-600">
                      {(order.items || []).map((item, idx) => (
                        <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop"} alt={item.name} className="h-9 w-9 rounded-lg border object-cover" />
                          <span className="truncate">{item.name} <span className="text-slate-500">x{item.quantity} @ {formatPrice(item.unitPrice)}</span></span>
                          <span className="ml-auto font-medium text-slate-900">{formatPrice(item.lineTotal ?? item.quantity * (item.unitPrice ?? 0))}</span>
                        </div>
                      ))}
                    </div>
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
