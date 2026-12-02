"use client";

import React from 'react';
import { useAdminHomepageImages } from '@/hooks/admin/use-homepage-images';
import { useAdminHomepageVideos } from '@/hooks/admin/use-homepage-videos';
import { HomepageImageCard } from '@/components/admin/homepage/homepage-image-card';
import { HomepageVideoCard } from '@/components/admin/homepage/homepage-video-card';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Film,
  Image as ImageIcon,
  LayoutTemplate,
} from 'lucide-react';

export default function AdminHomepageImagesPage() {
  const { data: imageData, isLoading: isImagesLoading } = useAdminHomepageImages();
  const { data: videoData, isLoading: isVideosLoading } = useAdminHomepageVideos();

  const slots = imageData?.data ?? [];
  const heroSlots = slots.filter((slot) => slot.section === 'hero');
  const departmentSlots = slots.filter((slot) => slot.section === 'department');
  const videoSlots = videoData?.data ?? [];
  const isLoading = isImagesLoading || isVideosLoading;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="space-y-1 border-b border-border pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
          <ImageIcon className="w-6 h-6 text-primary shrink-0" />
          Homepage Images &amp; Media
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Upload, replace, and manage images, overlay text, and lookbook video media for the storefront homepage.
        </p>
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
          <Card className="p-6 space-y-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </Card>
        </div>
      ) : (
        <>
          {/* Section 1: Hero Banner */}
          <section className="space-y-4">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-primary" />
                Hero Banner
              </h2>
              <p className="text-xs text-muted-foreground">
                Recommended wide landscape resolution (e.g. 1600×900 or larger) with clear contrast on the left for hero typography.
              </p>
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

          {/* Section 3: Featured Video & Lookbook Film */}
          <section className="space-y-4">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                <Film className="w-4 h-4 text-primary" />
                Homepage Lookbook Video
              </h2>
              <p className="text-xs text-muted-foreground">
                Upload the featured lookbook video, custom thumbnail image, title, and description displayed on the homepage.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {videoSlots.map((slot) => (
                <HomepageVideoCard key={slot.key} slot={slot} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
