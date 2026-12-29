
import { API_URL } from "./config";
import { storage } from "./storage";
import type { ApiResponse } from "@/types";

type Options = RequestInit & {
  auth?: boolean;
  skipRefresh?: boolean;
};

type TokenResponse = {
  accessToken?: string;
  refreshToken?: string;
  tokens?: {
    accessToken?: string;
    refreshToken?: string;
  };
};

type JsonObject = Record<string, unknown>;

function isRecord(value: unknown): value is JsonObject {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function getErrorMessage(
  value: unknown,
  status: number
): string {
  if (isRecord(value)) {
    if (typeof value.message === "string") {
      return value.message;
    }

    if (
      isRecord(value.error) &&
      typeof value.error.message === "string"
    ) {
      return value.error.message;
    }
  }

  return `Request failed (${status})`;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = storage.getRefreshToken();

    if (!refreshToken) {
      storage.clearTokens();
      return null;
    }

    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });

      if (!response.ok) {
        storage.clearTokens();
        return null;
      }

      const json = (await response.json()) as ApiResponse<TokenResponse>;

      const accessToken =
        json.data?.accessToken ||
        json.data?.tokens?.accessToken;

      const newRefreshToken =
        json.data?.refreshToken ||
        json.data?.tokens?.refreshToken ||
        refreshToken;

      if (!accessToken) {
        storage.clearTokens();
        return null;
      }

      storage.setTokens(accessToken, newRefreshToken);

      return accessToken;
    } catch {
      return null;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: Options = {}
): Promise<T> {
  const {
    auth = true,
    skipRefresh = false,
    headers,
    ...rest
  } = options;

  const token =
    typeof window !== "undefined"
      ? storage.getToken()
      : null;

  const isForm =
    typeof FormData !== "undefined" &&
    rest.body instanceof FormData;

  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const requestHeaders = new Headers(headers);

  if (
    !isForm &&
    rest.body !== undefined &&
    !requestHeaders.has("Content-Type")
  ) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth && token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    credentials: "include",
    ...rest,
    headers: requestHeaders,
    cache: "no-store",
  });

  // Refresh expired access token and retry the original request once.
  if (response.status === 401 && auth && !skipRefresh) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      return apiFetch<T>(path, {
        ...options,
        skipRefresh: true,
      });
    }

    storage.clearTokens();
  }

  const responseText = await response.text();

  let json: unknown = null;

  try {
    json = responseText ? JSON.parse(responseText) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(json, response.status));
  }

  return json as T;
}

export const api = {
  get: <T>(path: string, options?: Options) =>
    apiFetch<T>(path, {
      ...options,
      method: "GET",
    }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Options
  ) =>
    apiFetch<T>(path, {
      ...options,
      method: "POST",
      body:
        typeof FormData !== "undefined" && body instanceof FormData
          ? body
          : body !== undefined
            ? JSON.stringify(body)
            : undefined,
    }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Options
  ) =>
    apiFetch<T>(path, {
      ...options,
      method: "PATCH",
      body:
        typeof FormData !== "undefined" && body instanceof FormData
          ? body
          : body !== undefined
            ? JSON.stringify(body)
            : undefined,
    }),

  delete: <T>(path: string, options?: Options) =>
    apiFetch<T>(path, {
      ...options,
      method: "DELETE",
    }),
};
