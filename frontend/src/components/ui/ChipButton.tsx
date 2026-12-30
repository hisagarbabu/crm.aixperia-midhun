import ButtonBase from '@mui/material/ButtonBase'
import type { ReactNode } from 'react'

interface ChipButtonProps {
  onClick: () => void
  /** Leave out for a chip that does something instead of switching on and off. */
  pressed?: boolean
  children: ReactNode
}

const ChipButton = ({ onClick, pressed, children }: ChipButtonProps) => (
  <ButtonBase className="chip" aria-pressed={pressed} onClick={onClick}>
    {children}
  </ButtonBase>
)

export default ChipButton
