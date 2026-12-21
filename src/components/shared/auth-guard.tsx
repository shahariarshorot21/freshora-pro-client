"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { PageLoader } from "@/components/shared/loading";

export function AuthGuard({ roles, children }: { roles?: string[]; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (roles && !roles.includes(user.role)) {
      const dest = user.role === "admin" ? "/dashboard/admin/overview" : user.role === "store_manager" ? "/dashboard/manager/overview" : "/dashboard/customer/overview";
      router.replace(dest);
    }
  }, [user, loading, roles, router, pathname]);

  if (loading) return <PageLoader label="Checking your session..." />;
  if (!user) return <PageLoader label="Redirecting to login..." />;
  if (roles && !roles.includes(user.role)) return <PageLoader label="Redirecting..." />;
  return <>{children}</>;
}
