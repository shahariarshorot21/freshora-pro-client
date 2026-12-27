"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { catalogService } from "@/services/catalog.service";
import type { Category, Product, Store } from "@/types";

const FILTER_KEYS = [
  "search",
  "category",
  "store",
  "minPrice",
  "maxPrice",
  "inStock",
  "onSale",
] as const;

function ShopPageInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const queryString = sp.toString();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  const [meta, setMeta] = useState<{
    total?: number;
    page?: number;
    totalPage?: number;
  }>({});

  // Draft values for text/number inputs; committed to URL on Apply or Enter.
  const [searchDraft, setSearchDraft] = useState(sp.get("search") || "");
  const [minPriceDraft, setMinPriceDraft] = useState(sp.get("minPrice") || "");
  const [maxPriceDraft, setMaxPriceDraft] = useState(sp.get("maxPrice") || "");

  const filters = {
    search: sp.get("search") || "",
    category: sp.get("category") || "",
    store: sp.get("store") || "",
    minPrice: sp.get("minPrice") || "",
    maxPrice: sp.get("maxPrice") || "",
    inStock: sp.get("inStock") || "",
    onSale: sp.get("onSale") || "",
    page: Math.max(1, Number(sp.get("page") || 1) || 1),
  };

  useEffect(() => {
    setSearchDraft(filters.search);
    setMinPriceDraft(filters.minPrice);
    setMaxPriceDraft(filters.maxPrice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString]);

  const navigate = useCallback(
    (updates: Record<string, string>, resetPage = true) => {
      const next = new URLSearchParams(sp.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      if (resetPage && !("page" in updates)) next.delete("page");
      const qs = next.toString();
      router.push(qs ? `/shop?${qs}` : "/shop");
    },
    [router, sp],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const [pRes, cRes, sRes] = await Promise.all([
          catalogService.products({
            search: filters.search || undefined,
            category: filters.category || undefined,
            store: filters.store || undefined,
            minPrice: filters.minPrice || undefined,
            maxPrice: filters.maxPrice || undefined,
            inStock: filters.inStock || undefined,
            onSale: filters.onSale || undefined,
            page: filters.page,
            limit: 18,
          }),
          catalogService.categories({ limit: 100 }),
          catalogService.stores({ limit: 100 }),
        ]);
        if (!active) return;
        setProducts(pRes.data || []);
        setMeta(
          pRes.meta || {
            total: (pRes.data || []).length,
            page: filters.page,
            totalPage: 1,
          },
        );
        setCategories(cRes.data || []);
        setStores(sRes.data || []);
      } catch {
        if (!active) return;
        setProducts([]);
        setMeta({});
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString]);

  const applyFilters = () => {
    navigate({
      search: searchDraft.trim(),
      minPrice: minPriceDraft.trim(),
      maxPrice: maxPriceDraft.trim(),
    });
  };

  const clear = () => {
    const empty: Record<string, string> = {};
    FILTER_KEYS.forEach((key) => {
      empty[key] = "";
    });
    navigate(empty);
  };

  const hasFilters = FILTER_KEYS.some((key) => Boolean(filters[key]));

  return (
    <div className="container-shell py-10">
      {/* Header Row */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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

        <div className="inline-flex h-fit items-center rounded-full border border-border bg-white px-4 py-1.5 text-sm font-semibold text-foreground shadow-sm">
          {meta.total ?? products.length} products
        </div>
      </div>

      {/* Horizontal Filter Bar + Category Pills */}
      <div className="mb-8 space-y-3 rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.9fr_0.9fr_0.75fr_0.75fr_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyFilters()}
              placeholder="Search products..."
              className="h-10 rounded-xl pl-10"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => navigate({ category: e.target.value })}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filters.store}
            onChange={(e) => navigate({ store: e.target.value })}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Store"
          >
            <option value="">All stores</option>
            {stores.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={filters.inStock}
            onChange={(e) => navigate({ inStock: e.target.value })}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Availability"
          >
            <option value="">All products</option>
            <option value="true">In stock</option>
            <option value="false">Out of stock</option>
          </select>

          <select
            value={filters.onSale}
            onChange={(e) => navigate({ onSale: e.target.value })}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Offers"
          >
            <option value="">All prices</option>
            <option value="true">On sale</option>
          </select>

          <Input
            type="number"
            min="0"
            value={minPriceDraft}
            onChange={(e) => setMinPriceDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            placeholder="Min price"
            className="h-10 rounded-xl"
          />

          <Input
            type="number"
            min="0"
            value={maxPriceDraft}
            onChange={(e) => setMaxPriceDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            placeholder="Max price"
            className="h-10 rounded-xl"
          />

          <Button onClick={applyFilters} className="h-10 rounded-xl px-5">
            Apply
          </Button>
        </div>

        {/* Category Pills Row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
          <button
            type="button"
            onClick={clear}
            disabled={!hasFilters}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>

          <span className="mx-1 h-4 w-px bg-border" />

          <button
            type="button"
            onClick={() => navigate({ category: "" })}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filters.category === ""
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border bg-background text-foreground hover:bg-accent"
            }`}
          >
            All
          </button>

          {categories.map((c) => {
            const active = filters.category === c._id;
            return (
              <button
                key={c._id}
                type="button"
                onClick={() => navigate({ category: c._id })}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-background text-foreground hover:bg-accent"
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Count & Grid */}
      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>{meta.total ?? products.length} products found</span>
        <span>
          Page {meta.page || filters.page} of {meta.totalPage || 1}
        </span>
      </div>

      {loading ? (
        <ProductGridSkeleton count={18} />
      ) : products.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              disabled={(meta.page || filters.page) <= 1}
              onClick={() =>
                navigate({ page: String(Math.max(1, filters.page - 1)) }, false)
              }
            >
              Previous
            </Button>

            <Button
              variant="outline"
              disabled={(meta.page || filters.page) >= (meta.totalPage || 1)}
              onClick={() =>
                navigate({ page: String(filters.page + 1) }, false)
              }
            >
              Next
            </Button>
          </div>
        </>
      ) : (
        <EmptyState
          title="No products found"
          description="Try adjusting your search or filters to find what you're looking for."
          action={<Button onClick={clear}>Clear filters</Button>}
        />
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-slate-500">
          Loading shop...
        </div>
      }
    >
      <ShopPageInner />
    </Suspense>
  );
}
