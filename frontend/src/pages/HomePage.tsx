import Typography from '@mui/material/Typography'
import { useAuth } from '../hooks/useAuth'

const HomePage = () => {
  const { user } = useAuth()

  return (
    <Typography variant="h4" component="h1">
      Welcome {user?.name}!
    </Typography>
  )
}

export default HomePage
