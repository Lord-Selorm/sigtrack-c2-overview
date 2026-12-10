import type { ElementType, ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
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
  { key: 'kpi', title: 'KPI strip', icon: Target, accent: 'text-blue-400 border-blue-500', text: 'Five tiles: operations, incident logs, reports, SITREPs, SOS alerts. Count plus a short note. Click a tile to open that tab.' },
  { key: 'attention', title: 'Attention queue', icon: AlertTriangle, accent: 'text-amber-400 border-amber-500', text: 'Only what needs a decision now: active SOS, high-severity incident, unread report, dormant operation.' },
  { key: 'search', title: 'Search', icon: Search, accent: 'text-cyan-400 border-cyan-500', text: 'Filters every module at once. Ctrl+K or / to jump to it. Chips show match counts per tab.' },
  { key: 'filters', title: 'Filters and settings', icon: SlidersHorizontal, accent: 'text-emerald-400 border-emerald-500', text: 'Time range, dates, theme, alarm volume in the top bar. Every tab obeys the filter. Mock mode shows test data.' },
]

const MODULES: OverviewItem[] = [
  { key: 'operations', title: 'Operations', icon: Target, section: 'operations', accent: 'text-blue-400 border-blue-500', text: 'Registry of current operations: serial, type, status, internal or external, units and places.' },
  { key: 'logging', title: 'Incident logs', icon: BookOpen, section: 'logging', accent: 'text-amber-400 border-amber-500', text: 'Signal messages and incidents: date, precedence, status, unit, incident. High severity marked red.' },
  { key: 'reports', title: 'Reports', icon: Mail, section: 'reports', accent: 'text-violet-400 border-violet-500', text: 'Correspondence: inbox and sent, unread count, subject and sender. Unread raises an attention item.' },
  { key: 'sitrep', title: 'SITREP', icon: FileText, section: 'sitrep', accent: 'text-cyan-400 border-cyan-500', text: 'Situation reports from units. Click a row to read points, action taken and remarks.' },
  { key: 'sos', title: 'SOS history', icon: Siren, section: 'sos', accent: 'text-rose-400 border-rose-500', text: 'Emergency activations: who, where, when, active, resolved or cancelled. Active shows a red banner.' },
]

const TOOLS: OverviewItem[] = [
  { key: 'present', title: 'Present and print', icon: MonitorPlay, accent: 'text-blue-400 border-blue-500', text: 'Six-slide deck. Arrow keys to move. Print to PDF.' },
  { key: 'csv', title: 'CSV export', icon: Download, accent: 'text-emerald-400 border-emerald-500', text: 'Download the open tab as CSV. Matches current filters.' },
  { key: 'data', title: 'Live data and sync', icon: RefreshCw, accent: 'text-cyan-400 border-cyan-500', text: 'Live records. Last sync time at the bottom. Level decides visible tabs.' },
  { key: 'theme', title: 'Theme', icon: Moon, accent: 'text-violet-400 border-violet-500', text: 'Dark or light theme. Saved in your browser.' },
  { key: 'alarm', title: 'Alarm volume', icon: Volume2, accent: 'text-amber-400 border-amber-500', text: 'SOS alarm volume in the top bar. Zero mutes.' },
  { key: 'mock', title: 'Mock mode', icon: ToggleLeft, accent: 'text-rose-400 border-rose-500', text: 'Test data with a yellow warning bar. Learn the board safely.' },
]

const QUICK_START: { icon: ElementType; text: string }[] = [
  { icon: Layers, text: 'Read the KPI strip for the state of all five modules.' },
  { icon: Zap, text: 'Check the attention queue for decisions needed now.' },
  { icon: Search, text: 'Search any unit, incident, command or location.' },
  { icon: ArrowRight, text: 'Open a tab or click a module card below.' },
  { icon: MonitorPlay, text: 'Present as slides or export the open tab as CSV.' },
]

interface OverviewSummaryProps {
  onSelect: (section: SectionType) => void
  counts?: Partial<Record<SectionType, number>>
}

function ModuleMini({ accent }: { accent: string }) {
  const color = accent.split(' ')[0]
  return (
    <div className="flex flex-col gap-1.5 mt-2">
      <div className="flex gap-1">
        {[40, 65, 30, 55].map((w, i) => (
          <div key={i} className="h-1.5 bg-[var(--bg-tertiary)]" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className={`h-1 w-2/3 ${color.replace('text-', 'bg-')}/40`} />
    </div>
  )
}

function BoardMap() {
  return (
    <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] p-3">
      <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[var(--text-muted)] mb-2">Board map</div>
      <div className="flex flex-col gap-1.5">
        <div className="h-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center px-2 text-[10px] font-mono text-[var(--text-muted)]">
          Header · org · time · theme · alarm
        </div>
        <div className="grid grid-cols-5 gap-1">
          {['OPS', 'LOGS', 'RPTS', 'SITR', 'SOS'].map((l) => (
            <div key={l} className="h-8 border border-[var(--accent-blue)]/40 bg-[var(--accent-blue)]/10 flex items-center justify-center text-[10px] font-mono font-bold text-[var(--accent-blue)]">
              {l}
            </div>
          ))}
        </div>
        <div className="h-4 border border-amber-500/40 bg-amber-500/10 flex items-center px-2 text-[10px] font-mono text-amber-400">
          Attention queue
        </div>
        <div className="h-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center px-2 text-[10px] font-mono text-[var(--text-muted)]">
          Search · [Ctrl+K]
        </div>
        <div className="grid grid-cols-6 gap-1">
          {['OVERVIEW', 'OPS', 'LOGS', 'RPTS', 'SITR', 'SOS'].map((l, i) => (
            <div
              key={l}
              className={`h-4 border flex items-center justify-center text-[9px] font-mono ${i === 0 ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white' : 'border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-muted)]'}`}
            >
              {l}
            </div>
          ))}
        </div>
        <div className="h-12 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-center text-[10px] font-mono text-[var(--text-muted)]">
          Module content (scrolls here)
        </div>
      </div>
    </div>
  )
}

function OverviewCard({
  item,
  onSelect,
  count,
  index,
}: {
  item: OverviewItem
  onSelect: (section: SectionType) => void
  count?: number
  index?: number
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
      className={`group text-left flex flex-col p-3 border border-[var(--border-color)] border-l-2 ${accent.split(' ')[1]} bg-[var(--bg-primary)] transition-colors ${
        clickable ? 'hover:bg-[var(--bg-tertiary)] cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center gap-2">
        {typeof index === 'number' && (
          <span className="text-[10px] font-mono font-bold text-[var(--text-muted)] tabular-nums">{String(index + 1).padStart(2, '0')}</span>
        )}
        <Icon size={18} className={accent.split(' ')[0]} />
        <span className="text-xs font-bold font-mono uppercase tracking-widest text-[var(--text-primary)] flex-1">
          {item.title}
        </span>
        {typeof count === 'number' && (
          <span className="text-base font-bold font-mono tabular-nums text-[var(--text-primary)]">{count}</span>
        )}
        {clickable && <ArrowRight size={12} className="text-[var(--text-muted)] group-hover:text-[var(--accent-blue)] transition-colors" />}
      </div>
      <p className="mt-1.5 text-xs leading-snug text-[var(--text-secondary)]">{item.text}</p>
      {clickable && <ModuleMini accent={accent} />}
    </Wrapper>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-px flex-1 bg-[var(--border-color)]" />
      <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-[var(--text-muted)]">{children}</span>
      <span className="h-px flex-1 bg-[var(--border-color)]" />
    </div>
  )
}

export function OverviewSummary({ onSelect, counts }: OverviewSummaryProps) {
  return (
    <div className="h-full overflow-y-auto bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 flex flex-col gap-4">
      {/* Hero + board map */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <div className="xl:col-span-3 relative border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 pl-5 flex flex-col gap-2">
          <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--accent-blue)]" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-[var(--accent-blue)]">
              Command &amp; control board
            </span>
            <span className="h-1.5 w-1.5 bg-emerald-500" />
            <span className="text-[10px] font-mono text-[var(--text-muted)]">live sync</span>
          </div>
          <h2 className="text-xl font-bold uppercase tracking-widest text-[var(--text-primary)]">System overview</h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            SigTrak C2 brings five modules onto one screen. Counts first, then the records of the tab you pick. This
            page is a short visual tour of the board.
          </p>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {MODULES.map((m) => {
              const Icon = m.icon
              const accent = m.accent.split(' ')[0]
              return (
                <span
                  key={m.key}
                  className="flex items-center gap-1.5 px-2 py-1 border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  <Icon size={11} className={accent} />
                  {m.title}
                  {counts?.[m.section as SectionType] !== undefined && (
                    <span className="text-[var(--text-primary)] font-bold">{counts[m.section as SectionType]}</span>
                  )}
                </span>
              )
            })}
          </div>
        </div>
        <div className="xl:col-span-2">
          <BoardMap />
        </div>
      </div>

      {/* Quick start */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)] p-3">
        <div className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[var(--text-muted)] mb-2">
          Quick start
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
          {QUICK_START.map((step, i) => {
            const Icon = step.icon
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="flex items-center justify-center h-5 w-5 shrink-0 border border-[var(--accent-blue)]/40 bg-[var(--accent-blue)]/10 text-[10px] font-mono font-bold text-[var(--accent-blue)]">
                  {i + 1}
                </span>
                <Icon size={12} className="text-[var(--text-muted)] shrink-0" />
                <p className="text-[10px] leading-snug text-[var(--text-secondary)]">{step.text}</p>
              </div>
            )
          })}
        </div>
      </div>

      <SectionLabel>Reading the board</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {BOARD.map((item, i) => (
          <OverviewCard key={item.key} item={item} onSelect={onSelect} index={i} />
        ))}
      </div>

      <SectionLabel>The five modules</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {MODULES.map((item) => (
          <OverviewCard
            key={item.key}
            item={item}
            onSelect={onSelect}
            count={counts?.[item.section as SectionType]}
          />
        ))}
      </div>

      <SectionLabel>Tools and controls</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {TOOLS.map((item) => (
          <OverviewCard key={item.key} item={item} onSelect={onSelect} />
        ))}
      </div>

      <div className="mt-auto pt-2 border-t border-[var(--border-color)] text-[10px] font-mono text-[var(--text-muted)] flex flex-wrap gap-x-3 gap-y-1">
        <span>Ctrl+K or / search</span>
        <span>Esc clear</span>
        <span>← → tabs</span>
      </div>
    </div>
  )
}