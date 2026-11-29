"use client";

import React, { useState } from 'react';
import {
  AdminCategory,
  useAdminCategories,
  useCreateAdminCategory,
  useDeleteAdminCategory,
  useUpdateAdminCategory,
} from '@/hooks/admin/use-admin-management';
import { AdminTableSkeleton } from '@/components/skeletons/admin/admin-table-skeleton';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getApiErrorMessage, slugify } from '@/lib/utils';
import { FolderTree, Plus, RefreshCw, MoreVertical, Layers, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCategory: AdminCategory | null;
  defaultParentId: number | null;
  allCategories: AdminCategory[];
}

function CategoryFormDialog({
  open,
  onOpenChange,
  editingCategory,
  defaultParentId,
  allCategories,
}: CategoryDialogProps) {
  const createMutation = useCreateAdminCategory();
  const updateMutation = useUpdateAdminCategory();

  const [name, setName] = useState(editingCategory?.name ?? '');
  const [slug, setSlug] = useState(editingCategory?.slug ?? '');
  const [parentId, setParentId] = useState<string>(
    editingCategory?.parent_id
      ? String(editingCategory.parent_id)
      : defaultParentId
      ? String(defaultParentId)
      : ''
  );
  const [description, setDescription] = useState(editingCategory?.description ?? '');
  const [sortOrder, setSortOrder] = useState(String(editingCategory?.sort_order ?? 0));
  const [isActive, setIsActive] = useState(editingCategory?.is_active ?? true);

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Category name is required.');
      return;
    }

    const payload = {
      name: name.trim(),
      slug: (slug.trim() || slugify(name)).trim(),
      parent_id: parentId ? Number(parentId) : null,
      description: description.trim() || null,
      sort_order: Math.max(0, Number(sortOrder) || 0),
      is_active: isActive,
    };

    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({ id: editingCategory.id, payload });
        toast.success('Category updated successfully.');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Category created successfully.');
      }
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to save category.'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editingCategory ? 'Edit Category' : 'Add Category'}</DialogTitle>
          <DialogDescription className="text-xs">
            Configure category title, URL slug, parent hierarchy, and visibility.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <Label htmlFor="cat_name">Category Name *</Label>
            <Input
              id="cat_name"
              required
              value={name}
              onChange={(e) => {
                const next = e.target.value;
                setName(next);
                if (!editingCategory) {
                  setSlug(slugify(next));
                }
              }}
              placeholder="e.g. Botanical Skincare"
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat_slug">URL Slug</Label>
            <Input
              id="cat_slug"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="botanical-skincare"
              className="h-9 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="cat_parent">Parent Category</Label>
              <select
                id="cat_parent"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full h-9 px-3 py-1 text-xs rounded-lg border border-input bg-background text-foreground"
              >
                <option value="">Root Category</option>
                {allCategories
                  .filter((c) => c.id !== editingCategory?.id)
                  .map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat_sort">Sort Order</Label>
              <Input
                id="cat_sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat_description">Description</Label>
            <textarea
              id="cat_description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description displayed in catalog banners..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-input bg-background text-foreground"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-input"
            />
            <span className="font-medium text-foreground">Active on storefront</span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="text-xs font-semibold rounded-xl"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading, isError, refetch, isFetching } = useAdminCategories();
  const deleteMutation = useDeleteAdminCategory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<number | null>(null);

  const openCreateRoot = () => {
    setEditingCategory(null);
    setDefaultParentId(null);
    setDialogOpen(true);
  };

  const openAddSubcategory = (parent: AdminCategory) => {
    setEditingCategory(null);
    setDefaultParentId(parent.id);
    setDialogOpen(true);
  };

  const openEdit = (category: AdminCategory) => {
    setEditingCategory(category);
    setDefaultParentId(category.parent_id);
    setDialogOpen(true);
  };

  const handleDelete = async (category: AdminCategory) => {
    try {
      await deleteMutation.mutateAsync(category.id);
      toast.success(`Deleted "${category.name}".`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Cannot delete this category.'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Categories</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Organize catalog hierarchy, parent-child relationships, and navigation slugs.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="text-xs font-medium rounded-xl gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>

          <Button
            size="sm"
            onClick={openCreateRoot}
            className="text-xs font-semibold rounded-xl gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </Button>
        </div>
      </div>

      {/* Categories Content */}
      {isLoading ? (
        <AdminTableSkeleton rows={5} />
      ) : isError ? (
        <Card className="p-8 text-center border-destructive/30 bg-destructive/5 rounded-xl space-y-3">
          <h3 className="font-bold text-sm text-destructive">Failed to load categories</h3>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs rounded-xl">
            Retry
          </Button>
        </Card>
      ) : categories.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-border rounded-xl space-y-3">
          <div className="w-12 h-12 rounded-xl bg-muted text-muted-foreground flex items-center justify-center mx-auto">
            <FolderTree className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-foreground">No categories defined</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Create your first product category to organize your store catalog.
          </p>
        </Card>
      ) : (
        <Card className="border-border bg-card shadow-none rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                <tr>
                  <th className="p-4 pl-6">Category Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Hierarchy</th>
                  <th className="p-4">Products</th>
                  <th className="p-4">Subcategories</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary dark:bg-blue-500/15 dark:text-blue-400 flex items-center justify-center font-bold">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-semibold text-foreground block">{category.name}</span>
                          {category.description && (
                            <span className="text-[11px] text-muted-foreground line-clamp-1">
                              {category.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-mono text-[11px] text-muted-foreground">
                      /{category.slug}
                    </td>

                    <td className="p-4 text-muted-foreground">
                      {category.parent?.name ? `Child of ${category.parent.name}` : 'Root Category'}
                    </td>

                    <td className="p-4 font-semibold text-foreground">
                      {category.products_count ?? 0}
                    </td>

                    <td className="p-4 font-semibold text-foreground">
                      {category.children_count ?? 0}
                    </td>

                    <td className="p-4">
                      <Badge
                        variant={category.is_active ? 'secondary' : 'outline'}
                        className="text-[10px] font-bold py-0 h-5"
                      >
                        {category.is_active ? 'Active' : 'Hidden'}
                      </Badge>
                    </td>

                    <td className="p-4 pr-6 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" size="icon-sm" className="rounded-lg">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end" className="text-xs">
                          <DropdownMenuItem
                            onClick={() => openEdit(category)}
                            className="cursor-pointer"
                          >
                            Edit Category
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => openAddSubcategory(category)}
                            className="cursor-pointer"
                          >
                            Add Subcategory
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(category)}
                            className="cursor-pointer text-destructive focus:text-destructive"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <CategoryFormDialog
        key={`${editingCategory?.id ?? 'new'}-${defaultParentId ?? 'root'}-${dialogOpen}`}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingCategory={editingCategory}
        defaultParentId={defaultParentId}
        allCategories={categories}
      />
    </div>
  );
}
