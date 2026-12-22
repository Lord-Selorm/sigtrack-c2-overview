import type { SectionType } from '../types/section'
import logoUrl from '@/assets/sigtrack-logo.png'
import { OverviewDashboard } from './OverviewDashboard'

interface OverviewSummaryProps {
  onSelect: (section: SectionType) => void
  counts?: Partial<Record<SectionType, number>>
}

export function OverviewSummary({ onSelect, counts }: OverviewSummaryProps) {
  return (
    <div className="overview-board relative h-full overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 shadow-xl shadow-black/10 flex flex-col gap-3 overview-page-enter">
      {/* In-card watermark — clipped so it never adds scroll to the panel */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src={logoUrl}
          alt=""
          className="absolute inset-0 m-auto h-[85%] w-auto object-contain opacity-[0.14] select-none"
        />
      </div>
      <div className="relative z-10 flex flex-1 min-h-0 flex-col">
        <OverviewDashboard counts={counts} onSelect={onSelect} />
      </div>
    </div>
  )
}
