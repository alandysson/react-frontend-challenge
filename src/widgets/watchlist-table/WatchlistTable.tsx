import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, Bookmark, Star, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { cn } from '@/shared/lib/cn';
import { PosterImage } from '@/entities/movie/ui';
import { useWatchlistMovies, useWatchlistStore } from '@/features/watchlist';
import type { WatchlistMovieRow } from '@/features/watchlist';

interface RowData {
  id: number;
  title: string;
  posterPath: string | null;
  genres: string;
  releaseDate: string | null;
  rating: number;
}

const SORTABLE_COLUMNS = new Set(['title', 'genres', 'rating']);

export function WatchlistTable() {
  const remove = useWatchlistStore((state) => state.remove);
  const entriesCount = useWatchlistStore((state) => state.entries.length);
  const { rows, isLoading, isError } = useWatchlistMovies();
  const [sorting, setSorting] = useState<SortingState>([{ id: 'title', desc: false }]);

  const data = useMemo<RowData[]>(
    () => rows.map((row) => mapRow(row)),
    [rows],
  );

  const columns = useMemo<ColumnDef<RowData>[]>(
    () => [
      {
        id: 'title',
        accessorKey: 'title',
        header: 'Título',
        enableSorting: true,
        cell: ({ row }) => (
          <Link
            to="/movie/$id"
            params={{ id: String(row.original.id) }}
            className="flex items-center gap-3 hover:text-primary"
          >
            <div className="w-10 shrink-0">
              <PosterImage
                path={row.original.posterPath}
                alt={row.original.title}
                size="w185"
                className="rounded-sm"
              />
            </div>
            <span className="font-medium">{row.original.title}</span>
          </Link>
        ),
      },
      {
        id: 'genres',
        accessorKey: 'genres',
        header: 'Gênero',
        enableSorting: true,
        cell: ({ row }) =>
          row.original.genres ? (
            <span className="text-sm text-muted-foreground">{row.original.genres}</span>
          ) : (
            <span className="text-sm text-muted-foreground/60">—</span>
          ),
      },
      {
        id: 'releaseDate',
        accessorKey: 'releaseDate',
        header: 'Lançamento',
        enableSorting: false,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDate(row.original.releaseDate)}
          </span>
        ),
      },
      {
        id: 'rating',
        accessorKey: 'rating',
        header: 'Nota',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1 text-sm">
            <Star className="size-3.5 fill-primary text-primary" />
            {row.original.rating.toFixed(1)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Ações</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remover ${row.original.title}`}
            onClick={() => remove(row.original.id)}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        ),
      },
    ],
    [remove],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (entriesCount === 0) {
    return (
      <EmptyState
        icon={<Bookmark className="size-10" />}
        title="Sua lista está vazia"
        description="Adicione filmes do Dashboard para acompanhar sua curadoria."
        action={
          <Button asChild>
            <Link to="/">Descobrir filmes</Link>
          </Button>
        }
      />
    );
  }

  if (isLoading && data.length === 0) {
    return <WatchlistTableSkeleton />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border/60 bg-card/40">
      <table className="w-full text-sm">
        <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = SORTABLE_COLUMNS.has(header.column.id);
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    scope="col"
                    className="px-4 py-3 font-semibold"
                    aria-sort={
                      sorted === 'asc'
                        ? 'ascending'
                        : sorted === 'desc'
                          ? 'descending'
                          : canSort
                            ? 'none'
                            : undefined
                    }
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className={cn(
                          'inline-flex items-center gap-1 transition-colors hover:text-foreground',
                          sorted && 'text-foreground',
                        )}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <SortIcon direction={sorted} />
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="border-t border-border/60 transition-colors hover:bg-secondary/30"
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3 align-middle">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
          {isError &&
            entriesCount > data.length &&
            Array.from({ length: entriesCount - data.length }).map((_, index) => (
              <tr key={`err-${index}`} className="border-t border-border/60">
                <td colSpan={columns.length} className="px-4 py-3 text-sm text-destructive">
                  Falha ao carregar um filme da lista.
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

function mapRow(row: WatchlistMovieRow): RowData {
  const genres = row.movie.genres.map((g) => g.name).join(', ');
  return {
    id: row.movieId,
    title: row.movie.title,
    posterPath: row.movie.posterPath,
    genres,
    releaseDate: row.movie.releaseDate,
    rating: row.movie.voteAverage,
  };
}

function formatDate(date: string | null): string {
  if (!date) return '—';
  try {
    return new Date(date).toLocaleDateString('pt-BR');
  } catch {
    return date;
  }
}

function SortIcon({ direction }: { direction: false | 'asc' | 'desc' }) {
  if (direction === 'asc') return <ArrowUp className="size-3.5" />;
  if (direction === 'desc') return <ArrowDown className="size-3.5" />;
  return <ArrowUpDown className="size-3.5 opacity-50" />;
}

function WatchlistTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border/60">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-t border-border/60 p-4 first:border-t-0">
          <Skeleton className="size-12 rounded" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </div>
  );
}
