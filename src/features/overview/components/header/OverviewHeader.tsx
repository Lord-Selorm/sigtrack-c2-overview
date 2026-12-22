import { useEffect, useRef, useState } from 'react'
import { Wifi, Clock, Settings, ChevronDown, RefreshCw, Sun, Moon, Volume2, VolumeX, X, HelpCircle, Compass } from 'lucide-react'
import type { DateRangeFilter, OrgSession, TimeRangeFilter } from '../../types/overview.types'
import { getMilitaryDTG } from '../../utils/formatters'
import { CLASSIFICATION_MARKING, CLASSIFICATION_SHORT } from '../../types/branding'
import logoUrl from '@/assets/sigtrack-logo.png'

export type ThemeMode = 'dark' | 'light'

interface OverviewHeaderProps {
  session: OrgSession
  lastUpdated: Date | null
  /** True when streaming live Firestore data. */
  isLive: boolean
  timeRange: TimeRangeFilter
  onTimeRangeChange: (v: TimeRangeFilter) => void
  dateRange: DateRangeFilter
  onDateRangeChange: (range: DateRangeFilter) => void
  theme: ThemeMode
  onThemeChange: (theme: ThemeMode) => void
  /** 0–100; 0 mutes the SOS alarm. Persisted by the caller. */
  alarmVolume: number
  onAlarmVolumeChange: (volume: number) => void
  onResetFilters: () => void
  onStartTour: () => void
}

const TIME_OPTIONS: { label: string; value: TimeRangeFilter }[] = [
  { label: 'All Time', value: 'all' },
  { label: 'Last 24h', value: '24h' },
  { label: 'Last 7d', value: '7d' },
  { label: 'Last 30d', value: '30d' },
  { label: 'Custom Range', value: 'custom' },
]

const THEME_OPTIONS: { value: ThemeMode; label: string; preview: string }[] = [
  { value: 'dark', label: 'Dark', preview: 'bg-[#0D1521] border-slate-600' },
  { value: 'light', label: 'Light', preview: 'bg-white border-slate-300' },
]

function relativeTime(date: Date): string {
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (seconds < 5) return 'now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function OverviewHeader({
  session,
  lastUpdated,
  isLive,
  timeRange,
  onTimeRangeChange,
  dateRange,
  onDateRangeChange,
  theme,
  onThemeChange,
  alarmVolume,
  onAlarmVolumeChange,
  onResetFilters,
  onStartTour,
}: OverviewHeaderProps) {
  const dtg = getMilitaryDTG()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const settingsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!helpOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHelpOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [helpOpen])

  // Remember the last audible level so unmuting returns to it rather than a guess.
  const lastVolume = useRef(alarmVolume > 0 ? alarmVolume : 70)
  const isMuted = alarmVolume <= 0
  const handleVolumeChange = (value: number) => {
    if (value > 0) lastVolume.current = value
    onAlarmVolumeChange(value)
  }

  useEffect(() => {
    if (!settingsOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [settingsOpen])

  return (
    <header data-overview-header className="relative z-40 h-14 shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 lg:px-6 flex items-center justify-between gap-3">
      {/* LEFT: Logo + Org Info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0 lg:hidden">
          <img
            src={logoUrl}
            alt="SigTrack"
            className="h-10 w-auto object-contain bg-transparent"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          <span className="text-[15px] font-bold tracking-widest text-[var(--text-primary)] uppercase font-sans hidden sm:block">
            SIGTRACK
          </span>
        </div>

        <div className="hidden md:block lg:hidden h-6 w-px bg-[var(--border-color)]" />

        <div className="hidden md:flex items-center gap-2">
          <span className="text-[13px] font-mono uppercase tracking-widest text-[var(--accent-blue)] font-bold">
            Overview
          </span>
          <span
            title={CLASSIFICATION_MARKING}
            className="text-[11px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-500/40 text-amber-400 bg-amber-500/10"
          >
            {CLASSIFICATION_SHORT}
          </span>
        </div>

        <div className="hidden lg:block h-6 w-px bg-[var(--border-color)]" />

        <div className="hidden lg:flex items-center gap-1.5">
          <span className="text-[13px] font-mono px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 truncate max-w-[180px]">
            {session.organizationName}
          </span>
          <span className="text-[13px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)] truncate max-w-[130px]">
            {session.teamName}
          </span>
          <span className="text-[13px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)]">
            LVL {session.levelName}
          </span>
        </div>
      </div>

      {/* RIGHT: Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="relative hidden sm:block">
          <select
            value={timeRange}
            onChange={(e) => onTimeRangeChange(e.target.value as TimeRangeFilter)}
            className="appearance-none text-[13px] font-mono bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] rounded-lg px-3 py-1.5 pr-7 focus:outline-none focus:border-[var(--accent-blue)]/50 transition-colors cursor-pointer"
          >
            {TIME_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
        </div>

        {timeRange === 'custom' && (
          <div className="hidden sm:flex items-center gap-1.5 font-mono">
            <input
              type="date"
              value={dateRange.startDate}
              max={dateRange.endDate || undefined}
              onChange={(e) => onDateRangeChange({ ...dateRange, startDate: e.target.value })}
              className="text-[13px] font-mono bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[var(--accent-blue)]/50"
              aria-label="Start date"
            />
            <span className="text-[12px] text-[var(--text-muted)] uppercase">to</span>
            <input
              type="date"
              value={dateRange.endDate}
              min={dateRange.startDate || undefined}
              onChange={(e) => onDateRangeChange({ ...dateRange, endDate: e.target.value })}
              className="text-[13px] font-mono bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[var(--accent-blue)]/50"
              aria-label="End date"
            />
          </div>
        )}

        <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-[var(--border-color)] font-mono">
          <Clock size={12} className="text-[var(--accent-blue)]/70" />
          <div>
            <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest leading-none">ZULU</div>
            <div className="text-[13px] font-bold text-[var(--accent-blue)] tracking-wider">{dtg}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-mono">
          <span className={`w-1.5 h-1.5 shrink-0 ${isLive ? 'bg-blue-400' : 'bg-amber-400'}`} />
          <span
            className="text-blue-400 font-semibold text-[13px] flex items-center gap-1"
            title={lastUpdated ? `Last sync ${lastUpdated.toLocaleTimeString()}` : 'Waiting for first sync…'}
          >
            <Wifi size={11} /> LIVE
            {lastUpdated && (
              <span className="text-[var(--text-muted)] font-normal hidden sm:inline">· {relativeTime(lastUpdated)}</span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          data-tour-theme
          className="p-2 border border-transparent transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/10 hover:border-[var(--border-color)]"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          aria-label="Help"
          data-tour-help
          title="How to use this board"
          className="p-2 border border-transparent transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/10 hover:border-[var(--border-color)]"
        >
          <HelpCircle size={16} />
        </button>

        <div className="relative" ref={settingsRef}>
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            aria-label="Settings"
            aria-expanded={settingsOpen}
            data-tour-settings
            className={`p-2 rounded-lg transition-colors border ${
              settingsOpen
                ? 'text-[var(--text-primary)] bg-[var(--bg-tertiary)] border-[var(--border-color)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/10 border-transparent hover:border-[var(--border-color)]'
            }`}
          >
            <Settings size={16} />
          </button>

          {settingsOpen && (
            <div className="absolute right-0 top-12 w-[340px] max-h-[calc(100dvh-5rem)] overflow-y-auto border border-[var(--border-color)] bg-[var(--bg-secondary)] z-[60]">
              {/* Panel header */}
              <div className="flex items-center justify-between h-9 pl-3 pr-1.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-0.5 h-4 bg-[var(--accent-blue)] shrink-0" />
                  <Settings size={13} className="text-[var(--accent-blue)] shrink-0" />
                  <span className="text-[12px] font-mono font-bold uppercase tracking-widest text-[var(--text-primary)]">Settings</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close settings"
                  className="p-1 border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-color)]"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Identity */}
              <div className="flex items-center gap-3 px-3 py-3 border-b border-[var(--border-color)]">
                <div className="w-11 h-11 shrink-0 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-center justify-center text-[15px] font-mono font-bold text-[var(--accent-blue)]">
                  {(session.teamName || 'U').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-bold text-[var(--text-primary)] truncate leading-tight">{session.teamName}</div>
                  <div className="text-[12px] font-mono text-[var(--text-muted)] truncate mt-0.5">{session.organizationName}</div>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider px-1.5 py-0.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]">
                      LVL {session.levelName}
                    </span>
                    <span className="text-[11px] font-mono uppercase tracking-wider px-1.5 py-0.5 border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
                      Live link
                    </span>
                  </div>
                </div>
              </div>

              {/* Appearance */}
              <div className="px-3 pt-3 pb-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Appearance
              </div>
              <div role="radiogroup" aria-label="Theme" className="mx-3 grid grid-cols-2 gap-1.5 mb-3">
                {THEME_OPTIONS.map(({ value, label, preview }) => {
                  const active = theme === value
                  const Icon = value === 'dark' ? Moon : Sun
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onThemeChange(value)}
                      className={`flex items-center justify-center gap-2 py-1.5 border text-[13px] font-mono whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)]/15 text-[var(--accent-blue)] font-bold'
                          : 'border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/50'
                      }`}
                    >
                      <span
                        className={`flex items-center justify-center w-5 h-5 border ${preview} shrink-0`}
                        aria-hidden="true"
                      >
                        <Icon size={11} className={value === 'dark' ? 'text-slate-300' : 'text-slate-500'} />
                      </span>
                      {label}
                    </button>
                  )
                })}
              </div>

              {/* SOS alarm volume */}
              <div className="px-3 pt-2.5 pb-1.5 border-t border-[var(--border-color)] text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                SOS alarm sound
              </div>
              <div className="px-3 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleVolumeChange(isMuted ? lastVolume.current : 0)}
                    aria-label={isMuted ? 'Unmute SOS alarm' : 'Mute SOS alarm'}
                    aria-pressed={isMuted}
                    title={isMuted ? 'Unmute SOS alarm' : 'Mute SOS alarm'}
                    className={`w-8 h-7 flex items-center justify-center border transition-colors shrink-0 ${
                      isMuted
                        ? 'border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                    }`}
                  >
                    {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={alarmVolume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    aria-label="SOS alarm volume"
                    className="flex-1 h-1 accent-rose-500 cursor-pointer"
                  />
                  <span className="text-[12px] font-mono w-9 text-right tabular-nums text-[var(--text-secondary)]">
                    {isMuted ? 'OFF' : `${alarmVolume}%`}
                  </span>
                </div>
                <p className="text-[11px] font-mono leading-snug text-[var(--text-muted)] mt-1.5">
                  Repeats every 60s until acknowledged. Set to off for demos.
                </p>
              </div>

              {/* Actions */}
              <div className="px-3 py-2.5 border-t border-[var(--border-color)] grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="flex items-center gap-2 w-full px-2.5 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[13px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/50 transition-colors"
                >
                  <RefreshCw size={13} /> Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false)
                    window.location.reload()
                  }}
                  className="flex items-center gap-2 w-full px-2.5 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[13px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/50 transition-colors"
                >
                  <RefreshCw size={13} /> Refresh Dashboard
                </button>
              </div>

              {/* Footer */}
              <div className="px-3 py-2 border-t border-[var(--border-color)] bg-[var(--bg-primary)] text-center">
                <div className="text-[11px] font-mono text-[var(--text-muted)]">SIGTRAK C2 OVERVIEW · v0.2.0</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400/80 mt-0.5">{CLASSIFICATION_MARKING}</div>
              </div>
            </div>
          )}
        </div>
      </div>
      {helpOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="How to use this board"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto border border-[var(--border-color)] bg-[var(--bg-secondary)] text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between h-9 pl-3 pr-1.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-0.5 h-4 bg-[var(--accent-blue)] shrink-0" />
                <HelpCircle size={13} className="text-[var(--accent-blue)] shrink-0" />
                <span className="text-[12px] font-mono font-bold uppercase tracking-widest text-[var(--text-primary)]">How to use this board</span>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close help"
                className="p-1 border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-color)]"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-3 flex flex-col gap-2.5 text-[13px] leading-snug text-[var(--text-secondary)]">
              <p>
                This board shows live records for your organisation: operations, incident logs, reports, SITREPs and SOS alerts.
              </p>
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">Start</div>
                <ol className="flex flex-col gap-1 list-decimal pl-4">
                  <li>Open a module from the left icon sidebar on a computer, or from the tab bar on a phone.</li>
                  <li>Read the stat cards at the top of the module.</li>
                  <li>Click a row to see all details. Click Back to list to close it.</li>
                </ol>
              </div>
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">Search and filters</div>
                <p>
                  Type in the search box to filter every tab. Press Ctrl+K or / to jump to it. Use the time range and dates in the top bar.
                </p>
              </div>
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">Add records</div>
                <p>
                  This board only reads data. Add and edit records in the main SigTrak modules: Operations, Signal Messaging, Reports, SITREP and SOS.
                </p>
              </div>
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">Tools</div>
                <p>
                  Hover or focus a sidebar icon to see its name. Present opens a slide view of the records. CSV saves the open tab as a file. An empty tab names the module where records are added. The sun or moon button switches dark and light mode.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false)
                  onStartTour()
                }}
                className="self-start flex items-center gap-1.5 px-2.5 py-1.5 border border-[var(--border-color)] bg-[var(--bg-primary)] text-[12px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-blue)]/50 transition-colors"
              >
                <Compass size={13} /> Show the tour again
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
