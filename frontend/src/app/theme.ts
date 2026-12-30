import { createTheme } from '@mui/material/styles'

const BLUE = '#1240e0'
const WHITE = '#ffffff'
const displayFont = "'Space Grotesk', Inter, sans-serif"

// styles/design.css builds its colours on these palettes. The colour scheme follows the device.
export const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    light: {
      palette: {
        primary: { main: BLUE, contrastText: WHITE },
        error: { main: '#d6336c', contrastText: WHITE },
        background: { default: WHITE, paper: '#eef2ff' },
        text: { primary: '#0b0d14', secondary: '#5a6072' },
        divider: '#d9deee',
      },
    },
    dark: {
      palette: {
        primary: { main: BLUE, contrastText: WHITE },
        error: { main: '#d6336c', contrastText: WHITE },
        background: { default: '#0a0d18', paper: '#141a2e' },
        text: { primary: '#e9ecf5', secondary: '#9aa1b5' },
        divider: '#262e48',
      },
    },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    body1: { fontSize: 16, lineHeight: 1.5, letterSpacing: 'normal' },
    h1: { fontFamily: displayFont },
    h2: { fontFamily: displayFont },
    h3: { fontFamily: displayFont },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { variant: 'contained', disableElevation: true },
      styleOverrides: {
        root: ({ theme: t }) => ({
          minWidth: 0,
          minHeight: 44,
          padding: '10px 18px',
          borderRadius: 8,
          fontSize: 15,
          fontWeight: 600,
          lineHeight: 'normal',
          letterSpacing: 'normal',
          textTransform: 'none',
          transition: 'none',
          '&.Mui-disabled': { opacity: 0.5 },
          variants: [
            {
              props: { variant: 'contained', color: 'primary' },
              style: {
                '&:hover, &.Mui-disabled': {
                  color: WHITE,
                  backgroundColor: t.vars?.palette.primary.main,
                },
              },
            },
            {
              props: { variant: 'contained', color: 'error' },
              style: { '&:hover': { backgroundColor: t.vars?.palette.error.main } },
            },
            {
              props: { variant: 'outlined' },
              style: {
                '&, &:hover, &.Mui-disabled': {
                  color: t.vars?.palette.text.primary,
                  backgroundColor: 'transparent',
                  border: `1px solid ${t.vars?.palette.divider}`,
                },
              },
            },
            { props: { size: 'small' }, style: { minHeight: 36, padding: '6px 12px', fontSize: 14 } },
          ],
        }),
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { padding: 18, borderRadius: 12, backgroundImage: 'none' } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          padding: '9px 8px',
          fontSize: 'inherit',
          lineHeight: 'inherit',
          letterSpacing: 'normal',
          borderBottom: `1px solid ${t.vars?.palette.divider}`,
        }),
        head: ({ theme: t }) => ({
          padding: 8,
          fontSize: 13,
          fontWeight: 600,
          lineHeight: 'inherit',
          whiteSpace: 'nowrap',
          color: t.vars?.palette.text.secondary,
          borderBottomWidth: 2,
        }),
      },
    },
  },
})
