"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Boxes,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShoppingBag,
  Clock,
  Wallet,
  Pencil,
  Trash2,
  Store,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import {
  DashboardShell,
  managerLinks,
} from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/providers/auth-provider";
import { dashboardService } from "@/services/dashboard.service";
import { orderService } from "@/services/order.service";
import { api } from "@/lib/api";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ProductRow {
  _id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  reservedStock?: number;
  category?: { name?: string } | string;
  images?: Array<{ url?: string }>;
}

interface OrderRow {
  _id: string;
  orderNumber?: string;
  customerName?: string;
  userId?: { name?: string } | string;
  createdAt?: string;
  totalAmount?: number;
  total?: number;
  paymentStatus?: string;
  status?: string;
}

interface ManagerDashboardData {
  storeIds?: string[];
  products?: { total?: number; active?: number };
  orders?: {
    total?: number;
    pending?: number;
    delivered?: number;
    cancelled?: number;
    byStatus?: Record<string, number>;
  };
  ordersByStatus?: Record<string, number>;
  revenue?: { revenue?: number; unitsSold?: number; orders?: number };
  monthlySales?: Array<{ month?: string; revenue?: number; unitsSold?: number }>;
  lowStock?: Array<{ _id?: string; stock?: number; reservedStock?: number }>;
}

export default function ManagerOverviewPage() {
  const { user } = useAuth();
  const [statsData, setStatsData] = useState<ManagerDashboardData | null>(null);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [dashRes, ordersRes] = await Promise.all([
        dashboardService.manager().catch(() => null),
        orderService.listOrders().catch(() => null),
      ]);

      const dash = (dashRes?.data || null) as ManagerDashboardData | null;
      setStatsData(dash);

      const storeId = dash?.storeIds?.[0];
      const prodQuery = storeId ? `/products?storeId=${storeId}&limit=10` : "/products?limit=10";
      const prodRes = await api
        .get<{ data?: ProductRow[] | { products?: ProductRow[] } }>(prodQuery)
        .catch(() => null);

      const prodList = Array.isArray(prodRes?.data)
        ? prodRes.data
        : prodRes?.data?.products || [];
      setProducts(prodList);

      const orderList = Array.isArray(ordersRes?.data) ? ordersRes.data : [];
      setOrders(orderList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const computed = useMemo(() => {
    const totalProducts = statsData?.products?.total ?? products.length;
    const lowStockRows = statsData?.lowStock;
    const outOfStock = lowStockRows
      ? lowStockRows.filter((p) => Math.max(0, (p.stock ?? 0) - (p.reservedStock ?? 0)) === 0).length
      : products.filter((p) => Math.max(0, p.stock - (p.reservedStock ?? 0)) === 0).length;
    const lowStock = lowStockRows
      ? lowStockRows.filter((p) => {
          const avail = Math.max(0, (p.stock ?? 0) - (p.reservedStock ?? 0));
          return avail > 0;
        }).length
      : products.filter((p) => {
          const avail = Math.max(0, p.stock - (p.reservedStock ?? 0));
          return avail > 0 && avail <= 5;
        }).length;
    const availableProducts = Math.max(0, totalProducts - outOfStock);

    const byStatus = statsData?.ordersByStatus || {};
    const totalOrders =
      Number(statsData?.orders?.total ?? 0) ||
      Object.values(byStatus).reduce((a, b) => a + Number(b || 0), 0) ||
      orders.length;
    const pendingOrders =
      Number(statsData?.orders?.pending ?? 0) ||
      Number(byStatus.pending || 0) + Number(byStatus.processing || 0);
    const completedOrders =
      Number(statsData?.orders?.delivered ?? 0) ||
      Number(byStatus.delivered || 0) + Number(byStatus.completed || 0);
    const totalSales = statsData?.revenue?.revenue ?? 0;

    return {
      totalProducts,
      availableProducts,
      lowStock,
      outOfStock,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalSales,
    };
  }, [statsData, products, orders]);

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted");
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete product"));
    }
  };

  const monthlySales = statsData?.monthlySales || [];
  const maxRevenue = Math.max(1, ...monthlySales.map((m) => Number(m.revenue ?? 0)));
  const maxUnits = Math.max(1, ...monthlySales.map((m) => Number(m.unitsSold ?? 0)));
  const chartBars = monthlySales.map((m) => {
    const [year, month] = (m.month || "").split("-");
    const label = month
      ? new Date(Number(year), Number(month) - 1, 1).toLocaleString("en-US", { month: "short" })
      : m.month || "";
    return {
      label,
      revenue: Number(m.revenue ?? 0),
      unitsSold: Number(m.unitsSold ?? 0),
      sales: Math.round((Number(m.revenue ?? 0) / maxRevenue) * 100),
      orders: Math.round((Number(m.unitsSold ?? 0) / maxUnits) * 100),
    };
  });

  return (
    <DashboardShell
      role="store_manager"
      links={managerLinks}
      title="Store Manager"
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-[#e7f6ec] via-[#f2faf4] to-[#d9f1e2] p-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0f3d24]">
              Welcome back, {user?.name || "Store Manager"}!
            </h1>
            <p className="text-sm text-emerald-900/75">
              Manage your store, products and orders efficiently on FresHora.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/manager/add-product">
              <Button className="bg-[#16a34a] hover:bg-[#15803d]">
                <Plus className="mr-1.5 h-4 w-4" />
                Add Product
              </Button>
            </Link>
            <Link href="/dashboard/manager/store">
              <Button variant="outline">
                <Store className="mr-1.5 h-4 w-4" />
                My Store
              </Button>
            </Link>
          </div>
        </div>

        {/* 8 Stat Cards (2 rows x 4 cols) */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/dashboard/manager/add-product"
            className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/70 bg-[#e6f7ed] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {computed.totalProducts}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Products
              </p>
              <p className="text-[11px] text-slate-500">All products in store</p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/add-product"
            className="flex items-center gap-3.5 rounded-2xl border border-teal-200/70 bg-[#e8f8f2] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-600/15 text-teal-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {computed.availableProducts}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Available Products
              </p>
              <p className="text-[11px] text-slate-500">In stock</p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/add-product"
            className="flex items-center gap-3.5 rounded-2xl border border-amber-200/70 bg-[#fff4e5] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {computed.lowStock}
              </p>
              <p className="text-xs font-semibold text-slate-700">Low Stock</p>
              <p className="text-[11px] text-slate-500">Stock running low</p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/add-product"
            className="flex items-center gap-3.5 rounded-2xl border border-rose-200/70 bg-[#fdecee] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-500/15 text-rose-600">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {computed.outOfStock}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Out of Stock
              </p>
              <p className="text-[11px] text-slate-500">No stock available</p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/orders"
            className="flex items-center gap-3.5 rounded-2xl border border-sky-200/70 bg-[#eaf5ff] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-600/15 text-sky-700">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {computed.totalOrders}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Total Orders
              </p>
              <p className="text-[11px] text-slate-500">From customers</p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/orders?status=pending"
            className="flex items-center gap-3.5 rounded-2xl border border-amber-200/70 bg-[#fff7eb] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/15 text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {computed.pendingOrders}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Pending Orders
              </p>
              <p className="text-[11px] text-slate-500">Awaiting confirmation</p>
            </div>
          </Link>

          <Link
            href="/dashboard/manager/orders?status=delivered"
            className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/70 bg-[#e8f8f0] p-4 transition hover:shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {computed.completedOrders}
              </p>
              <p className="text-xs font-semibold text-slate-700">
                Completed Orders
              </p>
              <p className="text-[11px] text-slate-500">Successfully delivered</p>
            </div>
          </Link>

          <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-200/70 bg-[#e5f6ec] p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">
                {formatPrice(computed.totalSales)}
              </p>
              <p className="text-xs font-semibold text-slate-700">Total Sales</p>
              <p className="text-[11px] text-slate-500">Total revenue</p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-8">
            {/* My Store Products */}
            <div className="rounded-2xl border bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  My Store Products
                </h2>
                <Link
                  href="/dashboard/manager/add-product"
                  className="text-sm font-semibold text-emerald-700 hover:underline"
                >
                  View All →
                </Link>
              </div>

              {loading ? (
                <p className="text-sm text-slate-500">Loading products...</p>
              ) : products.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No products found in your store yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-xs text-slate-500">
                        <th className="pb-3">Product</th>
                        <th className="pb-3">Price</th>
                        <th className="pb-3">Stock</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {products.slice(0, 5).map((p) => {
                        const avail = Math.max(
                          0,
                          p.stock - (p.reservedStock ?? 0),
                        );
                        return (
                          <tr key={p._id}>
                            <td className="py-3 font-medium text-slate-900">
                              {p.name}
                            </td>
                            <td className="py-3 font-semibold text-slate-800">
                              {formatPrice(p.price)}
                            </td>
                            <td className="py-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                  avail === 0
                                    ? "bg-rose-50 text-rose-700"
                                    : avail <= 5
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {avail} in stock
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  href={`/dashboard/manager/add-product?edit=${p._id}`}
                                  className="rounded-lg border p-1.5 text-slate-700 hover:bg-slate-50"
                                  aria-label="Edit product"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(p._id)}
                                  className="rounded-lg border p-1.5 text-rose-600 hover:bg-rose-50"
                                  aria-label="Delete product"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className="rounded-2xl border bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Recent Orders
                </h2>
                <Link
                  href="/dashboard/manager/orders"
                  className="text-sm font-semibold text-emerald-700 hover:underline"
                >
                  View All →
                </Link>
              </div>

              {loading ? (
                <p className="text-sm text-slate-500">Loading orders...</p>
              ) : orders.length === 0 ? (
                <p className="text-sm text-slate-500">No recent orders.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-xs text-slate-500">
                        <th className="pb-3">Order #</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Total</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o._id}>
                          <td className="py-3 font-semibold text-slate-900">
                            {o.orderNumber || `#${o._id.slice(-5)}`}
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
          </div>

          {/* Right Column: Sales Overview + Promo */}
          <div className="space-y-6 xl:col-span-4">
            <div className="rounded-2xl border bg-white p-5 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Sales Overview
              </h2>
              <p className="text-xs text-slate-500">Monthly revenue (green) &amp; units sold (blue)</p>

              {chartBars.length === 0 ? (
                <div className="mt-5 flex h-44 items-center justify-center rounded-xl border border-dashed text-sm text-slate-500">
                  No store sales recorded yet.
                </div>
              ) : (
                <div className="mt-5 flex h-44 items-end justify-between gap-3 border-b pb-3">
                  {chartBars.map((b, idx) => (
                    <div
                      key={`${b.label}-${idx}`}
                      className="flex flex-1 flex-col items-center gap-1"
                    >
                      <div className="flex h-36 w-full items-end justify-center gap-1">
                        <div
                          className="w-3 rounded-t bg-emerald-600"
                          style={{ height: `${b.sales}%` }}
                          title={`${b.label}: ${formatPrice(b.revenue)} revenue`}
                        />
                        <div
                          className="w-3 rounded-t bg-sky-500"
                          style={{ height: `${b.orders}%` }}
                          title={`${b.label}: ${b.unitsSold} units sold`}
                        />
                      </div>
                      <span className="text-[11px] text-slate-500">{b.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-[#e7f7ec] to-[#d2f0dc] p-5">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Manage Your Store, Grow Your Business
              </h3>
              <p className="mt-1 text-xs text-slate-700">
                Keep stock updated and confirm orders quickly.
              </p>
              <Link
                href="/shop"
                className="mt-4 inline-flex rounded-full bg-[#0f5132] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b3d26]"
              >
                Go to Store →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}