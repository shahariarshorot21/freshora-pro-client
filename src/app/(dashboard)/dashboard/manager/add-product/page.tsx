"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { DashboardShell, managerLinks } from "@/components/dashboard/dashboard-shell";
import { api } from "@/lib/api";
import { catalogService } from "@/services/catalog.service";
import type { ApiResponse, Category, Product, Store } from "@/types";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type StoreRow = Store & { _id: string };

function AddProductInner() {
  const router = useRouter();
  const search = useSearchParams();
  const editId = search.get("edit");
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    location: "",
    imageUrl: "",
    categoryId: "",
    storeId: "",
    stock: "50",
    unit: "kg",
    isActive: true,
  });

  useEffect(() => {
    const load = async () => {
      try {
        setInitialLoading(true);
        const [storeRes, catRes] = await Promise.all([
          api.get<ApiResponse<StoreRow[] | { stores?: StoreRow[] }>>("/stores/my"),
          api.get<ApiResponse<Category[]>>("/categories"),
        ]);
        const rawStoreData = storeRes.data as unknown;
        const myStores: StoreRow[] = Array.isArray(rawStoreData)
          ? rawStoreData
          : Array.isArray((rawStoreData as { stores?: StoreRow[] } | null)?.stores)
            ? (rawStoreData as { stores: StoreRow[] }).stores
            : [];
        const cats = Array.isArray(catRes.data) ? catRes.data : [];
        setStores(myStores);
        setCategories(cats);

        const defaultStore = myStores[0];
        const defaultLoc =
          defaultStore?.address?.city || defaultStore?.address?.line1 || "";

        setForm((prev) => ({
          ...prev,
          storeId: prev.storeId || defaultStore?._id || "",
          categoryId: prev.categoryId || cats[0]?._id || "",
          location: prev.location || defaultLoc,
        }));

        if (editId) {
          const pRes = await api.get<ApiResponse<Product>>(`/products/${editId}`);
          const p = pRes.data;
          if (p) {
            setForm({
              name: p.name || "",
              description: p.description || "",
              price: String(p.price ?? ""),
              location: defaultLoc,
              imageUrl: p.images?.[0]?.url || "",
              categoryId: typeof p.categoryId === "string" ? p.categoryId : p.categoryId?._id || "",
              storeId: typeof p.storeId === "string" ? p.storeId : p.storeId?._id || defaultStore?._id || "",
              stock: String(p.stock ?? 50),
              unit: p.unit || "kg",
              isActive: p.isActive !== false,
            });
          }
        }
      } catch (error) {
        toast.error(getErrorMessage(error, "Could not load product form."));
      } finally {
        setInitialLoading(false);
      }
    };
    void load();
  }, [editId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }
    const price = Number(form.price);
    const stock = Number(form.stock || 50);
    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Price must be greater than zero.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      toast.error("Stock must be a non-negative whole number.");
      return;
    }

    const trimmedUrl = form.imageUrl.trim();
    const imageUrls =
      trimmedUrl && /^https?:\/\//i.test(trimmedUrl) ? [trimmedUrl] : undefined;

    try {
      setLoading(true);
      const payload: Record<string, unknown> = {
        name: form.name.trim(),
        description: form.location.trim()
          ? `${form.description.trim()} (${form.location.trim()})`.trim()
          : form.description.trim() || undefined,
        price,
        stock,
        unit: form.unit.trim() || "kg",
        categoryId: form.categoryId,
        isActive: form.isActive,
      };
      if (form.storeId) payload.storeId = form.storeId;
      if (imageUrls) payload.imageUrls = imageUrls;
      if (!editId) {
        payload.sku = `MGR-${Date.now().toString(36).toUpperCase()}`;
      }

      let productId = editId;
      if (editId) {
        await api.patch(`/products/${editId}`, payload);
      } else {
        const res = await api.post<ApiResponse<Product>>("/products", payload);
        productId = (res.data as Product | undefined)?._id || null;
      }

      if (productId && imageFile) {
        await catalogService.uploadProductImages(productId, [imageFile]);
      }

      toast.success(
        editId ? "Product updated." : "Submitted for admin approval."
      );
      router.push("/dashboard/manager/store");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save product."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell role="store_manager" links={managerLinks} title="Store Manager">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {editId ? "Edit Product" : "Add a new product"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {editId
              ? "Update your product details or image."
              : "New items are submitted to an admin for approval before going live."}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-6">
          {initialLoading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Item name</Label>
                <Input
                  id="name"
                  placeholder="Fresh Organic Tomatoes"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="categoryId">Category</Label>
                <select
                  id="categoryId"
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="h-10 w-full rounded-lg border px-3 text-sm"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="12.99"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location">Location (Area / City)</Label>
                <Input
                  id="location"
                  placeholder="Dhaka, Bangladesh"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  placeholder="Tell customers what makes this item special..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="min-h-24 w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="imageUrl">Item image URL</Label>
                <Input
                  id="imageUrl"
                  placeholder="https://example.com/product.jpg"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
                <p className="text-xs text-slate-500">
                  Paste a direct http(s) image URL, or upload a file below.
                </p>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="image">Upload image (optional)</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </div>

              {stores.length > 1 && (
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor="storeId">Store</Label>
                  <select
                    id="storeId"
                    value={form.storeId}
                    onChange={(e) => setForm({ ...form, storeId: e.target.value })}
                    className="h-10 w-full rounded-lg border px-3 text-sm"
                  >
                    {stores.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-3 md:col-span-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-[#16a34a] hover:bg-[#15803d]"
                >
                  {loading
                    ? "Submitting..."
                    : editId
                      ? "Update Product"
                      : "Submit for approval"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/manager/overview")}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export default function AddProductPage() {
  return (
    <Suspense
      fallback={
        <DashboardShell role="store_manager" links={managerLinks} title="Store Manager">
          <div className="p-6 text-sm text-slate-500">Loading...</div>
        </DashboardShell>
      }
    >
      <AddProductInner />
    </Suspense>
  );
}