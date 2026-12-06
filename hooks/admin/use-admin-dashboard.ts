import { useQuery } from '@tanstack/react-query';
import { adminStatsQueryKey } from '@/components/querykeys';
import { apiClient } from '@/lib/api-client';

export interface AdminRuntimeConfig {
  store_name: string;
  app_name: string;
  frontend_url: string;
  currency: string;
  timezone: string;
  payment_gateway: string;
  chapa_configured: boolean;
  chapa_webhook_configured: boolean;
  shipping_city: string;
}

export interface AdminDashboardData {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  paidOrders: number;
  cancelledOrders: number;
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalCustomers: number;
  config: AdminRuntimeConfig;
}

interface RawDashboardResponse {
  metrics: {
    total_revenue: number;
    total_orders: number;
    pending_orders: number;
    paid_orders: number;
    cancelled_orders: number;
    total_products: number;
    active_products: number;
    total_categories: number;
    total_customers: number;
  };
  config: AdminRuntimeConfig;
}

/**
 * Retrieve live dashboard operational metrics and backend runtime config.
 */
export function useAdminDashboardMetrics() {
  return useQuery({
    queryKey: adminStatsQueryKey(),
    queryFn: async (): Promise<AdminDashboardData> => {
      const response = await apiClient.get<RawDashboardResponse>('/api/admin/dashboard');
      const { metrics, config } = response.data;

      return {
        totalRevenue: Number(metrics.total_revenue ?? 0),
        totalOrders: Number(metrics.total_orders ?? 0),
        pendingOrders: Number(metrics.pending_orders ?? 0),
        paidOrders: Number(metrics.paid_orders ?? 0),
        cancelledOrders: Number(metrics.cancelled_orders ?? 0),
        totalProducts: Number(metrics.total_products ?? 0),
        activeProducts: Number(metrics.active_products ?? 0),
        totalCategories: Number(metrics.total_categories ?? 0),
        totalCustomers: Number(metrics.total_customers ?? 0),
        config,
      };
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
