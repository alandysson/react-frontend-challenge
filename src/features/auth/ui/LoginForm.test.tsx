import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from './LoginForm';
import { renderWithProviders } from '@/shared/lib/test-utils';
import { useAuthStore } from '../model/auth-store';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

beforeEach(() => {
  useAuthStore.getState().clearSession();
});

describe('LoginForm', () => {
  it('mostra erro quando o email é inválido', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), 'sem-arroba');
    await user.type(screen.getByLabelText(/senha/i), 'segura123');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    expect(await screen.findByText(/email inválido/i)).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('mostra erro quando a senha tem 6 ou menos caracteres', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), 'curador@cinedash.app');
    await user.type(screen.getByLabelText(/senha/i), '123456');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    expect(await screen.findByText(/mais de 6 caracteres/i)).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('submete com credenciais válidas e seta a sessão', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    renderWithProviders(<LoginForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText(/email/i), 'curador@cinedash.app');
    await user.type(screen.getByLabelText(/senha/i), 'segura123');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().token).toBeTruthy();
    });
    expect(useAuthStore.getState().user?.email).toBe('curador@cinedash.app');
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });
});
