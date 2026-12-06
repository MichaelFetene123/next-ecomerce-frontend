"use client";

import React, { useEffect, useState } from 'react';
import { AdminPayment, useAdminPayments } from '@/hooks/admin/use-admin-management';
import { AdminTableSkeleton } from '@/components/skeletons/admin/admin-table-skeleton';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  User as UserIcon,
  Copy,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminPaymentsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'initiated' | 'failed'>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<AdminPayment | null>(null);
  const [copiedField, setCopiedField] = useState<'tx_ref' | 'chapa_ref' | null>(null);

  const handleCopy = async (value: string, field: 'tx_ref' | 'chapa_ref', label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${label} copied to clipboard.`);
      setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1500);
    } catch {
      toast.error(`Unable to copy ${label}.`);
    }
  };

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  const { data: response, isLoading, isError, refetch, isFetching } = useAdminPayments({
    page,
    per_page: 15,
    status: statusFilter,
    search: debouncedSearch || undefined,
  });

  const transactions = response?.data || [];
  const summary = response?.summary;
  const totalTransactionsCount = summary
    ? summary.successful_count + summary.initiated_count + summary.failed_count
    : undefined;
  const successRate =
    totalTransactionsCount && totalTransactionsCount > 0 && summary
      ? Math.round((summary.successful_count / totalTransactionsCount) * 100)
      : 0;
  const currentPage = response?.current_page ?? 1;
  const lastPage = response?.last_page ?? 1;
  const total = response?.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Payments & Gateway Transactions
          </h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor Chapa payment initializations, verification callbacks, and settled transactions.
        </p>
      </div>

      {/* Gateway Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 border-border bg-card shadow-none rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Primary Gateway</span>
            <Badge
              className={
                summary?.chapa_configured
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold py-0'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold py-0'
              }
            >
              {summary?.chapa_configured ? 'Active' : 'Missing Secret'}
            </Badge>
          </div>
          <div className="text-xl font-bold text-foreground flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-secondary" />
            <span>Chapa Hosted Gateway</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Server-to-server payment verification and HMAC-SHA256 webhook dispatcher.
          </p>
        </Card>

        <Card className="p-5 border-border bg-card shadow-none rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Settled Volume</span>
            <Badge variant="outline" className="text-[10px] font-bold py-0">
              ETB
            </Badge>
          </div>
          <div className="text-xl font-bold text-foreground">
            {formatCurrency(summary?.total_volume ?? 0, 'ETB')}
          </div>
          <p className="text-xs text-muted-foreground">
            {summary?.successful_count ?? 0} verified · {summary?.initiated_count ?? 0} pending
          </p>
        </Card>

        <Card className="p-5 border-border bg-card shadow-none rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Transaction Health</span>
            <Badge variant="secondary" className="text-[10px] font-bold py-0">
              {successRate}% Success
            </Badge>
          </div>
          <div className="text-xl font-bold text-foreground">
            {summary?.failed_count ?? 0} failed · {summary?.initiated_count ?? 0} pending
          </div>
          <p className="text-xs text-muted-foreground">
            {summary?.successful_count ?? 0} of {totalTransactionsCount ?? 0} total gateway attempts settled.
          </p>
        </Card>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border self-start">
          {(['all', 'success', 'initiated', 'failed'] as const).map((st) => {
            const count =
              st === 'all'
                ? totalTransactionsCount
                : st === 'success'
                ? summary?.successful_count
                : st === 'initiated'
                ? summary?.initiated_count
                : summary?.failed_count;

            return (
              <button
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors cursor-pointer ${
                  statusFilter === st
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

        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tx_ref, order # or email..."
            className="pl-9 h-9 text-xs rounded-xl"
          />
        </div>
      </div>

      {/* Transactions Table */}
      {isLoading ? (
        <AdminTableSkeleton rows={6} />
      ) : isError ? (
        <Card className="p-8 text-center border-destructive/30 bg-destructive/5 rounded-xl space-y-3">
          <h3 className="font-bold text-sm text-destructive">Failed to load payment logs</h3>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs rounded-xl">
            Retry
          </Button>
        </Card>
      ) : transactions.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-border rounded-xl space-y-3">
          <CreditCard className="w-8 h-8 text-muted-foreground mx-auto" />
          <h3 className="font-bold text-sm text-foreground">No payment records found</h3>
          <p className="text-xs text-muted-foreground">
            {search
              ? `No transactions match "${search}".`
              : 'Gateway payment attempts will appear here after checkout.'}
          </p>
        </Card>
      ) : (
        <Card className="border-border bg-card shadow-none rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                <tr>
                  <th className="p-4 pl-6">Transaction Ref</th>
                  <th className="p-4">Order Number</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Channel</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Verified At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {transactions.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedPayment(tx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedPayment(tx);
                      }
                    }}
                    tabIndex={0}
                    className="hover:bg-muted/30 transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:bg-muted/40"
                  >
                    <td className="p-4 pl-6 font-mono font-semibold text-foreground">{tx.tx_ref}</td>

                    <td className="p-4 font-mono text-muted-foreground">
                      {tx.order?.order_number || `#${tx.order_id}`}
                    </td>

                    <td className="p-4 text-foreground font-medium">
                      {tx.order?.user?.email || 'N/A'}
                    </td>

                    <td className="p-4 font-bold text-foreground">
                      {formatCurrency(tx.amount, tx.currency || 'ETB')}
                    </td>

                    <td className="p-4 text-muted-foreground capitalize">{tx.channel || 'Chapa'}</td>

                    <td className="p-4">
                      {tx.status === 'success' ? (
                        <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-bold py-0 h-5">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> Success
                        </Badge>
                      ) : tx.status === 'failed' ? (
                        <Badge variant="destructive" className="text-[10px] font-bold py-0 h-5">
                          <XCircle className="w-3 h-3 mr-1" /> Failed
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-amber-600 dark:text-amber-400 text-[10px] font-bold py-0 h-5">
                          <Clock className="w-3 h-3 mr-1" /> Initiated
                        </Badge>
                      )}
                    </td>

                    <td className="p-4 pr-6 text-right text-muted-foreground">
                      {tx.verified_at ? formatDate(tx.verified_at) : 'Pending'}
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
                <strong className="text-foreground">{lastPage}</strong> ({total} transactions)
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

      {/* Payment Detail Dialog */}
      <Dialog
        open={Boolean(selectedPayment)}
        onOpenChange={(open) => !open && setSelectedPayment(null)}
      >
        <DialogContent className="max-w-xl bg-card text-card-foreground border-border">
          {selectedPayment && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap text-base">
                  <span className="font-mono">{selectedPayment.tx_ref}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedPayment.tx_ref, 'tx_ref', 'Transaction Ref')}
                    title="Copy transaction reference"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    {copiedField === 'tx_ref' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {selectedPayment.status === 'success' ? (
                    <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-bold py-0 h-5">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Success
                    </Badge>
                  ) : selectedPayment.status === 'failed' ? (
                    <Badge variant="destructive" className="text-[10px] font-bold py-0 h-5">
                      <XCircle className="w-3 h-3 mr-1" /> Failed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-amber-600 dark:text-amber-400 text-[10px] font-bold py-0 h-5">
                      <Clock className="w-3 h-3 mr-1" /> Initiated
                    </Badge>
                  )}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Payment #{selectedPayment.id} · Initiated on {formatDate(selectedPayment.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs max-h-[70vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Gateway Transaction Info */}
                  <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1.5">
                    <p className="font-semibold text-foreground flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-primary dark:text-secondary" />
                      Transaction Info
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="font-bold text-foreground">
                        {formatCurrency(selectedPayment.amount, selectedPayment.currency || 'ETB')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Channel</span>
                      <span className="text-foreground capitalize">
                        {selectedPayment.channel || 'Chapa'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Chapa Ref</span>
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="font-mono text-foreground truncate max-w-36">
                          {selectedPayment.chapa_reference || 'N/A'}
                        </span>
                        {selectedPayment.chapa_reference && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(selectedPayment.chapa_reference!, 'chapa_ref', 'Chapa Reference')
                            }
                            title="Copy Chapa reference"
                            className="p-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                          >
                            {copiedField === 'chapa_ref' ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Verified At</span>
                      <span className="text-foreground">
                        {selectedPayment.verified_at ? formatDate(selectedPayment.verified_at) : 'Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Order & Customer Info */}
                  <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1.5">
                    <p className="font-semibold text-foreground flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5 text-primary dark:text-secondary" />
                      Order &amp; Customer
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Order</span>
                      <span className="font-mono font-semibold text-foreground">
                        {selectedPayment.order?.order_number || `#${selectedPayment.order_id}`}
                      </span>
                    </div>
                    {selectedPayment.order?.status && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">Order Status</span>
                        <Badge variant="outline" className="text-[10px] capitalize py-0 h-4">
                          {selectedPayment.order.status}
                        </Badge>
                      </div>
                    )}
                    <div className="pt-1 border-t border-border/50 space-y-1">
                      <p className="text-foreground font-medium flex items-center gap-1.5">
                        <UserIcon className="w-3 h-3 text-muted-foreground" />
                        <span>{selectedPayment.order?.user?.name || 'Customer'}</span>
                      </p>
                      <p className="text-muted-foreground break-all">
                        {selectedPayment.order?.user?.email || 'N/A'}
                      </p>
                      {selectedPayment.order?.user?.phone && (
                        <p className="text-muted-foreground font-mono">
                          {selectedPayment.order.user.phone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Gateway Payload */}
                {selectedPayment.webhook_payload && (
                  <div className="space-y-1.5">
                    <p className="font-semibold text-foreground">Gateway Verification Payload</p>
                    <pre className="p-3 rounded-lg border border-border bg-muted/30 text-[11px] font-mono text-muted-foreground overflow-x-auto max-h-48">
                      {JSON.stringify(selectedPayment.webhook_payload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
