"use client";

import React, { useMemo, useState } from 'react';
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
import { Switch } from '@/components/ui/switch';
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
import {
  getAdminCategoryExpandedState,
  setAdminCategoryExpandedState,
} from '@/lib/categories';
import { getApiErrorMessage } from '@/lib/utils';
import {
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  FolderTree,
  Layers,
  Loader2,
  MoreVertical,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCategory: AdminCategory | null;
  lockedParent: AdminCategory | null;
  rootCategories: AdminCategory[];
}

function CategoryFormDialog({
  open,
  onOpenChange,
  editingCategory,
  lockedParent,
  rootCategories,
}: CategoryDialogProps) {
  const createMutation = useCreateAdminCategory();
  const updateMutation = useUpdateAdminCategory();

  const isAddingSubcategory = !editingCategory && Boolean(lockedParent);
  const isEditingSubcategory = Boolean(editingCategory && editingCategory.parent_id !== null);
  const isRootMode = !isAddingSubcategory && !isEditingSubcategory;

  const [name, setName] = useState(editingCategory?.name ?? '');
  const [parentId, setParentId] = useState<string>(
    editingCategory?.parent_id
      ? String(editingCategory.parent_id)
      : lockedParent
        ? String(lockedParent.id)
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

    const resolvedParentId = isRootMode
      ? null
      : isAddingSubcategory
        ? lockedParent!.id
        : parentId
          ? Number(parentId)
          : null;

    const payload = {
      name: name.trim(),
      parent_id: resolvedParentId,
      description: description.trim() || null,
      sort_order: Math.max(0, Number(sortOrder) || 0),
      is_active: isActive,
    };

    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({ id: editingCategory.id, payload });
        toast.success(
          isEditingSubcategory
            ? 'Subcategory updated successfully.'
            : 'Category updated successfully.'
        );
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(
          isAddingSubcategory
            ? `Subcategory "${name.trim()}" added under ${lockedParent?.name}.`
            : 'Root category created successfully.'
        );
      }
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to save category.'));
    }
  };

  const dialogTitle = editingCategory
    ? isEditingSubcategory
      ? 'Edit Subcategory'
      : 'Edit Root Category'
    : isAddingSubcategory
      ? 'Add Subcategory'
      : 'Add Root Category';

  const dialogDescription = isAddingSubcategory
    ? `Create a subcategory under "${lockedParent?.name}". URL slugs are generated automatically.`
    : isEditingSubcategory
      ? 'Update subcategory details or reassign it to another root category.'
      : 'Create or update a root-level category. Add subcategories from the category row actions.';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription className="text-xs">{dialogDescription}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {isAddingSubcategory && lockedParent && (
            <div className="px-3 py-2 rounded-lg border border-border bg-muted/40 flex items-center justify-between">
              <span className="text-muted-foreground">Parent Root Category</span>
              <span className="font-semibold text-foreground">{lockedParent.name}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cat_name">
              {isAddingSubcategory || isEditingSubcategory ? 'Subcategory Name' : 'Category Name'}{' '}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="cat_name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                isAddingSubcategory || isEditingSubcategory
                  ? 'e.g. Serums & Treatments'
                  : 'e.g. Skincare & Cosmetics'
              }
              className="h-9 text-xs"
            />
          </div>

          <div className={isEditingSubcategory ? 'grid grid-cols-2 gap-3' : 'space-y-1.5'}>
            {isEditingSubcategory && (
              <div className="space-y-1.5">
                <Label htmlFor="cat_parent">Parent Root Category</Label>
                <select
                  id="cat_parent"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  className="w-full h-9 px-3 py-1 text-xs rounded-lg border border-input bg-background text-foreground"
                >
                  {rootCategories
                    .filter((c) => c.id !== editingCategory?.id)
                    .map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>
            )}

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

          <div className="flex items-center gap-2.5">
            <Switch
              id="cat_active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
            <Label htmlFor="cat_active" className="text-xs font-medium text-foreground cursor-pointer">
              Active on storefront
            </Label>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs rounded-xl cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="text-xs font-semibold rounded-xl cursor-pointer"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              {editingCategory
                ? 'Save Changes'
                : isAddingSubcategory
                  ? 'Add Subcategory'
                  : 'Create Category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading, isError, refetch } = useAdminCategories();
  const updateMutation = useUpdateAdminCategory();
  const deleteMutation = useDeleteAdminCategory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [lockedParent, setLockedParent] = useState<AdminCategory | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<AdminCategory | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [expandedParents, setExpandedParents] = useState<Record<number, boolean>>(
    getAdminCategoryExpandedState
  );

  const { rootCategories, childrenByParentId } = useMemo(() => {
    const roots: AdminCategory[] = [];
    const byParent = new Map<number, AdminCategory[]>();

    for (const cat of categories) {
      if (cat.parent_id === null) {
        roots.push(cat);
      } else {
        const list = byParent.get(cat.parent_id) ?? [];
        list.push(cat);
        byParent.set(cat.parent_id, list);
      }
    }

    return { rootCategories: roots, childrenByParentId: byParent };
  }, [categories]);

  const toggleExpand = (parentId: number) => {
    setExpandedParents((prev) => {
      const next = {
        ...prev,
        [parentId]: !prev[parentId],
      };
      setAdminCategoryExpandedState(next);
      return next;
    });
  };

  const openCreateRoot = () => {
    setEditingCategory(null);
    setLockedParent(null);
    setDialogOpen(true);
  };

  const openAddSubcategory = (parent: AdminCategory) => {
    setEditingCategory(null);
    setLockedParent(parent);
    setDialogOpen(true);
  };

  const openEdit = (category: AdminCategory) => {
    setEditingCategory(category);
    setLockedParent(null);
    setDialogOpen(true);
  };

  const handleToggleActive = async (category: AdminCategory, nextActive: boolean) => {
    setTogglingId(category.id);
    try {
      await updateMutation.mutateAsync({
        id: category.id,
        payload: {
          name: category.name,
          is_active: nextActive,
        },
      });
      toast.success(`"${category.name}" is now ${nextActive ? 'Active' : 'Hidden'}.`);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Failed to update category status.'));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    try {
      await deleteMutation.mutateAsync(deletingCategory.id);
      toast.success(`Deleted "${deletingCategory.name}".`);
      setDeletingCategory(null);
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
            Create root-level categories and organize multiple subcategories underneath each parent.
          </p>
        </div>

        <Button
          size="sm"
          onClick={openCreateRoot}
          className="text-xs font-semibold rounded-xl gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Category</span>
        </Button>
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
            Create your first root category, then add subcategories beneath it.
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
                {rootCategories.map((root) => {
                  const children = childrenByParentId.get(root.id) ?? [];
                  const isCollapsed = !expandedParents[root.id];

                  return (
                    <React.Fragment key={root.id}>
                      {/* Root Category Row */}
                      <tr className="hover:bg-muted/30 transition-colors">
                        <td className="p-4 pl-6">
                          <div className="flex items-center gap-2.5">
                            {children.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => toggleExpand(root.id)}
                                className="w-6 h-6 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground cursor-pointer shrink-0"
                                title={isCollapsed ? 'Expand subcategories' : 'Collapse subcategories'}
                              >
                                {isCollapsed ? (
                                  <ChevronRight className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </button>
                            ) : (
                              <span className="w-6 shrink-0" />
                            )}

                            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary dark:bg-blue-500/15 dark:text-blue-400 flex items-center justify-center font-bold shrink-0">
                              <Layers className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="font-semibold text-foreground block">{root.name}</span>
                              {root.description && (
                                <span className="text-[11px] text-muted-foreground line-clamp-1">
                                  {root.description}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="p-4 font-mono text-[11px] text-muted-foreground">
                          /{root.slug}
                        </td>

                        <td className="p-4">
                          <Badge variant="outline" className="text-[10px] font-medium">
                            Root Category
                          </Badge>
                        </td>

                        <td className="p-4 font-semibold text-foreground">
                          {root.products_count ?? 0}
                        </td>

                        <td className="p-4 font-semibold text-foreground">
                          {children.length}
                        </td>

                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(root, !root.is_active)}
                            disabled={togglingId === root.id}
                            className="cursor-pointer"
                            title="Click to toggle status"
                          >
                            <Badge
                              variant={root.is_active ? 'secondary' : 'outline'}
                              className={`text-[10px] font-bold py-0 h-5 transition-opacity ${togglingId === root.id ? 'opacity-50' : 'hover:opacity-80'
                                }`}
                            >
                              {root.is_active ? 'Active' : 'Hidden'}
                            </Badge>
                          </button>
                        </td>

                        <td className="p-4 pr-6 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openAddSubcategory(root)}
                              className="h-7 px-2.5 text-[11px] rounded-lg gap-1 cursor-pointer hidden sm:inline-flex"
                            >
                              <Plus className="w-3 h-3" />
                              Subcategory
                            </Button>

                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button variant="ghost" size="icon-sm" className="rounded-lg cursor-pointer">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                }
                              />
                              <DropdownMenuContent align="end" className="text-xs">
                                <DropdownMenuItem
                                  onClick={() => openEdit(root)}
                                  className="cursor-pointer"
                                >
                                  Edit Category
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => openAddSubcategory(root)}
                                  className="cursor-pointer"
                                >
                                  Add Subcategory
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => setDeletingCategory(root)}
                                  className="cursor-pointer text-destructive focus:text-destructive"
                                >
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>

                      {/* Nested Subcategory Rows */}
                      {!isCollapsed &&
                        children.map((sub) => (
                          <tr key={sub.id} className="bg-muted/15 hover:bg-muted/30 transition-colors">
                            <td className="p-3.5 pl-14">
                              <div className="flex items-center gap-2.5">
                                <CornerDownRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                                <div className="min-w-0">
                                  <span className="font-medium text-foreground block">{sub.name}</span>
                                  {sub.description && (
                                    <span className="text-[11px] text-muted-foreground line-clamp-1">
                                      {sub.description}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="p-3.5 font-mono text-[11px] text-muted-foreground">
                              /{sub.slug}
                            </td>

                            <td className="p-3.5 text-muted-foreground">
                              Subcategory of <span className="font-medium text-foreground">{root.name}</span>
                            </td>

                            <td className="p-3.5 font-semibold text-foreground">
                              {sub.products_count ?? 0}
                            </td>

                            <td className="p-3.5 text-muted-foreground">—</td>

                            <td className="p-3.5">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(sub, !sub.is_active)}
                                disabled={togglingId === sub.id}
                                className="cursor-pointer"
                                title="Click to toggle status"
                              >
                                <Badge
                                  variant={sub.is_active ? 'secondary' : 'outline'}
                                  className={`text-[10px] font-bold py-0 h-5 transition-opacity ${togglingId === sub.id ? 'opacity-50' : 'hover:opacity-80'
                                    }`}
                                >
                                  {sub.is_active ? 'Active' : 'Hidden'}
                                </Badge>
                              </button>
                            </td>

                            <td className="p-3.5 pr-12 text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger
                                  render={
                                    <Button variant="ghost" size="icon-sm" className="rounded-lg cursor-pointer">
                                      <MoreVertical className="w-4 h-4" />
                                    </Button>
                                  }
                                />
                                <DropdownMenuContent align="end" className="text-xs">
                                  <DropdownMenuItem
                                    onClick={() => openEdit(sub)}
                                    className="cursor-pointer"
                                  >
                                    Edit Subcategory
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => setDeletingCategory(sub)}
                                    className="cursor-pointer text-destructive focus:text-destructive"
                                  >
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                          </tr>
                        ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <CategoryFormDialog
        key={`${editingCategory?.id ?? 'new'}-${lockedParent?.id ?? 'root'}-${dialogOpen}`}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingCategory={editingCategory}
        lockedParent={lockedParent}
        rootCategories={rootCategories}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingCategory)}
        onOpenChange={(open) => !open && setDeletingCategory(null)}
      >
        <DialogContent className="sm:max-w-md bg-card text-card-foreground border-border">
          <DialogHeader>
            <DialogTitle>
              {deletingCategory?.parent_id ? 'Delete Subcategory' : 'Delete Category'}
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold text-foreground">{deletingCategory?.name}</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingCategory(null)}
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
