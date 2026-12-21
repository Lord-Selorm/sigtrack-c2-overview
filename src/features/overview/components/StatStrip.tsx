import type { ReactNode } from 'react'

export interface StatItem {
  label: string
  value: number
  icon: ReactNode
  /** Tailwind classes for the icon tile text colour, e.g. text-sky-400 */
  tone?: string
}

/** Four stat cards in a row, like the main SigTrak module panels. */
export function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 p-3 shadow-sm min-w-0"
        >
          <span className={`flex items-center justify-center w-8 h-8 rounded-lg bg-sky-500/10 shrink-0 ${item.tone ?? 'text-sky-400'}`}>
            {item.icon}
          </span>
          <div className="min-w-0">
            <div className="text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">{item.value}</div>
            <div className="text-[12px] font-semibold uppercase tracking-wide text-[var(--text-muted)] mt-1 truncate">{item.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
