import { Attribute, Category } from '@/types/catalog';

interface CategoryAttributeGroup {
  keywords: string[];
  attributeSlugs: string[];
}

const CATEGORY_ATTRIBUTE_GROUPS: CategoryAttributeGroup[] = [
  {
    keywords: ['perfume', 'fragrance', 'parfum', 'oud', 'mist', 'scent', 'cologne'],
    attributeSlugs: ['bottle-volume', 'packaging', 'scent-family', 'concentration', 'gender'],
  },
  {
    keywords: ['bra', 'bralette', 'intimate', 'lingerie', 'underwear'],
    attributeSlugs: ['band-size', 'cup-size', 'color', 'underwire-type', 'padding-level', 'strap-style', 'material'],
  },
  {
    keywords: ['bikini', 'swim'],
    attributeSlugs: ['top-size', 'bottom-size', 'color', 'style', 'coverage', 'padding', 'material'],
  },
  {
    keywords: ['shoe', 'footwear', 'boot', 'heel', 'sneaker', 'sandal'],
    attributeSlugs: ['shoe-size', 'width', 'color', 'heel-height', 'closure-type', 'upper-material'],
  },
  {
    keywords: ['dress', 'gown'],
    attributeSlugs: ['size', 'color', 'length', 'fit', 'sleeve-style', 'neckline', 'fabric'],
  },
  {
    keywords: ['t-shirt', 'tshirt', 'tee', 'shirt'],
    attributeSlugs: ['size', 'color', 'fit', 'sleeve-length', 'neckline', 'fabric'],
  },
  {
    keywords: ['pant', 'trouser', 'jean', 'denim', 'legging', 'apparel', 'clothing'],
    attributeSlugs: ['waist-size', 'inseam-length', 'color', 'fit', 'rise', 'fabric-composition'],
  },
  {
    keywords: ['lipstick', 'makeup', 'lip', 'cosmetic', 'skincare', 'serum', 'cream', 'cleanser', 'glow', 'lotion', 'scrub', 'body-care', 'oil'],
    attributeSlugs: ['shade-color', 'finish', 'size', 'skin-type', 'coverage', 'formulation', 'waterproof'],
  },
];

/**
 * Resolve relevant attribute slugs for a selected product category (and its parent),
 * returning null when no specific category match exists so all attributes can be shown.
 */
export function getRelevantAttributeSlugsForCategory(
  category: Category | undefined,
  allCategories: Category[] = []
): string[] | null {
  if (!category) return null;

  const parent = category.parent ?? allCategories.find((c) => c.id === category.parent_id);
  const haystack = [category.slug, category.name, parent?.slug, parent?.name]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const group of CATEGORY_ATTRIBUTE_GROUPS) {
    if (group.keywords.some((kw) => haystack.includes(kw))) {
      return group.attributeSlugs;
    }
  }

  return null;
}

/**
 * Filter and order attributes for the selected category while always preserving
 * any attributes that already have selected values on the product.
 */
export function filterAttributesForCategory(
  attributes: Attribute[],
  selectedCategory: Category | undefined,
  allCategories: Category[],
  selectedValueIds: number[],
  showAll: boolean
): { visibleAttributes: Attribute[]; isFiltered: boolean } {
  if (showAll) {
    return { visibleAttributes: attributes, isFiltered: false };
  }

  const relevantSlugs = getRelevantAttributeSlugsForCategory(selectedCategory, allCategories);
  if (!relevantSlugs) {
    return { visibleAttributes: attributes, isFiltered: false };
  }

  const relevantSet = new Set(relevantSlugs);
  const filtered = attributes.filter((attr) => {
    if (relevantSet.has(attr.slug)) return true;
    return (attr.values ?? []).some((val) => selectedValueIds.includes(val.id));
  });

  if (filtered.length === 0) {
    return { visibleAttributes: attributes, isFiltered: false };
  }

  const orderIndex = new Map(relevantSlugs.map((slug, idx) => [slug, idx]));
  filtered.sort((a, b) => {
    const idxA = orderIndex.get(a.slug) ?? 999;
    const idxB = orderIndex.get(b.slug) ?? 999;
    return idxA - idxB;
  });

  return { visibleAttributes: filtered, isFiltered: true };
}
