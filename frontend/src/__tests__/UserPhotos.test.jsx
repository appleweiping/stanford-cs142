import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import * as api from '../lib/api';
import UserPhotos from '../components/UserPhotos';

vi.mock('../lib/api', () => ({
  fetchUser: vi.fn(),
  fetchPhotosOfUser: vi.fn(),
  addComment: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

const owner = { _id: '7', first_name: 'Noah', last_name: 'Fitzgerald' };
const photos = [
  {
    _id: 'p1',
    user_id: '7',
    file_name: 'placeholder-5.svg',
    date_time: '2024-05-01T06:50:00Z',
    comments: [
      {
        _id: 'c1',
        comment: 'Instant classic.',
        date_time: '2024-05-02T10:00:00Z',
        user: { _id: '3', first_name: 'Malik', last_name: 'Okonkwo' },
      },
    ],
  },
];

function renderPhotos() {
  return render(
    <MemoryRouter initialEntries={['/users/7/photos']}>
      <Routes>
        <Route path="/users/:userId/photos" element={<UserPhotos />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('<UserPhotos />', () => {
  test('renders photos, their existing comments and the owner name', async () => {
    api.fetchUser.mockResolvedValue(owner);
    api.fetchPhotosOfUser.mockResolvedValue(photos);
    renderPhotos();
    expect(await screen.findByText(/Photos of Noah Fitzgerald/i)).toBeInTheDocument();
    expect(screen.getByText('Instant classic.')).toBeInTheDocument();
    expect(screen.getByText('Malik Okonkwo')).toBeInTheDocument();
    expect(screen.getByText('Comments (1)')).toBeInTheDocument();
  });

  test('posting a comment calls the API and shows the new comment', async () => {
    api.fetchUser.mockResolvedValue(owner);
    api.fetchPhotosOfUser.mockResolvedValue(photos);
    api.addComment.mockResolvedValue({
      _id: 'c2',
      comment: 'Beautiful long exposure!',
      date_time: '2024-05-03T09:00:00Z',
      user: { _id: '9', first_name: 'You', last_name: 'Tester' },
    });

    renderPhotos();
    await screen.findByText(/Photos of Noah/i);

    const input = screen.getByPlaceholderText(/add a comment/i);
    await userEvent.type(input, 'Beautiful long exposure!');
    await userEvent.click(screen.getByRole('button', { name: /post/i }));

    await waitFor(() => expect(api.addComment).toHaveBeenCalledWith('p1', 'Beautiful long exposure!'));
    expect(await screen.findByText('Beautiful long exposure!')).toBeInTheDocument();
    expect(screen.getByText('Comments (2)')).toBeInTheDocument();
  });
});
