import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: string | number, currency = "ETB"): string {
  const numericAmount = typeof amount === "string" ? parseFloat(amount) : amount;

  return new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
  }).format(isNaN(numericAmount) ? 0 : numericAmount);
}

export function formatDate(
  date: string | number | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
    ...options,
  }).format(d);
}

export function getImageUrl(path: string | undefined): string {
  if (!path) return '/placeholder-product.jpg';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/placeholder') || path === 'placeholder-product.jpg') return '/placeholder-product.jpg';
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

  if (cleanPath.startsWith('uploads/') || cleanPath.startsWith('storage/')) {
    return `${apiUrl}/${cleanPath}`;
  }

  return `${apiUrl}/uploads/${cleanPath}`;
}

/**
 * Restrict post-authentication redirects to safe same-origin relative paths.
 */
export function getSafeRedirectPath(
  target: string | null | undefined,
  fallback = '/'
): string {
  if (!target) return fallback;
  const trimmed = target.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return fallback;
  if (/[\r\n]/.test(trimmed)) return fallback;
  return trimmed;
}

/**
 * Extract a user-facing error message from an unknown API / Axios error.
 */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const maybeAxios = err as {
      response?: {
        data?: {
          message?: string;
          errors?: Record<string, string[] | string>;
        };
      };
      message?: string;
    };
    const validationErrors = maybeAxios.response?.data?.errors;
    if (validationErrors) {
      const first = Object.values(validationErrors).flat()[0];
      if (typeof first === 'string' && first.trim()) return first;
    }
    const apiMessage = maybeAxios.response?.data?.message;
    if (typeof apiMessage === 'string' && apiMessage.trim()) return apiMessage;
    if (typeof maybeAxios.message === 'string' && maybeAxios.message.trim()) {
      return maybeAxios.message;
    }
  }
  return fallback;
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
}

