import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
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
  onSelect: (section: SectionType) => void
}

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

function AboutPanel() {
  return (
    <section data-ov-about className="relative flex min-h-0 flex-col gap-2 border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 pl-5 lg:col-span-2">
      <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--accent-blue)]" />
      <h1 className="text-[26px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)] leading-tight">SigTrak C2 Overview</h1>
      <p className="text-[18px] font-bold leading-snug text-[var(--text-primary)]">
        SigTrak C2 tracks operations, incidents, reports, SITREPs and SOS alerts for command and control.
      </p>
      <p className="text-[14px] leading-snug text-[var(--text-secondary)]">
        The chart shows the count for the last 7 days. Use the tabs and filters at the top to open and change the lists.
      </p>
    </section>
  )
}

export function OverviewDashboard({ stats, onSelect }: OverviewDashboardProps) {
  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      <div data-ov-row1 className="grid grid-cols-1 lg:grid-cols-5 gap-3 flex-1 min-h-0">
        <AboutPanel />
        <Panel
          title="Activity last 7 days"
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

    </div>
  )
}
