import InputBase from '@mui/material/InputBase'
import NativeSelect from '@mui/material/NativeSelect'
import type { ReactNode } from 'react'
import type { ValueEvent } from '../../hooks/useForm'

interface SelectInputProps {
  id?: string
  value: string
  onChange: (event: ValueEvent) => void
  /** The option elements. */
  children: ReactNode
  disabled?: boolean
  required?: boolean
  /** As wide as its text instead of its container. */
  fit?: boolean
  className?: string
  'aria-label'?: string
}

// The design uses the browser's own arrow.
const NoIcon = () => null

const SelectInput = ({ fit, className, children, 'aria-label': ariaLabel, ...rest }: SelectInputProps) => (
  <NativeSelect
    {...rest}
    className={fit ? 'fit' : undefined}
    input={<InputBase fullWidth={!fit} />}
    IconComponent={NoIcon}
    inputProps={{ className, 'aria-label': ariaLabel }}
  >
    {children}
  </NativeSelect>
)

export default SelectInput
