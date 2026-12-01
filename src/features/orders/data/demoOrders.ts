import { DEMO_CONFIG, PRODUCTS, QUICK_SERVE_ITEMS } from '../../pos/data/sampleData'
import type { OrderLine, OrderRecord, OrderTotals } from '../types'

/** Clearly labelled preview records. These are not linked to SQLite or real billing. */
function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function productLine(id: string, quantity: number, modifier?: string): OrderLine {
  const product = PRODUCTS.find((item) => item.id === id)
  if (!product) throw new Error(`Unknown demo product: ${id}`)
  return {
    id: product.id,
    name: product.name,
    image: product.image,
    unitPrice: product.price,
    quantity,
    modifier,
  }
}

function quickLine(id: string, quantity: number): OrderLine {
  const item = QUICK_SERVE_ITEMS.find((quickItem) => quickItem.id === id)
  if (!item) throw new Error(`Unknown demo quick item: ${id}`)
  return {
    id: item.id,
    name: item.name,
    image: item.image,
    unitPrice: item.price,
    quantity,
  }
}

function totals(lines: OrderLine[]): OrderTotals {
  const subtotal = round2(
    lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0),
  )
  const serviceCharge = round2(subtotal * DEMO_CONFIG.serviceChargeRate)
  const governmentTax = round2(subtotal * DEMO_CONFIG.governmentTaxRate)
  const discount = round2(subtotal * DEMO_CONFIG.loyaltyRewardRate)
  const payable = round2(subtotal + serviceCharge + governmentTax - discount)
  return { subtotal, serviceCharge, governmentTax, discount, payable }
}

function order(
  record: Omit<OrderRecord, 'totals'> & { lines: OrderLine[] },
): OrderRecord {
  return { ...record, totals: totals(record.lines) }
}

export const DEMO_ORDERS: OrderRecord[] = [
  order({
    id: 'LS-1042',
    time: '20:14',
    customer: 'Table 04',
    table: 'T-04',
    orderType: 'Dine-In',
    cashier: 'K. Perera',
    paymentMethod: 'LankaQR',
    status: 'New',
    lines: [
      productLine('seafood-cheese-kottu', 1, 'Extra cheese'),
      quickLine('ginger-beer', 2),
    ],
  }),
  order({
    id: 'LS-1041',
    time: '20:08',
    customer: 'Walk-in',
    table: 'Counter',
    orderType: 'Takeaway',
    cashier: 'S. Silva',
    paymentMethod: 'Cash',
    status: 'Preparing',
    lines: [productLine('seafood-cheese-kottu', 1)],
  }),
  order({
    id: 'LS-1040',
    time: '19:56',
    customer: 'Table 09',
    table: 'T-09',
    orderType: 'Dine-In',
    cashier: 'K. Perera',
    paymentMethod: 'Card',
    status: 'Ready',
    lines: [
      productLine('mutton-dum-biriyani', 1, 'Extra gravy'),
      quickLine('plain-tea', 1),
    ],
  }),
  order({
    id: 'LS-1039',
    time: '19:42',
    customer: 'Nimal Perera',
    table: 'Delivery',
    orderType: 'Delivery',
    cashier: 'N. Fernando',
    paymentMethod: 'LankaQR',
    status: 'Completed',
    lines: [productLine('chicken-fried-rice-combo', 1)],
  }),
  order({
    id: 'LS-1038',
    time: '19:31',
    customer: 'Table 02',
    table: 'T-02',
    orderType: 'Dine-In',
    cashier: 'S. Silva',
    paymentMethod: 'Card',
    status: 'Cancelled',
    lines: [productLine('mutton-dum-biriyani', 1)],
    note: 'Guest cancelled after order was placed.',
  }),
  order({
    id: 'LS-1037',
    time: '19:18',
    customer: 'Bar Seat 02',
    table: 'EB-02',
    orderType: 'Express Bar',
    cashier: 'K. Perera',
    paymentMethod: 'Cash',
    status: 'Refunded',
    lines: [quickLine('fish-roll', 2), quickLine('ginger-beer', 1)],
    note: 'Item was unavailable; payment returned.',
  }),
  order({
    id: 'LS-1036',
    time: '19:04',
    customer: 'Table 11',
    table: 'T-11',
    orderType: 'Dine-In',
    cashier: 'N. Fernando',
    paymentMethod: 'Cash',
    status: 'New',
    lines: [
      productLine('devilled-negombo-prawns', 1, 'Extra chilli'),
      productLine('chicken-fried-rice-combo', 1),
    ],
  }),
  order({
    id: 'LS-1035',
    time: '18:52',
    customer: 'Walk-in',
    table: 'Counter',
    orderType: 'Takeaway',
    cashier: 'S. Silva',
    paymentMethod: 'Card',
    status: 'Preparing',
    lines: [quickLine('mutton-roll', 2), quickLine('plain-tea', 2)],
  }),
  order({
    id: 'LS-1034',
    time: '18:37',
    customer: 'Table 06',
    table: 'T-06',
    orderType: 'Dine-In',
    cashier: 'K. Perera',
    paymentMethod: 'LankaQR',
    status: 'Ready',
    lines: [
      productLine('steamed-kithul-wattalappam', 2),
      productLine('ceylon-spiced-iced-coffee', 2, 'Less sugar'),
    ],
  }),
  order({
    id: 'LS-1033',
    time: '18:21',
    customer: 'Ruwan Silva',
    table: 'Delivery',
    orderType: 'Delivery',
    cashier: 'N. Fernando',
    paymentMethod: 'Cash',
    status: 'Completed',
    lines: [productLine('mutton-dum-biriyani', 2), quickLine('ginger-beer', 2)],
  }),
  order({
    id: 'LS-1032',
    time: '18:05',
    customer: 'Bar Seat 05',
    table: 'EB-05',
    orderType: 'Express Bar',
    cashier: 'S. Silva',
    paymentMethod: 'LankaQR',
    status: 'Completed',
    lines: [quickLine('fish-roll', 1), quickLine('plain-tea', 1)],
  }),
  order({
    id: 'LS-1031',
    time: '17:48',
    customer: 'Table 01',
    table: 'T-01',
    orderType: 'Dine-In',
    cashier: 'K. Perera',
    paymentMethod: 'Card',
    status: 'Completed',
    lines: [
      productLine('devilled-negombo-prawns', 1),
      productLine('seafood-cheese-kottu', 1, 'Extra spicy'),
      productLine('ceylon-spiced-iced-coffee', 1),
    ],
  }),
]
