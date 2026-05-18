import { WatchlistTable } from '@/widgets/watchlist-table';
import { useWatchlistStore } from '@/features/watchlist';

export function WatchlistPage() {
  const count = useWatchlistStore((state) => state.entries.length);

  return (
    <main className="container space-y-6 py-8">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Minha lista</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Filmes selecionados para curadoria.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {count} {count === 1 ? 'filme' : 'filmes'}
        </p>
      </header>

      <WatchlistTable />
    </main>
  );
}
