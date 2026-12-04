"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Category } from '@/types/catalog';
import { flattenCategoryTree } from '@/lib/categories';
import { cn } from '@/lib/utils';
import { Check, ChevronDown, ChevronRight, ChevronUp, CornerDownRight } from 'lucide-react';

interface CategorySelectorProps {
  id?: string;
  categories: Category[];
  value: string | number;
  onChange: (categoryId: string) => void;
  placeholder?: string;
  hasError?: boolean;
  className?: string;
}

export function CategorySelector({
  id,
  categories,
  value,
  onChange,
  placeholder = 'Select Category...',
  hasError = false,
  className,
}: CategorySelectorProps) {
  const [open, setOpen] = useState(false);
  const [hoveredParentId, setHoveredParentId] = useState<number | null>(null);
  const [expandedMobileParentId, setExpandedMobileParentId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
    width: number;
    openSubmenuLeft: boolean;
    canShowSideFlyout: boolean;
  }>({ top: 0, left: 0, width: 220, openSubmenuLeft: false, canShowSideFlyout: true });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const { options } = useMemo(() => flattenCategoryTree(categories), [categories]);

  const selectedOption = useMemo(
    () => options.find((opt) => Number(opt.id) === Number(value)),
    [options, value]
  );

  const activeHoveredParent = useMemo(() => {
    if (hoveredParentId !== null) {
      return categories.find((c) => c.id === hoveredParentId) ?? null;
    }
    if (selectedOption?.parent) {
      return categories.find((c) => c.id === selectedOption.parent?.id) ?? null;
    }
    return null;
  }, [categories, hoveredParentId, selectedOption]);

  const updateMenuPosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const menuWidth = Math.max(rect.width, 220);
    const clampedLeft = Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12));
    const spaceOnRight = window.innerWidth - (clampedLeft + menuWidth);
    const spaceOnLeft = clampedLeft;
    const canShowSideFlyout =
      window.innerWidth >= 768 && (spaceOnRight >= 232 || spaceOnLeft >= 232);
    const openSubmenuLeft = spaceOnRight < 232 && spaceOnLeft >= 232;

    setMenuPosition({
      top: rect.bottom + 4,
      left: clampedLeft,
      width: Math.min(menuWidth, window.innerWidth - 24),
      openSubmenuLeft,
      canShowSideFlyout,
    });
  };

  useEffect(() => {
    if (!open) return;
    updateMenuPosition();

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleReposition = () => updateMenuPosition();

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open]);

  const handleSelect = (categoryId: number) => {
    onChange(String(categoryId));
    setOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          const parentId = selectedOption?.parent?.id ?? null;
          setHoveredParentId(parentId);
          setExpandedMobileParentId(parentId);
          setOpen((prev) => !prev);
        }}
        className={cn(
          'w-full h-9 px-3 py-1 text-xs rounded-lg border border-input bg-background text-foreground shadow-xs flex items-center justify-between gap-2 text-left cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-ring transition-colors',
          hasError && 'border-destructive'
        )}
      >
        <span className={cn('truncate', !selectedOption && 'text-muted-foreground')}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      {selectedOption?.parent && (
        <p className="text-[11px] text-muted-foreground mt-1">
          Saved under <span className="font-medium text-foreground">{selectedOption.parent.name}</span> &amp;{' '}
          <span className="font-medium text-foreground">{selectedOption.category.name}</span>
        </p>
      )}

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
              width: `${menuPosition.width}px`,
            }}
            className="z-[100] pointer-events-auto"
          >
            <div className="relative rounded-xl border border-border bg-popover text-popover-foreground shadow-lg py-1.5">
              <div className="max-h-64 overflow-y-auto">
                {categories.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    No categories available
                  </div>
                ) : (
                  categories.map((primary) => {
                    const children = primary.children ?? [];
                    const hasChildren = children.length > 0;
                    const isPrimarySelected = Number(value) === Number(primary.id);
                    const isChildSelected = children.some(
                      (child) => Number(child.id) === Number(value)
                    );
                    const isHovered = activeHoveredParent?.id === primary.id;
                    const isMobileExpanded =
                      !menuPosition.canShowSideFlyout && expandedMobileParentId === primary.id;

                    return (
                      <div
                        key={primary.id}
                        onMouseEnter={() => {
                          if (menuPosition.canShowSideFlyout) {
                            setHoveredParentId(primary.id);
                          }
                        }}
                        className="relative"
                      >
                        <div
                          className={cn(
                            'w-full flex items-center justify-between transition-colors',
                            (menuPosition.canShowSideFlyout && isHovered) ||
                              isPrimarySelected ||
                              isChildSelected
                              ? 'bg-accent text-accent-foreground'
                              : 'hover:bg-accent/70 hover:text-accent-foreground'
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelect(primary.id)}
                            className={cn(
                              'flex-1 px-3 py-2 text-xs flex items-center gap-2 text-left cursor-pointer min-w-0',
                              (isPrimarySelected || isChildSelected) && 'font-semibold'
                            )}
                          >
                            {isPrimarySelected ? (
                              <Check className="w-3.5 h-3.5 text-primary dark:text-secondary shrink-0" />
                            ) : (
                              <span className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="truncate">{primary.name}</span>
                          </button>

                          {hasChildren &&
                            (menuPosition.canShowSideFlyout ? (
                              <span className="pr-3 text-muted-foreground shrink-0">
                                <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Toggle ${primary.name} subcategories`}
                                aria-expanded={isMobileExpanded}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedMobileParentId((prev) =>
                                    prev === primary.id ? null : primary.id
                                  );
                                }}
                                className="px-3 py-2 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                              >
                                {isMobileExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            ))}
                        </div>

                        {/* Inline Subcategories on Mobile / Narrow Viewports */}
                        {hasChildren && isMobileExpanded && (
                          <div className="bg-muted/30 border-y border-border/50 py-1">
                            {children.map((sub) => {
                              const isSubSelected = Number(value) === Number(sub.id);
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => handleSelect(sub.id)}
                                  className={cn(
                                    'w-full pl-7 pr-3 py-2 text-xs flex items-center gap-2 text-left cursor-pointer transition-colors',
                                    isSubSelected
                                      ? 'bg-accent text-accent-foreground font-semibold'
                                      : 'hover:bg-accent/70 hover:text-accent-foreground'
                                  )}
                                >
                                  {isSubSelected ? (
                                    <Check className="w-3.5 h-3.5 text-primary dark:text-secondary shrink-0" />
                                  ) : (
                                    <CornerDownRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                                  )}
                                  <span className="truncate">{sub.name}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Nested Subcategory Flyout on Desktop Hover */}
              {menuPosition.canShowSideFlyout &&
                activeHoveredParent &&
                (activeHoveredParent.children?.length ?? 0) > 0 && (
                  <div
                    className={cn(
                      'absolute top-0 w-56 z-[101]',
                      menuPosition.openSubmenuLeft ? 'right-full pr-1.5' : 'left-full pl-1.5'
                    )}
                  >
                    <div className="rounded-xl border border-border bg-popover text-popover-foreground shadow-lg py-1.5 max-h-64 overflow-y-auto">
                      <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground border-b border-border/60 mb-1">
                        {activeHoveredParent.name} Subcategories
                      </div>
                      {(activeHoveredParent.children ?? []).map((sub) => {
                        const isSubSelected = Number(value) === Number(sub.id);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleSelect(sub.id)}
                            className={cn(
                              'w-full px-3 py-2 text-xs flex items-center gap-2 text-left cursor-pointer transition-colors',
                              isSubSelected
                                ? 'bg-accent text-accent-foreground font-semibold'
                                : 'hover:bg-accent/70 hover:text-accent-foreground'
                            )}
                          >
                            {isSubSelected ? (
                              <Check className="w-3.5 h-3.5 text-primary dark:text-secondary shrink-0" />
                            ) : (
                              <span className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="truncate">{sub.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
