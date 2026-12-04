import { useCallback, useMemo, useState } from 'react'

import type { BillTotals, OrderLine, Product } from '../types'

export interface PosBillingConfig {
  taxEnabled: boolean
  taxRate: number // percent 0-100
  serviceChargeEnabled: boolean
  serviceChargeRate: number // percent 0-100
  cashRounding: 'none' | 'up' | 'down' | 'nearest'
  loyaltyRewardRate: number // decimal 0-1
}

const DEFAULT_BILLING: PosBillingConfig = {
  taxEnabled: true,
  taxRate: 8,
  serviceChargeEnabled: true,
  serviceChargeRate: 10,
  cashRounding: 'none',
  loyaltyRewardRate: 0,
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function applyCashRounding(value: number, mode: PosBillingConfig['cashRounding']): number {
  if (mode === 'up') return Math.ceil(value)
  if (mode === 'down') return Math.floor(value)
  if (mode === 'nearest') return Math.round(value)
  return round2(value)
}

function lineId(product: Product): string {
  return `${product.id}:${product.modifiers[0] ?? 'standard'}`
}

export function usePosOrder(billing?: Partial<PosBillingConfig>) {
  const [lines, setLines] = useState<OrderLine[]>([])
  const config: PosBillingConfig = { ...DEFAULT_BILLING, ...billing }

  const addProduct = useCallback((product: Product) => {
    const id = lineId(product)
    setLines((current) => {
      const existing = current.find((line) => line.id === id)
      if (existing) {
        return current.map((line) =>
          line.id === id ? { ...line, quantity: line.quantity + 1 } : line,
        )
      }
      return [
        ...current,
        {
          id,
          productId: product.id,
          name: product.name,
          unitPrice: product.price,
          quantity: 1,
          modifiers: product.modifiers.slice(0, 1),
          image: product.image,
        },
      ]
    })
  }, [])

  const increaseQuantity = useCallback((id: string) => {
    setLines((current) =>
      current.map((line) =>
        line.id === id ? { ...line, quantity: line.quantity + 1 } : line,
      ),
    )
  }, [])

  const decreaseQuantity = useCallback((id: string) => {
    setLines((current) =>
      current.flatMap((line) => {
        if (line.id !== id) return [line]
        return line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : []
      }),
    )
  }, [])

  const removeLine = useCallback((id: string) => {
    setLines((current) => current.filter((line) => line.id !== id))
  }, [])

  const clearOrder = useCallback(() => setLines([]), [])

  const updateModifier = useCallback((id: string, modifier: string) => {
    setLines((current) =>
      current.map((line) =>
        line.id === id
          ? { ...line, modifiers: modifier.trim().length > 0 ? [modifier.trim()] : [] }
          : line,
      ),
    )
  }, [])

  const addQuickServe = useCallback(
    (item: { id: string; name: string; price: number; image: string }) => {
      addProduct({
        id: item.id,
        code: item.id.toUpperCase(),
        name: item.name,
        description: '',
        price: item.price,
        image: item.image,
        categories: ['custom-item'],
        tags: ['quick'],
        modifiers: [],
      })
    },
    [addProduct],
  )

  const itemCount = useMemo(
    () => lines.reduce((total, line) => total + line.quantity, 0),
    [lines],
  )

  const totals = useMemo<BillTotals>(() => {
    const subtotal = round2(
      lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0),
    )
    const serviceCharge = config.serviceChargeEnabled ? round2(subtotal * (config.serviceChargeRate / 100)) : 0
    const governmentTax = config.taxEnabled ? round2(subtotal * (config.taxRate / 100)) : 0
    const loyaltyReward = round2(subtotal * config.loyaltyRewardRate)
    const rawPayable = subtotal + serviceCharge + governmentTax - loyaltyReward
    const payable = applyCashRounding(Math.max(0, rawPayable), config.cashRounding)
    return { subtotal, serviceCharge, governmentTax, loyaltyReward, payable: round2(payable) }
  }, [lines, config.cashRounding, config.loyaltyRewardRate, config.serviceChargeEnabled, config.serviceChargeRate, config.taxEnabled, config.taxRate])

  const replaceLines = useCallback((nextLines: OrderLine[]) => {
    setLines(nextLines.map((line) => ({ ...line, modifiers: [...line.modifiers] })))
  }, [])

  return {
    lines,
    itemCount,
    totals,
    addProduct,
    addQuickServe,
    increaseQuantity,
    decreaseQuantity,
    removeLine,
    clearOrder,
    updateModifier,
    replaceLines,
  }
}
