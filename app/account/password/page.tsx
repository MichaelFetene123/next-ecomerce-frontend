"use client";

import React from 'react';
import { useUser } from '@/hooks/use-auth';
import { ChangePasswordCard } from '@/components/account/change-password-card';

export default function AccountPasswordPage() {
  const { data: user } = useUser();

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Change Password</h1>
        <p className="text-base text-muted-foreground mt-1">
          Update your account sign-in password.
        </p>
      </div>

      <ChangePasswordCard
        endpoint="/api/account/password"
        description="Update your account sign-in password. Use at least 8 characters."
      />
    </div>
  );
}
