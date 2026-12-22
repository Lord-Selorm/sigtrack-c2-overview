import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react'

export const TOUR_STORAGE_KEY = 'sigtrack-overview-tour-v1'

interface TourStep {
  title: string
  body: string
  /** Selectors tried in order; the first visible element is highlighted. */
  targets?: string[]
}

const STEPS: TourStep[] = [
  {
    title: 'Welcome to SigTrak Overview',
    body: 'This board shows live records from your SigTrak system. It only reads data. This short tour shows you around the whole board.',
  },
  {
    title: 'Your top bar',
    body: 'See your organisation, team and level here. Pick a time range on the right. The LIVE badge shows that fresh data is arriving.',
    targets: ['[data-overview-header]'],
  },
  {
    title: 'Open each module here',
    body: 'On a computer, use the left sidebar. Hover or focus an icon to see its name. On a phone, use the tab bar just below the search box. Presentation opens the slide view.',
    targets: ['[data-sidebar]', '[data-tabs-bar]'],
  },
  {
    title: 'Read the board',
    body: 'Overview lists every module with its live record count. Each tab shows stat cards and rows. Click a row to see all the details.',
    targets: ['[data-board-main]'],
  },
  {
    title: 'Open a row',
    body: 'Click a row to see all its details. Click Back to list to close it again.',
    targets: ['[data-card-row]', '[data-board-main]'],
  },
  {
    title: 'Move between pages',
    body: 'The bar at the bottom of a list shows which rows you see. Use its arrows to go to the next or the previous page.',
    targets: ['[data-card-foot]', '[data-board-main]'],
  },
  {
    title: 'Live SOS alerts',
    body: 'A live SOS shows a red bar at the top. It gives the person, place and heart rate. Click Acknowledge to clear it and stop the alarm.',
    targets: ['[data-sos-banner]'],
  },
  {
    title: 'Search and tools',
    body: 'Type here to search every module at once. Press Ctrl+K or / to jump to search. Escape clears it. Present opens the slide view. CSV saves the open tab as a file.',
    targets: ['[data-actions-bar]'],
  },
  {
    title: 'Presentation controls',
    body: 'Presentation shows the records as slides. Use ← and → or Space to move, and Esc to exit. K hides the controls. A turns on auto-advance. F is fullscreen. Print saves a PDF.',
    targets: ['[data-sidebar] [aria-label="Presentation"]', '[data-actions-bar]'],
  },
  {
    title: 'Theme, help and settings',
    body: 'The sun or moon button switches dark and light mode. Help gives quick tips. Settings opens a small window with sound, shortcuts, the live source and the tour.',
    targets: ['[data-tour-settings]'],
  },
  {
    title: 'Live source and last sync',
    body: 'This strip shows where the data comes from and when it last synced. You are ready to use the board. Open Help any time to start this tour again.',
    targets: ['[data-footer]'],
  },
]

interface Box {
  top: number
  left: number
  width: number
  height: number
}

function findTarget(targets?: string[]): Box | null {
  if (!targets) return null
  for (const selector of targets) {
    const el = document.querySelector<HTMLElement>(selector)
    if (!el) continue
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) {
      return { top: r.top, left: r.left, width: r.width, height: r.height }
    }
  }
  return null
}

interface OnboardingTourProps {
  open: boolean
  onClose: () => void
}

/**
 * First-visit guided tour. It highlights the main parts of the board with a
 * spotlight and explains each one in simple words. The finish or skip action
 * stores a local flag so the tour does not open again on the next visit.
 */
export function OnboardingTour({ open, onClose }: OnboardingTourProps) {
  const [index, setIndex] = useState(0)
  const [target, setTarget] = useState<Box | null>(null)
  const [viewport, setViewport] = useState({ w: 1366, h: 768 })
  const [card, setCard] = useState({ w: 340, h: 210 })
  const cardRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) setIndex(0)
  }, [open])

  const measure = useCallback(() => {
    if (!open) return
    setViewport({ w: window.innerWidth, h: window.innerHeight })
    setTarget(findTarget(STEPS[index]?.targets))
    if (cardRef.current) {
      setCard({ w: cardRef.current.offsetWidth, h: cardRef.current.offsetHeight })
    }
  }, [open, index])

  useLayoutEffect(() => {
    measure()
  }, [measure])

  useEffect(() => {
    if (!open) return
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [open, measure])

  useEffect(() => {
    if (open) nextRef.current?.focus()
  }, [open, index])

  const finish = useCallback(() => {
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, 'done')
    } catch {
      // storage blocked — the tour simply shows again next time
    }
    onClose()
  }, [onClose])

  const next = useCallback(() => {
    if (index >= STEPS.length - 1) finish()
    else setIndex((i) => i + 1)
  }, [index, finish])

  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        finish()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        back()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, next, back, finish])

  if (!open) return null

  const step = STEPS[Math.min(index, STEPS.length - 1)]
  const isLast = index === STEPS.length - 1
  const narrow = viewport.w < 640
  const cardW = Math.min(340, viewport.w - 24)
  const cardH = card.h || 210
  const hasSpotlight = Boolean(target) && !narrow

  let cardStyle: CSSProperties
  if (!target || narrow) {
    cardStyle = {
      left: Math.max(12, (viewport.w - cardW) / 2),
      top: Math.max(12, (viewport.h - cardH) / 2),
    }
  } else {
    const isSidebar = target.left <= 8 && target.height > viewport.h * 0.5
    const isLarge = target.height > viewport.h * 0.45 && target.width > viewport.w * 0.5
    if (isSidebar) {
      cardStyle = {
        left: Math.max(12, Math.min(target.left + target.width + 14, viewport.w - cardW - 12)),
        top: Math.max(12, Math.min(target.top + 72, viewport.h - cardH - 12)),
      }
    } else if (isLarge) {
      cardStyle = {
        left: Math.max(12, (viewport.w - cardW) / 2),
        top: Math.max(12, (viewport.h - cardH) / 2),
      }
    } else {
      let top = target.top + target.height + 12
      if (top + cardH > viewport.h - 12) top = target.top - cardH - 12
      if (top < 12) top = 12
      const left = Math.max(12, Math.min(target.left + 12, viewport.w - cardW - 12))
      cardStyle = { left, top }
    }
  }

  return (
    <div data-onboarding-tour>
      {/* Block clicks on the board while the tour is open. */}
      <div className="fixed inset-0 z-[100]" />
      {!hasSpotlight && <div className="fixed inset-0 z-[100] bg-slate-950/70" aria-hidden="true" />}
      {hasSpotlight && target && (
        <div
          className="fixed z-[101] pointer-events-none border-2 border-[var(--accent-blue)] transition-all duration-200"
          style={{
            top: Math.max(0, target.top - 4),
            left: Math.max(0, target.left - 4),
            width: target.width + 8,
            height: target.height + 8,
            boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.72)',
          }}
          aria-hidden="true"
        />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Guided tour, step ${index + 1} of ${STEPS.length}: ${step.title}`}
        className="fixed z-[102] border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] shadow-2xl"
        style={{ width: cardW, ...cardStyle }}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Compass size={13} className="text-[var(--accent-blue)] shrink-0" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] truncate">
              Tour · {index + 1} of {STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={finish}
            aria-label="Skip tour"
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={14} />
          </button>
        </div>

        <div className="px-3 py-3">
          <h2 className="text-[16px] font-bold leading-snug text-[var(--text-primary)]">{step.title}</h2>
          <p className="mt-1.5 text-[13px] leading-snug text-[var(--text-secondary)]">{step.body}</p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-color)] px-3 py-2">
          <div className="flex items-center gap-1" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span
                key={s.title}
                className={`h-1 ${
                  i === index
                    ? 'w-4 bg-[var(--accent-blue)]'
                    : i < index
                      ? 'w-2 bg-[var(--accent-blue)]/40'
                      : 'w-2 bg-[var(--border-color)]'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {index > 0 && (
              <button
                type="button"
                onClick={back}
                className="flex items-center gap-1 px-2 py-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[12px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <ChevronLeft size={12} /> Back
              </button>
            )}
            <button
              type="button"
              onClick={finish}
              className="px-2 py-1.5 text-[12px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Skip
            </button>
            <button
              ref={nextRef}
              type="button"
              onClick={next}
              data-tour-next
              className="flex items-center gap-1 px-2.5 py-1.5 bg-[var(--accent-blue)] text-white text-[12px] font-mono font-bold hover:bg-[var(--accent-blue-hover)]"
            >
              {isLast ? 'Finish' : 'Next'}
              {!isLast && <ChevronRight size={12} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
