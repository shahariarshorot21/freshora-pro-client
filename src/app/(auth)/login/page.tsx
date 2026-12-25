
"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mail, Lock, LogIn, Eye, EyeOff } from "lucide-react";
import { Suspense, useState } from "react";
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

import { loginSchema, type LoginValues } from "@/schemas/auth";
import { useAuth } from "@/providers/auth-provider";
import { getErrorMessage } from "@/lib/utils";
import { GoogleSignInButton } from "@/components/shared/google-sign-in-button";

function LoginPageInner() {
  const { login } = useAuth();
  const params = useSearchParams();
  const redirect = params.get("redirect") || undefined;

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setLoading(true);

    try {
      await login(values.email, values.password, redirect);
    } catch (e) {
      toast.error(getErrorMessage(e, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-shell grid min-h-[calc(100vh-5rem)] items-center gap-10 py-10 lg:grid-cols-2">

      {/* Left Side Content */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="hidden lg:block"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Welcome back
        </p>

        <h1 className="mt-3 font-display text-5xl font-bold leading-tight text-foreground">
          Fresh groceries, just a sign-in away.
        </h1>

        <p className="mt-5 max-w-lg text-lg leading-8 text-muted-foreground">
          Log in to manage your cart, track orders, and shop the freshest picks from FresHora.
        </p>

        <div className="relative mt-8 h-[420px] overflow-hidden rounded-[2rem] border">
          <Image
            src="https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1200&auto=format&fit=crop"
            alt="Fresh groceries"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </motion.div>

      {/* Login Form */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="mx-auto max-w-lg border-border/70 shadow-sm">

          <CardHeader className="space-y-2">
            <CardTitle className="font-display text-3xl">
              Login to FresHora
            </CardTitle>

            <CardDescription>
              Enter your details to access your account.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
            >

              {/* Email */}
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
                  <p className="text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">

                <div className="flex items-center justify-between">
                  <Label htmlFor="password">
                    Password
                  </Label>

                  <button
                    type="button"
                    onClick={() =>
                      toast.info(
                        "Password reset is handled by the backend. Please contact support or use your admin-configured reset flow."
                      )
                    }
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="pl-10 pr-11"
                    {...register("password")}
                  />

                  {/* Show / Hide Password */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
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

                {errors.password && (
                  <p className="text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={loading}
              >
                {loading ? (
                  "Signing in..."
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In
                  </>
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />

              <span className="text-xs text-muted-foreground">
                or
              </span>

              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Google Login */}
            {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
              <GoogleSignInButton redirect={redirect} />
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() =>
                  toast.info(
                    "Google sign-in requires NEXT_PUBLIC_GOOGLE_CLIENT_ID to be configured. Use email/password for now."
                  )
                }
              >
                Continue with Google
              </Button>
            )}

            {/* Register Link */}
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}

              <Link
                href="/register"
                className="font-semibold text-primary hover:underline"
              >
                Register
              </Link>
            </p>

          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}


export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading...</div>}>
      <LoginPageInner />
    </Suspense>
  );
}
