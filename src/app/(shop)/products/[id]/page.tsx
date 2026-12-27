"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PageLoader } from "@/components/shared/loading";
import { catalogService } from "@/services/catalog.service";
import type { Product } from "@/types";
import { formatPrice, productImage, getErrorMessage } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";
import { useAuth } from "@/providers/auth-provider";
import { toast } from "sonner";

const CART_ROUTE = "/dashboard/customer/cart";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!id) return;

    let active = true;
    setLoading(true);
    (async () => {
      try {
        const res = await catalogService.product(id);
        if (active) {
          setProduct(res.data);
          setError("");
        }
      } catch (e) {
        if (active) {
          toast.error(getErrorMessage(e, "Product not found"));
          setProduct(null);
          setError(getErrorMessage(e, "We could not load this product."));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader label="Loading product..." />;

  if (!product) {
    return (
      <div className="container-shell py-16 text-center">
        <p className="text-muted-foreground">{error || "Product not found."}</p>
        <Button asChild className="mt-4">
          <Link href="/shop">Back to shop</Link>
        </Button>
      </div>
    );
  }

  const requireSignIn = () => {
    toast.info("Please sign in to add items to your cart");
    router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
    return false;
  };

  const storeName =
    typeof product.storeId === "object"
      ? product.storeId.name
      : "FresHora Store";
  const categoryName =
    typeof product.categoryId === "object"
      ? product.categoryId.name
      : "Grocery";

  const remainingStock = Math.max(
    0,
    product.stock - (product.reservedStock || 0)
  );
  const available = remainingStock > 0 && product.isActive !== false;
  const hasDiscount =
    !!product.compareAtPrice && product.compareAtPrice > product.price;

  const discountPct = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100
      )
    : 0;

  const handleAdd = async () => {
    if (!user) return requireSignIn();
    setSubmitting(true);
    try {
      const ok = await addItem(product, qty);
      if (ok) {
        router.push(CART_ROUTE);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOrderNow = async () => {
    if (!user) return requireSignIn();
    setSubmitting(true);
    try {
      const ok = await addItem(product, qty);
      if (ok) {
        router.push(CART_ROUTE);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-shell py-10">
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] border bg-secondary/30">
          <Image
            src={productImage(product)}
            alt={product.name}
            fill
            className="object-cover"
            priority
          />
          {hasDiscount && (
            <Badge variant="warning" className="absolute left-4 top-4">
              {discountPct}% OFF
            </Badge>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{categoryName}</Badge>
            {available ? (
              <Badge variant="success">In stock</Badge>
            ) : (
              <Badge variant="danger">Out of stock</Badge>
            )}
          </div>

          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-foreground">
            {product.name}
          </h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            {product.description ||
              "Fresh, quality grocery product sourced from trusted stores."}
          </p>

          <div className="mt-6 flex items-end gap-3">
            <span className="font-display text-4xl font-bold text-primary">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="mb-1 text-lg text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
            <span className="mb-1 text-sm text-muted-foreground">
              / {product.unit}
            </span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Card className="border-border/70">
              <CardContent className="flex items-center gap-3 p-4">
                <Store className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Store</p>
                  <p className="font-medium">{storeName}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/70">
              <CardContent className="flex items-center gap-3 p-4">
                <Tag className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Available stock
                  </p>
                  <p className="font-medium">
                    {remainingStock} {product.unit}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-xl border bg-white">
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-l-xl hover:bg-accent"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center font-semibold">{qty}</span>
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-r-xl hover:bg-accent"
                onClick={() =>
                  setQty((q) =>
                    remainingStock > 0 ? Math.min(remainingStock, q + 1) : q + 1
                  )
                }
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button
              size="lg"
              variant="outline"
              onClick={handleAdd}
              disabled={!available || submitting}
              className="min-w-[160px]"
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {available ? "Add to Cart" : "Unavailable"}
            </Button>
            <Button
              size="lg"
              onClick={handleOrderNow}
              disabled={!available || submitting}
              className="min-w-[160px]"
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              Order Now
            </Button>
          </div>

          <div className="mt-8 rounded-2xl bg-secondary/60 p-5">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Fresh delivery</p>
                <p className="text-sm text-muted-foreground">
                  Carefully packed and delivered to your doorstep. Cash on
                  Delivery and SSLCommerz available at checkout.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}