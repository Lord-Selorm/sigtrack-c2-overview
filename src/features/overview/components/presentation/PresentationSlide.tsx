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
}

export function PresentationSlide({ slide, index, total }: PresentationSlideProps) {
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
            <span className="text-[10px] font-mono uppercase tracking-[0.35em] text-[var(--accent-blue)]">
              Slide {index + 1} of {total}
            </span>
            <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-500/40 text-amber-400 bg-amber-500/10">
              {CLASSIFICATION_SHORT}
            </span>
          </div>
          <h2 className="mt-1 text-lg sm:text-2xl lg:text-4xl font-bold uppercase tracking-widest text-[var(--text-primary)] truncate">
            {slide.title}
          </h2>
        </div>
        <div className="text-right shrink-0">
          <div className="text-3xl lg:text-5xl font-bold font-mono leading-none text-[var(--accent-blue)]">
            {slide.total}
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
            records in view
          </div>
        </div>
      </header>

      {slide.kpis.length > 0 && (
        <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {slide.kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3"
            >
              <div className={`text-3xl lg:text-4xl font-bold font-mono leading-none ${toneClasses[kpi.tone ?? 'neutral']}`}>
                {kpi.value}
              </div>
              <div className="mt-1 text-[10px] lg:text-[11px] font-mono uppercase tracking-widest text-[var(--text-muted)] truncate">
                {kpi.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {slide.columns.length > 0 ? (
        <div className="flex-1 min-h-0 flex flex-col">
          <div
            className="grid gap-2 sm:gap-4 px-3 py-2 text-[9px] sm:text-[10px] lg:text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] border-b border-[var(--border-color)]"
            style={{ gridTemplateColumns: template }}
          >
            {slide.columns.map((column) => (
              <span key={column} className="truncate">
                {column}
              </span>
            ))}
          </div>

          <div className="flex-1 min-h-0 overflow-hidden divide-y divide-[var(--border-color)]/60">
            {slide.rows.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm font-mono text-[var(--text-muted)]">
                No records match the current filters
              </div>
            ) : (
              slide.rows.map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  className="grid gap-2 sm:gap-4 px-3 py-2.5 lg:py-4 items-center text-[11px] sm:text-[13px] lg:text-[15px]"
                  style={{ gridTemplateColumns: template }}
                >
                  {row.map((cell, cellIndex) => (
                    <span
                      key={cellIndex}
                      className={`truncate ${
                        cellIndex === 0
                          ? 'font-mono text-[var(--text-muted)]'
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
        <div className="flex-1 min-h-0 flex items-center justify-center text-center text-sm font-mono text-[var(--text-muted)]">
          Use ← / → to walk through each module.
        </div>
      )}
    </section>
  )
}
