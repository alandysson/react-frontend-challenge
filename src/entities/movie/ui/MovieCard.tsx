import { Link } from '@tanstack/react-router';
import { Star } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Movie } from '../model/types';
import { PosterImage } from './PosterImage';
import { cn } from '@/shared/lib/cn';

interface MovieCardProps {
  movie: Movie;
  action?: ReactNode;
  className?: string;
}

export function MovieCard({ movie, action, className }: MovieCardProps) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col gap-3 rounded-xl border border-border/50 bg-card p-3 transition-colors hover:border-primary/60',
        className,
      )}
    >
      <Link
        to="/movie/$id"
        params={{ id: String(movie.id) }}
        className="relative block overflow-hidden rounded-md"
        aria-label={`Ver detalhes de ${movie.title}`}
      >
        <PosterImage
          path={movie.posterPath}
          alt={movie.title}
          className="transition-transform group-hover:scale-105"
        />
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/85 px-2 py-0.5 text-xs font-medium backdrop-blur">
          <Star className="size-3 fill-primary text-primary" />
          {movie.voteAverage.toFixed(1)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-1">
        <Link
          to="/movie/$id"
          params={{ id: String(movie.id) }}
          className="line-clamp-2 min-h-[2lh] text-sm font-medium leading-snug hover:text-primary"
        >
          {movie.title}
        </Link>
        <p className="text-xs text-muted-foreground">{movie.releaseYear ?? '—'}</p>
      </div>
      {action && <div className="mt-1">{action}</div>}
    </article>
  );
}
