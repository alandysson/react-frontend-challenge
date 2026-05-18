import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MovieFilters } from './MovieFilters';
import { initialFilters } from './types';
import { renderWithProviders } from '@/shared/lib/test-utils';
import * as genresApi from '@/entities/genre/api/genres-api';

vi.mock('@/entities/genre/api/genres-api');

beforeEach(() => {
  vi.mocked(genresApi.fetchGenres).mockResolvedValue([
    { id: 28, name: 'Ação' },
    { id: 35, name: 'Comédia' },
  ]);
});

describe('MovieFilters', () => {
  it('aplica mudança de gênero', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<MovieFilters value={initialFilters} onChange={onChange} />);

    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Ação' })).toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText(/gênero/i), '28');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ genreId: 28 }));
  });

  it('aplica mudança de ano e nota mínima', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<MovieFilters value={initialFilters} onChange={onChange} />);

    await user.type(screen.getByLabelText(/ano/i), '2024');
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({ year: expect.any(Number) }),
    );

    await user.type(screen.getByLabelText(/nota mínima/i), '7');
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({ minRating: expect.any(Number) }),
    );
  });

  it('botão "Limpar filtros" fica desabilitado sem filtros aplicados', () => {
    renderWithProviders(<MovieFilters value={initialFilters} onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: /limpar filtros/i })).toBeDisabled();
  });

  it('botão "Limpar filtros" reseta os valores', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <MovieFilters
        value={{ genreId: 28, year: 2024, minRating: 7 }}
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: /limpar filtros/i }));
    expect(onChange).toHaveBeenCalledWith(initialFilters);
  });
});
