import { api } from "@/lib/api";
import type { ApiResponse, AuthPayload, User } from "@/types";

export const authService = {
  register: (data: { name: string; email: string; password: string; role: "store_manager" | "customer"; avatar?: string; phone?: string }) =>
    api.post<ApiResponse<AuthPayload>>("/auth/register", data, { auth: false }),
  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<AuthPayload>>("/auth/login", data, { auth: false }),
  google: (idToken: string) =>
    api.post<ApiResponse<AuthPayload>>("/auth/google", { idToken }, { auth: false }),
  logout: () =>
    api.post<ApiResponse<{ success: boolean }>>("/auth/logout", undefined, {
      credentials: "include",
    }),
  forgotPassword: (email: string) =>
    api.post<ApiResponse<{ devResetUrl?: string } | null>>(
      "/auth/forgot-password",
      { email },
      { auth: false }
    ),
  resetPassword: (token: string, password: string) =>
    api.post<ApiResponse<{ success: boolean }>>(
      "/auth/reset-password",
      { token, password },
      { auth: false }
    ),
  me: () => api.get<ApiResponse<User>>("/auth/me"),
  updateProfile: (data: Partial<User> & { avatar?: string }) => api.patch<ApiResponse<User>>("/auth/me", data),
  listUsers: () => api.get<ApiResponse<User[]>>("/auth/users"),
  updateUser: (userId: string, data: { name?: string; role?: string; isActive?: boolean }) =>
    api.patch<ApiResponse<User>>(`/auth/users/${userId}`, data),
  createManager: (data: { name: string; email: string; password: string; phone?: string }) =>
    api.post<ApiResponse<User>>("/auth/managers", data),
};
