import type { AppIconName } from '../../components/common/AppIcon'

export type AppView = 'dashboard' | 'pos' | 'coming-soon'

export interface NavigationItem {
  key: string
  label: string
  icon: AppIconName
  featureKey: string
  permission: string
  view: AppView
  module?: string
  badge?: number
  implemented: boolean
}

export interface NavigationGroup {
  key: string
  label: string
  items: NavigationItem[]
}

export const NAVIGATION_GROUPS: NavigationGroup[] = [
  {
    key: 'main',
    label: 'Main',
    items: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        icon: 'dashboard',
        featureKey: 'dashboard',
        permission: 'dashboard.view',
        view: 'dashboard',
        implemented: true,
      },
    ],
  },
  {
    key: 'operations',
    label: 'Operations',
    items: [
      {
        key: 'pos',
        label: 'POS Billing',
        icon: 'pos',
        featureKey: 'pos_billing',
        permission: 'pos.access',
        view: 'pos',
        implemented: true,
      },
      {
        key: 'orders',
        label: 'Orders',
        icon: 'orders',
        featureKey: 'orders',
        permission: 'orders.view',
        view: 'coming-soon',
        module: 'Orders',
        badge: 12,
        implemented: false,
      },
      {
        key: 'tables',
        label: 'Tables & Floor Plan',
        icon: 'tables',
        featureKey: 'tables',
        permission: 'tables.view',
        view: 'coming-soon',
        module: 'Tables & Floor Plan',
        implemented: false,
      },
      {
        key: 'kitchen',
        label: 'Kitchen KOT',
        icon: 'kitchen',
        featureKey: 'kitchen_kot',
        permission: 'kitchen.view',
        view: 'coming-soon',
        module: 'Kitchen KOT',
        badge: 8,
        implemented: false,
      },
    ],
  },
  {
    key: 'management',
    label: 'Management',
    items: [
      {
        key: 'menu',
        label: 'Menu Management',
        icon: 'menu',
        featureKey: 'menu_management',
        permission: 'menu.view',
        view: 'coming-soon',
        module: 'Menu Management',
        implemented: false,
      },
      {
        key: 'inventory',
        label: 'Inventory',
        icon: 'inventory',
        featureKey: 'inventory',
        permission: 'inventory.view',
        view: 'coming-soon',
        module: 'Inventory',
        badge: 3,
        implemented: false,
      },
      {
        key: 'suppliers',
        label: 'Suppliers',
        icon: 'suppliers',
        featureKey: 'suppliers',
        permission: 'suppliers.view',
        view: 'coming-soon',
        module: 'Suppliers',
        implemented: false,
      },
      {
        key: 'customers',
        label: 'Customers',
        icon: 'customers',
        featureKey: 'customers',
        permission: 'customers.view',
        view: 'coming-soon',
        module: 'Customers',
        implemented: false,
      },
    ],
  },
  {
    key: 'finance',
    label: 'Finance',
    items: [
      {
        key: 'cash',
        label: 'Cash Management',
        icon: 'cash',
        featureKey: 'cash_management',
        permission: 'cash.view',
        view: 'coming-soon',
        module: 'Cash Management',
        implemented: false,
      },
      {
        key: 'day-end',
        label: 'Day-End Closing',
        icon: 'dayEnd',
        featureKey: 'day_end_closing',
        permission: 'cash.view',
        view: 'coming-soon',
        module: 'Day-End Closing',
        implemented: false,
      },
      {
        key: 'reports',
        label: 'Reports & Analytics',
        icon: 'reports',
        featureKey: 'reports_analytics',
        permission: 'reports.view',
        view: 'coming-soon',
        module: 'Reports & Analytics',
        implemented: false,
      },
    ],
  },
  {
    key: 'configuration',
    label: 'Configuration',
    items: [
      {
        key: 'users',
        label: 'Users & Roles',
        icon: 'users',
        featureKey: 'rbac',
        permission: 'users.view',
        view: 'coming-soon',
        module: 'Users & Roles',
        implemented: false,
      },
      {
        key: 'settings',
        label: 'Settings',
        icon: 'settings',
        featureKey: 'settings',
        permission: 'settings.view',
        view: 'coming-soon',
        module: 'Settings',
        implemented: false,
      },
    ],
  },
]

export function isNavigationItemAllowed(
  item: NavigationItem,
  isEnabled: (key: string) => boolean,
  permissions: string[],
): boolean {
  return isEnabled(item.featureKey) && permissions.includes(item.permission)
}

export function getVisibleNavigation(
  isEnabled: (key: string) => boolean,
  permissions: string[],
): NavigationGroup[] {
  return NAVIGATION_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => isNavigationItemAllowed(item, isEnabled, permissions)),
  })).filter((group) => group.items.length > 0)
}
