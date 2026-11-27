import { useCallback, useMemo, useState } from 'react'

import { DEMO_CONFIG } from '../data/sampleData'
import type { BillTotals, OrderLine, Product } from '../types'

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function lineId(product: Product): string {
  return `${product.id}:${product.modifiers[0] ?? 'standard'}`
}

export function usePosOrder() {
  const [lines, setLines] = useState<OrderLine[]>([])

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
    const serviceCharge = round2(subtotal * DEMO_CONFIG.serviceChargeRate)
    const governmentTax = round2(subtotal * DEMO_CONFIG.governmentTaxRate)
    const loyaltyReward = round2(subtotal * DEMO_CONFIG.loyaltyRewardRate)
    const payable = round2(subtotal + serviceCharge + governmentTax - loyaltyReward)
    return { subtotal, serviceCharge, governmentTax, loyaltyReward, payable }
  }, [lines])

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
  }
}
