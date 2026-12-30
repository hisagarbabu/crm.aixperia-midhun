import type { Login } from '../features/logins/types'
import { apiRequest } from './apiClient'

export const getLogins = async (): Promise<Login[]> => {
  const { users } = await apiRequest<{ users: Login[] }>('/users')
  return users
}
