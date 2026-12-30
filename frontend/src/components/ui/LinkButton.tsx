import ButtonBase from '@mui/material/ButtonBase'
import type { ReactNode } from 'react'

interface LinkButtonProps {
  onClick: () => void
  children: ReactNode
}

const LinkButton = ({ onClick, children }: LinkButtonProps) => (
  <ButtonBase className="linkbtn" onClick={onClick}>
    {children}
  </ButtonBase>
)

export default LinkButton
