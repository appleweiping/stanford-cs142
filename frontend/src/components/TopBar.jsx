/**
 * Application top bar: app title, a photo-upload button and the logged-in
 * user's name + logout. Context (which page you're on) is shown on the right.
 */
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useAuth } from '../context/AuthContext';
import { uploadPhoto } from '../lib/api';

export default function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const handleFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setBusy(true);
    try {
      const photo = await uploadPhoto(file);
      setToast({ severity: 'success', msg: 'Photo uploaded!' });
      navigate(`/users/${photo.user_id}/photos`);
    } catch (err) {
      setToast({ severity: 'error', msg: 'Upload failed.' });
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          CS142 PhotoApp
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        {user ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button color="inherit" onClick={() => navigate('/activities')}>
              Activity
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              data-testid="photo-input"
              style={{ display: 'none' }}
              onChange={handleFile}
            />
            <Button
              color="inherit"
              variant="outlined"
              disabled={busy}
              onClick={() => fileInput.current && fileInput.current.click()}
            >
              {busy ? 'Uploading…' : 'Add Photo'}
            </Button>
            <Typography variant="body1">
              Hi, {user.first_name}
            </Typography>
            <Button color="inherit" onClick={() => logout().then(() => navigate('/login'))}>
              Logout
            </Button>
          </Box>
        ) : null}
      </Toolbar>
      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {toast ? (
          <Alert severity={toast.severity} onClose={() => setToast(null)}>
            {toast.msg}
          </Alert>
        ) : undefined}
      </Snackbar>
    </AppBar>
  );
}
