"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { PRODUCTS_QUERY_KEY } from '@/components/querykeys';
import { Attribute, AttributeValue } from '@/types/catalog';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/utils';

export interface ManagedAttributeValue extends AttributeValue {
  variants_count?: number;
}

export interface ManagedAttribute extends Attribute {
  values?: ManagedAttributeValue[];
  values_count?: number;
}

export function useAdminAttributesList() {
  return useQuery({
    queryKey: ['admin', 'attributes'],
    queryFn: async (): Promise<ManagedAttribute[]> => {
      const response = await apiClient.get<{ data: ManagedAttribute[] }>('/api/admin/attributes');
      return response.data.data ?? [];
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

function invalidateAttributeCaches(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ['admin', 'attributes'] });
  queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
  queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
}

export function useCreateAttribute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { name: string; values?: string[] }) => {
      const response = await apiClient.post<{ message: string; data: ManagedAttribute }>(
        '/api/admin/attributes',
        payload
      );
      return response.data.data;
    },
    onSuccess: (created) => {
      invalidateAttributeCaches(queryClient);
      toast.success(`Attribute "${created.name}" created.`);
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to create attribute.'));
    },
  });
}

export function useUpdateAttribute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const response = await apiClient.put<{ message: string; data: ManagedAttribute }>(
        `/api/admin/attributes/${id}`,
        { name }
      );
      return response.data.data;
    },
    onSuccess: (updated) => {
      invalidateAttributeCaches(queryClient);
      toast.success(`Attribute "${updated.name}" updated.`);
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to update attribute.'));
    },
  });
}

export function useDeleteAttribute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/api/admin/attributes/${id}`);
    },
    onSuccess: () => {
      invalidateAttributeCaches(queryClient);
      toast.success('Attribute deleted.');
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete attribute.'));
    },
  });
}

export function useCreateAttributeValue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ attributeId, value }: { attributeId: number; value: string }) => {
      const response = await apiClient.post<{ message: string; data: ManagedAttributeValue }>(
        `/api/admin/attributes/${attributeId}/values`,
        { value }
      );
      return response.data.data;
    },
    onSuccess: (created) => {
      invalidateAttributeCaches(queryClient);
      toast.success(`Added option "${created.value}".`);
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to add option value.'));
    },
  });
}

export function useUpdateAttributeValue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      attributeId,
      valueId,
      value,
    }: {
      attributeId: number;
      valueId: number;
      value: string;
    }) => {
      const response = await apiClient.put<{ message: string; data: ManagedAttributeValue }>(
        `/api/admin/attributes/${attributeId}/values/${valueId}`,
        { value }
      );
      return response.data.data;
    },
    onSuccess: (updated) => {
      invalidateAttributeCaches(queryClient);
      toast.success(`Updated option "${updated.value}".`);
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to update option value.'));
    },
  });
}

export function useDeleteAttributeValue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ attributeId, valueId }: { attributeId: number; valueId: number }) => {
      await apiClient.delete(`/api/admin/attributes/${attributeId}/values/${valueId}`);
    },
    onSuccess: () => {
      invalidateAttributeCaches(queryClient);
      toast.success('Option value removed.');
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, 'Failed to remove option value.'));
    },
  });
}
