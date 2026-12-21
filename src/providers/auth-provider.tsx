"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authService } from "@/services/auth.service";
import { storage } from "@/lib/storage";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, redirect?: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: "store_manager" | "customer"; avatar?: string; phone?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleHome(role?: string) {
  if (role === "admin") return "/dashboard/admin/overview";
  if (role === "store_manager") return "/dashboard/manager/overview";
  return "/dashboard/customer/overview";
}

function normalizeUser(u: User): User { return { ...u, _id: u._id || u.id }; }

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = async () => {
    const token = storage.getToken();
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const res = await authService.me();
      setUser(normalizeUser(res.data));
    } catch {
      storage.clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refreshUser(); }, []);

  const login = async (email: string, password: string, redirect?: string) => {
    const res = await authService.login({ email, password });
    storage.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken || "");
    setUser(normalizeUser(res.data.user));
    toast.success("Welcome back to FresHora!");
    router.push(redirect || roleHome(res.data.user.role));
  };

  const register = async (payload: { name: string; email: string; password: string; role: "store_manager" | "customer"; avatar?: string; phone?: string }) => {
    const res = await authService.register(payload);
    storage.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken || "");
    setUser(normalizeUser(res.data.user));
    toast.success("Account created successfully!");
    router.push(roleHome(res.data.user.role));
  };

  const logout = () => {
    storage.clearTokens();
    setUser(null);
    toast.success("Logged out");
    router.push("/");
  };

  const hasRole = (...roles: string[]) => !!user && roles.includes(user.role);
  return <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, hasRole }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
