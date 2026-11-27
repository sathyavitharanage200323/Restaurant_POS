import type { ReactNode } from 'react'

interface FeatureGateProps {
  featureKey: string
  isEnabled: (key: string) => boolean
  children: ReactNode
}

/** Hides UI for disabled features. Main-process checks are still required for writes. */
export function FeatureGate({ featureKey, isEnabled, children }: FeatureGateProps) {
  if (!isEnabled(featureKey)) {
    return null
  }
  return <>{children}</>
}
