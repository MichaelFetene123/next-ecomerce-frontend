import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/brand-logo';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
        <Link href="/" className="flex flex-col items-center justify-center text-foreground group">
          <BrandLogo className="w-12 h-12 sm:w-12 sm:h-12 rounded-xl mb-4 shadow-sm group-hover:scale-105 transition-transform" />
          <h2 className="text-center text-3xl font-extrabold tracking-tight">
            Wende Cosmetics
          </h2>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {children}
      </div>
    </div>
  );
}
