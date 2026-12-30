export interface User {
  id: string
  name: string
  email: string
  role: 'superadmin' | 'admin' | 'user'
  /** True while they still use the password an admin gave them. */
  mustChangePassword: boolean
}

export interface Credentials {
  email: string
  password: string
}

export interface PasswordChange {
  currentPassword: string
  newPassword: string
}

export interface AuthState {
  user: User | null
  /** 'checking' until the first session check has finished. */
  status: 'checking' | 'signedOut' | 'signingIn' | 'signedIn'
  error: string | null
}
