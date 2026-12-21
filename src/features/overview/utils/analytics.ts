// ─── Overview Analytics ────────────────────────────────────────────────────
// Small pure helpers shared by the overview components.
// No Firestore, no React — cheap to reason about.

import type { SosHistoryItem } from '../types/overview.types'

const CLOSED_STATUSES = ['resolved', 'closed', 'complete', 'completed', 'cancelled', 'canceled']

const asKey = (value: unknown) => String(value ?? '').trim().toLowerCase()
export const isClosedStatus = (status: unknown) => CLOSED_STATUSES.includes(asKey(status))
export const isActiveSos = (item: SosHistoryItem) => !isClosedStatus(item.status || 'active')

function toTime(value?: string): number | null {
  if (!value) return null
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? null : time
}

export function formatAge(at: string | undefined, now = Date.now()): string {
  const time = toTime(at)
  if (time === null) return '—'
  const minutes = Math.max(0, Math.floor((now - time) / 60_000))
  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}
