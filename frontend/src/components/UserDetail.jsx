/**
 * A single user's profile with a button through to their photos.
 * (CS142 Project 5/7.)
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import { fetchUser } from '../lib/api';

export default function UserDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setUser(null);
    setError(null);
    fetchUser(userId)
      .then((u) => alive && setUser(u))
      .catch(() => alive && setError('Could not load this user.'));
    return () => {
      alive = false;
    };
  }, [userId]);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!user) return <CircularProgress />;

  return (
    <Stack spacing={2}>
      <Typography variant="h4">
        {user.first_name} {user.last_name}
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap">
        {user.occupation ? <Chip label={user.occupation} color="primary" /> : null}
        {user.location ? <Chip label={user.location} variant="outlined" /> : null}
      </Stack>
      {user.description ? (
        <Typography variant="body1" color="text.secondary">
          {user.description}
        </Typography>
      ) : null}
      <div>
        <Button
          variant="contained"
          onClick={() => navigate(`/users/${user._id}/photos`)}
        >
          View Photos
        </Button>
      </div>
    </Stack>
  );
}
