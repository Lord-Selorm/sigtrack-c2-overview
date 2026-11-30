// ─── Application types ─────────────────────────────────────────────────────
// Session contract shared by the route shell and the overview feature.
// Domain record types live in features/overview/types/overview.types.ts.

export interface OrgSession {
  organizationDocId: string
  organizationName: string
  teamId: string
  teamName: string
  levelId: number
  levelName: string
}

export interface FeaturePrivilege {
  enableReporting: boolean
  enableEventLogging: boolean
  enableSitrep: boolean
  enableOperations: boolean
  enableSOSEmergency: boolean
  [key: string]: boolean
}
