"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell, managerLinks } from "@/components/dashboard/dashboard-shell";
import { api } from "@/lib/api";
import { catalogService } from "@/services/catalog.service";
import type { Product, ProductApprovalStatus } from "@/types";
import { formatPrice, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface StoreInfo {
  _id: string;
  name?: string;
  description?: string;
  contact?: { phone?: string; email?: string };
  address?: { line1?: string; city?: string; state?: string; postalCode?: string; country?: string };
  isActive?: boolean;
}

type ProductRow = Product & { _id: string; approvalStatus?: ProductApprovalStatus };

const APPROVAL_BADGE: Record<ProductApprovalStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700",
};

export default function ManagerStorePage() {
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Bangladesh");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get<{ data?: StoreInfo[] | { stores?: StoreInfo[] } }>("/stores/my");
        const list = Array.isArray(res?.data) ? res.data : (res?.data as { stores?: StoreInfo[] } | undefined)?.stores || [];
        const first = list[0] || null;
        if (active && first) {
          setStore(first);
          setName(first.name || "");
          setDescription(first.description || "");
          setPhone(first.contact?.phone || "");
          setEmail(first.contact?.email || "");
          setLine1(first.address?.line1 || "");
          setCity(first.address?.city || "");
          setPostalCode(first.address?.postalCode || "");
          setCountry(first.address?.country || "Bangladesh");
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setProductsLoading(true);
        const res = await catalogService.products({ limit: 100, scope: "store" }, true);
        if (active) setProducts((res.data || []) as ProductRow[]);
      } catch (error) {
        if (active) toast.error(getErrorMessage(error, "Could not load store products."));
      } finally {
        if (active) setProductsLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store?._id) return;
    setSaving(true);
    try {
      await api.patch(`/stores/${store._id}`, {
        name: name.trim(),
        description: description.trim() || undefined,
        contact: { phone: phone.trim(), email: email.trim() || undefined },
        address: { line1: line1.trim(), city: city.trim(), postalCode: postalCode.trim(), country: country.trim() || "Bangladesh" },
      });
      toast.success("Store updated!");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update store."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell role="store_manager" links={managerLinks} title="Store Manager">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">My Store</h1>
        {loading ? (
          <p className="text-sm text-slate-500">Loading store...</p>
        ) : !store ? (
          <div className="rounded-2xl border bg-white p-6 text-sm text-slate-600">No store assigned to your account yet.</div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4 rounded-2xl border bg-white p-6">
            <div className="space-y-1.5">
              <Label htmlFor="storeName">Store Name</Label>
              <Input id="storeName" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="storeDesc">Description</Label>
              <Input id="storeDesc" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="storePhone">Phone</Label>
                <Input id="storePhone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="storeEmail">Email</Label>
                <Input id="storeEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="line1">Address line</Label>
              <Input id="line1" value={line1} onChange={(e) => setLine1(e.target.value)} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="city">City</Label>
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="postalCode">Postal code</Label>
                <Input id="postalCode" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="country">Country</Label>
                <Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} required />
              </div>
            </div>
            <Button type="submit" disabled={saving} className="bg-[#16a34a] hover:bg-[#15803d]">
              {saving ? "Saving..." : "Save Store"}
            </Button>
          </form>
        )}

        <div className="rounded-2xl border bg-white p-6">
          <h2 className="font-semibold text-slate-900">Store Products</h2>
          <p className="mt-1 text-sm text-slate-500">Products for {store?.name || "your store"} and their approval status.</p>
          {productsLoading ? (
            <p className="mt-4 text-sm text-slate-500">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No products found for your store.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-2 pr-4 font-medium">Product</th>
                    <th className="py-2 pr-4 font-medium">Price</th>
                    <th className="py-2 pr-4 font-medium">Category</th>
                    <th className="py-2 pr-4 font-medium">Stock</th>
                    <th className="py-2 pr-4 font-medium">Approval</th>
                    <th className="py-2 font-medium">Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const approval = p.approvalStatus || "approved";
                    return (
                      <tr key={p._id} className="border-b last:border-0">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.images?.[0]?.url || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop"} alt={p.name} className="h-10 w-10 rounded-lg border object-cover" />
                            <div>
                              <p className="font-medium text-slate-900">{p.name}</p>
                              <p className="text-xs text-slate-500">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{formatPrice(p.price)}</td>
                        <td className="py-3 pr-4 text-slate-700">{typeof p.categoryId === "string" ? "Category" : p.categoryId?.name || "Category"}</td>
                        <td className="py-3 pr-4 text-slate-700">{p.stock}</td>
                        <td className="py-3 pr-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${APPROVAL_BADGE[approval]}`}>
                            {approval}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.isActive === false ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                            {p.isActive === false ? "Unavailable" : "Available"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
