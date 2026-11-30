import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { DateRangeFilter, TimeRangeFilter } from '../types/overview.types'
import { parseSection, type SectionType } from '../types/section'

const TIME_RANGES: TimeRangeFilter[] = ['24h', '7d', '30d', 'all', 'custom']

function parseRange(value: string | null): TimeRangeFilter {
  return value && (TIME_RANGES as string[]).includes(value) ? (value as TimeRangeFilter) : 'all'
}

/**
 * Shareable view state. Filters, section and mock mode live in the URL so a
 * staff officer can send a colleague exactly the view they are looking at.
 */
export function useOverviewUrlState(fallbackSection: SectionType, initialMock = false) {
  const [params, setParams] = useSearchParams()

  const [searchQuery, setSearchQuery] = useState(params.get('q') ?? '')
  const [timeRange, setTimeRange] = useState<TimeRangeFilter>(parseRange(params.get('range')))
  const [dateRange, setDateRange] = useState<DateRangeFilter>({
    startDate: params.get('from') ?? '',
    endDate: params.get('to') ?? '',
  })
  const [section, setSection] = useState<SectionType>(parseSection(params.get('section')) ?? fallbackSection)
  const [useMock, setUseMock] = useState(params.get('mock') === '1' || (initialMock && !params.has('mock')))

  useEffect(() => {
    const next = new URLSearchParams()
    if (searchQuery.trim()) next.set('q', searchQuery)
    if (timeRange !== 'all') next.set('range', timeRange)
    if (timeRange === 'custom') {
      if (dateRange.startDate) next.set('from', dateRange.startDate)
      if (dateRange.endDate) next.set('to', dateRange.endDate)
    }
    if (section !== fallbackSection) next.set('section', section)
    if (useMock) next.set('mock', '1')

    const nextString = next.toString()
    if (nextString === params.toString()) return
    setParams(next, { replace: true })
  }, [searchQuery, timeRange, dateRange, section, useMock, fallbackSection, params, setParams])

  const resetFilters = useCallback(() => {
    setSearchQuery('')
    setTimeRange('all')
    setDateRange({ startDate: '', endDate: '' })
  }, [])

  return {
    searchQuery,
    setSearchQuery,
    timeRange,
    setTimeRange,
    dateRange,
    setDateRange,
    section,
    setSection,
    useMock,
    setUseMock,
    resetFilters,
  }
}
