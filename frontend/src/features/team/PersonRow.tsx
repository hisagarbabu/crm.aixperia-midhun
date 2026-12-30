import Button from '@mui/material/Button'
import { useState } from 'react'
import ConfirmButton from '../../components/ui/ConfirmButton'
import { useWorkspace } from '../../hooks/useWorkspace'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import type { Login } from '../logins/types'
import type { Person } from '../workspace/types'
import LoginForm from './LoginForm'
import LoginTools from './LoginTools'

interface PersonRowProps {
  person: Person
  /** Missing when they cannot sign in yet. */
  login?: Login
  onChange: () => void
}

const PersonRow = ({ person, login, onChange }: PersonRowProps) => {
  const { isAdmin, me } = useWorkspace()
  const { remove } = useWorkspaceActions()
  const [adding, setAdding] = useState(false)
  const isMe = person.id === me

  const removePerson = async () => {
    if (await remove('people', person.id, `${person.name} removed`)) onChange()
  }

  return (
    <div className="person">
      <span>
        <b>{person.name}</b>{' '}
        <span className="note">
          {[person.title, login?.email, login?.role === 'admin' && 'Admin'].filter(Boolean).join(' · ')}
        </span>
      </span>
      {isAdmin && (
        <span className="actions">
          {login && !isMe && <LoginTools login={login} onChange={onChange} />}
          {!login && (
            <Button variant="outlined" size="small" onClick={() => setAdding(!adding)}>
              Give a login
            </Button>
          )}
          {!isMe && <ConfirmButton onConfirm={removePerson}>Remove</ConfirmButton>}
        </span>
      )}
      {adding && !login && <LoginForm person={person} onDone={onChange} />}
    </div>
  )
}

export default PersonRow
