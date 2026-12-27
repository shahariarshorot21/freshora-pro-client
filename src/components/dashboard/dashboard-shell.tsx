
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode, type ElementType } from "react";

import {
  Bot,
  ClipboardList,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShoppingCart,
  Store,
  UserCircle,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { useAuth } from "@/providers/auth-provider";
import { useCart } from "@/providers/cart-provider";
import { cn } from "@/lib/utils";
import { AuthGuard } from "@/components/shared/auth-guard";

export type DashLink = {
  href: string;
  label: string;
  icon: ElementType;
};

interface DashboardShellProps {
  role: "admin" | "store_manager" | "customer";
  links: DashLink[];
  children: ReactNode;
  title: string;
}

export function DashboardShell({
  role,
  links,
  children,
  title,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { count } = useCart();

  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const avatarSrc = user?.avatar?.url || user?.image || "";

  const shopLabel =
    role === "customer" ? "Back to Shop" : "Visit Website";

  const handleLogout = () => {
    setOpen(false);
    logout();
  };

  const Nav = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className="flex flex-col gap-1">
      {links.map((l) => {
        const Icon = l.icon;

        const active =
          pathname === l.href ||
          pathname.startsWith(`${l.href}/`);

        const isCart = l.href.includes("/cart");

        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => mobile && setOpen(false)}
            className={cn(
              "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
              active
                ? "bg-[#22a052] text-white shadow-sm"
                : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
            )}
          >
            <span className="flex min-w-0 items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{l.label}</span>
            </span>

            {isCart && count > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        );
      })}

      <div className="my-2 border-t border-white/15" />

      <Link
        href="/"
        onClick={() => mobile && setOpen(false)}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-emerald-100/85 transition hover:bg-white/10 hover:text-white"
      >
        <ExternalLink className="h-4 w-4 shrink-0" />
        <span className="truncate">{shopLabel}</span>
      </Link>
    </nav>
  );

  const SidebarBody = ({
    mobile = false,
  }: {
    mobile?: boolean;
  }) => (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#0b4f2b] via-[#093f22] to-[#062916] p-5 text-white">

      <div>
        {/* Sidebar Logo */}
        <div className="flex items-center justify-between">
          <Logo light />

          {mobile && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* User Information */}
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3">

          {avatarSrc ? (
            <Image
              src={avatarSrc}
              alt={user?.name || "User"}
              width={40}
              height={40}
              unoptimized
              className="h-10 w-10 shrink-0 rounded-full border border-white/20 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-semibold text-white">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
          )}

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200">
              {title}
            </p>

            <p className="truncate text-sm font-semibold text-white">
              {user?.name || "User"}
            </p>

            <p className="truncate text-[11px] text-emerald-200/75">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Navigation Title */}
        <p className="mt-6 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200/70">
          {title} Menu
        </p>

        {/* Navigation Links */}
        <div className="mt-2.5">
          <Nav mobile={mobile} />
        </div>
      </div>

      {/* Sidebar Bottom */}
      <div className="mt-6 space-y-3">

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-500/15 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-2.5">
          <Image
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop"
            alt="Fresh groceries basket"
            width={800}
            height={300}
            unoptimized
            className="h-24 w-full rounded-xl object-cover"
          />
        </div>
      </div>
    </div>
  );

  return (
    <AuthGuard roles={[role]}>
      <div className="flex min-h-screen bg-[#f4f7f5]">

        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <SidebarBody />
          </div>
        </aside>

        {/* Mobile Drawer */}
        {open && (
          <div
            className="fixed inset-0 z-50 bg-black/45 lg:hidden"
            onClick={() => setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard navigation"
              className="h-full w-[280px] max-w-[85vw] overflow-y-auto shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <SidebarBody mobile />
            </div>
          </div>
        )}

        {/* Right Side */}
        <div className="flex min-w-0 flex-1 flex-col">

          {/* Mobile Header */}
          <div className="flex items-center justify-between gap-3 border-b bg-white px-4 py-3 lg:hidden">

            <div className="flex min-w-0 items-center gap-2.5">
              <Logo />

              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                  {title}
                </p>

                <p className="truncate text-sm font-semibold text-foreground">
                  {user?.name || "User"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-white"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          {/* Dashboard Content */}
          <main className="min-w-0 flex-1 p-4 lg:p-7">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}

/* =========================
   ADMIN DASHBOARD LINKS
========================= */

export const adminLinks: DashLink[] = [
  {
    href: "/dashboard/admin/overview",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/admin/managers",
    label: "Manage Users",
    icon: Users,
  },
  {
    href: "/dashboard/admin/stores",
    label: "Stores",
    icon: Store,
  },
  {
    href: "/dashboard/admin/products",
    label: "Products",
    icon: Package,
  },
  {
    href: "/dashboard/admin/orders",
    label: "Orders",
    icon: ClipboardList,
  },
  {
    href: "/dashboard/admin/transactions",
    label: "Transactions",
    icon: Wallet,
  },
  {
    href: "/dashboard/admin/profile",
    label: "My Profile",
    icon: UserCircle,
  },
];

/* =========================
   STORE MANAGER LINKS
========================= */

export const managerLinks: DashLink[] = [
  {
    href: "/dashboard/manager/overview",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/manager/store",
    label: "My Store",
    icon: Store,
  },
  {
    href: "/dashboard/manager/add-product",
    label: "Add Products",
    icon: PlusCircle,
  },
  {
    href: "/dashboard/manager/orders",
    label: "Manage Orders",
    icon: ClipboardList,
  },
  {
    href: "/dashboard/manager/payments",
    label: "Payments",
    icon: CreditCard,
  },
  {
    href: "/dashboard/manager/profile",
    label: "My Profile",
    icon: UserCircle,
  },
];

/* =========================
   CUSTOMER DASHBOARD LINKS
========================= */

export const customerLinks: DashLink[] = [
  {
    href: "/dashboard/customer/overview",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/customer/cart",
    label: "My Cart",
    icon: ShoppingCart,
  },
  {
    href: "/dashboard/customer/checkout",
    label: "Checkout",
    icon: CreditCard,
  },
  {
    href: "/dashboard/customer/orders",
    label: "My Orders",
    icon: Package,
  },
  {
    href: "/dashboard/customer/ai-assistant",
    label: "AI Assistant",
    icon: Bot,
  },
  {
    href: "/dashboard/customer/profile",
    label: "My Profile",
    icon: UserCircle,
  },
];
