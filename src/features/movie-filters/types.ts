export interface MovieFiltersState {
  genreId: number | null;
  year: number | null;
  minRating: number | null;
}

export const initialFilters: MovieFiltersState = {
  genreId: null,
  year: null,
  minRating: null,
};
