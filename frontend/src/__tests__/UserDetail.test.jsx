import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import * as api from '../lib/api';
import UserDetail from '../components/UserDetail';

vi.mock('../lib/api', () => ({
  fetchUser: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

function renderDetail(id = '42') {
  return render(
    <MemoryRouter initialEntries={[`/users/${id}`]}>
      <Routes>
        <Route path="/users/:userId" element={<UserDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('<UserDetail />', () => {
  test('renders the profile fields for the fetched user', async () => {
    api.fetchUser.mockResolvedValue({
      _id: '42',
      first_name: 'Sofia',
      last_name: 'Ramirez',
      location: 'Medellín, Colombia',
      description: 'Botanist who photographs what she grows.',
      occupation: 'Botanist',
    });
    renderDetail('42');
    expect(await screen.findByText('Sofia Ramirez')).toBeInTheDocument();
    expect(screen.getByText('Botanist')).toBeInTheDocument();
    expect(screen.getByText('Medellín, Colombia')).toBeInTheDocument();
    expect(screen.getByText(/photographs what she grows/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /view photos/i })).toBeInTheDocument();
    expect(api.fetchUser).toHaveBeenCalledWith('42');
  });
});
