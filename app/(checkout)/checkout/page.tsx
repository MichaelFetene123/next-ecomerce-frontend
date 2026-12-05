"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/hooks/use-cart';
import { useCheckout } from '@/hooks/use-checkout';
import { useAddresses } from '@/hooks/use-addresses';
import { useIsMounted } from '@/hooks/use-mounted';
import { AddressSelector } from '@/components/checkout/address-selector';
import { AddressFormDialog } from '@/components/addresses/address-form-dialog';
import { PaymentMethodSelector } from '@/components/checkout/payment-methods';
import { Lock, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatCurrency, getApiErrorMessage } from '@/lib/utils';
import { PaymentGateway } from '@/types/order';
import { toast } from 'sonner';
import { AuthGuard } from '@/components/auth/auth-guard';
import { CheckoutSkeleton } from '@/components/skeletons/checkout-skeleton';
import { BackButton } from '@/components/ui/back-button';

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <AuthGuard fallback={<CheckoutSkeleton />}>
<CheckoutContent />
      </AuthGuard >
    </Suspense >
  );
}

function CheckoutContent() {
  const { items, subtotal, isHydrated } = useCartStore();
  const { mutateAsync: processCheckout, isPending } = useCheckout();
  const { data: addresses = [] } = useAddresses();

  const mounted = useIsMounted();
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('chapa');
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Derive default address cleanly without effect state sync
  const effectiveAddressId =
    selectedAddressId && addresses.some((a) => a.id === selectedAddressId)
      ? selectedAddressId
      : addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id ?? null;

  const handleProceedPayment = async () => {
    setErrorMessage(null);

    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    // Resolve variant IDs for all items in cart
    const checkoutItems = items.map((item) => {
      const variantId =
        item.selectedVariantId ||
        item.selectedVariant?.id ||
        item.product.variants?.find((v) => v.is_default)?.id ||
        item.product.variants?.[0]?.id;

      const selectedAttributes: Array<{ attribute: string; value: string }> = [];
      if (item.selectedAttributes && Object.keys(item.selectedAttributes).length > 0) {
        Object.entries(item.selectedAttributes).forEach(([attribute, value]) => {
          if (value) {
            selectedAttributes.push({ attribute, value });
          }
        });
      } else {
        if (item.selectedColor) {
          selectedAttributes.push({ attribute: 'Color', value: item.selectedColor });
        }
        if (item.selectedSize) {
          selectedAttributes.push({ attribute: 'Size', value: item.selectedSize });
        }
      }

      return {
        product_variant_id: Number(variantId),
        quantity: item.quantity,
        ...(selectedAttributes.length > 0 ? { selected_attributes: selectedAttributes } : {}),
      };
    });

    const invalidItem = checkoutItems.find(
      (i) => !i.product_variant_id || isNaN(i.product_variant_id) || i.product_variant_id <= 0
    );

    if (invalidItem) {
      const msg = 'One or more items in your cart has an invalid or missing product variant. Please review your cart.';
      toast.error(msg);
      setErrorMessage(msg);
      return;
    }

    // Validate address selection if user has addresses
    if (addresses.length > 0 && !effectiveAddressId) {
      toast.error('Please select a shipping address');
      return;
    }

    try {
      await processCheckout({
        billing_address_id: effectiveAddressId || undefined,
        return_url: `${window.location.origin}/checkout/callback`,
        items: checkoutItems,
      });
      // The hook automatically redirects to the Chapa hosted checkout URL
    } catch (err: unknown) {
      const maybeResponse = (
        err as { response?: { data?: { errors?: Record<string, string[] | string>; message?: string } } }
      )?.response?.data;
      const validationErrors = maybeResponse?.errors;

      if (validationErrors && typeof validationErrors === 'object') {
        const errorMessages = Object.values(validationErrors)
          .map((msgs) => (Array.isArray(msgs) ? msgs.join(', ') : String(msgs)))
          .join('\n');
        toast.error(errorMessages || 'Validation error. Please check your order details.');
        setErrorMessage(errorMessages);
      } else {
        const errorMsg = getApiErrorMessage(err, 'Payment initialization failed. Please try again.');
        toast.error(errorMsg);
        setErrorMessage(errorMsg);
      }
    }
  };

  // While mounting or hydrating the cart from storage, ONLY display its own loading skeleton
  if (!mounted || !isHydrated) {
    return <CheckoutSkeleton />;
  }

  // Once mounted and hydrated, if cart is empty, show empty state
  if (items.length === 0) {
    return (
      <div className="w-full py-16 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Your cart is empty</h1>
        <Link href="/" className="text-primary dark:text-secondary underline">
          Return to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <BackButton fallbackHref="/cart" className="mb-3" />
        <h1 className="text-3xl font-bold text-foreground mb-1">Checkout</h1>
        <p className="text-sm text-muted-foreground">Please review your order details below.</p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 whitespace-pre-line font-medium leading-relaxed">
            {errorMessage}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Forms */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <AddressSelector
            addresses={addresses}
            selectedAddressId={effectiveAddressId}
            onSelectAddress={setSelectedAddressId}
            onOpenAddModal={() => setIsAddingAddress(true)}
          />

          <PaymentMethodSelector
            selectedGateway={selectedGateway}
            onSelectGateway={setSelectedGateway}
            onSubmitPayment={handleProceedPayment}
            isProcessing={isPending}
          />
        </div>

        {/* Right: Summary */}
        <div className="lg:col-span-4">
          <Card className="p-6 sticky top-24 border-border shadow-sm bg-card rounded-xl">
            <h2 className="text-[17px] font-bold text-foreground mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {items.map((item) => {
                const price = item.selectedVariant?.price ?? item.product.variants?.[0]?.price ?? 0;
                return (
                  <div key={item.id} className="flex justify-between items-start text-[13px]">
                    <div className="flex flex-col pr-2">
                      <span className="font-semibold text-foreground line-clamp-1">
                        {item.product.title}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        Qty: {item.quantity}
                        {item.selectedColor && ` • ${item.selectedColor}`}
                        {item.selectedSize && ` • ${item.selectedSize}`}
                      </span>
                    </div>
                    <span className="font-semibold text-foreground shrink-0">
                      {formatCurrency(Number(price) * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-dashed border-border my-4" />

            <div className="space-y-3 text-[13px] mb-4">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-muted-foreground">Free</span>
              </div>
            </div>

            <div className="border-t border-dashed border-border my-4" />

            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-[15px] text-foreground">Total</span>
              <span className="font-bold text-[17px] text-foreground">{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex items-center justify-center gap-2 bg-muted py-2 rounded border border-border">
              <Lock className="w-3.5 h-3.5 text-foreground" />
              <span className="text-[11px] font-medium text-muted-foreground">
                Payments are secure and encrypted
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Add Address Dialog */}
      <AddressFormDialog
        open={isAddingAddress}
        onOpenChange={setIsAddingAddress}
        description="Enter your delivery address details for this order."
        onSuccess={(created) => setSelectedAddressId(created.id)}
      />
    </div>
  );
}
