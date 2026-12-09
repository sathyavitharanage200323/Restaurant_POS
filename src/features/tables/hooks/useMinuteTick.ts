import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, 10_000)
  return () => window.clearInterval(timer)
}

const currentMinute = () => Math.floor(Date.now() / 60_000)

/** Re-renders the caller when the wall-clock minute changes, so elapsed timers stay current. */
export function useMinuteTick(): number {
  return useSyncExternalStore(subscribe, currentMinute)
}
