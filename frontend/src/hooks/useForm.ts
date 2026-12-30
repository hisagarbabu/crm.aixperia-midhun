import { useState } from 'react'

/** Works for text inputs, selects and text areas alike. */
export type ValueEvent = { target: { value: string } }

/** Form state, plus bind(key), which connects one field to an input. */
export const useForm = <T extends object>(initial: T | (() => T)) => {
  const [form, setForm] = useState<T>(initial)
  const bind = (key: keyof T) => ({
    value: form[key] as string,
    onChange: (event: ValueEvent) => setForm((old) => ({ ...old, [key]: event.target.value })),
  })
  return [form, setForm, bind] as const
}
