import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WatchlistEntry } from './types';

interface WatchlistState {
  entries: WatchlistEntry[];
  add: (movieId: number) => void;
  remove: (movieId: number) => void;
  toggle: (movieId: number) => boolean;
  clear: () => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      entries: [],
      add: (movieId) => {
        if (get().entries.some((entry) => entry.id === movieId)) return;
        set((state) => ({
          entries: [...state.entries, { id: movieId, addedAt: new Date().toISOString() }],
        }));
      },
      remove: (movieId) =>
        set((state) => ({ entries: state.entries.filter((entry) => entry.id !== movieId) })),
      toggle: (movieId) => {
        const exists = get().entries.some((entry) => entry.id === movieId);
        if (exists) {
          get().remove(movieId);
          return false;
        }
        get().add(movieId);
        return true;
      },
      clear: () => set({ entries: [] }),
    }),
    {
      name: 'cinedash:watchlist',
      version: 1,
    },
  ),
);

export const selectIsInWatchlist = (movieId: number) => (state: WatchlistState): boolean =>
  state.entries.some((entry) => entry.id === movieId);

export const selectWatchlistIds = (state: WatchlistState): number[] =>
  state.entries.map((entry) => entry.id);
