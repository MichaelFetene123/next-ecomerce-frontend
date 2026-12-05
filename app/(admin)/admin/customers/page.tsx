"use client";

import React, { useEffect, useState } from 'react';
import { AdminCustomer, useAdminCustomers } from '@/hooks/admin/use-admin-management';
import { AdminTableSkeleton } from '@/components/skeletons/admin/admin-table-skeleton';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Users,
  Search,
  Mail,
  Phone,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ShoppingBag,
  ShieldCheck,
} from 'lucide-react';

export default function AdminCustomersPage() {
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'admin'>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);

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
      <div className="pb-2 border-b border-border">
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
                  <tr
                    key={customer.id}
                    onClick={() => setSelectedCustomer(customer)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedCustomer(customer);
                      }
                    }}
                    tabIndex={0}
                    className="hover:bg-muted/30 transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:bg-muted/40"
                  >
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

      {/* Customer Detail Dialog */}
      <Dialog
        open={Boolean(selectedCustomer)}
        onOpenChange={(open) => !open && setSelectedCustomer(null)}
      >
        <DialogContent className="max-w-2xl bg-card text-card-foreground border-border">
          {selectedCustomer && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary dark:bg-blue-500/15 dark:text-blue-400 flex items-center justify-center font-bold text-sm uppercase shrink-0">
                    {selectedCustomer.name.slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="truncate">{selectedCustomer.name}</span>
                      <Badge
                        variant={selectedCustomer.role === 'admin' ? 'default' : 'secondary'}
                        className="text-[10px] uppercase font-bold py-0 h-5"
                      >
                        {selectedCustomer.role}
                      </Badge>
                    </div>
                  </div>
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Account #{selectedCustomer.id} · Member since{' '}
                  {formatDate(selectedCustomer.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs max-h-[70vh] overflow-y-auto pr-1">
                {/* Contact & Purchase Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1.5">
                    <p className="font-semibold text-foreground">Contact &amp; Account</p>
                    <p className="text-muted-foreground flex items-center gap-1.5 break-all">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedCustomer.email}</span>
                    </p>
                    <p className="text-muted-foreground flex items-center gap-1.5 font-mono">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedCustomer.phone || 'Not provided'}</span>
                    </p>
                    <p className="text-muted-foreground flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {selectedCustomer.email_verified_at
                          ? `Verified (${formatDate(selectedCustomer.email_verified_at)})`
                          : 'Email not verified'}
                      </span>
                    </p>
                  </div>

                  <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1.5">
                    <p className="font-semibold text-foreground flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" /> Purchase Summary
                    </p>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-muted-foreground">Total Orders</span>
                      <span className="font-semibold text-foreground">
                        {selectedCustomer.orders_count}{' '}
                        {selectedCustomer.orders_count === 1 ? 'order' : 'orders'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Paid Spend</span>
                      <span className="font-bold text-foreground">
                        {formatCurrency(selectedCustomer.total_spent ?? 0, 'ETB')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Joined</span>
                      <span className="text-foreground">
                        {formatDate(selectedCustomer.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Saved Addresses */}
                <div className="space-y-2">
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary dark:text-secondary" />
                    Saved Addresses ({selectedCustomer.addresses?.length ?? 0})
                  </p>
                  {!selectedCustomer.addresses || selectedCustomer.addresses.length === 0 ? (
                    <div className="p-3 rounded-lg border border-dashed border-border text-muted-foreground">
                      No saved delivery addresses.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {selectedCustomer.addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="p-3 rounded-lg border border-border bg-muted/10 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-foreground truncate">
                              {addr.full_name}
                            </span>
                            {addr.is_default && (
                              <Badge variant="secondary" className="text-[10px] py-0 h-4 shrink-0">
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="text-muted-foreground">
                            {addr.line1}
                            {addr.line2 ? `, ${addr.line2}` : ''}
                          </p>
                          <p className="text-muted-foreground">{addr.city}</p>
                          {(addr.phone || addr.phone2) && (
                            <p className="text-muted-foreground font-mono text-[11px]">
                              {[addr.phone, addr.phone2].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Orders */}
                <div className="space-y-2">
                  <p className="font-semibold text-foreground flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-primary dark:text-secondary" />
                    Recent Orders
                  </p>
                  {!selectedCustomer.orders || selectedCustomer.orders.length === 0 ? (
                    <div className="p-3 rounded-lg border border-dashed border-border text-muted-foreground">
                      No orders placed yet.
                    </div>
                  ) : (
                    <div className="border border-border rounded-lg divide-y divide-border">
                      {selectedCustomer.orders.map((order) => (
                        <div
                          key={order.id}
                          className="p-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-foreground font-mono">
                                #{order.order_number}
                              </span>
                              <Badge variant="outline" className="text-[10px] capitalize py-0 h-4">
                                {order.status}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {formatDate(order.created_at)}
                            </p>
                          </div>
                          <span className="font-bold text-foreground shrink-0">
                            {formatCurrency(order.total, order.currency || 'ETB')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
