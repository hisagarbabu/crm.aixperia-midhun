import { configureStore } from '@reduxjs/toolkit'
import createSagaMiddleware from 'redux-saga'
import authReducer from '../features/auth/authSlice'
import loginsReducer from '../features/logins/loginsSlice'
import toastReducer from '../features/toast/toastSlice'
import workspaceReducer from '../features/workspace/workspaceSlice'
import rootSaga from './rootSaga'

const sagaMiddleware = createSagaMiddleware()

export const store = configureStore({
  reducer: {
    auth: authReducer,
    workspace: workspaceReducer,
    logins: loginsReducer,
    toast: toastReducer,
  },
  // This project uses Redux Saga instead of Thunk.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: false,
      // Sagas use this callback to tell a form whether its save worked.
      serializableCheck: { ignoredActionPaths: ['meta.onSettled'] },
    }).concat(sagaMiddleware),
})

sagaMiddleware.run(rootSaga)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
