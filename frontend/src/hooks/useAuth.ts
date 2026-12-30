import { useCallback } from 'react'
import {
  loginRequested,
  logoutRequested,
  passwordChangeRequested,
  sessionCheckRequested,
} from '../features/auth/authSlice'
import type { Credentials, PasswordChange } from '../features/auth/types'
import { useAppDispatch, useAppSelector } from './redux'

export const useAuth = () => {
  const dispatch = useAppDispatch()
  const { user, status, error } = useAppSelector((state) => state.auth)

  const login = useCallback(
    (credentials: Credentials) => dispatch(loginRequested(credentials)),
    [dispatch],
  )
  const logout = useCallback(() => dispatch(logoutRequested()), [dispatch])

  const checkSession = useCallback(() => dispatch(sessionCheckRequested()), [dispatch])
  /** Resolves to an error message, or null when the password was changed. */
  const changePassword = useCallback(
    (change: PasswordChange) =>
      new Promise<string | null>((resolve) => {
        dispatch(passwordChangeRequested(change, resolve))
      }),
    [dispatch],
  )

  return { user, status, error, login, logout, checkSession, changePassword }
}
