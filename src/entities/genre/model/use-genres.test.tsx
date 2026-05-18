import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useGenreMap, useGenres } from './use-genres';
import { makeTestQueryClient } from '@/shared/lib/test-utils';
import * as genresApi from '../api/genres-api';

vi.mock('../api/genres-api');

const wrapper = (client = makeTestQueryClient()) => {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};

describe('useGenres', () => {
  it('retorna a lista de gêneros do TMDB', async () => {
    vi.mocked(genresApi.fetchGenres).mockResolvedValue([
      { id: 28, name: 'Ação' },
      { id: 35, name: 'Comédia' },
    ]);

    const { result } = renderHook(() => useGenres(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(2);
  });
});

describe('useGenreMap', () => {
  it('expõe um Map id → nome', async () => {
    vi.mocked(genresApi.fetchGenres).mockResolvedValue([
      { id: 28, name: 'Ação' },
      { id: 18, name: 'Drama' },
    ]);

    const { result } = renderHook(() => useGenreMap(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.data).toBeTruthy());
    expect(result.current.map.get(28)).toBe('Ação');
    expect(result.current.map.get(18)).toBe('Drama');
    expect(result.current.map.has(999)).toBe(false);
  });

  it('retorna map vazio enquanto carrega', () => {
    vi.mocked(genresApi.fetchGenres).mockReturnValue(new Promise(() => {}));
    const { result } = renderHook(() => useGenreMap(), { wrapper: wrapper() });
    expect(result.current.map.size).toBe(0);
  });
});
