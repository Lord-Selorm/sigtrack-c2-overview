import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import logoUrl from '@/assets/sigtrack-logo.png'

interface SummaryCardProps {
  title: string
  icon: LucideIcon
  accentColor?: string
  badge?: ReactNode
  lastSyncedAt?: Date | null
  children?: ReactNode
  footer?: ReactNode
}

export function SummaryCard({
  title,
  icon: Icon,
  accentColor = 'text-blue-400',
  badge,
  lastSyncedAt,
  children,
  footer,
}: SummaryCardProps) {
  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] overflow-hidden flex flex-col h-full">
      {/* Card Header — matches real SigTrack panel headers */}
      <div data-card-head className={`flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/60 shrink-0`}>
        <div className="flex items-center gap-2 min-w-0">
          {/* Accent left bar */}
          <div className={`w-0.5 h-4 rounded-full bg-current ${accentColor} shrink-0`} />
          <Icon size={14} className={`${accentColor} shrink-0`} />
          <span className={`text-[13px] font-bold font-mono uppercase tracking-widest truncate ${accentColor}`}>
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {lastSyncedAt !== undefined && (
            <span className="text-[10px] font-mono text-[var(--text-muted)]" title="Last synced from Firebase">
              sync {lastSyncedAt ? lastSyncedAt.toLocaleTimeString() : '…'}
            </span>
          )}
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
            className="absolute inset-0 m-auto h-[85%] w-auto object-contain opacity-[0.30] select-none"
          />
        </div>
        <div className="relative z-10 h-full flex flex-col">{children}</div>
      </div>

      {/* Card Footer */}
      {footer && (
        <div data-card-foot className="border-t border-[var(--border-color)] bg-[var(--bg-primary)]/40 shrink-0">
          {footer}
        </div>
      )}
    </div>
  )
}
