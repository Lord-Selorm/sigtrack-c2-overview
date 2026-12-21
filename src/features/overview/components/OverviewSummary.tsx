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
      <OverviewDashboard stats={stats} counts={counts} onSelect={onSelect} />
    </div>
  )
}
