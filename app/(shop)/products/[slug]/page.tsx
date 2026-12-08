import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Product } from '@/types/catalog';
import {
  buildProductBreadcrumbJsonLd,
  buildProductJsonLd,
  fetchPublicApi,
  SITE_NAME,
  SITE_URL,
  truncateDescription,
} from '@/lib/seo';
import { getImageUrl } from '@/lib/utils';
import { ProductDetailSkeleton } from '@/components/skeletons/product-detail-skeleton';
import { ProductDetailClient } from './product-detail-client';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const response = await fetchPublicApi<{ data: Product }>(`/api/products/${encodeURIComponent(slug)}`);
  const product = response?.data;

  if (!product) {
    return {
      title: 'Product Details',
      alternates: {
        canonical: `/products/${slug}`,
      },
    };
  }

  const title = (product.meta_title || product.title).trim();
  const description = truncateDescription(product.meta_description || product.description);
  const primaryImage = product.images?.[0];
  const imageUrl = primaryImage ? getImageUrl(primaryImage.path) : undefined;
  const canonicalPath = `/products/${product.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}${canonicalPath}`,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: imageUrl ? [{ url: imageUrl, alt: product.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const response = await fetchPublicApi<{ data: Product }>(`/api/products/${encodeURIComponent(slug)}`);
  const product = response?.data;

  const productJsonLd = product ? buildProductJsonLd(product) : null;
  const breadcrumbJsonLd = product ? buildProductBreadcrumbJsonLd(product) : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetailClient params={params} />
      </Suspense>
    </>
  );
}
