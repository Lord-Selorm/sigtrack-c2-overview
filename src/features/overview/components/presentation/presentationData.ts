// ─── Presentation Slide Models ─────────────────────────────────────────────
// Pure mapping from overview data to slide-friendly models (KPIs + table rows)
// so the presentation shell stays presentational and easy to test.

import type {
  BattleLogItem,
  OperationItem,
  ReportItem,
  SitrepItem,
  SosHistoryItem,
} from '../../types/overview.types'
import { formatDate, formatDateTimeOrRaw } from '../../utils/formatters'
import { parseSitrepMessage } from '../../utils/sitrepParser'
import { isActiveSos, isClosedStatus } from '../../utils/analytics'

export type PresentationTone = 'neutral' | 'danger' | 'success' | 'warning' | 'info'

export interface PresentationKpi {
  label: string
  value: string | number
  tone?: PresentationTone
}

export interface PresentationSlideModel {
  id: string
  label: string
  title: string
  kpis: PresentationKpi[]
  columns: string[]
  /** Column template (fr units so slides scale down to tablets/phones). */
  widths?: string[]
  rows: string[][]
  total: number
}

export interface PresentationData {
  organizationName: string
  teamName: string
  levelName: string
  sitreps: SitrepItem[]
  operations: OperationItem[]
  battleLogs: BattleLogItem[]
  reports: ReportItem[]
  inboxCount: number
  sentCount: number
  unreadCount: number
  sosHistory: SosHistoryItem[]
  activeSosCount: number
  resolvedSosCount: number
}

// Six rows keep three-line cells inside one slide at the reading font size.
const MAX_ROWS = 6
const asKey = (value: unknown) => String(value ?? '').toLowerCase()

export function buildPresentationSlides(data: PresentationData): PresentationSlideModel[] {
  const activeOps = data.operations.filter((op) => (op.status || 'Active') === 'Active').length
  const internalOps = data.operations.filter((op) => (op.operationType || 'Internal') === 'Internal').length
  const externalOps = data.operations.filter((op) => op.operationType === 'External').length
  const highLogs = data.battleLogs.filter((log) => asKey(log.status) === 'high').length
  const pendingLogs = data.battleLogs.filter((log) => asKey(log.status || 'pending') === 'pending').length
  const activeSos = data.sosHistory.filter(isActiveSos).length

  return [
    {
      id: 'overview',
      label: 'Overview',
      title: 'Operational Overview',
      total:
        data.sitreps.length +
        data.operations.length +
        data.battleLogs.length +
        data.reports.length +
        data.sosHistory.length,
      kpis: [
        { label: 'SITREPs', value: data.sitreps.length, tone: 'info' },
        { label: 'Operations', value: data.operations.length, tone: 'warning' },
        { label: 'Incident logs', value: data.battleLogs.length, tone: highLogs > 0 ? 'danger' : 'success' },
        { label: 'Reports unread', value: data.unreadCount, tone: data.unreadCount > 0 ? 'danger' : 'neutral' },
        { label: 'SOS active', value: data.activeSosCount, tone: data.activeSosCount > 0 ? 'danger' : 'success' },
      ],
      columns: [],
      rows: [],
    },
    {
      id: 'operations',
      label: 'Operations',
      title: 'Operations Registry',
      total: data.operations.length,
      kpis: [
        { label: 'Total ops', value: data.operations.length },
        { label: 'Active', value: activeOps, tone: 'success' },
        { label: 'Internal', value: internalOps, tone: 'info' },
        { label: 'External', value: externalOps, tone: 'warning' },
      ],
      columns: ['SER', 'Type of Ops', 'Status', 'Type', 'Comd / Depl Loc'],
      widths: ['0.5fr', '1.7fr', '0.9fr', '0.9fr', '2fr'],
      rows: data.operations.slice(0, MAX_ROWS).map((op, i) => [
        String(op.ser || i + 1),
        op.typeOfOps || '—',
        op.status || 'Active',
        op.operationType || 'Internal',
        op.comdUnit.length > 0
          ? op.comdUnit.slice(0, 2).join(', ')
          : op.deplLoc.slice(0, 2).join(', ') || '—',
      ]),
    },
    {
      id: 'logging',
      label: 'Incident Logs',
      title: 'Signal Messaging / Incident Logs',
      total: data.battleLogs.length,
      kpis: [
        { label: 'Total logs', value: data.battleLogs.length },
        { label: 'High', value: highLogs, tone: highLogs > 0 ? 'danger' : 'success' },
        { label: 'Pending', value: pendingLogs, tone: 'warning' },
      ],
      columns: ['Date', 'Precedence', 'Status', 'Unit', 'Incident'],
      widths: ['0.8fr', '0.9fr', '0.7fr', '1.1fr', '4fr'],
      rows: data.battleLogs.slice(0, MAX_ROWS).map((log) => [
        formatDate(log.createdAt || log.dateTime),
        String(log.precedence || 'routine').toUpperCase(),
        asKey(log.status || 'pending').toUpperCase(),
        log.unit || log.command || '—',
        log.incident || log.action || '—',
      ]),
    },
    {
      id: 'reports',
      label: 'Reports',
      title: 'Correspondence & Signals',
      total: data.reports.length,
      kpis: [
        { label: 'Total reports', value: data.reports.length },
        { label: 'Unread', value: data.unreadCount, tone: data.unreadCount > 0 ? 'danger' : 'neutral' },
        { label: 'Inbox', value: data.inboxCount, tone: 'info' },
        { label: 'Sent', value: data.sentCount, tone: 'success' },
      ],
      columns: ['Date', 'Subject', 'From / Originator', 'Status'],
      widths: ['0.8fr', '3fr', '1.4fr', '0.8fr'],
      rows: data.reports.slice(0, MAX_ROWS).map((report) => [
        formatDate(report.createdAt),
        report.subject || '(Untitled report)',
        report.from || report.originator || '—',
        report.read ? 'Read' : 'Unread',
      ]),
    },
    {
      id: 'sitrep',
      label: 'SITREP',
      title: 'Situation Reports',
      total: data.sitreps.length,
      kpis: [{ label: 'SITREPs filed', value: data.sitreps.length, tone: 'info' }],
      columns: ['S/N', 'Date / Time', 'Command & Unit', 'Location', 'Incident'],
      widths: ['0.4fr', '1.2fr', '1.3fr', '0.9fr', '3.2fr'],
      rows: data.sitreps.slice(0, MAX_ROWS).map((sitrep, i) => {
        const parsed = parseSitrepMessage(sitrep.incident)
        return [
          String(sitrep.serialNumber ?? i + 1),
          formatDateTimeOrRaw(sitrep.dateTime || sitrep.createdAt),
          sitrep.unit || sitrep.command || '—',
          sitrep.location || '—',
          parsed.points[0] || parsed.title || sitrep.action || '—',
        ]
      }),
    },
    {
      id: 'sos',
      label: 'SOS History',
      title: 'SOS / Emergency History',
      total: data.sosHistory.length,
      kpis: [
        { label: 'Total SOS', value: data.sosHistory.length },
        { label: 'Active', value: activeSos, tone: activeSos > 0 ? 'danger' : 'success' },
        { label: 'Resolved', value: data.resolvedSosCount, tone: 'success' },
      ],
      columns: ['Date', 'Personnel / Call Sign', 'Status', 'Location'],
      widths: ['0.9fr', '1.8fr', '0.8fr', '2fr'],
      rows: data.sosHistory.slice(0, MAX_ROWS).map((item) => [
        formatDate(item.createdAt || item.dateTime),
        item.personnelName || item.callSign || 'Unknown',
        (isClosedStatus(item.status) ? asKey(item.status) : 'active').toUpperCase(),
        item.coordinates || item.location || '—',
      ]),
    },
  ]
}
