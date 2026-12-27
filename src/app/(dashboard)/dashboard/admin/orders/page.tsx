"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell, adminLinks } from "@/components/dashboard/dashboard-shell";
import { orderService } from "@/services/order.service";
import type { Order } from "@/types";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";

const STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "preparing",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
];

type OrderRow = Order & { totalAmount?: number };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await orderService.listOrders({ limit: 100 });
      setOrders((res.data || []) as OrderRow[]);
      setError("");
    } catch (loadError) {
      const message = getErrorMessage(loadError, "Could not load orders.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStatusChange = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      await orderService.updateStatus(orderId, status);
      toast.success(`Order updated to ${status.replace(/_/g, " ")}.`);
      await load();
    } catch (updateError) {
      toast.error(getErrorMessage(updateError, "Could not update order."));
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    if (statusFilter === "active") {
      return orders.filter((o) => !["delivered", "cancelled"].includes(o.status));
    }
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const codCashDue = orders
    .filter((o) => o.paymentProvider === "cod" && o.paymentStatus === "pending" && o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total ?? o.totalAmount ?? 0), 0);

  return (
    <DashboardShell role="admin" links={adminLinks} title="Admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Orders</h1>
            <p className="mt-1 text-sm text-slate-500">View and manage customer orders across all stores.</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Total orders</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900">{orders.length}</p>
          </div>
          <div className="rounded-2xl border bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Active orders</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900">
              {orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4">
            <p className="text-xs font-medium text-amber-800">COD cash to collect</p>
            <p className="mt-1 font-display text-xl font-bold text-amber-900">{formatPrice(codCashDue)}</p>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-800">
              {visibleOrders.length} {visibleOrders.length === 1 ? "order" : "orders"}
            </p>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter orders by status"
              className="rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-sm text-slate-500">Loading orders...</p>
          ) : visibleOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders found.</p>
          ) : (
            <div className="space-y-3">
              {visibleOrders.map((order) => {
                const amount = order.total ?? order.totalAmount ?? 0;
                const address = order.deliveryAddress as { fullName?: string; phone?: string } | undefined;
                const customerName = order.customer?.name || address?.fullName || "Customer";
                const customerEmail = order.customer?.email;
                const customerPhone = order.customer?.phone || order.contactPhone || address?.phone;
                const finalized = order.status === "delivered" || order.status === "cancelled";
                return (
                  <div key={order._id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900">{order.orderNumber || `#${order._id.slice(-6)}`}</p>
                        <p className="text-xs text-slate-500">
                          {formatDate(order.createdAt)} • {(order.items || []).length} items • {customerName}
                          {customerEmail ? ` (${customerEmail})` : ""}
                          {customerPhone ? ` • ${customerPhone}` : ""}
                        </p>
                        <p className="mt-1 text-xs capitalize text-slate-500">
                          {order.paymentProvider === "cod" ? "Cash on Delivery" : order.paymentProvider || "Gateway"} •
                          Payment: {order.paymentStatus || "pending"} • Order: {order.status.replace(/_/g, " ")}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-slate-900">{formatPrice(amount)}</p>
                        <select
                          value={STATUSES.includes(order.status) ? order.status : "confirmed"}
                          disabled={finalized || updatingId === order._id}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          aria-label={`Status for order ${order.orderNumber || order._id}`}
                          className="rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold capitalize disabled:bg-slate-50 disabled:text-slate-400"
                        >
                          {!STATUSES.includes(order.status) && <option value={order.status}>{order.status}</option>}
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, " ")}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-slate-600">
                      {(order.items || []).map((item, idx) => (
                        <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop"}
                            alt={item.name}
                            className="h-9 w-9 rounded-lg border object-cover"
                          />
                          <span className="truncate">
                            {item.name}{" "}
                            <span className="text-slate-500">x{item.quantity} @ {formatPrice(item.unitPrice)}</span>
                          </span>
                          <span className="ml-auto font-medium text-slate-900">
                            {formatPrice(item.lineTotal ?? item.quantity * (item.unitPrice ?? 0))}
                          </span>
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
