import { tmdbClient } from '@/shared/api/tmdb-client';
import type { Genre } from '../model/types';

interface GenresDTO {
  genres: Genre[];
}

export async function fetchGenres(): Promise<Genre[]> {
  const { data } = await tmdbClient.get<GenresDTO>('/genre/movie/list');
  return data.genres;
}
