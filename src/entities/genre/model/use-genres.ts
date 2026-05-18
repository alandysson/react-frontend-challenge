import { useQuery } from '@tanstack/react-query';
import { fetchGenres } from '../api/genres-api';
import type { Genre } from './types';

const GENRES_KEY = ['genres'] as const;

export function useGenres() {
  return useQuery<Genre[]>({
    queryKey: GENRES_KEY,
    queryFn: fetchGenres,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
  });
}

export function useGenreMap() {
  const query = useGenres();
  const map = new Map<number, string>();
  query.data?.forEach((g) => map.set(g.id, g.name));
  return { ...query, map };
}
