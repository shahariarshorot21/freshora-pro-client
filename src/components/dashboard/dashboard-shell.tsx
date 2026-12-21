"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, Boxes, ClipboardList, LayoutDashboard, LogOut, Menu, Package, PlusCircle, ShoppingCart, Store, UserCircle, Users, Wallet, X } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";
import { AuthGuard } from "@/components/shared/auth-guard";

export type DashLink = { href: string; label: string; icon: React.ElementType };

export function DashboardShell({ role, links, children, title }: { role: "admin" | "store_manager" | "customer"; links: DashLink[]; children: React.ReactNode; title: string }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const Nav = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className="flex flex-col gap-1">
      {links.map((l) => {
        const Icon = l.icon;
        const active = pathname === l.href;
        return (
          <Link key={l.href} href={l.href} onClick={() => mobile && setOpen(false)} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition", active ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
            <Icon className="h-4 w-4" /> {l.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <AuthGuard roles={[role]}>
      <div className="min-h-[calc(100vh-5rem)] bg-[#f6faf6]">
        <div className="container-shell py-6">
          <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{title}</p>
              <p className="text-sm text-muted-foreground">Welcome, {user?.name?.split(" ")[0]}</p>
            </div>
            <button onClick={() => setOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-white"><Menu className="h-5 w-5" /></button>
          </div>
          {open && (
            <div className="fixed inset-0 z-50 bg-black/30 lg:hidden" onClick={() => setOpen(false)}>
              <div className="h-full w-[280px] bg-white p-4" onClick={(e) => e.stopPropagation()}>
                <div className="mb-6 flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-accent"><X className="h-5 w-5" /></button></div>
                <Nav mobile />
                <button onClick={() => { logout(); setOpen(false); }} className="mt-6 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</button>
              </div>
            </div>
          )}
          <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="hidden rounded-2xl border bg-white p-4 shadow-sm lg:block lg:self-start">
              <div className="mb-6 border-b pb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{title}</p>
                <p className="mt-1 font-semibold text-foreground">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <Nav />
              <button onClick={logout} className="mt-6 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</button>
            </aside>
            <main className="min-w-0">{children}</main>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}

export const adminLinks: DashLink[] = [
  { href: "/dashboard/admin/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/managers", label: "Store Managers", icon: Users },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: Wallet },
  { href: "/dashboard/admin/profile", label: "Profile", icon: UserCircle },
];
export const managerLinks: DashLink[] = [
  { href: "/dashboard/manager/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/manager/store", label: "My Store", icon: Store },
  { href: "/dashboard/manager/add-product", label: "Add Product", icon: PlusCircle },
  { href: "/dashboard/manager/orders", label: "Manage Orders", icon: ClipboardList },
  { href: "/dashboard/manager/profile", label: "Profile", icon: UserCircle },
];
export const customerLinks: DashLink[] = [
  { href: "/dashboard/customer/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/customer/cart", label: "My Cart", icon: ShoppingCart },
  { href: "/dashboard/customer/orders", label: "My Orders", icon: Package },
  { href: "/dashboard/customer/profile", label: "Profile", icon: UserCircle },
];
