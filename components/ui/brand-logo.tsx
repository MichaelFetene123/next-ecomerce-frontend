import React from 'react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo-icon.svg"
      alt="Wende Cosmetics logo"
      className={cn('w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0 shadow-xs object-contain', className)}
    />
  );
}
