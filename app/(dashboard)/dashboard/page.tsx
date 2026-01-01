import { Typography, Box, Paper } from '@mui/material'
import { getCurrentUser } from '@/lib/actions/auth'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Dobrodošli, {user?.name || 'Korisnik'}!
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Ovo je vaša kontrolna tabla za upravljanje časovima i plaćanjima.
        </Typography>
        {user?.email && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Prijavljeni ste kao: {user.email}
          </Typography>
        )}
      </Paper>
    </Box>
  )
}

