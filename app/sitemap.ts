import type { MetadataRoute } from 'next';
import { Product } from '@/types/catalog';
import { fetchPublicApi, SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/products`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  const productEntries: MetadataRoute.Sitemap = [];
  let page = 1;
  let lastPage = 1;

  do {
    const response = await fetchPublicApi<{ data: Product[]; last_page?: number }>(
      `/api/products?per_page=100&page=${page}`,
      3600
    );
    if (!response?.data?.length) {
      break;
    }

    for (const product of response.data) {
      if (!product.slug) continue;
      productEntries.push({
        url: `${SITE_URL}/products/${product.slug}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : now,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }

    lastPage = response.last_page ?? 1;
    page++;
  } while (page <= lastPage && page <= 10);

  return [...staticEntries, ...productEntries];
}
