export interface MovieDTO {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
}

export interface MovieDetailsDTO extends MovieDTO {
  tagline: string | null;
  runtime: number | null;
  homepage: string | null;
  status: string | null;
  genres: { id: number; name: string }[];
}

export interface PaginatedDTO<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface CastMemberDTO {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface CreditsDTO {
  id: number;
  cast: CastMemberDTO[];
}

export interface VideoDTO {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface VideosDTO {
  id: number;
  results: VideoDTO[];
}
