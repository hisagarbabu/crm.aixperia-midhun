import { delay, put, takeLatest } from 'redux-saga/effects'
import { toastHidden, toastShown } from './toastSlice'

const VISIBLE_MS = 2600

function* hideLater() {
  yield delay(VISIBLE_MS)
  yield put(toastHidden())
}

export default function* toastSaga() {
  yield takeLatest(toastShown.type, hideLater)
}
