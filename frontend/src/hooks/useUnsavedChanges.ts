import { useCallback, useEffect, type RefObject } from 'react'
import { useOutletContext } from 'react-router-dom'

export interface LayoutContext {
  /** True while a form has unsaved edits. The layout then blocks switching tabs. */
  unsavedRef: RefObject<boolean>
}

/** Warns before edits are lost. Returns a function to call right after saving. */
export const useUnsavedChanges = (dirty: boolean): (() => void) => {
  const { unsavedRef } = useOutletContext<LayoutContext>()

  useEffect(() => {
    if (!dirty) return undefined
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    unsavedRef.current = true
    window.addEventListener('beforeunload', warn)
    return () => {
      unsavedRef.current = false
      window.removeEventListener('beforeunload', warn)
    }
  }, [dirty, unsavedRef])

  return useCallback(() => {
    unsavedRef.current = false
  }, [unsavedRef])
}
