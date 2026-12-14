import { useState } from 'react'
import type { ElementType, ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Layers,
  Mail,
  MonitorPlay,
  Moon,
  RefreshCw,
  Search,
  Siren,
  SlidersHorizontal,
  Target,
  ToggleLeft,
  Volume2,
  Zap,
} from 'lucide-react'
import type { SectionType } from '../types/section'

interface OverviewItem {
  key: string
  title: string
  icon: ElementType
  text: string
  section?: SectionType
  accent: string
}

const BOARD: OverviewItem[] = [
  { key: 'kpi', title: 'KPI strip', icon: Target, accent: 'text-blue-400 border-blue-500', text: 'Five tiles at the top: operations, incident logs, reports, SITREPs and SOS alerts. Each tile shows a count and a short note. Click a tile to open that tab.' },
  { key: 'attention', title: 'Attention queue', icon: AlertTriangle, accent: 'text-amber-400 border-amber-500', text: 'Only what needs a decision now: an active SOS, a high-severity incident, an unread report, a dormant operation. Click an item to open its tab.' },
  { key: 'search', title: 'Search', icon: Search, accent: 'text-cyan-400 border-cyan-500', text: 'Filters every module at the same time. Press Ctrl+K or / to jump to it. The small chips show how many records match in each tab.' },
  { key: 'filters', title: 'Filters and settings', icon: SlidersHorizontal, accent: 'text-emerald-400 border-emerald-500', text: 'Time range, custom dates, theme and alarm volume sit in the top bar. Every tab obeys the time and date filter. Mock mode shows test data.' },
]

const MODULES: OverviewItem[] = [
  { key: 'operations', title: 'Operations', icon: Target, section: 'operations', accent: 'text-blue-400 border-blue-500', text: 'Registry of current operations. Each row shows the serial, type, status, internal or external, and the units and places involved.' },
  { key: 'logging', title: 'Incident logs', icon: BookOpen, section: 'logging', accent: 'text-amber-400 border-amber-500', text: 'Signal messages and incident reports. Each row shows the date, precedence, status, unit and the incident. High-severity logs are marked in red.' },
  { key: 'reports', title: 'Reports', icon: Mail, section: 'reports', accent: 'text-violet-400 border-violet-500', text: 'Correspondence. Shows inbox and sent traffic, the unread count, the subject and the sender. An unread report also raises an attention item.' },
  { key: 'sitrep', title: 'SITREP', icon: FileText, section: 'sitrep', accent: 'text-cyan-400 border-cyan-500', text: 'Situation reports from units. Click a row to open it: the text is split into points, action taken and remarks.' },
  { key: 'sos', title: 'SOS history', icon: Siren, section: 'sos', accent: 'text-rose-400 border-rose-500', text: 'Emergency activations: who raised the alarm, where, when, and if the case is active, resolved or cancelled. An active SOS also shows a red banner.' },
]

const TOOLS: OverviewItem[] = [
  { key: 'present', title: 'Present and print', icon: MonitorPlay, accent: 'text-blue-400 border-blue-500', text: 'PRESENT opens a deck of six slides; use the arrow keys to move. Print from the deck to get the same brief as a landscape PDF.' },
  { key: 'csv', title: 'CSV export', icon: Download, accent: 'text-emerald-400 border-emerald-500', text: 'CSV downloads the open tab as a file you can open in Excel. It only holds the records that match your current filters.' },
  { key: 'data', title: 'Live data and sync', icon: RefreshCw, accent: 'text-cyan-400 border-cyan-500', text: 'The board reads live records and shows the last sync time at the bottom. Your command level decides which tabs you can see.' },
  { key: 'theme', title: 'Theme', icon: Moon, accent: 'text-violet-400 border-violet-500', text: 'Switch between dark and light theme from the top bar. The choice is saved in your browser.' },
  { key: 'alarm', title: 'Alarm volume', icon: Volume2, accent: 'text-amber-400 border-amber-500', text: 'Set the SOS alarm volume in the top bar. Set it to zero to mute. The setting is saved in your browser.' },
  { key: 'mock', title: 'Mock mode', icon: ToggleLeft, accent: 'text-rose-400 border-rose-500', text: 'Mock mode shows test data with a yellow warning bar. Use it to learn the board without live data.' },
]

const QUICK_START: { icon: ElementType; text: string }[] = [
  { icon: Layers, text: 'Read the KPI strip to see the state of all five modules at once.' },
  { icon: Zap, text: 'Check the attention queue for anything that needs a decision now.' },
  { icon: Search, text: 'Use the search box to find a unit, incident, command or location across all tabs.' },
  { icon: ArrowRight, text: 'Pick a tab to read its records. Click a module card below to open it.' },
  { icon: MonitorPlay, text: 'Use PRESENT to walk through the data as slides, or CSV to export the open tab.' },
]

const PAGE_TITLES = ['Overview', 'Reading the board', 'The five modules', 'Tools and controls', 'Quick start']

interface OverviewSummaryProps {
  onSelect: (section: SectionType) => void
  counts?: Partial<Record<SectionType, number>>
}

function BoardMap() {
  return (
    <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 h-full flex flex-col gap-2">
      <div className="text-base font-mono font-bold uppercase tracking-[0.3em] text-[var(--text-muted)]">Board map</div>
      <div className="flex flex-col gap-2 flex-1">
        <div className="h-9 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center px-3 text-base font-mono text-[var(--text-muted)]">Header · org · time · theme · alarm</div>
        <div className="grid grid-cols-5 gap-1.5">
          {['OPS', 'LOGS', 'RPTS', 'SITR', 'SOS'].map((l) => (
            <div key={l} className="h-12 border border-[var(--accent-blue)]/40 bg-[var(--accent-blue)]/10 flex items-center justify-center text-base font-mono font-bold text-[var(--accent-blue)]">{l}</div>
          ))}
        </div>
        <div className="h-8 border border-amber-500/40 bg-amber-500/10 flex items-center px-3 text-base font-mono text-amber-400">Attention queue</div>
        <div className="h-8 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center px-3 text-base font-mono text-[var(--text-muted)]">Search · [Ctrl+K]</div>
        <div className="grid grid-cols-6 gap-1.5">
          {['OVERVIEW', 'OPS', 'LOGS', 'RPTS', 'SITR', 'SOS'].map((l, i) => (
            <div key={l} className={`h-7 border flex items-center justify-center text-sm font-mono ${i === 0 ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white font-bold' : 'border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-muted)]'}`}>{l}</div>
          ))}
        </div>
        <div className="flex-1 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-center text-base font-mono text-[var(--text-muted)]">Module content (one page)</div>
      </div>
    </div>
  )
}

function OverviewCard({
  item,
  onSelect,
  count,
}: {
  item: OverviewItem
  onSelect: (section: SectionType) => void
  count?: number
}) {
  const Icon = item.icon
  const clickable = Boolean(item.section)
  const Wrapper = clickable ? 'button' : 'div'
  const accent = item.accent

  return (
    <Wrapper
      {...(clickable
        ? { type: 'button' as const, onClick: () => onSelect(item.section as SectionType), title: `Open ${item.title}` }
        : {})}
      className={`group text-left flex flex-col p-4 border border-[var(--border-color)] border-l-4 ${accent.split(' ')[1]} bg-[var(--bg-primary)] transition-colors h-full ${
        clickable ? 'hover:bg-[var(--bg-tertiary)] cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon size={34} className={accent.split(' ')[0]} />
        <span className="text-xl font-bold font-mono uppercase tracking-widest text-[var(--text-primary)] flex-1">{item.title}</span>
        {typeof count === 'number' && (
          <span className="text-4xl font-bold font-mono tabular-nums text-[var(--text-primary)]">{count}</span>
        )}
        {clickable && <ArrowRight size={24} className="text-[var(--text-muted)] group-hover:text-[var(--accent-blue)] transition-colors" />}
      </div>
      <p className="mt-3 text-lg leading-relaxed text-[var(--text-secondary)] flex-1">{item.text}</p>
    </Wrapper>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-[var(--border-color)]" />
      <span className="text-lg font-mono font-bold uppercase tracking-[0.3em] text-[var(--text-muted)]">{children}</span>
      <span className="h-px flex-1 bg-[var(--border-color)]" />
    </div>
  )
}

export function OverviewSummary({ onSelect, counts }: OverviewSummaryProps) {
  const [page, setPage] = useState(0)
  const total = PAGE_TITLES.length
  const prev = () => setPage((p) => (p - 1 + total) % total)
  const next = () => setPage((p) => (p + 1) % total)

  return (
    <div className="overview-board h-full overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 flex flex-col gap-3 overview-page-enter">
      {/* Header + pagination */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-base font-mono font-bold uppercase tracking-[0.3em] text-[var(--accent-blue)]">Command &amp; control board</span>
          <span className="h-2 w-2 bg-emerald-500" />
          <span className="text-base font-mono text-[var(--text-muted)]">live sync</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prev} className="p-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors" aria-label="Previous page">
            <ChevronLeft size={28} />
          </button>
          <div className="flex items-center gap-1.5">
            {PAGE_TITLES.map((t, i) => (
              <button
                key={t}
                onClick={() => setPage(i)}
                className={`h-2.5 transition-all ${i === page ? 'w-6 bg-[var(--accent-blue)]' : 'w-2.5 bg-[var(--border-color)] hover:bg-[var(--text-muted)]'}`}
                aria-label={t}
              />
            ))}
          </div>
          <button onClick={next} className="p-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors" aria-label="Next page">
            <ChevronRight size={28} />
          </button>
          <span className="text-base font-mono text-[var(--text-muted)] tabular-nums ml-2">{page + 1} / {total}</span>
        </div>
      </div>

      <div className="text-2xl font-bold uppercase tracking-widest text-[var(--text-primary)]">{PAGE_TITLES[page]}</div>

      {/* Page content */}
      <div key={page} className="overview-page-enter flex-1 min-h-0 flex flex-col gap-3">
        {page === 0 && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 flex-1 min-h-0">
              <div className="lg:col-span-3 relative border border-[var(--border-color)] bg-[var(--bg-primary)] p-5 pl-6 flex flex-col gap-3">
                <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--accent-blue)]" />
                <h2 className="text-4xl font-bold uppercase tracking-widest text-[var(--text-primary)]">System overview</h2>
                <p className="text-xl leading-relaxed text-[var(--text-secondary)]">
                  SigTrak C2 brings five modules onto one screen: operations, incident logs, reports, SITREPs and SOS
                  alerts. You see the counts first, then the records of the tab you pick. This page is a short visual tour
                  of the board.
                </p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {MODULES.map((m) => {
                    const Icon = m.icon
                    const accent = m.accent.split(' ')[0]
                    return (
                      <span key={m.key} className="flex items-center gap-2 px-3 py-1.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] text-lg font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                        <Icon size={22} className={accent} />
                        {m.title}
                        {counts?.[m.section as SectionType] !== undefined && (
                          <span className="text-[var(--text-primary)] font-bold">{counts[m.section as SectionType]}</span>
                        )}
                      </span>
                    )
                  })}
                </div>

              </div>
              <div className="lg:col-span-2 min-h-0">
                <BoardMap />
              </div>
            </div>
          </>
        )}

        {page === 1 && (
          <div className="flex flex-col gap-3 flex-1 min-h-0">
            <SectionLabel>Reading the board</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-h-0">
              {BOARD.map((item) => (
                <OverviewCard key={item.key} item={item} onSelect={onSelect} />
              ))}
            </div>
          </div>
        )}

        {page === 2 && (
          <div className="flex flex-col gap-3 flex-1 min-h-0">
            <SectionLabel>The five modules</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 flex-1 min-h-0">
              {MODULES.map((item) => (
                <OverviewCard
                  key={item.key}
                  item={item}
                  onSelect={onSelect}
                  count={counts?.[item.section as SectionType]}
                />
              ))}
            </div>
          </div>
        )}

        {page === 3 && (
          <div className="flex flex-col gap-3 flex-1 min-h-0">
            <SectionLabel>Tools and controls</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 flex-1 min-h-0">
              {TOOLS.map((item) => (
                <OverviewCard key={item.key} item={item} onSelect={onSelect} />
              ))}
            </div>
            <div className="pt-2 border-t border-[var(--border-color)] text-base font-mono text-[var(--text-muted)] flex flex-wrap gap-x-4 gap-y-1">
              <span>Shortcuts: Ctrl+K or / to search</span>
              <span>Esc to clear the search</span>
              <span>← → to move between tabs</span>
            </div>
          </div>
        )}

        {page === 4 && (
          <div className="flex flex-col gap-3 flex-1 min-h-0">
            <SectionLabel>Quick start</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 flex-1 min-h-0">
              {QUICK_START.map((step, i) => {
                const Icon = step.icon
                return (
                  <div key={i} className="flex items-start gap-3 p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] h-full">
                    <span className="flex items-center justify-center h-9 w-9 shrink-0 border border-[var(--accent-blue)]/40 bg-[var(--accent-blue)]/10 text-lg font-mono font-bold text-[var(--accent-blue)]">{i + 1}</span>
                    <div className="flex items-center gap-2 flex-1">
                      <Icon size={20} className="text-[var(--text-muted)] shrink-0" />
                      <p className="text-base leading-snug text-[var(--text-secondary)]">{step.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}