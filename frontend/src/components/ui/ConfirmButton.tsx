import Button, { type ButtonProps } from '@mui/material/Button'
import { useEffect, useState } from 'react'

const ARMED_MS = 3500

interface ConfirmButtonProps extends Omit<ButtonProps, 'onClick'> {
  onConfirm: () => void
  /** Shown while waiting for the second click. */
  sure?: string
}

/** Asks for a second click instead of opening a dialog. */
const ConfirmButton = ({ onConfirm, sure = 'Sure?', children, ...rest }: ConfirmButtonProps) => {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return undefined
    const timer = setTimeout(() => setArmed(false), ARMED_MS)
    return () => clearTimeout(timer)
  }, [armed])

  const handleClick = () => {
    if (armed) onConfirm()
    setArmed(!armed)
  }

  return (
    <Button variant="outlined" size="small" {...rest} onClick={handleClick}>
      {armed ? sure : children}
    </Button>
  )
}

export default ConfirmButton
