import { beforeEach, describe, expect, it } from 'vitest';
import { selectIsInWatchlist, selectWatchlistIds, useWatchlistStore } from './watchlist-store';

beforeEach(() => {
  useWatchlistStore.getState().clear();
});

describe('useWatchlistStore', () => {
  it('começa vazia', () => {
    expect(useWatchlistStore.getState().entries).toEqual([]);
  });

  it('adiciona um filme com timestamp', () => {
    useWatchlistStore.getState().add(42);
    const entries = useWatchlistStore.getState().entries;
    expect(entries).toHaveLength(1);
    expect(entries[0].id).toBe(42);
    expect(typeof entries[0].addedAt).toBe('string');
    expect(Number.isNaN(Date.parse(entries[0].addedAt))).toBe(false);
  });

  it('não duplica ao adicionar o mesmo filme duas vezes', () => {
    useWatchlistStore.getState().add(42);
    useWatchlistStore.getState().add(42);
    expect(useWatchlistStore.getState().entries).toHaveLength(1);
  });

  it('remove um filme pelo id', () => {
    useWatchlistStore.getState().add(1);
    useWatchlistStore.getState().add(2);
    useWatchlistStore.getState().remove(1);
    expect(selectWatchlistIds(useWatchlistStore.getState())).toEqual([2]);
  });

  it('toggle adiciona quando não existe e retorna true', () => {
    const added = useWatchlistStore.getState().toggle(7);
    expect(added).toBe(true);
    expect(selectIsInWatchlist(7)(useWatchlistStore.getState())).toBe(true);
  });

  it('toggle remove quando existe e retorna false', () => {
    useWatchlistStore.getState().add(7);
    const added = useWatchlistStore.getState().toggle(7);
    expect(added).toBe(false);
    expect(selectIsInWatchlist(7)(useWatchlistStore.getState())).toBe(false);
  });

  it('clear esvazia tudo', () => {
    useWatchlistStore.getState().add(1);
    useWatchlistStore.getState().add(2);
    useWatchlistStore.getState().clear();
    expect(useWatchlistStore.getState().entries).toEqual([]);
  });

  it('preserva ordem de inserção', () => {
    useWatchlistStore.getState().add(3);
    useWatchlistStore.getState().add(1);
    useWatchlistStore.getState().add(2);
    expect(selectWatchlistIds(useWatchlistStore.getState())).toEqual([3, 1, 2]);
  });
});
