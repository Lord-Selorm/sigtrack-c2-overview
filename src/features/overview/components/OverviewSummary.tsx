import type { ElementType } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Download,
  FileText,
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
} from 'lucide-react'
import type { SectionType } from '../types/section'

interface OverviewItem {
  key: string
  title: string
  icon: ElementType
  text: string
  /** Module this card explains; the card jumps to that tab. */
  section?: SectionType
}

const BOARD: OverviewItem[] = [
  {
    key: 'kpi',
    title: 'KPI strip',
    icon: Target,
    text: 'Five tiles across the top: operations, incident logs, reports, SITREPs and SOS alerts. Each tile shows a live count and a short note. Click a tile to open that tab. A dash means no records yet.',
  },
  {
    key: 'attention',
    title: 'Attention queue',
    icon: AlertTriangle,
    text: 'The line under the tiles shows only what needs a decision now: an active SOS, a high-severity incident, an unread report, a dormant operation. Click an item to open its tab.',
  },
  {
    key: 'search',
    title: 'Search',
    icon: Search,
    text: 'The search box filters every module at the same time. Press Ctrl+K or / to jump to it. The small chips show how many records match in each tab.',
  },
  {
    key: 'filters',
    title: 'Filters and settings',
    icon: SlidersHorizontal,
    text: 'Time range, custom dates, theme and alarm volume sit in the top bar. Every tab obeys the time and date filter. Mock mode shows test data with a yellow warning bar.',
  },
]

const MODULES: OverviewItem[] = [
  {
    key: 'operations',
    title: 'Operations',
    icon: Target,
    section: 'operations',
    text: 'Registry of current operations. Each row shows the serial, type, status, internal or external, and the units and places involved.',
  },
  {
    key: 'logging',
    title: 'Incident logs',
    icon: BookOpen,
    section: 'logging',
    text: 'Signal messages and incident reports. Each row shows the date, precedence, status, unit and the incident. High-severity logs are marked in red.',
  },
  {
    key: 'reports',
    title: 'Reports',
    icon: Mail,
    section: 'reports',
    text: 'Correspondence. Shows inbox and sent traffic, the unread count, the subject and the sender. An unread report also raises an attention item.',
  },
  {
    key: 'sitrep',
    title: 'SITREP',
    icon: FileText,
    section: 'sitrep',
    text: 'Situation reports from units. Click a row to open it: the text is split into points, action taken and remarks.',
  },
  {
    key: 'sos',
    title: 'SOS history',
    icon: Siren,
    section: 'sos',
    text: 'Emergency activations: who raised the alarm, where, when, and if the case is active, resolved or cancelled. An active SOS also shows a red banner.',
  },
]

const TOOLS: OverviewItem[] = [
  {
    key: 'present',
    title: 'Present and print',
    icon: MonitorPlay,
    text: 'PRESENT opens a deck of six slides; use the arrow keys to move. Print from the deck to get the same brief as a landscape PDF.',
  },
  {
    key: 'csv',
    title: 'CSV export',
    icon: Download,
    text: 'CSV downloads the open tab as a file you can open in Excel. It only holds the records that match your current filters.',
  },
  {
    key: 'data',
    title: 'Live data and sync',
    icon: RefreshCw,
    text: 'The board reads live records and shows the last sync time at the bottom. Your command level decides which tabs you can see.',
  },
  {
    key: 'theme',
    title: 'Theme',
    icon: Moon,
    text: 'Switch between dark and light theme from the top bar. The choice is saved in your browser.',
  },
  {
    key: 'alarm',
    title: 'Alarm volume',
    icon: Volume2,
    text: 'Set the SOS alarm volume in the top bar. Set it to zero to mute. The setting is saved in your browser.',
  },
  {
    key: 'mock',
    title: 'Mock mode',
    icon: ToggleLeft,
    text: 'Mock mode shows test data with a yellow warning bar. Use it to learn the board without live data.',
  },
]

const QUICK_START: string[] = [
  'Read the KPI strip to see the state of all five modules at once.',
  'Check the attention queue for anything that needs a decision now.',
  'Use the search box to find a unit, incident, command or location across all tabs.',
  'Pick a tab to read its records. Click a module card below to open it.',
  'Use PRESENT to walk through the data as slides, or CSV to export the open tab.',
]

interface OverviewSummaryProps {
  onSelect: (section: SectionType) => void
}

function OverviewCard({ item, onSelect }: { item: OverviewItem; onSelect: (section: SectionType) => void }) {
  const Icon = item.icon
  const clickable = Boolean(item.section)
  const Wrapper = clickable ? 'button' : 'div'

  return (
    <Wrapper
      {...(clickable
        ? { type: 'button' as const, onClick: () => onSelect(item.section as SectionType), title: `Open ${item.title}` }
        : {})}
      className={`text-left flex flex-col gap-2 p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] ${
        clickable ? 'hover:border-[var(--accent-blue)]/50 transition-colors cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon size={16} className="text-[var(--accent-blue)] shrink-0" />
        <span className="text-base font-bold font-mono uppercase tracking-widest text-[var(--text-primary)]">
          {item.title}
        </span>
        {clickable && (
          <span className="ml-auto text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
            open <ArrowRight size={12} />
          </span>
        )}
      </div>
      <p className="text-base leading-relaxed text-[var(--text-secondary)]">{item.text}</p>
    </Wrapper>
  )
}

function OverviewRow({
  label,
  items,
  onSelect,
  columns,
}: {
  label: string
  items: OverviewItem[]
  onSelect: (section: SectionType) => void
  columns: string
}) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-mono font-bold uppercase tracking-[0.25em] text-[var(--text-muted)]">{label}</div>
      <div className={columns}>{items.map((item) => (
        <OverviewCard key={item.key} item={item} onSelect={onSelect} />
      ))}</div>
    </div>
  )
}

/**
 * OVERVIEW tab: a tutorial of the whole board. Every card names one part of
 * the system and what it shows, so a new user can read the page once and know
 * what each tab is for.
 */
export function OverviewSummary({ onSelect }: OverviewSummaryProps) {
  return (
    <div className="h-full overflow-y-auto bg-[var(--bg-secondary)] border border-[var(--border-color)] p-5 flex flex-col gap-5">
      <div>
        <h2 className="text-2xl font-bold uppercase tracking-widest text-[var(--text-primary)]">
          System overview
        </h2>
        <p className="mt-1 text-base leading-relaxed text-[var(--text-secondary)]">
          SigTrak C2 is a command-and-control board. It brings five modules onto one screen: operations, incident
          logs, reports, SITREPs and SOS alerts. You see the counts first, then the records of the tab you pick.
          This page is a short tutorial of what the board does and how to use it.
        </p>
      </div>

      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
        <div className="text-sm font-mono font-bold uppercase tracking-[0.25em] text-[var(--text-muted)] mb-2">
          Quick start
        </div>
        <ol className="space-y-1.5 list-decimal list-inside text-base leading-relaxed text-[var(--text-secondary)]">
          {QUICK_START.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      <OverviewRow label="Reading the board" items={BOARD} onSelect={onSelect} columns="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" />
      <OverviewRow label="The five modules" items={MODULES} onSelect={onSelect} columns="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4" />
      <OverviewRow label="Tools and controls" items={TOOLS} onSelect={onSelect} columns="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4" />

      <div className="mt-auto pt-3 border-t border-[var(--border-color)] text-sm font-mono text-[var(--text-muted)] flex flex-wrap gap-x-4 gap-y-1">
        <span>Shortcuts: Ctrl+K or / to search</span>
        <span>Esc to clear the search</span>
        <span>← → to move between tabs</span>
      </div>
    </div>
  )
}