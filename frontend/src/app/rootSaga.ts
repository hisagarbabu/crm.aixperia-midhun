import { all, fork } from 'redux-saga/effects'
import authSaga from '../features/auth/authSaga'
import loginsSaga from '../features/logins/loginsSaga'
import toastSaga from '../features/toast/toastSaga'
import workspaceSaga from '../features/workspace/workspaceSaga'

export default function* rootSaga() {
  yield all([fork(authSaga), fork(workspaceSaga), fork(loginsSaga), fork(toastSaga)])
}
