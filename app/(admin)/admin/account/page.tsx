"use client";

import React from 'react';
import { useUser } from '@/hooks/use-auth';
import { ChangePasswordCard } from '@/components/account/change-password-card';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { KeyRound, User as UserIcon } from 'lucide-react';

export default function AdminAccountPage() {
  const { data: user } = useUser();

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Admin Account &amp; Security
          </h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Review administrator details and update your sign-in password.
        </p>
      </div>

      {/* Admin Profile Overview */}
      <Card className="border-border bg-card shadow-none rounded-xl">
        <CardContent className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 text-primary dark:bg-blue-500/15 dark:border-blue-400/30 dark:text-blue-400 flex items-center justify-center font-bold text-sm uppercase shrink-0">
              {user?.name ? user.name.slice(0, 2) : <UserIcon className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground truncate">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>

          <Badge variant="secondary" className="text-[10px] uppercase font-bold shrink-0">
            Super Admin
          </Badge>
        </CardContent>
      </Card>

      {/* Password Update Form */}
      <ChangePasswordCard
        endpoint="/api/admin/account/password"
        className="border-border bg-card shadow-none rounded-xl"
      />
    </div>
  );
}

