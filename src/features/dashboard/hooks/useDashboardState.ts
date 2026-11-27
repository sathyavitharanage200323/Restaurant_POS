import { useCallback, useMemo, useState } from 'react'

import { DEMO_FEATURED_ITEMS, DEMO_SALES } from '../data/demoData'
import type { ChartMetric, DateRangeKey } from '../types'

export function useDashboardState() {
  const [dateRange, setDateRange] = useState<DateRangeKey>('today')
  const [metric, setMetric] = useState<ChartMetric>('revenue')
  const [featuredIndex, setFeaturedIndex] = useState(0)
  const [lastRefreshed, setLastRefreshed] = useState(() => new Date())
  const [now, setNow] = useState(() => new Date())
  const [refreshCount, setRefreshCount] = useState(0)

  const salesPoints = useMemo(() => DEMO_SALES[dateRange], [dateRange])
  const featuredItems = DEMO_FEATURED_ITEMS

  const refresh = useCallback(() => {
    const refreshedAt = new Date()
    setLastRefreshed(refreshedAt)
    setNow(refreshedAt)
    setRefreshCount((count) => count + 1)
  }, [])

  const nextFeature = useCallback(() => {
    setFeaturedIndex((index) => (index + 1) % DEMO_FEATURED_ITEMS.length)
  }, [])

  const previousFeature = useCallback(() => {
    setFeaturedIndex((index) =>
      index === 0 ? DEMO_FEATURED_ITEMS.length - 1 : index - 1,
    )
  }, [])

  return {
    dateRange,
    setDateRange,
    metric,
    setMetric,
    salesPoints,
    featuredIndex,
    featuredItem: featuredItems[featuredIndex],
    nextFeature,
    previousFeature,
    lastRefreshed,
    now,
    refreshCount,
    refresh,
  }
}
