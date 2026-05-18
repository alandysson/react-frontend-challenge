export interface Movie {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  releaseYear: number | null;
  voteAverage: number;
  voteCount: number;
  genreIds: number[];
}

export interface MovieDetails extends Movie {
  tagline: string | null;
  runtime: number | null;
  homepage: string | null;
  status: string | null;
  genres: { id: number; name: string }[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
  order: number;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: 'YouTube' | 'Vimeo' | string;
  type: string;
  official: boolean;
}

export interface PaginatedMovies {
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
}
