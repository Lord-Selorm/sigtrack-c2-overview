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
import { OverviewDashboard, type OverviewStats } from './OverviewDashboard'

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
  stats: OverviewStats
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
      className={`group text-left flex flex-col gap-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 transition-colors h-full ${
        clickable ? 'hover:bg-[var(--bg-tertiary)] cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-1.5">
        <Icon size={12} className={accent.split(' ')[0]} />
        <span className="text-[12px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--text-primary)] flex-1">{item.title}</span>
        {typeof count === 'number' && (
          <span className="text-[13px] font-mono font-bold tabular-nums text-[var(--text-primary)]">{count}</span>
        )}
        {clickable && <ArrowRight size={12} className="text-[var(--text-muted)] group-hover:text-[var(--accent-blue)] transition-colors" />}
      </div>
      <p className="text-[12px] leading-snug text-[var(--text-secondary)] flex-1">{item.text}</p>
    </Wrapper>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-px flex-1 bg-[var(--border-color)]" />
      <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">{children}</span>
      <span className="h-px flex-1 bg-[var(--border-color)]" />
    </div>
  )
}

export function OverviewSummary({ onSelect, counts, stats }: OverviewSummaryProps) {
  const [page, setPage] = useState(0)
  const total = PAGE_TITLES.length
  const prev = () => setPage((p) => (p - 1 + total) % total)
  const next = () => setPage((p) => (p + 1) % total)

  return (
    <div className="overview-board h-full overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 flex flex-col gap-2 overview-page-enter">
      {/* Header + pagination */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--accent-blue)]">Command &amp; control board</span>
          <span className="hidden sm:inline-block h-1.5 w-1.5 bg-emerald-500" />
          <span className="hidden sm:inline text-[11px] font-mono text-[var(--text-muted)]">live sync</span>
        </div>
        <div className="flex items-center gap-2">
                    <button onClick={prev} className="p-1 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors" aria-label="Previous page">
            <ChevronLeft size={14} />
          </button>
          <div className="flex items-center gap-1.5">
            {PAGE_TITLES.map((t, i) => (
              <button
                key={t}
                onClick={() => setPage(i)}
                className={`h-1.5 transition-all ${i === page ? 'w-4 bg-[var(--accent-blue)]' : 'w-1.5 bg-[var(--border-color)] hover:bg-[var(--text-muted)]'}`}
                aria-label={t}
              />
            ))}
          </div>
          <button onClick={next} className="p-1 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors" aria-label="Next page">
            <ChevronRight size={14} />
          </button>
          <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums ml-1">{page + 1} / {total}</span>
        </div>
      </div>

      <div className="text-[18px] font-bold uppercase tracking-[0.16em] text-[var(--text-primary)]">{PAGE_TITLES[page]}</div>

      {/* Page content */}
      <div key={page} className="overview-page-enter flex-1 min-h-0 flex flex-col gap-3">
        {page === 0 &&                 <OverviewDashboard stats={stats} onSelect={onSelect} />}

        {page === 1 && (
          <div className="flex flex-col gap-3 flex-1 min-h-0">
            <SectionLabel>Reading the board</SectionLabel>
            <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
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
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 flex-1 min-h-0">
              {TOOLS.map((item) => (
                <OverviewCard key={item.key} item={item} onSelect={onSelect} />
              ))}
            </div>
            <div className="pt-1.5 border-t border-[var(--border-color)] text-[11px] font-mono text-[var(--text-muted)] flex flex-wrap gap-x-3 gap-y-1">
              <span>Shortcuts: Ctrl+K or / to search</span>
              <span>Esc to clear the search</span>
              <span>← → to move between tabs</span>
            </div>
          </div>
        )}

        {page === 4 && (
          <div className="flex flex-col gap-3 flex-1 min-h-0">
            <SectionLabel>Quick start</SectionLabel>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 flex-1 min-h-0">
              {QUICK_START.map((step, i) => {
                const Icon = step.icon
                return (
                  <div key={i} className="flex items-start gap-3 p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] h-full">
                    <span className="flex items-center justify-center h-5 w-5 shrink-0 border border-[var(--accent-blue)]/40 bg-[var(--accent-blue)]/10 text-[11px] font-mono font-bold text-[var(--accent-blue)]">{i + 1}</span>
                    <div className="flex items-center gap-2 flex-1">
                      <Icon size={12} className="text-[var(--text-muted)] shrink-0" />
                      <p className="text-[12px] leading-snug text-[var(--text-secondary)]">{step.text}</p>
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