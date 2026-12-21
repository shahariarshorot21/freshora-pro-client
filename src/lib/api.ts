import { API_URL } from './config';
import { storage } from './storage';
import type { ApiResponse } from '@/types';

type Options = RequestInit & { auth?: boolean; skipRefresh?: boolean };

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = storage.getRefreshToken();
  if (!refreshToken) return null;
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) { storage.clearTokens(); return null; }
  const json = (await res.json()) as ApiResponse<{ accessToken: string; refreshToken: string }>;
  if (json.data?.accessToken && json.data?.refreshToken) {
    storage.setTokens(json.data.accessToken, json.data.refreshToken);
    return json.data.accessToken;
  }
  return null;
}

export async function apiFetch<T>(path: string, options: Options = {}): Promise<T> {
  const { auth = true, skipRefresh = false, headers, ...rest } = options;
  const token = typeof window !== 'undefined' ? storage.getToken() : null;
  const isForm = typeof FormData !== 'undefined' && rest.body instanceof FormData;
  const url = `${API_URL}${path.startsWith('/') ? path : '/' + path}`;
  const res = await fetch(url, {
    ...rest,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
    cache: 'no-store',
  });

  if (res.status === 401 && auth && !skipRefresh) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch<T>(path, { ...options, skipRefresh: true });
    }
  }

  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = json?.message || json?.error?.message || 'Request failed';
    throw new Error(message);
  }
  return json as T;
}

export const api = {
  get: <T>(path: string, options?: Options) => apiFetch<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Options) => apiFetch<T>(path, { ...options, method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown, options?: Options) => apiFetch<T>(path, { ...options, method: 'PATCH', body: body instanceof FormData ? body : JSON.stringify(body) }),
  delete: <T>(path: string, options?: Options) => apiFetch<T>(path, { ...options, method: 'DELETE' }),
};
