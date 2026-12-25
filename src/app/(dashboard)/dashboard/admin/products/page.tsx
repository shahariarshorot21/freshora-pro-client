"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell, adminLinks } from "@/components/dashboard/dashboard-shell";
import { api } from "@/lib/api";
import { catalogService } from "@/services/catalog.service";
import type { ApiResponse, Category, Product, Store } from "@/types";
import { formatPrice, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ProductRow = Product & { _id: string; approvalStatus?: "pending" | "approved" | "rejected" };

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", stock: "", unit: "kg", storeId: "", categoryId: "" });

  const load = async () => {
    try {
      setLoading(true);
      const [pRes, sRes, cRes] = await Promise.all([
        catalogService.products({ limit: 100, scope: "all" }, true),
        api.get<ApiResponse<Store[]>>("/stores"),
        catalogService.categories(),
      ]);
      setProducts((pRes.data || []) as ProductRow[]);
      setStores(Array.isArray(sRes.data) ? sRes.data : []);
      setCategories(cRes.data || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not load products."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!form.storeId || !form.categoryId) {
        toast.error("Please select a store and category.");
        return;
      }
      await api.post("/products", {
        name: form.name,
        description: form.description || undefined,
        price: Number(form.price),
        stock: Number(form.stock),
        unit: form.unit || "piece",
        storeId: form.storeId,
        categoryId: form.categoryId,
        sku: `ADM-${Date.now().toString(36).toUpperCase()}`,
      });
      toast.success("Product created.");
      setForm({ name: "", description: "", price: "", stock: "", unit: "kg", storeId: form.storeId, categoryId: form.categoryId });
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not create product."));
    }
  };

  const setApproval = async (product: ProductRow, approvalStatus: "approved" | "rejected" | "pending") => {
    try {
      setBusyId(product._id);
      await catalogService.setApprovalStatus(product._id, approvalStatus);
      toast.success(approvalStatus === "approved" ? "Product approved and available in the Shop." : "Product rejected.");
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update approval status."));
    } finally {
      setBusyId(null);
    }
  };

  const toggleActive = async (product: ProductRow) => {
    try {
      setBusyId(product._id);
      await api.patch(`/products/${product._id}`, { isActive: !product.isActive });
      toast.success(product.isActive === false ? "Product activated." : "Product deactivated.");
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update product."));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      setBusyId(id);
      await api.delete(`/products/${id}`);
      toast.success("Product deleted.");
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete product."));
    } finally {
      setBusyId(null);
    }
  };

  const pending = products.filter((p) => p.approvalStatus === "pending");

  return (
    <DashboardShell role="admin" links={adminLinks} title="Admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Products</h1>
            <p className="mt-1 text-sm text-slate-500">Review store submissions and manage all products across stores.</p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading}>Refresh</Button>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900">Product Approval</h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">{pending.length} pending</span>
          </div>
          {loading ? <p className="mt-3 text-sm text-slate-500">Loading submissions...</p> : pending.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No products awaiting approval.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-2 pr-4 font-medium">Product</th>
                    <th className="py-2 pr-4 font-medium">Store / Category</th>
                    <th className="py-2 pr-4 font-medium">Price</th>
                    <th className="py-2 pr-4 font-medium">Stock</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((p) => (
                    <tr key={p._id} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.images?.[0]?.url || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop"} alt={p.name} className="h-10 w-10 rounded-lg border object-cover" />
                          <div>
                            <p className="font-medium text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.sku} • {p.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        <p>{typeof p.storeId === "string" ? "Store" : p.storeId?.name || "Store"}</p>
                        <p className="text-xs text-slate-500">{typeof p.categoryId === "string" ? "Category" : p.categoryId?.name || "Category"}</p>
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{formatPrice(p.price)}</td>
                      <td className="py-3 pr-4 text-slate-700">{p.stock}</td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE[p.approvalStatus || "approved"]}`}>
                          Pending approval
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <Button type="button" size="sm" disabled={busyId === p._id} onClick={() => setApproval(p, "approved")} className="bg-[#16a34a] hover:bg-[#15803d]">Approve</Button>
                          <Button type="button" variant="outline" size="sm" disabled={busyId === p._id} onClick={() => setApproval(p, "rejected")}>Reject</Button>
                          <Button type="button" variant="outline" size="sm" disabled={busyId === p._id} onClick={() => remove(p._id)}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <h2 className="font-semibold text-slate-900">Add Product</h2>
          <form onSubmit={createProduct} className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input placeholder="Price" type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <Input placeholder="Stock" type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
            <Input placeholder="Unit (kg, pcs...)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            <select className="rounded-lg border px-3 py-2 text-sm" value={form.storeId} onChange={(e) => setForm({ ...form, storeId: e.target.value })} required>
              <option value="">Select store</option>
              {stores.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <select className="rounded-lg border px-3 py-2 text-sm" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <Input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="md:col-span-2" />
            <Button type="submit" className="bg-[#16a34a] hover:bg-[#15803d]">Create Product</Button>
          </form>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          {loading ? <p className="text-sm text-slate-500">Loading products...</p> : products.length === 0 ? <p className="text-sm text-slate-500">No products found.</p> : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-2 pr-4 font-medium">Product</th>
                    <th className="py-2 pr-4 font-medium">Price</th>
                    <th className="py-2 pr-4 font-medium">Stock</th>
                    <th className="py-2 pr-4 font-medium">Approval</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.images?.[0]?.url || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop"} alt={p.name} className="h-10 w-10 rounded-lg border object-cover" />
                          <div>
                            <p className="font-medium text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-700">{formatPrice(p.price)}</td>
                      <td className="py-3 pr-4 text-slate-700">{p.stock}</td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[p.approvalStatus || "approved"]}`}>
                          {p.approvalStatus || "approved"}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.isActive === false ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                          {p.isActive === false ? "Inactive" : "Active"}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-2">
                          {p.approvalStatus !== "approved" && (
                            <Button type="button" size="sm" disabled={busyId === p._id} onClick={() => setApproval(p, "approved")}>Approve</Button>
                          )}
                          {p.approvalStatus === "approved" && (
                            <Button type="button" variant="outline" size="sm" disabled={busyId === p._id} onClick={() => toggleActive(p)}>
                              {p.isActive === false ? "Activate" : "Deactivate"}
                            </Button>
                          )}
                          <Button type="button" variant="outline" size="sm" disabled={busyId === p._id} onClick={() => remove(p._id)}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
