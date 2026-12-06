"use client";

import React, { useId, useState } from 'react';
import { useUpdatePassword } from '@/hooks/use-auth';
import { getApiErrorMessage } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ChangePasswordCardProps {
  endpoint?: string;
  title?: string;
  description?: string;
  className?: string;
}

export function ChangePasswordCard({
  endpoint = '/api/account/password',
  title = 'Change Password',
  description = 'Use a strong password of at least 8 characters. Active older API tokens will be revoked automatically.',
  className,
}: ChangePasswordCardProps) {
  const baseId = useId();
  const updatePassword = useUpdatePassword(endpoint);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMessage('All password fields are required.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }

    if (newPassword === currentPassword) {
      setErrorMessage('New password must be different from your current password.');
      return;
    }

    try {
      const response = await updatePassword.mutateAsync({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success(response.message || 'Password updated successfully.');
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, 'Failed to update password.');
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <CardTitle className="text-lg">{title}</CardTitle>
        </div>
        <CardDescription className="text-sm mt-1">{description}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-xs font-medium">
              {errorMessage}
            </div>
          )}

          {[
            {
              id: `${baseId}_current`,
              label: 'Current Password',
              value: currentPassword,
              onChange: setCurrentPassword,
              placeholder: 'Enter your current password',
              autoComplete: 'current-password',
            },
            {
              id: `${baseId}_new`,
              label: 'New Password',
              value: newPassword,
              onChange: setNewPassword,
              placeholder: 'At least 8 characters',
              autoComplete: 'new-password',
            },
            {
              id: `${baseId}_confirm`,
              label: 'Confirm New Password',
              value: confirmPassword,
              onChange: setConfirmPassword,
              placeholder: 'Re-enter your new password',
              autoComplete: 'new-password',
            },
          ].map((field) => (
            <div key={field.id} className="space-y-1.5">
              <Label htmlFor={field.id} className="text-xs font-semibold">
                {field.label}
              </Label>
              <PasswordInput
                id={field.id}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                required
                className="h-10 text-xs rounded-xl"
              />
            </div>
          ))}

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              disabled={updatePassword.isPending}
              className="rounded-xl text-xs font-semibold px-5 h-10 cursor-pointer"
            >
              {updatePassword.isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                  Updating Password...
                </>
              ) : (
                'Update Password'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
