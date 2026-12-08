import { Product } from '@/types/catalog';
import { getImageUrl } from '@/lib/utils';

export const SITE_NAME = 'Wende Cosmetics';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://wendecosmetics.com';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:8000';

export const DEFAULT_DESCRIPTION =
'Wende Cosmetics in Arba Minch, Ethiopia — shop luxury cosmetics, clean botanical skincare, signature perfumes, and beauty essentials with fast nationwide delivery.';

/**
 * Safely fetch public JSON from the Laravel API for SSR metadata, sitemap, and JSON-LD.
 */
export async function fetchPublicApi<T>(
  path: string,
  revalidateSeconds = 300
): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: revalidateSeconds },
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function truncateDescription(text: string | null | undefined, maxLength = 158): string {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return DEFAULT_DESCRIPTION;
  }
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxLength - 3).trimEnd()}...`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'HealthAndBeautyBusiness'],
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/icon.svg`,
    description: DEFAULT_DESCRIPTION,
    telephone: '+251942080414',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Mehal Ketema, Sikela 04',
      addressLocality: 'Arba Minch',
      addressRegion: 'South Ethiopia',
      postalCode: '4400',
      addressCountry: 'ET',
    },
    areaServed: ['Arba Minch', 'Ethiopia'],
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/products?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildProductJsonLd(product: Product) {
  const defaultVariant = product.variants?.find((v) => v.is_default) || product.variants?.[0];
  const price = defaultVariant?.price ?? 0;
  const stockQuantity = defaultVariant?.stock_quantity ?? 0;
  const productUrl = `${SITE_URL}/products/${product.slug}`;
  const images = (product.images ?? [])
    .map((img) => getImageUrl(img.path))
    .filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: truncateDescription(product.meta_description || product.description, 500),
    image: images.length > 0 ? images : [`${SITE_URL}/placeholder-product.svg`],
    sku: defaultVariant?.sku || undefined,
    category: product.category?.name || undefined,
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'ETB',
      price: Number(price).toFixed(2),
      availability:
        stockQuantity > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
}

export function buildProductBreadcrumbJsonLd(product: Product) {
  const items: Array<{ '@type': 'ListItem'; position: number; name: string; item: string }> = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_URL}/products` },
  ];

  if (product.category?.slug) {
    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name: product.category.name,
      item: `${SITE_URL}/products?category=${encodeURIComponent(product.category.slug)}`,
    });
  }

  items.push({
    '@type': 'ListItem',
    position: items.length + 1,
    name: product.title,
    item: `${SITE_URL}/products/${product.slug}`,
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}
