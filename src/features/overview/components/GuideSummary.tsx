import type { ElementType } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Download,
  FileText,
  Mail,
  MonitorPlay,
  RefreshCw,
  Search,
  Siren,
  SlidersHorizontal,
  Target,
} from 'lucide-react'
import type { SectionType } from '../types/section'

interface GuideItem {
  key: string
  title: string
  icon: ElementType
  text: string
  /** Module this card explains; the card jumps to that tab. */
  section?: SectionType
}

const BOARD: GuideItem[] = [
  {
    key: 'kpi',
    title: 'KPI strip',
    icon: Target,
    text: 'Five tiles: operations, incident logs, reports, SITREPs and SOS alerts. Each tile shows a count and a short note. Click a tile to open that tab. A dash means no records yet.',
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
    text: 'Time range, dates, theme and alarm volume sit in the top bar. Every tab obeys the time and date filter. Mock mode shows test data with a yellow warning bar.',
  },
]

const MODULES: GuideItem[] = [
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

const TOOLS: GuideItem[] = [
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
    title: 'Live data',
    icon: RefreshCw,
    text: 'The board reads live records and shows the last sync time at the bottom. Your command level decides which tabs you can see.',
  },
]

interface GuideSummaryProps {
  onSelect: (section: SectionType) => void
}

function GuideCard({ item, onSelect }: { item: GuideItem; onSelect: (section: SectionType) => void }) {
  const Icon = item.icon
  const clickable = Boolean(item.section)
  const Wrapper = clickable ? 'button' : 'div'

  return (
    <Wrapper
      {...(clickable
        ? { type: 'button' as const, onClick: () => onSelect(item.section as SectionType), title: `Open ${item.title}` }
        : {})}
      className={`text-left flex flex-col gap-1 p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] ${
        clickable ? 'hover:border-[var(--accent-blue)]/50 transition-colors' : ''
      }`}
    >
      <div className="flex items-center gap-1.5">
        <Icon size={12} className="text-[var(--accent-blue)] shrink-0" />
        <span className="text-[12px] font-bold font-mono uppercase tracking-widest text-[var(--text-primary)] truncate">
          {item.title}
        </span>
        {clickable && (
          <span className="ml-auto text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">open</span>
        )}
      </div>
      <p className="text-[12.5px] leading-snug text-[var(--text-secondary)]">{item.text}</p>
    </Wrapper>
  )
}

function GuideRow({
  label,
  items,
  onSelect,
  columns,
}: {
  label: string
  items: GuideItem[]
  onSelect: (section: SectionType) => void
  columns: string
}) {
  return (
    <div className="space-y-1">
      <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-[var(--text-muted)]">{label}</div>
      <div className={columns}>
        {items.map((item) => (
          <GuideCard key={item.key} item={item} onSelect={onSelect} />
        ))}
      </div>
    </div>
  )
}

/**
 * GUIDE tab: a short tour of the board. Every card names one part of the
 * system and what it shows, so a new user can read the page once and know
 * what each tab is for.
 */
export function GuideSummary({ onSelect }: GuideSummaryProps) {
  return (
    <div className="h-full overflow-y-auto bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 flex flex-col gap-2">
      <div>
        <h2 className="text-lg font-bold uppercase tracking-widest text-[var(--text-primary)]">
          What this board does
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
          Five modules on one screen: operations, incident logs, reports, SITREPs and SOS alerts. You see the counts
          first, then the records of the tab you pick. Click a card to open that tab.
        </p>
      </div>

      <GuideRow label="Reading the board" items={BOARD} onSelect={onSelect} columns="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2" />
      <GuideRow label="The five modules" items={MODULES} onSelect={onSelect} columns="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2" />
      <GuideRow label="Tools" items={TOOLS} onSelect={onSelect} columns="grid grid-cols-1 sm:grid-cols-3 gap-2" />

      <div className="mt-auto pt-2 border-t border-[var(--border-color)] text-[12px] font-mono text-[var(--text-muted)]">
        Shortcuts: Ctrl+K or / to search · Esc to clear the search · ← → to move between tabs
      </div>
    </div>
  )
}
