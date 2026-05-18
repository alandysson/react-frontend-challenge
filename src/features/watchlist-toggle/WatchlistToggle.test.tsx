import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { WatchlistToggle } from './WatchlistToggle';
import { useWatchlistStore } from '@/features/watchlist';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

beforeEach(() => {
  useWatchlistStore.getState().clear();
  vi.clearAllMocks();
});

describe('WatchlistToggle', () => {
  it('renderiza estado inicial como "Adicionar"', () => {
    render(<WatchlistToggle movieId={101} movieTitle="Filme X" />);
    const button = screen.getByRole('button', { name: /adicionar/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('adiciona ao clicar e atualiza para "Na lista"', async () => {
    const user = userEvent.setup();
    render(<WatchlistToggle movieId={101} movieTitle="Filme X" />);

    await user.click(screen.getByRole('button', { name: /adicionar/i }));

    expect(useWatchlistStore.getState().entries.map((e) => e.id)).toContain(101);
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('Filme X'));
    expect(screen.getByRole('button', { name: /remover/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('remove ao clicar novamente', async () => {
    const user = userEvent.setup();
    useWatchlistStore.getState().add(101);
    render(<WatchlistToggle movieId={101} movieTitle="Filme X" />);

    await user.click(screen.getByRole('button', { name: /remover/i }));

    expect(useWatchlistStore.getState().entries).toHaveLength(0);
    expect(toast.info).toHaveBeenCalledWith(expect.stringContaining('Filme X'));
  });
});
