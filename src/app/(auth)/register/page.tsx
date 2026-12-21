"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Store,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { registerSchema, type RegisterValues } from "@/schemas/auth";

import { useAuth } from "@/providers/auth-provider";
import { getErrorMessage } from "@/lib/utils";

export default function RegisterPage() {
  const { register: registerUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "customer",
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (values: RegisterValues) => {
    setLoading(true);

    try {
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        avatar: values.photoUrl || undefined,
      });
    } catch (e) {
      toast.error(getErrorMessage(e, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-shell grid min-h-[calc(100vh-5rem)] items-center gap-10 py-10 lg:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="order-2 lg:order-1"
      >
        <Card className="mx-auto max-w-lg border-border/70 shadow-sm">
          <CardHeader className="space-y-2">
            <CardTitle className="font-display text-3xl">
              Create your account
            </CardTitle>

            <CardDescription>
              Join FresHora and start shopping smarter.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label
                  htmlFor="role-customer"
                  className={`relative flex min-h-[76px] cursor-pointer items-center gap-3 rounded-xl border p-3 transition-all duration-200 ${
                    selectedRole === "customer"
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border bg-white hover:border-primary/50"
                  }`}
                >
                  <input
                    id="role-customer"
                    type="radio"
                    value="customer"
                    className="h-4 w-4 accent-primary"
                    {...register("role")}
                  />
                  <User
                    className={`h-6 w-6 shrink-0 ${
                      selectedRole === "customer"
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Customer</p>
                    <p className="text-xs text-muted-foreground">
                      Order groceries
                    </p>
                  </div>
                </label>

                <label
                  htmlFor="role-store-manager"
                  className={`relative flex min-h-[76px] cursor-pointer items-center gap-3 rounded-xl border p-3 transition-all duration-200 ${
                    selectedRole === "store_manager"
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border bg-white hover:border-primary/50"
                  }`}
                >
                  <input
                    id="role-store-manager"
                    type="radio"
                    value="store_manager"
                    className="h-4 w-4 accent-primary"
                    {...register("role")}
                  />
                  <Store
                    className={`h-6 w-6 shrink-0 ${
                      selectedRole === "store_manager"
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Store Manager</p>
                    <p className="text-xs text-muted-foreground">
                      Manage store
                    </p>
                  </div>
                </label>

                <Link
                  href="/login"
                  className="flex min-h-[76px] items-center gap-3 rounded-xl border border-border bg-white p-3 transition-all duration-200 hover:border-primary/50 hover:bg-primary/5"
                >
                  <ShieldCheck className="h-6 w-6 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Admin</p>
                    <p className="text-xs text-muted-foreground">
                      Site management
                    </p>
                  </div>
                </Link>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="name"
                    placeholder="Your name"
                    className="pl-10"
                    {...register("name")}
                  />
                </div>
                {errors.name && (
                  <p className="text-xs text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10"
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="photoUrl">Photo URL (optional)</Label>
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="photoUrl"
                    placeholder="https://..."
                    className="pl-10"
                    {...register("photoUrl")}
                  />
                </div>
                {errors.photoUrl && (
                  <p className="text-xs text-red-600">
                    {errors.photoUrl.message}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <Label>Account Role *</Label>

                {errors.role && (
                  <p className="text-xs text-red-600">{errors.role.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    className="pl-10 pr-11"
                    {...register("password")}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-muted-foreground">
                  Min 6 chars, with uppercase and lowercase letters.
                </p>

                {errors.password && (
                  <p className="text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Login
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="order-1 lg:order-2"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Join FresHora
        </p>

        <h1 className="mt-3 font-display text-5xl font-bold leading-tight text-foreground">
          Your neighborhood market, now smarter.
        </h1>

        <p className="mt-5 max-w-lg text-lg leading-8 text-muted-foreground">
          Create a customer account to shop fresh groceries, or register as a
          store manager to sell and manage your products.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="relative h-52 overflow-hidden rounded-2xl border">
            <Image
              src="https://images.unsplash.com/photo-1608686207856-001b95cf60ca?q=80&w=800&auto=format&fit=crop"
              alt="Groceries"
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover"
            />
          </div>

          <div className="relative h-52 overflow-hidden rounded-2xl border">
            <Image
              src="https://images.unsplash.com/photo-1543168256-418811576931?q=80&w=800&auto=format&fit=crop"
              alt="Market"
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
