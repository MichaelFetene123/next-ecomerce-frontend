import { Category } from '@/types/catalog';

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
