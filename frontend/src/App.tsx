import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import MainLayout from './layouts/MainLayout'
import FeaturePage from './pages/FeaturePage'
import LoginPage from './pages/LoginPage'

function App() {
  const { checkSession } = useAuth()

  useEffect(() => {
    checkSession()
  }, [checkSession])

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/:scope/:feature" element={<MainLayout />}>
          <Route index element={<FeaturePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/all/log" replace />} />
      </Route>
    </Routes>
  )
}

export default App
