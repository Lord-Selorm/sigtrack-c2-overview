// Plays a short two-tone alarm for SOS activations via the Web Audio API.
// No audio asset required; silently no-ops when audio is blocked, unavailable,
// or the operator has muted the alarm in Settings.

const VOLUME_KEY = 'sigtrack-sos-alarm-volume'

/** Full volume. The alarm is on until someone turns it down. */
export const DEFAULT_ALARM_VOLUME = 100

let audioCtx: AudioContext | null = null

/** Stored 0–100 volume; 0 means muted. Missing or invalid values stay audible. */
export function getSosAlarmVolume(): number {
  try {
    const raw = localStorage.getItem(VOLUME_KEY)
    if (raw === null) return DEFAULT_ALARM_VOLUME
    const value = Number(raw)
    if (!Number.isFinite(value)) return DEFAULT_ALARM_VOLUME
    return Math.min(100, Math.max(0, Math.round(value)))
  } catch {
    return DEFAULT_ALARM_VOLUME
  }
}

export function setSosAlarmVolume(volume: number): void {
  const clamped = Math.min(100, Math.max(0, Math.round(volume)))
  try {
    localStorage.setItem(VOLUME_KEY, String(clamped))
  } catch {
    // Storage unavailable (private mode) — the alarm stays at its default.
  }
}

export function playSosAlertSound(): void {
  // Read on every play so a change in Settings applies to the next re-alert.
  const volume = getSosAlarmVolume()
  if (volume <= 0) return

  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    audioCtx ??= new Ctor()
    if (audioCtx.state === 'suspended') void audioCtx.resume()

    const peak = 0.07 * (volume / 100)
    const t0 = audioCtx.currentTime + 0.05
    for (let i = 0; i < 3; i++) {
      const start = t0 + i * 0.45
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(880, start)
      osc.frequency.setValueAtTime(660, start + 0.18)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(start)
      osc.stop(start + 0.42)
    }
  } catch {
    // Autoplay policy or audio unavailable — ignore
  }
}
