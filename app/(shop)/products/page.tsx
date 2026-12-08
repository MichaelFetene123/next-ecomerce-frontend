import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductCatalog } from '@/components/products/ProductCatalog';
import { ProductCatalogSkeleton } from '@/components/skeletons/product-catalog-skeleton';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Shop Skincare, Perfumes & Beauty Catalog',
  description:
    'Explore the full Wende Cosmetics catalog: botanical skincare, signature perfumes, body care, and everyday beauty essentials.',
  alternates: {
    canonical: '/products',
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/products`,
    title: `Shop Skincare, Perfumes & Beauty Catalog | ${SITE_NAME}`,
    description:
      'Explore the full Wende Cosmetics catalog: botanical skincare, signature perfumes, body care, and everyday beauty essentials.',
  },
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductCatalogSkeleton />}>
      <ProductCatalog />
    </Suspense>
  );
}
