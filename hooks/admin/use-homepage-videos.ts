import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  adminHomepageVideosQueryKey,
  homepageVideosQueryKey,
} from '@/components/querykeys';
import { apiClient, CHUNKED_UPLOAD_THRESHOLD } from '@/lib/api-client';
import { getApiErrorMessage } from '@/lib/utils';
import { HomepageVideoSlot, HomepageVideosResponse } from '@/types/homepage';
import { toast } from 'sonner';

export function useAdminHomepageVideos() {
  return useQuery({
    queryKey: adminHomepageVideosQueryKey(),
    queryFn: async (): Promise<HomepageVideosResponse> => {
      const response = await apiClient.get<HomepageVideosResponse>('/api/admin/homepage-videos');
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export interface UpdateHomepageVideoInput {
  key: string;
  video?: File;
  thumbnail?: File;
  title?: string;
  description?: string;
  onProgress?: (percent: number) => void;
}

function patchVideoSlot(
  prev: HomepageVideosResponse | undefined,
  updated: HomepageVideoSlot
): HomepageVideosResponse | undefined {
  if (!prev) return prev;
  return {
    data: prev.data.map((slot) => (slot.key === updated.key ? updated : slot)),
    map: { ...prev.map, [updated.key]: updated },
  };
}

export function useUpdateHomepageVideo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      key,
      video,
      thumbnail,
      title,
      description,
      onProgress,
    }: UpdateHomepageVideoInput): Promise<HomepageVideoSlot> => {
      const formData = new FormData();
      let hasDirectFile = false;

      if (video) {
        if (video.size > CHUNKED_UPLOAD_THRESHOLD) {
          const uploadedVideo = await apiClient.uploadChunked(video, {
            kind: 'video',
            subDirectory: 'videos',
            onProgress,
          });
          formData.append('staged_video_path', uploadedVideo.path);
        } else {
          formData.append('video', video);
          hasDirectFile = true;
        }
      }

      if (thumbnail) {
        if (thumbnail.size > CHUNKED_UPLOAD_THRESHOLD) {
          const uploadedThumb = await apiClient.uploadChunked(thumbnail, {
            kind: 'image',
            subDirectory: 'homepage',
            onProgress,
          });
          formData.append('staged_thumbnail_path', uploadedThumb.path);
        } else {
          formData.append('thumbnail', thumbnail);
          hasDirectFile = true;
        }
      }

      if (title !== undefined) {
        formData.append('title', title);
      }
      if (description !== undefined) {
        formData.append('description', description);
      }

      const endpoint = `/api/admin/homepage-videos/${encodeURIComponent(key)}`;
      const response = hasDirectFile
        ? await apiClient.upload<{ message: string; data: HomepageVideoSlot }>(
            endpoint,
            formData,
            onProgress
          )
        : await apiClient.post<{ message: string; data: HomepageVideoSlot }>(
            endpoint,
            formData
          );

      return response.data.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<HomepageVideosResponse>(adminHomepageVideosQueryKey(), (prev) =>
        patchVideoSlot(prev, updated)
      );
      queryClient.setQueryData<HomepageVideosResponse>(homepageVideosQueryKey(), (prev) =>
        patchVideoSlot(prev, updated)
      );
      queryClient.invalidateQueries({ queryKey: adminHomepageVideosQueryKey() });
      queryClient.invalidateQueries({ queryKey: homepageVideosQueryKey() });
      toast.success(`Updated "${updated.label}" successfully.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to update homepage video.'));
    },
  });
}

export function useDeleteHomepageVideo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (key: string): Promise<HomepageVideoSlot> => {
      const response = await apiClient.delete<{
        message: string;
        data: HomepageVideoSlot;
      }>(`/api/admin/homepage-videos/${encodeURIComponent(key)}`);

      return response.data.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<HomepageVideosResponse>(adminHomepageVideosQueryKey(), (prev) =>
        patchVideoSlot(prev, updated)
      );
      queryClient.setQueryData<HomepageVideosResponse>(homepageVideosQueryKey(), (prev) =>
        patchVideoSlot(prev, updated)
      );
      queryClient.invalidateQueries({ queryKey: adminHomepageVideosQueryKey() });
      queryClient.invalidateQueries({ queryKey: homepageVideosQueryKey() });
      toast.success('Uploaded video removed.');
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, 'Failed to remove uploaded video.'));
    },
  });
}
