import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Order } from '@/types/order';
import { PaginatedResponse } from '@/types/api';
import { ordersListQueryKey, orderDetailQueryKey } from '@/components/querykeys';

export function useOrders(page: number = 1) {
  return useQuery({
    queryKey: ordersListQueryKey(page),
    queryFn: async (): Promise<PaginatedResponse<Order>> => {
      const response = await apiClient.get<PaginatedResponse<Order>>('/api/orders', {
        params: { page },
      });
      return response.data;
    },
    staleTime: 0,
  });
}

export function useOrderDetail(orderNumber: string) {
  return useQuery({
    queryKey: orderDetailQueryKey(orderNumber),
    queryFn: async (): Promise<Order> => {
      const response = await apiClient.get<Order | { data: Order }>(`/api/orders/${orderNumber}`);
      const payload = response.data;
      if (payload && typeof payload === 'object' && 'data' in payload && payload.data) {
        return payload.data;
      }
      return payload as Order;
    },
    enabled: Boolean(orderNumber),
    staleTime: 0,
  });
}
