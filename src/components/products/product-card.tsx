"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Star, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Product } from "@/types";
import { formatPrice, productImage } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";
import { useState } from "react";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);

  const storeName =
    typeof product.storeId === "object"
      ? product.storeId.name
      : "FresHora Store";
  const categoryName =
    typeof product.categoryId === "object"
      ? product.categoryId.name
      : "Grocery";

  const availableQty = Math.max(0, product.stock - (product.reservedStock || 0));
  const available = availableQty > 0 && product.isActive !== false;
  const lowStock = available && availableQty <= 5;
  const hasRating = typeof product.ratingAverage === "number" && product.ratingAverage > 0;

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addItem(product);
    } finally {
      setAdding(false);
    }
  };

  const hasDiscount =
    !!product.compareAtPrice && product.compareAtPrice > product.price;

  const discountPct = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100
      )
    : 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >
      <Card className="group flex h-full flex-col overflow-hidden border-border/70">
        <Link
          href={`/products/${product._id}`}
          className="relative block aspect-[4/3.4] w-full shrink-0 overflow-hidden bg-secondary/40"
        >
          <Image
            src={productImage(product)}
            alt={product.name}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(max-width:768px) 100vw, 33vw"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {hasDiscount && <Badge variant="warning">-{discountPct}%</Badge>}
            {!available && <Badge variant="danger">Out of stock</Badge>}
          </div>
        </Link>

        <CardContent className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate">{categoryName}</span>
              {hasRating && (
                <span className="inline-flex shrink-0 items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {(product.ratingAverage ?? 0).toFixed(1)}
                </span>
              )}
            </div>

            <Link href={`/products/${product._id}`} className="block">
              <h3 className="line-clamp-1 font-semibold text-foreground transition-colors group-hover:text-primary">
                {product.name}
              </h3>
            </Link>

            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
              {storeName} · {product.unit}
            </p>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <p className="text-lg font-bold text-primary">
                  {formatPrice(product.price)}
                </p>
                {hasDiscount && (
                  <p className="text-xs text-muted-foreground line-through">
                    {formatPrice(product.compareAtPrice!)}
                  </p>
                )}
              </div>
              <span
                className={`text-[11px] font-medium ${
                  available ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {!available
                  ? "Unavailable"
                  : lowStock
                    ? `Only ${availableQty} left`
                    : "In stock"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant="outline"
                asChild
                className="rounded-lg"
              >
                <Link href={`/products/${product._id}`}>
                  <Eye className="mr-1.5 h-3.5 w-3.5" />
                  Details
                </Link>
              </Button>
              <Button
                size="sm"
                onClick={handleAdd}
                disabled={!available || adding}
                className="rounded-lg"
              >
                <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
                {adding ? "Adding..." : "Add"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}