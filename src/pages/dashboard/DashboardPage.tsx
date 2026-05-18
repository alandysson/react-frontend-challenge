import { useMemo, useState } from 'react';
import { MovieSearch } from '@/features/movie-search';
import { MovieFilters, initialFilters, type MovieFiltersState } from '@/features/movie-filters';
import { MovieGrid } from '@/widgets/movie-grid';
import { useDebounce } from '@/shared/lib/hooks/use-debounce';

export function DashboardPage() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<MovieFiltersState>(initialFilters);
  const debouncedQuery = useDebounce(query, 400);

  const params = useMemo(
    () => ({
      query: debouncedQuery,
      genreId: filters.genreId,
      year: filters.year,
      minRating: filters.minRating,
    }),
    [debouncedQuery, filters.genreId, filters.year, filters.minRating],
  );

  return (
    <main className="container space-y-6 py-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Descobrir filmes</h1>
        <p className="text-sm text-muted-foreground">
          Explore o catálogo do TMDB. Ajuste a busca e os filtros para refinar.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <MovieSearch value={query} onChange={setQuery} />
        <MovieFilters value={filters} onChange={setFilters} />
      </div>

      <MovieGrid params={params} />
    </main>
  );
}
