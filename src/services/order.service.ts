import { api } from "@/lib/api";
import type {
  ApiResponse,
  Cart,
  Order,
  PaymentRecord,
  Transaction,
} from "@/types";

export const orderService = {
  getCart: () =>
    api.get<ApiResponse<Cart>>("/orders/cart"),

  addToCart: (productId: string, quantity: number) =>
    api.post<ApiResponse<Cart>>("/orders/cart/items", {
      productId,
      quantity,
    }),

  updateCartItem: (productId: string, quantity: number) =>
    api.patch<ApiResponse<Cart>>(
      `/orders/cart/items/${productId}`,
      { quantity }
    ),

  removeCartItem: (productId: string) =>
    api.delete<ApiResponse<Cart>>(
      `/orders/cart/items/${productId}`
    ),

  checkout: (data: {
    deliveryAddress: Record<string, unknown>;
    contactPhone?: string;
    note?: string;
    paymentProvider: "cod" | "stripe" | "sslcommerz";
    productIds?: string[];
  }) =>
    api.post<
      ApiResponse<{
        order: Order;
        checkoutUrl: string;
        transaction: Transaction;
        payment: Record<string, unknown>;
      }>
    >("/orders/checkout", data),

  listOrders: (
    params?: Record<string, string | number | undefined>
  ) => {
    const searchParams = new URLSearchParams();

    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        searchParams.set(key, String(value));
      }
    });

    const query = searchParams.toString();

    return api.get<ApiResponse<Order[]>>(
      `/orders${query ? `?${query}` : ""}`
    );
  },

  getOrder: (id: string) =>
    api.get<ApiResponse<Order>>(`/orders/${id}`),

  cancelOrder: (id: string, reason?: string) =>
    api.post<ApiResponse<Order>>(
      `/orders/${id}/cancel`,
      { reason }
    ),

  updateStatus: (id: string, status: string) =>
    api.patch<ApiResponse<Order>>(
      `/orders/${id}/status`,
      { status }
    ),

  transactions: () =>
    api.get<ApiResponse<Transaction[]>>(
      "/payments/transactions"
    ),

  paymentProviders: () =>
    api.get<ApiResponse<{ providers: Array<"cod" | "stripe" | "sslcommerz"> }>>(
      "/payments/providers"
    ),

  listPayments: () =>
    api.get<ApiResponse<PaymentRecord[]>>("/payments/payments"),

  verifyStripeSession: (sessionId: string) =>
    api.post<ApiResponse<unknown>>(
      "/payments/verify-stripe-session",
      { sessionId }
    ),
};
