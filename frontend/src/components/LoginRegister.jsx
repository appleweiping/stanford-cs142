/**
 * Combined login / registration screen (CS142 Projects 7 & 8). A tab toggles
 * between signing in with an existing account and creating a new one.
 */
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import { useAuth } from '../context/AuthContext';

export default function LoginRegister() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dest = (location.state && location.state.from && location.state.from.pathname) || '/';

  const [tab, setTab] = useState(0);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  // login state
  const [loginName, setLoginName] = useState('');
  const [password, setPassword] = useState('');

  // registration state
  const [reg, setReg] = useState({
    login_name: '',
    password: '',
    password2: '',
    first_name: '',
    last_name: '',
    location: '',
    description: '',
    occupation: '',
  });

  const doLogin = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await login(loginName, password);
      navigate(dest, { replace: true });
    } catch (err) {
      setError('Login failed — check your login name and password.');
    }
  };

  const doRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (reg.password !== reg.password2) {
      setError('Passwords do not match.');
      return;
    }
    if (!reg.login_name || !reg.password || !reg.first_name || !reg.last_name) {
      setError('Login name, password, first and last name are required.');
      return;
    }
    try {
      const { password2, ...payload } = reg;
      await register(payload);
      setNotice('Account created! You can now log in.');
      setTab(0);
      setLoginName(reg.login_name);
    } catch (err) {
      const msg =
        err && err.response && err.response.data && err.response.data.error
          ? err.response.data.error
          : 'Registration failed.';
      setError(msg);
    }
  };

  const setRegField = (field) => (e) => setReg({ ...reg, [field]: e.target.value });

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, px: 2 }}>
      <Paper elevation={3} sx={{ p: 4, width: 420, maxWidth: '100%' }}>
        <Typography variant="h4" align="center" gutterBottom>
          CS142 PhotoApp
        </Typography>
        <Tabs value={tab} onChange={(e, v) => { setTab(v); setError(null); }} centered>
          <Tab label="Login" />
          <Tab label="Register" />
        </Tabs>

        {error ? <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert> : null}
        {notice ? <Alert severity="success" sx={{ mt: 2 }}>{notice}</Alert> : null}

        {tab === 0 ? (
          <form onSubmit={doLogin}>
            <Stack spacing={2} sx={{ mt: 2 }}>
              <TextField
                label="Login name"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                inputProps={{ 'aria-label': 'login name' }}
                autoFocus
              />
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                inputProps={{ 'aria-label': 'password' }}
              />
              <Button type="submit" variant="contained" size="large">
                Login
              </Button>
              <Typography variant="caption" color="text.secondary" align="center">
                Try login <b>ava</b> / <b>cs142</b> (sample data).
              </Typography>
            </Stack>
          </form>
        ) : (
          <form onSubmit={doRegister}>
            <Stack spacing={2} sx={{ mt: 2 }}>
              <TextField label="Login name" value={reg.login_name} onChange={setRegField('login_name')} inputProps={{ 'aria-label': 'new login name' }} />
              <TextField label="Password" type="password" value={reg.password} onChange={setRegField('password')} inputProps={{ 'aria-label': 'new password' }} />
              <TextField label="Repeat password" type="password" value={reg.password2} onChange={setRegField('password2')} inputProps={{ 'aria-label': 'repeat password' }} />
              <TextField label="First name" value={reg.first_name} onChange={setRegField('first_name')} inputProps={{ 'aria-label': 'first name' }} />
              <TextField label="Last name" value={reg.last_name} onChange={setRegField('last_name')} inputProps={{ 'aria-label': 'last name' }} />
              <TextField label="Location" value={reg.location} onChange={setRegField('location')} />
              <TextField label="Occupation" value={reg.occupation} onChange={setRegField('occupation')} />
              <TextField label="Description" value={reg.description} onChange={setRegField('description')} multiline minRows={2} />
              <Button type="submit" variant="contained" size="large">
                Register Me
              </Button>
            </Stack>
          </form>
        )}
      </Paper>
    </Box>
  );
}
