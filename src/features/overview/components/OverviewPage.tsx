import { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import { RefreshCw, Download, MonitorPlay, FileText, Target, BookOpen, Mail, Siren } from 'lucide-react'
import { useAuthSession } from '@/hooks/useAuthSession'
import type { OrgSession } from '../types/overview.types'
import { SECTIONS, DEFAULT_SECTION, type SectionMeta, type SectionType } from '../types/section'
import { CLASSIFICATION_MARKING } from '../types/branding'
import { buildAttention, compactMix, dailySeries, isActiveSos, trendDelta } from '../utils/analytics'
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
import { MockDataBanner } from './MockDataBanner'
import { FullDashboardSkeleton } from './states/DashboardSkeleton'
import { CardLoading } from './states/CardStatus'
import { SectionNavigator } from './SectionNavigator'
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
import logoUrl from '@/assets/sigtrack-logo.png'

export interface OverviewPageProps {
  organizationId?: string
  organizationName?: string
  teamId?: string
  teamName?: string
  levelId?: number
  levelName?: string
  initialMockMode?: boolean
}

export function OverviewPage({
  organizationId,
  organizationName,
  teamId,
  teamName,
  levelId,
  levelName,
  initialMockMode = false,
}: OverviewPageProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('sigtrack-theme')
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
  })
  const [isPresenting, setIsPresenting] = useState<boolean>(false)
  const [alarmVolume, setAlarmVolume] = useState<number>(() => getSosAlarmVolume())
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
  const fallbackSection: SectionType = allowedSections[0]?.id ?? DEFAULT_SECTION

  const view = useOverviewUrlState(fallbackSection, initialMockMode)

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
    useMock: view.useMock,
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
  // Value and note follow the active search + time range (the hooks expose the
  // filtered sets); the sparkline and delta stay on raw records so the 7-day
  // trend keeps its context when a filter narrows the view.
  const metrics = useMemo<MetricTile[]>(() => {
    const logSpark = dailySeries(logging.rawItems.map((l) => l.createdAt || l.dateTime))
    const sitrepSpark = dailySeries(sitrep.rawItems.map((s) => s.createdAt || s.dateTime))
    const opsSpark = dailySeries(operations.rawItems.map((o) => o.createdAt))
    const reportSpark = dailySeries(reports.rawItems.map((r) => r.createdAt))
    const sosSpark = dailySeries(sosHistory.rawItems.map((s) => s.createdAt || s.dateTime))

    const filteredSitrepToday = dailySeries(sitrep.items.map((s) => s.createdAt || s.dateTime))
    const sitrepToday = filteredSitrepToday[filteredSitrepToday.length - 1] ?? 0
    const high = logging.statusCounts.high ?? 0
    const unread = reports.unreadCount
    const activeSos = sosHistory.activeCount

    return [
      {
        id: 'operations',
        label: 'OPERATIONS',
        value: operations.items.length,
        note: `${operations.active} active · ${operations.external} external`,
        tone: 'warn',
        icon: Target,
        spark: opsSpark,
        delta: trendDelta(opsSpark),
      },
      {
        id: 'logging',
        label: 'INCIDENT LOGS',
        value: logging.items.length,
        note: high > 0 ? compactMix(logging.statusCounts, [['high', 'H'], ['medium', 'M'], ['low', 'L']]) || 'no severity' : 'no high severity',
        tone: high > 0 ? 'danger' : 'success',
        icon: BookOpen,
        spark: logSpark,
        delta: trendDelta(logSpark),
        alert: high > 0,
      },
      {
        id: 'reports',
        label: 'REPORTS',
        value: reports.all.length,
        note: unread > 0 ? `${unread} unread` : 'all read',
        tone: unread > 0 ? 'info' : 'neutral',
        icon: Mail,
        spark: reportSpark,
        delta: trendDelta(reportSpark),
        alert: unread > 0,
      },
      {
        id: 'sitrep',
        label: 'SITREPS',
        value: sitrep.items.length,
        note: `${sitrepToday} today`,
        tone: 'info',
        icon: FileText,
        spark: sitrepSpark,
        delta: trendDelta(sitrepSpark),
      },
      {
        id: 'sos',
        label: 'SOS ALERTS',
        value: sosHistory.items.length,
        note: activeSos > 0 ? `${activeSos} active` : 'none active',
        tone: activeSos > 0 ? 'danger' : 'neutral',
        icon: Siren,
        spark: sosSpark,
        delta: trendDelta(sosSpark),
        alert: activeSos > 0,
      },
    ]
  }, [
    logging.rawItems,
    logging.items,
    logging.statusCounts,
    sitrep.rawItems,
    sitrep.items,
    operations.rawItems,
    operations.items,
    operations.active,
    operations.external,
    reports.rawItems,
    reports.all,
    reports.unreadCount,
    sosHistory.rawItems,
    sosHistory.items,
    sosHistory.activeCount,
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

  const presentationData = useMemo<PresentationData>(
    () => ({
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
            isLive={!view.useMock}
            useMock={view.useMock}
            onUseMockChange={view.setUseMock}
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

          {view.useMock && <MockDataBanner onExit={() => view.setUseMock(false)} />}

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
          <div className="shrink-0 px-4 lg:px-6 py-2 bg-[var(--bg-secondary)] border-b border-[var(--border-color)]">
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
                  placeholder="Search all modules (unit, incident, command, location)...  [Ctrl+K]"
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
                  {allowedSections.map((section) => {
                    const counts: Record<SectionType, number> = {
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
                        className={`text-[10px] font-mono px-2 py-1 rounded border transition-colors ${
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
                className="flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded border bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/40 transition-colors shrink-0"
              >
                <MonitorPlay size={11} /> PRESENT
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                title="Export current view as CSV"
                className="flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded border bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/40 transition-colors shrink-0"
              >
                <Download size={11} /> CSV
              </button>
            </div>
          </div>

          <SectionNavigator currentSection={view.section} sections={allowedSections} onSectionChange={view.setSection} />

          {/* ── SINGLE SECTION CONTENT (NO SCROLL) ── */}
          <main className="flex-1 min-h-0 overflow-hidden px-4 lg:px-6 py-3">
            <Suspense
              fallback={
                <div className="h-full flex items-center justify-center bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl">
                  <CardLoading label="Loading module…" />
                </div>
              }
            >
              {view.section === 'sitrep' && (
                <SitrepSummary sitreps={sitrep.items} isLoading={sitrep.isLoading} error={sitrep.error} isFiltered={false} searchQuery={view.searchQuery} />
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
                  status={view.sosStatus}
                  onStatusChange={view.setSosStatus}
                />
              )}
            </Suspense>
          </main>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-center gap-2 py-1.5 text-[10px] text-[var(--text-muted)] font-mono border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
            <RefreshCw size={10} />
            <span>
              {view.useMock ? 'Mock feed' : 'Live Firestore sync'} · staging-sigtrackweb · {session.organizationName}
            </span>
            <span className="hidden sm:inline text-amber-400/80">· {CLASSIFICATION_MARKING}</span>
            <span className="hidden md:inline">· last sync {fm(lastSync)}</span>
          </div>
        </div>

        {isPresenting && (
          <PresentationMode
            data={presentationData}
            onExit={() => setIsPresenting(false)}
          />
        )}

        {/* Background watermark logo — behind all content */}
        <img
          src={logoUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 m-auto h-[75vh] w-auto object-contain opacity-[0.14] select-none"
        />
      </div>

      <PresentationPrint data={presentationData} />
    </>
  )
}
