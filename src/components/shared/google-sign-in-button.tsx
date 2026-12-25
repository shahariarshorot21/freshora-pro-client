"use client";

import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { toast } from "sonner";

import { useAuth } from "@/providers/auth-provider";
import { getErrorMessage } from "@/lib/utils";

interface GoogleSignInButtonProps {
  redirect?: string;
}

export function GoogleSignInButton({ redirect }: GoogleSignInButtonProps) {
  const { googleLogin } = useAuth();

  const handleSuccess = async (credential: CredentialResponse) => {
    if (!credential.credential) {
      toast.error("Google sign-in did not return a valid token.");
      return;
    }
    try {
      await googleLogin(credential.credential, redirect);
    } catch (error) {
      toast.error(getErrorMessage(error, "Google sign-in failed."));
    }
  };

  return (
    <div className="flex w-full justify-center overflow-hidden rounded-xl">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => toast.error("Google sign-in was cancelled or failed.")}
        width="100%"
        shape="pill"
        theme="outline"
      />
    </div>
  );
}
