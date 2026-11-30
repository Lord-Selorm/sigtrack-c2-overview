// Public surface of the overview feature — consumed by src/pages/Overview.tsx.
export { OverviewPage } from './components/OverviewPage'
export type { OverviewPageProps } from './components/OverviewPage'

// Types the host app may need when wiring the route.
export type { OrgSession, FeaturePrivilege } from '@/types'
export * from './types/overview.types'
export * from './types/section'
