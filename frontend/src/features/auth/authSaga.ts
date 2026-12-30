import { call, put, takeLeading } from 'redux-saga/effects'
import { ApiError } from '../../services/apiClient'
import * as authService from '../../services/authService'
import {
  loginRequested,
  logoutFailed,
  logoutRequested,
  sessionCheckRequested,
  signedIn,
  signedOut,
} from './authSlice'
import type { User } from './types'

const messageFrom = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Could not reach the server. Try again.'

function* checkSession() {
  try {
    const user: User = yield call(authService.getCurrentUser)
    yield put(signedIn(user))
  } catch (error) {
    // 401 just means nobody is signed in.
    const isSignedOut = error instanceof ApiError && error.status === 401
    yield put(signedOut(isSignedOut ? null : messageFrom(error)))
  }
}

function* login(action: ReturnType<typeof loginRequested>) {
  try {
    const user: User = yield call(authService.login, action.payload)
    yield put(signedIn(user))
  } catch (error) {
    yield put(signedOut(messageFrom(error)))
  }
}

function* logout() {
  try {
    yield call(authService.logout)
    yield put(signedOut(null))
  } catch (error) {
    // Only the server can clear the cookies, so the user is still signed in.
    yield put(logoutFailed(messageFrom(error)))
  }
}

export default function* authSaga() {
  yield takeLeading(sessionCheckRequested.type, checkSession)
  yield takeLeading(loginRequested.type, login)
  yield takeLeading(logoutRequested.type, logout)
}
