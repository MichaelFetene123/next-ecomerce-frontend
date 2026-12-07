"use client";

import React, { useId, useState } from 'react';
import { useUpdateProfile, useUser } from '@/hooks/use-auth';
import { validateInternationalPhone } from '@/lib/phone';
import { formatDate, getApiErrorMessage } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Phone, Calendar, ShieldCheck, Pencil, Loader2, X, Check } from 'lucide-react';
import { ProfileCardSkeleton } from '@/components/skeletons/profile-card-skeleton';
import { toast } from 'sonner';

interface ProfileFormErrors {
  name?: string;
  email?: string;
  phone?: string;
  general?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ProfileCard() {
  const baseId = useId();
  const { data: user, isLoading } = useUser();
  const updateProfile = useUpdateProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<ProfileFormErrors>({});

  if (isLoading) {
    return <ProfileCardSkeleton />;
  }

  if (!user) {
    return null;
  }

  const startEditing = () => {
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone ?? '');
    setErrors({});
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const nextErrors: ProfileFormErrors = {};

    if (trimmedName.length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    } else if (trimmedName.length > 255) {
      nextErrors.name = 'Full name must not exceed 255 characters.';
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    let normalizedPhone: string | null = null;
    if (trimmedPhone !== '') {
      const phoneCheck = validateInternationalPhone(trimmedPhone);
      if (!phoneCheck.valid) {
        nextErrors.phone = phoneCheck.error || 'Please enter a valid phone number.';
      } else {
        normalizedPhone = phoneCheck.normalized;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    try {
      const response = await updateProfile.mutateAsync({
        name: trimmedName,
        email: trimmedEmail,
        phone: normalizedPhone,
      });

      setIsEditing(false);
      toast.success(response.message || 'Profile updated successfully.');
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, 'Failed to update profile.');
      setErrors({ general: msg });
      toast.error(msg);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg sm:text-xl">Profile Information</CardTitle>
            <CardDescription className="text-sm sm:text-base mt-0.5">
              Your registered account credentials and contact details
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="capitalize text-sm sm:text-base">
              {user.role}
            </Badge>
            {!isEditing && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={startEditing}
                className="gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Profile
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4">
        {isEditing ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {errors.general && (
              <div className="p-3 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-xs sm:text-sm font-medium">
                {errors.general}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor={`${baseId}_name`} className="text-xs sm:text-sm font-semibold">
                  Full Name
                </Label>
                <Input
                  id={`${baseId}_name`}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <p className="text-xs text-destructive font-medium">{errors.name}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${baseId}_email`} className="text-xs sm:text-sm font-semibold">
                  Email Address
                </Label>
                <Input
                  id={`${baseId}_email`}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <p className="text-xs text-destructive font-medium">{errors.email}</p>}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor={`${baseId}_phone`} className="text-xs sm:text-sm font-semibold">
                  Phone Number <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Input
                  id={`${baseId}_phone`}
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0911121314 or +251 911 121 314"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && <p className="text-xs text-destructive font-medium">{errors.phone}</p>}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={cancelEditing}
                disabled={updateProfile.isPending}
                className="gap-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateProfile.isPending}
                className="gap-1.5 cursor-pointer"
              >
                {updateProfile.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="flex items-start gap-3 p-3 sm:p-3.5 rounded-lg bg-muted/40 border border-border/40 min-w-0">
                <User className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-medium text-muted-foreground">Full Name</p>
                  <p className="text-base sm:text-lg font-semibold truncate">{user.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 sm:p-3.5 rounded-lg bg-muted/40 border border-border/40 min-w-0">
                <Mail className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-medium text-muted-foreground">Email Address</p>
                  <p className="text-base sm:text-lg font-semibold truncate">{user.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 sm:p-3.5 rounded-lg bg-muted/40 border border-border/40 min-w-0">
                <Phone className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-medium text-muted-foreground">Phone Number</p>
                  <p className="text-base sm:text-lg font-semibold truncate">{user.phone || 'Not provided'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 sm:p-3.5 rounded-lg bg-muted/40 border border-border/40 min-w-0">
                <Calendar className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-medium text-muted-foreground">Member Since</p>
                  <p className="text-base sm:text-lg font-semibold truncate">
                    {user.created_at ? formatDate(user.created_at) : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 text-sm sm:text-base text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
              <span>
                Account status: <span className="font-semibold text-foreground">Active & Secure</span>
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
