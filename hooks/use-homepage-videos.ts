import { useQuery } from '@tanstack/react-query';
import { homepageVideosQueryKey } from '@/components/querykeys';
import { apiClient } from '@/lib/api-client';
import { getImageUrl } from '@/lib/utils';
import { HomepageVideoKey, HomepageVideoSlot, HomepageVideosResponse } from '@/types/homepage';

export interface ResolvedHomepageVideo {
  title: string;
  description: string;
  thumbnailSrc: string | null;
  videoSrc: string | null;
  hasVideo: boolean;
}

export const DEFAULT_HOMEPAGE_VIDEO: ResolvedHomepageVideo = {
  title: 'THE ANATOMY OF RADIANCE & BOTANICAL CARE',
  description:
    'Discover how our cosmetic chemists and artisanal perfumers harmonise rare African botanicals, pure essential oils, and featherlight sculpting fabrics for your everyday rituals.',
  thumbnailSrc: getImageUrl('uploads/homepage/lookbook-banner.jpg'),
  videoSrc: null,
  hasVideo: false,
};

export function useHomepageVideos() {
  return useQuery({
    queryKey: homepageVideosQueryKey(),
    queryFn: async (): Promise<HomepageVideosResponse> => {
      const response = await apiClient.get<HomepageVideosResponse>('/api/homepage-videos');
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

/**
 * Resolve active video, thumbnail, title, and description with safe fallbacks.
 */
export function resolveHomepageVideo(
  map: Record<string, HomepageVideoSlot> | undefined,
  key: HomepageVideoKey,
  isLoading: boolean
): ResolvedHomepageVideo {
  const slot = map?.[key];

  if (slot) {
    const thumbPath = slot.thumbnail_path || slot.default_thumbnail_path;
    return {
      title: slot.title?.trim() || DEFAULT_HOMEPAGE_VIDEO.title,
      description: slot.description?.trim() || DEFAULT_HOMEPAGE_VIDEO.description,
      thumbnailSrc: thumbPath ? getImageUrl(thumbPath) : DEFAULT_HOMEPAGE_VIDEO.thumbnailSrc,
      videoSrc: slot.video_url || (slot.video_path ? getImageUrl(slot.video_path) : null),
      hasVideo: Boolean(slot.video_path),
    };
  }

  return {
    ...DEFAULT_HOMEPAGE_VIDEO,
    thumbnailSrc: isLoading ? null : DEFAULT_HOMEPAGE_VIDEO.thumbnailSrc,
  };
}
