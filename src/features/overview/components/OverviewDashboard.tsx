import { AlertTriangle, ArrowRight, BarChart3, Copy, Crosshair, FileText, type LucideIcon } from 'lucide-react'
import type { SectionType } from '../types/section'

interface OverviewDashboardProps {
  counts?: Partial<Record<SectionType, number>>
  onSelect: (section: SectionType) => void
}

const MODULES: { id: SectionType; label: string; icon: LucideIcon; tile: string; text: string }[] = [
  { id: 'operations', label: 'Operations', icon: Crosshair, tile: 'bg-sky-500/10 text-sky-400', text: 'Current operations, units and places.' },
  { id: 'logging', label: 'Incident logs', icon: FileText, tile: 'bg-amber-500/10 text-amber-400', text: 'Signal messages and incident reports.' },
  { id: 'reports', label: 'Reports', icon: BarChart3, tile: 'bg-violet-500/10 text-violet-400', text: 'Inbox and sent correspondence.' },
  { id: 'sitrep', label: 'SITREP', icon: Copy, tile: 'bg-cyan-500/10 text-cyan-400', text: 'Situation reports from units.' },
  { id: 'sos', label: 'SOS history', icon: AlertTriangle, tile: 'bg-rose-500/10 text-rose-400', text: 'Emergency activations and their status.' },
]

export function OverviewDashboard({ counts, onSelect }: OverviewDashboardProps) {
  return (
    <div className="flex flex-1 min-h-0 flex-col gap-3">
      <div className="shrink-0">
        <h1 className="text-[18px] font-semibold text-[var(--text-primary)] leading-tight">Overview</h1>
        <p className="text-[13px] text-[var(--text-secondary)] mt-1">
          Live records for your organisation: operations, incident logs, reports, SITREPs and SOS alerts.
        </p>
      </div>

      <div className="flex flex-1 min-h-0 flex-col gap-2.5">
        {MODULES.map((mod) => {
          const Icon = mod.icon
          const count = counts?.[mod.id]
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelect(mod.id)}
              title={`Open ${mod.label}`}
              className="group flex flex-1 min-h-[60px] items-center gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 px-4 lg:px-5 text-left shadow-sm transition-colors hover:border-sky-500/40"
            >
              <span className={`flex items-center justify-center w-11 h-11 lg:w-12 lg:h-12 rounded-xl shrink-0 ${mod.tile}`}>
                <Icon size={21} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] lg:text-[17px] font-semibold text-[var(--text-primary)] truncate">{mod.label}</span>
                <span className="block text-[12px] lg:text-[13px] leading-snug text-[var(--text-secondary)] mt-0.5">{mod.text}</span>
              </span>
              <span className="text-[24px] lg:text-[28px] font-semibold leading-none tabular-nums text-[var(--text-primary)] shrink-0">
                {typeof count === 'number' ? count : '—'}
              </span>
              <ArrowRight size={18} className="text-[var(--text-muted)] group-hover:text-sky-400 shrink-0" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
