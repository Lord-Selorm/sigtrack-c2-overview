// ─── Deep links into the main SigTrak app ───────────────────────────────────
// Set VITE_SIGTRACK_BASE_URL at build time (e.g. https://sigtrak.example.com).
// When unset, record links stay hidden instead of pointing at nothing.

const env = (import.meta.env ?? {}) as Record<string, string | undefined>
const BASE = (env.VITE_SIGTRACK_BASE_URL ?? '').replace(/\/+$/, '')

export type ModuleKey = 'operations' | 'logging' | 'reports' | 'sitrep' | 'sos'

export function moduleUrl(module: ModuleKey, recordId?: string): string | null {
  if (!BASE) return null
  const path = `${BASE}/${module}`
  return recordId ? `${path}/${encodeURIComponent(recordId)}` : path
}

/** Click handler for "view all"/row links; undefined when links are not configured. */
export function openModule(module: ModuleKey, recordId?: string): (() => void) | undefined {
  const url = moduleUrl(module, recordId)
  if (!url) return undefined
  return () => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}
