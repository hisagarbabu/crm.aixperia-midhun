import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { signedOut } from '../auth/authSlice'
import type { Change, Collection, RecordsById, SaveRequest, Snapshot, Viewer, WorkspaceRecords } from './types'

interface WorkspaceState {
  /** Null until the first snapshot has arrived. */
  viewer: Viewer | null
  records: RecordsById
  /** False while the live stream is reconnecting. */
  online: boolean
}

const initialState: WorkspaceState = {
  viewer: null,
  records: { people: {}, projects: {}, tasks: {}, tickets: {}, events: {}, customers: {}, settings: {} },
  online: false,
}

const byId = <C extends Collection>(items: WorkspaceRecords[C][]): Record<string, WorkspaceRecords[C]> =>
  Object.fromEntries(items.map((item) => [item.id, item]))

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    snapshotReceived: (state, { payload }: PayloadAction<Snapshot>) => {
      const { people, projects, tasks, tickets, events, customers, settings } = payload.records
      state.viewer = payload.viewer
      state.online = true
      state.records = {
        people: byId<'people'>(people),
        projects: byId<'projects'>(projects),
        tasks: byId<'tasks'>(tasks),
        tickets: byId<'tickets'>(tickets),
        events: byId<'events'>(events),
        customers: byId<'customers'>(customers),
        settings: byId<'settings'>(settings),
      }
    },
    changesReceived: (state, { payload }: PayloadAction<Change[]>) => {
      for (const { collection, id, data } of payload) {
        const records = state.records[collection] as Record<string, typeof data>
        if (data) records[id] = data
        else delete records[id]
      }
    },
    connectionLost: (state) => {
      state.online = false
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialState)
  },
})

/** Start and stop the live stream. */
export const workspaceOpened = createAction('workspace/opened')
export const workspaceClosed = createAction('workspace/closed')

/** onSettled gets the response, or null when saving failed. The error is shown as a toast. */
export const saveRequested = createAction(
  'workspace/saveRequested',
  (request: SaveRequest, onSettled: (response: unknown) => void) => ({
    payload: request,
    meta: { onSettled },
  }),
)

export const { snapshotReceived, changesReceived, connectionLost } = workspaceSlice.actions
export default workspaceSlice.reducer
