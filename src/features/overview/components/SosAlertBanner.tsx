import { AlertTriangle, Check, Heart, MapPin, VolumeX } from 'lucide-react'
import type { SosHistoryItem } from '../types/overview.types'
import { formatAge } from '../utils/analytics'

interface SosAlertBannerProps {
  alerts: SosHistoryItem[]
  onAcknowledge: (id: string) => void
  onAcknowledgeAll: () => void
  onOpenHistory: () => void
  /** Sound is off in Settings — say so, so a silent banner is never mistaken for a quiet board. */
  alarmMuted?: boolean
}

/**
 * Persistent, acknowledge-required SOS banner.
 * Replaces the 20s toast: an unacknowledged activation stays on screen
 * (and keeps re-alerting) until someone explicitly clears it.
 */
export function SosAlertBanner({
  alerts,
  onAcknowledge,
  onAcknowledgeAll,
  onOpenHistory,
  alarmMuted = false,
}: SosAlertBannerProps) {
  if (alerts.length === 0) return null
  const alert = alerts[0]
  const extra = alerts.length - 1

  return (
    <div data-sos-banner className="shrink-0 flex flex-wrap items-center gap-x-3 gap-y-1 px-4 lg:px-6 py-1 bg-rose-600/15 border-b border-rose-500/60">
      <div className="flex items-center gap-1.5 shrink-0">
        <AlertTriangle size={13} className="text-rose-400 animate-pulse" />
        <span className="text-[12px] font-mono font-bold uppercase tracking-widest text-rose-400">
          SOS active
        </span>
        {alarmMuted && (
          <span
            title="Alarm sound is off in Settings — this activation is still live and needs acknowledgement."
            className="flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-500/50 bg-amber-500/15 text-amber-300"
          >
            <VolumeX size={9} /> Alarm muted
          </span>
        )}
      </div>

      <div data-sos-info className="flex items-center gap-x-3 gap-y-1 min-w-0 text-[13px] font-mono">
        <span className="font-bold text-[var(--text-primary)] truncate max-w-[180px]">
          {alert.personnelName || alert.callSign || 'Unknown personnel'}
        </span>
        {alert.callSign && (
          <span className="text-[var(--text-secondary)] hidden sm:inline">CS {alert.callSign}</span>
        )}
        {(alert.coordinates || alert.location) && (
          <span className="flex items-center gap-1 text-[var(--text-secondary)] truncate max-w-[220px]">
            <MapPin size={10} className="text-rose-400 shrink-0" />
            {alert.coordinates || alert.location}
          </span>
        )}
        {alert.heartRate && (
          <span className="flex items-center gap-1 text-rose-400">
            <Heart size={10} /> {alert.heartRate}
          </span>
        )}
        <span className="text-[var(--text-muted)]">{formatAge(alert.createdAt || alert.dateTime)} ago</span>
      </div>

      <div data-sos-actions className="ml-auto flex items-center gap-1.5 shrink-0">
        {extra > 0 && (
          <button
            type="button"
            onClick={onAcknowledgeAll}
            className="text-[12px] font-mono text-[var(--text-secondary)] border border-[var(--border-color)] rounded px-1.5 py-0.5 hover:text-[var(--text-primary)]"
          >
            +{extra} more · ack all
          </button>
        )}
        <button
          type="button"
          onClick={onOpenHistory}
          className="text-[12px] font-mono text-rose-300 border border-rose-500/40 rounded px-1.5 py-0.5 hover:bg-rose-500/10"
        >
          Open SOS
        </button>
        <button
          type="button"
          onClick={() => onAcknowledge(alert.id)}
          className="flex items-center gap-1 text-[12px] font-mono font-bold text-white bg-rose-600 hover:bg-rose-500 rounded px-1.5 py-0.5"
        >
          <Check size={10} /> Acknowledge
        </button>
      </div>
    </div>
  )
}
