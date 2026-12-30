import { cloneElement, useId, type ReactElement } from 'react'

interface FieldProps {
  label: string
  /** Takes the full width of the form. */
  wide?: boolean
  /** One input. It gets the id that the label points to. */
  children: ReactElement<{ id?: string }>
}

const Field = ({ label, wide, children }: FieldProps) => {
  const id = useId()
  return (
    <div className={wide ? 'wide' : undefined}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, { id })}
    </div>
  )
}

export default Field
