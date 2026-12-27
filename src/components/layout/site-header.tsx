
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  ShoppingCart,
  User,
  LogOut,
  LayoutDashboard,
  X,
  ChevronDown,
  Moon,
  Sun,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { useAuth, roleHome } from "@/providers/auth-provider";
import { useCart } from "@/providers/cart-provider";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { resolvedTheme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setProfileOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  const links = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    ...(user
      ? [{ href: roleHome(user.role), label: "Dashboard" }]
      : []),
  ];

  const cartHref = "/dashboard/customer/cart";

  const avatarUrl = user?.avatar?.url || user?.image || "";

  const handleLogout = () => {
    setProfileOpen(false);
    setOpen(false);
    logout();
  };

  const isDark = mounted && resolvedTheme === "dark";

  const themeToggle = (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-background/70 text-foreground transition hover:bg-accent"
    >
      {mounted ? (
        isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />
      ) : (
        <span className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="container-shell flex h-[72px] items-center justify-between gap-4 py-3">

        {/* Logo */}
        <Logo />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground",
                pathname === link.href && "bg-accent text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 md:flex">
          {themeToggle}

          {/* Shopping Cart */}
          <Link
            href={cartHref}
            aria-label="Shopping cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-background/70 transition hover:bg-accent"
          >
            <ShoppingCart className="h-5 w-5" />

            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>

          {/* Authentication */}
          {!user ? (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Login</Link>
              </Button>

              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </>
          ) : (
            <div className="relative" ref={profileRef}>

              {/* Profile Button */}
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
                className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition hover:bg-accent"
              >
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={user.name || "User"}
                    width={28}
                    height={28}
                    unoptimized
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <User className="h-4 w-4" />
                  </span>
                )}

                <span className="max-w-[120px] truncate">
                  {user.name.split(" ")[0]}
                </span>

                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform",
                    profileOpen && "rotate-180"
                  )}
                />
              </button>

              {/* Profile Dropdown */}
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg">

                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold">
                      {user.name}
                    </p>

                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <div className="my-1 h-px bg-border" />

                  <Link
                    href={roleHome(user.role)}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          {themeToggle}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-background/70"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <div className="border-t bg-background md:hidden">
          <div className="container-shell flex flex-col gap-1 py-4">

            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent",
                  pathname === link.href && "bg-accent"
                )}
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile Cart */}
            <Link
              href={cartHref}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent"
            >
              <span>My Cart</span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                {count}
              </span>
            </Link>

            {/* Mobile Authentication */}
            {!user ? (
              <div className="mt-2 grid grid-cols-2 gap-2">

                <Button variant="outline" asChild>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                  >
                    Login
                  </Link>
                </Button>

                <Button asChild>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                  >
                    Register
                  </Link>
                </Button>

              </div>
            ) : (
              <>
                {/* Mobile Profile */}
                <div className="mt-2 flex items-center gap-3 rounded-xl border p-3">

                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={user.name || "User"}
                      width={40}
                      height={40}
                      unoptimized
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <User className="h-5 w-5" />
                    </span>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="mt-2 justify-start text-red-600 dark:text-red-400"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
