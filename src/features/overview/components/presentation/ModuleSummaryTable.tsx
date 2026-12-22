import { AlertTriangle, BarChart3, Copy, Crosshair, FileText, type LucideIcon } from 'lucide-react'
import type { PresentationData } from './presentationData'

interface ModuleSummaryTableProps {
  data: PresentationData
  /** Extra explanatory line for the printed brief. */
  showNote?: boolean
}

interface SummaryRow {
  label: string
  count: number
  state: string
  Icon: LucideIcon
  tone: string
}

/** Slide 1 summary: one row per module with its record count and state. */
export function ModuleSummaryTable({ data, showNote = false }: ModuleSummaryTableProps) {
  const activeOps = data.operations.filter((op) => (op.status || 'Active') === 'Active').length
  const highLogs = data.battleLogs.filter((log) => String(log.status ?? '').toLowerCase() === 'high').length

  const rows: SummaryRow[] = [
    {
      label: 'Operations',
      count: data.operations.length,
      state: `${activeOps} active`,
      Icon: Crosshair,
      tone: 'text-sky-400',
    },
    {
      label: 'Incident logs',
      count: data.battleLogs.length,
      state: highLogs > 0 ? `${highLogs} high severity` : 'no high severity',
      Icon: FileText,
      tone: 'text-amber-400',
    },
    {
      label: 'Reports',
      count: data.reports.length,
      state: `${data.unreadCount} unread · ${data.inboxCount} in / ${data.sentCount} out`,
      Icon: BarChart3,
      tone: 'text-violet-400',
    },
    {
      label: 'SITREPs',
      count: data.sitreps.length,
      state: 'unit reports on file',
      Icon: Copy,
      tone: 'text-cyan-400',
    },
    {
      label: 'SOS alerts',
      count: data.sosHistory.length,
      state: `${data.activeSosCount} active · ${data.resolvedSosCount} resolved`,
      Icon: AlertTriangle,
      tone: 'text-rose-400',
    },
  ]

  return (
    <div className="flex-1 min-h-0 flex flex-col font-mono">
      <div className="grid grid-cols-[3fr_1fr_4fr] gap-3 px-3 py-1.5 text-[11px] lg:text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] border-y border-[var(--border-color)]">
        <span>Module</span>
        <span className="text-right">Records</span>
        <span>State</span>
      </div>
      <div className="flex-1 min-h-0 flex flex-col divide-y divide-[var(--border-color)]">
        {rows.map(({ label, count, state, Icon, tone }) => (
          <div key={label} className="flex-1 min-h-0 grid grid-cols-[3fr_1fr_4fr] gap-3 px-3 items-center">
            <span className="flex items-center gap-2 min-w-0">
              <Icon size={16} className={`${tone} shrink-0`} />
              <span className="text-[13px] sm:text-base lg:text-[22px] font-bold uppercase tracking-wider text-[var(--text-primary)] truncate">
                {label}
              </span>
            </span>
            <span className="text-lg lg:text-[28px] font-bold text-right leading-none text-[var(--text-primary)]">
              {count}
            </span>
            <span className="text-[11px] sm:text-xs lg:text-[15px] text-[var(--text-secondary)] break-words">
              {state}
            </span>
          </div>
        ))}
      </div>
      {showNote && (
        <p className="mt-3 text-[12px] text-[var(--text-secondary)] break-words">
          Records are read live from the SigTrak system for {data.organizationName} / {data.teamName},{' '}
          {data.levelName}. The pages that follow list the current records for each module.
        </p>
      )}
    </div>
  )
}
