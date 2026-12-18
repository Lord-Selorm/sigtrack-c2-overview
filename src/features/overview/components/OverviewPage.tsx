import { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import { RefreshCw, Download, MonitorPlay, FileText, Target, BookOpen, Mail, Siren } from 'lucide-react'
import { useAuthSession } from '@/hooks/useAuthSession'
import type { OrgSession } from '../types/overview.types'
import { SECTIONS, DEFAULT_SECTION, type SectionMeta, type SectionType } from '../types/section'
import { CLASSIFICATION_MARKING } from '../types/branding'
import { buildAttention, compactMix, dailySeries, isActiveSos } from '../utils/analytics'
import { useOverviewUrlState } from '../hooks/useOverviewUrlState'
import { useSosAlerts } from '../hooks/useSosAlerts'
import { useSitrepSummary } from '../hooks/useSitrepSummary'
import { useOperationsSummary } from '../hooks/useOperationsSummary'
import { useLoggingSummary } from '../hooks/useLoggingSummary'
import { useReportsSummary } from '../hooks/useReportsSummary'
import { useSosHistorySummary } from '../hooks/useSosHistorySummary'

import { OverviewHeader, type ThemeMode } from './header/OverviewHeader'
import { MetricsBanner, type MetricTile } from './MetricsBanner'
import { AttentionQueue } from './AttentionQueue'
import { SosAlertBanner } from './SosAlertBanner'
import { FullDashboardSkeleton } from './states/DashboardSkeleton'
import { CardLoading } from './states/CardStatus'
import { ModuleErrorBoundary } from './states/ModuleErrorBoundary'
import { SectionNavigator } from './SectionNavigator'
import { OverviewSummary } from './OverviewSummary'
import type { OverviewStats } from './OverviewDashboard'
import { PresentationMode } from './presentation/PresentationMode'
import { PresentationPrint } from './presentation/PresentationPrint'
import type { PresentationData } from './presentation/presentationData'
import { downloadSectionCsv } from '../utils/csvExports'
import { getSosAlarmVolume, setSosAlarmVolume } from '../utils/alertSound'

// Tab modules are code-split — each chunk loads only when its tab is opened.
const SitrepSummary = lazy(() => import('./SitrepSummary').then((m) => ({ default: m.SitrepSummary })))
const OperationsSummary = lazy(() => import('./OperationsSummary').then((m) => ({ default: m.OperationsSummary })))
const LoggingSummary = lazy(() => import('./LoggingSummary').then((m) => ({ default: m.LoggingSummary })))
const ReportsSummary = lazy(() => import('./ReportsSummary').then((m) => ({ default: m.ReportsSummary })))
const SosHistorySummary = lazy(() => import('./SosHistorySummary').then((m) => ({ default: m.SosHistorySummary })))
export interface OverviewPageProps {
  organizationId?: string
  organizationName?: string
  teamId?: string
  teamName?: string
  levelId?: number
  levelName?: string
}

export function OverviewPage({
  organizationId,
  organizationName,
  teamId,
  teamName,
  levelId,
  levelName,
}: OverviewPageProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('sigtrack-theme')
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
  })
  const [isPresenting, setIsPresenting] = useState<boolean>(false)
  const [alarmVolume, setAlarmVolume] = useState<number>(() => getSosAlarmVolume())
  const [isOnline, setIsOnline] = useState<boolean>(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))
  useEffect(() => {
    const on = () => setIsOnline(true)
    const off = () => setIsOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  const [, setSyncTick] = useState(0)

  // Persist immediately so a mute survives a reload and the next re-alert obeys it.
  const handleAlarmVolumeChange = (volume: number) => {
    setAlarmVolume(volume)
    setSosAlarmVolume(volume)
  }

  const { session: storedSession, features, isLoading: sessionLoading } = useAuthSession()

  // Sections this command level may see (FeaturePrivilege from the org config).
  const allowedSections = useMemo<SectionMeta[]>(
    () => SECTIONS.filter((section) => !section.feature || features[section.feature] !== false),
    [features]
  )
  // A URL section we cannot show falls back to the first data tab, not the overview.
  const fallbackSection: SectionType =
    allowedSections.find((section) => section.feature)?.id ?? allowedSections[0]?.id ?? DEFAULT_SECTION

  const view = useOverviewUrlState(fallbackSection)

  // Re-render every 5s so the header's last-sync time stays fresh
  useEffect(() => {
    const t = setInterval(() => setSyncTick((n) => n + 1), 5000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('sigtrack-theme', theme)
  }, [theme])

  // Keep the selected section inside the level's privileges
  useEffect(() => {
    if (!allowedSections.some((section) => section.id === view.section)) {
      view.setSection(fallbackSection)
    }
  }, [allowedSections, fallbackSection, view])

  // Global search shortcut: Ctrl+K / Cmd+K or "/" focuses the search bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isTyping = ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        const input = document.getElementById('overview-search') as HTMLInputElement | null
        input?.focus()
        input?.select()
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault()
        document.getElementById('overview-search')?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const session = useMemo<OrgSession>(
    () =>
      organizationId
        ? {
            organizationDocId: organizationId,
            organizationName: organizationName ?? 'Organization',
            teamId: teamId ?? '',
            teamName: teamName ?? 'Team',
            levelId: levelId ?? 0,
            levelName: levelName ?? 'HQ',
          }
        : storedSession ?? {
            organizationDocId: 'ic4uIYCiSHsqUlJT7wkN',
            organizationName: 'EX STORM SHIELD',
            teamId: 'feHBrHLQq4RMvFno4SN5',
            teamName: 'ARMY HQ',
            levelId: 0,
            levelName: 'HQ',
          },
    [organizationId, organizationName, teamId, teamName, levelId, levelName, storedSession]
  )

  const {
    alerts: sosAlertQueue,
    push: pushSosAlert,
    acknowledge: acknowledgeSos,
    acknowledgeAll: acknowledgeAllSos,
    reconcile: reconcileSosAlerts,
  } = useSosAlerts()
  const filters = {
    searchQuery: view.searchQuery,
    timeRange: view.timeRange,
    dateRange: view.dateRange,
  }

  const sitrep = useSitrepSummary({ orgId: session.organizationDocId, ...filters })
  const operations = useOperationsSummary({ orgId: session.organizationDocId, ...filters })
  const logging = useLoggingSummary({ orgId: session.organizationDocId, ...filters })
  const reports = useReportsSummary({ orgId: session.organizationDocId, teamId: session.teamId, ...filters })
  const sosHistory = useSosHistorySummary({
    orgId: session.organizationDocId,
    ...filters,
    onSosAlert: pushSosAlert,
  })

  // Drop banners for activations that have resolved since they fired.
  useEffect(() => {
    reconcileSosAlerts(sosHistory.rawItems, isActiveSos)
  }, [sosHistory.rawItems, reconcileSosAlerts])

  const lastSync = [sitrep.lastSyncedAt, operations.lastSyncedAt, logging.lastSyncedAt, reports.lastSyncedAt, sosHistory.lastSyncedAt]
    .filter((d): d is Date => d !== null)
    .reduce<Date | null>((max, d) => (max === null || d > max ? d : max), null)

  // ─── Derived analytics ────────────────────────────────────────────────────
  // Values and notes follow the active search + time range (the hooks expose
  // the filtered sets).
  const metrics = useMemo<MetricTile[]>(() => {
    const filteredSitrepToday = dailySeries(sitrep.items.map((s) => s.createdAt || s.dateTime))
    const sitrepToday = filteredSitrepToday[filteredSitrepToday.length - 1] ?? 0
    const high = logging.statusCounts.high ?? 0
    const unread = reports.unreadCount
    const activeSos = sosHistory.activeCount

    // A tile knows why it has no number: still syncing, or loaded and empty.
    const stateOf = (isLoading: boolean, count: number) =>
      isLoading ? 'loading' as const : count === 0 ? 'empty' as const : 'ok' as const

    return [
      {
        id: 'operations',
        label: 'OPERATIONS',
        value: operations.items.length,
        note: `${operations.active} active · ${operations.external} external`,
        tone: 'warn',
        icon: Target,
        state: stateOf(operations.isLoading, operations.items.length),
      },
      {
        id: 'logging',
        label: 'INCIDENT LOGS',
        value: logging.items.length,
        note: high > 0 ? compactMix(logging.statusCounts, [['high', 'H'], ['medium', 'M'], ['low', 'L']]) || 'no severity' : 'no high severity',
        tone: high > 0 ? 'danger' : 'success',
        icon: BookOpen,
        alert: high > 0,
        state: stateOf(logging.isLoading, logging.items.length),
      },
      {
        id: 'reports',
        label: 'REPORTS',
        value: reports.all.length,
        note: unread > 0 ? `${unread} unread` : 'all read',
        tone: unread > 0 ? 'info' : 'neutral',
        icon: Mail,
        alert: unread > 0,
        state: stateOf(reports.isLoading, reports.all.length),
      },
      {
        id: 'sitrep',
        label: 'SITREPS',
        value: sitrep.items.length,
        note: `${sitrepToday} today`,
        tone: 'info',
        icon: FileText,
        state: stateOf(sitrep.isLoading, sitrep.items.length),
      },
      {
        id: 'sos',
        label: 'SOS ALERTS',
        value: sosHistory.items.length,
        note: activeSos > 0 ? `${activeSos} active` : 'none active',
        tone: activeSos > 0 ? 'danger' : 'neutral',
        icon: Siren,
        alert: activeSos > 0,
        state: stateOf(sosHistory.isLoading, sosHistory.items.length),
      },
    ]
  }, [
    logging.items,
    logging.statusCounts,
    logging.isLoading,
    sitrep.items,
    sitrep.isLoading,
    operations.items,
    operations.active,
    operations.external,
    operations.isLoading,
    reports.all,
    reports.unreadCount,
    reports.isLoading,
    sosHistory.items,
    sosHistory.activeCount,
    sosHistory.isLoading,
  ])

  // KPI tiles obey the same level privileges as the navigator
  const visibleMetrics = useMemo(
    () => metrics.filter((tile) => allowedSections.some((section) => section.id === tile.id)),
    [metrics, allowedSections]
  )

  const attention = useMemo(
    () =>
      buildAttention({
        sos: sosHistory.items,
        logs: logging.items,
        reports: reports.all,
        operations: operations.items,
      }).filter((item) => allowedSections.some((section) => section.id === item.section)),
    [sosHistory.items, logging.items, reports.all, operations.items, allowedSections]
  )

    const stats = useMemo<OverviewStats>(() => {
    const logsByDay = dailySeries(logging.items.map((l) => l.createdAt || l.dateTime), 7)
    const sitrepsByDay = dailySeries(sitrep.items.map((s) => s.createdAt || s.dateTime), 7)
    const activity = logsByDay.map((logs, i) => {
      const day = new Date()
      day.setHours(0, 0, 0, 0)
      day.setDate(day.getDate() - (6 - i))
      return {
        label: day.toLocaleDateString('en-GB', { weekday: 'short' }),
        logs,
        sitreps: sitrepsByDay[i] ?? 0,
      }
    })
    const countOps = (status: string) =>
      operations.items.filter((o) => String(o.status ?? '').toLowerCase() === status).length
    const countPrecedence = (precedence: string) =>
      logging.items.filter((l) => String(l.precedence ?? '').toLowerCase() === precedence).length
    const flash = countPrecedence('flash')
    const immediate = countPrecedence('immediate')
    const priority = countPrecedence('priority')
    const countSos = (status: string) =>
      sosHistory.items.filter((s) => String(s.status ?? '').toLowerCase() === status).length

    return {
      operations: {
        active: countOps('active'),
        dormant: countOps('dormant'),
        completed: countOps('completed'),
        internal: operations.internal,
        external: operations.external,
      },
      severity: {
        high: logging.statusCounts.high ?? 0,
        medium: logging.statusCounts.medium ?? 0,
        low: logging.statusCounts.low ?? 0,
        pending: logging.statusCounts.pending ?? 0,
      },
      precedence: {
        flash,
        immediate,
        priority,
        routine: Math.max(0, logging.items.length - flash - immediate - priority),
      },
      sos: { active: countSos('active'), resolved: countSos('resolved'), cancelled: countSos('cancelled') },
      activity,
    }
  }, [operations.items, operations.internal, operations.external, logging.items, logging.statusCounts, sitrep.items, sosHistory.items])

  const presentationData = useMemo<PresentationData>(() => ({
      organizationName: session.organizationName,
      teamName: session.teamName,
      levelName: session.levelName,
      sitreps: sitrep.items,
      operations: operations.items,
      battleLogs: logging.items,
      reports: reports.all,
      inboxCount: reports.inbox.length,
      sentCount: reports.sent.length,
      unreadCount: reports.unreadCount,
      sosHistory: sosHistory.items,
      activeSosCount: sosHistory.activeCount,
      resolvedSosCount: sosHistory.resolvedCount,
    }),
    [session, sitrep.items, operations.items, logging.items, reports, sosHistory.items, sosHistory.activeCount, sosHistory.resolvedCount]
  )

  const handleExportCsv = () =>
    downloadSectionCsv(view.section, {
      sitreps: sitrep.items,
      operations: operations.items,
      battleLogs: logging.items,
      reports: reports.all,
      sosHistory: sosHistory.items,
    })

  if (sessionLoading) {
    return <FullDashboardSkeleton message="Connecting to SigTrak session..." />
  }

  const fm = (date: Date | null) => (date ? date.toLocaleTimeString() : '—')

  return (
    <>
      <div className="relative h-dvh w-screen overflow-hidden font-sans select-none print:hidden">
        <div className="relative z-10 flex min-h-0 flex-1 flex-col h-full">
          <OverviewHeader
            session={session}
            lastUpdated={lastSync}
            isLive={true}
            timeRange={view.timeRange}
            onTimeRangeChange={view.setTimeRange}
            dateRange={view.dateRange}
            onDateRangeChange={view.setDateRange}
            theme={theme}
            onThemeChange={setTheme}
            alarmVolume={alarmVolume}
            onAlarmVolumeChange={handleAlarmVolumeChange}
            onResetFilters={view.resetFilters}
          />

          {!isOnline && (
            <div className="shrink-0 px-4 lg:px-6 py-1.5 bg-rose-500/15 border-b border-rose-500/40 text-rose-300 text-[12px] font-mono flex items-center gap-2">
              <span className="font-bold uppercase tracking-widest">Offline</span>
              <span>— no network. Data may be stale; retry when connection returns.</span>
            </div>
          )}

          {sosAlertQueue.length > 0 && (
            <SosAlertBanner
              alerts={sosAlertQueue}
              onAcknowledge={acknowledgeSos}
              onAcknowledgeAll={acknowledgeAllSos}
              onOpenHistory={() => view.setSection('sos')}
              alarmMuted={alarmVolume <= 0}
            />
          )}

          <MetricsBanner tiles={visibleMetrics} activeSection={view.section} onSelect={view.setSection} />

          <AttentionQueue items={attention} onSelect={view.setSection} />

          {/* ── SEARCH / ACTIONS BAR ── */}
          <div data-actions-bar className="shrink-0 px-4 lg:px-6 py-1 bg-[var(--bg-secondary)] border-b border-[var(--border-color)]">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <input
                  id="overview-search"
                  type="text"
                  value={view.searchQuery}
                  onChange={(e) => view.setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      view.setSearchQuery('')
                      e.currentTarget.blur()
                    }
                  }}
                  placeholder="Search all modules… [Ctrl+K]"
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] text-xs rounded px-3 py-1.5 font-mono placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-blue)]/50"
                />
                {view.searchQuery && (
                  <button
                    type="button"
                    onClick={() => view.setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <span className="text-xs">×</span>
                  </button>
                )}
              </div>

              {view.searchQuery && (
                <div className="hidden md:flex flex-wrap items-center gap-1 min-w-0">
                  {allowedSections.filter((section) => section.id !== 'overview').map((section) => {
                    const counts: Record<SectionType, number> = {
                      overview: 0,
                      operations: operations.items.length,
                      logging: logging.items.length,
                      reports: reports.totalCount,
                      sitrep: sitrep.items.length,
                      sos: sosHistory.items.length,
                    }
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => view.setSection(section.id)}
                        title={`Jump to ${section.label} (${counts[section.id]} matches)`}
                        className={`text-[12px] font-mono px-2 py-1 rounded border transition-colors ${
                          view.section === section.id
                            ? 'bg-[var(--accent-blue)]/15 text-[var(--accent-blue)] border-[var(--accent-blue)]/40 font-bold'
                            : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {section.short} <span className="text-[var(--text-primary)] font-bold">{counts[section.id]}</span>
                      </button>
                    )
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsPresenting(true)}
                title="Presentation mode — walk through the data as slides"
                className="flex items-center gap-1.5 text-[12px] font-mono px-2.5 py-1.5 rounded border bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/40 transition-colors shrink-0"
              >
                <MonitorPlay size={11} /> PRESENT
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={view.section === 'overview'}
                title={view.section === 'overview' ? 'The overview has no records to export' : 'Export current view as CSV'}
                className={`flex items-center gap-1.5 text-[12px] font-mono px-2.5 py-1.5 rounded border bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)] transition-colors shrink-0 ${
                  view.section === 'overview'
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/40'
                }`}
              >
                <Download size={11} /> CSV
              </button>
            </div>
          </div>

          <SectionNavigator currentSection={view.section} sections={allowedSections} onSectionChange={view.setSection} />

          {/* ── SINGLE SECTION CONTENT (NO SCROLL) ── */}
          <main data-board-main className="flex-1 min-h-0 overflow-hidden px-4 lg:px-6 py-3">
            <ModuleErrorBoundary key={view.section} title={`The ${view.section.toUpperCase()} panel`}>
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                  <CardLoading label="Loading module…" />
                </div>
              }
            >
              {view.section === 'overview' && (
                <OverviewSummary
                  onSelect={view.setSection}
                  stats={stats}
                  counts={{
                    operations: operations.items.length,
                    logging: logging.items.length,
                    reports: reports.all.length,
                    sitrep: sitrep.items.length,
                    sos: sosHistory.items.length,
                  }}
                />
              )}

              {view.section === 'sitrep' && (
                <SitrepSummary sitreps={sitrep.items} isLoading={sitrep.isLoading} error={sitrep.error} isFiltered={false} searchQuery={view.searchQuery} lastSyncedAt={sitrep.lastSyncedAt} onRetry={sitrep.retry} />
              )}

              {view.section === 'operations' && (
                <OperationsSummary
                  operations={operations.items}
                  active={operations.active}
                  internal={operations.internal}
                  external={operations.external}
                  isLoading={operations.isLoading}
                  error={operations.error}
                  isFiltered={false}
                  searchQuery={view.searchQuery}
                  lastSyncedAt={operations.lastSyncedAt}
                  onRetry={operations.retry}
                />
              )}

              {view.section === 'logging' && (
                <LoggingSummary
                  battleLogs={logging.items}
                  statusCounts={logging.statusCounts}
                  isLoading={logging.isLoading}
                  error={logging.error}
                  isFiltered={false}
                  searchQuery={view.searchQuery}
                  lastSyncedAt={logging.lastSyncedAt}
                  onRetry={logging.retry}
                />
              )}

              {view.section === 'reports' && (
                <ReportsSummary
                  inbox={reports.inbox}
                  sent={reports.sent}
                  all={reports.all}
                  unreadCount={reports.unreadCount}
                  isLoading={reports.isLoading}
                  error={reports.error}
                  isFiltered={false}
                  searchQuery={view.searchQuery}
                  lastSyncedAt={reports.lastSyncedAt}
                  onRetry={reports.retry}
                />
              )}

              {view.section === 'sos' && (
                <SosHistorySummary
                  sosHistory={sosHistory.items}
                  activeCount={sosHistory.activeCount}
                  resolvedCount={sosHistory.resolvedCount}
                  isLoading={sosHistory.isLoading}
                  error={sosHistory.error}
                  isFiltered={false}
                  searchQuery={view.searchQuery}
                  lastSyncedAt={sosHistory.lastSyncedAt}
                  onRetry={sosHistory.retry}
                  status={view.sosStatus}
                  onStatusChange={view.setSosStatus}
                />
              )}
            </Suspense>
            </ModuleErrorBoundary>
          </main>

          {/* Footer */}
          <div data-footer className="flex flex-wrap items-center justify-center gap-2 py-1 text-[12px] text-[var(--text-muted)] font-mono border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
            <RefreshCw size={10} />
            <span>
              Live Firestore sync
              <span className="hidden sm:inline"> · staging-sigtrackweb</span> · {session.organizationName}
            </span>
            <span className="hidden sm:inline text-amber-400/80">· {CLASSIFICATION_MARKING}</span>
            <span className="hidden md:inline">· last sync {fm(lastSync)}</span>
          </div>
        </div>

        {isPresenting && (
          <ModuleErrorBoundary title="The presentation deck">
            <PresentationMode
              data={presentationData}
              onExit={() => setIsPresenting(false)}
            />
          </ModuleErrorBoundary>
        )}

      </div>

      <PresentationPrint data={presentationData} />
    </>
  )
}
