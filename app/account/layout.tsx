"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Palette, MapPin, KeyRound, LogOut } from 'lucide-react';
import { useLogout, useUser } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { AuthGuard } from '@/components/auth/auth-guard';
import { BackButton } from '@/components/ui/back-button';
import { Skeleton } from '@/components/ui/skeleton';

const navItems = [
  { name: 'Profile', href: '/account', icon: User, exact: true },
  { name: 'Appearance', href: '/account/appearance', icon: Palette, exact: false },
  { name: 'Delivery Addresses', href: '/account/addresses', icon: MapPin, exact: false },
  { name: 'Change Password', href: '/account/password', icon: KeyRound, exact: false },
];

const AccountLayoutFallback = (
  <div className="min-h-screen bg-background text-foreground flex flex-col">
    <div className="h-18 sm:h-20 bg-primary w-full" />
    <div className="flex-1 max-w-360 w-full mx-auto px-4 sm:px-6 md:px-8 py-5 sm:py-7 md:py-10">
      <div className="flex flex-col md:flex-row gap-5 md:gap-8 items-start">
        <Skeleton className="w-full md:w-64 h-64 rounded-2xl" />
        <div className="flex-1 w-full space-y-6">
          <Skeleton className="h-8 w-48 rounded" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
    </div>
  </div>
);

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const logout = useLogout();
  const { data: user } = useUser();

  return (
    <AuthGuard fallback={AccountLayoutFallback}>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Dedicated Account Topbar matching Shop Header */}
        <header className="sticky top-0 z-30 bg-primary text-primary-foreground shadow-xs">
          <div className="max-w-360 mx-auto px-4 sm:px-6 md:px-8 h-18 sm:h-20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <Link
                href="/"
                className="font-bold text-lg sm:text-xl tracking-tight text-primary-foreground flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0"
              >
                <span className="w-8 h-8 rounded-lg bg-secondary text-secondary-foreground flex items-center justify-center font-black text-base shrink-0 shadow-xs">
                  W
                </span>
                Wende Cosmetics
              </Link>
              <Separator orientation="vertical" className="hidden sm:block h-4 bg-primary-foreground/20 center" />
              <span className="hidden sm:inline-block text-base font-medium text-primary-foreground/85 tracking-wide truncate">
                Account Center
              </span>
            </div>
          </div>
        </header>

        {/* Main Layout Area with Sidebar */}
        <div className="flex-1 max-w-360 w-full mx-auto px-4 sm:px-6 md:px-8 py-5 sm:py-7 md:py-10">
          <div className="mb-4">
            <BackButton
              fallbackHref={user?.role === 'admin' ? '/admin' : '/'}
              label="Back"
            />
          </div>
          <div className="flex flex-col md:flex-row gap-5 md:gap-8 items-start">
            {/* Sidebar Navigation */}
            <aside className="w-full md:w-64 shrink-0 space-y-3 sm:space-y-4 md:space-y-6 md:bg-primary md:text-primary-foreground md:p-5 md:rounded-2xl md:shadow-xs md:border md:border-primary/20">
              {/* User Profile Card Snapshot */}
              {user && (
                <div className="p-3 sm:p-4 rounded-xl bg-primary text-primary-foreground flex items-center justify-between gap-3 shadow-xs md:p-0 md:bg-transparent md:shadow-none md:rounded-none md:pb-5 md:border-b md:border-white/15">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-bold text-lg shrink-0 shadow-xs">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-base sm:text-lg truncate text-primary-foreground">{user.name}</p>
                      <p className="text-sm sm:text-base text-primary-foreground/75 truncate">{user.email}</p>
                    </div>
                  </div>

                  {/* Mobile Sign Out Button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="md:hidden text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium shrink-0 h-9 px-2.5"
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4 mr-1.5" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              )}

              {/* Navigation Links: Horizontal on Mobile, Vertical on Desktop */}
              <nav className="flex flex-row overflow-x-auto gap-2 pb-1 md:flex-col md:overflow-x-visible md:space-y-1.5 md:gap-0 md:pb-0 scrollbar-none">
                {navItems.map((item) => {
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        "inline-flex items-center justify-start gap-2.5 h-10 md:h-11 text-sm sm:text-base font-medium transition-all shrink-0 md:w-full md:gap-3 px-3.5 rounded-lg",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-xs md:bg-white/15 md:text-white md:shadow-xs"
                          : "bg-card border border-border/70 text-foreground hover:bg-primary/10 hover:text-primary md:bg-transparent md:border-transparent md:text-white/80 md:hover:bg-white/10 md:hover:text-white"
                      )}
                    >
                      <Icon className={cn("w-4 h-4 shrink-0 transition-colors", isActive ? "text-secondary" : "text-muted-foreground md:text-white/60")} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Desktop Sign Out Action */}
              <div className="hidden md:block pt-2">
                <Separator className="bg-white/15 mb-4" />
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-300 hover:text-red-100 hover:bg-white/10 text-base font-medium cursor-pointer"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {logout.isPending ? 'Signing out...' : 'Sign Out'}
                </Button>
              </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 w-full min-w-0">
              {children}
            </main>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
