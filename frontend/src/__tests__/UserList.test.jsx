import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as api from '../lib/api';
import UserList from '../components/UserList';

vi.mock('../lib/api', () => ({
  fetchUserList: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

function renderList() {
  return render(
    <MemoryRouter>
      <UserList />
    </MemoryRouter>
  );
}

describe('<UserList />', () => {
  test('renders every user returned by the API', async () => {
    api.fetchUserList.mockResolvedValue([
      { _id: '1', first_name: 'Ava', last_name: 'Nakamura' },
      { _id: '2', first_name: 'Malik', last_name: 'Okonkwo' },
    ]);
    renderList();
    expect(await screen.findByText('Ava Nakamura')).toBeInTheDocument();
    expect(screen.getByText('Malik Okonkwo')).toBeInTheDocument();
  });

  test('shows an error message if the API call fails', async () => {
    api.fetchUserList.mockRejectedValue(new Error('boom'));
    renderList();
    await waitFor(() => expect(screen.getByText(/could not load users/i)).toBeInTheDocument());
  });
});
