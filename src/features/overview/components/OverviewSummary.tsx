import type { SectionType } from '../types/section'
import { OverviewDashboard, type OverviewStats } from './OverviewDashboard'

interface OverviewSummaryProps {
  onSelect: (section: SectionType) => void
  counts?: Partial<Record<SectionType, number>>
  stats: OverviewStats
}

export function OverviewSummary({ onSelect, counts, stats }: OverviewSummaryProps) {
  return (
    <div className="overview-board h-full overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 flex flex-col gap-2 overview-page-enter">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[12px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--accent-blue)] truncate">Command &amp; control board</span>
          <span className="hidden sm:inline-block h-1.5 w-1.5 bg-emerald-500 shrink-0" />
          <span className="hidden sm:inline text-[11px] font-mono text-[var(--text-muted)] shrink-0">live sync</span>
        </div>
        <span className="hidden md:inline text-[11px] font-mono text-[var(--text-muted)] shrink-0">Pick a tile, a tab or a card to open records</span>
      </div>

      <OverviewDashboard stats={stats} counts={counts} onSelect={onSelect} />
    </div>
  )
}
