import type { OrgSession, FeaturePrivilege } from '@/types'

// ─── Keys used by the SigTrak app ────────────────────────────────────────────
export const STORAGE_KEYS = {
  organizationDocId: 'organizationDocId',
  organizationConfig: 'organizationConfig',
  userAuth: 'userAuth',
  userCredentials: 'userCredentials',
  userType: 'userType',
} as const

/** Read the authenticated session from localStorage / sessionStorage */
export function readOrgSession(): OrgSession | null {
  try {
    const orgDocId = localStorage.getItem(STORAGE_KEYS.organizationDocId)
    const configRaw = localStorage.getItem(STORAGE_KEYS.organizationConfig)
    const userCredRaw = sessionStorage.getItem(STORAGE_KEYS.userCredentials)

    if (!orgDocId || !configRaw) return null

    const config = JSON.parse(configRaw)
    const userCred = userCredRaw ? JSON.parse(userCredRaw) : null

    // Determine current level from stored credentials (handles adminLevel "0" or levelId 0)
    const levelId: number = Number(userCred?.adminLevel ?? userCred?.levelId ?? 0)
    const level = config.Levels?.find((l: { id: number }) => l.id === levelId)

    return {
      organizationDocId: orgDocId,
      organizationName: userCred?.organization ?? config.name ?? 'EX STORM SHIELD',
      teamId: userCred?.team ?? userCred?.id ?? userCred?.teamId ?? 'feHBrHLQq4RMvFno4SN5',
      teamName: userCred?.teamName ?? userCred?.name ?? 'ARMY HQ',
      levelId,
      levelName: level?.name ?? 'HQ',
    }
  } catch {
    return null
  }
}

/** Extract FeaturePrivilege for the given level from stored organizationConfig */
export function readFeaturePrivilege(levelId: number): FeaturePrivilege {
  const defaults: FeaturePrivilege = {
    enableReporting: true,
    enableEventLogging: true,
    enableSitrep: true,
    enableOperations: true,
    enableSOSEmergency: true,
    enableInsAndOut: true,
    enableDroneLogs: true,
    enableChannels: true,
    enableLiveMap: true,
    enableGISDashboard: true,
    enableIOBrief: true,
  }

  try {
    const configRaw = localStorage.getItem(STORAGE_KEYS.organizationConfig)
    if (!configRaw) return defaults
    const config = JSON.parse(configRaw)
    const level = config.Levels?.find((l: { id: number }) => l.id === levelId)
    return { ...defaults, ...(level?.FeaturePrivilege ?? {}) }
  } catch {
    return defaults
  }
}
