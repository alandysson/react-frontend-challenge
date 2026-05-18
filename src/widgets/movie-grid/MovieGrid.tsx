import { Fragment } from 'react';
import { Loader2, SearchX } from 'lucide-react';
import {
  MovieCard,
  MovieCardSkeleton,
} from '@/entities/movie/ui';
import { useMoviesInfinite, type UseMoviesParams } from '@/entities/movie/model';
import { WatchlistToggle } from '@/features/watchlist-toggle';
import { EmptyState } from '@/shared/ui/empty-state';
import { Button } from '@/shared/ui/button';
import { useIntersectionObserver } from '@/shared/lib/hooks/use-intersection-observer';

interface MovieGridProps {
  params: UseMoviesParams;
}

export function MovieGrid({ params }: MovieGridProps) {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useMoviesInfinite(params);

  const sentinelRef = useIntersectionObserver<HTMLDivElement>({
    enabled: Boolean(hasNextPage) && !isFetchingNextPage && !isLoading,
    onIntersect: () => {
      void fetchNextPage();
    },
  });

  if (isLoading) {
    return <MovieGridSkeleton />;
  }

  if (isError) {
    return (
      <EmptyState
        icon={<SearchX className="size-10" />}
        title="Não conseguimos carregar os filmes"
        description={error?.message ?? 'Tente novamente em alguns instantes.'}
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            Tentar novamente
          </Button>
        }
      />
    );
  }

  const total = data?.pages.reduce((acc, page) => acc + page.results.length, 0) ?? 0;

  if (total === 0) {
    return (
      <EmptyState
        icon={<SearchX className="size-10" />}
        title="Nenhum filme encontrado"
        description="Ajuste a busca ou os filtros para ver mais resultados."
      />
    );
  }

  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {data?.pages.map((page, pageIndex) => (
          <Fragment key={pageIndex}>
            {page.results.map((movie) => (
              <li key={movie.id}>
                <MovieCard
                  movie={movie}
                  action={<WatchlistToggle movieId={movie.id} movieTitle={movie.title} />}
                />
              </li>
            ))}
          </Fragment>
        ))}
      </ul>

      <div
        ref={sentinelRef}
        className="flex h-12 items-center justify-center text-sm text-muted-foreground"
        aria-live="polite"
      >
        {isFetchingNextPage && (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            Carregando mais filmes...
          </span>
        )}
        {!hasNextPage && total > 0 && <span>Você chegou ao fim 🎬</span>}
      </div>
    </div>
  );
}

function MovieGridSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 12 }).map((_, index) => (
        <li key={index}>
          <MovieCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
