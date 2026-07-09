/**
 * Activity feed (CS142 Project 8 extra credit): the most recent events across
 * all users — registrations, logins, logouts, uploads and comments.
 */
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import { fetchActivities } from '../lib/api';

const LABELS = {
  register: 'registered a new account',
  login: 'logged in',
  logout: 'logged out',
  photo_upload: 'uploaded a photo',
  comment: 'commented on a photo',
};

function formatDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
}

export default function Activities() {
  const [activities, setActivities] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    fetchActivities(5)
      .then(setActivities)
      .catch(() => setError('Could not load activities.'));
  };

  useEffect(load, []);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!activities) return <CircularProgress />;

  return (
    <div>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5">Recent Activity</Typography>
        <Button size="small" onClick={load}>
          Refresh
        </Button>
      </Stack>
      <List>
        {activities.map((a) => (
          <ListItem key={a._id} alignItems="flex-start" data-testid="activity-item">
            <ListItemAvatar>
              {a.file_name ? (
                <Avatar variant="rounded" src={`/images/${a.file_name}`} alt="thumb" />
              ) : (
                <Avatar>{a.user ? a.user.first_name[0] : '?'}</Avatar>
              )}
            </ListItemAvatar>
            <ListItemText
              primary={
                <span>
                  {a.user ? (
                    <RouterLink to={`/users/${a.user._id}`}>
                      {a.user.first_name} {a.user.last_name}
                    </RouterLink>
                  ) : (
                    'Someone'
                  )}{' '}
                  {LABELS[a.type] || a.type}
                </span>
              }
              secondary={formatDate(a.date_time)}
            />
          </ListItem>
        ))}
      </List>
    </div>
  );
}
