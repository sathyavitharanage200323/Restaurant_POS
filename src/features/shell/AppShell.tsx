import { useCallback, useMemo, useState } from 'react'

import { AppIcon } from '../../components/common/AppIcon'
import { DashboardPage } from '../dashboard/DashboardPage'
import { OrdersPage } from '../orders/OrdersPage'
import { POSPage } from '../pos/POSPage'
import { useAuth } from '../../hooks/useAuth'
import { useFeatureFlags } from '../../hooks/useFeatureFlags'
import { AppSidebar } from './components/AppSidebar'
import { ComingSoonPage } from './components/ComingSoonPage'
import { TopNavigation } from './components/TopNavigation'
import { useAppSettings } from './hooks/useAppSettings'
import { getVisibleNavigation, type AppView } from './navigation'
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

export function AppShell() {
  const { token, identity, logout } = useAuth()
  const { isEnabled } = useFeatureFlags(token)
  const { settings } = useAppSettings(token)

  const [view, setView] = useState<AppView>('dashboard')
  const [activeModule, setActiveModule] = useState<string | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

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

  const navigate = useCallback((nextView: AppView, module?: string) => {
    setView(nextView)
    setActiveModule(module ?? null)
  }, [])

  const dashboardAllowed = effectiveIsEnabled('dashboard') && permissions.includes('dashboard.view')
  const ordersAllowed = effectiveIsEnabled('orders') && permissions.includes('orders.view')
  const restrictedDashboard = !dashboardAllowed && view === 'dashboard'
  const restrictedOrders = !ordersAllowed && view === 'orders'
  const resolvedView: AppView = restrictedDashboard || restrictedOrders ? 'coming-soon' : view
  const resolvedModule = restrictedDashboard
    ? 'Dashboard'
    : restrictedOrders
      ? 'Orders'
      : activeModule ?? 'Selected Module'

  return (
    <div className={`shell-app${resolvedView === 'pos' ? ' has-pos-view' : ''}`}>
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
        groups={groups}
        activeView={resolvedView}
        activeModule={activeModule}
        onNavigate={navigate}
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
          collapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
          identity={identity}
          settings={settings}
          multiBranchEnabled={effectiveIsEnabled('multi_branch')}
          onLogout={() => void logout()}
        />

        <main className={`shell-content${view === 'pos' ? ' is-pos' : ''}`}>
          {resolvedView === 'dashboard' ? (
            <DashboardPage
              identity={identity}
              settings={settings}
              isEnabled={effectiveIsEnabled}
              permissions={permissions}
              onNavigate={navigate}
            />
          ) : resolvedView === 'pos' ? (
            <POSPage />
          ) : resolvedView === 'orders' ? (
            <OrdersPage
              focusOrderId={restrictedOrders ? undefined : activeModule ?? undefined}
              onNavigate={navigate}
            />
          ) : (
            <ComingSoonPage
              module={resolvedModule}
              restricted={restrictedDashboard}
              onBack={() => navigate('dashboard')}
            />
          )}
        </main>
      </div>
    </div>
  )
}
