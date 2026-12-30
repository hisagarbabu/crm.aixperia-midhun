import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

const PageLoader = () => (
  <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
    <CircularProgress aria-label="Loading" />
  </Box>
)

export default PageLoader
