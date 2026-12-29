"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { catalogService } from "@/services/catalog.service";
import { GoogleSignInButton } from "@/components/shared/google-sign-in-button";
import type { Category, Product, Store } from "@/types";

function ShopPageInner() {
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
  const [sort, setSort] = useState(sp.get("sort") || "newest");
  const [page, setPage] = useState(Number(sp.get("page") || 1));

  useEffect(() => {
    setCategory(sp.get("category") || "");
    setSearch(sp.get("search") || "");
  }, [sp]);

  const load = async (overrides?: {
    search?: string;
    category?: string;
    store?: string;
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    page?: number;
  }) => {
    setLoading(true);

    const qSearch = overrides?.search ?? search;
    const qCategory = overrides?.category ?? category;
    const qStore = overrides?.store ?? store;
    const qMinPrice = overrides?.minPrice ?? minPrice;
    const qMaxPrice = overrides?.maxPrice ?? maxPrice;
    const qInStock = overrides?.inStock ?? inStock;
    const qPage = overrides?.page ?? page;

    try {
      const [pRes, cRes, sRes] = await Promise.all([
        catalogService.products({
          search: qSearch || undefined,
          category: qCategory || undefined,
          store: qStore || undefined,
          minPrice: qMinPrice || undefined,
          maxPrice: qMaxPrice || undefined,
          inStock: qInStock || undefined,
          page: qPage,
          limit: 18,
        }),
        catalogService.categories({ limit: 100 }),
        catalogService.stores({ limit: 100 }),
      ]);

      let list = pRes.data || [];
      if (sort === "price_asc") {
        list = [...list].sort((a, b) => a.price - b.price);
      } else if (sort === "price_desc") {
        list = [...list].sort((a, b) => b.price - a.price);
      }

      setProducts(list);
      setMeta(
        pRes.meta || { total: list.length, page: qPage, totalPage: 1 }
      );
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
  }, [category, store, inStock, sort, page]);

  const pushUrl = (next: {
    search?: string;
    category?: string;
    store?: string;
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    sort?: string;
  }) => {
    const params = new URLSearchParams();
    if (next.search) params.set("search", next.search);
    if (next.category) params.set("category", next.category);
    if (next.store) params.set("store", next.store);
    if (next.minPrice) params.set("minPrice", next.minPrice);
    if (next.maxPrice) params.set("maxPrice", next.maxPrice);
    if (next.inStock) params.set("inStock", next.inStock);
    if (next.sort && next.sort !== "newest") params.set("sort", next.sort);
    router.push(`/shop${params.toString() ? `?${params}` : ""}`);
  };

  const applyFilters = () => {
    setPage(1);
    pushUrl({ search, category, store, minPrice, maxPrice, inStock, sort });
    load({ page: 1 });
  };

  const handleSelectCategory = (catId: string) => {
    setCategory(catId);
    setPage(1);
    pushUrl({ search, category: catId, store, minPrice, maxPrice, inStock, sort });
  };

  const clear = () => {
    setSearch("");
    setCategory("");
    setStore("");
    setMinPrice("");
    setMaxPrice("");
    setInStock("");
    setSort("newest");
    setPage(1);

    router.push("/shop");
    load({
      search: "",
      category: "",
      store: "",
      minPrice: "",
      maxPrice: "",
      inStock: "",
      page: 1,
    });
  };

  const totalCount = meta.total ?? products.length;

  return (
    <div className="container-shell py-10">
      <div className="mb-6 max-w-sm">
        <GoogleSignInButton />
      </div>

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            The Full Menu
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Find your fresh groceries
          </h1>
          <p className="mt-2 text-muted-foreground">
            Browse quality products from trusted stores and filter by
            availability or category.
          </p>
        </div>

        <div className="inline-flex h-fit items-center rounded-full border border-border bg-white px-4 py-1.5 text-sm font-semibold text-foreground shadow-xs">
          {totalCount} {totalCount === 1 ? "item" : "items"}
        </div>
      </div>

      <div className="mb-8 space-y-3 rounded-2xl border border-border/80 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.9fr_0.75fr_0.75fr_1fr_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyFilters()}
              placeholder="Search name or keywords..."
              className="h-10 rounded-xl pl-9"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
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
            value={store}
            onChange={(e) => {
              setStore(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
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
            value={inStock}
            onChange={(e) => {
              setInStock(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Availability"
          >
            <option value="">All availability</option>
            <option value="true">In stock</option>
            <option value="false">Out of stock</option>
          </select>

          <Input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            placeholder="Min price"
            className="h-10 rounded-xl"
          />

          <Input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            placeholder="Max price"
            className="h-10 rounded-xl"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
            aria-label="Sort by"
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>

          <Button onClick={applyFilters} className="h-10 rounded-xl px-5">
            Apply
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>

          <span className="mx-1 h-4 w-px bg-border" />

          <button
            type="button"
            onClick={() => handleSelectCategory("")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              category === ""
                ? "bg-primary text-primary-foreground shadow-xs"
                : "border border-border bg-background text-foreground hover:bg-accent"
            }`}
          >
            All
          </button>

          {categories.map((c) => {
            const active = category === c._id;
            return (
              <button
                key={c._id}
                type="button"
                onClick={() => handleSelectCategory(c._id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "border border-border bg-background text-foreground hover:bg-accent"
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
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
              disabled={(meta.page || page) <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {meta.page || page} of {meta.totalPage || 1}
            </span>
            <Button
              variant="outline"
              disabled={(meta.page || page) >= (meta.totalPage || 1)}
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