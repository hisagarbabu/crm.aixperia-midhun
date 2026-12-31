import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import type { FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import PageLoader from '../components/PageLoader'
import Field from '../components/ui/Field'
import PasswordInput from '../components/ui/PasswordInput'
import TextInput from '../components/ui/TextInput'
import { useAuth } from '../hooks/useAuth'
import { useForm } from '../hooks/useForm'

const LoginPage = () => {
  const { status, error, login } = useAuth()
  const [form, , bind] = useForm({ email: '', password: '' })

  if (status === 'checking') return <PageLoader />
  if (status === 'signedIn') return <Navigate to="/" replace />

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    login(form)
  }

  return (
    <main className="gate">
      <h1 className="gate-title">aixperia.</h1>
      <Paper component="form" className="form one" onSubmit={handleSubmit}>
        <Field label="Email">
          <TextInput type="email" autoComplete="username" required {...bind('email')} />
        </Field>
        <Field label="Password">
          <PasswordInput autoComplete="current-password" required {...bind('password')} />
        </Field>
        {error && (
          <p className="late" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" disabled={status === 'signingIn'}>
          Sign in
        </Button>
        <p className="note">Forgot your password? Ask your tracker admin to set a new one.</p>
      </Paper>
    </main>
  )
}

export default LoginPage
