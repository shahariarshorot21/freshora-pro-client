import { api } from "@/lib/api";
import type { ApiResponse } from "@/types";

export const dashboardService = {
  admin: () => api.get<ApiResponse<Record<string, unknown>>>("/dashboard/admin"),
  manager: () => api.get<ApiResponse<Record<string, unknown>>>("/dashboard/manager"),
  customer: () => api.get<ApiResponse<Record<string, unknown>>>("/dashboard/customer"),
};
