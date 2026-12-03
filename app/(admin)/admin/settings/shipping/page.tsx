"use client";

import React, { useMemo, useState } from 'react';
import {
  useAdminShippingInfoList,
  useCreateShippingInfo,
  useDeleteShippingInfo,
  useUpdateShippingInfo,
} from '@/hooks/admin/use-admin-shipping-info';
import { AdminShippingSkeleton } from '@/components/skeletons/admin/admin-shipping-skeleton';
import { ShippingInfoItem } from '@/types/shipping';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Edit3, Loader2, Plus, Search, Trash2, Truck } from 'lucide-react';

export default function AdminShippingSettingsPage() {
  const { data: items = [], isLoading } = useAdminShippingInfoList();
  const createMutation = useCreateShippingInfo();
  const updateMutation = useUpdateShippingInfo();
  const deleteMutation = useDeleteShippingInfo();

  const [searchQuery, setSearchQuery] = useState('');

  // Create / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ShippingInfoItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);

  // Delete confirmation modal state
  const [deletingItem, setDeletingItem] = useState<ShippingInfoItem | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle('');
    setDescription('');
    const nextOrder = items.length > 0 ? Math.max(...items.map((i) => i.sort_order)) + 1 : 1;
    setSortOrder(String(nextOrder));
    setIsActive(true);
    setFormOpen(true);
  };

  const openEditModal = (item: ShippingInfoItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description);
    setSortOrder(String(item.sort_order));
    setIsActive(item.is_active);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    if (!cleanTitle || !cleanDescription) return;

    const parsedOrder = Number.parseInt(sortOrder, 10);
    const payload = {
      title: cleanTitle,
      description: cleanDescription,
      sort_order: Number.isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder),
      is_active: isActive,
    };

    if (editingItem) {
      await updateMutation.mutateAsync({ id: editingItem.id, ...payload });
    } else {
      await createMutation.mutateAsync(payload);
    }

    setFormOpen(false);
  };

  const handleToggleActive = async (item: ShippingInfoItem, checked: boolean) => {
    await updateMutation.mutateAsync({
      id: item.id,
      title: item.title,
      description: item.description,
      sort_order: item.sort_order,
      is_active: checked,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    await deleteMutation.mutateAsync(deletingItem.id);
    setDeletingItem(null);
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 dark:bg-secondary/15 text-primary dark:text-secondary flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              Shipping Information
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage delivery timelines, packaging notes, and shipping policies shown on the storefront.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateModal}
          className="cursor-pointer gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Shipping Info
        </Button>
      </div>

      {/* Search & Summary Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search shipping information..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="text-xs font-medium">
            {items.length} {items.length === 1 ? 'entry' : 'entries'}
          </Badge>
          <Badge variant="secondary" className="text-xs font-medium">
            {items.filter((i) => i.is_active).length} active on storefront
          </Badge>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <AdminShippingSkeleton cards={3} />
      ) : filteredItems.length === 0 ? (
        <Card className="p-10 text-center border-dashed border-border">
          <Truck className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
          <h3 className="text-sm font-semibold text-foreground">
            {searchQuery.trim()
              ? 'No matching shipping information found'
              : 'No shipping information configured'}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            {searchQuery.trim()
              ? 'Try clearing your search filter to view all shipping entries.'
              : 'Create your first shipping information entry so customers can view delivery details on product pages.'}
          </p>
          {!searchQuery.trim() && (
            <Button
              type="button"
              onClick={openCreateModal}
              className="mt-4 cursor-pointer gap-2"
              size="sm"
            >
              <Plus className="w-4 h-4" />
              Add Shipping Info
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              className="p-5 border-border/80 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Truck className="w-4 h-4 text-primary dark:text-secondary shrink-0" />
                      <h3 className="text-sm font-bold text-foreground truncate">
                        {item.title}
                      </h3>
                      <Badge
                        variant={item.is_active ? 'secondary' : 'outline'}
                        className="text-[10px] px-2 py-0 h-5"
                      >
                        {item.is_active ? 'Active' : 'Hidden'}
                      </Badge>
                    </div>
                    <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                      Display order #{item.sort_order}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openEditModal(item)}
                      title="Edit shipping information"
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setDeletingItem(item)}
                      title="Delete shipping information"
                      className="cursor-pointer text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border/60">
                <span className="text-xs text-muted-foreground">
                  Show on storefront
                </span>
                <Switch
                  checked={item.is_active}
                  disabled={updateMutation.isPending}
                  onCheckedChange={(checked) => handleToggleActive(item, checked)}
                  aria-label={`Toggle visibility for ${item.title}`}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Shipping Info Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Shipping Information' : 'Add Shipping Information'}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? 'Update this shipping policy. Changes will immediately reflect on the storefront.'
                : 'Create a new shipping information entry to display on storefront product pages.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shipping-title">Title</Label>
              <Input
                id="shipping-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Local Delivery (Arba Minch)"
                maxLength={120}
                required
                disabled={isSaving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shipping-description">Description</Label>
              <textarea
                id="shipping-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter delivery timelines, coverage area, or handling notes..."
                rows={4}
                maxLength={2000}
                required
                disabled={isSaving}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <Label htmlFor="shipping-order">Display Order</Label>
                <Input
                  id="shipping-order"
                  type="number"
                  min={0}
                  max={9999}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 sm:mt-6">
                <Label htmlFor="shipping-active" className="cursor-pointer text-xs font-medium">
                  Visible on storefront
                </Label>
                <Switch
                  id="shipping-active"
                  checked={isActive}
                  onCheckedChange={setIsActive}
                  disabled={isSaving}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={isSaving}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!title.trim() || !description.trim() || isSaving}
                className="cursor-pointer gap-2"
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingItem ? 'Save Changes' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deletingItem)} onOpenChange={(open) => !open && setDeletingItem(null)}>
        <DialogContent className="sm:max-w-md bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle>Delete Shipping Information</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold text-foreground">{deletingItem?.title}</span>?
              This action cannot be undone and will remove it from the storefront.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingItem(null)}
              disabled={deleteMutation.isPending}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              className="cursor-pointer gap-2"
            >
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
