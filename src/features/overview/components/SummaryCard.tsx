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
    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-hidden flex flex-col h-full shadow-xl shadow-black/10">
      {/* Card Header — same plain title bar as the main SigTrak module panels */}
      <div data-card-head className={`flex items-center justify-between gap-2 px-5 py-3 border-b border-[var(--border-color)] shrink-0`}>
        <div className="flex items-center gap-2 min-w-0">
          <Icon size={16} className={`${accentColor} shrink-0`} />
          <span className="text-[16px] font-semibold text-[var(--text-primary)] truncate">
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
      <div className="relative flex-1 min-h-0 overflow-hidden p-5" data-card-body>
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
