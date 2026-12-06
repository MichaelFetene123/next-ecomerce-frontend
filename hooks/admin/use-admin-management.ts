import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ADMIN_QUERY_KEY,
  CATEGORIES_QUERY_KEY,
  ORDERS_QUERY_KEY,
  PRODUCTS_QUERY_KEY,
  adminCategoriesQueryKey,
  adminCustomersQueryKey,
  adminOrdersQueryKey,
  adminPaymentsQueryKey,
  adminStatsQueryKey,
} from '@/components/querykeys';
import { apiClient } from '@/lib/api-client';
import { Address } from '@/types/address';
import { Order, OrderStatus } from '@/types/order';

export interface AdminPaginatedMeta<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface AdminOrderUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
}

export interface AdminOrder extends Order {
  user?: AdminOrderUser | null;
}

export interface AdminOrdersResponse extends AdminPaginatedMeta<AdminOrder> {
  summary?: {
    all: number;
    pending: number;
    paid: number;
    cancelled: number;
  };
}

export interface AdminCustomerOrderSummary {
  id: number;
  user_id: number;
  order_number: string;
  status: OrderStatus;
  total: number | string;
  currency: string;
  paid_at: string | null;
  created_at: string;
}

export interface AdminCustomer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'customer' | 'admin' | string;
  email_verified_at?: string | null;
  created_at: string;
  updated_at?: string;
  orders_count: number;
  total_spent: number | string | null;
  addresses?: Address[];
  orders?: AdminCustomerOrderSummary[];
}

export interface AdminCustomersResponse extends AdminPaginatedMeta<AdminCustomer> {
  summary?: {
    total_users: number;
    customers: number;
    admins: number;
  };
}

export interface AdminPayment {
  id: number;
  order_id: number;
  tx_ref: string;
  chapa_reference: string | null;
  amount: number | string;
  currency: string;
  status: 'initiated' | 'success' | 'failed';
  channel: string | null;
  webhook_payload?: Record<string, unknown> | null;
  verified_at: string | null;
  created_at: string;
  updated_at?: string;
  order?: {
    id: number;
    order_number: string;
    user_id: number;
    status: OrderStatus;
    currency: string;
    user?: {
      id: number;
      name: string;
      email: string;
      phone?: string | null;
    } | null;
  } | null;
}

export interface AdminPaymentsResponse extends AdminPaginatedMeta<AdminPayment> {
  summary?: {
    total_volume: number;
    successful_count: number;
    initiated_count: number;
    failed_count: number;
    chapa_configured: boolean;
  };
}

export interface AdminCategory {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  products_count?: number;
  children_count?: number;
  parent?: {
    id: number;
    name: string;
    slug: string;
  } | null;
}

export interface AdminCategoryPayload {
  name: string;
  slug?: string;
  parent_id?: number | null;
  description?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export function useAdminOrders(params: {
  page?: number;
  per_page?: number;
  status?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: adminOrdersQueryKey(params),
    queryFn: async (): Promise<AdminOrdersResponse> => {
      const response = await apiClient.get<AdminOrdersResponse>('/api/admin/orders', {
        params,
      });
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useUpdateAdminOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: OrderStatus }) => {
      const response = await apiClient.patch<{ message: string; order: AdminOrder }>(
        `/api/admin/orders/${id}/status`,
        { status }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });
}

export function useAdminCustomers(params: {
  page?: number;
  per_page?: number;
  role?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: adminCustomersQueryKey(params),
    queryFn: async (): Promise<AdminCustomersResponse> => {
      const response = await apiClient.get<AdminCustomersResponse>('/api/admin/customers', {
        params,
      });
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useAdminPayments(params: {
  page?: number;
  per_page?: number;
  status?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: adminPaymentsQueryKey(params),
    queryFn: async (): Promise<AdminPaymentsResponse> => {
      const response = await apiClient.get<AdminPaymentsResponse>('/api/admin/payments', {
        params,
      });
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: adminCategoriesQueryKey(),
    queryFn: async (): Promise<AdminCategory[]> => {
      const response = await apiClient.get<{ data: AdminCategory[] }>('/api/admin/categories');
      return response.data.data || [];
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

export function useCreateAdminCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: AdminCategoryPayload) => {
      const response = await apiClient.post<{ message: string; category: AdminCategory }>(
        '/api/admin/categories',
        payload
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCategoriesQueryKey() });
      queryClient.invalidateQueries({ queryKey: adminStatsQueryKey() });
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useUpdateAdminCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Partial<AdminCategoryPayload> }) => {
      const response = await apiClient.put<{ message: string; category: AdminCategory }>(
        `/api/admin/categories/${id}`,
        payload
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCategoriesQueryKey() });
      queryClient.invalidateQueries({ queryKey: adminStatsQueryKey() });
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}

export function useDeleteAdminCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await apiClient.delete<{ message: string }>(`/api/admin/categories/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCategoriesQueryKey() });
      queryClient.invalidateQueries({ queryKey: adminStatsQueryKey() });
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
}
