import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

/** The short message at the bottom of the screen. Empty when none is shown. */
const toastSlice = createSlice({
  name: 'toast',
  initialState: { text: '' },
  reducers: {
    toastShown: (state, action: PayloadAction<string>) => {
      state.text = action.payload
    },
    toastHidden: (state) => {
      state.text = ''
    },
  },
})

export const { toastShown, toastHidden } = toastSlice.actions
export default toastSlice.reducer
