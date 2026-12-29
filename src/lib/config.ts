
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://freshora-pro-server.vercel.app/api/v1';

export const APP_NAME =
  process.env.NEXT_PUBLIC_APP_NAME || 'FresHora';

export const STORAGE_KEYS = {
  accessToken: 'freshora_access_token',
  refreshToken: 'freshora_refresh_token',
  cart: 'freshora_cart',
  checkoutDraft: 'freshora_checkout_draft',
  redirect: 'freshora_redirect',
} as const;
