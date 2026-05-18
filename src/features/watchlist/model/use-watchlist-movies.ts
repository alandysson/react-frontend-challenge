import { useQueries } from '@tanstack/react-query';
import { fetchMovieDetails } from '@/entities/movie/api/movies-api';
import { movieKeys } from '@/entities/movie/model';
import type { MovieDetails } from '@/entities/movie/model';
import { useWatchlistStore } from './watchlist-store';

export interface WatchlistMovieRow {
  movieId: number;
  addedAt: string;
  movie: MovieDetails;
}

export interface WatchlistMoviesResult {
  rows: WatchlistMovieRow[];
  isLoading: boolean;
  isError: boolean;
  errors: Error[];
}

export function useWatchlistMovies(): WatchlistMoviesResult {
  const entries = useWatchlistStore((state) => state.entries);

  return useQueries({
    queries: entries.map((entry) => ({
      queryKey: movieKeys.detail(entry.id),
      queryFn: () => fetchMovieDetails(entry.id),
      staleTime: 1000 * 60 * 30,
    })),
    combine: (results): WatchlistMoviesResult => {
      const rows: WatchlistMovieRow[] = [];
      const errors: Error[] = [];
      results.forEach((result, index) => {
        const entry = entries[index];
        if (!entry) return;
        if (result.data) {
          rows.push({ movieId: entry.id, addedAt: entry.addedAt, movie: result.data });
        }
        if (result.error) {
          errors.push(result.error as Error);
        }
      });
      return {
        rows,
        isLoading: results.some((r) => r.isLoading),
        isError: errors.length > 0,
        errors,
      };
    },
  });
}
