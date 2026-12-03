import React from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function AdminShippingSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Array.from({ length: cards }).map((_, idx) => (
        <Card
          key={idx}
          className="p-5 border-border/80 flex flex-col justify-between gap-4 shadow-none"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-4 h-4 rounded-sm shrink-0" />
                  <Skeleton className="h-4 w-44 rounded-md" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
                <Skeleton className="h-3 w-24 rounded-md" />
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Skeleton className="w-7 h-7 rounded-lg" />
                <Skeleton className="w-7 h-7 rounded-lg" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-full rounded-md" />
              <Skeleton className="h-3.5 w-4/5 rounded-md" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border/60">
            <Skeleton className="h-3 w-28 rounded-md" />
            <Skeleton className="h-5 w-9 rounded-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}
