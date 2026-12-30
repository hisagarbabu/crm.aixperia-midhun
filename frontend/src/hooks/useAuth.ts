import { useCallback } from 'react'
import { loginRequested, logoutRequested } from '../features/auth/authSlice'
import type { Credentials } from '../features/auth/types'
import { useAppDispatch, useAppSelector } from './redux'

export const useAuth = () => {
  const dispatch = useAppDispatch()
  const { user, status, error } = useAppSelector((state) => state.auth)

  const login = useCallback(
    (credentials: Credentials) => dispatch(loginRequested(credentials)),
    [dispatch],
  )
  const logout = useCallback(() => dispatch(logoutRequested()), [dispatch])

  return { user, status, error, login, logout }
}
