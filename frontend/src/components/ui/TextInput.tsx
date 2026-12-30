import InputBase from '@mui/material/InputBase'
import type { InputHTMLAttributes } from 'react'
import type { ValueEvent } from '../../hooks/useForm'

type NativeProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'color' | 'size' | 'value' | 'onChange' | 'onBlur'>

interface TextInputProps extends NativeProps {
  value: string | number
  onChange: (event: ValueEvent) => void
  onBlur?: () => void
  /** A text area instead of a single line. */
  multiline?: boolean
}

const TextInput = ({ id, type, value, disabled, required, multiline, onChange, onBlur, ...native }: TextInputProps) => (
  <InputBase
    fullWidth
    id={id}
    type={type}
    value={value}
    disabled={disabled}
    required={required}
    onChange={onChange}
    onBlur={onBlur}
    inputComponent={multiline ? 'textarea' : 'input'}
    slotProps={{ input: native }}
  />
)

export default TextInput
