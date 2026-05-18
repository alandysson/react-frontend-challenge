import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { useWatchlistMovies } from './use-watchlist-movies';
import { useWatchlistStore } from './watchlist-store';
import { makeTestQueryClient } from '@/shared/lib/test-utils';
import * as moviesApi from '@/entities/movie/api/movies-api';
import type { MovieDetails } from '@/entities/movie/model';

vi.mock('@/entities/movie/api/movies-api');

const movieFactory = (id: number, overrides: Partial<MovieDetails> = {}): MovieDetails => ({
  id,
  title: `Movie ${id}`,
  originalTitle: `Original ${id}`,
  overview: '',
  posterPath: null,
  backdropPath: null,
  releaseDate: '2023-01-01',
  releaseYear: 2023,
  voteAverage: 7,
  voteCount: 100,
  genreIds: [28],
  tagline: null,
  runtime: 120,
  homepage: null,
  status: 'Released',
  genres: [{ id: 28, name: 'Ação' }],
  ...overrides,
});

beforeEach(() => {
  useWatchlistStore.getState().clear();
});

describe('useWatchlistMovies', () => {
  it('mapeia entradas da store em linhas com detalhes do filme', async () => {
    vi.mocked(moviesApi.fetchMovieDetails).mockImplementation(async (id) =>
      movieFactory(id, { title: `Filme ${id}` }),
    );

    useWatchlistStore.getState().add(101);
    useWatchlistStore.getState().add(202);

    const client = makeTestQueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useWatchlistMovies(), { wrapper });

    await waitFor(() => {
      expect(result.current.rows).toHaveLength(2);
    });
    expect(result.current.rows.map((row) => row.movieId)).toEqual([101, 202]);
    expect(result.current.isError).toBe(false);
  });

  it('propaga erros quando uma das requisições falha', async () => {
    vi.mocked(moviesApi.fetchMovieDetails).mockImplementation(async (id) => {
      if (id === 999) throw new Error('boom');
      return movieFactory(id);
    });

    useWatchlistStore.getState().add(1);
    useWatchlistStore.getState().add(999);

    const client = makeTestQueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useWatchlistMovies(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.rows).toHaveLength(1);
    expect(result.current.rows[0]?.movieId).toBe(1);
    expect(result.current.errors[0]?.message).toBe('boom');
  });
});
