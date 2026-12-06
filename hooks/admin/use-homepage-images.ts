import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  adminHomepageImagesQueryKey,
  homepageImagesQueryKey,
} from '@/components/querykeys';
import { apiClient, CHUNKED_UPLOAD_THRESHOLD } from '@/lib/api-client';
import { getApiErrorMessage } from '@/lib/utils';
import { HomepageImageSlot, HomepageImagesResponse } from '@/types/homepage';
import { toast } from 'sonner';

export function useAdminHomepageImages() {
  return useQuery({
    queryKey: adminHomepageImagesQueryKey(),
    queryFn: async (): Promise<HomepageImagesResponse> => {
      const response = await apiClient.get<HomepageImagesResponse>('/api/admin/homepage-images');
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export interface UpdateHomepageImageInput {
  key: string;
  file?: File;
  alt_text?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  primary_cta_label?: string;
  secondary_cta_label?: string;
  onProgress?: (percent: number) => void;
}

const TEXT_FIELDS = [
  'alt_text',
  'eyebrow',
  'title',
  'subtitle',
  'primary_cta_label',
  'secondary_cta_label',
] as const;

function patchHomepageSlot(
  prev: HomepageImagesResponse | undefined,
  updated: HomepageImageSlot
): HomepageImagesResponse | undefined {
  if (!prev) return prev;
  return {
    data: prev.data.map((slot) => (slot.key === updated.key ? updated : slot)),
    map: { ...prev.map, [updated.key]: updated },
  };
}

export function useUpdateHomepageImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      key,
      file,
      onProgress,
      ...textFields
    }: UpdateHomepageImageInput): Promise<HomepageImageSlot> => {
      const formData = new FormData();
      if (file) {
        if (file.size > CHUNKED_UPLOAD_THRESHOLD) {
          const uploaded = await apiClient.uploadChunked(file, {
            kind: 'image',
            subDirectory: 'homepage',
            onProgress,
          });
          formData.append('staged_path', uploaded.path);
        } else {
          formData.append('image', file);
        }
      }

      TEXT_FIELDS.forEach((field) => {
        const value = textFields[field];
        if (value !== undefined) {
          formData.append(field, value);
        }
      });

      const response = await apiClient.post<{
        message: string;
        data: HomepageImageSlot;
      }>(`/api/admin/homepage-images/${encodeURIComponent(key)}`, formData);

      return response.data.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<HomepageImagesResponse>(adminHomepageImagesQueryKey(), (prev) =>
        patchHomepageSlot(prev, updated)
      );
      queryClient.setQueryData<HomepageImagesResponse>(homepageImagesQueryKey(), (prev) =>
        patchHomepageSlot(prev, updated)
      );
      queryClient.invalidateQueries({ queryKey: adminHomepageImagesQueryKey() });
      queryClient.invalidateQueries({ queryKey: homepageImagesQueryKey() });
      toast.success(`Updated "${updated.label}" successfully.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to update homepage content.'));
    },
  });
}

export function useResetHomepageImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (key: string): Promise<HomepageImageSlot> => {
      const response = await apiClient.delete<{
        message: string;
        data: HomepageImageSlot;
      }>(`/api/admin/homepage-images/${encodeURIComponent(key)}`);

      return response.data.data;
    },
    onSuccess: (resetSlot) => {
      queryClient.setQueryData<HomepageImagesResponse>(adminHomepageImagesQueryKey(), (prev) =>
        patchHomepageSlot(prev, resetSlot)
      );
      queryClient.setQueryData<HomepageImagesResponse>(homepageImagesQueryKey(), (prev) =>
        patchHomepageSlot(prev, resetSlot)
      );
      queryClient.invalidateQueries({ queryKey: adminHomepageImagesQueryKey() });
      queryClient.invalidateQueries({ queryKey: homepageImagesQueryKey() });
      toast.success(`Reset "${resetSlot.label}" to default image and copy.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to reset homepage slot.'));
    },
  });
}
