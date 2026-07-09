/**
 * A user's photos, each with its comments and an inline "add comment" box.
 * (CS142 Project 5/7/8.)
 */
import { useEffect, useState, useCallback } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import CircularProgress from '@mui/material/CircularProgress';
import { fetchUser, fetchPhotosOfUser, addComment } from '../lib/api';

function formatDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
}

function CommentBox({ photoId, onAdded }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      const added = await addComment(photoId, text.trim());
      onAdded(added);
      setText('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
      <TextField
        size="small"
        fullWidth
        placeholder="Add a comment…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        inputProps={{ 'aria-label': `comment on ${photoId}` }}
      />
      <Button variant="contained" onClick={submit} disabled={busy || !text.trim()}>
        Post
      </Button>
    </Stack>
  );
}

export default function UserPhotos() {
  const { userId } = useParams();
  const [photos, setPhotos] = useState(null);
  const [owner, setOwner] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    Promise.all([fetchUser(userId), fetchPhotosOfUser(userId)])
      .then(([u, p]) => {
        setOwner(u);
        setPhotos(p);
      })
      .catch(() => setError('Could not load photos.'));
  }, [userId]);

  useEffect(() => {
    setPhotos(null);
    load();
  }, [load]);

  const handleAdded = (photoId, comment) => {
    setPhotos((prev) =>
      prev.map((ph) =>
        ph._id === photoId ? { ...ph, comments: [...ph.comments, comment] } : ph
      )
    );
  };

  if (error) return <Typography color="error">{error}</Typography>;
  if (!photos) return <CircularProgress />;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Photos of {owner ? `${owner.first_name} ${owner.last_name}` : ''}
      </Typography>
      {photos.length === 0 ? (
        <Typography color="text.secondary">No photos yet.</Typography>
      ) : (
        <Stack spacing={3}>
          {photos.map((photo) => (
            <Card key={photo._id} variant="outlined">
              <CardMedia
                component="img"
                image={`/images/${photo.file_name}`}
                alt={`Photo ${photo._id}`}
                sx={{ maxHeight: 420, objectFit: 'contain', bgcolor: '#111' }}
              />
              <CardContent>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(photo.date_time)}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">
                  Comments ({photo.comments.length})
                </Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {photo.comments.map((c) => (
                    <Box key={c._id}>
                      <Typography variant="body2">
                        <Link
                          component={RouterLink}
                          to={`/users/${c.user._id}`}
                          underline="hover"
                        >
                          {c.user.first_name} {c.user.last_name}
                        </Link>{' '}
                        <Typography component="span" variant="caption" color="text.secondary">
                          {formatDate(c.date_time)}
                        </Typography>
                      </Typography>
                      <Typography variant="body2">{c.comment}</Typography>
                    </Box>
                  ))}
                </Stack>
                <CommentBox
                  photoId={photo._id}
                  onAdded={(comment) => handleAdded(photo._id, comment)}
                />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}
