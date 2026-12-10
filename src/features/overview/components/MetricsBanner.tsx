import type { ElementType } from 'react'
import { AlertTriangle } from 'lucide-react'
import type { SectionType } from '../types/section'

export type MetricTone = 'info' | 'warn' | 'danger' | 'success' | 'neutral'

export interface MetricTile {
  id: SectionType
  label: string
  value: number
  note: string
  tone: MetricTone
  icon: ElementType
  alert?: boolean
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
 * Deliberately plain — no charts, no deltas, no icon boxes.
 */
export function MetricsBanner({ tiles, activeSection, onSelect }: MetricsBannerProps) {
  return (
    <div className="shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">
      <div className="flex items-stretch divide-x divide-[var(--border-color)] overflow-x-auto">
        {tiles.map((tile) => {
          const Icon = tile.icon
          const isActive = activeSection === tile.id

          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelect(tile.id)}
              title={`Open ${tile.label}`}
              className={`flex-1 min-w-[132px] px-3 lg:px-4 py-2.5 text-left transition-colors ${
                isActive
                  ? 'bg-[var(--bg-tertiary)]'
                  : 'hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <Icon size={10} className="text-[var(--text-muted)] shrink-0" />
                <span className="text-[11px] uppercase font-bold tracking-widest text-[var(--text-muted)] font-mono truncate">
                  {tile.label}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className={`text-lg font-bold leading-none font-mono ${toneStyles[tile.tone]}`}>
                  {tile.value}
                </span>
                {tile.alert && <AlertTriangle size={9} className="text-rose-400 shrink-0" />}
              </div>

              <div className="text-[11px] font-mono truncate mt-0.5 text-[var(--text-muted)]">
                {tile.note}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
