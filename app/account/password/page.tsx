"use client";

import React from 'react';
import { useUser, useLogout } from '@/hooks/use-auth';
import { ChangePasswordCard } from '@/components/account/change-password-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

export default function AccountPasswordPage() {
  const { data: user } = useUser();
  const logout = useLogout();

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Change Password</h1>
        <p className="text-base text-muted-foreground mt-1">
          Update your account sign-in password and manage your active session.
        </p>
      </div>

      <ChangePasswordCard
        endpoint="/api/account/password"
        description="Update your account sign-in password. Use at least 8 characters."
      />

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-lg text-destructive flex items-center gap-2">
            <LogOut className="w-5 h-5" />
            Session Actions
          </CardTitle>
          <CardDescription className="text-base">
            Terminate current session and sign out of your account
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-lg font-medium text-foreground">Sign Out of Account</p>
            <p className="text-base text-muted-foreground">
              Ends your active Sanctum session and redirects you to the login screen.
            </p>
          </div>

          <Button
            variant="destructive"
            size="sm"
            className="text-base font-medium cursor-pointer"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            {logout.isPending ? 'Signing out...' : 'Sign Out Now'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
