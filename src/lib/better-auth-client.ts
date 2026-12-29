import { createAuthClient } from "better-auth/client";

import { API_URL } from "@/lib/config";

/**
 * Official Better Auth client pointed at the existing backend Better Auth
 * handler mounted at /api/v1/auth/better.
 */
export const betterAuthClient = createAuthClient({
  baseURL: `${API_URL.replace(/\/+$/, "")}/auth/better`,
});
