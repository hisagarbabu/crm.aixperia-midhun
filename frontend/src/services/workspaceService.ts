import type { Change, SaveRequest, Snapshot } from '../features/workspace/types'
import { API_URL, apiRequest } from './apiClient'

export type StreamMessage =
  | { type: 'snapshot'; snapshot: Snapshot }
  | { type: 'changes'; changes: Change[] }
  | { type: 'closed' }

/** Opens the live stream. Returns a function that closes it. */
export const openStream = (onMessage: (message: StreamMessage) => void): (() => void) => {
  const source = new EventSource(`${API_URL}/workspace/stream`, { withCredentials: true })
  source.addEventListener('snapshot', (event) =>
    onMessage({ type: 'snapshot', snapshot: JSON.parse(event.data) as Snapshot }),
  )
  source.addEventListener('changes', (event) =>
    onMessage({ type: 'changes', changes: JSON.parse(event.data) as Change[] }),
  )
  source.addEventListener('error', () => {
    // EventSource cannot renew an expired access token, so the saga reconnects instead.
    source.close()
    onMessage({ type: 'closed' })
  })
  // The browser may keep a page it left for the Back button. An open stream there would use up one
  // of the few connections allowed per server, so close it, and reconnect if the page comes back.
  const pause = () => source.close()
  const resume = (event: PageTransitionEvent) => {
    if (event.persisted) onMessage({ type: 'closed' })
  }
  window.addEventListener('pagehide', pause)
  window.addEventListener('pageshow', resume)
  return () => {
    source.close()
    window.removeEventListener('pagehide', pause)
    window.removeEventListener('pageshow', resume)
  }
}

export const save = ({ method, path, body }: SaveRequest): Promise<unknown> =>
  apiRequest<unknown>(path, { method, body })
