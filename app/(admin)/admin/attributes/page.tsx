"use client";

import React, { useMemo, useState } from 'react';
import {
  ManagedAttribute,
  ManagedAttributeValue,
  useAdminAttributesList,
  useCreateAttribute,
  useCreateAttributeValue,
  useDeleteAttribute,
  useDeleteAttributeValue,
  useUpdateAttribute,
  useUpdateAttributeValue,
} from '@/hooks/admin/use-admin-attributes';
import { AdminAttributesSkeleton } from '@/components/skeletons/admin/admin-attributes-skeleton';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { Edit3, Loader2, Plus, Search, Tag, Tags, Trash2, X } from 'lucide-react';

function AttributeCard({
  attribute,
  onEditAttribute,
  onDeleteAttribute,
  onEditValue,
}: {
  attribute: ManagedAttribute;
  onEditAttribute: (attr: ManagedAttribute) => void;
  onDeleteAttribute: (attr: ManagedAttribute) => void;
  onEditValue: (attr: ManagedAttribute, value: ManagedAttributeValue) => void;
}) {
  const [newValue, setNewValue] = useState('');
  const createValueMutation = useCreateAttributeValue();
  const deleteValueMutation = useDeleteAttributeValue();

  const values = attribute.values ?? [];

  const handleAddValue = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newValue.trim();
    if (!trimmed) return;

    await createValueMutation.mutateAsync({
      attributeId: attribute.id,
      value: trimmed,
    });
    setNewValue('');
  };

  return (
    <Card className="p-5 border-border/80 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-primary dark:text-secondary shrink-0" />
              <h3 className="text-sm font-bold text-foreground truncate">{attribute.name}</h3>
            </div>
            <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
              /{attribute.slug} · {values.length} {values.length === 1 ? 'option' : 'options'}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onEditAttribute(attribute)}
              title="Rename attribute"
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onDeleteAttribute(attribute)}
              title="Delete attribute"
              className="cursor-pointer text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Option Values */}
        <div className="flex flex-wrap gap-1.5 min-h-8">
          {values.length === 0 ? (
            <span className="text-[11px] text-muted-foreground italic">
              No option values yet. Add one below.
            </span>
          ) : (
            values.map((val) => (
              <span
                key={val.id}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground"
              >
                <button
                  type="button"
                  onClick={() => onEditValue(attribute, val)}
                  className="hover:text-primary dark:hover:text-secondary cursor-pointer transition-colors"
                  title="Click to rename option value"
                >
                  {val.value}
                </button>
                <button
                  type="button"
                  disabled={deleteValueMutation.isPending}
                  onClick={() =>
                    deleteValueMutation.mutate({ attributeId: attribute.id, valueId: val.id })
                  }
                  className="ml-0.5 text-muted-foreground hover:text-destructive cursor-pointer transition-colors"
                  title={`Remove ${val.value}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      {/* Inline Add Value Form */}
      <form onSubmit={handleAddValue} className="flex items-center gap-2 pt-2 border-t border-border/60">
        <Input
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          placeholder={`Add ${attribute.name} option...`}
          className="h-8 text-xs"
          disabled={createValueMutation.isPending}
        />
        <Button
          type="submit"
          size="sm"
          variant="secondary"
          disabled={!newValue.trim() || createValueMutation.isPending}
          className="h-8 px-3 text-xs font-semibold shrink-0 cursor-pointer gap-1"
        >
          {createValueMutation.isPending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          <span>Add</span>
        </Button>
      </form>
    </Card>
  );
}

export default function AdminAttributesPage() {
  const { data: attributes = [], isLoading, isError, refetch } = useAdminAttributesList();
  const createAttributeMutation = useCreateAttribute();
  const updateAttributeMutation = useUpdateAttribute();
  const deleteAttributeMutation = useDeleteAttribute();
  const updateValueMutation = useUpdateAttributeValue();

  const [search, setSearch] = useState('');

  // Delete Attribute Confirmation Dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteAttributeTarget, setDeleteAttributeTarget] = useState<ManagedAttribute | null>(null);

  // Create / Edit Attribute Dialog
  const [attrDialogOpen, setAttrDialogOpen] = useState(false);
  const [editingAttr, setEditingAttr] = useState<ManagedAttribute | null>(null);
  const [attrName, setAttrName] = useState('');
  const [initialValuesText, setInitialValuesText] = useState('');

  // Edit Option Value Dialog
  const [valueDialogOpen, setValueDialogOpen] = useState(false);
  const [editingValueTarget, setEditingValueTarget] = useState<{
    attribute: ManagedAttribute;
    value: ManagedAttributeValue;
  } | null>(null);
  const [valueInput, setValueInput] = useState('');

  const filteredAttributes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return attributes;
    return attributes.filter(
      (attr) =>
        attr.name.toLowerCase().includes(q) ||
        attr.slug.toLowerCase().includes(q) ||
        (attr.values ?? []).some((v) => v.value.toLowerCase().includes(q))
    );
  }, [attributes, search]);

  const totalOptions = useMemo(
    () => attributes.reduce((sum, attr) => sum + (attr.values?.length ?? 0), 0),
    [attributes]
  );

  const openCreateAttribute = () => {
    setEditingAttr(null);
    setAttrName('');
    setInitialValuesText('');
    setAttrDialogOpen(true);
  };

  const openEditAttribute = (attr: ManagedAttribute) => {
    setEditingAttr(attr);
    setAttrName(attr.name);
    setInitialValuesText('');
    setAttrDialogOpen(true);
  };

  const handleSaveAttribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attrName.trim()) return;

    if (editingAttr) {
      await updateAttributeMutation.mutateAsync({
        id: editingAttr.id,
        name: attrName.trim(),
      });
    } else {
      const values = initialValuesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await createAttributeMutation.mutateAsync({
        name: attrName.trim(),
        values,
      });
    }
    setAttrDialogOpen(false);
  };

  const handleDeleteAttribute = (attr: ManagedAttribute) => {
    setDeleteAttributeTarget(attr);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteAttributeTarget) return;
    try {
      await deleteAttributeMutation.mutateAsync(deleteAttributeTarget.id);
      setDeleteDialogOpen(false);
    } catch {
      // Error toast handled by mutation onError
    }
  };

  const openEditValue = (attribute: ManagedAttribute, value: ManagedAttributeValue) => {
    setEditingValueTarget({ attribute, value });
    setValueInput(value.value);
    setValueDialogOpen(true);
  };

  const handleSaveValue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingValueTarget || !valueInput.trim()) return;

    await updateValueMutation.mutateAsync({
      attributeId: editingValueTarget.attribute.id,
      valueId: editingValueTarget.value.id,
      value: valueInput.trim(),
    });
    setValueDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Tags className="w-5 h-5 text-primary dark:text-secondary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Variants &amp; Attributes
            </h1>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Create and manage reusable cosmetics &amp; fashion attributes and purchase variation options.
          </p>
        </div>

        <Button
          size="sm"
          onClick={openCreateAttribute}
          className="text-xs font-semibold rounded-xl gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 h-9 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Attribute</span>
        </Button>
      </div>

      {/* Summary Cards & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 border-border/80 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Total Attributes
            </p>
            <p className="text-2xl font-bold text-foreground mt-1">{attributes.length}</p>
          </div>
          <Badge variant="secondary" className="text-xs font-semibold">
            Active
          </Badge>
        </Card>

        <Card className="p-4 border-border/80 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Total Option Values
            </p>
            <p className="text-2xl font-bold text-foreground mt-1">{totalOptions}</p>
          </div>
          <Badge variant="outline" className="text-xs font-semibold">
            Reusable
          </Badge>
        </Card>

        <Card className="p-4 border-border/80 flex items-center">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search attributes or options..."
              className="pl-8 h-9 text-xs"
            />
          </div>
        </Card>
      </div>

      {/* Content */}
      {isLoading ? (
        <AdminAttributesSkeleton cards={6} />
      ) : isError ? (
        <Card className="p-8 text-center space-y-3 border-destructive/20">
          <h3 className="font-bold text-sm text-destructive">Failed to load attributes</h3>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </Card>
      ) : filteredAttributes.length === 0 ? (
        <Card className="p-10 text-center space-y-3 border-dashed">
          <Tags className="w-8 h-8 text-muted-foreground/50 mx-auto" />
          <h3 className="font-bold text-sm text-foreground">No matching attributes found</h3>
          <p className="text-xs text-muted-foreground">
            Create a new attribute or clear your search filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAttributes.map((attribute) => (
            <AttributeCard
              key={attribute.id}
              attribute={attribute}
              onEditAttribute={openEditAttribute}
              onDeleteAttribute={handleDeleteAttribute}
              onEditValue={openEditValue}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Attribute Dialog */}
      <Dialog open={attrDialogOpen} onOpenChange={setAttrDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingAttr ? 'Edit Attribute' : 'Add Attribute'}</DialogTitle>
            <DialogDescription className="text-xs">
              {editingAttr
                ? 'Rename this attribute across the catalog.'
                : 'Define a new attribute and optional comma-separated option values.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveAttribute} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label htmlFor="attr_name">
                Attribute Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="attr_name"
                required
                value={attrName}
                onChange={(e) => setAttrName(e.target.value)}
                placeholder="e.g. Bottle Volume"
                className="h-9 text-xs"
              />
            </div>

            {!editingAttr && (
              <div className="space-y-1.5">
                <Label htmlFor="attr_values">Initial Option Values (comma-separated)</Label>
                <Input
                  id="attr_values"
                  value={initialValuesText}
                  onChange={(e) => setInitialValuesText(e.target.value)}
                  placeholder="e.g. 30ml, 50ml, 100ml"
                  className="h-9 text-xs"
                />
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAttrDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={
                  !attrName.trim() ||
                  createAttributeMutation.isPending ||
                  updateAttributeMutation.isPending
                }
              >
                {editingAttr ? 'Save Changes' : 'Create Attribute'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Option Value Dialog */}
      <Dialog open={valueDialogOpen} onOpenChange={setValueDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Option Value</DialogTitle>
            <DialogDescription className="text-xs">
              {editingValueTarget
                ? `Update option value for ${editingValueTarget.attribute.name}.`
                : 'Update option value.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveValue} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label htmlFor="option_value_input">
                Option Value <span className="text-destructive">*</span>
              </Label>
              <Input
                id="option_value_input"
                required
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setValueDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!valueInput.trim() || updateValueMutation.isPending}
              >
                Save Value
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Attribute Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Attribute</DialogTitle>
            <DialogDescription className="text-xs">
              {deleteAttributeTarget
                ? `Are you sure you want to delete "${deleteAttributeTarget.name}" and its ${deleteAttributeTarget.values?.length ?? 0} option(s)?`
                : 'Are you sure you want to delete this attribute?'}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={deleteAttributeMutation.isPending}
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleteAttributeMutation.isPending}
              onClick={handleConfirmDelete}
              className="gap-1.5 cursor-pointer"
            >
              {deleteAttributeMutation.isPending && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              )}
              <span>Delete</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
