import { AlertTriangle, ArrowRight, BarChart3, Copy, Crosshair, FileText, type LucideIcon } from 'lucide-react'
import type { PresentationData } from './presentationData'

type ModuleId = 'operations' | 'logging' | 'reports' | 'sitrep' | 'sos'

interface ModuleSummaryTableProps {
  data: PresentationData
  /** When provided, rows become agenda buttons that jump to the module slide. */
  onJump?: (moduleId: ModuleId) => void
  /** Extra explanatory line for the printed brief. */
  showNote?: boolean
}

interface SummaryRow {
  id: ModuleId
  label: string
  description: string
  count: number
  state: string
  Icon: LucideIcon
  tile: string
}

/** Slide 1: live module summary. On screen it works as a clickable agenda. */
export function ModuleSummaryTable({ data, onJump, showNote = false }: ModuleSummaryTableProps) {
  const activeOps = data.operations.filter((op) => (op.status || 'Active') === 'Active').length
  const highLogs = data.battleLogs.filter((log) => String(log.status ?? '').toLowerCase() === 'high').length

  const rows: SummaryRow[] = [
    {
      id: 'operations',
      label: 'Operations',
      description: 'Current operations, units and places.',
      count: data.operations.length,
      state: `${activeOps} active`,
      Icon: Crosshair,
      tile: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    },
    {
      id: 'logging',
      label: 'Incident logs',
      description: 'Signal messages and incident reports.',
      count: data.battleLogs.length,
      state: highLogs > 0 ? `${highLogs} high severity` : 'no high severity',
      Icon: FileText,
      tile: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    },
    {
      id: 'reports',
      label: 'Reports',
      description: 'Inbox and sent correspondence.',
      count: data.reports.length,
      state: `${data.unreadCount} unread · ${data.inboxCount} in / ${data.sentCount} out`,
      Icon: BarChart3,
      tile: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    },
    {
      id: 'sitrep',
      label: 'SITREP',
      description: 'Situation reports from units.',
      count: data.sitreps.length,
      state: 'unit reports on file',
      Icon: Copy,
      tile: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    },
    {
      id: 'sos',
      label: 'SOS history',
      description: 'Emergency activations and their status.',
      count: data.sosHistory.length,
      state: `${data.activeSosCount} active · ${data.resolvedSosCount} resolved`,
      Icon: AlertTriangle,
      tile: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    },
  ]

  if (onJump) {
    return (
      <div className="flex-1 min-h-0 flex flex-col font-mono">
        <div className="mb-1.5 sm:mb-2 flex items-center justify-between gap-3">
          <span className="text-[9px] sm:text-[10px] lg:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[var(--text-muted)]">
            Select a module to jump to its slide
          </span>
          <span className="hidden sm:inline text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            {rows.length} modules
          </span>
        </div>
        <div className="flex-1 min-h-0 flex flex-col gap-1.5">
          {rows.map(({ id, label, description, count, state, Icon, tile }, rowIndex) => (
            <button
              key={id}
              type="button"
              onClick={() => onJump(id)}
              aria-label={`Go to ${label} slide`}
              className="group flex-1 min-h-0 grid grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-cols-[1.5rem_auto_minmax(0,1fr)_auto_1.25rem] items-center gap-2 sm:gap-3 px-2.5 sm:px-3 border border-[var(--border-color)] bg-[var(--bg-primary)]/45 text-left hover:border-[var(--accent-blue)] hover:bg-[var(--bg-primary)]/75 transition-colors"
            >
              <span className="hidden sm:block text-[11px] font-bold tabular-nums text-[var(--text-muted)]">
                {String(rowIndex + 1).padStart(2, '0')}
              </span>
              <span className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center border shrink-0 ${tile}`}>
                <Icon size={16} />
              </span>
              <span className="min-w-0">
                <span className="block break-words text-[12px] sm:text-[14px] lg:text-[17px] font-bold uppercase tracking-wide sm:tracking-wider leading-tight text-[var(--text-primary)]">
                  {label}
                </span>
                <span className="hidden sm:block break-words text-[10px] lg:text-[11px] leading-snug text-[var(--text-muted)]">
                  {description}
                </span>
              </span>
              <span className="text-right shrink-0">
                <span className="block text-[16px] sm:text-[18px] lg:text-[22px] font-bold leading-none text-[var(--text-primary)] tabular-nums">
                  {count}
                </span>
                <span className="mt-1 block text-[8px] sm:text-[9px] lg:text-[10px] uppercase tracking-wide sm:tracking-wider text-[var(--text-muted)] whitespace-normal break-words max-w-[96px] sm:max-w-[190px]">
                  {state}
                </span>
              </span>
              <ArrowRight
                size={15}
                className="hidden sm:block text-[var(--text-muted)] group-hover:text-[var(--accent-blue)] transition-colors"
              />
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col font-mono">
      <div className="grid grid-cols-[3fr_1fr_4fr] gap-3 px-3 py-1.5 text-[11px] lg:text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] border-y border-[var(--border-color)]">
        <span>Module</span>
        <span className="text-right">Records</span>
        <span>State</span>
      </div>
      <div className="flex-1 min-h-0 flex flex-col divide-y divide-[var(--border-color)]">
        {rows.map(({ id, label, count, state, Icon, tile }) => (
          <div key={id} className="flex-1 min-h-0 grid grid-cols-[3fr_1fr_4fr] gap-3 px-3 items-center">
            <span className="flex items-center gap-2 min-w-0">
              <span className={`flex h-7 w-7 items-center justify-center border shrink-0 ${tile}`}>
                <Icon size={14} />
              </span>
              <span className="text-[13px] sm:text-base lg:text-[20px] font-bold uppercase tracking-wider text-[var(--text-primary)] truncate">
                {label}
              </span>
            </span>
            <span className="text-lg lg:text-[26px] font-bold text-right leading-none text-[var(--text-primary)]">
              {count}
            </span>
            <span className="text-[11px] sm:text-xs lg:text-[14px] text-[var(--text-secondary)] break-words">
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
