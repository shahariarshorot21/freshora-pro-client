"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Product } from "@/types";
import { formatPrice, productImage } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const storeName = typeof product.storeId === "object" ? product.storeId.name : "FresHora Store";
  const categoryName = typeof product.categoryId === "object" ? product.categoryId.name : "Grocery";
  const available = (product.stock - (product.reservedStock || 0)) > 0 && product.isActive !== false;
  const hasDiscount = !!product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="group h-full overflow-hidden border-border/70">
        <Link href={`/products/${product._id}`} className="relative block aspect-[4/3.6] overflow-hidden bg-secondary/40">
          <Image src={productImage(product)} alt={product.name} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width:768px) 100vw, 33vw" />
          <div className="absolute left-3 top-3 flex gap-2">
            {hasDiscount && <Badge variant="warning">Sale</Badge>}
            {!available && <Badge variant="danger">Out of stock</Badge>}
          </div>
        </Link>
        <CardContent className="p-4">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">{categoryName}</span>
            <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{(product.ratingAverage || 4.8).toFixed(1)}</span>
          </div>
          <Link href={`/products/${product._id}`} className="block">
            <h3 className="line-clamp-1 font-semibold text-foreground">{product.name}</h3>
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">{storeName} · {product.unit}</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-primary">{formatPrice(product.price)}</p>
              {hasDiscount && <p className="text-xs text-muted-foreground line-through">{formatPrice(product.compareAtPrice!)}</p>}
            </div>
            <Button size="sm" onClick={() => addItem(product)} disabled={!available} className="rounded-lg">
              <ShoppingCart className="h-4 w-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
