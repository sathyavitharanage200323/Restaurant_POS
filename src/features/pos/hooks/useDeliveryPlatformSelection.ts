import { useCallback, useState } from 'react'

export type DeliveryPlatform = 'ubereats' | 'pickme' | 'pos'

export function useDeliveryPlatformSelection() {
  const [selectedPlatform, setSelectedPlatform] = useState<DeliveryPlatform>('pos')

  const selectPlatform = useCallback((platform: DeliveryPlatform) => {
    setSelectedPlatform(platform)
  }, [])

  return { selectedPlatform, selectPlatform }
}
