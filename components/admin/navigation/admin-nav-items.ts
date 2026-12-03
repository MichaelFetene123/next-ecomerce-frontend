import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tags,
  ShoppingBag,
  Users,
  CreditCard,
  Image as ImageIcon,
  Settings,
  LucideIcon,
} from 'lucide-react';

export interface AdminNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  description?: string;
  exact?: boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    exact: true,
    description: 'System overview & real-time metrics',
  },
  {
    title: 'Products',
    href: '/admin/products',
    icon: Package,
    description: 'Catalog, pricing & inventory',
  },
  {
    title: 'Categories',
    href: '/admin/categories',
    icon: FolderTree,
    description: 'Taxonomy & category hierarchy',
  },
  {
    title: 'Variants & Attributes',
    href: '/admin/attributes',
    icon: Tags,
    description: 'Product attributes, option values & variations',
  },
  {
    title: 'Orders',
    href: '/admin/orders',
    icon: ShoppingBag,
    description: 'Customer purchases & fulfillment',
  },
  {
    title: 'Customers',
    href: '/admin/customers',
    icon: Users,
    description: 'Registered users & account activity',
  },
  {
    title: 'Payments',
    href: '/admin/payments',
    icon: CreditCard,
    description: 'Chapa gateway transactions & payouts',
  },
  {
    title: 'Homepage Images',
    href: '/admin/homepage-images',
    icon: ImageIcon,
    description: 'Hero banner & department section images',
  },
  {
    title: 'Settings',
    href: '/admin/settings/shipping',
    icon: Settings,
    description: 'Storefront shipping information & policies',
  },
];

const SEGMENT_LABELS: Record<string, string> = {
  settings: 'Settings',
  shipping: 'Shipping Information',
};

export function getAdminBreadcrumb(pathname: string): { label: string; href?: string }[] {
  const crumbs: { label: string; href?: string }[] = [{ label: 'Admin', href: '/admin' }];

  if (pathname === '/admin' || pathname === '/admin/') {
    return crumbs;
  }

  const parts = pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean);
  let currentPath = '/admin';

  parts.forEach((part, index) => {
    currentPath += `/${part}`;
    const matched = ADMIN_NAV_ITEMS.find((item) => item.href === currentPath);
    const isLast = index === parts.length - 1;

    crumbs.push({
      label:
        SEGMENT_LABELS[part] ??
        matched?.title ??
        part.charAt(0).toUpperCase() + part.slice(1),
      href: isLast ? undefined : currentPath,
    });
  });

  return crumbs;
}

