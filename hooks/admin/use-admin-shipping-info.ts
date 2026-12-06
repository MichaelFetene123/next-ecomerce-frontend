"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminShippingInfoQueryKey, shippingInfoQueryKey } from '@/components/querykeys';
import { apiClient } from '@/lib/api-client';
import { getApiErrorMessage } from '@/lib/utils';
import { ShippingInfoItem, ShippingInfoPayload } from '@/types/shipping';
import { toast } from 'sonner';

function invalidateShippingCaches(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: adminShippingInfoQueryKey() });
  queryClient.invalidateQueries({ queryKey: shippingInfoQueryKey() });
}

export function useAdminShippingInfoList() {
  return useQuery({
    queryKey: adminShippingInfoQueryKey(),
    queryFn: async (): Promise<ShippingInfoItem[]> => {
      const response = await apiClient.get<{ data: ShippingInfoItem[] }>('/api/admin/shipping-info');
      return response.data.data ?? [];
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useCreateShippingInfo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ShippingInfoPayload) => {
      const response = await apiClient.post<{ message: string; data: ShippingInfoItem }>(
        '/api/admin/shipping-info',
        payload
      );
      return response.data.data;
    },
    onSuccess: (created) => {
      invalidateShippingCaches(queryClient);
      toast.success(`Shipping info "${created.title}" created.`);
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to create shipping information.'));
    },
  });
}

export function useUpdateShippingInfo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...payload }: ShippingInfoPayload & { id: number }) => {
      const response = await apiClient.put<{ message: string; data: ShippingInfoItem }>(
        `/api/admin/shipping-info/${id}`,
        payload
      );
      return response.data.data;
    },
    onSuccess: (updated) => {
      invalidateShippingCaches(queryClient);
      toast.success(`Shipping info "${updated.title}" updated.`);
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to update shipping information.'));
    },
  });
}

export function useDeleteShippingInfo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/api/admin/shipping-info/${id}`);
    },
    onSuccess: () => {
      invalidateShippingCaches(queryClient);
      toast.success('Shipping information deleted.');
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete shipping information.'));
    },
  });
}
