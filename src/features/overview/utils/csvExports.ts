import { downloadCsv } from './exportCsv'
import type { SectionType } from '../types/section'
import type {
  BattleLogItem,
  OperationItem,
  ReportItem,
  SitrepItem,
  SosHistoryItem,
} from '../types/overview.types'

export interface CsvExportData {
  sitreps: SitrepItem[]
  operations: OperationItem[]
  battleLogs: BattleLogItem[]
  reports: ReportItem[]
  sosHistory: SosHistoryItem[]
}

/** Download the currently visible section as CSV. */
export function downloadSectionCsv(section: SectionType, data: CsvExportData, now = new Date()): void {
  const stamp = now.toISOString().slice(0, 19).replace(/[:T]/g, '-')

  switch (section) {
    case 'sitrep':
      downloadCsv(
        `sigtrack-sitrep-${stamp}.csv`,
        ['Serial', 'Date', 'Command', 'Unit', 'Location', 'Incident', 'Action', 'Remark'],
        data.sitreps.map((s, i) => [
          s.serialNumber ?? i + 1,
          s.dateTime || s.createdAt,
          s.command,
          s.unit,
          s.location,
          s.incident,
          s.action,
          s.remark,
        ])
      )
      break
    case 'operations':
      downloadCsv(
        `sigtrack-operations-${stamp}.csv`,
        ['Ser', 'Type of Ops', 'Status', 'Op Type', 'Command Units', 'Command Unit Teams', 'Depl Locations', 'Description', 'Created', 'Updated'],
        data.operations.map((o) => [
          o.ser,
          o.typeOfOps,
          o.status,
          o.operationType,
          (o.comdUnit ?? []).join('; '),
          (o.comdUnitTeamNames ?? []).join('; '),
          (o.deplLoc ?? []).join('; '),
          o.description,
          o.createdAt,
          o.updatedAt,
        ])
      )
      break
    case 'logging':
      downloadCsv(
        `sigtrack-incident-logs-${stamp}.csv`,
        ['Date', 'Precedence', 'Status', 'Command', 'Unit', 'Location', 'Incident', 'Action', 'Operation', "Originator's Ref", 'Sent To', 'Participants', 'Last Updated', 'Attachments'],
        data.battleLogs.map((l) => [
          l.createdAt || l.dateTime,
          l.precedence,
          l.status,
          l.command,
          l.unit,
          l.location,
          l.incident,
          l.action,
          l.operation ?? '',
          l.originatorsReference ?? '',
          (l.sendTo ?? []).join('; '),
          (l.participants ?? []).join('; '),
          l.updatedAt ?? '',
          (l.attachments ?? []).map((a) => a.name).join('; '),
        ])
      )
      break
    case 'reports':
      downloadCsv(
        `sigtrack-reports-${stamp}.csv`,
        ['Date', 'From', 'To', 'Subject', 'Read', 'Content', 'Images'],
        data.reports.map((r) => [
          r.createdAt,
          r.from || r.originator,
          Array.isArray(r.to) ? r.to.join('; ') : r.to,
          r.subject,
          r.read ? 'Yes' : 'No',
          r.content,
          (r.images ?? []).join('; '),
        ])
      )
      break
    case 'sos':
      downloadCsv(
        `sigtrack-sos-history-${stamp}.csv`,
        ['Activated', 'Personnel', 'Call Sign', 'Status', 'Unit', 'Location', 'Coordinates', 'Heart Rate', 'Speed (km/h)', 'Mode', 'Resolved'],
        data.sosHistory.map((s) => [
          s.createdAt || s.dateTime,
          s.personnelName,
          s.callSign ?? '',
          s.status,
          s.unit || s.teamName,
          s.location,
          s.coordinates,
          s.heartRate ?? '',
          s.speedKmh ?? '',
          s.mode ?? '',
          s.resolvedAt,
        ])
      )
      break
  }
}
