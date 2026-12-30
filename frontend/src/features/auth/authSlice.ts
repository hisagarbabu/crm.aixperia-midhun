import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthState, Credentials, PasswordChange, User } from './types'

const initialState: AuthState = { user: null, status: 'checking', error: null }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionCheckRequested: (state) => {
      state.status = 'checking'
    },
    loginRequested: (state, _action: PayloadAction<Credentials>) => {
      state.status = 'signingIn'
      state.error = null
    },
    logoutRequested: (state) => {
      state.error = null
    },
    signedIn: (state, action: PayloadAction<User>) => {
      state.user = action.payload
      state.status = 'signedIn'
      state.error = null
    },
    signedOut: (state, action: PayloadAction<string | null>) => {
      state.user = null
      state.status = 'signedOut'
      state.error = action.payload
    },
    logoutFailed: (state, action: PayloadAction<string>) => {
      state.error = action.payload
    },
  },
})

/** onSettled gets an error message, or null when the password was changed. */
export const passwordChangeRequested = createAction(
  'auth/passwordChangeRequested',
  (change: PasswordChange, onSettled: (error: string | null) => void) => ({
    payload: change,
    meta: { onSettled },
  }),
)

export const {
  sessionCheckRequested,
  loginRequested,
  logoutRequested,
  signedIn,
  signedOut,
  logoutFailed,
} = authSlice.actions

export default authSlice.reducer
