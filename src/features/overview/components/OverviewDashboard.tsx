import type { ReactNode } from 'react'
import { ArrowRight, BookOpen, FileText, Mail, Siren, Target, type LucideIcon } from 'lucide-react'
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
  counts?: Partial<Record<SectionType, number>>
  onSelect: (section: SectionType) => void
}

const MODULES: { id: SectionType; label: string; icon: LucideIcon; accent: string; text: string }[] = [
  { id: 'operations', label: 'Operations', icon: Target, accent: 'text-blue-400', text: 'Current operations, units and places.' },
  { id: 'logging', label: 'Incident logs', icon: BookOpen, accent: 'text-amber-400', text: 'Signal messages and incident reports.' },
  { id: 'reports', label: 'Reports', icon: Mail, accent: 'text-violet-400', text: 'Inbox and sent correspondence.' },
  { id: 'sitrep', label: 'SITREP', icon: FileText, accent: 'text-cyan-400', text: 'Situation reports from units.' },
  { id: 'sos', label: 'SOS history', icon: Siren, accent: 'text-rose-400', text: 'Emergency activations and their status.' },
]

const STEPS = [
  'Read the top tiles. Click a tile to open its tab.',
  'Check the Attention strip for items that need a decision now.',
  'Open a tab below to read its records.',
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
    <section data-ov-about className="relative flex min-h-0 flex-col gap-2 border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 pl-4 lg:col-span-2">
      <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--accent-blue)]" />
      <h1 className="text-[20px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)] leading-tight shrink-0">SigTrak C2 Overview</h1>
      <p className="text-[14px] font-bold leading-snug text-[var(--text-primary)] shrink-0">
        SigTrak C2 tracks operations, incidents, reports, SITREPs and SOS alerts for command and control.
      </p>
      <div className="flex min-h-0 flex-1 flex-col gap-1 border-t border-[var(--border-color)] pt-2">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--text-muted)] shrink-0">Start here</span>
        <ol className="flex flex-col gap-1 text-[12px] leading-snug text-[var(--text-secondary)]">
          {STEPS.map((step, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="text-[var(--accent-blue)] font-mono font-bold shrink-0">{i + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function ModuleCards({ counts, onSelect }: { counts?: Partial<Record<SectionType, number>>; onSelect: (section: SectionType) => void }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 shrink-0">
      {MODULES.map((mod) => {
        const Icon = mod.icon
        const count = counts?.[mod.id]
        return (
          <button
            key={mod.id}
            type="button"
            onClick={() => onSelect(mod.id)}
            title={`Open ${mod.label}`}
            className="group text-left flex flex-col gap-1 border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 transition-colors hover:bg-[var(--bg-tertiary)]"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <Icon size={12} className={`${mod.accent} shrink-0`} />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-primary)] truncate flex-1">
                {mod.label}
              </span>
              <span className="text-[13px] font-mono font-bold tabular-nums text-[var(--text-primary)] shrink-0">
                {typeof count === 'number' ? count : '—'}
              </span>
              <ArrowRight size={11} className="text-[var(--text-muted)] group-hover:text-[var(--accent-blue)] shrink-0" />
            </div>
            <p className="text-[11px] leading-snug text-[var(--text-secondary)]">{mod.text}</p>
          </button>
        )
      })}
    </div>
  )
}

export function OverviewDashboard({ stats, counts, onSelect }: OverviewDashboardProps) {
  return (
    <div className="flex flex-1 min-h-0 flex-col gap-2">
      <div data-ov-row1 className="grid grid-cols-1 lg:grid-cols-5 gap-2 flex-1 min-h-0">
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
      <ModuleCards counts={counts} onSelect={onSelect} />
    </div>
  )
}
