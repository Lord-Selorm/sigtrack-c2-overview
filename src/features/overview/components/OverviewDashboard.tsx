import type { ReactNode } from 'react'
import { ArrowRight, BookOpen, FileText, Mail, Siren, Target } from 'lucide-react'
import type { SectionType } from '../types/section'

export interface OverviewStats {
  operations: { active: number; dormant: number; completed: number; internal: number; external: number }
  severity: { high: number; medium: number; low: number; pending: number }
  precedence: { flash: number; immediate: number; priority: number; routine: number }
  sos: { active: number; resolved: number; cancelled: number }
  activity: { label: string; logs: number; sitreps: number }[]
}

interface OverviewDashboardProps {
  stats: OverviewStats
  counts: Partial<Record<SectionType, number>>
  onSelect: (section: SectionType) => void
}

const MODULE_CHIPS: { section: SectionType; label: string; name: string; icon: typeof Target; color: string }[] = [
  { section: 'operations', label: 'Ops', name: 'Operations', icon: Target, color: 'text-blue-400' },
  { section: 'logging', label: 'Logs', name: 'Incident logs', icon: BookOpen, color: 'text-amber-400' },
  { section: 'reports', label: 'Rpts', name: 'Reports', icon: Mail, color: 'text-violet-400' },
  { section: 'sitrep', label: 'SITREP', name: 'SITREP', icon: FileText, color: 'text-cyan-400' },
  { section: 'sos', label: 'SOS', name: 'SOS history', icon: Siren, color: 'text-rose-400' },
]

function Panel({ title, right, className = '', children }: { title: string; right?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`flex flex-col min-h-0 border border-[var(--border-color)] bg-[var(--bg-primary)] ${className}`}>
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-color)] px-3 py-1">
        <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">{title}</h3>
        {right}
      </header>
      <div className="flex-1 min-h-0 px-3 py-1.5">{children}</div>
    </section>
  )
}

function HBars({ rows }: { rows: { label: string; value: number; bar: string; display?: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <div data-ov-bars className="flex h-full flex-col justify-center gap-1">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-2">
          <span className="w-[68px] shrink-0 truncate text-[10px] font-mono uppercase tracking-wide text-[var(--text-secondary)]" title={row.label}>
            {row.label}
          </span>
          <span className="h-2 flex-1 bg-[var(--bg-tertiary)]">
            <span className={`block h-full ${row.bar}`} style={{ width: `${row.value === 0 ? 0 : Math.max(4, (row.value / max) * 100)}%` }} />
          </span>
          <span className="w-6 shrink-0 text-right text-[11px] font-mono font-bold tabular-nums text-[var(--text-primary)]">{row.display ?? row.value}</span>
        </div>
      ))}
    </div>
  )
}

function ActivityChart({ activity }: { activity: OverviewStats['activity'] }) {
  const max = Math.max(1, ...activity.map((d) => d.logs + d.sitreps))
  const hasData = activity.some((d) => d.logs + d.sitreps > 0)
  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      <div className="flex shrink-0 items-center gap-3 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 bg-[var(--accent-blue)]" /> Incident logs
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 bg-cyan-500" /> SITREPs
        </span>
        {!hasData && <span className="ml-auto normal-case tracking-normal">No records in the last 7 days</span>}
      </div>
      <div className="flex flex-1 min-h-0 items-stretch gap-1.5 border-b border-[var(--border-color)] pb-1">
        {activity.map((day, i) => {
          const total = day.logs + day.sitreps
          return (
            <div key={i} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5" title={`${day.label}: ${day.logs} logs, ${day.sitreps} SITREPs`}>
              <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">{total > 0 ? total : ''}</span>
              <div className="relative w-full max-w-[44px] flex-1 min-h-0">
                {day.logs > 0 && (
                  <span
                    className="absolute bottom-0 left-0 right-0 bg-[var(--accent-blue)]"
                    style={{ height: `${(day.logs / max) * 100}%` }}
                  />
                )}
                {day.sitreps > 0 && (
                  <span
                    className="absolute left-0 right-0 bg-cyan-500"
                    style={{ bottom: `${(day.logs / max) * 100}%`, height: `${(day.sitreps / max) * 100}%` }}
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex shrink-0 items-stretch gap-1.5">
        {activity.map((day, i) => (
          <span key={i} className="flex-1 text-center text-[10px] font-mono uppercase text-[var(--text-muted)]">{day.label}</span>
        ))}
      </div>
    </div>
  )
}

function AboutPanel({ counts, onSelect }: { counts: Partial<Record<SectionType, number>>; onSelect: (section: SectionType) => void }) {
  return (
    <section data-ov-about className="relative flex min-h-0 flex-col gap-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 pl-4 lg:col-span-2">
      <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--accent-blue)]" />
      <h2 className="text-[18px] font-bold uppercase tracking-[0.16em] text-[var(--text-primary)]">SigTrak C2</h2>
      <p className="text-[12px] leading-snug text-[var(--text-secondary)]">
        Command and control board for five field records: operations, incident logs, reports, SITREPs and SOS alerts.
      </p>
      <p className="text-[12px] leading-snug text-[var(--text-secondary)]">
        Counts and charts follow the search, time and date filters at the top. Your command level sets which tabs you see.
      </p>
      <div data-ov-chips className="mt-auto hidden xl:flex flex-wrap gap-1 pt-1">
        {MODULE_CHIPS.map((chip) => {
          const Icon = chip.icon
          return (
            <button
              key={chip.section}
              type="button"
              onClick={() => onSelect(chip.section)}
              title={`Open ${chip.name}`}
              className="group flex items-center gap-1 border border-[var(--border-color)] bg-[var(--bg-secondary)] px-1.5 py-1 text-[10px] font-mono uppercase tracking-wide text-[var(--text-secondary)] hover:border-[var(--accent-blue)]/50 hover:text-[var(--text-primary)] transition-colors"
            >
              <Icon size={12} className={chip.color} />
              {chip.label}
              {counts[chip.section] !== undefined && (
                <span className="font-bold text-[var(--text-primary)]">{counts[chip.section]}</span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function OverviewDashboard({ stats, counts, onSelect }: OverviewDashboardProps) {
  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      <div data-ov-row1 className="grid grid-cols-1 lg:grid-cols-5 gap-3 flex-[3] min-h-0">
        <AboutPanel counts={counts} onSelect={onSelect} />
        <Panel
          title="Record activity · last 7 days"
          className="lg:col-span-3"
          right={
            <button
              type="button"
              onClick={() => onSelect('logging')}
              className="hidden sm:flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--accent-blue)] transition-colors"
            >
              Open logs <ArrowRight size={11} />
            </button>
          }
        >
          <ActivityChart activity={stats.activity} />
        </Panel>
      </div>

      <div data-ov-row2 className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-[2] min-h-0">
        <Panel title="Incident severity">
          <HBars
            rows={[
              { label: 'High', value: stats.severity.high, bar: 'bg-rose-500' },
              { label: 'Medium', value: stats.severity.medium, bar: 'bg-amber-500' },
              { label: 'Low', value: stats.severity.low, bar: 'bg-emerald-500' },
              { label: 'Pending', value: stats.severity.pending, bar: 'bg-slate-400' },
            ]}
          />
        </Panel>
        <Panel title="Signal precedence" className="max-sm:hidden">
          <HBars
            rows={[
              { label: 'Flash', value: stats.precedence.flash, bar: 'bg-rose-500' },
              { label: 'Immediate', value: stats.precedence.immediate, bar: 'bg-amber-500' },
              { label: 'Priority', value: stats.precedence.priority, bar: 'bg-[var(--accent-blue)]' },
              { label: 'Routine', value: stats.precedence.routine, bar: 'bg-slate-400' },
            ]}
          />
        </Panel>
        <Panel title="Operations" className="max-sm:hidden">
          <HBars
            rows={[
              { label: 'Active', value: stats.operations.active, bar: 'bg-emerald-500' },
              { label: 'Dormant', value: stats.operations.dormant, bar: 'bg-amber-500' },
              { label: 'Internal', value: stats.operations.internal, bar: 'bg-[var(--accent-blue)]' },
              { label: 'External', value: stats.operations.external, bar: 'bg-violet-500' },
            ]}
          />
        </Panel>
        <Panel title="SOS alerts">
          <HBars
            rows={[
              { label: 'Active', value: stats.sos.active, bar: 'bg-rose-500' },
              { label: 'Resolved', value: stats.sos.resolved, bar: 'bg-emerald-500' },
              { label: 'Cancelled', value: stats.sos.cancelled, bar: 'bg-slate-400' },
            ]}
          />
        </Panel>
      </div>
    </div>
  )
}
