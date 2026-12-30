import Button from '@mui/material/Button'
import { useState, type FormEvent } from 'react'
import Field from '../../components/ui/Field'
import SelectInput from '../../components/ui/SelectInput'
import TextInput from '../../components/ui/TextInput'
import { useForm } from '../../hooks/useForm'
import { useWorkspaceActions } from '../../hooks/useWorkspaceActions'
import { createTemporaryPassword } from '../../utils/password'
import type { Person } from '../workspace/types'
import Handover, { type NewLogin } from './Handover'

const LoginForm = ({ person, onDone }: { person: Person; onDone: () => void }) => {
  const { send } = useWorkspaceActions()
  const [form, , bind] = useForm({ email: '', role: 'user' })
  const [made, setMade] = useState<NewLogin | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const password = createTemporaryPassword()
    if (await send('POST', '/users', { ...form, password, personId: person.id }, null)) {
      setMade({ email: form.email.trim().toLowerCase(), password })
    }
  }

  if (made) {
    return (
      <div className="full">
        <Handover {...made} />
        <Button size="small" onClick={onDone}>
          Done
        </Button>
      </div>
    )
  }
  return (
    <form className="form full" onSubmit={submit} autoComplete="off">
      <Field label="Email">
        <TextInput type="email" required {...bind('email')} />
      </Field>
      <Field label="Access">
        <SelectInput {...bind('role')}>
          <option value="user">Member</option>
          <option value="admin">Admin</option>
        </SelectInput>
      </Field>
      <div className="wide actions">
        <Button size="small" type="submit">
          Create login
        </Button>
      </div>
    </form>
  )
}

export default LoginForm
