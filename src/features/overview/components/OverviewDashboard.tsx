import { ArrowRight, BookOpen, FileText, Mail, Siren, Target, type LucideIcon } from 'lucide-react'
import type { SectionType } from '../types/section'

interface OverviewDashboardProps {
  counts?: Partial<Record<SectionType, number>>
  onSelect: (section: SectionType) => void
}

const MODULES: { id: SectionType; label: string; icon: LucideIcon; tile: string; text: string }[] = [
  { id: 'operations', label: 'Operations', icon: Target, tile: 'bg-sky-500/10 text-sky-400', text: 'Current operations, units and places.' },
  { id: 'logging', label: 'Incident logs', icon: BookOpen, tile: 'bg-amber-500/10 text-amber-400', text: 'Signal messages and incident reports.' },
  { id: 'reports', label: 'Reports', icon: Mail, tile: 'bg-violet-500/10 text-violet-400', text: 'Inbox and sent correspondence.' },
  { id: 'sitrep', label: 'SITREP', icon: FileText, tile: 'bg-cyan-500/10 text-cyan-400', text: 'Situation reports from units.' },
  { id: 'sos', label: 'SOS history', icon: Siren, tile: 'bg-rose-500/10 text-rose-400', text: 'Emergency activations and their status.' },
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 flex-1 min-h-0 content-start overflow-hidden">
        {MODULES.map((mod) => {
          const Icon = mod.icon
          const count = counts?.[mod.id]
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelect(mod.id)}
              title={`Open ${mod.label}`}
              className="group flex items-start gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 p-4 text-left shadow-sm transition-colors hover:border-sky-500/40"
            >
              <span className={`flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ${mod.tile}`}>
                <Icon size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-[var(--text-primary)] truncate">{mod.label}</span>
                  <span className="text-[18px] font-semibold leading-none tabular-nums text-[var(--text-primary)] shrink-0">
                    {typeof count === 'number' ? count : '—'}
                  </span>
                </span>
                <span className="block text-[12px] text-[var(--text-secondary)] mt-1">{mod.text}</span>
              </span>
              <ArrowRight size={14} className="text-[var(--text-muted)] group-hover:text-sky-400 shrink-0 mt-0.5" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
