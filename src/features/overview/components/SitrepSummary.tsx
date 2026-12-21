import { useState, useEffect, useRef } from 'react'
import { FileText, MapPin, Shield, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import type { SitrepItem } from '../types/overview.types'
import { formatDateTimeOrRaw } from '../utils/formatters'
import { parseSitrepMessage } from '../utils/sitrepParser'
import { SummaryCard } from './SummaryCard'
import { StatStrip } from './StatStrip'
import { EmptyState } from './states/EmptyState'
import { CardLoading, CardError } from './states/CardStatus'
import { CardPagination } from './CardPagination'
import { HighlightText } from './HighlightText'
import { moduleUrl, openModule } from '../utils/moduleLinks'
import { useFitPageSize } from '../hooks/useFitPageSize'

interface SitrepSummaryProps {
  sitreps: SitrepItem[]
  isLoading?: boolean
  error?: string | null
  onResetFilters?: () => void
  isFiltered?: boolean
  pageSize?: number
  searchQuery?: string
  lastSyncedAt?: Date | null
  onRetry?: () => void
}

export function SitrepSummary({
  sitreps,
  isLoading = false,
  error = null,
  onResetFilters,
  isFiltered = false,
  pageSize = 10,
  searchQuery = '',
  lastSyncedAt,
  onRetry,
}: SitrepSummaryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [page, setPage] = useState<number>(1)
  const rowsRef = useRef<HTMLDivElement>(null)

  // Reset to page 1 when data changes or filters are applied
  useEffect(() => {
    setPage(1)
  }, [sitreps.length])

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const fitSize = useFitPageSize(rowsRef, sitreps.length)
  const effectivePageSize = Math.max(1, Math.min(pageSize, fitSize))
  const totalPages = Math.max(1, Math.ceil(sitreps.length / effectivePageSize))
  const safePage = Math.min(page, totalPages)
  const displayedSitreps = sitreps.slice((safePage - 1) * effectivePageSize, safePage * effectivePageSize)
  const todayKey = new Date().toDateString()
  const todayCount = sitreps.filter((s) => {
    const d = s.createdAt || s.dateTime
    return d ? new Date(d).toDateString() === todayKey : false
  }).length
  const unitCount = new Set(sitreps.map((s) => s.unit).filter(Boolean)).size

  return (
    <SummaryCard
      title="SITREP"
      icon={FileText}
      accentColor="text-sky-400"
      lastSyncedAt={lastSyncedAt}
      badge={
        sitreps.length > 0 ? (
          <span className="badge-normal text-[13px] font-mono px-2 py-0.5">{sitreps.length} reports</span>
        ) : (
          <span className="badge-muted text-[13px] font-mono px-2 py-0.5">0 filed</span>
        )
      }
      footer={
        <CardPagination
          currentPage={safePage}
          totalItems={sitreps.length}
          pageSize={effectivePageSize}
          onPageChange={setPage}
          moduleName="SITREP"
          onViewAll={openModule('sitrep')}
        />
      }
    >
      <div data-card-tags>
        <StatStrip
          items={[
            { label: 'TOTAL SITREPS', value: sitreps.length, icon: <FileText size={15} />, tone: 'text-sky-400' },
            { label: 'TODAY', value: todayCount, icon: <Clock size={15} />, tone: 'text-cyan-400' },
            { label: 'UNITS', value: unitCount, icon: <Shield size={15} />, tone: 'text-emerald-400' },
          ]}
        />
      </div>

      {isLoading ? (
        <CardLoading label="Syncing SITREPs…" />
      ) : error ? (
        <CardError message={error} onRetry={onRetry} />
      ) : sitreps.length === 0 ? (
        <EmptyState
          message={isFiltered ? 'No matching SITREPs' : 'No SITREPs filed'}
          subMessage={
            isFiltered
              ? 'Try widening your search keyword or time range.'
              : 'SITREPs will appear here. File them in the SITREP module.'
          }
          onResetFilters={isFiltered ? onResetFilters : undefined}
        />
      ) : (
        <div className="space-y-1.5 font-mono">
          {/* Responsive Table Header */}
          <div className="hidden sm:grid grid-cols-12 gap-2 text-[12px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-3 py-1.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/80 rounded">
            <span className="col-span-1">S/N</span>
            <span className="col-span-3">Date / Time</span>
            <span className="col-span-3">Command &amp; Unit</span>
            <span className="col-span-2">Location</span>
            <span className="col-span-3">Incident / Action</span>
          </div>

          {/* Table Rows */}
          <div ref={rowsRef} className="divide-y divide-[var(--border-color)]/60">
            {displayedSitreps.map((s, index) => {
              const isExpanded = expandedId === s.id
              const serial = s.serialNumber ?? (safePage - 1) * effectivePageSize + index + 1
              const parsed = parseSitrepMessage(s.incident)
              const recordUrl = moduleUrl('sitrep', s.id)

              return (
                <div
                  key={s.id}
                  data-card-row
                  className="p-3 data-row-hover-effect rounded transition-colors cursor-pointer"
                  onClick={() => toggleExpand(s.id)}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start text-sm">
                    <div className="sm:col-span-1 font-bold text-sky-400 text-xs">
                      #{serial}
                    </div>

                    <div className="sm:col-span-3 text-[var(--text-secondary)] text-[13px]">
                      {formatDateTimeOrRaw(s.dateTime || s.createdAt)}
                    </div>

                    <div className="sm:col-span-3 min-w-0">
                      <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5 truncate text-xs">
                        <Shield size={12} className="text-sky-400 shrink-0" />
                        <span className="truncate"><HighlightText text={s.unit || s.command || 'Unit'} query={searchQuery} /></span>
                      </div>
                      {s.command && s.command !== s.unit && (
                        <div className="text-[12px] text-[var(--text-muted)] truncate mt-0.5">
                          Cmd: <HighlightText text={s.command} query={searchQuery} />
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-2 text-[var(--text-secondary)] flex items-center gap-1 truncate text-xs">
                      <MapPin size={11} className="text-rose-400 shrink-0" />
                      <span className="truncate"><HighlightText text={s.location || '—'} query={searchQuery} /></span>
                    </div>

                    <div className="sm:col-span-3 flex items-center justify-between gap-1 min-w-0">
                      <div className="text-[var(--text-secondary)] truncate text-[13px]">
                        <HighlightText text={parsed.points[0] || parsed.title || s.action || '—'} query={searchQuery} />
                      </div>
                      <button
                        type="button"
                        className="text-[var(--text-muted)] hover:text-sky-400 shrink-0 p-0.5"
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
                      <div>
                        <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          Incident Details:
                        </span>
                        {parsed.points.length > 0 || parsed.headers.length > 0 || parsed.title ? (
                          <div className="mt-1 space-y-1.5">
                            {parsed.title && (
                              <div className="text-[13px] font-bold text-sky-300">{parsed.title}</div>
                            )}
                            {parsed.headers.length > 0 && (
                              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[12px]">
                                {parsed.headers.map((h) => (
                                  <span key={h.label}>
                                    <span className="text-[var(--text-muted)] uppercase">{h.label}:</span>{' '}
                                    <span className="text-[var(--text-secondary)] font-semibold">{h.value}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                            {parsed.points.length > 0 && (
                              <ol className="list-decimal list-inside space-y-0.5 text-[13px] text-[var(--text-primary)]">
                                {parsed.points.map((point, i) => (
                                  <li key={i}>{point}</li>
                                ))}
                              </ol>
                            )}
                            {parsed.body.map((line, i) => (
                              <p key={i} className="text-[13px] text-[var(--text-secondary)]">{line}</p>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[var(--text-primary)] mt-0.5 whitespace-pre-line text-[13px]">
                            {s.incident || 'None reported'}
                          </p>
                        )}
                      </div>

                      {s.action && (
                        <div>
                          <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                            Action Taken:
                          </span>
                          <p className="text-emerald-400 mt-0.5 text-[13px]">{s.action}</p>
                        </div>
                      )}

                      {s.remark && (
                        <div>
                          <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                            Remarks:
                          </span>
                          <p className="text-[var(--text-secondary)] mt-0.5 text-[13px]">{s.remark}</p>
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
                          Open record in SITREP ↗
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
