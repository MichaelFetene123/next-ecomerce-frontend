"use client";

import React, { useState } from 'react';
import { useUser, useLogout } from '@/hooks/use-auth';
import { useAddresses, useDeleteAddress } from '@/hooks/use-addresses';
import { Address } from '@/types/address';
import { AddressFormDialog } from '@/components/addresses/address-form-dialog';
import { ChangePasswordCard } from '@/components/account/change-password-card';
import { AddressListSkeleton } from '@/components/skeletons/address-list-skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getApiErrorMessage } from '@/lib/utils';
import { MapPin, Plus, Pencil, Trash2, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export default function AccountSettingsPage() {
  const { data: user } = useUser();
  const logout = useLogout();
  const { data: addresses = [], isLoading, isError, refetch } = useAddresses();
  const { mutateAsync: deleteAddress, isPending: isDeleting } = useDeleteAddress();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  if (!user) {
    return null;
  }

  const openAddDialog = () => {
    setEditingAddress(null);
    setDialogOpen(true);
  };

  const openEditDialog = (address: Address) => {
    setEditingAddress(address);
    setDialogOpen(true);
  };

  const handleDelete = async (address: Address) => {
    try {
      await deleteAddress(address.id);
      toast.success('Address removed.');
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Unable to delete address.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Account Settings</h1>
        <p className="text-base text-muted-foreground mt-1">
          Manage your delivery addresses and active account session.
        </p>
      </div>

      <div className="space-y-6">
        {/* Delivery Addresses Management Card */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Delivery Addresses</CardTitle>
              </div>
              <CardDescription className="text-base mt-1">
                Add or update your shipping details for faster checkout in Arba Minch.
              </CardDescription>
            </div>

            <Button
              size="sm"
              onClick={openAddDialog}
              className="gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Address</span>
            </Button>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <AddressListSkeleton count={2} />
            ) : isError ? (
              <div className="p-6 rounded-lg border border-destructive/30 bg-destructive/5 flex items-center justify-between gap-4">
                <p className="text-sm text-destructive font-medium">
                  Could not load your saved addresses.
                </p>
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                  Retry
                </Button>
              </div>
            ) : addresses.length === 0 ? (
              <div className="p-8 text-center rounded-lg border border-dashed border-border space-y-3">
                <MapPin className="w-8 h-8 text-muted-foreground/50 mx-auto" />
                <div className="space-y-1">
                  <p className="text-base font-semibold text-foreground">No saved addresses yet</p>
                  <p className="text-sm text-muted-foreground">
                    Add your Arba Minch delivery address so it is ready at checkout.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={openAddDialog} className="gap-1.5">
                  <Plus className="w-4 h-4" /> Add Your First Address
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((address) => (
                  <div
                    key={address.id}
                    className="p-4 rounded-xl bg-muted/40 border border-border/60 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-foreground truncate">
                          {address.full_name}
                        </p>
                        {address.is_default && (
                          <Badge variant="secondary" className="text-xs shrink-0">
                            Default
                          </Badge>
                        )}
                      </div>
                      {address.phone && (
                        <p className="text-sm text-muted-foreground truncate">
                          Phone 1: {address.phone}
                        </p>
                      )}
                      {address.phone2 && (
                        <p className="text-sm text-muted-foreground truncate">
                          Phone 2: {address.phone2}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground truncate">{address.line1}</p>
                      {address.line2 && (
                        <p className="text-sm text-muted-foreground truncate">{address.line2}</p>
                      )}
                      <p className="text-sm text-muted-foreground truncate">Ethiopia / Arba Minch</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(address)}
                        className="h-8 text-xs gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isDeleting}
                        onClick={() => handleDelete(address)}
                        className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Password Update Card */}
        <ChangePasswordCard
          endpoint="/api/account/password"
          description="Update your account sign-in password. Use at least 8 characters."
        />

        {/* Session Management & Sign Out */}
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

      <AddressFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        address={editingAddress}
      />
    </div>
  );
}
