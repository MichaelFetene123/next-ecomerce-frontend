import { useQuery } from '@tanstack/react-query';
import { homepageImagesQueryKey } from '@/components/querykeys';
import { apiClient } from '@/lib/api-client';
import { getImageUrl } from '@/lib/utils';
import { HomepageImageKey, HomepageImageSlot, HomepageImagesResponse } from '@/types/homepage';

export interface ResolvedHomepageSlot {
  src: string | null;
  alt: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export const DEFAULT_HOMEPAGE_SLOTS: Record<
  HomepageImageKey,
  Omit<ResolvedHomepageSlot, 'src'> & { src: string }
> = {
  hero: {
    src: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1600&auto=format&fit=crop&q=85',
    alt: 'Luminous Botanical Skincare & Luxury Beauty Atelier',
    eyebrow: 'Pure Botanical Science • Crafted For Every Woman',
    title: 'EMBRACE THE ART OF\nTIMELESS BEAUTY',
    subtitle:
      'Luminous botanical skincare, signature personal fragrances, sculpting second-skin bras, and restorative body care formulated for your daily self-care rituals.',
    primaryCtaLabel: 'Explore Beauty Collection',
    secondaryCtaLabel: 'Beauty Lookbook',
  },
  department_skincare: {
    src: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=1000&auto=format&fit=crop&q=85',
    alt: 'SKINCARE & COSMETICS',
    eyebrow: 'CELLULAR RADIANCE',
    title: 'SKINCARE & COSMETICS',
    subtitle:
      'Active botanical serums, dewy hydration crèmes, antioxidant cleansers, and luminous makeup tints.',
    primaryCtaLabel: '',
    secondaryCtaLabel: '',
  },
  department_perfumes: {
    src: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1000&auto=format&fit=crop&q=85',
    alt: 'PERFUMES & FRAGRANCES',
    eyebrow: 'ARTISANAL SILLAGE',
    title: 'PERFUMES & FRAGRANCES',
    subtitle:
      'Enchanting eau de parfum, rare oud extraits, velvety rose notes, and long-lasting personal mists.',
    primaryCtaLabel: '',
    secondaryCtaLabel: '',
  },
  department_intimates: {
    src: 'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?w=1000&auto=format&fit=crop&q=85',
    alt: 'BRAS & INTIMATES',
    eyebrow: 'SECOND-SKIN COMFORT',
    title: 'BRAS & INTIMATES',
    subtitle:
      'Wirefree cloud comfort bras, French lace plunge bralettes, and seamless everyday undergarments crafted for natural shape and support.',
    primaryCtaLabel: '',
    secondaryCtaLabel: '',
  },
};

export function useHomepageImages() {
  return useQuery({
    queryKey: homepageImagesQueryKey(),
    queryFn: async (): Promise<HomepageImagesResponse> => {
      const response = await apiClient.get<HomepageImagesResponse>('/api/homepage-images');
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

/**
 * Resolve active image src and overlay copy for a homepage slot with safe defaults.
 */
export function resolveHomepageSlot(
  map: Record<string, HomepageImageSlot> | undefined,
  key: HomepageImageKey,
  isLoading: boolean
): ResolvedHomepageSlot {
  const fallback = DEFAULT_HOMEPAGE_SLOTS[key];
  const slot = map?.[key];

  if (slot) {
    const rawPath = slot.image_path || slot.default_image_path || fallback.src;
    const resolvedTitle = slot.title?.trim() || fallback.title;
    return {
      src: getImageUrl(rawPath),
      alt: resolvedTitle.replace(/\s+/g, ' ').trim() || slot.alt_text?.trim() || fallback.alt,
      eyebrow: slot.eyebrow?.trim() || fallback.eyebrow,
      title: resolvedTitle,
      subtitle: slot.subtitle?.trim() || fallback.subtitle,
      primaryCtaLabel: slot.primary_cta_label?.trim() || fallback.primaryCtaLabel,
      secondaryCtaLabel: slot.secondary_cta_label?.trim() || fallback.secondaryCtaLabel,
    };
  }

  return {
    ...fallback,
    // Keep dark backdrop while initial query is loading so custom images don't flash stock photos first.
    src: isLoading ? null : fallback.src,
  };
}
