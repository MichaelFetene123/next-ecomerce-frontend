"use client";

import React, { useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProduct } from '@/hooks/use-product';
import { useShippingInfo } from '@/hooks/use-shipping-info';
import { useCartStore } from '@/hooks/use-cart';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { ProductDetailSkeleton } from '@/components/skeletons/product-detail-skeleton';
import { ImageGallery } from '@/components/catalog/image-gallery';
import { VariantMatrix } from '@/components/catalog/variant-matrix';
import { PriceDisplay } from '@/components/catalog/price-display';
import { BackButton } from '@/components/ui/back-button';
import { ChevronRight, Minus, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { ProductVariant } from '@/types/catalog';
import { toast } from 'sonner';

export function ProductDetailClient({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { data: product, isLoading, isError } = useProduct(slug);
  const { data: shippingInfos = [], isLoading: isShippingLoading } = useShippingInfo();
  const { addItem, updateQuantity, items } = useCartStore();
  
  const requireAuth = useRequireAuth();
  
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedOptionsOverride, setSelectedOptionsOverride] = useState<Record<string, string> | null>(null);
  const [quantityOverride, setQuantityOverride] = useState<{ key: string; value: number } | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>('specifications');

  const activeVariant = selectedVariant || product?.variants?.find((v) => v.is_default) || product?.variants?.[0] || null;

  const currentPrice = activeVariant ? activeVariant.price : (product?.variants?.[0]?.price || 0);
  const currentCompareAtPrice = activeVariant
    ? activeVariant.compare_at_price
    : (product?.variants?.[0]?.compare_at_price ?? null);
  const currentStock = activeVariant ? Number(activeVariant.stock_quantity) : Number(product?.variants?.[0]?.stock_quantity || 0);
  const isOutOfStock = currentStock <= 0;

  const defaultSelectedOptions = React.useMemo(() => {
    const opts: Record<string, string> = {};
    activeVariant?.attribute_values?.forEach((o) => {
      if (o.attribute?.name) {
        opts[o.attribute.name] = o.value;
      }
    });
    return opts;
  }, [activeVariant]);

  const resolvedSelectedOptions = selectedOptionsOverride ?? defaultSelectedOptions;

  const selectedColor = Object.entries(resolvedSelectedOptions).find(
    ([name]) => name.toLowerCase() === 'color' || name.toLowerCase() === 'shade/color'
  )?.[1];
  const selectedSize = Object.entries(resolvedSelectedOptions).find(
    ([name]) => name.toLowerCase() === 'size'
  )?.[1];

  const existingCartItem = items.find((item) => {
    if (!product || item.product.id !== product.id) return false;
    if (item.selectedAttributes && Object.keys(resolvedSelectedOptions).length > 0) {
      const a = Object.entries(item.selectedAttributes).sort(([k1], [k2]) => k1.localeCompare(k2));
      const b = Object.entries(resolvedSelectedOptions).sort(([k1], [k2]) => k1.localeCompare(k2));
      return JSON.stringify(a) === JSON.stringify(b);
    }
    const itemColor = item.selectedColor || undefined;
    const itemSize = item.selectedSize || undefined;
    return itemColor === (selectedColor || undefined) && itemSize === (selectedSize || undefined);
  });

  const selectionKey = `${existingCartItem?.id ?? 'none'}-${activeVariant?.id ?? 'none'}`;
  const quantity =
    quantityOverride?.key === selectionKey ? quantityOverride.value : (existingCartItem?.quantity ?? 1);
  const setQuantity = (value: number) => setQuantityOverride({ key: selectionKey, value });

  const handleQuantityChange = (newQty: number) => {
    const maxStock = currentStock > 0 ? currentStock : 99;
    const validQty = Math.max(1, Math.min(newQty, maxStock));
    setQuantity(validQty);
    if (existingCartItem) {
      updateQuantity(existingCartItem.id, validQty);
    }
  };

  const handleAddToCart = () => {
    requireAuth(() => {
      if (!product) return;
      if ((product.variants?.length || 0) > 0 && !activeVariant) return;
      
      if (existingCartItem) {
        updateQuantity(existingCartItem.id, quantity);
        toast.success(`Updated "${product.title}" quantity in Cart`);
      } else {
        addItem(product, {
          quantity,
          color: selectedColor,
          size: selectedSize,
          selectedAttributes:
            Object.keys(resolvedSelectedOptions).length > 0 ? resolvedSelectedOptions : undefined,
          variantId: activeVariant?.id,
          variant: activeVariant || undefined,
        });
        toast.success(`Added "${product.title}" to Cart`);
      }
    });
  };

  const handleBuyNow = () => {
    requireAuth(() => {
      if (!product) return;
      if ((product.variants?.length || 0) > 0 && !activeVariant) return;
      
      if (existingCartItem) {
        updateQuantity(existingCartItem.id, quantity);
      } else {
        addItem(product, {
          quantity,
          color: selectedColor,
          size: selectedSize,
          selectedAttributes:
            Object.keys(resolvedSelectedOptions).length > 0 ? resolvedSelectedOptions : undefined,
          variantId: activeVariant?.id,
          variant: activeVariant || undefined,
        });
      }
      router.push('/checkout');
    });
  };

  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section);
  };

  if (isLoading) {
    return (
      <div className="w-full" suppressHydrationWarning>
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="w-full py-16 text-center space-y-4">
        <BackButton fallbackHref="/products" />
        <h1 className="text-2xl font-bold text-foreground">Product Not Found</h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          The product you are looking for may have been removed or is currently unavailable.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full" suppressHydrationWarning>
      {/* Top Navigation: Back Button & Breadcrumbs */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <BackButton fallbackHref="/products" />
        <div className="h-3.5 w-px bg-border/80 hidden sm:block" />
        <nav className="flex items-center text-xs text-muted-foreground">
          <ol className="inline-flex items-center space-x-2">
            <li>
              <Link href="/" className="hover:text-foreground transition-colors font-medium">Home</Link>
            </li>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
            <li>
              <Link href={`/products?category=${product.category?.slug}`} className="hover:text-foreground transition-colors font-medium capitalize">
                {product.category?.name || 'Category'}
              </Link>
            </li>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
            <li className="text-foreground truncate max-w-50 md:max-w-none capitalize font-medium">
              {product.title}
            </li>
          </ol>
        </nav>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16">
        {/* Left: Image Gallery */}
        <div className="w-full">
          <ImageGallery images={product.images || []} title={product.title} />
        </div>

        {/* Right: Details */}
        <div className="flex flex-col">
          <div className="mb-6">
            <div className="text-xs font-bold text-muted-foreground tracking-wider mb-3">
              SKU: {activeVariant ? activeVariant.sku : 'N/A'}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4 tracking-tight leading-tight">
              {product.title}
            </h1>

            <PriceDisplay
              price={currentPrice}
              compareAtPrice={currentCompareAtPrice}
              className="gap-3 mb-8"
              priceClassName="text-3xl font-bold"
              compareAtClassName="text-lg"
            />
          </div>

          <hr className="border-border mb-8" />

          {/* Variant Matrix */}
          {(product.variants?.length || 0) > 0 && (
            <div className="mb-8">
              <VariantMatrix
                product={product}
                onVariantSelect={(variant, options) => {
                  setSelectedVariant(variant);
                  if (options) {
                    setSelectedOptionsOverride(options);
                  }
                }}
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            {/* Quantity */}
            <div className="flex items-center border border-border rounded-lg h-12 w-32 bg-card shrink-0 overflow-hidden">
              <button
                type="button"
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 1 || isOutOfStock}
                aria-label="Decrease quantity"
                className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors border-0 bg-transparent cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={quantity}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '');
                  if (raw === '') {
                    setQuantity(1);
                    return;
                  }
                  const val = parseInt(raw, 10);
                  handleQuantityChange(val);
                }}
                onBlur={() => {
                  if (quantity < 1) handleQuantityChange(1);
                }}
                aria-label="Quantity"
                className="min-w-0 flex-1 h-full border-0 text-center text-sm font-semibold text-foreground bg-transparent p-0 focus:outline-none focus:ring-0"
              />
              <button
                type="button"
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={quantity >= currentStock || isOutOfStock}
                aria-label="Increase quantity"
                className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors border-0 bg-transparent cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Buttons */}
            <div className="flex-1 flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || ((product.variants?.length || 0) > 0 && !activeVariant)}
                className="flex-1 h-12 bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock || ((product.variants?.length || 0) > 0 && !activeVariant)}
                className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>
          </div>

          {/* Accordions */}
          <div className="border-t border-border">
            {/* Specifications */}
            <div className="border-b border-border">
              <button
                onClick={() => toggleAccordion('specifications')}
                className="w-full py-4 flex items-center justify-between font-bold text-foreground hover:text-foreground/80 transition-colors cursor-pointer"
              >
                Specifications
                {openAccordion === 'specifications' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {openAccordion === 'specifications' && (
                <div className="pb-6 text-sm text-muted-foreground leading-relaxed prose prose-sm dark:prose-invert max-w-none">
                  {product.description?.trim() || 'No description provided.'}
                </div>
              )}
            </div>

            {/* Shipping Info */}
            <div className="border-b border-border">
              <button
                onClick={() => toggleAccordion('shipping')}
                className="w-full py-4 flex items-center justify-between font-bold text-foreground hover:text-foreground/80 transition-colors cursor-pointer"
              >
                Shipping Info
                {openAccordion === 'shipping' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {openAccordion === 'shipping' && (
                <div className="pb-6 text-sm text-muted-foreground leading-relaxed">
                  {isShippingLoading ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-3.5 w-full rounded bg-muted" />
                      <div className="h-3.5 w-2/3 rounded bg-muted" />
                    </div>
                  ) : shippingInfos.length === 0 ? (
                    <span>No shipping information available.</span>
                  ) : shippingInfos.length === 1 ? (
                    <p className="whitespace-pre-line">{shippingInfos[0].description}</p>
                  ) : (
                    <div className="space-y-3">
                      {shippingInfos.map((info) => (
                        <div key={info.id} className="space-y-1">
                          <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                            {info.title}
                          </h4>
                          <p className="whitespace-pre-line">{info.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

