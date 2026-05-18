import { useCallback } from 'react';
import { BookmarkCheck, BookmarkPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button, type ButtonProps } from '@/shared/ui/button';
import { useWatchlistStore } from '@/features/watchlist';
import { cn } from '@/shared/lib/cn';

interface WatchlistToggleProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  movieId: number;
  movieTitle: string;
  expanded?: boolean;
}

export function WatchlistToggle({
  movieId,
  movieTitle,
  expanded = false,
  className,
  variant,
  size,
  ...rest
}: WatchlistToggleProps) {
  const isIn = useWatchlistStore((state) => state.entries.some((entry) => entry.id === movieId));
  const toggle = useWatchlistStore((state) => state.toggle);

  const handleClick = useCallback(() => {
    const added = toggle(movieId);
    if (added) {
      toast.success(`Adicionado: ${movieTitle}`);
    } else {
      toast.info(`Removido: ${movieTitle}`);
    }
  }, [movieId, movieTitle, toggle]);

  const label = isIn ? 'Remover da minha lista' : 'Adicionar à minha lista';

  return (
    <Button
      type="button"
      variant={variant ?? (isIn ? 'secondary' : 'outline')}
      size={size ?? (expanded ? 'default' : 'sm')}
      aria-label={label}
      aria-pressed={isIn}
      onClick={handleClick}
      className={cn('w-full', className)}
      {...rest}
    >
      {isIn ? <BookmarkCheck className="size-4" /> : <BookmarkPlus className="size-4" />}
      {expanded ? label : isIn ? 'Na lista' : 'Adicionar'}
    </Button>
  );
}
