import type { Credentials, User } from '../features/auth/types'
import { apiRequest } from './apiClient'

export const login = async (credentials: Credentials): Promise<User> => {
  const { user } = await apiRequest<{ user: User }>('/auth/login', {
    method: 'POST',
    body: credentials,
    retryOnUnauthorized: false,
  })
  return user
}

export const logout = (): Promise<null> =>
  apiRequest<null>('/auth/logout', { method: 'POST', retryOnUnauthorized: false })

export const getCurrentUser = async (): Promise<User> => {
  const { user } = await apiRequest<{ user: User }>('/auth/me')
  return user
}
