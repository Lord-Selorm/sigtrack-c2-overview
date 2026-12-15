import type { ElementType } from 'react'
import { AlertTriangle } from 'lucide-react'
import type { SectionType } from '../types/section'

export type MetricTone = 'info' | 'warn' | 'danger' | 'success' | 'neutral'

/** ok = has records, empty = loaded but no records, loading = first sync. */
export type MetricState = 'ok' | 'loading' | 'empty'

export interface MetricTile {
  id: SectionType
  label: string
  value: number
  note: string
  tone: MetricTone
  icon: ElementType
  alert?: boolean
  state?: MetricState
}

interface MetricsBannerProps {
  tiles: MetricTile[]
  activeSection: SectionType
  onSelect: (section: SectionType) => void
}

const toneStyles: Record<MetricTone, string> = {
  info: 'text-sky-400',
  warn: 'text-amber-400',
  danger: 'text-rose-400',
  success: 'text-emerald-400',
  neutral: 'text-[var(--text-primary)]',
}

/**
 * KPI strip. Each tile is a jump target: label, count, one note.
 * A tile with no records shows a dash and "no records" instead of a bare 0,
 * so an empty module cannot be mistaken for a broken one.
 * Deliberately plain — no charts, no deltas, no icon boxes.
 */
export function MetricsBanner({ tiles, activeSection, onSelect }: MetricsBannerProps) {
  return (
    <div data-kpi-bar className="shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">
      <div className="flex items-stretch divide-x divide-[var(--border-color)] overflow-x-auto">
        {tiles.map((tile) => {
          const Icon = tile.icon
          const isActive = activeSection === tile.id
          const state = tile.state ?? 'ok'
          const isEmpty = state === 'empty'
          const isLoading = state === 'loading'
          const valueText = isEmpty || isLoading ? '—' : tile.value
          const noteText = isLoading ? 'syncing…' : isEmpty ? 'no records' : tile.note
          const tone = isEmpty || isLoading ? 'neutral' : tile.tone

          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelect(tile.id)}
              title={`Open ${tile.label}`}
              data-kpi
              className={`flex-1 min-w-[132px] px-3 lg:px-4 py-1.5 text-left transition-colors ${
                isActive
                  ? 'bg-[var(--bg-tertiary)]'
                  : 'hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <Icon size={10} className="text-[var(--text-muted)] shrink-0" />
                <span data-kpi-label className="text-[11px] uppercase font-bold tracking-widest text-[var(--text-muted)] font-mono truncate">
                  {tile.label}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span
                  className={`text-lg font-bold leading-none font-mono ${
                    isEmpty || isLoading ? 'text-[var(--text-muted)]' : toneStyles[tone]
                  }`}
                >
                  {valueText}
                </span>
                {tile.alert && !isEmpty && !isLoading && <AlertTriangle size={9} className="text-rose-400 shrink-0" />}
              </div>

              <div
                data-kpi-note
                className={`text-[11px] font-mono truncate mt-0.5 ${
                  isEmpty || isLoading ? 'text-[var(--text-muted)]/80' : 'text-[var(--text-muted)]'
                }`}
              >
                {noteText}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
