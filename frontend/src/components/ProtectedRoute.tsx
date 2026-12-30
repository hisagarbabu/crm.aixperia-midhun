import Button from '@mui/material/Button'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ChangePasswordForm from './ChangePasswordForm'
import PageLoader from './PageLoader'

/**
 * Shows its child routes to signed-in users and sends everyone else to the login page. Someone who
 * still has a temporary password chooses their own first.
 */
const ProtectedRoute = () => {
  const { user, status, error, checkSession } = useAuth()

  if (status === 'checking') return <PageLoader />
  if (!user) {
    if (!error) return <Navigate to="/login" replace />
    return (
      <main className="gate">
        <p>{error}</p>
        <Button onClick={checkSession}>Try again</Button>
      </main>
    )
  }
  if (user.mustChangePassword) {
    return (
      <main className="gate">
        <ChangePasswordForm first />
      </main>
    )
  }
  return <Outlet />
}

export default ProtectedRoute
