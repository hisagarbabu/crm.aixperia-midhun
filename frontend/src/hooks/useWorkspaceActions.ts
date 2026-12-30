import { useMemo } from 'react'
import { toastShown } from '../features/toast/toastSlice'
import type { Change, Collection, SaveRequest } from '../features/workspace/types'
import { saveRequested } from '../features/workspace/workspaceSlice'
import { useAppDispatch } from './redux'

type EditableCollection = Exclude<Collection, 'settings'>

/** Saves records and shows a message with the result. */
export const useWorkspaceActions = () => {
  const dispatch = useAppDispatch()

  return useMemo(() => {
    const say = (text: string) => {
      dispatch(toastShown(text))
    }
    /** Resolves to true when it was saved. */
    const send = (
      method: SaveRequest['method'],
      path: string,
      body?: unknown,
      done: string | null = 'Saved',
    ): Promise<boolean> =>
      new Promise((resolve) => {
        dispatch(saveRequested({ method, path, body, done }, (response) => resolve(response !== null)))
      })
    /** Resolves to the new record's id, or null when it was not saved. */
    const add = (collection: EditableCollection, body: unknown, done = 'Saved'): Promise<string | null> =>
      new Promise((resolve) => {
        dispatch(
          saveRequested({ method: 'POST', path: `/${collection}`, body, done }, (response) =>
            resolve((response as { changes: Change[] } | null)?.changes[0]?.id ?? null),
          ),
        )
      })

    return {
      say,
      send,
      add,
      update: (collection: EditableCollection, id: string, change: unknown, done = 'Saved') =>
        send('PATCH', `/${collection}/${id}`, change, done),
      remove: (collection: EditableCollection, id: string, done = 'Deleted') =>
        send('DELETE', `/${collection}/${id}`, undefined, done),
    }
  }, [dispatch])
}
