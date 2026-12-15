import { AlertTriangle, ChevronRight, Siren } from 'lucide-react'
import type { AttentionItem, AttentionKind } from '../utils/analytics'
import { formatAge } from '../utils/analytics'
import type { SectionType } from '../types/section'

interface AttentionQueueProps {
  items: AttentionItem[]
  onSelect: (section: SectionType) => void
}

const kindStyles: Record<AttentionKind, { chip: string; label: string }> = {
  sos: { chip: 'bg-rose-500/15 text-rose-400 border-rose-500/40', label: 'SOS' },
  flash: { chip: 'bg-rose-500/10 text-rose-400 border-rose-500/30', label: 'FLASH' },
  immediate: { chip: 'bg-orange-500/10 text-orange-400 border-orange-500/30', label: 'IMMEDIATE' },
  high: { chip: 'bg-amber-500/10 text-amber-400 border-amber-500/30', label: 'HIGH' },
  unread: { chip: 'bg-sky-500/10 text-sky-400 border-sky-500/30', label: 'UNREAD' },
  dormant: { chip: 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)]', label: 'DORMANT' },
}

/**
 * Command attention strip — the dashboard's point of view.
 * Exception-first: active SOS, flash/immediate signals, high incidents,
 * unread correspondence. Hidden entirely when nothing needs attention.
 */
export function AttentionQueue({ items, onSelect }: AttentionQueueProps) {
  if (items.length === 0) return null

  return (
    <div data-attention-bar className="shrink-0 flex items-stretch gap-2 px-4 lg:px-6 py-1 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] overflow-x-auto">
      <div data-attention-label className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-[var(--border-color)]">
        {items.some((item) => item.kind === 'sos') ? (
          <Siren size={12} className="text-rose-400" />
        ) : (
          <AlertTriangle size={12} className="text-amber-400" />
        )}
        <span className="text-[12px] font-mono font-bold uppercase tracking-widest text-[var(--text-primary)]">
          Attention
        </span>
        <span className="text-[12px] font-mono text-[var(--text-muted)]">{items.length}</span>
      </div>

      <div data-attention-items className="flex items-center gap-1.5 min-w-0">
        {items.map((item) => {
          const style = kindStyles[item.kind]
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.section)}
              title={`${item.title} · ${item.detail} · ${formatAge(item.at)} ago`}
              data-attention-chip
              className="group flex items-center gap-1.5 shrink-0 max-w-[320px] border border-[var(--border-color)] bg-[var(--bg-primary)] pl-1.5 pr-2 py-0.5 hover:border-[var(--accent-blue)]/50 transition-colors"
            >
              <span className={`text-[11px] font-mono font-bold px-1 py-0.5 rounded border ${style.chip}`}>
                {style.label}
              </span>
              <span className="text-[13px] font-mono text-[var(--text-secondary)] truncate max-w-[190px]">
                {item.title.replace(/^[A-Z ]+— /, '')}
              </span>
              <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">{formatAge(item.at)}</span>
              <ChevronRight size={10} className="text-[var(--text-muted)] group-hover:text-[var(--accent-blue)] shrink-0" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
