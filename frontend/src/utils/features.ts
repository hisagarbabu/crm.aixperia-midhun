import type { FeatureId } from '../features/workspace/types'

/** The tabs, in the order they are shown. The id is also the last part of the address. */
export const FEATURES: [id: FeatureId, label: string][] = [
  ['log', 'Log my tasks'],
  ['dashboard', 'Dashboard'],
  ['projects', 'Projects'],
  ['crm', 'CRM'],
  ['calendar', 'Calendar'],
  ['queries', 'Queries'],
  ['team', 'Team'],
]

export const isFeature = (id: string | undefined): id is FeatureId =>
  FEATURES.some(([feature]) => feature === id)
