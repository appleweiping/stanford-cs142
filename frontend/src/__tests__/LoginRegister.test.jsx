import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import * as api from '../lib/api';
import { AuthProvider } from '../context/AuthContext';
import LoginRegister from '../components/LoginRegister';

vi.mock('../lib/api', () => ({
  fetchSession: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  api.fetchSession.mockRejectedValue(new Error('not logged in'));
});

function renderLR() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <LoginRegister />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('<LoginRegister />', () => {
  test('submitting the login form calls the login API with the entered credentials', async () => {
    api.login.mockResolvedValue({ _id: '1', first_name: 'Ava', login_name: 'ava' });
    renderLR();
    await userEvent.type(screen.getByLabelText('login name'), 'ava');
    await userEvent.type(screen.getByLabelText('password'), 'cs142');
    await userEvent.click(screen.getByRole('button', { name: /^login$/i }));
    await waitFor(() => expect(api.login).toHaveBeenCalledWith('ava', 'cs142'));
  });

  test('a failed login shows an error message', async () => {
    api.login.mockRejectedValue(new Error('bad creds'));
    renderLR();
    await userEvent.type(screen.getByLabelText('login name'), 'ava');
    await userEvent.type(screen.getByLabelText('password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /^login$/i }));
    expect(await screen.findByText(/login failed/i)).toBeInTheDocument();
  });

  test('registration rejects mismatched passwords without calling the API', async () => {
    renderLR();
    await userEvent.click(screen.getByRole('tab', { name: /register/i }));
    await userEvent.type(screen.getByLabelText('new login name'), 'kai');
    await userEvent.type(screen.getByLabelText('new password'), 'abc123');
    await userEvent.type(screen.getByLabelText('repeat password'), 'different');
    await userEvent.type(screen.getByLabelText('first name'), 'Kai');
    await userEvent.type(screen.getByLabelText('last name'), 'Andersen');
    await userEvent.click(screen.getByRole('button', { name: /register me/i }));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  test('a valid registration calls the register API and switches to the login tab', async () => {
    api.register.mockResolvedValue({ _id: '9', login_name: 'kai' });
    renderLR();
    await userEvent.click(screen.getByRole('tab', { name: /register/i }));
    await userEvent.type(screen.getByLabelText('new login name'), 'kai');
    await userEvent.type(screen.getByLabelText('new password'), 'abc123');
    await userEvent.type(screen.getByLabelText('repeat password'), 'abc123');
    await userEvent.type(screen.getByLabelText('first name'), 'Kai');
    await userEvent.type(screen.getByLabelText('last name'), 'Andersen');
    await userEvent.click(screen.getByRole('button', { name: /register me/i }));
    await waitFor(() =>
      expect(api.register).toHaveBeenCalledWith(
        expect.objectContaining({ login_name: 'kai', first_name: 'Kai', last_name: 'Andersen' })
      )
    );
    expect(await screen.findByText(/account created/i)).toBeInTheDocument();
  });
});
