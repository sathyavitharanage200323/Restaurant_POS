import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useFeatureFlags } from '../../hooks/useFeatureFlags'
import { CustomersPage } from '../customers/CustomersPage'
import { DashboardPage } from '../dashboard/DashboardPage'
import { InventoryPage } from '../inventory/InventoryPage'
import { OrdersPage } from '../orders/OrdersPage'
import { POSPage } from '../pos/POSPage'
import { ProductsPage } from '../products/ProductsPage'
import { ReportsPage } from '../reports/ReportsPage'
import { SettingsPage } from '../settings/SettingsPage'
import { TablesPage } from '../tables/TablesPage'
import { AppSidebar } from './components/AppSidebar'
import { ComingSoonPage } from './components/ComingSoonPage'
import { SignInDialog } from './components/SignInDialog'
import { TopNavigation } from './components/TopNavigation'
import { useAppSettings } from './hooks/useAppSettings'
import {
  getVisibleNavigation,
  pathForView,
  resolveRoute,
  type AppView,
} from './navigation'
import './shell.css'

/** Preview permissions used only when there is no authenticated session. */
const DEMO_PERMISSIONS = [
  'dashboard.view',
  'pos.access',
  'orders.view',
  'tables.view',
  'kitchen.view',
  'menu.view',
  'inventory.view',
  'suppliers.view',
  'customers.view',
  'cash.view',
  'reports.view',
  'users.view',
  'settings.view',
]

const SIDEBAR_STORAGE_KEY = 'lankaserve.sidebar.expanded'

function readSidebarPreference(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function AppShell() {
  const { token, identity, error: authError, login, setupOwner, logout } = useAuth()
  const { isEnabled } = useFeatureFlags(token)
  const { settings } = useAppSettings(token)
  const location = useLocation()
  const routerNavigate = useNavigate()

  const locationKey = `${location.pathname}${location.search}`
  const [preferredSidebarExpanded, setPreferredSidebarExpanded] = useState(readSidebarPreference)
  const [sidebarExpanded, setSidebarExpanded] = useState(false)
  const [mobileNav, setMobileNav] = useState(() => ({ key: locationKey, open: false }))
  const [signInOpen, setSignInOpen] = useState(false)
  const [authBusy, setAuthBusy] = useState(false)

  const demoMode = token === null || identity === null
  const effectiveIsEnabled = useCallback(
    (key: string) => (demoMode ? true : isEnabled(key)),
    [demoMode, isEnabled],
  )
  const permissions = demoMode ? DEMO_PERMISSIONS : identity.permissions
  const groups = useMemo(
    () => getVisibleNavigation(effectiveIsEnabled, permissions),
    [effectiveIsEnabled, permissions],
  )

  const mobileNavOpen = mobileNav.key === locationKey && mobileNav.open
  const closeMobileNav = useCallback(() => {
    setMobileNav({ key: locationKey, open: false })
  }, [locationKey])
  const toggleMobileNav = useCallback(() => {
    setMobileNav((current) => ({
      key: locationKey,
      open: !(current.key === locationKey && current.open),
    }))
  }, [locationKey])

  const toggleSidebar = useCallback(() => {
    setSidebarExpanded((expanded) => {
      const next = !expanded
      setPreferredSidebarExpanded(next)
      return next
    })
  }, [])

  const route = useMemo(
    () => resolveRoute(location.pathname, location.search),
    [location.pathname, location.search],
  )

  // Collapse the sidebar on navigation, adjusting state during render instead of in an effect.
  const [sidebarLocationKey, setSidebarLocationKey] = useState(locationKey)
  if (sidebarLocationKey !== locationKey) {
    setSidebarLocationKey(locationKey)
    setSidebarExpanded(false)
  }

  const navigate = useCallback(
    (view: AppView, module?: string) => {
      routerNavigate(pathForView(view, module))
    },
    [routerNavigate],
  )

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(preferredSidebarExpanded))
    } catch {
      // Storage may be unavailable in restricted desktop contexts.
    }
  }, [preferredSidebarExpanded])

  const dashboardAllowed = effectiveIsEnabled('dashboard') && permissions.includes('dashboard.view')
  const ordersAllowed = effectiveIsEnabled('orders') && permissions.includes('orders.view')
  const tablesAllowed = effectiveIsEnabled('tables') && permissions.includes('tables.view')
  const productsAllowed = effectiveIsEnabled('menu_management') && permissions.includes('menu.view')
  const customersAllowed = effectiveIsEnabled('customers') && permissions.includes('customers.view')
  const inventoryAllowed = effectiveIsEnabled('inventory') && permissions.includes('inventory.view')
  const reportsAllowed = effectiveIsEnabled('reports_analytics') && permissions.includes('reports.view')
  const settingsAllowed = effectiveIsEnabled('settings') && permissions.includes('settings.view')

  const restrictedDashboard = route.view === 'dashboard' && !dashboardAllowed
  const restrictedOrders = route.view === 'orders' && !ordersAllowed
  const restrictedTables = route.view === 'tables' && !tablesAllowed
  const restrictedProducts = route.view === 'products' && !productsAllowed
  const restrictedCustomers = route.view === 'customers' && !customersAllowed
  const restrictedInventory = route.view === 'inventory' && !inventoryAllowed
  const restrictedReports = route.view === 'reports' && !reportsAllowed
  const restrictedSettings = route.view === 'settings' && !settingsAllowed
  const restricted =
    restrictedDashboard ||
    restrictedOrders ||
    restrictedTables ||
    restrictedProducts ||
    restrictedCustomers ||
    restrictedInventory ||
    restrictedReports ||
    restrictedSettings
  const resolvedView: AppView = restricted ? 'coming-soon' : route.view
  const restrictedModule = restrictedDashboard
    ? 'Dashboard'
    : restrictedOrders
      ? 'Orders'
      : restrictedTables
        ? 'Tables & Floor Plan'
        : restrictedProducts
          ? 'Menu Management'
          : restrictedCustomers
            ? 'Customers'
            : restrictedInventory
              ? 'Inventory / Stock'
              : restrictedReports
                ? 'Reports & Analytics'
                : restrictedSettings
                  ? 'Settings'
                  : null
  const resolvedModule = restrictedModule ?? route.module ?? 'Selected Module'

  const handleLogin = useCallback(
    async (username: string, password: string) => {
      setAuthBusy(true)
      try {
        await login(username, password)
      } finally {
        setAuthBusy(false)
      }
    },
    [login],
  )

  const handleSetup = useCallback(
    async (input: { username: string; fullName: string; password: string }) => {
      setAuthBusy(true)
      try {
        await setupOwner(input)
      } finally {
        setAuthBusy(false)
      }
    },
    [setupOwner],
  )

  const comingSoonPage = (
    <ComingSoonPage
      module={resolvedModule}
      restricted={restricted}
      onBack={() => navigate('dashboard')}
    />
  )

  const dashboardPage = dashboardAllowed ? (
    <DashboardPage
      identity={identity}
      settings={settings}
      isEnabled={effectiveIsEnabled}
      permissions={permissions}
      onNavigate={navigate}
    />
  ) : (
    comingSoonPage
  )

  const posPage = <POSPage token={token} settings={settings} />

  const ordersPage = ordersAllowed ? (
    <OrdersPage focusOrderId={route.orderId ?? null} onNavigate={navigate} />
  ) : (
    comingSoonPage
  )

  const tablesPage = tablesAllowed ? (
    <TablesPage
      token={token}
      identity={identity}
      onNavigate={navigate}
      onRequestSignIn={() => setSignInOpen(true)}
      initialStatus={route.tableStatus}
      focusReservations={route.focusReservations}
      timersEnabled={effectiveIsEnabled('table_timers')}
      minChargeEnabled={effectiveIsEnabled('table_min_charge')}
    />
  ) : (
    comingSoonPage
  )

  const productsPage = productsAllowed ? <ProductsPage /> : comingSoonPage

  const customersPage = customersAllowed ? (
    <CustomersPage token={token} identity={identity} onNavigate={navigate} />
  ) : (
    comingSoonPage
  )

  const inventoryPage = inventoryAllowed ? (
    <InventoryPage token={token} identity={identity} />
  ) : (
    comingSoonPage
  )

  const reportsPage = reportsAllowed ? (
    <ReportsPage token={token} identity={identity} />
  ) : (
    comingSoonPage
  )

  const settingsPage = settingsAllowed ? (
    <SettingsPage token={token} identity={identity} />
  ) : (
    comingSoonPage
  )

  return (
    <div className={`shell-app${resolvedView === 'pos' ? ' has-pos-view' : ''}`}>
      {mobileNavOpen ? (
        <button
          type="button"
          className="shell-nav-scrim"
          onClick={closeMobileNav}
          aria-label="Close navigation"
        />
      ) : null}

      <AppSidebar
        groups={groups}
        currentPath={location.pathname}
        expanded={sidebarExpanded}
        mobileOpen={mobileNavOpen}
        onToggleExpanded={toggleSidebar}
        onCloseMobile={closeMobileNav}
      />

      <div className="shell-main">
        <TopNavigation
          collapsed={!sidebarExpanded}
          onToggleSidebar={toggleSidebar}
          mobileNavOpen={mobileNavOpen}
          onToggleMobileNav={toggleMobileNav}
          identity={identity}
          settings={settings}
          multiBranchEnabled={effectiveIsEnabled('multi_branch')}
          onLogout={() => void logout()}
          onSignIn={() => setSignInOpen(true)}
        />

        <main
          key={locationKey}
          className={`shell-content${resolvedView === 'pos' ? ' is-pos' : ''}${resolvedView === 'tables' ? ' is-tables' : ''}${resolvedView === 'products' ? ' is-products' : ''}${resolvedView === 'customers' ? ' is-customers' : ''}${resolvedView === 'inventory' ? ' is-inventory' : ''}${resolvedView === 'reports' ? ' is-reports' : ''}${resolvedView === 'settings' ? ' is-settings' : ''}`}
        >
          <div className="shell-page-transition">
            <Routes location={location}>
              <Route path="/" element={dashboardPage} />
              <Route path="/dashboard" element={dashboardPage} />
              <Route path="/pos" element={posPage} />
              <Route path="/orders" element={ordersPage} />
              <Route path="/orders/:orderId" element={ordersPage} />
              <Route path="/products" element={productsPage} />
              <Route path="/customers" element={customersPage} />
              <Route path="/inventory" element={inventoryPage} />
              <Route path="/reports" element={reportsPage} />
              <Route path="/settings" element={settingsPage} />
              <Route path="/tables" element={tablesPage} />
              <Route path="/tables/reservations" element={tablesPage} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>

      {signInOpen ? (
        <SignInDialog
          error={authError}
          busy={authBusy}
          onLogin={handleLogin}
          onSetup={handleSetup}
          onClose={() => setSignInOpen(false)}
        />
      ) : null}
    </div>
  )
}
