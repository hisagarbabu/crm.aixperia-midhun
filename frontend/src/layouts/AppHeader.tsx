import ButtonBase from '@mui/material/ButtonBase'
import type { FeatureId, Scope } from '../features/workspace/types'
import { useAppSelector } from '../hooks/redux'
import { useAuth } from '../hooks/useAuth'
import { useWorkspace } from '../hooks/useWorkspace'
import { useNavigation } from '../hooks/useNavigation'
import { TEAMS } from '../utils/teams'

const SCOPES: { id: Scope; name: string }[] = [{ id: '', name: 'All teams' }, ...TEAMS]

interface AppHeaderProps {
  tabs: [id: FeatureId, label: string][]
  /** Subscriptions to renew. */
  dueCount: number
  changingPassword: boolean
  onTogglePassword: () => void
  onScope: (scope: Scope) => void
  onTab: (feature: FeatureId) => void
}

const AppHeader = ({ tabs, dueCount, changingPassword, onTogglePassword, onScope, onTab }: AppHeaderProps) => {
  const { user, error, logout } = useAuth()
  const { me, displayName } = useWorkspace()
  const { scope, feature } = useNavigation()
  const online = useAppSelector((state) => state.workspace.online)

  return (
    <header>
      <div className="wrap">
        <div className="top">
          <div>
            <h1>Team project tracker</h1>
            <p>Sales, training, developer and implementation, in one place.</p>
          </div>
          <div className="who">
            {error && <span role="alert">{error}</span>}
            <span>
              {online ? 'Live' : 'Reconnecting…'} · {me ? displayName : user?.email}
            </span>
            <ButtonBase onClick={onTogglePassword} aria-expanded={changingPassword}>
              Password
            </ButtonBase>
            <ButtonBase onClick={logout}>Sign out</ButtonBase>
          </div>
        </div>
        <div className="teams" role="group" aria-label="Team">
          {SCOPES.map(({ id, name }) => (
            <ButtonBase key={id} aria-pressed={scope === id} onClick={() => onScope(id)}>
              {name}
            </ButtonBase>
          ))}
        </div>
        <nav>
          {tabs.map(([id, label]) => (
            <ButtonBase key={id} aria-current={feature === id ? 'page' : undefined} onClick={() => onTab(id)}>
              {label}
              {id === 'crm' && dueCount > 0 && (
                <span className="badge" aria-label={`${dueCount} to renew`}>
                  {dueCount}
                </span>
              )}
            </ButtonBase>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default AppHeader
