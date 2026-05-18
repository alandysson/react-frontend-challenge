import { useState } from 'react';
import { Film } from 'lucide-react';
import { env } from '@/shared/config/env';
import { cn } from '@/shared/lib/cn';

type PosterSize = 'w185' | 'w342' | 'w500' | 'w780' | 'original';

interface PosterImageProps {
  path: string | null;
  alt: string;
  size?: PosterSize;
  className?: string;
}

export function PosterImage({ path, alt, size = 'w342', className }: PosterImageProps) {
  const [errored, setErrored] = useState(false);

  if (!path || errored) {
    return (
      <div
        aria-label={alt}
        className={cn(
          'flex aspect-[2/3] w-full items-center justify-center rounded-md bg-muted text-muted-foreground',
          className,
        )}
      >
        <Film className="size-8 opacity-50" />
      </div>
    );
  }

  return (
    <img
      src={`${env.VITE_TMDB_IMAGE_BASE_URL}/${size}${path}`}
      alt={alt}
      loading="lazy"
      className={cn('aspect-[2/3] w-full rounded-md object-cover', className)}
      onError={() => setErrored(true)}
    />
  );
}
