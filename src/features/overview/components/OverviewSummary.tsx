import type { SectionType } from '../types/section'
import { OverviewDashboard } from './OverviewDashboard'

interface OverviewSummaryProps {
  onSelect: (section: SectionType) => void
  counts?: Partial<Record<SectionType, number>>
}

export function OverviewSummary({ onSelect, counts }: OverviewSummaryProps) {
  return (
    <div className="overview-board h-full overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 shadow-xl shadow-black/10 flex flex-col gap-3 overview-page-enter">
      <OverviewDashboard counts={counts} onSelect={onSelect} />
    </div>
  )
}
