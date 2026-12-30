import { useCallback } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { FeatureId, Scope } from '../features/workspace/types'
import { isFeature } from '../utils/features'
import { isTeam } from '../utils/teams'

/** What to open on a tab, e.g. { project: id }. It is kept in the address. */
export type Target = Record<string, string>

export const pathFor = (scope: Scope, feature: FeatureId, target?: Target): string => {
  const query = target ? `?${new URLSearchParams(target)}` : ''
  return `/${scope || 'all'}/${feature}${query}`
}

/** The team and tab in the address, such as /sales/dashboard, so views can be bookmarked. */
export const useNavigation = () => {
  const params = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const scope: Scope = params.scope && isTeam(params.scope) ? params.scope : ''
  const feature = isFeature(params.feature) ? params.feature : null

  const show = useCallback(
    (next: FeatureId, target?: Target) => {
      navigate(pathFor(scope, next, target))
      window.scrollTo({ top: 0 })
    },
    [navigate, scope],
  )

  return { scope, feature, target: searchParams, show }
}
