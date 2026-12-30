import type { User } from '../auth/types'

/** Someone's sign-in details, as an admin sees them. */
export type Login = Pick<User, 'id' | 'email' | 'role'> & { personId: string }
