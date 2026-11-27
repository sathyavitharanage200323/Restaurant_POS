import { FeatureGate } from '../../components/common/FeatureGate'
import type { AuthIdentity } from '../../types/electron-api'
import { settingString } from '../shell/hooks/useAppSettings'
import type { AppView } from '../shell/navigation'
import {
  DashboardHeader,
  DemoBadge,
  FeaturedMenuItem,
  KpiCard,
  LowStockAlerts,
  OrderStatusChart,
  PaymentBreakdown,
  QuickActionsPanel,
  RecentTransactions,
  SalesOverview,
  TableStatusPanel,
  TopSellingItems,
} from './components'
import { DEMO_KPIS } from './data/demoData'
import { useDashboardState } from './hooks/useDashboardState'
import './dashboard.css'

interface DashboardPageProps {
  identity: AuthIdentity | null
  settings: Record<string, unknown>
  isEnabled: (key: string) => boolean
  permissions: string[]
  onNavigate: (view: AppView, module?: string) => void
}

export function DashboardPage({
  identity,
  settings,
  isEnabled,
  permissions,
  onNavigate,
}: DashboardPageProps) {
  const state = useDashboardState()
  const restaurantName = settingString(settings, 'restaurant.name', 'LankaServe RMS')
  const timezone = settingString(settings, 'localization.timezone', 'Asia/Colombo')

  return (
    <div className="dash-page">
      <DashboardHeader
        identity={identity}
        restaurantName={restaurantName}
        timezone={timezone}
        dateRange={state.dateRange}
        onDateRangeChange={state.setDateRange}
        now={state.now}
        lastRefreshed={state.lastRefreshed}
        onRefresh={state.refresh}
      />

      <div className="dash-notice">
        <DemoBadge label="Preview metrics" />
        <span>
          All figures on this dashboard are demonstration data. Real reporting is not connected yet.
        </span>
      </div>

      <section className="dash-kpi-grid" aria-label="Key performance indicators">
        {DEMO_KPIS.map((metric) => (
          <KpiCard key={metric.key} metric={metric} />
        ))}
      </section>

      <section className="dash-analytics-grid">
        <SalesOverview
          points={state.salesPoints}
          metric={state.metric}
          onMetricChange={state.setMetric}
          dateRange={state.dateRange}
        />
        <OrderStatusChart />
      </section>

      <section className="dash-operations-grid">
        <QuickActionsPanel
          isEnabled={isEnabled}
          permissions={permissions}
          onNavigate={onNavigate}
        />
        <TopSellingItems />
        <PaymentBreakdown />
      </section>

      <section className="dash-detail-grid">
        <FeatureGate featureKey="tables" isEnabled={isEnabled}>
          {permissions.includes('tables.view') ? <TableStatusPanel /> : null}
        </FeatureGate>

        <FeatureGate featureKey="inventory" isEnabled={isEnabled}>
          {permissions.includes('inventory.view') ? (
            <LowStockAlerts
              onViewAll={() => onNavigate('coming-soon', 'Inventory')}
            />
          ) : null}
        </FeatureGate>

        <FeaturedMenuItem
          item={state.featuredItem}
          onPrevious={state.previousFeature}
          onNext={state.nextFeature}
        />
      </section>

      <RecentTransactions
        onViewAll={() => onNavigate('coming-soon', 'Reports & Analytics')}
        onTransactionClick={(id) => onNavigate('coming-soon', `Order ${id}`)}
      />
    </div>
  )
}
