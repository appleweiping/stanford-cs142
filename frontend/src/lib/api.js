/**
 * Thin wrapper around the PhotoApp REST API. All calls share one axios
 * instance configured to send the session cookie (withCredentials). Keeping
 * every network call here makes the components easy to unit-test (the tests
 * mock this module).
 */
import axios from 'axios';

const client = axios.create({
  baseURL: '', // same origin (Vite proxy in dev, Express static in prod)
  withCredentials: true,
});

// --- auth / session ---
export const login = (login_name, password) =>
  client.post('/admin/login', { login_name, password }).then((r) => r.data);

export const logout = () => client.post('/admin/logout').then((r) => r.data);

export const fetchSession = () => client.get('/admin/session').then((r) => r.data);

export const register = (payload) => client.post('/user', payload).then((r) => r.data);

// --- users ---
export const fetchUserList = () => client.get('/user/list').then((r) => r.data);

export const fetchUser = (id) => client.get(`/user/${id}`).then((r) => r.data);

// --- photos & comments ---
export const fetchPhotosOfUser = (id) =>
  client.get(`/photosOfUser/${id}`).then((r) => r.data);

export const addComment = (photoId, comment) =>
  client.post(`/commentsOfPhoto/${photoId}`, { comment }).then((r) => r.data);

export const uploadPhoto = (file) => {
  const form = new FormData();
  form.append('uploadedphoto', file);
  return client
    .post('/photos/new', form, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then((r) => r.data);
};

// --- activity feed ---
export const fetchActivities = (limit = 5) =>
  client.get(`/admin/activities?limit=${limit}`).then((r) => r.data);

export default client;
