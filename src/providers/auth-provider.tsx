"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authService } from "@/services/auth.service";
import { betterAuthClient } from "@/lib/better-auth-client";
import { storage } from "@/lib/storage";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (
    email: string,
    password: string,
    redirect?: string
  ) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: "store_manager" | "customer";
    avatar?: string;
    phone?: string;
  }) => Promise<void>;
  googleLogin: (idToken: string, redirect?: string) => Promise<void>;
  completeSocialLogin: (socialUser: User, redirect?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleHome(role?: string) {
  if (role === "admin") {
    return "/dashboard/admin/overview";
  }

  if (role === "store_manager") {
    return "/dashboard/manager/overview";
  }

  return "/dashboard/customer/overview";
}

function normalizeUser(user: User): User {
  return {
    ...user,
    _id: user._id || user.id,
  };
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  const refreshUser = useCallback(async () => {
    const token = storage.getToken();

    if (!token) {
      try {
        const session = await betterAuthClient.getSession();

        if (session.data?.session && session.data.user) {
          const response = await authService.me();

          if (response.data) {
            setUser(normalizeUser(response.data));
            setLoading(false);
            return;
          }
        }
      } catch (error) {
        console.error("Better Auth session verification failed:", error);
      }

      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await authService.me();

      if (response.data) {
        setUser(normalizeUser(response.data));
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("User session verification failed:", error);

      storage.clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (
    email: string,
    password: string,
    redirect?: string
  ) => {
    const response = await authService.login({
      email,
      password,
    });

    const accessToken = response.data?.tokens?.accessToken;
    const refreshToken = response.data?.tokens?.refreshToken;

    if (!accessToken) {
      throw new Error("Login successful but access token was not received.");
    }

    storage.setTokens(accessToken, refreshToken || "");

    const loggedInUser = normalizeUser(response.data.user);

    setUser(loggedInUser);

    toast.success("Welcome back to FresHora!");

    router.push(redirect || roleHome(loggedInUser.role));
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role: "store_manager" | "customer";
    avatar?: string;
    phone?: string;
  }) => {
    const response = await authService.register(payload);

    const accessToken = response.data?.tokens?.accessToken;
    const refreshToken = response.data?.tokens?.refreshToken;

    if (!accessToken) {
      throw new Error("Registration completed but access token was not received.");
    }

    storage.setTokens(accessToken, refreshToken || "");

    const registeredUser = normalizeUser(response.data.user);

    setUser(registeredUser);

    toast.success("Account created successfully!");

    router.push(roleHome(registeredUser.role));
  };

  const googleLogin = async (idToken: string, redirect?: string) => {
    const response = await authService.google(idToken);

    const accessToken = response.data?.tokens?.accessToken;
    const refreshToken = response.data?.tokens?.refreshToken;

    if (!accessToken) {
      throw new Error("Google sign-in succeeded but access token was not received.");
    }

    storage.setTokens(accessToken, refreshToken || "");

    const signedInUser = normalizeUser(response.data.user);
    setUser(signedInUser);

    toast.success("Welcome back to FresHora!");

    router.push(redirect || roleHome(signedInUser.role));
  };

  const completeSocialLogin = async (socialUser: User, redirect?: string) => {
    const authenticatedUser = normalizeUser(socialUser);

    setUser(authenticatedUser);
    setLoading(false);

    toast.success("Welcome back to FresHora!");

    router.replace(redirect || roleHome(authenticatedUser.role));
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if the backend session is already expired.
    }

    storage.clearTokens();
    setUser(null);

    toast.success("Logged out successfully.");

    router.push("/");
  };

  const hasRole = (...roles: string[]) => {
    return !!user && roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        completeSocialLogin,
        logout,
        refreshUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}
