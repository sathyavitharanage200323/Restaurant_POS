import type { AppIconName } from '../../components/common/AppIcon'

export type ChartMetric = 'revenue' | 'orders' | 'customers'
export type DateRangeKey = 'today' | '7d' | '30d'

export interface KpiMetric {
  key: string
  title: string
  value: string
  caption: string
  change: string
  trend: number[]
  icon: AppIconName
}

export interface SalesPoint {
  label: string
  revenue: number
  orders: number
  customers: number
}

export interface OrderStatusSlice {
  key: string
  label: string
  value: number
  color: string
}

export interface TopSellingItem {
  id: string
  name: string
  image: string
  units: number
  revenue: number
  performance: number
}

export interface PaymentSlice {
  key: string
  label: string
  amount: number
  percent: number
  color: string
}

export interface TableStatus {
  total: number
  available: number
  occupied: number
  reserved: number
  cleaning: number
}

export interface LowStockItem {
  id: string
  name: string
  image: string
  quantity: string
  minimum: string
  status: 'Critical' | 'Low'
}

export interface Transaction {
  id: string
  time: string
  orderType: string
  cashier: string
  amount: number
  paymentMethod: string
  status: 'Completed' | 'Preparing' | 'Cancelled' | 'Refunded'
}

export interface FeaturedItem {
  id: string
  name: string
  description: string
  price: number
  image: string
  tag: string
}
