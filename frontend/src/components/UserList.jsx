/**
 * Sidebar list of every user. Clicking a name routes to that user's detail
 * page. (CS142 Project 5/7.)
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { fetchUserList } from '../lib/api';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    fetchUserList()
      .then((data) => alive && setUsers(data))
      .catch(() => alive && setError('Could not load users'));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div>
      <Typography variant="subtitle1" sx={{ px: 1, py: 0.5, fontWeight: 600 }}>
        Users
      </Typography>
      <Divider />
      {error ? (
        <Typography color="error" sx={{ p: 1 }}>
          {error}
        </Typography>
      ) : (
        <List dense>
          {users.map((u) => (
            <ListItemButton key={u._id} onClick={() => navigate(`/users/${u._id}`)}>
              <ListItemText primary={`${u.first_name} ${u.last_name}`} />
            </ListItemButton>
          ))}
        </List>
      )}
    </div>
  );
}
