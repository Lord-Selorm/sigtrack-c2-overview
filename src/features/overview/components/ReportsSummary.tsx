import { useState, useEffect, useRef } from 'react'
import { BarChart3, Mail, Inbox, Send, Clock, User, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'
import type { ReportItem } from '../types/overview.types'
import { formatDate } from '../utils/formatters'
import { SummaryCard } from './SummaryCard'
import { StatStrip } from './StatStrip'
import { EmptyState } from './states/EmptyState'
import { CardLoading, CardError } from './states/CardStatus'
import { CardPagination } from './CardPagination'
import { HighlightText } from './HighlightText'
import { moduleUrl, openModule } from '../utils/moduleLinks'
import { useFitPageSize } from '../hooks/useFitPageSize'

interface ReportsSummaryProps {
  inbox: ReportItem[]
  sent: ReportItem[]
  all: ReportItem[]
  unreadCount: number
  isLoading?: boolean
  error?: string | null
  onResetFilters?: () => void
  isFiltered?: boolean
  pageSize?: number
  searchQuery?: string
  lastSyncedAt?: Date | null
  onRetry?: () => void
}

export function ReportsSummary({
  inbox,
  sent,
  all,
  unreadCount,
  isLoading = false,
  error = null,
  onResetFilters,
  isFiltered = false,
  pageSize = 10,
  searchQuery = '',
  lastSyncedAt,
  onRetry,
}: ReportsSummaryProps) {
  const [activeTab, setActiveTab] = useState<'inbox' | 'sent' | 'all'>('inbox')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [page, setPage] = useState<number>(1)
  const rowsRef = useRef<HTMLDivElement>(null)

  const currentList = activeTab === 'inbox' ? inbox : activeTab === 'sent' ? sent : all

  useEffect(() => {
    setPage(1)
  }, [activeTab, currentList.length])

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const fitSize = useFitPageSize(rowsRef, currentList.length)
  const effectivePageSize = Math.max(1, Math.min(pageSize, fitSize))
  const totalPages = Math.max(1, Math.ceil(currentList.length / effectivePageSize))
  const safePage = Math.min(page, totalPages)
  const pagedReports = currentList.slice((safePage - 1) * effectivePageSize, safePage * effectivePageSize)

  return (
    <SummaryCard
      title="Reports"
      icon={BarChart3}
      accentColor="text-purple-400"
      lastSyncedAt={lastSyncedAt}
      badge={
        unreadCount > 0 ? (
          <span className="badge-warning text-[12px] font-mono px-2 py-0.5">{unreadCount} unread</span>
        ) : (
          <span className="badge-muted text-[12px] font-mono px-2 py-0.5">{inbox.length} in / {sent.length} out</span>
        )
      }
      footer={
        <CardPagination
          currentPage={safePage}
          totalItems={currentList.length}
          pageSize={effectivePageSize}
          onPageChange={setPage}
          moduleName="Reports"
          onViewAll={openModule('reports')}
        />
      }
    >
      <div data-card-tags>
        <StatStrip
          items={[
            { label: 'INBOX', value: inbox.length, icon: <Inbox size={15} />, tone: 'text-sky-400' },
            { label: 'SENT', value: sent.length, icon: <Send size={15} />, tone: 'text-sky-400' },
            { label: 'TOTAL', value: all.length, icon: <BarChart3 size={15} />, tone: 'text-violet-400' },
            { label: 'UNREAD', value: unreadCount, icon: <Clock size={15} />, tone: 'text-amber-400' },
          ]}
        />
      </div>

      {/* Tab Switcher */}
      <div data-card-filters className="flex flex-wrap items-center gap-1.5 mb-2.5 border-b border-[var(--border-color)] pb-2 font-mono">
        <button
          type="button"
          onClick={() => setActiveTab('inbox')}
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded transition-colors ${
            activeTab === 'inbox'
              ? 'bg-purple-500/15 text-purple-400 border border-purple-500/40 font-bold'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Inbox size={12} />
          <span>Inbox ({inbox.length})</span>
          {unreadCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sent')}
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded transition-colors ${
            activeTab === 'sent'
              ? 'bg-purple-500/15 text-purple-400 border border-purple-500/40 font-bold'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Send size={12} />
          <span>Sent ({sent.length})</span>
        </button>

        {all.length > inbox.length + sent.length && (
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded transition-colors ${
              activeTab === 'all'
                ? 'bg-purple-500/15 text-purple-400 border border-purple-500/40 font-bold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Mail size={12} />
            <span>All ({all.length})</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <CardLoading label="Syncing reports…" />
      ) : error ? (
        <CardError message={error} onRetry={onRetry} />
      ) : currentList.length === 0 ? (
        <EmptyState
          message={activeTab === 'inbox' ? 'Inbox is empty' : activeTab === 'sent' ? 'No sent reports' : 'No correspondence'}
          subMessage="Reports will appear here. Send them in the Reports module."
          onResetFilters={isFiltered ? onResetFilters : undefined}
        />
      ) : (
        <div className="space-y-1.5 font-mono">
          <div className="hidden sm:grid grid-cols-12 gap-2 text-[12px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-3 py-1.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/80 rounded">
            <span className="col-span-5">Subject</span>
            <span className="col-span-3">From / Originator</span>
            <span className="col-span-2">Status</span>
            <span className="col-span-2 text-right">Date</span>
          </div>

          <div ref={rowsRef} className="divide-y divide-[var(--border-color)]/60">
            {pagedReports.map((r) => {
              const isExpanded = expandedId === r.id
              const replyCount = r.replies?.length ?? 0
              const recordUrl = moduleUrl('reports', r.id)

              return (
                <div
                  key={r.id}
                  data-card-row
                  className={`p-2.5 rounded transition-colors cursor-pointer ${
                    !r.read
                      ? 'bg-purple-500/10 border-l-2 border-l-purple-500 hover:bg-purple-500/15'
                      : 'data-row-hover-effect'
                  }`}
                  onClick={() => toggleExpand(r.id)}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-sm">
                    <div className="sm:col-span-5 font-bold text-[var(--text-primary)] flex items-center gap-2 truncate">
                      <Mail size={13} className={`shrink-0 ${!r.read ? 'text-purple-400' : 'text-[var(--text-muted)]'}`} />
                      <span className="truncate"><HighlightText text={r.subject || '(Untitled report)'} query={searchQuery} /></span>
                      {replyCount > 0 && (
                        <span className="badge-muted text-[11px] px-1 py-0 flex items-center gap-0.5 shrink-0">
                          <MessageSquare size={8} /> {replyCount}
                        </span>
                      )}
                    </div>

                    <div className="sm:col-span-3 text-[var(--text-secondary)] text-[13px] truncate flex items-center gap-1">
                      <User size={10} className="text-[var(--text-muted)] shrink-0" />
                      <span className="truncate font-semibold"><HighlightText text={r.from || r.originator || 'Unknown'} query={searchQuery} /></span>
                    </div>

                    <div className="sm:col-span-2">
                      <span className={r.read ? 'badge-muted text-[12px]' : 'badge-warning text-[12px]'}>
                        {r.read ? 'Read' : 'New Unread'}
                      </span>
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-end gap-1.5 text-[var(--text-muted)] text-[12px]">
                      <span className="flex items-center gap-1 truncate">
                        <Clock size={10} className="shrink-0" />
                        {formatDate(r.createdAt)}
                      </span>
                      <button type="button" className="text-[var(--text-muted)] hover:text-purple-400 p-0.5">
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
                        <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Report Message:</span>
                        <div className="text-[var(--text-primary)] whitespace-pre-line mt-1 bg-[var(--bg-tertiary)] p-2 rounded text-[13px]">
                          {r.content || 'No text content provided.'}
                        </div>
                        {recordUrl && (
                          <a
                            href={recordUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-block mt-1 text-[12px] font-mono text-[var(--accent-blue)] hover:underline"
                          >
                            Open record in Reports ↗
                          </a>
                        )}
                      </div>

                      {r.images && r.images.length > 0 && (
                        <div className="pt-2 border-t border-[var(--border-color)]/40">
                          <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Images ({r.images.length}):</span>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            {r.images.map((url, idx) => (
                              <a
                                key={idx}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                title={`Report image ${idx + 1}`}
                                onClick={(e) => e.stopPropagation()}
                                className="block border border-[var(--border-color)] hover:border-[var(--accent-blue)] transition-colors"
                              >
                                <img src={url} alt={`Report image ${idx + 1}`} className="h-20 w-20 object-cover" loading="lazy" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {replyCount > 0 && (
                        <div className="pt-2 border-t border-[var(--border-color)]/40 space-y-1">
                          <span className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Replies ({replyCount}):</span>
                          {r.replies?.map((rep) => (
                            <div key={rep.id} className="bg-[var(--bg-secondary)] p-2 rounded text-[12px] text-[var(--text-secondary)]">
                              <span className="font-bold text-purple-300">{rep.from}</span>: {rep.content}
                            </div>
                          ))}
                        </div>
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
