import { selectWorkspace, type Workspace } from '../features/workspace/selectors'
import { useAppSelector } from './redux'
import { useNavigation } from './useNavigation'

/** The records and helpers for the chosen team. Only use it inside MainLayout, once data has loaded. */
export const useWorkspace = (): Workspace => {
  const { scope } = useNavigation()
  const workspace = useAppSelector((state) => selectWorkspace(state, scope))
  if (!workspace) throw new Error('useWorkspace was used before the workspace loaded')
  return workspace
}
