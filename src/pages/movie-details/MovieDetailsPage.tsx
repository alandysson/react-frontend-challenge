import { Link } from '@tanstack/react-router';
import { ArrowLeft, Clock, Star } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { env } from '@/shared/config/env';
import { cn } from '@/shared/lib/cn';
import {
  PosterImage,
} from '@/entities/movie/ui';
import {
  useMovieCredits,
  useMovieDetails,
  useMovieVideos,
} from '@/entities/movie/model';
import { WatchlistToggle } from '@/features/watchlist-toggle';

interface MovieDetailsPageProps {
  movieId: number;
}

export function MovieDetailsPage({ movieId }: MovieDetailsPageProps) {
  const details = useMovieDetails(movieId);
  const credits = useMovieCredits(movieId);
  const videos = useMovieVideos(movieId);

  if (!Number.isFinite(movieId) || movieId <= 0) {
    return (
      <main className="container py-12">
        <EmptyState
          title="Filme inválido"
          description="O identificador informado não é válido."
          action={
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft className="size-4" /> Voltar
              </Link>
            </Button>
          }
        />
      </main>
    );
  }

  if (details.isLoading) {
    return <MovieDetailsSkeleton />;
  }

  if (details.isError || !details.data) {
    return (
      <main className="container py-12">
        <EmptyState
          title="Não foi possível carregar este filme"
          description={details.error?.message ?? 'Tente novamente em instantes.'}
          action={
            <Button variant="outline" onClick={() => void details.refetch()}>
              Tentar novamente
            </Button>
          }
        />
      </main>
    );
  }

  const movie = details.data;
  const backdropUrl = movie.backdropPath
    ? `${env.VITE_TMDB_IMAGE_BASE_URL}/original${movie.backdropPath}`
    : null;
  const trailer = videos.data?.find(
    (v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official,
  ) ?? videos.data?.find((v) => v.site === 'YouTube' && v.type === 'Trailer')
    ?? videos.data?.find((v) => v.site === 'YouTube');

  const topCast = (credits.data ?? []).slice(0, 10);

  return (
    <main className="pb-16">
      <section className="relative isolate">
        {backdropUrl && (
          <div
            className="absolute inset-0 -z-10 bg-cover bg-center opacity-25 blur-sm"
            style={{ backgroundImage: `url(${backdropUrl})` }}
            aria-hidden="true"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/30 via-background/70 to-background" />

        <div className="container grid gap-8 py-8 md:grid-cols-[260px_1fr] md:py-12">
          <div className="mx-auto w-full max-w-[260px]">
            <PosterImage path={movie.posterPath} alt={movie.title} size="w500" />
          </div>

          <div className="space-y-4">
            <Button asChild variant="ghost" size="sm" className="w-fit">
              <Link to="/">
                <ArrowLeft className="size-4" /> Voltar
              </Link>
            </Button>

            <div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{movie.title}</h1>
              {movie.tagline && (
                <p className="mt-1 text-sm italic text-muted-foreground">"{movie.tagline}"</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              {movie.releaseYear && <span>{movie.releaseYear}</span>}
              {movie.runtime ? (
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {formatRuntime(movie.runtime)}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <Star className="size-3.5 fill-primary text-primary" />
                {movie.voteAverage.toFixed(1)} ({movie.voteCount.toLocaleString('pt-BR')})
              </span>
            </div>

            {movie.genres.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {movie.genres.map((genre) => (
                  <li
                    key={genre.id}
                    className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs"
                  >
                    {genre.name}
                  </li>
                ))}
              </ul>
            )}

            <p className="max-w-prose text-sm leading-relaxed text-foreground/90">
              {movie.overview || 'Sinopse não disponível.'}
            </p>

            <div className="max-w-xs">
              <WatchlistToggle movieId={movie.id} movieTitle={movie.title} expanded />
            </div>
          </div>
        </div>
      </section>

      <section className="container space-y-4 pt-6">
        <h2 className="text-xl font-semibold">Trailer</h2>
        {videos.isLoading ? (
          <Skeleton className="aspect-video w-full rounded-xl" />
        ) : trailer ? (
          <div className="aspect-video overflow-hidden rounded-xl border border-border/60">
            <iframe
              title={`Trailer de ${movie.title}`}
              src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        ) : (
          <EmptyState title="Sem trailer disponível" />
        )}
      </section>

      <section className="container space-y-4 pt-10">
        <h2 className="text-xl font-semibold">Elenco principal</h2>
        {credits.isLoading ? (
          <CastSkeleton />
        ) : topCast.length === 0 ? (
          <EmptyState title="Sem informações de elenco" />
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {topCast.map((member) => (
              <li key={member.id} className="space-y-2">
                <div
                  className={cn(
                    'flex aspect-[2/3] w-full items-end justify-center overflow-hidden rounded-lg bg-muted bg-cover bg-center text-xs text-muted-foreground',
                  )}
                  style={
                    member.profilePath
                      ? {
                          backgroundImage: `url(${env.VITE_TMDB_IMAGE_BASE_URL}/w342${member.profilePath})`,
                        }
                      : undefined
                  }
                  aria-label={`Foto de ${member.name}`}
                >
                  {!member.profilePath && <span>Sem foto</span>}
                </div>
                <div>
                  <p className="text-sm font-medium leading-tight">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.character || '—'}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function formatRuntime(minutes: number): string {
  if (minutes <= 0) return '—';
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (hours === 0) return `${remaining}min`;
  return `${hours}h ${remaining.toString().padStart(2, '0')}min`;
}

function MovieDetailsSkeleton() {
  return (
    <main className="container grid gap-8 py-12 md:grid-cols-[260px_1fr]">
      <Skeleton className="aspect-[2/3] w-full max-w-[260px] rounded-md" />
      <div className="space-y-4">
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-48" />
      </div>
    </main>
  );
}

function CastSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <li key={i} className="space-y-2">
          <Skeleton className="aspect-[2/3] w-full rounded-lg" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </li>
      ))}
    </ul>
  );
}
