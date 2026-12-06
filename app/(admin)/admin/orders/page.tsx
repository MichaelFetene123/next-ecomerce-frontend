"use client";

import React, { useEffect, useState } from 'react';
import {
  AdminOrder,
  useAdminOrders,
  useUpdateAdminOrderStatus,
} from '@/hooks/admin/use-admin-management';
import { OrderStatus } from '@/types/order';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatCurrency, formatDate, getApiErrorMessage } from '@/lib/utils';
import {
  ShoppingBag,
  Search,
  MoreVertical,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { toast } from 'sonner';

const STATUS_TABS = ['all', 'pending', 'paid', 'completed', 'cancelled'] as const;
type OrderFilterTab = (typeof STATUS_TABS)[number];

const ORDER_ACTIONS_BY_STATUS: Record<
  OrderStatus,
  Array<{ status: OrderStatus; label: string; destructive?: boolean }>
> = {
  pending: [
    { status: 'paid', label: 'Mark as Paid' },
    { status: 'cancelled', label: 'Cancel Order', destructive: true },
  ],
  paid: [
    { status: 'completed', label: 'Mark as Completed' },
    { status: 'cancelled', label: 'Cancel Order', destructive: true },
  ],
  completed: [],
  cancelled: [],
  failed: [],
};

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderFilterTab>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  const { data: response, isLoading, isError, refetch, isFetching } = useAdminOrders({
    page,
    per_page: 15,
    status: statusFilter,
    search: debouncedSearch || undefined,
  });

  const updateStatusMutation = useUpdateAdminOrderStatus();

  const orders = response?.data || [];
  const summary = response?.summary;
  const currentPage = response?.current_page ?? 1;
  const lastPage = response?.last_page ?? 1;
  const total = response?.total ?? 0;

  const handleStatusChange = async (order: AdminOrder, nextStatus: OrderStatus) => {
    if (order.status === nextStatus) return;
    try {
      await updateStatusMutation.mutateAsync({ id: order.id, status: nextStatus });
      toast.success(`Order ${order.order_number} marked as ${nextStatus}.`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to update order status.'));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
      case 'completed':
        return (
          <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-bold py-0 h-5 capitalize">
            <CheckCircle2 className="w-3 h-3 mr-1" /> {status}
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="outline" className="text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px] font-bold py-0 h-5">
            <Clock className="w-3 h-3 mr-1" /> Pending
          </Badge>
        );
      case 'cancelled':
      case 'failed':
        return (
          <Badge variant="destructive" className="text-[10px] font-bold py-0 h-5 capitalize">
            <XCircle className="w-3 h-3 mr-1" /> {status}
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="text-[10px] font-bold py-0 h-5 capitalize">
            {status}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Orders Management
          </h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Track customer checkout orders, fulfillment state, and Chapa payment references.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border">
          {STATUS_TABS.map((st) => {
            const count =
              st === 'all'
                ? summary?.all
                : st === 'pending'
                  ? summary?.pending
                  : st === 'paid'
                    ? summary?.paid
                    : st === 'cancelled'
                      ? summary?.cancelled
                      : undefined;

            return (
              <button
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${statusFilter === st
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                {st}
                {typeof count === 'number' ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, tx_ref or customer..."
            className="pl-9 h-9 text-xs rounded-xl"
          />
        </div>
      </div>

      {/* Orders Table */}
      {isLoading ? (
        <AdminTableSkeleton rows={6} />
      ) : isError ? (
        <Card className="p-8 text-center border-destructive/30 bg-destructive/5 rounded-xl space-y-3">
          <h3 className="font-bold text-sm text-destructive">Failed to load orders</h3>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs rounded-xl">
            Retry
          </Button>
        </Card>
      ) : orders.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-border rounded-xl space-y-3">
          <div className="w-12 h-12 rounded-xl bg-muted text-muted-foreground flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-foreground">No orders match filter</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            {search
              ? `No orders found matching "${search}".`
              : 'Customer checkout orders will appear here once placed.'}
          </p>
        </Card>
      ) : (
        <Card className="border-border bg-card shadow-none rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                <tr>
                  <th className="p-4 pl-6">Order Number</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Tx Ref</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedOrder(order);
                      }
                    }}
                    tabIndex={0}
                    className="hover:bg-muted/30 transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:bg-muted/40"
                  >
                    <td className="p-4 pl-6 font-mono font-semibold text-foreground">
                      {order.order_number}
                    </td>

                    <td className="p-4">
                      <div className="font-medium text-foreground">
                        {order.user?.name || 'Customer'}
                      </div>
                      {order.user?.email && (
                        <div className="text-[11px] text-muted-foreground">{order.user.email}</div>
                      )}
                    </td>

                    <td className="p-4 text-muted-foreground whitespace-nowrap">
                      {formatDate(order.created_at)}
                    </td>

                    <td className="p-4">{getStatusBadge(order.status)}</td>

                    <td className="p-4 font-bold text-foreground whitespace-nowrap">
                      {formatCurrency(order.total, order.currency || 'ETB')}
                    </td>

                    <td className="p-4 font-mono text-[11px] text-muted-foreground truncate max-w-36">
                      {order.tx_ref || 'N/A'}
                    </td>

                    <td
                      className="p-4 pr-6 text-right"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      {ORDER_ACTIONS_BY_STATUS[order.status].length > 0 ? (
                        <div className="flex items-center justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  className="rounded-lg cursor-pointer"
                                  disabled={updateStatusMutation.isPending}
                                  aria-label="Order actions"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              }
                            />
                            <DropdownMenuContent align="end" className="text-xs">
                              {ORDER_ACTIONS_BY_STATUS[order.status].map((action) => (
                                <DropdownMenuItem
                                  key={action.status}
                                  onClick={() => handleStatusChange(order, action.status)}
                                  className={`cursor-pointer ${
                                    action.destructive
                                      ? 'text-destructive focus:text-destructive'
                                      : ''
                                  }`}
                                >
                                  {action.label}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs pr-2">—</span>
                      )}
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
                <strong className="text-foreground">{lastPage}</strong> ({total} orders)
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

      {/* Order Detail Dialog */}
      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-base">
                  <span>Order #{selectedOrder.order_number}</span>
                  {getStatusBadge(selectedOrder.status)}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Placed on {formatDate(selectedOrder.created_at)} · Ref: {selectedOrder.tx_ref}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1">
                    <span className="font-semibold text-foreground block">Customer</span>
                    <span className="text-muted-foreground block">
                      {selectedOrder.user?.name || 'Guest'}
                    </span>
                    <span className="text-muted-foreground block">
                      {selectedOrder.user?.email}
                    </span>
                    <span className="text-muted-foreground block font-mono">
                      {selectedOrder.user?.phone || 'Phone not provided'}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1">
                    <span className="font-semibold text-foreground flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-primary" /> Delivery Address
                    </span>
                    {selectedOrder.billing_address ? (
                      <>
                        <span className="text-muted-foreground block">
                          {selectedOrder.billing_address.full_name}
                        </span>
                        <span className="text-muted-foreground block">
                          {selectedOrder.billing_address.line1}
                          {selectedOrder.billing_address.line2
                            ? `, ${selectedOrder.billing_address.line2}`
                            : ''}
                        </span>
                        <span className="text-muted-foreground block">
                          {selectedOrder.billing_address.city || 'Ethiopia / Arba Minch'}
                        </span>
                        {selectedOrder.billing_address.phone && (
                          <span className="text-muted-foreground block font-mono">
                            {selectedOrder.billing_address.phone}
                            {selectedOrder.billing_address.phone2
                              ? ` / ${selectedOrder.billing_address.phone2}`
                              : ''}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-muted-foreground block">Ethiopia / Arba Minch</span>
                    )}
                  </div>
                </div>

                <div className="border border-border rounded-lg divide-y divide-border">
                  {(selectedOrder.items || []).map((item) => {
                    const attributes =
                      item.variant_attributes_snapshot && item.variant_attributes_snapshot.length > 0
                        ? item.variant_attributes_snapshot
                        : (item.variant?.attribute_values ?? []).map((av) => ({
                          attribute: av.attribute?.name,
                          value: av.value,
                        }));

                    return (
                      <div key={item.id} className="p-3 flex items-start justify-between gap-2">
                        <div className="space-y-1.5 min-w-0">
                          <p className="font-semibold text-foreground">{item.product_title_snapshot}</p>
                          <p className="text-[11px] text-muted-foreground font-mono">
                            {item.variant_sku_snapshot} · Qty: {item.quantity}
                          </p>
                          {attributes.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {attributes.map((attr, idx) => (
                                <Badge
                                  key={`${item.id}-attr-${idx}`}
                                  variant="outline"
                                  className="text-[10px] font-medium py-0 h-5"
                                >
                                  {attr.attribute ? `${attr.attribute}: ${attr.value}` : attr.value}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <span className="font-bold text-foreground shrink-0">
                          {formatCurrency(item.line_total, selectedOrder.currency || 'ETB')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border font-bold text-sm">
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.total, selectedOrder.currency || 'ETB')}</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
