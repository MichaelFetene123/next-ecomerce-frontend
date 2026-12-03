"use client";

import { useQuery } from '@tanstack/react-query';
import { shippingInfoQueryKey } from '@/components/querykeys';
import { apiClient } from '@/lib/api-client';
import { ShippingInfoItem } from '@/types/shipping';

export function useShippingInfo() {
  return useQuery({
    queryKey: shippingInfoQueryKey(),
    queryFn: async (): Promise<ShippingInfoItem[]> => {
      const response = await apiClient.get<{ data: ShippingInfoItem[] }>('/api/shipping-info');
      return response.data.data ?? [];
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
