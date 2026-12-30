import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useForm } from '../hooks/useForm'
import Field from './ui/Field'
import TextInput from './ui/TextInput'

const MIN_LENGTH = 12
const BLANK = { current: '', next: '', again: '' }

interface ChangePasswordFormProps {
  /** For someone who signed in with the password an admin gave them. */
  first?: boolean
  onDone?: () => void
}

const ChangePasswordForm = ({ first, onDone }: ChangePasswordFormProps) => {
  const { changePassword } = useAuth()
  const [form, setForm, bind] = useForm(BLANK)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (form.next !== form.again) {
      setError('The two new passwords are not the same')
      return
    }
    setBusy(true)
    const problem = await changePassword({ currentPassword: form.current, newPassword: form.next })
    setBusy(false)
    setError(problem ?? '')
    if (problem) return
    setForm(BLANK)
    onDone?.()
  }

  return (
    <Paper component="form" className="form one" onSubmit={submit}>
      <h2>{first ? 'Choose your own password' : 'Change your password'}</h2>
      <Field label={first ? 'Password you were given' : 'Current password'}>
        <TextInput type="password" autoComplete="current-password" required {...bind('current')} />
      </Field>
      <Field label={`New password, at least ${MIN_LENGTH} characters`}>
        <TextInput type="password" autoComplete="new-password" minLength={MIN_LENGTH} required {...bind('next')} />
      </Field>
      <Field label="New password again">
        <TextInput type="password" autoComplete="new-password" required {...bind('again')} />
      </Field>
      {error && (
        <p className="late" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        Save password
      </Button>
    </Paper>
  )
}

export default ChangePasswordForm
