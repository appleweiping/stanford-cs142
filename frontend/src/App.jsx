/**
 * Top-level app: routing + the persistent two-pane layout (user-list sidebar
 * on the left, routed content on the right) that the CS142 PhotoApp uses.
 */
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuth } from './context/AuthContext';
import TopBar from './components/TopBar';
import UserList from './components/UserList';
import UserDetail from './components/UserDetail';
import UserPhotos from './components/UserPhotos';
import LoginRegister from './components/LoginRegister';
import Activities from './components/Activities';
import Welcome from './components/Welcome';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <>
      <TopBar />
      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4} md={3}>
            <Paper elevation={2} sx={{ p: 1 }}>
              <UserList />
            </Paper>
          </Grid>
          <Grid item xs={12} sm={8} md={9}>
            <Paper elevation={2} sx={{ p: 2, minHeight: 320 }}>
              {children}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRegister />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout>
              <Welcome />
            </AppLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/users/:userId"
        element={
          <RequireAuth>
            <AppLayout>
              <UserDetail />
            </AppLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/users/:userId/photos"
        element={
          <RequireAuth>
            <AppLayout>
              <UserPhotos />
            </AppLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/activities"
        element={
          <RequireAuth>
            <AppLayout>
              <Activities />
            </AppLayout>
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
