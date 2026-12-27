"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  ShoppingBag,
  Boxes,
  ShoppingCart,
  Clock,
  CheckCircle2,
  Wallet,
  Plus,
  PackagePlus,
  ClipboardList,
  CreditCard,
  Activity,
} from "lucide-react";
import {
  DashboardShell,
  adminLinks,
} from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/providers/auth-provider";
import { dashboardService } from "@/services/dashboard.service";
import { orderService } from "@/services/order.service";
import { formatDate, formatPrice } from "@/lib/utils";

interface AdminDashboardPayload {
  users?: { total?: number; byRole?: Record<string, number> };
  stores?: { total?: number; active?: number };
  products?: { total?: number; lowStock?: number };
  orders?: {
    total?: number;
    pending?: number;
    delivered?: number;
    cancelled?: number;
    codPendingOrders?: number;
    codPendingAmount?: number;
    byStatus?: Record<string, number>;
  };
  revenue?: { grossRevenue?: number; averageOrderValue?: number; orders?: number };
  sales?: Array<{ date?: string; orders?: number }>;
  monthlySales?: Array<{ month?: string; orders?: number; revenue?: number }>;
  recentOrders?: Array<{
    _id: string;
    orderNumber?: string;
    storeName?: string;
    createdAt?: string;
    total?: number;
    totalAmount?: number;
    paymentStatus?: string;
    status?: string;
    deliveryAddress?: { fullName?: string };
  }>;
}

interface TransactionRow {
  _id: string;
  orderNumber?: string;
  customerName?: string;
  amount?: number;
  status?: string;
  createdAt?: string;
}

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState<AdminDashboardPayload | null>(null);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [dashRes, txRes] = await Promise.all([
          dashboardService.admin().catch(() => null),
          orderService.transactions().catch(() => null),
        ]);
        if (!active) return;
        setData((dashRes?.data || null) as AdminDashboardPayload | null);
        const txList = Array.isArray(txRes?.data) ? txRes.data : [];
        setTransactions(txList as unknown as TransactionRow[]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const byRole = data?.users?.byRole || {};
    const totalCustomers = Number(byRole.customer ?? 0);
    const totalManagers = Number(byRole.store_manager ?? 0);
    const totalStores = Number(data?.stores?.total ?? 0);
    const totalProducts = Number(data?.products?.total ?? 0);
    const recentOrders = data?.recentOrders || [];

    const totalOrders = Number(data?.orders?.total ?? data?.revenue?.orders ?? 0);
    const pendingOrders = Number(data?.orders?.pending ?? 0);
    const deliveredOrders = Number(data?.orders?.delivered ?? 0);
    const cancelledOrders = Number(data?.orders?.cancelled ?? 0);
    const totalRevenue = Number(data?.revenue?.grossRevenue ?? 0);

    return {
      totalCustomers,
      totalManagers,
      totalStores,
      totalProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      totalRevenue,
      recentOrders,
    };
  }, [data]);

  const monthlySales = data?.monthlySales || [];
  const maxMonthlyRevenue = Math.max(1, ...monthlySales.map((m) => Number(m.revenue ?? 0)));
  const months = monthlySales.map((m) => {
    const [year, month] = (m.month || "").split("-");
    const label = month
      ? new Date(Number(year), Number(month) - 1, 1).toLocaleString("en-US", { month: "short" })
      : m.month || "";
    return {
      label,
      revenue: Number(m.revenue ?? 0),
      orders: Number(m.orders ?? 0),
      value: Math.round((Number(m.revenue ?? 0) / maxMonthlyRevenue) * 100),
    };
  });

  const totalAnalytics = Math.max(
    1,
    metrics.deliveredOrders + metrics.pendingOrders + metrics.cancelledOrders,
  );
  const deliveredPct = Math.round(
    (metrics.deliveredOrders / totalAnalytics) * 100,
  );
  const pendingPct = Math.round((metrics.pendingOrders / totalAnalytics) * 100);
  const cancelledPct = Math.max(0, 100 - deliveredPct - pendingPct);

  return (
    <DashboardShell role="admin" links={adminLinks} title="Admin">
      <div className="space-y-6">
        {/* Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-[#e7f6ec] via-[#f2faf4] to-[#d9f1e2] p-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0f3d24]">
              Welcome back, {user?.name || "Admin"}!
            </h1>
            <p className="text-sm text-emerald-900/75">
              Here&apos;s an overview of your FresHora platform activity.
            </p>
          </div>
          {user?.email && (
            <div className="rounded-xl bg-white/85 px-4 py-2 text-xs font-semibold text-[#0f5132]">
              {user.email}
            </div>
          )}
        </div>

        {/* 8 Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-sky-200/70 bg-[#eaf5ff] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-600/15 text-sky-700">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {metrics.totalCustomers}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Customers
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                Registered accounts
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/admin/managers"
            className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/70 bg-[#e6f7ed] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {metrics.totalManagers}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Store Managers
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                ↑ Manage →
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3.5 rounded-2xl border border-violet-200/70 bg-[#f3efff] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-600/15 text-violet-700">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {metrics.totalStores}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Stores
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                {data?.stores?.active ?? 0} active stores
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-sky-200/70 bg-[#eaf6ff] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-600/15 text-sky-700">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {metrics.totalProducts}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Products
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                {data?.products?.lowStock ?? 0} low stock alerts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/70 bg-[#e6f7ed] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {metrics.totalOrders}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Orders
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                ↑ Platform wide
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-amber-200/70 bg-[#fff4e5] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {metrics.pendingOrders}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Pending Orders
              </p>
              <p className="text-[11px] font-medium text-amber-700">
                In queue
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-teal-200/70 bg-[#e8f8f2] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-600/15 text-teal-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {metrics.deliveredOrders}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Delivered Orders
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                ↑ Completed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/70 bg-[#e5f6ec] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {formatPrice(metrics.totalRevenue)}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Revenue
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                Paid + active COD orders
              </p>
            </div>
          </div>
        </div>

        {/* Analytics Row */}
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border bg-white p-5 xl:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Monthly Revenue Overview
              </h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {formatPrice(metrics.totalRevenue)}
              </span>
            </div>

            {months.length === 0 ? (
              <div className="mt-6 flex h-44 items-center justify-center rounded-xl border border-dashed text-sm text-slate-500">
                No recognized order revenue yet.
              </div>
            ) : (
              <div className="mt-6 flex h-44 items-end justify-between gap-3 border-b pb-3">
                {months.map((m, idx) => (
                  <div
                    key={`${m.label}-${idx}`}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <div className="flex h-36 w-full items-end justify-center">
                      <div
                        className="w-7 rounded-t-lg bg-emerald-600"
                        style={{ height: `${m.value}%` }}
                        title={`${m.label}: ${formatPrice(m.revenue)} from ${m.orders} orders`}
                      />
                    </div>
                    <span className="text-xs text-slate-500">{m.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border bg-white p-5 xl:col-span-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Orders Analytics
            </h2>
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl bg-[#f7faf8] p-5 text-center">
              <p className="text-3xl font-bold text-slate-900">
                {metrics.totalOrders}
              </p>
              <p className="text-xs text-slate-500">Total Orders</p>
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">● Delivered</span>
                <span className="font-semibold text-emerald-700">
                  {deliveredPct}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">● Pending</span>
                <span className="font-semibold text-amber-600">
                  {pendingPct}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">● Cancelled</span>
                <span className="font-semibold text-rose-600">
                  {cancelledPct}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border bg-white p-5 xl:col-span-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Quick Actions
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <Link
                  href="/dashboard/admin/managers"
                  className="flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-4 w-4 text-emerald-700" />
                  Add Manager
                </Link>
                <Link
                  href="/shop"
                  className="flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <PackagePlus className="h-4 w-4 text-emerald-700" />
                  View Shop
                </Link>
                <Link
                  href="/dashboard/admin/orders"
                  className="flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ClipboardList className="h-4 w-4 text-emerald-700" />
                  All Orders
                </Link>
                <Link
                  href="/dashboard/admin/transactions"
                  className="flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <CreditCard className="h-4 w-4 text-emerald-700" />
                  Transactions
                </Link>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-emerald-200 bg-[#e8f8f0] p-3 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                <Activity className="h-4 w-4" />
                Live Platform Data
              </div>
              <p className="mt-1 text-[11px] text-emerald-900/75">
                {data?.orders?.codPendingOrders
                  ? `${data.orders.codPendingOrders} COD orders awaiting cash collection (${formatPrice(data.orders.codPendingAmount ?? 0)})`
                  : "API · MongoDB aggregates · updated on each load"}
              </p>
            </div>
          </div>
        </div>

        {/* Tables Row */}
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-2xl border bg-white p-5 xl:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Recent Orders
              </h2>
              <Link
                href="/dashboard/admin/transactions"
                className="text-sm font-semibold text-emerald-700 hover:underline"
              >
                View All →
              </Link>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Loading orders...</p>
            ) : metrics.recentOrders.length === 0 ? (
              <p className="text-sm text-slate-500">No recent orders.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs text-slate-500">
                      <th className="pb-3">#</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {metrics.recentOrders.slice(0, 5).map((o) => (
                      <tr key={o._id}>
                        <td className="py-3 font-semibold text-slate-900">
                          {o.orderNumber || `#${o._id.slice(-5)}`}
                        </td>
                        <td className="py-3 text-slate-700">
                          {o.deliveryAddress?.fullName || "Customer"}
                        </td>
                        <td className="py-3 text-slate-600">
                          {formatDate(o.createdAt)}
                        </td>
                        <td className="py-3 font-semibold text-slate-900">
                          {formatPrice(((o as unknown as {total?:number;totalAmount?:number}).total ?? (o as unknown as {total?:number;totalAmount?:number}).totalAmount) ?? o.total ?? 0)}
                        </td>
                        <td className="py-3 capitalize text-emerald-700">
                          {o.status || "pending"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border bg-white p-5 xl:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Recent Transactions
              </h2>
              <Link
                href="/dashboard/admin/transactions"
                className="text-sm font-semibold text-emerald-700 hover:underline"
              >
                View All →
              </Link>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Loading transactions...</p>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-slate-500">No transactions yet.</p>
            ) : (
              <div className="space-y-2.5 text-sm">
                {transactions.slice(0, 5).map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between rounded-xl border p-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {t.orderNumber || `TXN-${t._id.slice(-5)}`}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(t.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">
                        {formatPrice(t.amount ?? 0)}
                      </p>
                      <p className="text-xs capitalize text-emerald-700">
                        {t.status || "paid"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}