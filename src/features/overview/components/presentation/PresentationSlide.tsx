import type { ReactNode } from 'react'
import type { PresentationSlideModel, PresentationTone } from './presentationData'
import { CLASSIFICATION_SHORT } from '../../types/branding'

const toneClasses: Record<PresentationTone, string> = {
  neutral: 'text-[var(--text-primary)]',
  danger: 'text-rose-400',
  success: 'text-emerald-400',
  warning: 'text-amber-400',
  info: 'text-sky-400',
}

interface PresentationSlideProps {
  slide: PresentationSlideModel
  index: number
  total: number
  /** Extra content for a slide without a table (the print brief passes a summary). */
  children?: ReactNode
}

export function PresentationSlide({ slide, index, total, children }: PresentationSlideProps) {
  const columnCount = Math.max(slide.columns.length, 1)
  const template =
    slide.widths && slide.widths.length === slide.columns.length
      ? slide.widths.join(' ')
      : `repeat(${columnCount}, minmax(0, 1fr))`

  return (
    <section className="h-full flex flex-col gap-5">
      <header className="shrink-0 flex items-end justify-between gap-4 border-b border-[var(--border-color)] pb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-mono uppercase tracking-[0.35em] text-[var(--accent-blue)]">
              Slide {index + 1} of {total}
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 border border-amber-500/40 text-amber-400 bg-amber-500/10">
              {CLASSIFICATION_SHORT}
            </span>
          </div>
          <h2 className="mt-1 text-lg sm:text-2xl lg:text-4xl font-bold uppercase tracking-widest text-[var(--text-primary)] truncate">
            {slide.title}
          </h2>
        </div>
        <div className="text-right shrink-0 flex items-baseline gap-1.5">
          <span className="text-xl font-bold font-mono text-[var(--text-primary)]">
            {slide.total}
          </span>
          <span className="text-[12px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
            total in view
          </span>
        </div>
      </header>

      {slide.kpis.length > 0 && (
        <div className="shrink-0 flex flex-wrap items-baseline gap-x-6 gap-y-1 pb-3 border-b border-[var(--border-color)] font-mono">
          {slide.kpis.map((kpi) => (
            <span key={kpi.label} className="flex items-baseline gap-1.5">
              <span className={`text-base lg:text-xl font-bold leading-none ${toneClasses[kpi.tone ?? 'neutral']}`}>
                {kpi.value}
              </span>
              <span className="text-[12px] font-bold uppercase tracking-widest text-[var(--text-muted)] truncate">
                {kpi.label}
              </span>
            </span>
          ))}
        </div>
      )}

      {slide.columns.length > 0 ? (
        <div className="flex-1 min-h-0 flex flex-col">
          <div
            className="grid gap-2 sm:gap-4 px-3 py-2 text-[11px] sm:text-[12px] lg:text-[14px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-color)]"
            style={{ gridTemplateColumns: template }}
          >
            {slide.columns.map((column) => (
              <span key={column} className="break-words leading-tight">
                {column}
              </span>
            ))}
          </div>

          <div className="flex-1 min-h-0 overflow-hidden divide-y divide-[var(--border-color)]">
            {slide.rows.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm font-mono text-[var(--text-muted)]">
                No records match the current filters
              </div>
            ) : (
              slide.rows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  className="grid gap-2 sm:gap-4 px-3 py-2 lg:py-2.5 items-center text-[13px] sm:text-sm lg:text-lg xl:text-xl"
                  style={{ gridTemplateColumns: template }}
                >
                  {row.map((cell, cellIndex) => (
                    <span
                      key={cellIndex}
                      className={`line-clamp-3 leading-snug break-words ${
                        cellIndex === 0
                          ? 'font-mono text-[var(--text-muted)]'
                          : cellIndex === row.length - 1
                            ? 'text-[12px] sm:text-[13px] lg:text-base xl:text-lg text-[var(--text-secondary)]'
                            : 'text-[var(--text-secondary)]'
                      }`}
                      title={cell}
                    >
                      {cell}
                    </span>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        children ?? (
          <div className="flex-1 min-h-0 flex items-center justify-center text-center text-sm font-mono text-[var(--text-muted)] print:hidden">
            Use ← / → to walk through each module.
          </div>
        )
      )}
    </section>
  )
}
