import { useState, useEffect, useMemo } from 'react'
import type { DateRangeFilter, SitrepItem, TimeRangeFilter } from '../types/overview.types'
import { subscribeSitreps } from '../services/overviewService'
import { matchesQuery, isWithinTimeRange } from '../utils/filterUtils'

interface UseSitrepSummaryOptions {
  orgId?: string
  searchQuery?: string
  timeRange?: TimeRangeFilter
  dateRange?: DateRangeFilter
}

export function useSitrepSummary({
  orgId,
  searchQuery = '',
  timeRange = 'all',
  dateRange,
}: UseSitrepSummaryOptions) {
  const [rawItems, setRawItems] = useState<SitrepItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const retry = () => setRetryKey((k) => k + 1)

  useEffect(() => {
    if (!orgId) {
      setRawItems([])
      setLastSyncedAt(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    const unsubscribe = subscribeSitreps(
      orgId,
      (items) => {
        setRawItems(items)
        setLastSyncedAt(new Date())
        setIsLoading(false)
      },
      (err) => {
        setError(err.message || 'Failed to load SITREPs')
        setIsLoading(false)
      }
    )

    return () => unsubscribe()
  }, [orgId, retryKey])

  const filteredItems = useMemo(() => {
    return rawItems.filter((item) => {
      const matchesSearch = matchesQuery(
        searchQuery,
        item.command,
        item.unit,
        item.location,
        item.incident,
        item.action,
        item.remark
      )
      const matchesTime = isWithinTimeRange(item.createdAt || item.dateTime, timeRange, dateRange)
      return matchesSearch && matchesTime
    })
  }, [rawItems, searchQuery, timeRange, dateRange])

  return {
    items: filteredItems,
    rawItems,
    totalCount: filteredItems.length,
    rawCount: rawItems.length,
    isLoading,
    error,
    lastSyncedAt,
    retry,
  }
}
