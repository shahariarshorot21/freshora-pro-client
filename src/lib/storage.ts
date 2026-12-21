import { STORAGE_KEYS } from './config';

export const storage = {
  get<T>(key: string): T | null {
    if (typeof window === 'undefined') return null;
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : null; } catch { return null; }
  },
  set(key: string, value: unknown) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key: string) {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },
  getToken() { return typeof window === 'undefined' ? null : localStorage.getItem(STORAGE_KEYS.accessToken); },
  getRefreshToken() { return typeof window === 'undefined' ? null : localStorage.getItem(STORAGE_KEYS.refreshToken); },
  setTokens(accessToken: string, refreshToken: string) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.accessToken, accessToken);
    localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken);
  },
  clearTokens() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.accessToken);
    localStorage.removeItem(STORAGE_KEYS.refreshToken);
  }
};
