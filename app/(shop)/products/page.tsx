import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductCatalog } from '@/components/products/ProductCatalog';
import { ProductCatalogSkeleton } from '@/components/skeletons/product-catalog-skeleton';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Shop Cosmetics, Skincare & Perfumes in Arba Minch',
  description:
  'Browse luxury cosmetics, botanical skincare, signature perfumes, and beauty essentials from Wende Cosmetics in Arba Minch, Ethiopia.',
  alternates: {
    canonical: '/products',
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/products`,
    title: `Shop Cosmetics, Skincare & Perfumes in Arba Minch | ${SITE_NAME}`,
    description:
    'Browse luxury cosmetics, botanical skincare, signature perfumes, and beauty essentials from Wende Cosmetics in Arba Minch, Ethiopia.',
  },
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductCatalogSkeleton />}>
      <ProductCatalog />
    </Suspense>
  );
}
