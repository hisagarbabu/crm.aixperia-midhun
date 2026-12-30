import { call, put, takeLeading } from 'redux-saga/effects'
import { ApiError, messageFrom } from '../../services/apiClient'
import * as authService from '../../services/authService'
import {
  loginRequested,
  logoutFailed,
  logoutRequested,
  passwordChangeRequested,
  sessionCheckRequested,
  signedIn,
  signedOut,
} from './authSlice'
import type { User } from './types'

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

function* changePassword({ payload, meta }: ReturnType<typeof passwordChangeRequested>) {
  try {
    const user: User = yield call(authService.changePassword, payload)
    yield put(signedIn(user))
    yield call(meta.onSettled, null)
  } catch (error) {
    yield call(meta.onSettled, messageFrom(error))
  }
}

export default function* authSaga() {
  yield takeLeading(sessionCheckRequested.type, checkSession)
  yield takeLeading(loginRequested.type, login)
  yield takeLeading(logoutRequested.type, logout)
  yield takeLeading(passwordChangeRequested, changePassword)
}
