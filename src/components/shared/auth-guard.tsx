"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { PageLoader } from "@/components/shared/loading";

function getRoleDashboard(role?: string) {
  if (role === "admin") return "/dashboard/admin/overview";
  if (role === "store_manager") return "/dashboard/manager/overview";
  return "/dashboard/customer/overview";
}

export function AuthGuard({
  roles,
  children,
}: {
  roles?: string[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (roles && roles.length > 0 && !roles.includes(user.role)) {
      router.replace(getRoleDashboard(user.role));
    }
  }, [user, loading, roles, router, pathname]);

  if (loading) return <PageLoader label="Checking your session..." />;
  if (!user) return <PageLoader label="Redirecting to login..." />;
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <PageLoader label="Redirecting to your dashboard..." />;
  }

  return <>{children}</>;
}