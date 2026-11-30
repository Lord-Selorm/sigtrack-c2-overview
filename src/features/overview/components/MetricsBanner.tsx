import type { ElementType } from 'react'
import { AlertTriangle } from 'lucide-react'
import type { SectionType } from '../types/section'
import { Sparkline } from './Sparkline'

export type MetricTone = 'info' | 'warn' | 'danger' | 'success' | 'neutral'

export interface MetricTile {
  id: SectionType
  label: string
  value: number
  note: string
  tone: MetricTone
  icon: ElementType
  spark: number[]
  /** Change vs yesterday (today's count − yesterday's count). */
  delta: number
  alert?: boolean
}

interface MetricsBannerProps {
  tiles: MetricTile[]
  activeSection: SectionType
  onSelect: (section: SectionType) => void
}

const toneStyles: Record<MetricTone, { value: string; iconBox: string }> = {
  info: { value: 'text-sky-400', iconBox: 'bg-sky-500/10 border-sky-500/20 text-sky-400' },
  warn: { value: 'text-amber-400', iconBox: 'bg-amber-500/10 border-amber-500/20 text-amber-400' },
  danger: { value: 'text-rose-400', iconBox: 'bg-rose-500/10 border-rose-500/20 text-rose-400' },
  success: { value: 'text-emerald-400', iconBox: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' },
  neutral: { value: 'text-[var(--text-primary)]', iconBox: 'bg-[var(--bg-tertiary)]/40 border-[var(--border-color)] text-[var(--text-secondary)]' },
}

/**
 * KPI strip. Each tile is a jump target, carries a 7-day sparkline,
 * a day-over-day delta and a severity/composition note.
 */
export function MetricsBanner({ tiles, activeSection, onSelect }: MetricsBannerProps) {
  return (
    <div className="shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">
      <div className="flex items-stretch divide-x divide-[var(--border-color)] overflow-x-auto">
        {tiles.map((tile) => {
          const Icon = tile.icon
          const tone = toneStyles[tile.tone]
          const isActive = activeSection === tile.id
          const deltaLabel = tile.delta === 0 ? '—' : `${tile.delta > 0 ? '+' : ''}${tile.delta}`

          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelect(tile.id)}
              title={`Open ${tile.label}`}
              className={`flex-1 flex items-center gap-3 px-4 lg:px-6 py-2.5 min-w-[118px] sm:min-w-0 text-left transition-colors group ${
                isActive ? 'bg-[var(--bg-tertiary)]/40' : 'hover:bg-[var(--bg-tertiary)]/20'
              }`}
            >
              <div className={`p-1.5 rounded-lg border shrink-0 ${tone.iconBox}`}>
                <Icon size={14} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-[var(--text-muted)] font-mono truncate">
                    {tile.label}
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className={`text-xl font-bold leading-none font-mono ${tone.value}`}>{tile.value}</span>
                  <span
                    className={`text-[9px] font-mono shrink-0 ${
                      tile.delta > 0 ? 'text-emerald-400' : tile.delta < 0 ? 'text-rose-400' : 'text-[var(--text-muted)]'
                    }`}
                    title="Change vs yesterday"
                  >
                    {deltaLabel}
                  </span>
                </div>

                <div className="flex items-center gap-1 mt-0.5 min-w-0">
                  {tile.alert && <AlertTriangle size={8} className="text-rose-400 shrink-0 animate-pulse" />}
                  <span
                    className={`text-[9px] font-mono truncate ${
                      tile.alert ? 'text-rose-400 font-bold' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {tile.note}
                  </span>
                </div>
              </div>

              <Sparkline values={tile.spark} tone={tone.value} className="h-6 w-10 shrink-0 opacity-70 hidden sm:block" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
