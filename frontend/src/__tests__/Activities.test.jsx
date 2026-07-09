import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as api from '../lib/api';
import Activities from '../components/Activities';

vi.mock('../lib/api', () => ({
  fetchActivities: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

function renderActivities() {
  return render(
    <MemoryRouter>
      <Activities />
    </MemoryRouter>
  );
}

describe('<Activities />', () => {
  test('renders the recent activity feed with human-readable labels', async () => {
    api.fetchActivities.mockResolvedValue([
      {
        _id: 'a1',
        type: 'photo_upload',
        date_time: '2024-05-09T19:30:00Z',
        file_name: 'placeholder-6.svg',
        user: { _id: '5', first_name: 'Lena', last_name: 'Petrova' },
      },
      {
        _id: 'a2',
        type: 'login',
        date_time: '2024-05-09T19:00:00Z',
        file_name: null,
        user: { _id: '1', first_name: 'Ava', last_name: 'Nakamura' },
      },
    ]);
    renderActivities();
    expect(await screen.findByText(/uploaded a photo/i)).toBeInTheDocument();
    expect(screen.getByText(/logged in/i)).toBeInTheDocument();
    expect(screen.getByText('Lena Petrova')).toBeInTheDocument();
    expect(screen.getAllByTestId('activity-item')).toHaveLength(2);
    expect(api.fetchActivities).toHaveBeenCalledWith(5);
  });
});
