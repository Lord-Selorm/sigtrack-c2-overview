import { useEffect, useRef, useState } from 'react'
import { Wifi, WifiOff, Clock, Settings, ChevronDown, RefreshCw, Sun, Moon, Database, Sparkles, Volume2, VolumeX } from 'lucide-react'
import type { DateRangeFilter, OrgSession, TimeRangeFilter } from '../../types/overview.types'
import { getMilitaryDTG } from '../../utils/formatters'
import { CLASSIFICATION_MARKING, CLASSIFICATION_SHORT } from '../../types/branding'
import logoUrl from '@/assets/sigtrack-logo.png'

export type ThemeMode = 'dark' | 'light'

interface OverviewHeaderProps {
  session: OrgSession
  lastUpdated: Date | null
  /** True when streaming live Firestore data (false in mock mode). */
  isLive: boolean
  useMock: boolean
  onUseMockChange: (mock: boolean) => void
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
  useMock,
  onUseMockChange,
  timeRange,
  onTimeRangeChange,
  dateRange,
  onDateRangeChange,
  theme,
  onThemeChange,
  alarmVolume,
  onAlarmVolumeChange,
  onResetFilters,
}: OverviewHeaderProps) {
  const dtg = getMilitaryDTG()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settingsRef = useRef<HTMLDivElement>(null)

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
    <header className="relative z-40 h-14 shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 lg:px-6 flex items-center justify-between gap-3">
      {/* LEFT: Logo + Org Info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src={logoUrl}
            alt="SigTrack"
            className="h-10 w-auto object-contain bg-transparent brightness-110 contrast-125 drop-shadow-lg"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          <span className="text-[15px] font-bold tracking-widest text-[var(--text-primary)] uppercase font-sans hidden sm:block">
            SIGTRACK
          </span>
        </div>

        <div className="hidden md:block h-6 w-px bg-[var(--border-color)]" />

        <div className="hidden md:flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--accent-blue)] font-bold">
            Overview
          </span>
          <span
            title={CLASSIFICATION_MARKING}
            className="text-[9px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-500/40 text-amber-400 bg-amber-500/10"
          >
            {CLASSIFICATION_SHORT}
          </span>
        </div>

        <div className="hidden lg:block h-6 w-px bg-[var(--border-color)]" />

        <div className="hidden lg:flex items-center gap-1.5">
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 truncate max-w-[180px]">
            {session.organizationName}
          </span>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)] truncate max-w-[130px]">
            {session.teamName}
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)]">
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
            className="appearance-none text-[11px] font-mono bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] rounded-lg px-3 py-1.5 pr-7 focus:outline-none focus:border-[var(--accent-blue)]/50 transition-colors cursor-pointer"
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
              className="text-[11px] font-mono bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[var(--accent-blue)]/50"
              aria-label="Start date"
            />
            <span className="text-[10px] text-[var(--text-muted)] uppercase">to</span>
            <input
              type="date"
              value={dateRange.endDate}
              min={dateRange.startDate || undefined}
              onChange={(e) => onDateRangeChange({ ...dateRange, endDate: e.target.value })}
              className="text-[11px] font-mono bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[var(--accent-blue)]/50"
              aria-label="End date"
            />
          </div>
        )}

        <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-[var(--border-color)] font-mono">
          <Clock size={12} className="text-[var(--accent-blue)]/70" />
          <div>
            <div className="text-[9px] text-[var(--text-muted)] uppercase tracking-widest leading-none">ZULU</div>
            <div className="text-[11px] font-bold text-[var(--accent-blue)] tracking-wider">{dtg}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-mono">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLive ? 'bg-blue-400 animate-pulse' : 'bg-amber-400'}`} />
          {isLive ? (
            <span
              className="text-blue-400 font-semibold text-[11px] flex items-center gap-1"
              title={lastUpdated ? `Last sync ${lastUpdated.toLocaleTimeString()}` : 'Waiting for first sync…'}
            >
              <Wifi size={11} /> LIVE
              {lastUpdated && (
                <span className="text-[var(--text-muted)] font-normal hidden sm:inline">· {relativeTime(lastUpdated)}</span>
              )}
            </span>
          ) : (
            <span className="text-amber-400 font-semibold text-[11px] flex items-center gap-1">
              <WifiOff size={11} /> MOCK
            </span>
          )}
        </div>

        <div className="relative" ref={settingsRef}>
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            aria-label="Settings"
            aria-expanded={settingsOpen}
            className={`p-2 rounded-lg transition-colors border ${
              settingsOpen
                ? 'text-[var(--text-primary)] bg-[var(--bg-tertiary)] border-[var(--border-color)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/10 border-transparent hover:border-[var(--border-color)]'
            }`}
          >
            <Settings size={16} />
          </button>

          {settingsOpen && (
            <div className="absolute right-0 top-11 w-72 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-2xl shadow-black/50 p-1.5 z-[60] max-h-[80vh] overflow-y-auto">
              {/* Identity */}
              <div className="flex items-center gap-3 px-2.5 py-2.5">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white border-2 border-blue-500/40 shrink-0">
                  {(session.teamName || 'U').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[var(--text-primary)] truncate">{session.teamName}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">{session.organizationName}</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30">
                      LVL {session.levelName}
                    </span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                        isLive
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {isLive ? 'LINK LIVE' : 'MOCK FEED'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="h-px bg-[var(--border-color)] mx-1 my-1" />

              <div className="px-2.5 py-1.5 space-y-1.5">
                {[
                  ['ORGANIZATION', session.organizationName],
                  ['TEAM', session.teamName],
                  ['COMMAND LEVEL', `LVL ${session.levelName}`],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-3">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[var(--text-muted)]">{label}</span>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] truncate max-w-[170px]">{value}</span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-[var(--border-color)] mx-1 my-1" />

              {/* Appearance */}
              <div className="px-2.5 pt-1.5 pb-1 text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                Appearance
              </div>
              <div role="radiogroup" aria-label="Theme" className="flex gap-1 p-1 mx-1 mb-1.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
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
                      className={`flex-1 flex items-center justify-center gap-2 px-1 py-1.5 rounded-md border text-[11px] font-mono whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[var(--accent-blue)]/60 bg-[var(--accent-blue)]/15 text-[var(--accent-blue)] font-bold'
                          : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        className={`flex items-center justify-center w-5 h-5 rounded border ${preview} shrink-0`}
                        aria-hidden="true"
                      >
                        <Icon size={10} className={value === 'dark' ? 'text-slate-300' : 'text-slate-500'} />
                      </span>
                      {label}
                    </button>
                  )
                })}
              </div>

              {/* SOS alarm volume */}
              <div className="px-2.5 pt-1 pb-1 text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                Alarm sound
              </div>
              <div className="mx-1 mb-1.5 px-2 py-1.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleVolumeChange(isMuted ? lastVolume.current : 0)}
                    aria-label={isMuted ? 'Unmute SOS alarm' : 'Mute SOS alarm'}
                    aria-pressed={isMuted}
                    title={isMuted ? 'Unmute SOS alarm' : 'Mute SOS alarm'}
                    className={`p-1 rounded border transition-colors shrink-0 ${
                      isMuted
                        ? 'text-[var(--text-muted)] bg-[var(--bg-tertiary)] border-[var(--border-color)]'
                        : 'text-rose-400 bg-rose-500/10 border-rose-500/30 hover:bg-rose-500/20'
                    }`}
                  >
                    {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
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
                  <span className="text-[10px] font-mono w-7 text-right text-[var(--text-secondary)]">
                    {isMuted ? 'off' : `${alarmVolume}%`}
                  </span>
                </div>
                <div className="text-[9px] font-mono leading-snug text-[var(--text-muted)] mt-1">
                  Repeats every 60s until acknowledged. Set to off for demos.
                </div>
              </div>

              {/* Data source */}
              <div className="px-2.5 pt-1 pb-1 text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                Data source
              </div>
              <div role="radiogroup" aria-label="Data source" className="flex gap-1 p-1 mx-1 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                <button
                  type="button"
                  role="radio"
                  aria-checked={!useMock}
                  onClick={() => onUseMockChange(false)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md border text-[11px] font-mono transition-colors ${
                    !useMock
                      ? 'border-[var(--accent-blue)]/50 bg-[var(--accent-blue)]/15 text-[var(--accent-blue)] font-bold'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                  }`}
                >
                  <Database size={12} /> Live
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={useMock}
                  onClick={() => onUseMockChange(true)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md border text-[11px] font-mono transition-colors ${
                    useMock
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-400 font-bold'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                  }`}
                >
                  <Sparkles size={12} /> Mock
                </button>
              </div>
              <div className="px-2.5 pt-1.5 text-[9px] font-mono leading-snug text-[var(--text-muted)]">
                Mock shows synthetic training records and is marked across the dashboard.
              </div>

              <div className="h-px bg-[var(--border-color)] mx-1 my-1.5" />

              <button
                type="button"
                onClick={onResetFilters}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-[11px] font-mono rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
              >
                <RefreshCw size={12} />
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false)
                  window.location.reload()
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-[11px] font-mono rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
              >
                <RefreshCw size={12} />
                Refresh Dashboard
              </button>

              <div className="px-2.5 py-1.5 mt-1 border-t border-[var(--border-color)] text-center">
                <div className="text-[9px] font-mono text-[var(--text-muted)]">SIGTRAK C2 OVERVIEW · v0.2.0</div>
                <div className="text-[8px] font-mono uppercase tracking-widest text-amber-400/80">{CLASSIFICATION_MARKING}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
