"use client";

import React from 'react';
import Link from 'next/link';
import { useAdminHomepageImages } from '@/hooks/admin/use-homepage-images';
import { HomepageImageCard } from '@/components/admin/homepage/homepage-image-card';
import { Card } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  ExternalLink,
  Image as ImageIcon,
  LayoutTemplate,
  RefreshCw,
} from 'lucide-react';

export default function AdminHomepageImagesPage() {
  const { data, isLoading, isFetching, refetch } = useAdminHomepageImages();

  const slots = data?.data ?? [];
  const heroSlots = slots.filter((slot) => slot.section === 'hero');
  const departmentSlots = slots.filter((slot) => slot.section === 'department');

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
            <ImageIcon className="w-6 h-6 text-primary shrink-0" />
            Homepage Images
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Upload, replace, and manage images and overlay text for the storefront Hero Banner and Essential Departments sections.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-1.5 text-xs font-semibold h-9"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', isFetching && 'animate-spin')} />
            Refresh
          </Button>

          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: 'default', size: 'sm' }),
              'gap-1.5 text-xs font-semibold h-9'
            )}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Homepage
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          <Card className="p-6 space-y-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx} className="p-4 space-y-3">
                <Skeleton className="aspect-16/10 w-full rounded-xl" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-full" />
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Section 1: Hero Banner */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  Hero Banner
                </h2>
                <p className="text-xs text-muted-foreground">
                  Recommended wide landscape resolution (e.g. 1600×900 or larger) with clear contrast on the left for hero typography.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {heroSlots.map((slot) => (
                <HomepageImageCard
                  key={slot.key}
                  slot={slot}
                  previewAspectClass="aspect-16/9 md:aspect-21/9 max-h-96"
                />
              ))}
            </div>
          </section>

          {/* Section 2: Essential Departments */}
          <section className="space-y-4">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                <LayoutTemplate className="w-4 h-4 text-primary" />
                Women&apos;s Essential Departments
              </h2>
              <p className="text-xs text-muted-foreground">
                Images displayed in the 3 department showcase cards on the storefront homepage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {departmentSlots.map((slot) => (
                <HomepageImageCard
                  key={slot.key}
                  slot={slot}
                  previewAspectClass="aspect-16/10"
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
