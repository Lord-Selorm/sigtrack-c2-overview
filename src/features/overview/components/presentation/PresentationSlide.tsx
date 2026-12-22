import type { ReactNode } from 'react'
import type { PresentationSlideModel, PresentationTone } from './presentationData'
import { CLASSIFICATION_SHORT } from '../../types/branding'

const toneClasses: Record<PresentationTone, string> = {
  neutral: 'text-[var(--text-primary)]',
  danger: 'text-rose-400',
  success: 'text-emerald-400',
  warning: 'text-amber-300',
  info: 'text-violet-300',
}

interface PresentationSlideProps {
  slide: PresentationSlideModel
  index: number
  total: number
  /** Extra content for a slide without a table (slide 1 passes the module agenda). */
  children?: ReactNode
}

export function PresentationSlide({ slide, index, total, children }: PresentationSlideProps) {
  const columnCount = Math.max(slide.columns.length, 1)
  const template =
    slide.widths && slide.widths.length === slide.columns.length
      ? slide.widths.join(' ')
      : `repeat(${columnCount}, minmax(0, 1fr))`

  return (
    <section className="h-full flex flex-col gap-1.5 sm:gap-2.5" data-slide-id={slide.id}>
      <header className="shrink-0 flex items-end justify-between gap-2 sm:gap-4 border-b border-[var(--border-color)] pb-1.5 sm:pb-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[9px] sm:text-[10px] lg:text-[11px] font-mono font-semibold uppercase tracking-[0.14em] sm:tracking-[0.24em] text-[var(--accent-blue)]">
              Slide {index + 1} of {total}
              <span className="hidden sm:inline"> · {slide.label}</span>
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 border border-amber-400/40 text-amber-300 bg-amber-400/10">
              {CLASSIFICATION_SHORT}
            </span>
          </div>
          <h2 className="mt-1 text-[17px] sm:text-[20px] lg:text-[26px] font-semibold uppercase tracking-wide sm:tracking-wider leading-tight text-[var(--text-primary)] break-words">
            {slide.title}
          </h2>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[18px] sm:text-[20px] lg:text-[24px] font-bold font-mono leading-none text-[var(--text-primary)] tabular-nums">
            {slide.total}
          </div>
          <div className="mt-1 text-[8px] sm:text-[9px] lg:text-[10px] font-mono font-semibold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[var(--text-muted)]">
            total in view
          </div>
        </div>
      </header>

      {slide.kpis.length > 0 && (
        <div className="shrink-0 flex flex-wrap gap-1 sm:gap-1.5 font-mono">
          {slide.kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="flex items-baseline gap-1.5 sm:gap-2 border border-[var(--border-color)] bg-[var(--bg-primary)]/55 px-2 sm:px-2.5 py-1 sm:py-1.5"
            >
              <span className={`text-[13px] sm:text-[15px] lg:text-[17px] font-bold leading-none tabular-nums ${toneClasses[kpi.tone ?? 'neutral']}`}>
                {kpi.value}
              </span>
              <span className="text-[8px] sm:text-[9px] lg:text-[10px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[var(--text-muted)]">
                {kpi.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {slide.columns.length > 0 ? (
        <div className="flex-1 min-h-0 flex flex-col">
          <div
            className="pres-table-head grid gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 text-[10px] lg:text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] border-y border-[var(--border-color)] bg-[var(--bg-primary)]/45"
            style={{ gridTemplateColumns: template }}
          >
            {slide.columns.map((column) => (
              <span key={column} className="break-words leading-tight">
                {column}
              </span>
            ))}
          </div>

          <div className="pres-table-body flex-1 min-h-0 overflow-hidden divide-y divide-[var(--border-color)]">
            {slide.rows.length === 0 ? (
              <div className="h-full flex items-center justify-center px-4">
                <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]/55 px-6 py-4 text-center font-mono">
                  <div className="text-[12px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                    No records in this view
                  </div>
                  <div className="mt-1 text-[12px] text-[var(--text-muted)]">
                    Records will appear here when they are added in SigTrak.
                  </div>
                </div>
              </div>
            ) : (
              slide.rows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  className="pres-table-row grid gap-2 sm:gap-3 px-2 sm:px-3 py-1 items-center text-[12px] sm:text-[13px] lg:text-[14px]"
                  style={{ gridTemplateColumns: template }}
                >
                  {row.map((cell, cellIndex) => (
                    <span
                      key={cellIndex}
                      className={`pres-cell leading-snug break-words ${
                        cellIndex === 0
                          ? 'font-mono whitespace-nowrap text-[var(--text-muted)]'
                          : cellIndex === row.length - 1
                            ? 'pres-cell-tail text-[11px] sm:text-xs lg:text-[13px] text-[var(--text-secondary)]'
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
