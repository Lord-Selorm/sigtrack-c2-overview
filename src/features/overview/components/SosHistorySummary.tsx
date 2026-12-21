import { useState, useEffect, useRef } from 'react'
import { Siren, MapPin, Clock, User, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import type { SosHistoryItem, SosStatusFilter } from '../types/overview.types'
import { formatDate, formatDateTime } from '../utils/formatters'
import { SummaryCard } from './SummaryCard'
import { EmptyState } from './states/EmptyState'
import { CardLoading, CardError } from './states/CardStatus'
import { CardPagination } from './CardPagination'
import { HighlightText } from './HighlightText'
import { moduleUrl, openModule } from '../utils/moduleLinks'
import { useFitPageSize } from '../hooks/useFitPageSize'
import { isClosedStatus } from '../utils/analytics'

interface SosHistorySummaryProps {
  sosHistory: SosHistoryItem[]
  activeCount: number
  resolvedCount: number
  isLoading?: boolean
  error?: string | null
  onResetFilters?: () => void
  isFiltered?: boolean
  pageSize?: number
  searchQuery?: string
  lastSyncedAt?: Date | null
  onRetry?: () => void
  /** Status pill selection — owned by the URL state so shared links keep it. */
  status: SosStatusFilter
  onStatusChange: (status: SosStatusFilter) => void
}

function normalizedStatus(status: string): Exclude<SosStatusFilter, 'all'> {
  const value = (status || 'active').toLowerCase()
  if (value.includes('cancel')) return 'cancelled'
  if (isClosedStatus(value)) return 'resolved'
  return 'active'
}

const statusPillClasses: Record<string, string> = {
  active: 'badge-danger text-[12px] font-mono',
  resolved: 'badge-normal text-[12px] font-mono',
  cancelled: 'badge-muted text-[12px] font-mono',
}

export function SosHistorySummary({
  sosHistory,
  activeCount,
  resolvedCount,
  isLoading = false,
  error = null,
  onResetFilters,
  isFiltered = false,
  pageSize = 10,
  searchQuery = '',
  lastSyncedAt,
  onRetry,
  status,
  onStatusChange,
}: SosHistorySummaryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [page, setPage] = useState<number>(1)
  const rowsRef = useRef<HTMLDivElement>(null)

  const statusCounts = sosHistory.reduce<Record<Exclude<SosStatusFilter, 'all'>, number>>(
    (acc, item) => {
      acc[normalizedStatus(item.status)] += 1
      return acc
    },
    { active: 0, resolved: 0, cancelled: 0 }
  )

  const displayedSos = status === 'all'
    ? sosHistory
    : sosHistory.filter((item) => normalizedStatus(item.status) === status)

  useEffect(() => {
    setPage(1)
  }, [status, sosHistory.length])

  const fitSize = useFitPageSize(rowsRef, displayedSos.length)
  const effectivePageSize = Math.max(1, Math.min(pageSize, fitSize))
  const totalPages = Math.max(1, Math.ceil(displayedSos.length / effectivePageSize))
  const safePage = Math.min(page, totalPages)
  const pagedSos = displayedSos.slice((safePage - 1) * effectivePageSize, safePage * effectivePageSize)
  const tiles = [
    { label: 'TOTAL SOS', value: sosHistory.length, valueClass: 'text-[var(--text-primary)]', border: 'border-[var(--border-color)]' },
    { label: 'ACTIVE', value: activeCount, valueClass: 'text-rose-400', border: 'border-rose-500/30' },
    { label: 'RESOLVED', value: resolvedCount, valueClass: 'text-emerald-400', border: 'border-emerald-500/30' },
  ]
  const filters = [
    { id: 'all' as const, label: 'All', count: sosHistory.length },
    { id: 'active' as const, label: 'Active', count: statusCounts.active },
    { id: 'resolved' as const, label: 'Resolved', count: statusCounts.resolved },
    { id: 'cancelled' as const, label: 'Cancelled', count: statusCounts.cancelled },
  ]

  return (
    <SummaryCard
      title="SOS History"
      icon={Siren}
      accentColor="text-rose-400"
      lastSyncedAt={lastSyncedAt}
      badge={activeCount > 0
        ? <span className="badge-danger text-[13px] font-mono px-2 py-0.5">{activeCount} active</span>
        : <span className="badge-muted text-[13px] font-mono px-2 py-0.5">{sosHistory.length} records</span>}
      footer={
        <CardPagination
          currentPage={safePage}
          totalItems={displayedSos.length}
          pageSize={effectivePageSize}
          onPageChange={setPage}
          moduleName="SOS History"
          onViewAll={openModule('sos')}
        />
      }
    >
      <div data-card-tags className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-2.5 pb-2 border-b border-[var(--border-color)] font-mono text-[13px]">
        {tiles.map((tile) => (
          <span key={tile.label} className="flex items-baseline gap-1">
            <span className={`font-bold ${tile.valueClass}`}>{tile.value}</span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">{tile.label}</span>
          </span>
        ))}
      </div>

      <div data-card-filters className="flex flex-wrap items-center gap-1.5 mb-2.5 font-mono">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            onClick={() => onStatusChange(filter.id)}
            className={`text-[12px] px-2 py-0.5 rounded transition-colors uppercase ${
              status === filter.id
                ? 'bg-rose-600 text-white font-bold'
                : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:text-[var(--text-primary)]'
            }`}
          >
            {filter.label} ({filter.count})
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardLoading label="Monitoring SOS beacons…" />
      ) : error ? (
        <CardError message={error} onRetry={onRetry} />
      ) : displayedSos.length === 0 ? (
        <EmptyState
          message={isFiltered ? 'No matching SOS records' : 'No SOS history recorded'}
          subMessage="SOS activations will appear here. Raise a beacon in the SOS module."
          onResetFilters={isFiltered ? onResetFilters : undefined}
        />
      ) : (
        <div className="space-y-1.5 font-mono">
          <div className="hidden sm:grid grid-cols-12 gap-2 text-[12px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-3 py-1.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/80 rounded">
            <span className="col-span-2">Status</span>
            <span className="col-span-3">Unit / Personnel</span>
            <span className="col-span-3">Incident</span>
            <span className="col-span-2">Location</span>
            <span className="col-span-2 text-right">Date</span>
          </div>

          <div ref={rowsRef} className="divide-y divide-[var(--border-color)]/60">
            {pagedSos.map((sos) => {
              const isExpanded = expandedId === sos.id
              const status = normalizedStatus(sos.status)
              const recordUrl = moduleUrl('sos', sos.id)
              return (
                <div key={sos.id} data-card-row className="p-3 data-row-hover-effect rounded transition-colors cursor-pointer" onClick={() => setExpandedId((prev) => (prev === sos.id ? null : sos.id))}>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-sm">
                    <div className="sm:col-span-2"><span className={statusPillClasses[status]}>{status}</span></div>
                    <div className="sm:col-span-3 min-w-0">
                      <div className="font-semibold text-[var(--text-primary)] truncate flex items-center gap-1">
                        <User size={11} className="text-rose-400 shrink-0" />
                        <span className="truncate"><HighlightText text={sos.personnelName || sos.unit || sos.teamName || 'Personnel'} query={searchQuery} /></span>
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)] truncate mt-0.5"><HighlightText text={sos.unit || sos.teamName || sos.command || '—'} query={searchQuery} /></div>
                    </div>
                    <div className="sm:col-span-3 text-[var(--text-secondary)] truncate text-[13px]"><HighlightText text={sos.incident || sos.message || '—'} query={searchQuery} /></div>
                    <div className="sm:col-span-2 text-[var(--text-secondary)] flex items-center gap-1 truncate text-xs">
                      <MapPin size={11} className="text-rose-400 shrink-0" />
                      <span className="truncate"><HighlightText text={sos.location || sos.coordinates || '—'} query={searchQuery} /></span>
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-1.5 text-[var(--text-muted)] text-[12px]">
                      <span className="flex items-center gap-1 truncate"><Clock size={10} className="shrink-0" />{formatDate(sos.createdAt || sos.dateTime)}</span>
                      <button type="button" className="text-[var(--text-muted)] hover:text-rose-400 p-0.5">{isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div
                      className="absolute inset-0 z-20 overflow-y-auto rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 text-xs space-y-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedId(null)}
                        className="text-[12px] font-mono text-[var(--accent-blue)] hover:underline"
                      >
                        ← Back to list
                      </button>
                      <div>
                        <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1"><AlertCircle size={11} className="text-amber-400" /> SOS Message:</span>
                        <p className="text-[var(--text-primary)] whitespace-pre-line mt-1 bg-[var(--bg-tertiary)] p-2 rounded text-[13px]">{sos.message || sos.incident || 'No message recorded'}</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-[var(--border-color)]/40 text-[12px]">
                        <div><span className="text-[var(--text-muted)] uppercase">Triggered:</span> <span className="text-[var(--text-secondary)] font-semibold">{formatDateTime(sos.createdAt || sos.dateTime)}</span></div>
                        <div><span className="text-[var(--text-muted)] uppercase">By:</span> <span className="text-[var(--text-secondary)] font-semibold">{sos.personnelName || sos.triggeredBy || 'Unknown'}</span></div>
                        <div><span className="text-[var(--text-muted)] uppercase">Status:</span> <span className="text-[var(--text-secondary)] font-semibold uppercase">{status}</span></div>
                      </div>
                      {(sos.command || sos.unit || sos.teamName || sos.coordinates || sos.resolvedAt) && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12px] border-t border-[var(--border-color)]/40 pt-2">
                          {sos.command && <div><span className="text-[var(--text-muted)] uppercase">Command:</span> <span className="text-[var(--text-secondary)] font-semibold">{sos.command}</span></div>}
                          {(sos.unit || sos.teamName) && <div><span className="text-[var(--text-muted)] uppercase">Unit:</span> <span className="text-[var(--text-secondary)] font-semibold">{sos.unit || sos.teamName}</span></div>}
                          {sos.coordinates && <div><span className="text-[var(--text-muted)] uppercase">Coords:</span> <span className="text-[var(--text-secondary)] font-semibold">{sos.coordinates}</span></div>}
                          {sos.resolvedAt && <div><span className="text-[var(--text-muted)] uppercase">Closed:</span> <span className="text-[var(--text-secondary)] font-semibold">{formatDateTime(sos.resolvedAt)}</span></div>}
                        </div>
                      )}
                      {(sos.heartRate || sos.speedKmh || sos.mode || sos.activityLabel || sos.accuracy || sos.altitude || sos.bearing || sos.userEmail) && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px] border-t border-[var(--border-color)]/40 pt-2">
                          {sos.userEmail && <div className="col-span-2 sm:col-span-4"><span className="text-[var(--text-muted)] uppercase">Operator:</span> <span className="text-[var(--text-secondary)] font-semibold">{sos.userEmail}</span></div>}
                          {sos.heartRate && <div><span className="text-[var(--text-muted)] uppercase">Heart Rate:</span> <span className="text-[var(--text-secondary)] font-semibold">{sos.heartRate} bpm</span></div>}
                          {sos.speedKmh && <div><span className="text-[var(--text-muted)] uppercase">Speed:</span> <span className="text-[var(--text-secondary)] font-semibold">{Number(sos.speedKmh).toFixed(1)} km/h</span></div>}
                          {(sos.mode || sos.activityLabel) && <div><span className="text-[var(--text-muted)] uppercase">Mode:</span> <span className="text-[var(--text-secondary)] font-semibold">{[sos.mode, sos.activityLabel].filter(Boolean).join(' · ')}</span></div>}
                          {sos.accuracy && <div><span className="text-[var(--text-muted)] uppercase">Accuracy:</span> <span className="text-[var(--text-secondary)] font-semibold">±{Number(sos.accuracy).toFixed(0)} m</span></div>}
                          {sos.altitude && <div><span className="text-[var(--text-muted)] uppercase">Altitude:</span> <span className="text-[var(--text-secondary)] font-semibold">{Number(sos.altitude).toFixed(0)} m</span></div>}
                          {sos.bearing && <div><span className="text-[var(--text-muted)] uppercase">Bearing:</span> <span className="text-[var(--text-secondary)] font-semibold">{Number(sos.bearing).toFixed(0)}°</span></div>}
                        </div>
                      )}

                      {recordUrl && (
                        <a
                          href={recordUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-block text-[12px] font-mono text-[var(--accent-blue)] hover:underline"
                        >
                          Open record in SOS ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </SummaryCard>
  )
}
