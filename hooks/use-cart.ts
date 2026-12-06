'use client';

import { useSyncExternalStore, useEffect } from 'react';
import { Product, ProductVariant } from '@/types/catalog';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  selectedAttributes?: Record<string, string>;
  selectedVariantId?: number;
  selectedVariant?: ProductVariant;
}

interface CartStoreState {
  items: CartItem[];
  isOpen: boolean;
  isHydrated: boolean;
}

const CART_STORAGE_KEY = 'wende_cosmetics_cart_v1';

let state: CartStoreState = {
  items: [],
  isOpen: false,
  isHydrated: false,
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
  if (typeof window !== 'undefined') {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
  }
}

let isInitialized = false;

function initFromStorage() {
  if (typeof window === 'undefined') return;
  if (isInitialized) return;
  isInitialized = true;
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY) || localStorage.getItem('storefront_cart_state_v1');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        state = { ...state, items: parsed, isHydrated: true };
        notify();
        return;
      }
    }
  } catch (e) {
    console.error('Failed to parse cart state from local storage', e);
  }
  state = { ...state, isHydrated: true };
  notify();
}

export const cartStore = {
  init: () => initFromStorage(),
  getState: () => state,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  addItem: (
    product: Product,
    options?: {
      quantity?: number;
      color?: string;
      size?: string;
      selectedAttributes?: Record<string, string>;
      variantId?: number;
      variant?: ProductVariant;
      openCart?: boolean;
    }
  ) => {
    initFromStorage();
    const color = options?.color;
    const size = options?.size;
    const selectedAttributes = options?.selectedAttributes;
    const qty = options?.quantity || 1;
    const openCart = options?.openCart ?? false;

    // Resolve variant
    let variant = options?.variant;
    let variantId = options?.variantId;
    if (!variantId && variant?.id) {
      variantId = variant.id;
    }
    if (!variantId && product.variants && product.variants.length > 0) {
      const defaultVariant = product.variants.find((v) => v.is_default) || product.variants[0];
      variant = defaultVariant;
      variantId = defaultVariant.id;
    }

    const attrsKey = (attrs?: Record<string, string>) =>
      attrs
        ? JSON.stringify(
            Object.entries(attrs)
              .sort(([a], [b]) => a.localeCompare(b))
          )
        : '';

    const incomingAttrsKey = attrsKey(selectedAttributes);

    const existingIndex = state.items.findIndex((i) => {
      if (i.product.id !== product.id) return false;
      if (incomingAttrsKey || i.selectedAttributes) {
        return (
          (i.selectedVariantId ?? null) === (variantId ?? null) &&
          attrsKey(i.selectedAttributes) === incomingAttrsKey
        );
      }
      if (variantId && i.selectedVariantId) {
        return i.selectedVariantId === variantId;
      }
      return i.selectedColor === color && i.selectedSize === size;
    });

    const maxStock = Number(variant?.stock_quantity ?? 0);
    const clampQuantity = (desired: number) =>
      maxStock > 0 ? Math.min(desired, maxStock) : desired;

    if (existingIndex > -1) {
      const newItems = [...state.items];
      newItems[existingIndex] = {
        ...newItems[existingIndex],
        quantity: clampQuantity(newItems[existingIndex].quantity + qty),
      };
      if (variantId && !newItems[existingIndex].selectedVariantId) {
        newItems[existingIndex].selectedVariantId = variantId;
        newItems[existingIndex].selectedVariant = variant;
      }
      state = { ...state, items: newItems, ...(openCart ? { isOpen: true } : {}) };
    } else {
      state = {
        ...state,
        items: [
          ...state.items,
          {
            id: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            product,
            quantity: clampQuantity(qty),
            selectedColor: color,
            selectedSize: size,
            ...(selectedAttributes ? { selectedAttributes } : {}),
            selectedVariantId: variantId,
            selectedVariant: variant,
          },
        ],
        ...(openCart ? { isOpen: true } : {}),
      };
    }
    notify();
  },
  updateQuantity: (itemId: string, newQty: number) => {
    initFromStorage();
    if (newQty <= 0) {
      cartStore.removeItem(itemId);
      return;
    }
    state = {
      ...state,
      items: state.items.map((i) => {
        if (i.id !== itemId) return i;
        const maxStock = Number(
          i.selectedVariant?.stock_quantity ??
            i.product.variants?.find((v) => v.id === i.selectedVariantId)?.stock_quantity ??
            0
        );
        const boundedQty = maxStock > 0 ? Math.min(newQty, maxStock) : newQty;
        return { ...i, quantity: boundedQty };
      }),
    };
    notify();
  },
  removeItem: (itemId: string) => {
    initFromStorage();
    state = { ...state, items: state.items.filter((i) => i.id !== itemId) };
    notify();
  },
  clearCart: () => {
    initFromStorage();
    state = { ...state, items: [] };
    notify();
  },
  setIsOpen: (isOpen: boolean) => {
    state = { ...state, isOpen };
    notify();
  },
};

const emptyServerState: CartStoreState = { items: [], isOpen: false, isHydrated: false };

export function useCartStore() {
  const storeState = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getState,
    () => emptyServerState // Server side fallback
  );

  useEffect(() => {
    initFromStorage();
  }, []);

  const totalItemsCount = storeState.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = storeState.items.reduce((sum, i) => {
    const price = i.selectedVariant?.price ?? i.product.variants?.[0]?.price ?? 0;
    return sum + Number(price) * i.quantity;
  }, 0);
  const shipping = 0;
  const total = subtotal + shipping;

  return {
    ...storeState,
    isHydrated: storeState.isHydrated,
    addItem: cartStore.addItem,
    updateQuantity: cartStore.updateQuantity,
    removeItem: cartStore.removeItem,
    clearCart: cartStore.clearCart,
    setIsOpen: cartStore.setIsOpen,
    totalItemsCount,
    subtotal,
    shipping,
    total,
  };
}
