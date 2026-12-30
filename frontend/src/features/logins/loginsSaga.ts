import { call, put, takeLatest } from 'redux-saga/effects'
import { messageFrom } from '../../services/apiClient'
import { getLogins } from '../../services/loginService'
import { toastShown } from '../toast/toastSlice'
import { loginsReceived, loginsRequested } from './loginsSlice'
import type { Login } from './types'

function* loadLogins() {
  try {
    const logins: Login[] = yield call(getLogins)
    yield put(loginsReceived(logins))
  } catch (error) {
    yield put(toastShown(messageFrom(error)))
  }
}

export default function* loginsSaga() {
  yield takeLatest(loginsRequested.type, loadLogins)
}
