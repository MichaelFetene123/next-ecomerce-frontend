"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product, CreateProductInput, UpdateProductInput } from '@/types/catalog';
import { useCategories } from '@/hooks/use-categories';
import { useCreateProduct, useUpdateProduct, useAdminAttributes } from '@/hooks/admin/products';
import { ImageManager } from './image-manager';
import { filterAttributesForCategory } from '@/lib/category-attributes';
import { slugify } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Package,
  DollarSign,
  Image as ImageIcon,
  Save,
  ArrowLeft,
  AlertCircle,
  Tag,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';

interface ProductFormProps {
  initialProduct?: Product;
  mode?: 'create' | 'edit';
}

export function ProductForm({ initialProduct, mode = 'create' }: ProductFormProps) {
  const router = useRouter();
  const { data: categories = [] } = useCategories();
  const { data: attributes = [] } = useAdminAttributes();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct(initialProduct?.id ?? 0);

  const defaultVariant = initialProduct?.variants?.find((v) => v.is_default) || initialProduct?.variants?.[0];

  // Active section tab
  const [activeTab, setActiveTab] = useState<'general' | 'pricing' | 'attributes' | 'images'>('general');

  // Form states
  const [title, setTitle] = useState(initialProduct?.title ?? '');
  const [slug, setSlug] = useState(initialProduct?.slug ?? '');
  const [categoryId, setCategoryId] = useState<number | string>(
    initialProduct?.category_id ?? (categories[0]?.id || '')
  );
  const [description, setDescription] = useState(initialProduct?.description ?? '');
  const [isActive, setIsActive] = useState<boolean>(initialProduct?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState<boolean>(initialProduct?.is_featured ?? false);

  // Variant fields
  const [price, setPrice] = useState<string>(
    defaultVariant?.price != null ? String(defaultVariant.price) : ''
  );
  const [compareAtPrice, setCompareAtPrice] = useState<string>(
    defaultVariant?.compare_at_price != null ? String(defaultVariant.compare_at_price) : ''
  );
  const [stockQuantity, setStockQuantity] = useState<string>(
    defaultVariant?.stock_quantity != null ? String(defaultVariant.stock_quantity) : '0'
  );
  const [weight, setWeight] = useState<string>(
    defaultVariant?.weight != null ? String(defaultVariant.weight) : ''
  );

  // Staged files for new product creation
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [selectedAttributeValueIds, setSelectedAttributeValueIds] = useState<number[]>(() => {
    const ids: number[] = [];
    defaultVariant?.attribute_values?.forEach((av) => {
      if (av.id) ids.push(av.id);
    });
    return ids;
  });
  const [showAllAttributes, setShowAllAttributes] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleAttributeValue = (valId: number) => {
    setSelectedAttributeValueIds((prev) =>
      prev.includes(valId) ? prev.filter((id) => id !== valId) : [...prev, valId]
    );
  };

  const effectiveCategoryId = categoryId || (categories[0]?.id ?? '');
  const selectedCategory = categories.find((c) => Number(c.id) === Number(effectiveCategoryId));
  const { visibleAttributes, isFiltered: isAttributesFiltered } = filterAttributesForCategory(
    attributes,
    selectedCategory,
    categories,
    selectedAttributeValueIds,
    showAllAttributes
  );

  // Auto-generate slug from title if empty
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (mode === 'create') {
      setSlug(slugify(val));
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Product title is required.';
    if (!effectiveCategoryId) errs.category_id = 'Category selection is required.';
    if (!price || isNaN(Number(price)) || Number(price) < 0) {
      errs.price = 'Valid product price is required.';
    }
    if (compareAtPrice && (isNaN(Number(compareAtPrice)) || Number(compareAtPrice) < 0)) {
      errs.compare_at_price = 'Compare at price must be a valid positive number.';
    }
    if (stockQuantity === '' || isNaN(Number(stockQuantity)) || Number(stockQuantity) < 0) {
      errs.stock_quantity = 'Stock quantity must be a non-negative integer.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please check form fields for errors.');
      return;
    }

    if (mode === 'create') {
      const generatedSlug = slug.trim() || slugify(title);
      const validAttributeValueIds = new Set(
        attributes.flatMap((attr) => (attr.values ?? []).map((val) => val.id))
      );
      const sanitizedAttributeValueIds =
        validAttributeValueIds.size > 0
          ? selectedAttributeValueIds.filter((id) => validAttributeValueIds.has(id))
          : selectedAttributeValueIds;

      const payload: CreateProductInput = {
        title: title.trim(),
        slug: generatedSlug || undefined,
        category_id: Number(effectiveCategoryId),
        description: description.trim() || undefined,
        is_active: isActive,
        is_featured: isFeatured,
        price: Number(price),
        compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
        stock_quantity: Math.max(0, parseInt(stockQuantity) || 0),
        weight: weight ? Number(weight) : null,
        image_files: stagedFiles.length > 0 ? stagedFiles : undefined,
        attribute_value_ids: sanitizedAttributeValueIds.length > 0 ? sanitizedAttributeValueIds : undefined,
      };

      try {
        await createMutation.mutateAsync(payload);
        router.push('/admin/products');
      } catch {
        // Handled by mutation onError
      }
    } else {
      const validAttributeValueIds = new Set(
        attributes.flatMap((attr) => (attr.values ?? []).map((val) => val.id))
      );
      const sanitizedAttributeValueIds =
        validAttributeValueIds.size > 0
          ? selectedAttributeValueIds.filter((id) => validAttributeValueIds.has(id))
          : selectedAttributeValueIds;

      const payload: UpdateProductInput = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        category_id: Number(effectiveCategoryId),
        description: description.trim() || undefined,
        is_active: isActive,
        is_featured: isFeatured,
        price: Number(price),
        compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
        stock_quantity: Math.max(0, parseInt(stockQuantity) || 0),
        weight: weight ? Number(weight) : null,
        attribute_value_ids: sanitizedAttributeValueIds,
      };

      try {
        await updateMutation.mutateAsync(payload);
        router.push('/admin/products');
      } catch {
        // Handled by mutation onError
      }
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push('/admin/products')}
            className="rounded-xl h-9 w-9 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <span>{mode === 'create' ? 'Add New Product' : `Edit: ${initialProduct?.title}`}</span>
              {initialProduct && (
                <Badge
                  variant={isActive ? 'secondary' : 'outline'}
                  className="text-[10px] font-bold"
                >
                  {isActive ? 'Active' : 'Draft'}
                </Badge>
              )}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {mode === 'create'
                ? 'Fill out specifications, pricing, inventory, and upload photos.'
                : `Updating catalog SKU ${defaultVariant?.sku || 'N/A'}.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/admin/products')}
            className="text-xs rounded-xl"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="text-xs font-semibold rounded-xl bg-primary text-primary-foreground gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Saving Product...' : mode === 'create' ? 'Create Product' : 'Save Changes'}</span>
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-2 overflow-x-auto">
        {(
          [
            { id: 'general', label: 'Basic Info', icon: Package },
            { id: 'pricing', label: 'Pricing & Inventory', icon: DollarSign },
            { id: 'attributes', label: 'Attributes & Options', icon: Tag },
            { id: 'images', label: 'Images & Media', icon: ImageIcon },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActiveTab = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors shrink-0 ${isActiveTab
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab: General Info */}
      {activeTab === 'general' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-5 border-border shadow-none space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-xs font-semibold">
                  Product Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Botanical Radiance Body Oil"
                  className={errors.title ? 'border-destructive' : ''}
                />
                {errors.title && (
                  <p className="text-[11px] text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.title}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Storefront URL
                </Label>
                <div className="px-3 py-2 rounded-lg border border-border bg-muted/20 text-xs font-mono text-muted-foreground flex items-center justify-between">
                  <span>/products/{slug || slugify(title) || 'product-slug'}</span>
                  <span className="text-[10px] uppercase font-sans tracking-wider text-muted-foreground/80 font-medium">Auto-generated</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs font-semibold">
                  Description
                </Label>
                <textarea
                  id="description"
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe key features, technical specifications, and materials..."
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-5 border-border shadow-none space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="category" className="text-xs font-semibold">
                  Primary Category <span className="text-destructive">*</span>
                </Label>
                <select
                  id="category"
                  value={String(effectiveCategoryId)}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-9 px-3 py-1 text-xs rounded-md border border-input bg-background text-foreground shadow-xs focus:outline-hidden focus:ring-1 focus:ring-ring"
                >
                  <option value="">Select a category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="text-[11px] text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.category_id}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-border space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <Label htmlFor="form_status_switch" className="text-xs font-semibold block text-foreground cursor-pointer">
                      {isActive ? 'Published / Active' : 'Draft'}
                    </Label>
                    <span className="text-[11px] text-muted-foreground block">
                      {isActive ? 'Visible to public shoppers' : 'Hidden from storefront'}
                    </span>
                  </div>
                  <Switch
                    id="form_status_switch"
                    checked={isActive}
                    onCheckedChange={setIsActive}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <Label htmlFor="form_featured_switch" className="text-xs font-semibold block text-foreground cursor-pointer">
                      Featured
                    </Label>
                    <span className="text-[11px] text-muted-foreground block">
                      Highlight on home landing page
                    </span>
                  </div>
                  <Switch
                    id="form_featured_switch"
                    checked={isFeatured}
                    onCheckedChange={setIsFeatured}
                  />
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Tab: Pricing & Inventory */}
      {activeTab === 'pricing' && (
        <Card className="p-5 border-border shadow-none max-w-2xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="stock" className="text-xs font-semibold">
                Stock Units in Inventory <span className="text-destructive">*</span>
              </Label>
              <Input
                id="stock"
                type="number"
                min="0"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                placeholder="e.g. 25"
                className={`font-mono text-xs ${errors.stock_quantity ? 'border-destructive' : ''}`}
              />
              {errors.stock_quantity && (
                <p className="text-[11px] text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.stock_quantity}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="price" className="text-xs font-semibold">
                Selling Price (ETB) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 2499.00"
                className={`font-mono text-xs ${errors.price ? 'border-destructive' : ''}`}
              />
              {errors.price && (
                <p className="text-[11px] text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.price}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="compare_price" className="text-xs font-semibold">
                Compare-at / Original Price (ETB)
              </Label>
              <Input
                id="compare_price"
                type="number"
                step="0.01"
                min="0"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="e.g. 2799.00 (optional strikethrough)"
                className="font-mono text-xs"
              />
              <p className="text-[11px] text-muted-foreground">
                Leave empty if item is not on sale.
              </p>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <Label htmlFor="weight" className="text-xs font-semibold">
              Item Weight (kg)
            </Label>
            <Input
              id="weight"
              type="number"
              step="0.01"
              min="0"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g. 1.85 (used for shipping calculation)"
              className="font-mono text-xs max-w-xs"
            />
          </div>
        </Card>
      )}

      {/* Tab: Attributes & Options */}
      {activeTab === 'attributes' && (
        <Card className="p-5 border-border shadow-none max-w-3xl space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="text-xs font-semibold text-foreground">Product Variations &amp; Attributes</h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {isAttributesFiltered && selectedCategory
                  ? `Showing attributes tailored for ${selectedCategory.name}.`
                  : 'Select applicable cosmetics & fashion attributes for this product variant.'}
              </p>
            </div>
            {attributes.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAllAttributes((prev) => !prev)}
                className="h-7 px-2.5 text-[11px] font-medium cursor-pointer"
              >
                {showAllAttributes ? 'Filter by Category' : 'Show All Attributes'}
              </Button>
            )}
          </div>
          {visibleAttributes.length === 0 ? (
            <div className="p-4 text-center border border-dashed rounded-xl text-xs text-muted-foreground">
              No attributes configured in system.
            </div>
          ) : (
            visibleAttributes.map((attr) => {
              const uniqueValues = Array.from(
                (attr.values ?? []).reduce((map, val) => {
                  const key = val.value.trim().toLowerCase();
                  const existing = map.get(key);
                  if (!existing || selectedAttributeValueIds.includes(val.id)) {
                    map.set(key, val);
                  }
                  return map;
                }, new Map<string, NonNullable<typeof attr.values>[number]>()).values()
              );

              return (
                <div key={attr.id} className="space-y-2 p-3.5 rounded-xl border border-border bg-muted/10">
                  <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-primary dark:text-secondary" />
                    {attr.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {uniqueValues.map((val) => {
                      const isSelected = selectedAttributeValueIds.includes(val.id);
                      return (
                        <button
                          key={val.id}
                          type="button"
                          onClick={() => toggleAttributeValue(val.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary dark:bg-secondary dark:text-secondary-foreground dark:border-secondary font-semibold shadow-2xs'
                              : 'bg-background hover:bg-muted text-foreground border-input'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                          <span>{val.value}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </Card>
      )}

      {/* Tab: Images & Media */}
      {activeTab === 'images' && (
        <Card className="p-5 border-border shadow-none space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Product Gallery</h3>
            <p className="text-xs text-muted-foreground">
              Add product photos. The first image will be used as the store thumbnail.
            </p>
          </div>

          <ImageManager
            productId={initialProduct?.id}
            existingImages={initialProduct?.images || []}
            stagedFiles={stagedFiles}
            onStagedFilesChange={setStagedFiles}
          />
        </Card>
      )}
    </form>
  );
}

