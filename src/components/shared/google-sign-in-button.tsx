"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { betterAuthClient } from "@/lib/better-auth-client";
import { getErrorMessage } from "@/lib/utils";

interface GoogleSignInButtonProps {
  redirect?: string;
}

const REDIRECT_STORAGE_KEY = "freshora_google_redirect";

export function GoogleSignInButton({ redirect }: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (loading) return;

    setLoading(true);

    try {
      if (redirect) {
        sessionStorage.setItem(REDIRECT_STORAGE_KEY, redirect);
      } else {
        sessionStorage.removeItem(REDIRECT_STORAGE_KEY);
      }

      const callbackURL = `${window.location.origin}/auth/better/callback`;

      const response = await betterAuthClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL: callbackURL,
        disableRedirect: true,
      });

      if (response.error) {
        throw new Error(response.error.message || "Google sign-in failed.");
      }

      const authorizationUrl = response.data?.url;

      if (!authorizationUrl) {
        throw new Error("Google sign-in did not return an authorization URL.");
      }

      window.location.assign(authorizationUrl);
    } catch (error) {
      setLoading(false);
      toast.error(getErrorMessage(error, "Google sign-in failed."));
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={loading}
      onClick={handleGoogleSignIn}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Connecting to Google...
        </>
      ) : (
        <>
          <svg
            className="mr-2 h-4 w-4"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.96-1.08 7.95-2.91l-3.88-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.18 15.23 0 12 0A12 12 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
            />
          </svg>
          Continue with Google
        </>
      )}
    </Button>
  );
}
