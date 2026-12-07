import React from 'react';
import { cn, formatCurrency } from '@/lib/utils';

interface PriceDisplayProps {
  price: number | string;
  compareAtPrice?: number | string | null;
  className?: string;
  priceClassName?: string;
  compareAtClassName?: string;
}

export function PriceDisplay({
  price,
  compareAtPrice,
  className,
  priceClassName,
  compareAtClassName,
}: PriceDisplayProps) {
  const numericPrice = Number(price);
  const numericCompareAt = compareAtPrice != null ? Number(compareAtPrice) : null;
  const showCompareAt =
    numericCompareAt !== null &&
    Number.isFinite(numericCompareAt) &&
    Number.isFinite(numericPrice) &&
    numericCompareAt > numericPrice;

  return (
    <div className={cn('flex items-baseline flex-wrap gap-1.5', className)}>
      <span className={cn('font-geist font-semibold text-foreground', priceClassName)}>
        {formatCurrency(price)}
      </span>
      {showCompareAt && (
        <span
          className={cn(
            'font-geist text-muted-foreground line-through font-normal',
            compareAtClassName
          )}
        >
          {formatCurrency(compareAtPrice!)}
        </span>
      )}
    </div>
  );
}
