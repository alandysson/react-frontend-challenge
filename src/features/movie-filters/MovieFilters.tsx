import { RotateCcw } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { useGenres } from '@/entities/genre/model';
import { cn } from '@/shared/lib/cn';
import { initialFilters, type MovieFiltersState } from './types';

interface MovieFiltersProps {
  value: MovieFiltersState;
  onChange: (next: MovieFiltersState) => void;
  disabled?: boolean;
}

const currentYear = new Date().getFullYear();

export function MovieFilters({ value, onChange, disabled }: MovieFiltersProps) {
  const genres = useGenres();

  const update = (patch: Partial<MovieFiltersState>) => onChange({ ...value, ...patch });

  const isDirty = value.genreId !== null || value.year !== null || value.minRating !== null;

  return (
    <section
      aria-label="Filtros"
      className="grid gap-3 rounded-xl border border-border/60 bg-card/40 p-4 sm:grid-cols-2 md:grid-cols-4"
    >
      <div className="space-y-1.5">
        <Label htmlFor="filter-genre">Gênero</Label>
        <select
          id="filter-genre"
          disabled={disabled || genres.isLoading}
          value={value.genreId ?? ''}
          onChange={(event) =>
            update({ genreId: event.target.value ? Number(event.target.value) : null })
          }
          className={cn(
            'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          <option value="">Todos</option>
          {genres.data?.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="filter-year">Ano</Label>
        <Input
          id="filter-year"
          type="text"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          placeholder="Ex.: 2023"
          disabled={disabled}
          value={value.year ?? ''}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
            if (!digits) {
              update({ year: null });
              return;
            }
            const parsed = Number(digits);
            update({ year: parsed > currentYear ? currentYear : parsed });
          }}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="filter-rating">Nota mínima</Label>
        <Input
          id="filter-rating"
          type="text"
          inputMode="numeric"
          pattern="\d{1,2}"
          maxLength={2}
          placeholder="0 - 10"
          disabled={disabled}
          value={value.minRating ?? ''}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '').slice(0, 2);
            if (!digits) {
              update({ minRating: null });
              return;
            }
            const parsed = Number(digits);
            update({ minRating: parsed > 10 ? 10 : parsed });
          }}
        />
      </div>

      <div className="flex items-end">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={disabled || !isDirty}
          onClick={() => onChange(initialFilters)}
        >
          <RotateCcw className="size-4" />
          Limpar filtros
        </Button>
      </div>
    </section>
  );
}
