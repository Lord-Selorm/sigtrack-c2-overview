import { useState, useEffect, useMemo, useRef } from 'react'
import type { DateRangeFilter, SosHistoryItem, TimeRangeFilter } from '../types/overview.types'
import { subscribeSosHistory } from '../services/sosHistoryService'
import { matchesQuery, isWithinTimeRange } from '../utils/filterUtils'
import { isActiveSos } from '../utils/analytics'

interface UseSosHistorySummaryOptions {
  orgId?: string
  searchQuery?: string
  timeRange?: TimeRangeFilter
  dateRange?: DateRangeFilter
  onSosAlert?: (item: SosHistoryItem) => void
}

export function useSosHistorySummary({
  orgId,
  searchQuery = '',
  timeRange = 'all',
  dateRange,
  onSosAlert,
}: UseSosHistorySummaryOptions) {
  const [rawItems, setRawItems] = useState<SosHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const retry = () => setRetryKey((k) => k + 1)
  const seenAlertIds = useRef<Set<string>>(new Set())
  const alertCallbackRef = useRef(onSosAlert)
  alertCallbackRef.current = onSosAlert

  useEffect(() => {
    if (!orgId) {
      setRawItems([])
      setLastSyncedAt(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    const unsubscribe = subscribeSosHistory(
      orgId,
      (items) => {
        setRawItems(items)
        setLastSyncedAt(new Date())
        setIsLoading(false)
      },
      (err) => {
        setError(err.message || 'Failed to load SOS history')
        setIsLoading(false)
      }
    )

    return () => unsubscribe()
  }, [orgId, retryKey])

  // Fire onSosAlert once per newly-seen active event whose activation is fresh.
  useEffect(() => {
    if (!onSosAlert) return
    for (const item of rawItems) {
      if (seenAlertIds.current.has(item.id)) continue
      seenAlertIds.current.add(item.id)
      if (!isActiveSos(item)) continue
      alertCallbackRef.current?.(item)
    }
  }, [rawItems, onSosAlert])

  const filteredItems = useMemo(() => {
    return rawItems.filter((item) => {
      const matchesSearch = matchesQuery(
        searchQuery,
        item.unit,
        item.teamName,
        item.command,
        item.personnelName,
        item.callSign,
        item.userEmail,
        item.triggeredBy,
        item.location,
        item.coordinates,
        item.incident,
        item.message,
        item.status
      )
      const matchesTime = isWithinTimeRange(item.createdAt || item.dateTime || item.updatedAt, timeRange, dateRange)
      return matchesSearch && matchesTime
    })
  }, [rawItems, searchQuery, timeRange, dateRange])

  const counts = useMemo(() => {
    const activeCount = filteredItems.filter(isActiveSos).length
    return { activeCount, resolvedCount: filteredItems.length - activeCount }
  }, [filteredItems])

  return {
    items: filteredItems,
    rawItems,
    totalCount: filteredItems.length,
    activeCount: counts.activeCount,
    resolvedCount: counts.resolvedCount,
    rawCount: rawItems.length,
    isLoading,
    error,
    lastSyncedAt,
    retry,
  }
}
