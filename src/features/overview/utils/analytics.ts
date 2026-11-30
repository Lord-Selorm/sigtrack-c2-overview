// ─── Overview Analytics ────────────────────────────────────────────────────
// Pure derivations used by the KPI tiles and the attention queue.
// No Firestore, no React — cheap to reason about.

import type { BattleLogItem, OperationItem, ReportItem, SosHistoryItem } from '../types/overview.types'
import type { SectionType } from '../types/section'

const DAY_MS = 24 * 60 * 60 * 1000
const CLOSED_STATUSES = ['resolved', 'closed', 'complete', 'completed', 'cancelled', 'canceled']

const asKey = (value: unknown) => String(value ?? '').trim().toLowerCase()
export const isClosedStatus = (status: unknown) => CLOSED_STATUSES.includes(asKey(status))
export const isActiveSos = (item: SosHistoryItem) => !isClosedStatus(item.status || 'active')

function toTime(value?: string): number | null {
  if (!value) return null
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? null : time
}

function startOfDay(date: Date): number {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy.getTime()
}

// ─── Trends ────────────────────────────────────────────────────────────────

/** Counts per local day for the last `days` days (oldest first, today last). */
export function dailySeries(dates: (string | undefined)[], days = 7, now = new Date()): number[] {
  const buckets = new Array<number>(days).fill(0)
  const today = startOfDay(now)
  const start = today - (days - 1) * DAY_MS
  const end = today + DAY_MS

  for (const raw of dates) {
    const time = toTime(raw)
    if (time === null || time < start || time >= end) continue
    const index = Math.min(days - 1, Math.max(0, Math.floor((time - start) / DAY_MS)))
    buckets[index] += 1
  }
  return buckets
}

/** Change between today and yesterday in the supplied daily series. */
export function trendDelta(series: number[]): number {
  if (series.length < 2) return 0
  return series[series.length - 1] - series[series.length - 2]
}

/** Compact "2H · 1M · 3L" style breakdown from a count map. */
export function compactMix(counts: Record<string, number>, order: [string, string][]): string {
  return order
    .map(([key, label]) => (counts[key] ? `${counts[key]}${label}` : null))
    .filter(Boolean)
    .join(' · ')
}

// ─── Attention queue ───────────────────────────────────────────────────────

export type AttentionKind = 'sos' | 'flash' | 'immediate' | 'high' | 'unread' | 'dormant'

export interface AttentionItem {
  id: string
  kind: AttentionKind
  section: SectionType
  title: string
  detail: string
  at: string
  priority: number
}

export interface AttentionInput {
  sos: SosHistoryItem[]
  logs: BattleLogItem[]
  reports: ReportItem[]
  operations: OperationItem[]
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

/**
 * Exception-first queue: what needs a decision right now, ranked by urgency.
 * Per-kind caps keep one noisy module from flooding the strip.
 */
export function buildAttention({ sos, logs, reports, operations }: AttentionInput): AttentionItem[] {
  const items: AttentionItem[] = []
  const caps = { unread: 2, dormant: 1 }
  let unread = 0
  let dormant = 0

  for (const item of sos) {
    if (!isActiveSos(item)) continue
    items.push({
      id: `sos:${item.id}`,
      kind: 'sos',
      section: 'sos',
      title: `${item.personnelName || item.callSign || 'Personnel'} — SOS ACTIVE`,
      detail: item.coordinates || item.location || item.unit || 'Location unknown',
      at: item.createdAt || item.dateTime || '',
      priority: 100,
    })
  }

  for (const log of logs) {
    const precedence = asKey(log.precedence)
    const at = log.createdAt || log.dateTime || ''
    const unit = log.unit || log.command || 'Unit'
    if (precedence === 'flash' || precedence === 'immediate') {
      items.push({
        id: `log:${log.id}`,
        kind: precedence as 'flash' | 'immediate',
        section: 'logging',
        title: `${precedence.toUpperCase()} — ${unit}`,
        detail: log.incident || log.action || '—',
        at,
        priority: precedence === 'flash' ? 85 : 75,
      })
    } else if (asKey(log.status) === 'high') {
      items.push({
        id: `log:${log.id}`,
        kind: 'high',
        section: 'logging',
        title: `HIGH — ${unit}`,
        detail: log.incident || log.action || '—',
        at,
        priority: 65,
      })
    }
  }

  for (const report of reports) {
    if (report.read || unread >= caps.unread) continue
    unread += 1
    items.push({
      id: `rpt:${report.id}`,
      kind: 'unread',
      section: 'reports',
      title: `UNREAD — ${report.subject || '(Untitled report)'}`,
      detail: report.from || report.originator || 'Unknown originator',
      at: report.createdAt,
      priority: 45,
    })
  }

  for (const operation of operations) {
    if (asKey(operation.status) !== 'dormant' || dormant >= caps.dormant) continue
    dormant += 1
    items.push({
      id: `op:${operation.id}`,
      kind: 'dormant',
      section: 'operations',
      title: `DORMANT — ${operation.typeOfOps}`,
      detail: operation.comdUnit[0] ?? operation.deplLoc[0] ?? 'No unit assigned',
      at: operation.updatedAt || operation.createdAt,
      priority: 25,
    })
  }

  return items
    .sort((a, b) => b.priority - a.priority || (toTime(b.at) ?? 0) - (toTime(a.at) ?? 0))
    .slice(0, 6)
}
