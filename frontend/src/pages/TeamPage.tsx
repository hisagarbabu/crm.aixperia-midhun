import Paper from '@mui/material/Paper'
import { useCallback, useEffect } from 'react'
import { Empty, TeamTag } from '../components/ui/labels'
import { loginsRequested } from '../features/logins/loginsSlice'
import AddPersonForm from '../features/team/AddPersonForm'
import FeatureSwitches from '../features/team/FeatureSwitches'
import LoginTools from '../features/team/LoginTools'
import PersonRow from '../features/team/PersonRow'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { useAuth } from '../hooks/useAuth'
import { useWorkspace } from '../hooks/useWorkspace'
import { TEAMS } from '../utils/teams'

const TeamPage = () => {
  const { isAdmin, activePeople, inScope } = useWorkspace()
  const { user } = useAuth()
  const dispatch = useAppDispatch()
  const logins = useAppSelector((state) => state.logins.list)
  const loadLogins = useCallback(() => {
    if (isAdmin) dispatch(loginsRequested())
  }, [dispatch, isAdmin])
  useEffect(loadLogins, [loadLogins])

  const others = logins.filter((login) => !login.personId)

  return (
    <>
      {isAdmin && <FeatureSwitches />}
      <div className="grid g2 top-align">
        {isAdmin && <AddPersonForm />}
        <Paper>
          <h2>Team list</h2>
          {!activePeople.length && <Empty>No team members yet.</Empty>}
          {activePeople.length > 0 &&
            TEAMS.filter((team) => inScope(team.id)).map((team) => {
              const group = activePeople.filter((p) => p.team === team.id)
              return (
                <div key={team.id} className="gap-s">
                  <h3>
                    <TeamTag team={team.id} /> <span className="note">{group.length}</span>
                  </h3>
                  {!group.length && <p className="note">Nobody yet.</p>}
                  {group.map((p) => (
                    <PersonRow
                      key={p.id}
                      person={p}
                      login={logins.find((login) => login.personId === p.id)}
                      onChange={loadLogins}
                    />
                  ))}
                </div>
              )
            })}
          {others.length > 0 && (
            <>
              <h3>Admin logins not on the team list</h3>
              {others.map((login) => (
                <div key={login.id} className="person">
                  <span>
                    {login.email}
                    {login.id === user?.id && ' (you)'}
                  </span>
                  {login.id !== user?.id && login.role !== 'superadmin' && (
                    <LoginTools login={login} onChange={loadLogins} />
                  )}
                </div>
              ))}
            </>
          )}
          {!isAdmin && <p className="note">Only an admin can change the team list.</p>}
        </Paper>
      </div>
    </>
  )
}

export default TeamPage
