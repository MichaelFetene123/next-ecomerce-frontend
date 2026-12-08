import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductCatalog } from '@/components/products/ProductCatalog';
import { ProductCatalogSkeleton } from '@/components/skeletons/product-catalog-skeleton';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Shop Beauty, Skincare, Perfumes & Essentials',
  description:
    'Browse all luxury skincare, signature perfumes, body care, and essentials from Wende Cosmetics with fast delivery across Ethiopia.',
  alternates: {
    canonical: '/products',
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/products`,
    title: `Shop Beauty, Skincare, Perfumes & Essentials | ${SITE_NAME}`,
    description:
      'Browse all luxury skincare, signature perfumes, body care, and essentials from Wende Cosmetics.',
  },
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductCatalogSkeleton />}>
      <ProductCatalog />
    </Suspense>
  );
}
