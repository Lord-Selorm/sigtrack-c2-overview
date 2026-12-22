import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, MonitorPlay, Pause, Play, Printer, X } from 'lucide-react'
import { getMilitaryDTG } from '../../utils/formatters'
import { CLASSIFICATION_MARKING, CLASSIFICATION_SHORT } from '../../types/branding'
import logoUrl from '@/assets/sigtrack-logo.png'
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

  const jumpToModule = useCallback(
    (moduleId: string) => {
      const target = slides.findIndex((s) => s.id === moduleId || s.id.startsWith(`${moduleId}-`))
      if (target >= 0) setIndex(target)
    },
    [slides]
  )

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
      const el = e.target as HTMLElement | null
      const onControl =
        !!el &&
        (['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A'].includes(el.tagName) || el.isContentEditable)

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault()
          next()
          break
        case ' ':
        case 'Enter':
          if (onControl) return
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
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
          else if (kiosk) setKiosk(false)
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

  const toolButton =
    'hidden md:inline-flex p-2 border border-[var(--border-color)] bg-[var(--bg-primary)]/40 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/60 transition-colors'

  return (
    <div className="presentation-shell fixed inset-0 z-[90] flex flex-col">
      {!kiosk && (
        <header className="shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/90">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:gap-3 px-3 sm:px-4 lg:px-5 py-2">
            <div className="min-w-0">
              <div className="text-[9px] sm:text-[10px] font-mono font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[var(--text-muted)]">
                Presentation mode
              </div>
              <div className="hidden md:block mt-0.5 text-[14px] lg:text-[16px] font-semibold uppercase tracking-wider text-[var(--text-primary)] truncate">
                {slide.label} · {data.organizationName}
              </div>
            </div>

            <div
              className="hidden xl:flex flex-col items-center border border-sky-400/40 bg-[var(--bg-primary)]/50 px-3 py-1 font-mono"
              aria-label={`Date time group: ${getMilitaryDTG()}`}
            >
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">DTG</span>
              <span className="text-[12px] font-bold text-sky-300 whitespace-nowrap tracking-wider">
                {getMilitaryDTG()}
              </span>
            </div>

            <div className="flex items-center justify-end gap-1.5 shrink-0" role="navigation" aria-label="Slide controls">
              <span
                title={CLASSIFICATION_MARKING}
                className="hidden md:inline-flex items-center text-[10px] font-mono font-bold uppercase tracking-widest px-1.5 py-1 border border-sky-400/40 text-sky-300 bg-sky-400/10"
              >
                {CLASSIFICATION_SHORT}
              </span>
              <button
                type="button"
                onClick={() => setAutoAdvance((v) => !v)}
                title={autoAdvance ? 'Pause auto-advance' : 'Auto-advance every 20s'}
                aria-pressed={autoAdvance}
                className={`${toolButton} ${autoAdvance ? '!border-sky-400/50 !text-sky-300 !bg-sky-500/10' : ''}`}
              >
                {autoAdvance ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                type="button"
                onClick={() => setKiosk(true)}
                title="Kiosk mode — hide chrome (K)"
                className={toolButton}
              >
                <MonitorPlay size={14} />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                title="Print / save as PDF"
                className={toolButton}
              >
                <Printer size={14} />
              </button>
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                className={toolButton}
              >
                {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>

              <span className="ml-1 min-w-[48px] text-center text-[12px] font-mono font-bold text-[var(--text-primary)] border border-[var(--border-color)] bg-[var(--bg-primary)]/60 px-2 py-1">
                {index + 1} / {total}
              </span>

              <button
                type="button"
                onClick={prev}
                disabled={index === 0}
                aria-label="Previous slide"
                className="flex items-center gap-1 px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)]/40 text-[12px] font-mono font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/60 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={13} />
                <span className="hidden md:inline">Prev</span>
              </button>
              <button
                type="button"
                onClick={next}
                disabled={index === total - 1}
                aria-label="Next slide"
                className="flex items-center gap-1 px-2.5 py-1.5 border border-[var(--accent-blue)] bg-[var(--accent-blue)] text-[oklch(0.16_0.02_250)] text-[12px] font-mono font-bold uppercase tracking-wider hover:bg-[var(--accent-blue-hover)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <span className="hidden md:inline">Next</span>
                <ChevronRight size={13} />
              </button>
              <button
                type="button"
                onClick={onExit}
                aria-label="Exit presentation"
                className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 border border-rose-500/50 bg-rose-500/10 text-[12px] font-mono font-semibold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20 transition-colors"
              >
                <X size={13} /> <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>
        </header>
      )}

      <div className={`flex-1 min-h-0 ${kiosk ? 'px-4 sm:px-6 lg:px-10 py-4 sm:py-5' : 'px-2 py-2 sm:px-4 sm:py-3 lg:px-6'}`}>
        <div className="pres-card relative h-full flex flex-col border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-hidden">
          {/* Slide watermark — clipped so it never adds scroll to the card */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <img
              src={logoUrl}
              alt=""
              className="absolute inset-0 m-auto h-[80%] w-auto object-contain opacity-[0.10] select-none"
            />
          </div>
          <div className="relative z-10 flex-1 min-h-0 flex flex-col p-2.5 sm:p-4 lg:px-5 lg:py-4">
            <PresentationSlide slide={slide} index={index} total={total}>
              {slide.id === 'overview' && <ModuleSummaryTable data={data} onJump={jumpToModule} />}
            </PresentationSlide>
          </div>
        </div>
      </div>

      {!kiosk && (
        <footer className="shrink-0 flex items-center justify-between gap-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/90 px-4 lg:px-5 py-1.5">
          <span className="hidden md:inline text-[11px] font-mono text-[var(--text-muted)] truncate">
            Controls: ← Prev · → / Space / Enter Next · Esc Exit · K kiosk · A auto · F full
          </span>

          <div className="flex items-center gap-0.5" role="tablist" aria-label="Slides">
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

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-[11px] font-mono text-[var(--text-muted)] truncate max-w-[260px]">
              {data.organizationName} · {data.teamName}
            </span>
            <span className="text-[12px] font-mono font-bold text-[var(--accent-blue)] tabular-nums">
              {index + 1} / {total}
            </span>
          </div>
        </footer>
      )}

      {kiosk && (
        <div className="shrink-0 flex items-center justify-between px-6 py-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--text-muted)] border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/80">
          <span>{CLASSIFICATION_MARKING}</span>
          <span>{index + 1} / {total} · K to show controls</span>
        </div>
      )}
    </div>
  )
}
