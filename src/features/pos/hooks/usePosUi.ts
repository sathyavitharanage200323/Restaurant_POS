import { useState } from 'react'

import type { CategoryKey, OrderTypeKey, PaymentMethodKey } from '../types'

export function usePosUi() {
  const [orderType, setOrderType] = useState<OrderTypeKey>('dine-in')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryKey>('all')
  const [activeChip, setActiveChip] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('cash')
  const [sidebar, setSidebar] = useState('pos')
  const [showFilters, setShowFilters] = useState(true)
  const [voiceActive, setVoiceActive] = useState(false)

  return {
    orderType,
    setOrderType,
    search,
    setSearch,
    category,
    setCategory,
    activeChip,
    setActiveChip,
    paymentMethod,
    setPaymentMethod,
    sidebar,
    setSidebar,
    showFilters,
    setShowFilters,
    voiceActive,
    setVoiceActive,
  }
}
