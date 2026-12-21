"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Truck, ShieldCheck, BadgeDollarSign, Leaf, Clock3, Star, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/shared/loading";
import { catalogService } from "@/services/catalog.service";
import type { Category, Product } from "@/types";

const slides = [
  {
    eyebrow: "Fresh from trusted stores",
    title: "Groceries that feel as fresh as your morning market.",
    description: "Shop crisp produce, pantry staples, and daily essentials from local stores with fast delivery and fair prices.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600&auto=format&fit=crop",
    cta: "Shop Fresh Picks",
  },
  {
    eyebrow: "Smart savings every day",
    title: "Fill your basket with quality deals, not compromises.",
    description: "Discover special offers on everyday groceries, from breakfast favorites to household must-haves.",
    image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1600&auto=format&fit=crop",
    cta: "Explore Offers",
  },
  {
    eyebrow: "Delivered with care",
    title: "Your weekly grocery run, reimagined for modern life.",
    description: "Plan meals, shop smarter, and get groceries delivered safely to your door with FresHora.",
    image: "https://images.unsplash.com/photo-1516594798947-e65505dbb29d?q=80&w=1600&auto=format&fit=crop",
    cta: "Start Shopping",
  },
];

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [pRes, cRes] = await Promise.all([
          catalogService.products({ limit: 8, page: 1 }),
          catalogService.categories({ limit: 8, page: 1 }),
        ]);
        setProducts(pRes.data || []);
        setCategories(cRes.data || []);
      } catch {
        setProducts([]);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const offers = products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 4);
  const featured = products.slice(0, 8);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#eff7f0]">
        <div className="container-shell grid min-h-[78vh] items-center gap-8 py-10 lg:grid-cols-2 lg:py-16">
          <motion.div key={slide} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative z-10 max-w-2xl">
            <p className="mb-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm">
              <Leaf className="mr-2 h-4 w-4" /> {slides[slide].eyebrow}
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {slides[slide].title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">{slides[slide].description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild><Link href="/shop">{slides[slide].cta} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button size="lg" variant="outline" asChild><Link href="/register">Create Account</Link></Button>
            </div>
            <div className="mt-10 flex items-center gap-6 text-sm text-muted-foreground">
              <div><p className="font-display text-2xl font-bold text-foreground">5k+</p><p>Happy shoppers</p></div>
              <div className="h-10 w-px bg-border" />
              <div><p className="font-display text-2xl font-bold text-foreground">Fast</p><p>Doorstep delivery</p></div>
              <div className="h-10 w-px bg-border" />
              <div><p className="font-display text-2xl font-bold text-foreground">Fresh</p><p>Quality picks</p></div>
            </div>
          </motion.div>
          <motion.div key={`img-${slide}`} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="relative">
            <div className="relative aspect-[4/4.5] overflow-hidden rounded-[2rem] border bg-white shadow-xl">
              <Image src={slides[slide].image} alt="Fresh groceries" fill className="object-cover" priority />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/92 p-4 shadow-lg backdrop-blur">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Freshness you can trust</p>
                    <p className="text-xs text-muted-foreground">Handpicked products from verified stores</p>
                  </div>
                  <div className="flex -space-x-2">
                    {[1,2,3].map((i) => <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-primary/15" />)}
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -left-4 top-10 hidden rounded-2xl bg-white p-4 shadow-lg md:block">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-2 text-primary"><Truck className="h-5 w-5" /></div>
                <div><p className="text-sm font-semibold">Fast delivery</p><p className="text-xs text-muted-foreground">Right to your door</p></div>
              </div>
            </div>
          </motion.div>
        </div>
        <div className="container-shell pb-8">
          <div className="flex gap-2">
            {slides.map((_, i) => (
              <button key={i} onClick={() => setSlide(i)} className={`h-2.5 rounded-full transition-all ${i === slide ? "w-8 bg-primary" : "w-2.5 bg-primary/25"}`} aria-label={`Go to slide ${i + 1}`} />
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="section-pad">
        <div className="container-shell">
          <SectionHeading eyebrow="Why FresHora" title="A better way to shop for everyday groceries" description="We combine fresh quality, fair pricing, and reliable delivery so your grocery shopping feels effortless." center />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Leaf, title: "Fresh & Quality Products", desc: "Carefully sourced produce and essentials from trusted local stores." },
              { icon: BadgeDollarSign, title: "Affordable Prices", desc: "Great value on daily needs with transparent pricing and offers." },
              { icon: Truck, title: "Fast Home Delivery", desc: "Get your groceries delivered quickly and safely to your doorstep." },
              { icon: ShieldCheck, title: "Secure Payment System", desc: "Pay with confidence using secure checkout and trusted providers." },
            ].map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card className="h-full border-border/70">
                  <CardContent className="p-6">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><f.icon className="h-6 w-6" /></div>
                    <h3 className="text-lg font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-pad bg-[#f7faf6]">
        <div className="container-shell">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Shop by Category" title="Find what your kitchen needs" description="Browse popular categories and discover fresh picks for every meal." />
            <Button variant="outline" asChild><Link href="/shop">View all <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          </div>
          <div className="mt-10 grid gap-4 grid-cols-2 md:grid-cols-4">
            {(categories.length ? categories : [
              { _id: 'c1', name: 'Fresh Vegetables', slug: 'vegetables', imageUrl: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?q=80&w=800&auto=format&fit=crop' },
              { _id: 'c2', name: 'Fruits', slug: 'fruits', imageUrl: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?q=80&w=800&auto=format&fit=crop' },
              { _id: 'c3', name: 'Dairy & Eggs', slug: 'dairy', imageUrl: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?q=80&w=800&auto=format&fit=crop' },
              { _id: 'c4', name: 'Pantry Staples', slug: 'pantry', imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=800&auto=format&fit=crop' },
            ]).slice(0, 4).map((cat) => (
              <Link key={cat._id} href={`/shop?category=${cat._id}`} className="group relative overflow-hidden rounded-2xl border bg-white shadow-sm">
                <div className="relative aspect-[4/4.5]">
                  <Image src={(cat as Category).imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop'} alt={cat.name} fill className="object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 p-4">
                    <p className="font-display text-xl font-semibold text-white">{cat.name}</p>
                    <p className="mt-1 text-sm text-white/80">Shop now</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section-pad">
        <div className="container-shell">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Featured Products" title="Popular picks for your basket" description="Fresh, quality groceries selected to make everyday shopping simple." />
            <Button variant="outline" asChild><Link href="/shop">Browse shop <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          </div>
          <div className="mt-10">
            {loading ? <ProductGridSkeleton count={8} /> : featured.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featured.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-muted-foreground">
                <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-primary/50" />
                <p className="font-medium text-foreground">Products will appear here once the backend is connected.</p>
                <p className="mt-1 text-sm">Make sure the FresHora API is running and has products.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Offers */}
      <section className="section-pad bg-[#163126] text-white">
        <div className="container-shell">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">Special Offers</p>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Save more on fresh essentials every week</h2>
              <p className="mt-4 max-w-xl text-white/75 leading-7">Grab limited-time discounts on quality groceries. From breakfast staples to dinner ingredients, FresHora helps you spend less without sacrificing freshness.</p>
              <div className="mt-8 flex gap-6">
                <div className="rounded-2xl bg-white/10 p-4"><Clock3 className="mb-2 h-5 w-5 text-lime-300" /><p className="font-semibold">Weekly deals</p><p className="text-sm text-white/70">Updated regularly</p></div>
                <div className="rounded-2xl bg-white/10 p-4"><Star className="mb-2 h-5 w-5 text-lime-300" /><p className="font-semibold">Top quality</p><p className="text-sm text-white/70">Trusted stores</p></div>
              </div>
              <Button size="lg" className="mt-8 bg-lime-400 text-[#163126] hover:bg-lime-300" asChild><Link href="/shop">Shop Offers</Link></Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(offers.length ? offers : featured.slice(0, 4)).slice(0, 4).map((p) => (
                <Link key={p._id} href={`/products/${p._id}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur transition hover:bg-white/10">
                  <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-white/10">
                    <Image src={productImage(p)} alt={p.name} fill className="object-cover" />
                  </div>
                  <p className="line-clamp-1 font-medium">{p.name}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-semibold text-lime-300">{formatPrice(p.price)}</span>
                    {p.compareAtPrice && p.compareAtPrice > p.price && <span className="text-xs text-white/50 line-through">{formatPrice(p.compareAtPrice)}</span>}
                  </div>
                </Link>
              ))}
              {!loading && products.length === 0 && Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="mb-3 aspect-square rounded-xl bg-white/10" /><div className="h-4 w-2/3 rounded bg-white/10" /><div className="mt-2 h-4 w-1/3 rounded bg-white/10" /></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section-pad">
        <div className="container-shell">
          <SectionHeading eyebrow="How FresHora Works" title="Fresh groceries in three simple steps" description="From browsing to delivery, we make grocery shopping smooth and reliable." center />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { step: "01", title: "Browse & Choose", desc: "Explore fresh products by category, store, or search and add your favorites to cart.", icon: ShoppingBag },
              { step: "02", title: "Checkout Securely", desc: "Place your order with a simple checkout and pay via Cash on Delivery or SSLCommerz.", icon: ShieldCheck },
              { step: "03", title: "Get Fast Delivery", desc: "Relax while your groceries are prepared and delivered fresh to your doorstep.", icon: Truck },
            ].map((s) => (
              <div key={s.step} className="relative rounded-2xl border bg-white p-6 shadow-sm">
                <span className="absolute right-5 top-5 font-display text-4xl font-bold text-primary/10">{s.step}</span>
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><s.icon className="h-6 w-6" /></div>
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials / CTA */}
      <section className="section-pad bg-[#f7faf6]">
        <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="What Customers Say" title="Loved by busy households" description="FresHora helps families shop smarter and eat fresher every day." />
            <div className="mt-8 space-y-4">
              {[
                { name: "Amina Rahman", text: "The produce is always fresh and the delivery is on time. FresHora made my weekly shopping so much easier." },
                { name: "Tanvir Hasan", text: "I love the clean interface and quick checkout. The offers are genuinely useful for everyday groceries." },
              ].map((t) => (
                <Card key={t.name} className="border-border/70">
                  <CardContent className="p-5">
                    <div className="mb-2 flex text-amber-400">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
                    <p className="text-sm leading-6 text-muted-foreground">“{t.text}”</p>
                    <p className="mt-3 font-semibold text-foreground">{t.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] bg-primary p-8 text-white md:p-10">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
            <div className="absolute -bottom-8 left-10 h-32 w-32 rounded-full bg-lime-300/20" />
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-200">Ready to shop smarter?</p>
            <h3 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">Bring freshness home with FresHora.</h3>
            <p className="mt-4 max-w-md text-white/80">Create an account, discover local stores, and get your groceries delivered with care.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90" asChild><Link href="/shop">Shop Now</Link></Button>
              <Button size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10" asChild><Link href="/register">Join FresHora</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
