import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import PageLoader from './PageLoader'

/** Shows its child routes to signed-in users and sends everyone else to the login page. */
const ProtectedRoute = () => {
  const { status } = useAuth()

  if (status === 'checking') return <PageLoader />
  return status === 'signedIn' ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
