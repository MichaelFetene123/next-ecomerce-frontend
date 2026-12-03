"use client";

import React, { useState } from 'react';
import { Product } from '@/types/catalog';
import { formatCurrency, getImageUrl } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Edit3, Package, Star, Tag } from 'lucide-react';

interface ProductDetailDialogProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (product: Product) => void;
}

export function ProductDetailDialog({
  product,
  open,
  onOpenChange,
  onEdit,
}: ProductDetailDialogProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (!product) return null;

  const images = product.images ?? [];
  const activeImage = images[selectedImageIndex] ?? images[0];
  const imageUrl = getImageUrl(activeImage?.path);

  const defaultVariant =
    product.variants?.find((v) => v.is_default) ||
    product.default_variant ||
    product.variants?.[0];

  const sku = defaultVariant?.sku || 'N/A';
  const price = Number(defaultVariant?.price ?? 0);
  const compareAtPrice = defaultVariant?.compare_at_price
    ? Number(defaultVariant.compare_at_price)
    : null;
  const stockQuantity = defaultVariant?.stock_quantity ?? 0;

  const category = product.category;
  const rootCategoryName = category?.parent?.name || category?.name || 'Unassigned';
  const subcategories = category?.parent
    ? [category.name]
    : (category?.children ?? []).map((child) => child.name);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setSelectedImageIndex(0);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-6">
            <div className="space-y-1">
              <DialogTitle className="text-lg font-bold leading-snug">
                {product.title}
              </DialogTitle>
              <DialogDescription className="font-mono text-[11px]">
                /{product.slug}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge
                variant={product.is_active ? 'secondary' : 'outline'}
                className={`text-[11px] font-semibold ${
                  product.is_active
                    ? ''
                    : 'text-muted-foreground border-border'
                }`}
              >
                {product.is_active ? 'Active' : 'Draft'}
              </Badge>
              {product.is_featured && (
                <Badge
                  variant="outline"
                  className="text-[11px] font-semibold text-amber-600 border-amber-500/40 bg-amber-500/10 gap-1"
                >
                  <Star className="w-3 h-3 fill-current" />
                  Featured
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 py-2">
          {/* Product Image Gallery */}
          <div className="sm:col-span-5 space-y-2.5">
            <div className="aspect-square w-full rounded-xl overflow-hidden border border-border bg-muted flex items-center justify-center">
              {activeImage?.path ? (
                <img
                  src={imageUrl}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Package className="w-10 h-10 text-muted-foreground/40" />
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-12 h-12 rounded-lg overflow-hidden border shrink-0 transition-all ${
                      idx === selectedImageIndex
                        ? 'border-primary ring-2 ring-primary/25'
                        : 'border-border opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={getImageUrl(img.path)}
                      alt={`${product.title} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="sm:col-span-7 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-muted/40 border border-border/60">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Price
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-base font-bold text-foreground">
                    {formatCurrency(price)}
                  </span>
                  {compareAtPrice !== null && compareAtPrice > price && (
                    <span className="text-[11px] text-muted-foreground line-through">
                      {formatCurrency(compareAtPrice)}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Stock Quantity
                </p>
                <div className="mt-1">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs font-semibold ${
                      stockQuantity <= 0
                        ? 'bg-destructive/10 text-destructive'
                        : stockQuantity <= 5
                        ? 'bg-amber-500/10 text-amber-600'
                        : 'bg-emerald-500/10 text-emerald-600'
                    }`}
                  >
                    {stockQuantity} units
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  SKU
                </p>
                <p className="mt-1 font-mono text-xs font-medium text-foreground">
                  {sku}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {product.is_active ? 'Active on Store' : 'Draft / Hidden'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Category
                </p>
                <div className="mt-1">
                  <Badge variant="outline" className="text-xs font-medium gap-1">
                    <Tag className="w-3 h-3" />
                    {rootCategoryName}
                  </Badge>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Subcategories
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {subcategories.length > 0 ? (
                    subcategories.map((subName) => (
                      <Badge
                        key={subName}
                        variant="secondary"
                        className="text-[11px] font-medium"
                      >
                        {subName}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted-foreground">None</span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Attributes &amp; Variations
              </p>
              <div className="flex flex-wrap gap-1.5">
                {defaultVariant?.attribute_values && defaultVariant.attribute_values.length > 0 ? (
                  defaultVariant.attribute_values.map((av) => (
                    <Badge key={av.id} variant="outline" className="text-[11px] font-medium">
                      {av.attribute?.name ? `${av.attribute.name}: ` : ''}
                      {av.value}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground">None</span>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Description
              </p>
              <p className="text-xs leading-relaxed text-foreground/90 whitespace-pre-line">
                {product.description?.trim() || 'No description provided.'}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          {onEdit && (
            <Button
              type="button"
              size="sm"
              className="gap-1.5"
              onClick={() => {
                onOpenChange(false);
                onEdit(product);
              }}
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Product
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
