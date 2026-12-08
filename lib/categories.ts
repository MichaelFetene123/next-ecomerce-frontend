import { Category } from '@/types/catalog';

const ADMIN_CATEGORIES_EXPANDED_STORAGE_KEY = 'admin_categories_expanded_parents';

export function getAdminCategoryExpandedState(): Record<number, boolean> {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const saved = window.sessionStorage.getItem(ADMIN_CATEGORIES_EXPANDED_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<number, boolean>;
      }
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  return {};
}

export function setAdminCategoryExpandedState(state: Record<number, boolean>): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.setItem(ADMIN_CATEGORIES_EXPANDED_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function clearAdminCategoryExpandedState(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.removeItem(ADMIN_CATEGORIES_EXPANDED_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export interface FlattenedCategoryOption {
  id: number;
  label: string;
  category: Category;
  parent?: Category;
}

/**
 * Flatten a nested category tree (parents with `children`) into display options
 * such as "Parent > Subcategory", along with a flat Category[] for ID lookups.
 */
export function flattenCategoryTree(categories: Category[]): {
  options: FlattenedCategoryOption[];
  flatCategories: Category[];
} {
  const options: FlattenedCategoryOption[] = [];
  const flatCategories: Category[] = [];
  const seenIds = new Set<number>();

  const visit = (nodes: Category[], prefix: string[], parent?: Category) => {
    for (const node of nodes) {
      if (seenIds.has(node.id)) {
        continue;
      }
      seenIds.add(node.id);

      const path = [...prefix, node.name];
      const normalizedNode: Category =
        parent && !node.parent ? { ...node, parent } : node;

      flatCategories.push(normalizedNode);
      options.push({
        id: node.id,
        label: path.join(' > '),
        category: normalizedNode,
        parent,
      });

      if (Array.isArray(node.children) && node.children.length > 0) {
        visit(node.children, path, normalizedNode);
      }
    }
  };

  visit(categories, []);

  return { options, flatCategories };
}
