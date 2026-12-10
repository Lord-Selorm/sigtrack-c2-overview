export type SectionType = 'overview' | 'operations' | 'logging' | 'reports' | 'sitrep' | 'sos'

export interface SectionMeta {
  id: SectionType
  /** Full label used in the navigator and deck */
  label: string
  /** Short label used in compact chips */
  short: string
  /** FeaturePrivilege key that gates the section (undefined = always visible) */
  feature?: string
}

export const SECTIONS: SectionMeta[] = [
  // Always visible: explains the board. Not gated by a feature privilege.
  { id: 'overview', label: 'OVERVIEW', short: 'OVERVIEW' },
  { id: 'operations', label: 'OPERATIONS', short: 'OPS', feature: 'enableOperations' },
  { id: 'logging', label: 'INCIDENT LOGS', short: 'LOGS', feature: 'enableEventLogging' },
  { id: 'reports', label: 'REPORTS', short: 'RPTS', feature: 'enableReporting' },
  { id: 'sitrep', label: 'SITREP', short: 'SITREP', feature: 'enableSitrep' },
  { id: 'sos', label: 'SOS HISTORY', short: 'SOS', feature: 'enableSOSEmergency' },
]

export const DEFAULT_SECTION: SectionType = 'operations'

export function parseSection(value: string | null | undefined): SectionType | null {
  if (!value) return null
  return SECTIONS.some((s) => s.id === value) ? (value as SectionType) : null
}