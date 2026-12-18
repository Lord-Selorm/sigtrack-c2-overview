import { useState, useEffect, useRef } from 'react'
import { Target, MapPin, Shield, Layers, ChevronDown, ChevronUp } from 'lucide-react'
import type { OperationItem } from '../types/overview.types'
import { SummaryCard } from './SummaryCard'
import { EmptyState } from './states/EmptyState'
import { CardLoading, CardError } from './states/CardStatus'
import { CardPagination } from './CardPagination'
import { HighlightText } from './HighlightText'
import { moduleUrl, openModule } from '../utils/moduleLinks'
import { useFitPageSize } from '../hooks/useFitPageSize'

interface OperationsSummaryProps {
  operations: OperationItem[]
  active: number
  internal: number
  external: number
  isLoading?: boolean
  error?: string | null
  onResetFilters?: () => void
  isFiltered?: boolean
  pageSize?: number
  searchQuery?: string
  lastSyncedAt?: Date | null
  onRetry?: () => void
}

const statusBadgeClasses: Record<string, string> = {
  Active: 'badge-normal text-[12px] font-mono',
  Dormant: 'badge-warning text-[12px] font-mono',
  Completed: 'badge-muted text-[12px] font-mono',
}

export function OperationsSummary({
  operations,
  active,
  internal,
  external,
  isLoading = false,
  error = null,
  onResetFilters,
  isFiltered = false,
  pageSize = 10,
  searchQuery = '',
  lastSyncedAt,
  onRetry,
}: OperationsSummaryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [page, setPage] = useState<number>(1)
  const rowsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setPage(1)
  }, [operations.length])

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const unitsOf = (op: OperationItem) =>
    Array.from(new Set([...(op.comdUnit ?? []), ...(op.comdUnitTeamNames ?? [])].filter(Boolean)))

  const fitSize = useFitPageSize(rowsRef, operations.length)
  const effectivePageSize = Math.max(1, Math.min(pageSize, fitSize))
  const totalPages = Math.max(1, Math.ceil(operations.length / effectivePageSize))
  const safePage = Math.min(page, totalPages)
  const displayedOps = operations.slice((safePage - 1) * effectivePageSize, safePage * effectivePageSize)

  return (
    <SummaryCard
      title="Operations (Registry)"
      icon={Target}
      accentColor="text-amber-400"
      lastSyncedAt={lastSyncedAt}
      badge={
        active > 0 ? (
          <span className="badge-normal text-[13px] font-mono px-2 py-0.5">{active} active</span>
        ) : (
          <span className="badge-muted text-[13px] font-mono px-2 py-0.5">0 active</span>
        )
      }
      footer={
        <CardPagination
          currentPage={safePage}
          totalItems={operations.length}
          pageSize={effectivePageSize}
          onPageChange={setPage}
          moduleName="Operations"
          onViewAll={openModule('operations')}
        />
      }
    >
      {/* Operations totals — one plain line, no stat boxes */}
      <div data-card-tags className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-2.5 pb-2 border-b border-[var(--border-color)] font-mono text-[13px]">
        {[
          { label: 'TOTAL', value: operations.length, className: 'text-[var(--text-primary)]' },
          { label: 'ACTIVE', value: active, className: 'text-emerald-400' },
          { label: 'INTERNAL', value: internal, className: 'text-sky-400' },
          { label: 'EXTERNAL', value: external, className: 'text-amber-400' },
        ].map((stat) => (
          <span key={stat.label} className="flex items-baseline gap-1">
            <span className={`font-bold ${stat.className}`}>{stat.value}</span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">{stat.label}</span>
          </span>
        ))}
      </div>

      {isLoading ? (
        <CardLoading label="Syncing operations…" />
      ) : error ? (
        <CardError message={error} onRetry={onRetry} />
      ) : operations.length === 0 ? (
        <EmptyState
          message={isFiltered ? 'No matching operations' : 'No operations registered'}
          subMessage={
            isFiltered
              ? 'Try adjusting your search query or time range filter.'
              : 'Active and planned operations from the Operations Registry will appear here.'
          }
          onResetFilters={isFiltered ? onResetFilters : undefined}
        />
      ) : (
        <div className="space-y-1.5 font-mono">
          {/* Responsive Table Header */}
          <div className="hidden sm:grid grid-cols-12 gap-2 text-[12px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-3 py-1.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/80 rounded">
            <span className="col-span-1">SER</span>
            <span className="col-span-4">Type of Ops</span>
            <span className="col-span-2">Status</span>
            <span className="col-span-2">Type</span>
            <span className="col-span-3">Comd / Depl Loc</span>
          </div>

          {/* Table Rows */}
          <div ref={rowsRef} className="divide-y divide-[var(--border-color)]/60">
            {displayedOps.map((op, idx) => {
              const isExpanded = expandedId === op.id
              const serial = op.ser || (safePage - 1) * effectivePageSize + idx + 1
              const recordUrl = moduleUrl('operations', op.id)
              const units = unitsOf(op)

              return (
                <div
                  key={op.id}
                  data-card-row
                  className="p-3 data-row-hover-effect rounded transition-colors cursor-pointer"
                  onClick={() => toggleExpand(op.id)}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-sm">
                    <div className="sm:col-span-1 font-bold text-amber-400 text-xs">#{serial}</div>

                    <div className="sm:col-span-4 font-bold text-[var(--text-primary)] flex items-center gap-1.5 truncate">
                      <Target size={13} className="text-amber-400 shrink-0" />
                      <span className="truncate"><HighlightText text={op.typeOfOps} query={searchQuery} /></span>
                    </div>

                    <div className="sm:col-span-2">
                      <span className={statusBadgeClasses[op.status] ?? 'badge-muted text-[12px]'}>
                        {op.status || 'Active'}
                      </span>
                    </div>

                    <div className="sm:col-span-2 text-[var(--text-secondary)] text-[13px] flex items-center gap-1">
                      <Layers size={11} className="text-[var(--text-muted)] shrink-0" />
                      <span>{op.operationType || 'Internal'}</span>
                    </div>

                    <div className="sm:col-span-3 flex items-center justify-between gap-1">
                      <div className="text-[13px] text-[var(--text-secondary)] truncate">
                        <HighlightText
                          text={
                            units.length > 0
                              ? units.slice(0, 2).join(', ')
                              : op.deplLoc.length > 0
                              ? op.deplLoc.slice(0, 2).join(', ')
                              : '—'
                          }
                          query={searchQuery}
                        />
                      </div>
                      <button
                        type="button"
                        className="text-[var(--text-muted)] hover:text-amber-400 p-0.5 shrink-0"
                        aria-label="Toggle details"
                      >
                        {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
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
                      {op.description && (
                        <div>
                          <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                            Description:
                          </span>
                          <p className="text-[var(--text-secondary)] mt-0.5 text-[13px]">{op.description}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <div>
                          <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1">
                            <Shield size={11} className="text-amber-400" />
                            Command / Units:
                          </span>
                          <p className="text-[var(--text-secondary)] text-[13px] mt-0.5">
                            {units.length > 0 ? units.join(', ') : 'None assigned'}
                          </p>
                        </div>
                        <div>
                          <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1">
                            <MapPin size={11} className="text-rose-400" />
                            Deployment Locations:
                          </span>
                          <p className="text-[var(--text-secondary)] text-[13px] mt-0.5">
                            {op.deplLoc.length > 0 ? op.deplLoc.join(', ') : 'None listed'}
                          </p>
                        </div>
                      </div>

                      {recordUrl && (
                        <a
                          href={recordUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-block text-[12px] font-mono text-[var(--accent-blue)] hover:underline"
                        >
                          Open record in Operations ↗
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
