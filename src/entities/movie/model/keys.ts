import type { DiscoverParams, SearchParams } from '../api/movies-api';

export const movieKeys = {
  all: ['movies'] as const,
  lists: () => [...movieKeys.all, 'list'] as const,
  discover: (params: DiscoverParams) => [...movieKeys.lists(), 'discover', params] as const,
  search: (params: SearchParams) => [...movieKeys.lists(), 'search', params] as const,
  details: () => [...movieKeys.all, 'detail'] as const,
  detail: (id: number) => [...movieKeys.details(), id] as const,
  credits: (id: number) => [...movieKeys.detail(id), 'credits'] as const,
  videos: (id: number) => [...movieKeys.detail(id), 'videos'] as const,
} as const;
