'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, Lock } from 'lucide-react';

const TelegramIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.75-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
  </svg>
);

const CurrentYear: React.FC = () => {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
};

export const Footer: React.FC = () => {
  const pathname = usePathname();

  // You can set NEXT_PUBLIC_TELEGRAM_URL or NEXT_PUBLIC_TELEGRAM_USERNAME in .env
  const telegramUsername = process.env.NEXT_PUBLIC_TELEGRAM_USERNAME || 'wendeCosmo';
  const telegramUrl =
    process.env.NEXT_PUBLIC_TELEGRAM_URL ||
    `https://t.me/${telegramUsername.replace(/^@/, '')}`;

  if (pathname?.startsWith('/checkout')) {
    return (
      <footer className="w-full py-6 bg-card border-t border-border mt-auto text-center">
        <div className="max-w-360 mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© <Suspense fallback={<span></span>}><CurrentYear /></Suspense> Wende Cosmetics Inc. All rights reserved.</p>
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <Lock className="w-3.5 h-3.5 text-primary" />
            <span>256-Bit SSL Encrypted Checkout</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-primary text-primary-foreground border-t border-primary-foreground/10 mt-auto">
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-6 space-y-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-extrabold text-xl sm:text-2xl tracking-tight text-white hover:opacity-90 transition-opacity group"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-secondary text-secondary-foreground flex items-center justify-center font-black text-sm sm:text-base group-hover:scale-105 transition-transform shadow-xs">
                W
              </div>
              <span className="font-heading">
                Wende <span className="font-light text-secondary">Cosmetics</span>
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-white/70 max-w-md leading-relaxed">
              Curated luxury beauty, radiant botanical skincare, signature perfumes, and women&apos;s intimate essentials with seamless digital checkout.
            </p>

            <p className="text-xs text-white/75">
              Mehal Ketema, Sikela 04, Arba Minch, Ethiopia &bull;{' '}
              <a href="tel:+251942080414" className="hover:text-secondary transition-colors">
                +251 94 208 0414
              </a>
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-white/90 text-xs font-medium border border-white/15">
                <ShieldCheck className="w-4 h-4 text-secondary" />
                <span>Secure Payments via Chapa</span>
              </div>

              {/* Telegram Channel Link */}
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#229ED9]/20 hover:bg-[#229ED9]/35 text-white text-xs font-semibold border border-[#229ED9]/40 hover:border-[#229ED9] transition-all group shadow-xs"
                title={`Join ${telegramUsername} on Telegram`}
              >
                <TelegramIcon className="w-4 h-4 text-[#229ED9] group-hover:scale-110 transition-transform" />
                <span>Telegram Channel</span>
              </a>
            </div>
          </div>

          {/* Shop & Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold tracking-widest uppercase text-white/90">
              Shop Catalog
            </h4>
            <ul className="space-y-2.5 text-xs text-white/75 font-medium">
              <li>
                <Link href="/products" className="hover:text-white hover:underline transition-colors">
                  All Beauty Essentials
                </Link>
              </li>
              <li>
                <Link href="/products?category=skincare-cosmetics" className="hover:text-white hover:underline transition-colors">
                  Skincare & Cosmetics
                </Link>
              </li>
              <li>
                <Link href="/products?category=perfumes-fragrances" className="hover:text-white hover:underline transition-colors">
                  Perfumes & Fragrances
                </Link>
              </li>
              <li>
                <Link href="/products?category=bras-intimates" className="hover:text-white hover:underline transition-colors">
                  Bras & Intimates
                </Link>
              </li>
              <li>
                <Link href="/products?category=body-care" className="hover:text-white hover:underline transition-colors">
                  Body Care & Lotions
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Account & Orders */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold tracking-widest uppercase text-white/90">
              Account & Orders
            </h4>
            <ul className="space-y-2.5 text-xs text-white/75 font-medium">
              <li>
                <Link href="/orders" className="hover:text-white hover:underline transition-colors">
                  My Orders & Tracking
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white hover:underline transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white hover:underline transition-colors">
                  Account Profile
                </Link>
              </li>
              <li>
                <Link href="/account/addresses" className="hover:text-white hover:underline transition-colors">
                  Delivery Addresses
                </Link>
              </li>
              <li>
                <Link href="/account/password" className="hover:text-white hover:underline transition-colors">
                  Change Password
                </Link>
              </li>
              <li>
                <Link href="/account/appearance" className="hover:text-white hover:underline transition-colors">
                  Appearance & Theme
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white hover:underline transition-colors">
                  About Wende Cosmetics
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};
