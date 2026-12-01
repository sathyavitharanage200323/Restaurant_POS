import chickenFriedRice from '../../../assets/food/chicken-fried-rice.jpg'
import kottu from '../../../assets/food/seafood-cheese-kottu.jpg'
import chickenBiriyani from '../../../assets/food/chicken-biriyani.jpg'
import fishRoll from '../../../assets/food/fish-roll.jpg'
import icedCoffee from '../../../assets/food/spiced-iced-coffee.jpg'
import muttonBiriyani from '../../../assets/food/mutton-dum-biriyani.jpg'
import chickenIngredient from '../../../assets/food/chicken-ingredient.jpg'
import cheeseIngredient from '../../../assets/food/cheese-ingredient.jpg'
import riceIngredient from '../../../assets/food/basmati-rice-ingredient.jpg'

import type {
  DateRangeKey,
  FeaturedItem,
  KpiMetric,
  LowStockItem,
  OrderStatusSlice,
  PaymentSlice,
  SalesPoint,
  TableStatus,
  TopSellingItem,
  Transaction,
} from '../types'

/** All figures below are demonstration data. They are not linked to SQLite or real billing. */
export const DEMO_TOTAL_COLLECTED = 125450

export const DEMO_KPIS: KpiMetric[] = [
  {
    key: 'sales',
    title: "Today's Sales",
    value: 'Rs. 125,450.00',
    caption: 'Demo total across all payment methods',
    change: '+12.8%',
    trend: [38, 44, 41, 56, 62, 74, 86],
    icon: 'cash',
  },
  {
    key: 'orders',
    title: 'Total Orders',
    value: '348',
    caption: 'Demo orders for the selected range',
    change: '+8.4%',
    trend: [42, 48, 46, 53, 58, 64, 72],
    icon: 'receipt',
  },
  {
    key: 'aov',
    title: 'Average Order Value',
    value: 'Rs. 360.49',
    caption: 'Demo sales divided by demo orders',
    change: '+3.1%',
    trend: [52, 50, 54, 53, 57, 56, 60],
    icon: 'chart',
  },
  {
    key: 'active',
    title: 'Active Orders',
    value: '42',
    caption: 'Demo live kitchen and service queue',
    change: '-4.2%',
    trend: [70, 66, 62, 58, 61, 55, 52],
    icon: 'activity',
  },
]

export const DEMO_SALES: Record<DateRangeKey, SalesPoint[]> = {
  today: [
    { label: '08:00', revenue: 8400, orders: 24, customers: 31 },
    { label: '10:00', revenue: 14200, orders: 39, customers: 46 },
    { label: '12:00', revenue: 28600, orders: 82, customers: 96 },
    { label: '14:00', revenue: 19800, orders: 57, customers: 64 },
    { label: '16:00', revenue: 16400, orders: 46, customers: 52 },
    { label: '18:00', revenue: 22100, orders: 63, customers: 71 },
    { label: '20:00', revenue: 15950, orders: 37, customers: 44 },
  ],
  '7d': [
    { label: 'Mon', revenue: 98600, orders: 286, customers: 318 },
    { label: 'Tue', revenue: 112400, orders: 312, customers: 356 },
    { label: 'Wed', revenue: 104800, orders: 298, customers: 337 },
    { label: 'Thu', revenue: 131200, orders: 371, customers: 418 },
    { label: 'Fri', revenue: 148900, orders: 422, customers: 486 },
    { label: 'Sat', revenue: 162700, orders: 461, customers: 529 },
    { label: 'Sun', revenue: 125450, orders: 348, customers: 402 },
  ],
  '30d': [
    { label: 'Week 1', revenue: 642800, orders: 1812, customers: 2046 },
    { label: 'Week 2', revenue: 718400, orders: 2036, customers: 2318 },
    { label: 'Week 3', revenue: 689200, orders: 1944, customers: 2201 },
    { label: 'Week 4', revenue: 776300, orders: 2182, customers: 2487 },
  ],
}

export const DEMO_ORDER_STATUS: OrderStatusSlice[] = [
  { key: 'new', label: 'New Orders', value: 18, color: 'var(--chart-1)' },
  { key: 'preparing', label: 'Preparing', value: 12, color: 'var(--chart-2)' },
  { key: 'ready', label: 'Ready', value: 7, color: 'var(--chart-3)' },
  { key: 'completed', label: 'Completed', value: 296, color: 'var(--chart-4)' },
  { key: 'cancelled', label: 'Cancelled', value: 15, color: 'var(--chart-5)' },
]

export const DEMO_TOP_SELLING: TopSellingItem[] = [
  {
    id: 'fried-rice',
    name: 'Chicken Fried Rice',
    image: chickenFriedRice,
    units: 128,
    revenue: 236800,
    performance: 18.4,
  },
  {
    id: 'kottu',
    name: 'Seafood Cheese Kottu',
    image: kottu,
    units: 96,
    revenue: 235200,
    performance: 14.2,
  },
  {
    id: 'biriyani',
    name: 'Chicken Biriyani',
    image: chickenBiriyani,
    units: 84,
    revenue: 260400,
    performance: 11.8,
  },
  {
    id: 'fish-roll',
    name: 'Fish Roll',
    image: fishRoll,
    units: 212,
    revenue: 67840,
    performance: 8.6,
  },
  {
    id: 'iced-coffee',
    name: 'Ceylon Spiced Iced Coffee',
    image: icedCoffee,
    units: 146,
    revenue: 124100,
    performance: 6.3,
  },
]

export const DEMO_PAYMENTS: PaymentSlice[] = [
  { key: 'cash', label: 'Cash', amount: 72761, percent: 58, color: 'var(--chart-1)' },
  { key: 'card', label: 'Card', amount: 30108, percent: 24, color: 'var(--chart-2)' },
  { key: 'lanka-qr', label: 'LankaQR', amount: 22581, percent: 18, color: 'var(--chart-4)' },
]

export const DEMO_TABLE_STATUS: TableStatus = {
  total: 24,
  available: 11,
  occupied: 9,
  reserved: 3,
  cleaning: 1,
}

export const DEMO_LOW_STOCK: LowStockItem[] = [
  {
    id: 'chicken',
    name: 'Chicken',
    image: chickenIngredient,
    quantity: '2.4 kg',
    minimum: '5.0 kg',
    status: 'Critical',
  },
  {
    id: 'cheese',
    name: 'Cheese',
    image: cheeseIngredient,
    quantity: '1.2 kg',
    minimum: '3.0 kg',
    status: 'Critical',
  },
  {
    id: 'rice',
    name: 'Basmati Rice',
    image: riceIngredient,
    quantity: '8.0 kg',
    minimum: '15.0 kg',
    status: 'Low',
  },
]

export const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: 'LS-1042',
    time: '20:14',
    orderType: 'Dine-In',
    cashier: 'K. Perera',
    amount: 4680,
    paymentMethod: 'LankaQR',
    status: 'Completed',
  },
  {
    id: 'LS-1041',
    time: '20:08',
    orderType: 'Takeaway',
    cashier: 'S. Silva',
    amount: 2450,
    paymentMethod: 'Cash',
    status: 'Completed',
  },
  {
    id: 'LS-1040',
    time: '19:56',
    orderType: 'Dine-In',
    cashier: 'K. Perera',
    amount: 3120,
    paymentMethod: 'Card',
    status: 'Preparing',
  },
  {
    id: 'LS-1039',
    time: '19:42',
    orderType: 'Delivery',
    cashier: 'N. Fernando',
    amount: 1850,
    paymentMethod: 'LankaQR',
    status: 'Completed',
  },
  {
    id: 'LS-1038',
    time: '19:31',
    orderType: 'Dine-In',
    cashier: 'S. Silva',
    amount: 3100,
    paymentMethod: 'Card',
    status: 'Cancelled',
  },
  {
    id: 'LS-1037',
    time: '19:18',
    orderType: 'Express Bar',
    cashier: 'K. Perera',
    amount: 850,
    paymentMethod: 'Cash',
    status: 'Refunded',
  },
]

export const DEMO_FEATURED_ITEMS: FeaturedItem[] = [
  {
    id: 'signature-kottu',
    name: 'Seafood Cheese Kottu',
    description: 'Chopped roti, prawns, calamari and melted cheese with Chef’s spice blend.',
    price: 2450,
    image: kottu,
    tag: "Today's Special",
  },
  {
    id: 'dum-biriyani',
    name: 'Mutton Dum Biriyani',
    description: 'Slow-cooked mutton, basmati rice, fried shallots and aromatic spices.',
    price: 3100,
    image: muttonBiriyani,
    tag: "Chef's Pick",
  },
  {
    id: 'spiced-coffee',
    name: 'Ceylon Spiced Iced Coffee',
    description: 'Cold brewed coffee with cinnamon, cardamom and creamy milk.',
    price: 850,
    image: icedCoffee,
    tag: 'Artisan Drink',
  },
]
