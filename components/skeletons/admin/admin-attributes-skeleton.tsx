import React from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const OPTION_WIDTHS = ['w-14', 'w-20', 'w-16', 'w-24', 'w-16', 'w-20'];

export function AdminAttributesSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: cards }).map((_, idx) => (
        <Card
          key={idx}
          className="p-5 border-border/80 flex flex-col justify-between gap-4 shadow-none"
        >
          <div className="space-y-3">
            {/* Header: icon + title/subtitle + edit/delete buttons */}
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-4 h-4 rounded-sm shrink-0" />
                  <Skeleton className="h-4 w-32 rounded-md" />
                </div>
                <Skeleton className="h-3 w-28 rounded-md" />
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Skeleton className="w-7 h-7 rounded-lg" />
                <Skeleton className="w-7 h-7 rounded-lg" />
              </div>
            </div>

            {/* Option value pills */}
            <div className="flex flex-wrap gap-1.5 min-h-8">
              {OPTION_WIDTHS.map((widthClass, pillIdx) => (
                <Skeleton key={pillIdx} className={`h-7 ${widthClass} rounded-lg`} />
              ))}
            </div>
          </div>

          {/* Inline Add Value Form Skeleton */}
          <div className="flex items-center gap-2 pt-2 border-t border-border/60">
            <Skeleton className="h-8 flex-1 rounded-lg" />
            <Skeleton className="h-8 w-16 rounded-lg shrink-0" />
          </div>
        </Card>
      ))}
    </div>
  );
}
