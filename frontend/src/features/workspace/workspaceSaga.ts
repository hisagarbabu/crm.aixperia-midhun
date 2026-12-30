import { eventChannel, type EventChannel } from 'redux-saga'
import { call, delay, put, race, take, takeEvery } from 'redux-saga/effects'
import { ApiError, messageFrom } from '../../services/apiClient'
import { getCurrentUser } from '../../services/authService'
import { openStream, save, type StreamMessage } from '../../services/workspaceService'
import { signedIn, signedOut } from '../auth/authSlice'
import type { User } from '../auth/types'
import { toastShown } from '../toast/toastSlice'
import type { Change } from './types'
import {
  changesReceived,
  connectionLost,
  saveRequested,
  snapshotReceived,
  workspaceClosed,
  workspaceOpened,
} from './workspaceSlice'

const RETRY_MS = 3000

const isSignedOut = (error: unknown): boolean => error instanceof ApiError && error.status === 401

const createStreamChannel = (): EventChannel<StreamMessage> => eventChannel(openStream)

/** Passes messages to the store until the stream closes. Returns whether it ever connected. */
function* readStream() {
  const channel: EventChannel<StreamMessage> = yield call(createStreamChannel)
  let connected = false
  try {
    while (true) {
      const message: StreamMessage = yield take(channel)
      if (message.type === 'closed') return connected
      if (message.type === 'snapshot') {
        connected = true
        yield put(snapshotReceived(message.snapshot))
      } else {
        yield put(changesReceived(message.changes))
      }
    }
  } finally {
    channel.close()
  }
}

/** The server ends the stream now and then, so reconnecting is normal and often unnoticed. */
function* keepStreamOpen() {
  while (true) {
    const connected: boolean = yield call(readStream)
    try {
      // Renews the access token if needed, and notices a sign-out or a password reset.
      const user: User = yield call(getCurrentUser)
      yield put(signedIn(user))
      if (connected) continue
    } catch (error) {
      if (isSignedOut(error)) {
        yield put(signedOut(null))
        return
      }
    }
    yield put(connectionLost())
    yield delay(RETRY_MS)
  }
}

function* watchStream() {
  while (true) {
    yield take(workspaceOpened.type)
    yield race([call(keepStreamOpen), take(workspaceClosed.type), take(signedOut.type)])
  }
}

const changesIn = (response: unknown): Change[] =>
  response && typeof response === 'object' && 'changes' in response
    ? (response.changes as Change[])
    : []

function* saveRecord({ payload, meta }: ReturnType<typeof saveRequested>) {
  try {
    const response: unknown = yield call(save, payload)
    yield put(changesReceived(changesIn(response)))
    if (payload.done) yield put(toastShown(payload.done))
    // Some requests answer with no data, which still counts as saved.
    yield call(meta.onSettled, response ?? {})
  } catch (error) {
    if (isSignedOut(error)) yield put(signedOut(null))
    else yield put(toastShown(`Not saved. ${messageFrom(error)}`))
    yield call(meta.onSettled, null)
  }
}

export default function* workspaceSaga() {
  yield takeEvery(saveRequested, saveRecord)
  yield call(watchStream)
}
