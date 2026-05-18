import type {
  CastMemberDTO,
  CreditsDTO,
  MovieDTO,
  MovieDetailsDTO,
  PaginatedDTO,
  VideoDTO,
} from './dto';
import type { CastMember, Movie, MovieDetails, PaginatedMovies, Video } from '../model/types';

function extractYear(date: string | null): number | null {
  if (!date) return null;
  const year = Number.parseInt(date.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

export function mapMovie(dto: MovieDTO): Movie {
  return {
    id: dto.id,
    title: dto.title,
    originalTitle: dto.original_title,
    overview: dto.overview,
    posterPath: dto.poster_path,
    backdropPath: dto.backdrop_path,
    releaseDate: dto.release_date || null,
    releaseYear: extractYear(dto.release_date),
    voteAverage: Math.round(dto.vote_average * 10) / 10,
    voteCount: dto.vote_count,
    genreIds: dto.genre_ids ?? [],
  };
}

export function mapMovieDetails(dto: MovieDetailsDTO): MovieDetails {
  return {
    ...mapMovie({ ...dto, genre_ids: dto.genres?.map((g) => g.id) ?? [] }),
    tagline: dto.tagline || null,
    runtime: dto.runtime,
    homepage: dto.homepage || null,
    status: dto.status,
    genres: dto.genres ?? [],
  };
}

export function mapPaginatedMovies(dto: PaginatedDTO<MovieDTO>): PaginatedMovies {
  return {
    page: dto.page,
    totalPages: dto.total_pages,
    totalResults: dto.total_results,
    results: dto.results.map(mapMovie),
  };
}

export function mapCast(dto: CastMemberDTO): CastMember {
  return {
    id: dto.id,
    name: dto.name,
    character: dto.character,
    profilePath: dto.profile_path,
    order: dto.order,
  };
}

export function mapCredits(dto: CreditsDTO): CastMember[] {
  return dto.cast.map(mapCast);
}

export function mapVideo(dto: VideoDTO): Video {
  return {
    id: dto.id,
    key: dto.key,
    name: dto.name,
    site: dto.site,
    type: dto.type,
    official: dto.official,
  };
}
