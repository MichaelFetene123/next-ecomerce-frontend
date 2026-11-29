"use client";

import React, { useEffect, useState } from 'react';
import { useAdminCustomers } from '@/hooks/admin/use-admin-management';
import { AdminTableSkeleton } from '@/components/skeletons/admin/admin-table-skeleton';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function AdminCustomersPage() {
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'admin'>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  const { data: response, isLoading, isError, refetch, isFetching } = useAdminCustomers({
    page,
    per_page: 15,
    role: roleFilter,
    search: debouncedSearch || undefined,
  });

  const customers = response?.data || [];
  const summary = response?.summary;
  const currentPage = response?.current_page ?? 1;
  const lastPage = response?.last_page ?? 1;
  const total = response?.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Customers Directory
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Registered customer accounts, purchasing history, and communication details.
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

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border self-start">
          {(['all', 'customer', 'admin'] as const).map((r) => {
            const count =
              r === 'all'
                ? summary?.total_users
                : r === 'customer'
                ? summary?.customers
                : summary?.admins;
            return (
              <button
                key={r}
                onClick={() => {
                  setRoleFilter(r);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                  roleFilter === r
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {r}
                {typeof count === 'number' ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, email or phone..."
            className="pl-9 h-9 text-xs rounded-xl"
          />
        </div>
      </div>

      {/* Customers Table */}
      {isLoading ? (
        <AdminTableSkeleton rows={6} />
      ) : isError ? (
        <Card className="p-8 text-center border-destructive/30 bg-destructive/5 rounded-xl space-y-3">
          <h3 className="font-bold text-sm text-destructive">Failed to load customers</h3>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs rounded-xl">
            Retry
          </Button>
        </Card>
      ) : customers.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-border rounded-xl space-y-3">
          <Users className="w-8 h-8 text-muted-foreground mx-auto" />
          <h3 className="font-bold text-sm text-foreground">No accounts found</h3>
          <p className="text-xs text-muted-foreground">
            {search ? `No users match "${search}".` : 'Registered accounts will appear here.'}
          </p>
        </Card>
      ) : (
        <Card className="border-border bg-card shadow-none rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                <tr>
                  <th className="p-4 pl-6">Customer</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Total Orders</th>
                  <th className="p-4">Paid Spend</th>
                  <th className="p-4 pr-6 text-right">Member Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary dark:bg-blue-500/15 dark:text-blue-400 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                          {customer.name.slice(0, 2)}
                        </div>
                        <div>
                          <span className="font-semibold text-foreground block">{customer.name}</span>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" /> {customer.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-muted-foreground font-mono text-[11px]">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-muted-foreground" />
                        <span>{customer.phone || 'Not provided'}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <Badge
                        variant={customer.role === 'admin' ? 'default' : 'secondary'}
                        className="text-[10px] uppercase font-bold py-0 h-5"
                      >
                        {customer.role}
                      </Badge>
                    </td>

                    <td className="p-4 font-semibold text-foreground">
                      {customer.orders_count} {customer.orders_count === 1 ? 'order' : 'orders'}
                    </td>

                    <td className="p-4 font-bold text-foreground">
                      {formatCurrency(customer.total_spent ?? 0, 'ETB')}
                    </td>

                    <td className="p-4 pr-6 text-right text-muted-foreground">
                      <div className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(customer.created_at)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {lastPage > 1 && (
            <div className="p-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Page <strong className="text-foreground">{currentPage}</strong> of{' '}
                <strong className="text-foreground">{lastPage}</strong> ({total} accounts)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1 || isFetching}
                  className="h-8 px-2.5 text-xs rounded-lg gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                  disabled={currentPage >= lastPage || isFetching}
                  className="h-8 px-2.5 text-xs rounded-lg gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
