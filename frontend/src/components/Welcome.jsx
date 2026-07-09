/**
 * Landing panel shown after login: a short greeting plus the live activity
 * feed, so the home page is immediately useful.
 */
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { useAuth } from '../context/AuthContext';
import Activities from './Activities';

export default function Welcome() {
  const { user } = useAuth();
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Welcome{user ? `, ${user.first_name}` : ''} 👋
      </Typography>
      <Typography color="text.secondary" gutterBottom>
        Pick a user from the list on the left to browse their photos, or add a
        photo of your own from the top bar.
      </Typography>
      <Divider sx={{ my: 2 }} />
      <Activities />
    </div>
  );
}
