import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  discoverMovies,
  fetchMovieCredits,
  fetchMovieDetails,
  fetchMovieVideos,
  searchMovies,
  type DiscoverParams,
} from '../api/movies-api';
import { movieKeys } from './keys';
import type { PaginatedMovies } from './types';

export interface UseMoviesParams extends DiscoverParams {
  query?: string;
}

export function useMoviesInfinite(params: UseMoviesParams) {
  const trimmedQuery = params.query?.trim() ?? '';
  const isSearching = trimmedQuery.length > 0;

  return useInfiniteQuery<PaginatedMovies, Error>({
    queryKey: isSearching
      ? movieKeys.search({ query: trimmedQuery, year: params.year ?? null })
      : movieKeys.discover({
          genreId: params.genreId ?? null,
          year: params.year ?? null,
          minRating: params.minRating ?? null,
          sortBy: params.sortBy,
        }),
    queryFn: ({ pageParam = 1 }) =>
      isSearching
        ? searchMovies({ query: trimmedQuery, page: pageParam as number, year: params.year })
        : discoverMovies({ ...params, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    staleTime: 1000 * 60 * 2,
  });
}

export function useMovieDetails(id: number) {
  return useQuery({
    queryKey: movieKeys.detail(id),
    queryFn: () => fetchMovieDetails(id),
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useMovieCredits(id: number) {
  return useQuery({
    queryKey: movieKeys.credits(id),
    queryFn: () => fetchMovieCredits(id),
    enabled: Number.isFinite(id) && id > 0,
    staleTime: 1000 * 60 * 30,
  });
}

export function useMovieVideos(id: number) {
  return useQuery({
    queryKey: movieKeys.videos(id),
    queryFn: () => fetchMovieVideos(id),
    enabled: Number.isFinite(id) && id > 0,
    staleTime: 1000 * 60 * 30,
  });
}
