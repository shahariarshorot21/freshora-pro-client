
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { catalogService } from "@/services/catalog.service";
import type { Category, Product, Store } from "@/types";

export default function ShopPage() {
  const sp = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  const [meta, setMeta] = useState<{
    total?: number;
    page?: number;
    totalPage?: number;
  }>({});

  const [search, setSearch] = useState(sp.get("search") || "");
  const [category, setCategory] = useState(sp.get("category") || "");
  const [store, setStore] = useState(sp.get("store") || "");
  const [minPrice, setMinPrice] = useState(sp.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") || "");
  const [inStock, setInStock] = useState(sp.get("inStock") || "");
  const [page, setPage] = useState(Number(sp.get("page") || 1));

  useEffect(() => {
    setCategory(sp.get("category") || "");
    setSearch(sp.get("search") || "");
  }, [sp]);

  const load = async () => {
    setLoading(true);

    try {
      const [pRes, cRes, sRes] = await Promise.all([
        catalogService.products({
          search: search || undefined,
          category: category || undefined,
          store: store || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          inStock: inStock || undefined,
          page,
          limit: 18,
        }),

        catalogService.categories({ limit: 100 }),
        catalogService.stores({ limit: 100 }),
      ]);

      setProducts(pRes.data || []);
      setMeta(pRes.meta || {});
      setCategories(cRes.data || []);
      setStores(sRes.data || []);
    } catch {
      setProducts([]);
      setMeta({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, store, inStock, page]);

  const applyFilters = () => {
    setPage(1);

    const params = new URLSearchParams();

    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (store) params.set("store", store);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (inStock) params.set("inStock", inStock);

    router.push(`/shop${params.toString() ? `?${params}` : ""}`);

    load();
  };

  const clear = () => {
    setSearch("");
    setCategory("");
    setStore("");
    setMinPrice("");
    setMaxPrice("");
    setInStock("");
    setPage(1);

    router.push("/shop");

    setTimeout(() => {
      load();
    }, 0);
  };

  return (
    <div className="container-shell py-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            FresHora Shop
          </p>

          <h1 className="mt-2 font-display text-4xl font-bold text-foreground">
            Shop fresh groceries
          </h1>

          <p className="mt-2 text-muted-foreground">
            Browse quality products from trusted stores and add your favorites
            to cart.
          </p>
        </div>

        <div className="flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyFilters()}
              placeholder="Search products..."
              className="pl-10"
            />
          </div>

          <Button onClick={applyFilters}>Search</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="h-fit border-border/70">
          <CardContent className="space-y-5 p-5">
            <div className="flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              Filters
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-xl border px-3 text-sm"
              >
                <option value="">All categories</option>

                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Store</label>

              <select
                value={store}
                onChange={(e) => setStore(e.target.value)}
                className="h-10 w-full rounded-xl border px-3 text-sm"
              >
                <option value="">All stores</option>

                {stores.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Min price</label>

                <Input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Max price</label>

                <Input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Availability</label>

              <select
                value={inStock}
                onChange={(e) => setInStock(e.target.value)}
                className="h-10 w-full rounded-xl border px-3 text-sm"
              >
                <option value="">All products</option>
                <option value="true">In stock</option>
                <option value="false">Out of stock</option>
              </select>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1" onClick={applyFilters}>
                Apply
              </Button>

              <Button
                variant="outline"
                className="flex-1"
                onClick={clear}
              >
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        <div>
          <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
            <span>{meta.total ?? products.length} products found</span>

            <span>
              Page {meta.page || page} of {meta.totalPage || 1}
            </span>
          </div>

          {loading ? (
            <ProductGridSkeleton count={18} />
          ) : products.length ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              <div className="mt-8 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  disabled={(meta.page || page) <= 1}
                  onClick={() =>
                    setPage((p) => Math.max(1, p - 1))
                  }
                >
                  Previous
                </Button>

                <Button
                  variant="outline"
                  disabled={
                    (meta.page || page) >= (meta.totalPage || 1)
                  }
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </>
          ) : (
            <EmptyState
              title="No products found"
              description="Try adjusting your search or filters to find what you're looking for."
              action={
                <Button onClick={clear}>Clear filters</Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
