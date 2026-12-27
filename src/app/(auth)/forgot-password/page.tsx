"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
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
import { authService } from "@/services/auth.service";
import { getErrorMessage } from "@/lib/utils";

function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await authService.forgotPassword(email.trim());
      setSent(true);
      setDevResetUrl(response.data?.devResetUrl ?? null);
      toast.success("If that account exists, a reset link is on its way.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not request a password reset."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-lg border-border/70 shadow-sm">
      <CardHeader className="space-y-2">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <KeyRound className="h-5 w-5" />
        </div>
        <CardTitle className="font-display text-3xl">Forgot your password?</CardTitle>
        <CardDescription>
          Enter your account email and we will send you a secure link to choose a new password.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {sent ? (
          <div className="space-y-4">
            <p className="rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
              If an account exists for <span className="font-semibold text-foreground">{email}</span>, a password reset link has been sent. The link expires in 30 minutes.
            </p>
            {devResetUrl && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <p className="font-semibold">Local development mode</p>
                <p className="mt-1">Email delivery is not configured. Use this one-time link to continue:</p>
                <Link
                  href={devResetUrl}
                  className="mt-2 inline-block break-all font-semibold text-primary underline"
                >
                  Open password reset link
                </Link>
              </div>
            )}
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="forgotEmail">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="forgotEmail"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Sending reset link..." : "Send reset link"}
            </Button>

            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </Link>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function ForgotPasswordPage() {
  return (
    <div className="container-shell flex min-h-[calc(100vh-5rem)] items-center justify-center py-12">
      <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
        <ForgotPasswordForm />
      </Suspense>
    </div>
  );
}
