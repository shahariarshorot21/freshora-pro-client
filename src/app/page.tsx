"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  BadgeDollarSign,
  Leaf,
  Clock3,
  Star,
  ShoppingBag,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/shared/loading";
import { catalogService } from "@/services/catalog.service";
import { formatPrice, productImage } from "@/lib/utils";
import type { Category, Product, Store } from "@/types";

const slides = [
  {
    eyebrow: "Fresh from trusted stores",
    title: "Groceries that feel as fresh as your morning market.",
    description:
      "Shop crisp produce, pantry staples, and daily essentials from local stores with fast delivery and fair prices.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600&auto=format&fit=crop",
    cta: "Shop Fresh Picks",
  },
  {
    eyebrow: "Smart savings every day",
    title: "Fill your basket with quality deals, not compromises.",
    description:
      "Discover special offers on everyday groceries, from breakfast favorites to household must-haves.",
    image:
      "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1600&auto=format&fit=crop",
    cta: "Explore Offers",
  },
  {
    eyebrow: "Delivered with care",
    title: "Your weekly grocery run, reimagined for modern life.",
    description:
      "Plan meals, shop smarter, and get groceries delivered safely to your door with FresHora.",
    image:
      "https://images.unsplash.com/photo-1516594798947-e65505dbb29d?q=80&w=1600&auto=format&fit=crop",
    cta: "Start Shopping",
  },
];

const HERO_FADE_MS = 2500;

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [catalogCounts, setCatalogCounts] = useState({ products: 0, categories: 0, stores: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [featuredRes, offersRes, cRes, sRes] = await Promise.all([
          catalogService.products({ isFeatured: "true", limit: 6, page: 1 }),
          catalogService.products({ onSale: "true", limit: 4, page: 1 }),
          catalogService.categories({ limit: 8, page: 1 }),
          catalogService.stores({ limit: 4, page: 1 }),
        ]);
        setFeatured(featuredRes.data || []);
        setOffers(offersRes.data || []);
        setCategories(cRes.data || []);
        setStores(sRes.data || []);
        setCatalogCounts({
          products: Number(offersRes.meta?.total ?? featuredRes.meta?.total ?? 0),
          categories: Number(cRes.meta?.total ?? cRes.data?.length ?? 0),
          stores: Number(sRes.meta?.total ?? sRes.data?.length ?? 0),
        });
      } catch {
        setFeatured([]);
        setOffers([]);
        setCategories([]);
        setStores([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#eff7f0] dark:bg-[#121c16]">
        <div className="container-shell grid min-h-[78vh] items-center gap-8 py-10 lg:grid-cols-2 lg:py-16">
          <div className="relative z-10 min-h-[320px] max-w-2xl sm:min-h-[360px]">
            {slides.map((item, index) => (
              <div
                key={item.title}
                aria-hidden={index !== slide}
                className={`transition-opacity duration-[${HERO_FADE_MS}ms] ease-in-out ${
                  index === slide
                    ? "relative opacity-100"
                    : "pointer-events-none absolute inset-0 opacity-0"
                }`}
                style={{ transitionDuration: `${HERO_FADE_MS}ms` }}
              >
                <p className="mb-4 inline-flex rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-primary shadow-sm dark:bg-white/10 dark:text-emerald-300">
                  <Leaf className="mr-2 h-4 w-4" /> {item.eyebrow}
                </p>
                <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                  {item.title}
                </h1>
                <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
                  {item.description}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button size="lg" asChild tabIndex={index === slide ? 0 : -1}>
                    <Link href="/shop">
                      {item.cta} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild tabIndex={index === slide ? 0 : -1}>
                    <Link href="/register">Create Account</Link>
                  </Button>
                </div>
                <div className="mt-10 flex items-center gap-6 text-sm text-muted-foreground">
                  <div>
                    <p className="font-display text-2xl font-bold text-foreground">
                      {loading ? "—" : catalogCounts.stores}
                    </p>
                    <p>Local stores</p>
                  </div>
                  <div className="h-10 w-px bg-border" />
                  <div>
                    <p className="font-display text-2xl font-bold text-foreground">
                      {loading ? "—" : catalogCounts.products}
                    </p>
                    <p>Fresh products</p>
                  </div>
                  <div className="h-10 w-px bg-border" />
                  <div>
                    <p className="font-display text-2xl font-bold text-foreground">
                      {loading ? "—" : catalogCounts.categories}
                    </p>
                    <p>Categories</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="relative">
            <div className="relative aspect-[4/4.5] overflow-hidden rounded-[2rem] border bg-card shadow-xl">
              {slides.map((item, index) => (
                <div
                  key={item.image}
                  aria-hidden={index !== slide}
                  className={`absolute inset-0 transition-opacity ease-in-out ${
                    index === slide ? "opacity-100" : "opacity-0"
                  }`}
                  style={{ transitionDuration: `${HERO_FADE_MS}ms` }}
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover"
                    priority={index === 0}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent dark:from-black/25" />
              <div className="absolute bottom-5 left-5 right-5 z-10 rounded-2xl bg-white/92 p-4 shadow-lg backdrop-blur dark:bg-[#16211a]/92">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Freshness you can trust
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Handpicked products from verified stores
                    </p>
                  </div>
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-8 w-8 rounded-full border-2 border-white bg-primary/15 dark:border-[#16211a]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -left-4 top-10 z-10 hidden rounded-2xl border bg-card p-4 shadow-lg md:block">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-2 text-primary">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Fast delivery</p>
                  <p className="text-xs text-muted-foreground">Right to your door</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container-shell pb-8">
          <div className="flex gap-2">
            {slides.map((item, i) => (
              <button
                key={item.title}
                onClick={() => setSlide(i)}
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  i === slide ? "w-8 bg-primary" : "w-2.5 bg-primary/25 hover:bg-primary/40"
                }`}
                aria-label={`Go to slide ${i + 1}`}
                aria-pressed={i === slide}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Why FresHora"
            title="A better way to shop for everyday groceries"
            description="We combine fresh quality, fair pricing, and reliable delivery so your grocery shopping feels effortless."
            center
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Leaf,
                title: "Fresh & Quality Products",
                desc: "Carefully sourced produce and essentials from trusted local stores.",
              },
              {
                icon: BadgeDollarSign,
                title: "Affordable Prices",
                desc: "Great value on daily needs with transparent pricing and offers.",
              },
              {
                icon: Truck,
                title: "Fast Home Delivery",
                desc: "Get your groceries delivered quickly and safely to your doorstep.",
              },
              {
                icon: ShieldCheck,
                title: "Secure Payment System",
                desc: "Pay with confidence using secure checkout and trusted providers.",
              },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="h-full border-border/70">
                  <CardContent className="p-6">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <f.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {f.desc}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-pad bg-[#f7faf6] dark:bg-[#121a16]">
        <div className="container-shell">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Shop by Category"
              title="Find what your kitchen needs"
              description="Browse popular categories and discover fresh picks for every meal."
            />
            <Button variant="outline" asChild>
              <Link href="/shop">
                See the full menu <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat._id}
                href={`/shop?category=${cat._id}`}
                className="group relative overflow-hidden rounded-2xl border bg-card shadow-sm"
              >
                <div className="relative aspect-[4/4.5]">
                  <Image
                    src={
                      cat.image?.url ||
                      cat.imageUrl ||
                      "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop"
                    }
                    alt={cat.name}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 p-4">
                    <p className="font-display text-xl font-semibold text-white">
                      {cat.name}
                    </p>
                    <p className="mt-1 text-sm text-white/80">Shop now</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured (6 Cards + See the full menu) */}
      <section className="section-pad">
        <div className="container-shell">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Featured Products"
              title="Popular picks for your basket"
              description="Fresh, quality groceries selected to make everyday shopping simple."
            />
            <Button variant="outline" asChild>
              <Link href="/shop">
                See the full menu <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-10">
            {loading ? (
              <ProductGridSkeleton count={6} />
            ) : (
              <>
                {featured.length === 0 ? (
                  <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
                    No featured products right now. Browse the full menu for fresh picks.
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                )}
                <div className="mt-8 flex justify-center">
                  <Button size="lg" asChild>
                    <Link href="/shop">
                      See the full menu <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Offers */}
      <section className="section-pad bg-[#163126] text-white">
        <div className="container-shell">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">
                Special Offers
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Save more on fresh essentials every week
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-white/75">
                Grab limited-time discounts on quality groceries. From breakfast
                staples to dinner ingredients, FresHora helps you spend less
                without sacrificing freshness.
              </p>
              <div className="mt-8 flex gap-6">
                <div className="rounded-2xl bg-white/10 p-4">
                  <Clock3 className="mb-2 h-5 w-5 text-lime-300" />
                  <p className="font-semibold">Weekly deals</p>
                  <p className="text-sm text-white/70">Updated regularly</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <Star className="mb-2 h-5 w-5 text-lime-300" />
                  <p className="font-semibold">Top quality</p>
                  <p className="text-sm text-white/70">Trusted stores</p>
                </div>
              </div>
              <Button
                size="lg"
                className="mt-8 bg-lime-400 text-[#163126] hover:bg-lime-300"
                asChild
              >
                <Link href="/shop">See the full menu</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {offers.length === 0 ? (
                <div className="col-span-full flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-white/20 text-sm text-white/70">
                  No special offers right now — check back soon or browse the full menu.
                </div>
              ) : (
                offers.map((p) => (
                  <Link
                    key={p._id}
                    href={`/products/${p._id}`}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur transition hover:bg-white/10"
                  >
                    <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-white/10">
                      <Image
                        src={productImage(p)}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <p className="line-clamp-1 font-medium">{p.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-semibold text-lime-300">
                        {formatPrice(p.price)}
                      </span>
                      {p.compareAtPrice && p.compareAtPrice > p.price && (
                        <span className="text-xs text-white/50 line-through">
                          {formatPrice(p.compareAtPrice)}
                        </span>
                      )}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section-pad">
        <div className="container-shell">
          <SectionHeading
            eyebrow="How FresHora Works"
            title="Fresh groceries in three simple steps"
            description="From browsing to delivery, we make grocery shopping smooth and reliable."
            center
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Browse & Choose",
                desc: "Explore fresh products by category, store, or search and add your favorites to cart.",
                icon: ShoppingBag,
              },
              {
                step: "02",
                title: "Checkout Securely",
                desc: "Place your order with a simple checkout and pay via Cash on Delivery or SSLCommerz.",
                icon: ShieldCheck,
              },
              {
                step: "03",
                title: "Get Fast Delivery",
                desc: "Relax while your groceries are prepared and delivered fresh to your doorstep.",
                icon: Truck,
              },
            ].map((s) => (
              <div
                key={s.step}
                className="relative rounded-2xl border bg-card p-6 shadow-sm"
              >
                <span className="absolute right-5 top-5 font-display text-4xl font-bold text-primary/10">
                  {s.step}
                </span>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <s.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Local stores / CTA */}
      <section className="section-pad bg-[#f7faf6] dark:bg-[#121a16]">
        <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Shop Local"
              title="Fresh picks from verified stores"
              description="Every product comes from an active FresHora partner store in your area."
            />
            <div className="mt-8 space-y-3">
              {stores.length === 0 ? (
                <Card className="border-border/70">
                  <CardContent className="p-5 text-sm text-muted-foreground">
                    Stores will appear here as soon as they are approved.
                  </CardContent>
                </Card>
              ) : (
                stores.map((store) => (
                  <Link
                    key={store._id}
                    href={`/shop?store=${store._id}`}
                    className="block rounded-2xl border border-border/70 bg-card p-4 transition hover:border-primary/50 hover:shadow-sm"
                  >
                    <p className="font-semibold text-foreground">{store.name}</p>
                    {store.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {store.description}
                      </p>
                    )}
                  </Link>
                ))
              )}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] bg-primary p-8 text-white dark:bg-[#1a4a32] md:p-10">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
            <div className="absolute -bottom-8 left-10 h-32 w-32 rounded-full bg-lime-300/20" />
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-200">
              Ready to shop smarter?
            </p>
            <h3 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
              Bring freshness home with FresHora.
            </h3>
            <p className="mt-4 max-w-md text-white/80">
              Create an account, discover local stores, and get your groceries
              delivered with care.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90"
                asChild
              >
                <Link href="/shop">See the full menu</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
                asChild
              >
                <Link href="/register">Join FresHora</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}