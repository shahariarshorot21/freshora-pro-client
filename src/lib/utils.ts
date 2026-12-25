import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
}

export function formatDate(value?: string) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function titleCase(value: string) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong') {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return fallback;
}

const PLACEHOLDER_TINTS = ['#e8f3e8', '#eef4e3', '#e3f2ec', '#f2f3e3', '#e7f0f5', '#f4ece3'];

function placeholderImage(key: string, label: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const bg = PLACEHOLDER_TINTS[hash % PLACEHOLDER_TINTS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="680" viewBox="0 0 800 680"><rect width="800" height="680" fill="${bg}"/><circle cx="400" cy="340" r="130" fill="#ffffff" fill-opacity="0.55"/><text x="400" y="368" text-anchor="middle" font-family="system-ui, sans-serif" font-size="96" font-weight="700" fill="#163126">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function productImage(product: {
  _id?: string;
  name?: string;
  slug?: string;
  images?: { url: string }[];
} | null | undefined) {
  const url = product?.images?.find((image) => image?.url)?.url;
  if (url) return url;

  const label =
    (product?.name || product?.slug || '')
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean)
      .map((word) => word[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'FH';
  return placeholderImage(product?._id || product?.slug || product?.name || 'FresHora', label);
}
