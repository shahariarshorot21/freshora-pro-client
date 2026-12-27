import type { OrderStatus, PaymentStatus, Role } from "@/constants";

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: { page?: number; limit?: number; total?: number; totalPage?: number; totalPages?: number; [k: string]: unknown };
}

export interface Address {
  _id?: string;
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: { url?: string; publicId?: string };
  image?: string | null;
  role: Role;
  emailVerified?: boolean;
  addresses?: Address[];
  managedStores?: string[];
  isActive?: boolean;
  createdAt?: string;
}

export interface AuthTokens { accessToken: string; refreshToken?: string; expiresIn?: string; }
export interface AuthPayload { user: User; tokens: AuthTokens; sessionToken?: string; }

export interface Category { _id: string; name: string; slug: string; description?: string; image?: { url?: string; publicId?: string }; imageUrl?: string; isActive?: boolean; }
export interface Store {
  _id: string; name: string; slug: string; description?: string;
  logo?: { url?: string }; coverImage?: { url?: string };
  managerId: string | User; address?: { line1: string; city: string; postalCode: string; country: string; state?: string };
  contact?: { phone: string; email?: string }; isActive?: boolean;
}
export type ProductApprovalStatus = "pending" | "approved" | "rejected";

export interface Product {
  _id: string; storeId: string | Store; categoryId: string | Category; name: string; slug: string; description?: string;
  sku?: string; images?: { url: string; publicId?: string }[]; price: number; compareAtPrice?: number;
  unit: string; stock: number; reservedStock?: number; lowStockThreshold?: number; isActive?: boolean; isFeatured?: boolean;
  approvalStatus?: ProductApprovalStatus;
  ratingAverage?: number; soldCount?: number; createdAt?: string;
}
export interface CartItem {
  productId: string; name: string; image?: string; unit?: string; storeId: string; storeName?: string;
  quantity: number; unitPrice: number; lineTotal: number; stock?: number;
}
export interface Cart { _id?: string; items: CartItem[]; subtotal: number; deliveryFee: number; total: number; }
export interface OrderItem { productId: string; storeId: string | Store; name: string; image?: string; unitPrice: number; quantity: number; lineTotal: number; }
export interface OrderCustomer {
  name: string;
  email: string;
  phone?: string;
}

export interface Order {
  _id: string; orderNumber?: string; userId: string | User; customer?: OrderCustomer | null;
  items: OrderItem[]; deliveryAddress: Address; contactPhone?: string; note?: string;
  subtotal: number; deliveryFee: number; discount?: number; total: number; paymentProvider?: "cod" | "stripe" | "sslcommerz"; paymentStatus: PaymentStatus; status: OrderStatus; createdAt: string;
}
export interface Transaction { _id: string; orderId: string | Order; userId: string | User; provider: string; providerTransactionId?: string; amount: number; status: PaymentStatus; createdAt: string; }
export interface PaymentRecord extends Transaction {
  orderNumber?: string;
  customerName?: string;
  customerEmail?: string;
  gateway?: string;
  transactionId?: string;
  paymentDate?: string;
  failureReason?: string;
  verifiedAt?: string;
}
