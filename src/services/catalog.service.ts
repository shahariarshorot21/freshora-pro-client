import { api } from "@/lib/api";
import type { ApiResponse, Category, Product, Store } from "@/types";

type ListParams = Record<string, string | number | boolean | undefined>;

function qs(params: ListParams = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== null) sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export const catalogService = {
  products: (params?: ListParams, auth = false) => api.get<ApiResponse<Product[]>>(`/products${qs(params)}`, { auth }),
  product: (id: string) => api.get<ApiResponse<Product>>(`/products/${id}`, { auth: false }),
  createProduct: (data: Record<string, unknown>) => api.post<ApiResponse<Product>>("/products", data),
  updateProduct: (id: string, data: Record<string, unknown>) => api.patch<ApiResponse<Product>>(`/products/${id}`, data),
  setApprovalStatus: (id: string, approvalStatus: "pending" | "approved" | "rejected") =>
    api.patch<ApiResponse<Product>>(`/products/${id}/approval`, { approvalStatus }),
  deleteProduct: (id: string) => api.delete<ApiResponse<null>>(`/products/${id}`),
  uploadProductImages: (id: string, files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("images", f));
    return api.post<ApiResponse<Product>>(`/products/${id}/images`, fd);
  },
  categories: (params?: ListParams) => api.get<ApiResponse<Category[]>>(`/categories${qs(params)}`, { auth: false }),
  stores: (params?: ListParams) => api.get<ApiResponse<Store[]>>(`/stores${qs(params)}`, { auth: false }),
};
