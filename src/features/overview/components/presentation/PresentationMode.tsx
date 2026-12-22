import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, MonitorPlay, Pause, Play, Printer, X } from 'lucide-react'
import { getMilitaryDTG } from '../../utils/formatters'
import { CLASSIFICATION_MARKING, CLASSIFICATION_SHORT } from '../../types/branding'
import { buildPresentationSlides, type PresentationData } from './presentationData'
import { PresentationSlide } from './PresentationSlide'
import { ModuleSummaryTable } from './ModuleSummaryTable'

interface PresentationModeProps {
  data: PresentationData
  onExit: () => void
}

const AUTO_ADVANCE_MS = 20_000

export function PresentationMode({ data, onExit }: PresentationModeProps) {
  const slides = useMemo(() => buildPresentationSlides(data), [data])
  const total = slides.length
  const [index, setIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [autoAdvance, setAutoAdvance] = useState(false)
  const [kiosk, setKiosk] = useState(false)

  const slide = slides[Math.min(index, total - 1)]

  const next = useCallback(() => setIndex((prev) => Math.min(prev + 1, total - 1)), [total])
  const prev = useCallback(() => setIndex((prev) => Math.max(prev - 1, 0)), [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen?.()
    } catch {
      // Fullscreen unavailable or blocked — the overlay still covers the viewport
    }
  }, [])

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  // Kiosk/auto-advance loops continuously so a wall display keeps moving.
  useEffect(() => {
    if (!autoAdvance) return
    const timer = setInterval(() => setIndex((prev) => (prev + 1) % total), AUTO_ADVANCE_MS)
    return () => clearInterval(timer)
  }, [autoAdvance, total])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
          e.preventDefault()
          next()
          break
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault()
          prev()
          break
        case 'Home':
          e.preventDefault()
          setIndex(0)
          break
        case 'End':
          e.preventDefault()
          setIndex(total - 1)
          break
        case 'Escape':
          if (kiosk) setKiosk(false)
          else onExit()
          break
        case 'f':
        case 'F':
          void toggleFullscreen()
          break
        case 'k':
        case 'K':
          setKiosk((value) => !value)
          break
        case 'a':
        case 'A':
          setAutoAdvance((value) => !value)
          break
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [next, prev, onExit, total, toggleFullscreen, kiosk])

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {!kiosk && (
        <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-2 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-[12px] font-mono uppercase tracking-[0.3em] text-[var(--accent-blue)] font-bold shrink-0">
              Presentation
            </span>
                          <span
                title={CLASSIFICATION_MARKING}
                className="text-[11px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 border border-amber-500/40 text-amber-400 bg-amber-500/10 shrink-0"
              >
              {CLASSIFICATION_SHORT}
            </span>
            <span className="hidden md:inline text-[13px] font-mono text-[var(--text-muted)] truncate">
              {data.organizationName} · {data.teamName} · LVL {data.levelName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden xl:inline text-[12px] font-mono text-[var(--text-muted)] mr-1">
              ← → · K kiosk · A auto · F full · Esc exit
            </span>
            <button
              type="button"
              onClick={() => setAutoAdvance((v) => !v)}
              title={autoAdvance ? 'Pause auto-advance' : 'Auto-advance every 20s'}
              className={`p-2 rounded-lg border transition-colors ${
                autoAdvance
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                  : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
              }`}
            >
              {autoAdvance ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              type="button"
              onClick={() => setKiosk(true)}
              title="Kiosk mode — hide chrome (K)"
              className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <MonitorPlay size={14} />
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              title="Print / save as PDF"
              className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <Printer size={14} />
            </button>
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-color)] text-[13px] font-mono text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <X size={13} /> Exit
            </button>
          </div>
        </div>
      )}

      <div className={`flex-1 min-h-0 ${kiosk ? 'px-10 py-8' : 'px-6 lg:px-10 py-5'}`}>
        <PresentationSlide slide={slide} index={index} total={total}>
          {slide.id === 'overview' && <ModuleSummaryTable data={data} />}
        </PresentationSlide>
      </div>

      {!kiosk && (
        <div className="shrink-0 flex items-center justify-between gap-4 px-6 py-2 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <button
            type="button"
            onClick={prev}
            disabled={index === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-color)] text-[13px] font-mono text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={14} /> Prev
          </button>

          <div className="flex items-center gap-0.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}: ${s.label}`}
                title={s.label}
                aria-current={i === index ? 'true' : undefined}
                className="flex h-6 w-6 items-center justify-center"
              >
                <span
                  className={`h-1 transition-colors ${
                    i === index ? 'w-5 bg-[var(--accent-blue)]' : 'w-2.5 bg-[var(--border-color)] hover:bg-[var(--text-muted)]'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[12px] font-mono text-[var(--text-muted)] hidden sm:inline tracking-widest">
              {getMilitaryDTG()}
            </span>
            <span className="text-[13px] font-mono text-[var(--text-secondary)]">
              {index + 1} / {total}
            </span>
            <button
              type="button"
              onClick={next}
              disabled={index === total - 1}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-color)] text-[13px] font-mono text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {kiosk && (
        <div className="shrink-0 flex items-center justify-between px-6 py-1.5 text-[11px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
          <span>{CLASSIFICATION_MARKING}</span>
          <span>{index + 1} / {total} · K to show controls</span>
        </div>
      )}
    </div>
  )
}
