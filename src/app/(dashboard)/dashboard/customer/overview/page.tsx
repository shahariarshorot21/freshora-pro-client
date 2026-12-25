
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  Truck,
  Sparkles,
} from "lucide-react";
import {
  DashboardShell,
  customerLinks,
} from "@/components/dashboard/dashboard-shell";
import { GroceryAssistantPanel } from "@/components/ai/grocery-assistant-panel";
import { useAuth } from "@/providers/auth-provider";
import { orderService } from "@/services/order.service";
import type { Order } from "@/types";
import { formatDate, formatPrice } from "@/lib/utils";

type StatFilter = "all" | "pending" | "completed" | "cancelled";

type OrderWithStore = Order & {
  storeName?: string;
};

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderWithStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatFilter>("all");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const res = await orderService.listOrders();

        if (active) {
          setOrders((res.data || []) as OrderWithStore[]);
        }
      } catch {
        if (active) setOrders([]);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = orders.length;

    const pending = orders.filter((o) =>
      ["pending", "processing"].includes(
        (o.status || "").toLowerCase()
      )
    ).length;

    const completed = orders.filter((o) =>
      ["delivered", "completed"].includes(
        (o.status || "").toLowerCase()
      )
    ).length;

    const cancelled = orders.filter((o) =>
      ["cancelled", "canceled"].includes(
        (o.status || "").toLowerCase()
      )
    ).length;

    return { total, pending, completed, cancelled };
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const list = orders.filter((o) => {
      const st = (o.status || "").toLowerCase();

      if (filter === "pending") {
        return ["pending", "processing"].includes(st);
      }

      if (filter === "completed") {
        return ["delivered", "completed"].includes(st);
      }

      if (filter === "cancelled") {
        return ["cancelled", "canceled"].includes(st);
      }

      return true;
    });

    return list.slice(0, 5);
  }, [orders, filter]);

  return (
    <DashboardShell role="customer" links={customerLinks} title="Customer">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-[#e7f6ec] via-[#f2faf4] to-[#d9f1e2] p-6 md:flex-row md:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0f3d24] md:text-3xl">
              Welcome back, {user?.name || "Customer"}!
            </h1>

            <p className="mt-1 text-sm text-emerald-900/75">
              Here&apos;s what&apos;s happening with your FresHora orders and shopping.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-2.5 shadow-2xs">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            <span className="text-sm font-semibold text-[#0f3d24]">
              Good Food, Good Mood
            </span>
          </div>
        </div>

        {/* Clickable 4 Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`flex items-center gap-4 rounded-2xl border bg-[#e6f7ed] p-5 text-left transition ${
              filter === "all"
                ? "ring-2 ring-emerald-600"
                : "border-emerald-200/60"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-xs font-medium text-slate-600">Total Orders</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`flex items-center gap-4 rounded-2xl border bg-[#fff4e5] p-5 text-left transition ${
              filter === "pending"
                ? "ring-2 ring-amber-500"
                : "border-amber-200/70"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.pending}</p>
              <p className="text-xs font-medium text-slate-600">Pending Orders</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFilter("completed")}
            className={`flex items-center gap-4 rounded-2xl border bg-[#e8f8f2] p-5 text-left transition ${
              filter === "completed"
                ? "ring-2 ring-teal-600"
                : "border-teal-200/70"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-500/15 text-teal-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.completed}</p>
              <p className="text-xs font-medium text-slate-600">Completed Orders</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFilter("cancelled")}
            className={`flex items-center gap-4 rounded-2xl border bg-[#fdecee] p-5 text-left transition ${
              filter === "cancelled"
                ? "ring-2 ring-rose-500"
                : "border-rose-200/70"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-600">
              <XCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.cancelled}</p>
              <p className="text-xs font-medium text-slate-600">Cancelled Orders</p>
            </div>
          </button>
        </div>

        <div className="grid gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            <div className="rounded-2xl border bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-emerald-700" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Recent Orders
                  </h2>
                </div>

                <Link
                  href="/dashboard/customer/orders"
                  className="text-sm font-semibold text-emerald-700 hover:underline"
                >
                  View All →
                </Link>
              </div>

              {loading ? (
                <p className="text-sm text-slate-500">Loading orders...</p>
              ) : visibleOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">
                  No orders in this category yet.{" "}
                  <Link
                    href="/shop"
                    className="font-semibold text-emerald-700 underline"
                  >
                    Shop now
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-xs font-semibold text-slate-500">
                        <th className="pb-3">Order #</th>
                        <th className="pb-3">Store Name</th>
                        <th className="pb-3">Order Date</th>
                        <th className="pb-3">Total Amount</th>
                        <th className="pb-3">Payment Status</th>
                        <th className="pb-3">Order Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {visibleOrders.map((order) => (
                        <tr key={order._id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 font-semibold text-slate-900">
                            {order.orderNumber || `#${order._id.slice(-4)}`}
                          </td>

                          <td className="py-3.5 text-slate-700">
                            {order.storeName || "FresHora Store"}
                          </td>

                          <td className="py-3.5 text-slate-600">
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="py-3.5 font-semibold text-slate-900">
                            {formatPrice((order as unknown as { total?: number; totalAmount?: number }).total ?? (order as unknown as { total?: number; totalAmount?: number }).totalAmount ?? 0)}
                          </td>

                          <td className="py-3.5 capitalize text-emerald-700">
                            {order.paymentStatus || "pending"}
                          </td>

                          <td className="py-3.5 capitalize text-slate-700">
                            {order.status || "pending"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-[#e7f7ec] to-[#d2f0dc] p-5">
                <div>
                  <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    Special Offer
                  </span>

                  <h3 className="mt-2.5 font-display text-2xl font-bold text-slate-900">
                    Up to 30% OFF
                  </h3>

                  <p className="mt-1 text-xs text-slate-700">
                    On Fresh Vegetables &amp; Fruits
                  </p>
                </div>

                <Link
                  href="/shop"
                  className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#16a34a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#15803d]"
                >
                  Shop Now →
                </Link>
              </div>

              <div className="flex items-center justify-between rounded-2xl border bg-white p-5">
                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Why Choose FresHora?
                  </h3>

                  <ul className="space-y-1.5 text-xs text-slate-600">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Fresh &amp; Quality Products
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Affordable Prices
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Fast Home Delivery
                    </li>
                  </ul>
                </div>

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Truck className="h-8 w-8" />
                </div>
              </div>
            </div>
          </div>

          <div className="xl:col-span-4">
            <GroceryAssistantPanel />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
