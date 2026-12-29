"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import { betterAuthClient } from "@/lib/better-auth-client";
import { getErrorMessage } from "@/lib/utils";
import { roleHome, useAuth } from "@/providers/auth-provider";
import { authService } from "@/services/auth.service";

const REDIRECT_STORAGE_KEY = "freshora_google_redirect";

function BetterAuthCallbackInner() {
  const { completeSocialLogin } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const finish = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const oauthError = params.get("error");

        if (oauthError) {
          throw new Error(
            params.get("error_description") ||
              oauthError.replace(/_/g, " ")
          );
        }

        const session = await betterAuthClient.getSession();

        if (session.error) {
          throw new Error(session.error.message || "Failed to load session.");
        }

        if (!session.data?.session || !session.data.user) {
          throw new Error(
            "No authenticated Better Auth session was found. Please try again."
          );
        }

        const profile = await authService.me();

        if (!profile.data) {
          throw new Error("Unable to retrieve your account information.");
        }

        const redirect =
          sessionStorage.getItem(REDIRECT_STORAGE_KEY) ||
          params.get("redirect") ||
          undefined;

        sessionStorage.removeItem(REDIRECT_STORAGE_KEY);

        await completeSocialLogin(
          profile.data,
          redirect || roleHome(profile.data.role)
        );
      } catch (err) {
        setError(getErrorMessage(err, "Google sign-in could not be completed."));
      }
    };

    void finish();
  }, [completeSocialLogin]);

  if (error) {
    return (
      <div className="container-shell flex min-h-[calc(100vh-5rem)] items-center justify-center py-10">
        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Google sign-in failed
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">{error}</p>
          <Link
            href="/login"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-shell flex min-h-[calc(100vh-5rem)] items-center justify-center gap-3 py-10 text-sm text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      Completing Google sign-in...
    </div>
  );
}

export default function BetterAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="container-shell flex min-h-[calc(100vh-5rem)] items-center justify-center gap-3 py-10 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          Completing Google sign-in...
        </div>
      }
    >
      <BetterAuthCallbackInner />
    </Suspense>
  );
}
