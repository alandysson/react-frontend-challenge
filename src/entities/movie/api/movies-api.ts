import { tmdbClient } from '@/shared/api/tmdb-client';
import { mapCredits, mapMovieDetails, mapPaginatedMovies, mapVideo } from './mappers';
import type {
  CreditsDTO,
  MovieDTO,
  MovieDetailsDTO,
  PaginatedDTO,
  VideosDTO,
} from './dto';
import type { CastMember, MovieDetails, PaginatedMovies, Video } from '../model/types';

export interface DiscoverParams {
  page?: number;
  genreId?: number | null;
  year?: number | null;
  minRating?: number | null;
  sortBy?: string;
}

export interface SearchParams {
  query: string;
  page?: number;
  year?: number | null;
}

export async function discoverMovies(params: DiscoverParams): Promise<PaginatedMovies> {
  const { data } = await tmdbClient.get<PaginatedDTO<MovieDTO>>('/discover/movie', {
    params: {
      page: params.page ?? 1,
      sort_by: params.sortBy ?? 'popularity.desc',
      with_genres: params.genreId ?? undefined,
      primary_release_year: params.year ?? undefined,
      'vote_average.gte': params.minRating ?? undefined,
      include_adult: false,
      'vote_count.gte': 50,
    },
  });
  return mapPaginatedMovies(data);
}

export async function searchMovies(params: SearchParams): Promise<PaginatedMovies> {
  const { data } = await tmdbClient.get<PaginatedDTO<MovieDTO>>('/search/movie', {
    params: {
      query: params.query,
      page: params.page ?? 1,
      year: params.year ?? undefined,
      include_adult: false,
    },
  });
  return mapPaginatedMovies(data);
}

export async function fetchMovieDetails(id: number): Promise<MovieDetails> {
  const { data } = await tmdbClient.get<MovieDetailsDTO>(`/movie/${id}`);
  return mapMovieDetails(data);
}

export async function fetchMovieCredits(id: number): Promise<CastMember[]> {
  const { data } = await tmdbClient.get<CreditsDTO>(`/movie/${id}/credits`);
  return mapCredits(data);
}

export async function fetchMovieVideos(id: number): Promise<Video[]> {
  const { data } = await tmdbClient.get<VideosDTO>(`/movie/${id}/videos`);
  return data.results.map(mapVideo);
}
