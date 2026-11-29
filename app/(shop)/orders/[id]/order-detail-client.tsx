"use client";

import React, { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useOrderDetail } from '@/hooks/use-orders';
import { useInitiateOrderPayment } from '@/hooks/use-checkout';
import { formatCurrency, formatDate, getApiErrorMessage } from '@/lib/utils';
import { Download, MapPin, CreditCard, Loader2, ArrowRight } from 'lucide-react';
import { OrderDetailSkeleton } from '@/components/skeletons/order-detail-skeleton';
import { BackButton } from '@/components/ui/back-button';
import { toast } from 'sonner';

export function OrderDetailClient({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);

  const { data: order, isLoading } = useOrderDetail(id);
  const { mutateAsync: initiatePayment, isPending: isPaying } = useInitiateOrderPayment();

  const handlePayNow = async () => {
    if (!order) return;
    try {
      await initiatePayment({
        orderNumber: order.order_number,
      });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to initialize payment'));
    }
  };

  if (isLoading) {
    return <OrderDetailSkeleton variant="detail" />;
  }

  if (!order) {
    return (
      <div className="py-20 text-center w-full">
        <h2 className="text-xl font-bold text-destructive mb-2">Order not found</h2>
        <p className="text-muted-foreground mb-6">The order you are looking for does not exist.</p>
        <button onClick={() => router.push('/orders')} className="bg-primary text-primary-foreground px-4 py-2 rounded">
          Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
        <BackButton fallbackHref="/orders" label="Back to Orders" className="text-[13px] font-bold" />
        <button 
          onClick={() => window.print()}
          className="flex items-center text-[13px] font-bold text-foreground border border-border px-4 py-2 rounded hover:bg-muted transition-colors cursor-pointer"
        >
          Download Invoice
          <Download className="w-4 h-4 ml-2" />
        </button>
      </div>

      {/* Order Title Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Order #{order.order_number}</h1>
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
              order.status === 'completed' || order.status === 'paid'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : order.status === 'pending'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'bg-destructive/10 text-destructive'
            }`}>
              {order.status === 'completed' ? 'PAID' : order.status}
            </span>
          </div>
          <div className="text-sm text-muted-foreground flex gap-4">
            <span>{formatDate(order.created_at, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            <span>tx_ref: {order.tx_ref || order.transaction_id || 'N/A'}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {(order.status === 'pending' || order.status === 'failed') && (
            <button
              onClick={handlePayNow}
              disabled={isPaying}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-[13px] px-6 py-3 rounded-lg transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50 w-full sm:w-auto"
            >
              {isPaying ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connecting to Chapa...
                </>
              ) : (
                <>
                  Pay Now with Chapa
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          )}
          <Link 
            href="/"
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold text-[13px] px-6 py-3 rounded-lg transition-colors text-center w-full sm:w-auto"
          >
            Back to Catalog
          </Link>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Items */}
        <div className="lg:col-span-8">
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-none">
            <div className="p-5 border-b border-border bg-muted/50">
              <h2 className="font-bold text-[15px] text-foreground">Items Breakdown</h2>
            </div>
            
            <div className="divide-y divide-border">
              {order.items?.map((item) => (
                <div key={item.id} className="p-5 flex items-center gap-4">
                  <div className="w-16 h-16 bg-muted rounded-lg border border-border overflow-hidden shrink-0">
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/50 text-[10px] font-medium">Image</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[14px] text-foreground line-clamp-1">{item.product_title_snapshot}</h3>
                    <p className="text-[12px] text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-bold text-[14px] text-foreground shrink-0 text-right">
                    {formatCurrency(item.unit_price_snapshot * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-card border-t border-border flex flex-col items-end gap-3">
              <div className="flex justify-between w-full max-w-60 text-[13px] text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(order.subtotal ?? order.total, order.currency || 'ETB')}
                </span>
              </div>
              <div className="flex justify-between w-full max-w-60 text-[13px] text-muted-foreground">
                <span>Shipping</span>
                <span className="font-medium text-foreground">Free</span>
              </div>
              <div className="flex justify-between w-full max-w-60 text-[13px] text-muted-foreground">
                <span>Tax</span>
                <span className="font-medium text-foreground">{formatCurrency(0, order.currency || 'ETB')}</span>
              </div>
              <div className="w-full max-w-60 border-t border-dashed border-border my-1" />
              <div className="flex justify-between w-full max-w-60">
                <span className="font-bold text-[15px] text-foreground">Total</span>
                <span className="font-bold text-[17px] text-foreground">
                  {formatCurrency(order.total, order.currency || 'ETB')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Info Cards */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-card border border-border rounded-xl p-5 shadow-none">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-primary">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[15px] text-foreground">Delivery Address</h3>
            </div>
            {order.billing_address ? (
              <div className="text-[13px] text-muted-foreground leading-relaxed space-y-0.5">
                <p className="font-semibold text-foreground">{order.billing_address.full_name}</p>
                <p>{order.billing_address.line1}</p>
                {order.billing_address.line2 && <p>{order.billing_address.line2}</p>}
                <p>{order.billing_address.city || 'Ethiopia / Arba Minch'}</p>
                {(order.billing_address.phone || order.billing_address.phone2) && (
                  <p className="pt-1 text-xs">
                    {[order.billing_address.phone, order.billing_address.phone2].filter(Boolean).join(' / ')}
                  </p>
                )}
              </div>
            ) : (
              <div className="text-[13px] text-muted-foreground leading-relaxed">
                <p>Ethiopia / Arba Minch</p>
                {order.billing_address_id && <p className="text-xs">Address Reference #{order.billing_address_id}</p>}
              </div>
            )}
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-none">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-primary">
                <CreditCard className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-[15px] text-foreground">Payment Method</h3>
            </div>
            <div className="text-[13px] text-muted-foreground leading-relaxed">
              <p className="font-semibold text-foreground mb-1 capitalize">
                {order.payments?.[0]?.channel || order.payment?.channel || order.payment_gateway || 'Chapa'}
              </p>
              <p>Secure payment via Chapa gateway.</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-none">
            <h3 className="font-bold text-[15px] text-foreground mb-4">Order Status Timeline</h3>
            <div className="relative border-l border-border ml-2 pl-4 space-y-6">
              <div className="relative">
                <div className="absolute -left-5.25 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <p className="text-[13px] font-bold text-foreground">Order Placed</p>
                <p className="text-[11px] text-muted-foreground">{formatDate(order.created_at)}</p>
              </div>
              <div className="relative">
                <div
                  className={`absolute -left-5.25 top-1 w-2.5 h-2.5 rounded-full ${
                    order.status === 'paid' || order.status === 'completed'
                      ? 'bg-emerald-500'
                      : order.status === 'failed' || order.status === 'cancelled'
                      ? 'bg-destructive'
                      : 'bg-amber-500'
                  }`}
                />
                <p className="text-[13px] font-bold text-foreground">
                  {order.status === 'paid' || order.status === 'completed'
                    ? 'Payment Confirmed'
                    : order.status === 'failed'
                    ? 'Payment Failed'
                    : order.status === 'cancelled'
                    ? 'Order Cancelled'
                    : 'Awaiting Payment'}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {order.paid_at
                    ? formatDate(order.paid_at)
                    : order.status === 'pending'
                    ? 'Complete checkout with Chapa to confirm your order.'
                    : 'Status updated.'}
                </p>
              </div>
              {(order.status === 'paid' || order.status === 'completed') && (
                <div className="relative">
                  <div
                    className={`absolute -left-5.25 top-1 w-2.5 h-2.5 rounded-full ${
                      order.status === 'completed' ? 'bg-emerald-500' : 'bg-secondary'
                    }`}
                  />
                  <p className="text-[13px] font-bold text-foreground">
                    {order.status === 'completed' ? 'Delivered' : 'Preparing for Delivery'}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {order.status === 'completed'
                      ? 'Order completed.'
                      : 'Delivery within Arba Minch.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

