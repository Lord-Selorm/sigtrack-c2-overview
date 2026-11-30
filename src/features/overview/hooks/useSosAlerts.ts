import { useCallback, useEffect, useRef, useState } from 'react'
import type { SosHistoryItem } from '../types/overview.types'
import { playSosAlertSound } from '../utils/alertSound'

const RE_ALERT_MS = 60_000

/**
 * Tracks unacknowledged SOS activations for the persistent alert banner.
 * Re-alerts audibly every minute until someone acknowledges, which is the
 * behaviour a wall display needs (the old 20s toast just vanished).
 */
export function useSosAlerts() {
  const [alerts, setAlerts] = useState<SosHistoryItem[]>([])
  const queued = useRef<Set<string>>(new Set())

  const push = useCallback((item: SosHistoryItem) => {
    if (queued.current.has(item.id)) return
    queued.current.add(item.id)
    setAlerts((prev) => [...prev, item])
    playSosAlertSound()
  }, [])

  const acknowledge = useCallback((id: string) => {
    queued.current.delete(id)
    setAlerts((prev) => prev.filter((alert) => alert.id !== id))
  }, [])

  const acknowledgeAll = useCallback(() => {
    queued.current.clear()
    setAlerts([])
  }, [])

  // Keep only alerts that are still present and still active.
  const reconcile = useCallback((items: SosHistoryItem[], isActive: (item: SosHistoryItem) => boolean) => {
    setAlerts((prev) => {
      const active = new Map(items.filter(isActive).map((item) => [item.id, item]))
      const next = prev.filter((alert) => active.has(alert.id)).map((alert) => active.get(alert.id) as SosHistoryItem)
      if (next.length === prev.length && next.every((alert, i) => alert === prev[i])) return prev
      return next
    })
  }, [])

  useEffect(() => {
    if (alerts.length === 0) return
    const timer = setInterval(() => playSosAlertSound(), RE_ALERT_MS)
    return () => clearInterval(timer)
  }, [alerts.length])

  return { alerts, push, acknowledge, acknowledgeAll, reconcile }
}
