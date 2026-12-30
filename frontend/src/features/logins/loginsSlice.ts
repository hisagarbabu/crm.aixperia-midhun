import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { signedOut } from '../auth/authSlice'
import type { Login } from './types'

const initialState: { list: Login[] } = { list: [] }

const loginsSlice = createSlice({
  name: 'logins',
  initialState,
  reducers: {
    loginsRequested: () => {},
    loginsReceived: (state, action: PayloadAction<Login[]>) => {
      state.list = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialState)
  },
})

export const { loginsRequested, loginsReceived } = loginsSlice.actions
export default loginsSlice.reducer
