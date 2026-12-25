"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { storage } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/config";
import type { CartItem, Product } from "@/types";
import { useAuth } from "./auth-provider";
import { orderService } from "@/services/order.service";
import { getErrorMessage } from "@/lib/utils";

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  loading: boolean;
  addItem: (product: Product, quantity?: number) => Promise<boolean>;
  updateQty: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clear: () => void;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);
const calc = (items: CartItem[]) => ({
  count: items.reduce((s, i) => s + i.quantity, 0),
  subtotal: items.reduce((s, i) => s + i.lineTotal, 0),
});

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    if (user) {
      try {
        setLoading(true);
        const res = await orderService.getCart();
        setItems(res.data?.items || []);
      } catch {
        setItems(storage.get<CartItem[]>(STORAGE_KEYS.cart) || []);
      } finally {
        setLoading(false);
      }
    } else {
      setItems(storage.get<CartItem[]>(STORAGE_KEYS.cart) || []);
    }
  };

  useEffect(() => {
    refresh();
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [user?.email]);

  const persistLocal = (next: CartItem[]) => {
    setItems(next);
    storage.set(STORAGE_KEYS.cart, next);
  };

  const addLocalItem = (product: Product, quantity: number) => {
    const existing = storage.get<CartItem[]>(STORAGE_KEYS.cart) || [];
    const idx = existing.findIndex((i) => i.productId === product._id);
    const price = product.price;
    let next: CartItem[];
    if (idx >= 0) {
      next = [...existing];
      const q = next[idx].quantity + quantity;
      next[idx] = { ...next[idx], quantity: q, lineTotal: q * price };
    } else {
      const storeName =
        typeof product.storeId === "object" ? product.storeId.name : undefined;
      const storeId =
        typeof product.storeId === "string"
          ? product.storeId
          : product.storeId._id;
      next = [
        ...existing,
        {
          productId: product._id,
          name: product.name,
          image: product.images?.[0]?.url,
          unit: product.unit,
          storeId,
          storeName,
          quantity,
          unitPrice: price,
          lineTotal: price * quantity,
          stock: product.stock,
        },
      ];
    }
    persistLocal(next);
  };

  const addItem = async (product: Product, quantity = 1): Promise<boolean> => {
    const safeQty = Math.max(1, Math.min(100, Math.trunc(quantity)));
    const isBackendId = OBJECT_ID_REGEX.test(product._id);

    if (!user || !isBackendId) {
      addLocalItem(product, safeQty);
      toast.success(`${product.name} added to cart`);
      return true;
    }

    try {
      setLoading(true);
      const res = await orderService.addToCart(product._id, safeQty);
      setItems(res.data?.items || []);
      toast.success(`${product.name} added to cart`);
      return true;
    } catch (e) {
      toast.error(getErrorMessage(e, "Could not add to cart"));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateQty = async (productId: string, quantity: number) => {
    if (quantity < 1) return removeItem(productId);
    if (!user || !OBJECT_ID_REGEX.test(productId)) {
      const next = (storage.get<CartItem[]>(STORAGE_KEYS.cart) || []).map((i) =>
        i.productId === productId
          ? { ...i, quantity, lineTotal: quantity * i.unitPrice }
          : i,
      );
      persistLocal(next);
      return;
    }
    try {
      setLoading(true);
      const res = await orderService.updateCartItem(productId, quantity);
      setItems(res.data?.items || []);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (productId: string) => {
    if (!user || !OBJECT_ID_REGEX.test(productId)) {
      persistLocal(
        (storage.get<CartItem[]>(STORAGE_KEYS.cart) || []).filter(
          (i) => i.productId !== productId,
        ),
      );
      return;
    }
    try {
      setLoading(true);
      const res = await orderService.removeCartItem(productId);
      setItems(res.data?.items || []);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setItems([]);
    storage.remove(STORAGE_KEYS.cart);
  };

  const clearCart = async () => {
    clear();
    if (user) {
      try {
        await refresh();
      } catch {
        // ignore
      }
    }
  };

  const totals = useMemo(() => calc(items), [items]);
  return (
    <CartContext.Provider
      value={{
        items,
        count: totals.count,
        subtotal: totals.subtotal,
        loading,
        addItem,
        updateQty,
        removeItem,
        clear,
        clearCart,
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}