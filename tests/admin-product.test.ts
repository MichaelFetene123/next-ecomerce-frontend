import { describe, it, expect } from "bun:test";
import {
  adminProductsQueryKey,
  adminProductDetailQueryKey,
} from "@/components/querykeys";
import { AdminProductFilterParams, Attribute, Category } from "@/types/catalog";
import { filterAttributesForCategory } from "@/lib/category-attributes";

describe("Admin Product Query Keys", () => {
  it("generates correct base admin products query key without params", () => {
    const key = adminProductsQueryKey();
    expect(key).toEqual(["admin", "products", undefined]);
  });

  it("generates correct admin products query key with filter params", () => {
    const filters: AdminProductFilterParams = {
      page: 2,
      search: "macbook",
      status: "active",
      category_id: 2,
    };
    const key = adminProductsQueryKey(filters);
    expect(key[0]).toBe("admin");
    expect(key[1]).toBe("products");
    expect(key[2]).toEqual(filters);
  });

  it("generates correct single product detail query key", () => {
    const key = adminProductDetailQueryKey(42);
    expect(key).toEqual(["admin", "products", "detail", "42"]);
  });
});

describe("Admin Product Payload Validation Logic", () => {
  it("validates required title and SKU fields", () => {
    const validate = (title: string, sku: string, price: number, stock: number) => {
      const errors: Record<string, string> = {};
      if (!title.trim()) errors.title = "Required";
      if (!sku.trim()) errors.sku = "Required";
      if (isNaN(price) || price < 0) errors.price = "Invalid";
      if (isNaN(stock) || stock < 0) errors.stock = "Invalid";
      return errors;
    };

    expect(Object.keys(validate("", "", -1, -5))).toEqual(["title", "sku", "price", "stock"]);
    expect(Object.keys(validate("MacBook", "MBP-16", 2499, 15))).toHaveLength(0);
  });

  it("normalizes SKU to uppercase trimmed string", () => {
    const normalizeSku = (sku: string) => sku.trim().toUpperCase();
    expect(normalizeSku(" mbp-16-m3 ")).toBe("MBP-16-M3");
  });
});

describe("Category Attribute Filtering (lib/category-attributes.ts)", () => {
  const ts = { created_at: "2026-01-01", updated_at: "2026-01-01" };

  const attributes: Attribute[] = [
    {
      id: 1,
      name: "Size",
      slug: "size",
      ...ts,
      values: [{ id: 101, attribute_id: 1, value: "Medium", slug: "medium", ...ts }],
    },
    {
      id: 2,
      name: "Color",
      slug: "color",
      ...ts,
      values: [{ id: 201, attribute_id: 2, value: "Black", slug: "black", ...ts }],
    },
    {
      id: 3,
      name: "Gender",
      slug: "gender",
      ...ts,
      values: [
        { id: 301, attribute_id: 3, value: "Women", slug: "women", ...ts },
        { id: 302, attribute_id: 3, value: "Unisex", slug: "unisex", ...ts },
      ],
    },
    {
      id: 4,
      name: "Band Size",
      slug: "band-size",
      ...ts,
      values: [{ id: 401, attribute_id: 4, value: "34", slug: "34", ...ts }],
    },
  ];

  it("does not match 'bra' inside 'Braided-Handle Crossbody Bag' and preserves Gender", () => {
    const bagCategory: Category = {
      id: 10,
      parent_id: 9,
      name: "Braided-Handle Crossbody Bag",
      slug: "braided-handle-crossbody-bag",
      description: null,
      image_path: null,
      is_active: true,
      sort_order: 1,
      ...ts,
      parent: {
        id: 9,
        parent_id: null,
        name: "Bags",
        slug: "bags",
        description: null,
        image_path: null,
        is_active: true,
        sort_order: 1,
        ...ts,
      },
    };

    const { visibleAttributes, isFiltered } = filterAttributesForCategory(
      attributes,
      bagCategory,
      [bagCategory],
      [],
      false
    );

    expect(isFiltered).toBe(false);
    expect(visibleAttributes.map((a) => a.slug)).toContain("gender");
  });

  it("includes Gender in tailored cosmetics and intimates groups", () => {
    const skincareCategory: Category = {
      id: 20,
      parent_id: null,
      name: "Skincare & Serums",
      slug: "skincare-serums",
      description: null,
      image_path: null,
      is_active: true,
      sort_order: 1,
      ...ts,
    };

    const { visibleAttributes, isFiltered } = filterAttributesForCategory(
      attributes,
      skincareCategory,
      [skincareCategory],
      [],
      false
    );

    expect(isFiltered).toBe(true);
    expect(visibleAttributes.map((a) => a.slug)).toContain("gender");
  });
});

