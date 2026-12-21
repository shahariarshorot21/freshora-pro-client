"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingCart, User, LogOut, LayoutDashboard, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { useAuth, roleHome } from "@/providers/auth-provider";
import { useCart } from "@/providers/cart-provider";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    ...(user ? [{ href: roleHome(user.role), label: "Dashboard" }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md">
      <div className="container-shell flex h-18 items-center justify-between gap-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground", pathname === l.href && "bg-accent text-foreground")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href={user ? "/dashboard/customer/cart" : "/cart"} className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border hover:bg-accent">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">{count}</span>}
          </Link>
          {!user ? (
            <>
              <Button variant="ghost" asChild><Link href="/login">Login</Link></Button>
              <Button asChild><Link href="/register">Register</Link></Button>
            </>
          ) : (
            <div className="relative">
              <button onClick={() => setProfileOpen((v) => !v)} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium hover:bg-accent">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary"><User className="h-4 w-4" /></span>
                <span className="max-w-[120px] truncate">{user.name.split(" ")[0]}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border bg-white p-1.5 shadow-lg">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <div className="my-1 h-px bg-border" />
                  <Link href={roleHome(user.role)} onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
                  <button onClick={() => { setProfileOpen(false); logout(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</button>
                </div>
              )}
            </div>
          )}
        </div>
        <button className="inline-flex h-10 w-10 items-center justify-center rounded-xl border md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t bg-white md:hidden">
          <div className="container-shell flex flex-col gap-1 py-4">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={cn("rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent", pathname === l.href && "bg-accent")}>{l.label}</Link>
            ))}
            <Link href={user ? "/dashboard/customer/cart" : "/cart"} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent">Cart ({count})</Link>
            {!user ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button variant="outline" asChild><Link href="/login" onClick={() => setOpen(false)}>Login</Link></Button>
                <Button asChild><Link href="/register" onClick={() => setOpen(false)}>Register</Link></Button>
              </div>
            ) : (
              <Button variant="outline" className="mt-2 justify-start text-red-600" onClick={() => { setOpen(false); logout(); }}><LogOut className="mr-2 h-4 w-4" /> Logout</Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
