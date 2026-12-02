import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'

import { AppIcon } from '../../components/common/AppIcon'
import { useAuth } from '../../hooks/useAuth'
import { useFeatureFlags } from '../../hooks/useFeatureFlags'
import { DashboardPage } from '../dashboard/DashboardPage'
import { OrdersPage } from '../orders/OrdersPage'
import { POSPage } from '../pos/POSPage'
import { ProductsPage } from '../products/ProductsPage'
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
  const [sidebarExpanded, setSidebarExpanded] = useState(readSidebarPreference)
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

  const route = useMemo(
    () => resolveRoute(location.pathname, location.search),
    [location.pathname, location.search],
  )

  const navigate = useCallback(
    (view: AppView, module?: string) => {
      routerNavigate(pathForView(view, module))
    },
    [routerNavigate],
  )

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarExpanded))
    } catch {
      // Storage may be unavailable in restricted desktop contexts.
    }
  }, [sidebarExpanded])

  const dashboardAllowed = effectiveIsEnabled('dashboard') && permissions.includes('dashboard.view')
  const ordersAllowed = effectiveIsEnabled('orders') && permissions.includes('orders.view')
  const tablesAllowed = effectiveIsEnabled('tables') && permissions.includes('tables.view')
  const productsAllowed = effectiveIsEnabled('menu_management') && permissions.includes('menu.view')

  const restrictedDashboard = route.view === 'dashboard' && !dashboardAllowed
  const restrictedOrders = route.view === 'orders' && !ordersAllowed
  const restrictedTables = route.view === 'tables' && !tablesAllowed
  const restrictedProducts = route.view === 'products' && !productsAllowed
  const restricted = restrictedDashboard || restrictedOrders || restrictedTables || restrictedProducts
  const resolvedView: AppView = restricted ? 'coming-soon' : route.view
  const restrictedModule = restrictedDashboard
    ? 'Dashboard'
    : restrictedOrders
      ? 'Orders'
      : restrictedTables
        ? 'Tables & Floor Plan'
        : restrictedProducts
          ? 'Menu Management'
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

  const posPage = <POSPage />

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

  const productsPage = productsAllowed ? (
    <ProductsPage
      onNavigate={(view) => navigate(view as AppView)}
    />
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
        onToggleExpanded={() => setSidebarExpanded((expanded) => !expanded)}
        onCloseMobile={closeMobileNav}
      />

      {resolvedView === 'pos' ? (
        <button
          type="button"
          className="shell-pos-logout"
          onClick={() => void logout()}
          title="Logout"
          aria-label="Logout"
        >
          <AppIcon name="logout" size={18} />
        </button>
      ) : null}

      <div className="shell-main">
        <TopNavigation
          collapsed={!sidebarExpanded}
          onToggleSidebar={() => setSidebarExpanded((expanded) => !expanded)}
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
          className={`shell-content${resolvedView === 'pos' ? ' is-pos' : ''}${resolvedView === 'tables' ? ' is-tables' : ''}${resolvedView === 'products' ? ' is-products' : ''}`}
        >
          <div className="shell-page-transition">
            <Routes location={location}>
              <Route path="/" element={dashboardPage} />
              <Route path="/dashboard" element={dashboardPage} />
              <Route path="/pos" element={posPage} />
              <Route path="/orders" element={ordersPage} />
              <Route path="/orders/:orderId" element={ordersPage} />
              <Route path="/products" element={productsPage} />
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
