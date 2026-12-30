import { useState } from 'react'
import ConfirmButton from '../../components/ui/ConfirmButton'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { createTemporaryPassword } from '../../utils/password'
import type { Login } from '../logins/types'
import Handover, { type NewLogin } from './Handover'

const LoginTools = ({ login, onChange }: { login: Login; onChange: () => void }) => {
  const { send } = useWorkspaceActions()
  const [made, setMade] = useState<NewLogin | null>(null)
  const path = `/users/${login.id}`
  const isAdmin = login.role === 'admin'

  const resetPassword = async () => {
    const password = createTemporaryPassword()
    if (await send('PATCH', path, { password }, null)) setMade({ email: login.email, password })
  }
  const switchRole = async () => {
    if (await send('PATCH', path, { role: isAdmin ? 'user' : 'admin' })) onChange()
  }
  const removeLogin = async () => {
    if (await send('DELETE', path, undefined, 'Login removed')) onChange()
  }

  return (
    <>
      <ConfirmButton onConfirm={resetPassword}>Reset password</ConfirmButton>
      {login.personId && (
        <ConfirmButton onConfirm={switchRole}>Make {isAdmin ? 'member' : 'admin'}</ConfirmButton>
      )}
      <ConfirmButton onConfirm={removeLogin}>Remove login</ConfirmButton>
      {made && <Handover {...made} />}
    </>
  )
}

export default LoginTools
