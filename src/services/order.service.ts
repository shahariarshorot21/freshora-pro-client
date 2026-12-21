import { api } from "@/lib/api";
import type { ApiResponse, Cart, Order, Transaction } from "@/types";

export const orderService = {
  getCart: () => api.get<ApiResponse<Cart>>("/orders/cart"),
  addToCart: (productId: string, quantity: number) => api.post<ApiResponse<Cart>>("/orders/cart/items", { productId, quantity }),
  updateCartItem: (productId: string, quantity: number) => api.patch<ApiResponse<Cart>>(`/orders/cart/items/${productId}`, { quantity }),
  removeCartItem: (productId: string) => api.delete<ApiResponse<Cart>>(`/orders/cart/items/${productId}`),
  checkout: (data: { deliveryAddress: Record<string, unknown>; contactPhone?: string; note?: string; paymentProvider: "stripe" | "sslcommerz" }) =>
    api.post<ApiResponse<{ order: Order; payment: { paymentUrl?: string; sessionId?: string; provider: string } }>>("/orders/checkout", data),
  listOrders: (params?: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => { if (v !== undefined && v !== "") sp.set(k, String(v)); });
    const q = sp.toString();
    return api.get<ApiResponse<Order[]>>(`/orders${q ? `?${q}` : ""}`);
  },
  getOrder: (id: string) => api.get<ApiResponse<Order>>(`/orders/${id}`),
  cancelOrder: (id: string, reason?: string) => api.post<ApiResponse<Order>>(`/orders/${id}/cancel`, { reason }),
  updateStatus: (id: string, status: string) => api.patch<ApiResponse<Order>>(`/orders/${id}/status`, { status }),
  transactions: () => api.get<ApiResponse<Transaction[]>>("/payments/transactions"),
  verifyStripeSession: (sessionId: string) => api.post<ApiResponse<unknown>>("/payments/verify-stripe-session", { sessionId }),
};
