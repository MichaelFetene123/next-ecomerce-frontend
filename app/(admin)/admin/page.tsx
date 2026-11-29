"use client";

import React from 'react';
import Link from 'next/link';
import { useAdminDashboardMetrics } from '@/hooks/admin/use-admin-dashboard';
import { AdminStatsSkeleton } from '@/components/skeletons/admin/admin-stats-skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS } from '@/components/admin/navigation/admin-nav-items';

export default function AdminDashboardPage() {
  const { data: metrics, isLoading, isError, refetch, isFetching } = useAdminDashboardMetrics();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Dashboard Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time business performance, order processing, and catalog status.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="text-xs font-medium rounded-xl gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Metrics Row */}
      {isLoading ? (
        <AdminStatsSkeleton count={4} />
      ) : isError ? (
        <Card className="p-6 border-destructive/30 bg-destructive/5 rounded-xl flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-destructive">Failed to load dashboard metrics</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Could not retrieve live analytics from the backend API.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs rounded-xl">
            Retry
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Revenue */}
          <Card className="p-5 border-border bg-card shadow-none rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Paid Revenue</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {formatCurrency(metrics?.totalRevenue ?? 0, metrics?.config?.currency || 'ETB')}
            </div>
            <p className="text-[11px] text-muted-foreground">
              From {metrics?.paidOrders ?? 0} paid {(metrics?.paidOrders ?? 0) === 1 ? 'order' : 'orders'}
            </p>
          </Card>

          {/* Orders */}
          <Card className="p-5 border-border bg-card shadow-none rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Orders Placed</span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {metrics?.totalOrders ?? 0}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {metrics?.pendingOrders ?? 0} pending payment
            </p>
          </Card>

          {/* Active Catalog */}
          <Card className="p-5 border-border bg-card shadow-none rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Store Catalog</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {metrics?.totalProducts ?? 0} Products
            </div>
            <p className="text-[11px] text-muted-foreground">
              {metrics?.activeProducts ?? 0} active · {metrics?.totalCategories ?? 0} categories
            </p>
          </Card>

          {/* Customers & Gateway */}
          <Card className="p-5 border-border bg-card shadow-none rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Customers</span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold tracking-tight text-foreground">
              {metrics?.totalCustomers ?? 0}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Gateway: {metrics?.config?.chapa_configured ? 'Chapa Ready' : 'Chapa Unconfigured'}
            </p>
          </Card>
        </div>
      )}

      {/* Module Shortcuts Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Management Modules</h2>
          <span className="text-xs text-muted-foreground">Quick access to store operational modules</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ADMIN_NAV_ITEMS.filter((item) => item.href !== '/admin').map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.href}
                className="group p-5 border-border bg-card hover:border-primary/40 dark:hover:border-blue-500/40 hover:shadow-sm transition-all rounded-xl"
              >
                <Link href={item.href} className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary dark:bg-blue-500/15 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-foreground group-hover:text-primary dark:group-hover:text-blue-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
