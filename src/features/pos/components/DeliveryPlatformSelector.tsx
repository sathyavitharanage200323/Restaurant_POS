import { useCallback, useState } from 'react'

type DeliveryPlatform = 'ubereats' | 'pickme' | 'pos'

export function useDeliveryPlatformSelection() {
  const [selectedPlatform, setSelectedPlatform] = useState<DeliveryPlatform>('pos')

  const selectPlatform = useCallback((platform: DeliveryPlatform) => {
    setSelectedPlatform(platform)
  }, [])

  return { selectedPlatform, selectPlatform }
}

interface DeliveryPlatformSelectorProps {
  selected: DeliveryPlatform
  onSelect: (platform: DeliveryPlatform) => void
}

export function DeliveryPlatformSelector({ selected, onSelect }: DeliveryPlatformSelectorProps) {
  const platforms: { key: DeliveryPlatform; label: string }[] = [
    { key: 'pos', label: 'POS' },
    { key: 'ubereats', label: 'Uber Eats' },
    { key: 'pickme', label: 'PickMe' },
  ]

  return (
    <div className="delivery-platform-selector">
      {platforms.map((p) => (
        <button
          key={p.key}
          type="button"
          className={selected === p.key ? 'is-active' : ''}
          onClick={() => onSelect(p.key)}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
