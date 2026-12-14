import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import logoUrl from '@/assets/sigtrack-logo.png'

interface SummaryCardProps {
  title: string
  icon: LucideIcon
  accentColor?: string
  badge?: ReactNode
  children?: ReactNode
  footer?: ReactNode
}

export function SummaryCard({
  title,
  icon: Icon,
  accentColor = 'text-blue-400',
  badge,
  children,
  footer,
}: SummaryCardProps) {
  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] overflow-hidden flex flex-col h-full">
      {/* Card Header — matches real SigTrack panel headers */}
      <div className={`flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/60 shrink-0`}>
        <div className="flex items-center gap-2 min-w-0">
          {/* Accent left bar */}
          <div className={`w-0.5 h-4 rounded-full bg-current ${accentColor} shrink-0`} />
          <Icon size={14} className={`${accentColor} shrink-0`} />
          <span className={`text-[13px] font-bold font-mono uppercase tracking-widest truncate ${accentColor}`}>
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {badge}
        </div>
      </div>

      {/* Card Body — never scrolls; pages of rows are sized to fit */}
      <div className="relative flex-1 min-h-0 overflow-hidden p-4" data-card-body>
        {/* In-card watermark — clipped so it never adds scroll to the card */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            src={logoUrl}
            alt=""
            className="absolute bottom-1 left-1/2 h-[25%] w-auto -translate-x-1/2 object-contain opacity-[0.10] select-none"
          />
        </div>
        <div className="relative z-10 h-full">{children}</div>
      </div>

      {/* Card Footer */}
      {footer && (
        <div className="border-t border-[var(--border-color)] bg-[var(--bg-primary)]/40 shrink-0">
          {footer}
        </div>
      )}
    </div>
  )
}
