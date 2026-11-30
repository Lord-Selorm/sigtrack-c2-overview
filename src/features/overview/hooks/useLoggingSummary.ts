import { useState, useEffect, useMemo } from 'react'
import type { BattleLogItem, DateRangeFilter, TimeRangeFilter } from '../types/overview.types'
import { subscribeBattleLogs } from '../services/overviewService'
import { matchesQuery, isWithinTimeRange } from '../utils/filterUtils'
import { MOCK_OVERVIEW_DATA } from '@/lib/mockData'

const PRECEDENCE_RANK: Record<string, number> = { flash: 0, immediate: 1, priority: 2, routine: 3 }

interface UseLoggingSummaryOptions {
  orgId?: string
  useMock?: boolean
  searchQuery?: string
  timeRange?: TimeRangeFilter
  dateRange?: DateRangeFilter
}

export function useLoggingSummary({
  orgId,
  useMock = false,
  searchQuery = '',
  timeRange = 'all',
  dateRange,
}: UseLoggingSummaryOptions) {
  const [rawItems, setRawItems] = useState<BattleLogItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(!useMock)
  const [error, setError] = useState<string | null>(null)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)

  useEffect(() => {
    if (useMock) {
      setRawItems(MOCK_OVERVIEW_DATA.battleLogs as unknown as BattleLogItem[])
      setLastSyncedAt(new Date())
      setIsLoading(false)
      setError(null)
      return
    }

    if (!orgId) {
      setRawItems([])
      setLastSyncedAt(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    const unsubscribe = subscribeBattleLogs(
      orgId,
      (items) => {
        setRawItems(items)
        setLastSyncedAt(new Date())
        setIsLoading(false)
      },
      (err) => {
        setError(err.message || 'Failed to load Battle Logs')
        setIsLoading(false)
      }
    )

    return () => unsubscribe()
  }, [orgId, useMock])

  const filteredItems = useMemo(() => {
    const filtered = rawItems.filter((item) => {
      const matchesSearch = matchesQuery(
        searchQuery,
        item.command,
        item.unit,
        item.location,
        item.incident,
        item.action,
        item.remark,
        String(item.precedence),
        item.status
      )
      const matchesTime = isWithinTimeRange(item.createdAt || item.dateTime, timeRange, dateRange)
      return matchesSearch && matchesTime
    })
    // Signals default-sort by precedence (flash first), not merely recency.
    return filtered.sort((a, b) => {
      const rankA = PRECEDENCE_RANK[String(a.precedence ?? '').toLowerCase()] ?? 4
      const rankB = PRECEDENCE_RANK[String(b.precedence ?? '').toLowerCase()] ?? 4
      if (rankA !== rankB) return rankA - rankB
      return new Date(b.createdAt || b.dateTime || 0).getTime() - new Date(a.createdAt || a.dateTime || 0).getTime()
    })
  }, [rawItems, searchQuery, timeRange, dateRange])

  const statusCounts = useMemo(() => {
    return filteredItems.reduce<Record<string, number>>((acc, l) => {
      const key = (l.status || 'pending').toLowerCase()
      acc[key] = (acc[key] ?? 0) + 1
      return acc
    }, {})
  }, [filteredItems])

  return {
    items: filteredItems,
    rawItems,
    totalCount: filteredItems.length,
    statusCounts,
    rawCount: rawItems.length,
    isLoading,
    error,
    lastSyncedAt,
  }
}
