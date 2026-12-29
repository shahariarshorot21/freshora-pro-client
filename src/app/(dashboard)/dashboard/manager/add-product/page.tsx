"use client";

import { Suspense, useEffect, useRef, useState } from "react";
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

const LOCATION_SUFFIX = /\s*\(([^()]*)\)\s*$/;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function splitDescription(raw?: string) {
  const text = raw || "";
  const match = text.match(LOCATION_SUFFIX);
  return match
    ? { description: text.slice(0, match.index).trim(), location: match[1].trim() }
    : { description: text, location: "" };
}

function defaultSku() {
  return `MGR-${Date.now().toString(36).toUpperCase()}`;
}

function AddProductInner() {
  const router = useRouter();
  const search = useSearchParams();
  const editId = search.get("edit");
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [initialImageUrl, setInitialImageUrl] = useState("");
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const submitting = useRef(false);
  const [form, setForm] = useState({
    name: "",
    sku: defaultSku(),
    description: "",
    price: "",
    compareAtPrice: "",
    lowStockThreshold: "5",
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
            const parsed = splitDescription(p.description);
            const urls = (p.images || []).map((image) => image.url).filter(Boolean);
            const firstUrl = urls[0] || "";
            setInitialImageUrl(firstUrl);
            setExistingImageUrls(urls);
            setForm({
              name: p.name || "",
              sku: p.sku || "",
              description: parsed.description,
              price: String(p.price ?? ""),
              compareAtPrice: p.compareAtPrice != null ? String(p.compareAtPrice) : "",
              lowStockThreshold: p.lowStockThreshold != null ? String(p.lowStockThreshold) : "5",
              location: parsed.location || defaultLoc,
              imageUrl: firstUrl,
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
    if (loading || submitting.current) return;

    const name = form.name.trim();
    const sku = form.sku.trim().toUpperCase();
    const unit = form.unit.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);
    const compareAtPrice = form.compareAtPrice.trim()
      ? Number(form.compareAtPrice)
      : undefined;
    const lowStockThreshold = form.lowStockThreshold.trim()
      ? Number(form.lowStockThreshold)
      : undefined;
    const trimmedUrl = form.imageUrl.trim();

    if (name.length < 2 || name.length > 150) {
      toast.error("Item name must be between 2 and 150 characters.");
      return;
    }
    if (sku.length < 2 || sku.length > 50) {
      toast.error("SKU must be between 2 and 50 characters.");
      return;
    }
    if (!form.storeId || !stores.some((s) => s._id === form.storeId)) {
      toast.error("Please select one of your stores.");
      return;
    }
    if (!form.categoryId || !categories.some((c) => c._id === form.categoryId)) {
      toast.error("Please select a category.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Price must be greater than zero.");
      return;
    }
    if (compareAtPrice !== undefined && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) {
      toast.error("Compare-at price must be greater than the selling price.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      toast.error("Stock must be a non-negative whole number.");
      return;
    }
    if (lowStockThreshold !== undefined && (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0)) {
      toast.error("Low stock threshold must be a non-negative whole number.");
      return;
    }
    if (!unit || unit.length > 30) {
      toast.error("Unit is required (maximum 30 characters).");
      return;
    }
    if (trimmedUrl) {
      try {
        const parsedUrl = new URL(trimmedUrl);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          toast.error("Image URL must start with http:// or https://.");
          return;
        }
      } catch {
        toast.error("Please enter a valid image URL.");
        return;
      }
    }
    if (imageFile) {
      if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
        toast.error("Image must be JPEG, PNG, or WebP.");
        return;
      }
      if (imageFile.size > MAX_IMAGE_BYTES) {
        toast.error("Image must be smaller than 5 MB.");
        return;
      }
    }

    const cleanDescription = form.description.trim().replace(LOCATION_SUFFIX, "").trim();
    const description = form.location.trim()
      ? `${cleanDescription} (${form.location.trim()})`.trim()
      : cleanDescription || undefined;

    const payload: Record<string, unknown> = {
      name,
      sku,
      description,
      price,
      stock,
      unit,
      lowStockThreshold,
      categoryId: form.categoryId,
      storeId: form.storeId,
      isActive: form.isActive,
    };
    if (compareAtPrice !== undefined) payload.compareAtPrice = compareAtPrice;

    if (trimmedUrl) {
      if (!editId) {
        payload.imageUrls = [trimmedUrl];
      } else if (trimmedUrl !== initialImageUrl) {
        payload.imageUrls = [trimmedUrl, ...existingImageUrls.filter((url) => url !== trimmedUrl)];
      }
    }

    submitting.current = true;
    setLoading(true);

    try {
      let productId = editId || null;
      if (editId) {
        await api.patch(`/products/${editId}`, payload);
      } else {
        const res = await api.post<ApiResponse<Product>>("/products", payload);
        productId = res.data?._id || null;
      }

      if (productId && imageFile) {
        try {
          await catalogService.uploadProductImages(productId, [imageFile]);
        } catch (uploadError) {
          toast.warning(
            `Product saved, but the image upload failed: ${getErrorMessage(uploadError, "Cloudinary is not configured.")}`
          );
        }
      }

      toast.success(editId ? "Product updated." : "Submitted for admin approval.");
      window.dispatchEvent(new Event("freshora:products-updated"));
      router.push("/dashboard/manager/store");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save product."));
    } finally {
      submitting.current = false;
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
                  minLength={2}
                  maxLength={150}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  placeholder="MGR-ABC123"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  required
                  minLength={2}
                  maxLength={50}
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
                <Label htmlFor="compareAtPrice">Compare-at price (optional discount)</Label>
                <Input
                  id="compareAtPrice"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="15.99"
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="stock">Stock quantity</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  placeholder="kg, pcs, pack..."
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  required
                  maxLength={30}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lowStockThreshold">Low stock alert threshold</Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  min="0"
                  step="1"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="isActive">Availability</Label>
                <select
                  id="isActive"
                  value={form.isActive ? "true" : "false"}
                  onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}
                  className="h-10 w-full rounded-lg border px-3 text-sm"
                >
                  <option value="true">Available</option>
                  <option value="false">Unavailable</option>
                </select>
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
                  maxLength={2000}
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
                  disabled={loading}
                  onClick={() => router.push("/dashboard/manager/store")}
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
