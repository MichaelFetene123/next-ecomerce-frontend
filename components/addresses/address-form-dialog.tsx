"use client";

import React, { useState } from 'react';
import { Address } from '@/types/address';
import { useCreateAddress, useUpdateAddress } from '@/hooks/use-addresses';
import { getApiErrorMessage } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface AddressFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address?: Address | null;
  description?: string;
  onSuccess?: (savedAddress: Address) => void;
}

function AddressFormContent({
  address,
  description,
  onOpenChange,
  onSuccess,
}: {
  address?: Address | null;
  description?: string;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (savedAddress: Address) => void;
}) {
  const isEditing = Boolean(address);
  const { mutateAsync: createAddress, isPending: isCreating } = useCreateAddress();
  const { mutateAsync: updateAddress, isPending: isUpdating } = useUpdateAddress();
  const isPending = isCreating || isUpdating;

  const [formState, setFormState] = useState({
    full_name: address?.full_name || '',
    phone: address?.phone || '',
    phone2: address?.phone2 || '',
    line1: address?.line1 || '',
    line2: address?.line2 || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.full_name.trim() || !formState.phone.trim() || !formState.line1.trim()) {
      toast.error('Please fill in your full name, phone number 1, and address line 1.');
      return;
    }

    const payload = {
      full_name: formState.full_name.trim(),
      phone: formState.phone.trim(),
      phone2: formState.phone2.trim() || null,
      line1: formState.line1.trim(),
      line2: formState.line2.trim() || null,
      city: 'Arba Minch',
    };

    try {
      const saved = isEditing && address
        ? await updateAddress({ id: address.id, payload })
        : await createAddress(payload);

      toast.success(isEditing ? 'Address updated successfully' : 'Address saved successfully');
      onOpenChange(false);
      onSuccess?.(saved);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to save address'));
    }
  };

  return (
    <DialogContent className="sm:max-w-md">
      <form onSubmit={handleSubmit}>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Update Delivery Address' : 'Add Delivery Address'}</DialogTitle>
          <DialogDescription>
            {description ||
              (isEditing
                ? 'Update your delivery address details below.'
                : 'Enter your delivery address details below.')}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3.5 py-4">
          <div className="space-y-1.5">
            <Label htmlFor="addr_full_name">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="addr_full_name"
              value={formState.full_name}
              onChange={(e) => setFormState({ ...formState, full_name: e.target.value })}
              placeholder="e.g. Abebe Bikila"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr_phone">
              Phone Number 1 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="addr_phone"
              value={formState.phone}
              onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
              placeholder="e.g. +251911223344"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr_phone2">Phone Number 2 (Optional)</Label>
            <Input
              id="addr_phone2"
              value={formState.phone2}
              onChange={(e) => setFormState({ ...formState, phone2: e.target.value })}
              placeholder="e.g. +251922334455"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr_line1">
              Address Line 1 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="addr_line1"
              value={formState.line1}
              onChange={(e) => setFormState({ ...formState, line1: e.target.value })}
              placeholder="e.g. Secha, Kebele 01, Near Stadium"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr_line2">Address Line 2 (Optional)</Label>
            <Input
              id="addr_line2"
              value={formState.line2}
              onChange={(e) => setFormState({ ...formState, line2: e.target.value })}
              placeholder="e.g. House No. 204 / Apt 4B"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr_city">City</Label>
            <Input
              id="addr_city"
              value="Ethiopia / Arba Minch"
              disabled
              readOnly
              className="bg-muted text-foreground/80 font-medium cursor-not-allowed select-none"
            />
            <p className="text-[11px] text-muted-foreground">
              Delivery is currently only available in Arba Minch, Ethiopia.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : isEditing ? 'Update Address' : 'Save Address'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export function AddressFormDialog({
  open,
  onOpenChange,
  address,
  description,
  onSuccess,
}: AddressFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <AddressFormContent
          key={`${address?.id ?? 'new'}-${open}`}
          address={address}
          description={description}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      )}
    </Dialog>
  );
}
