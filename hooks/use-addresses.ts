import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Address } from '@/types/address';
import { addressesListQueryKey } from '@/components/querykeys';

export function useAddresses() {
  return useQuery({
    queryKey: addressesListQueryKey(),
    queryFn: async (): Promise<Address[]> => {
      const response = await apiClient.get<Address[] | { data: Address[] }>('/api/addresses');
      const data = response.data;
      if (Array.isArray(data)) {
        return data;
      }
      if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) {
        return data.data;
      }
      return [];
    },
    staleTime: 0,
  });
}

export interface CreateAddressPayload {
  full_name: string;
  line1: string;
  line2?: string | null;
  city: string;
  phone?: string | null;
  phone2?: string | null;
}

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateAddressPayload): Promise<Address> => {
      const response = await apiClient.post<Address>('/api/addresses', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressesListQueryKey() });
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: CreateAddressPayload;
    }): Promise<Address> => {
      const response = await apiClient.put<Address>(`/api/addresses/${id}`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressesListQueryKey() });
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number): Promise<void> => {
      await apiClient.delete(`/api/addresses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: addressesListQueryKey() });
    },
  });
}
