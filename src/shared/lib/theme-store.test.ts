import { beforeEach, describe, expect, it } from 'vitest';
import { useThemeStore } from './theme-store';

beforeEach(() => {
  useThemeStore.setState({ theme: 'dark' });
});

describe('useThemeStore', () => {
  it('inicia em dark', () => {
    expect(useThemeStore.getState().theme).toBe('dark');
  });

  it('toggle alterna entre dark e light', () => {
    useThemeStore.getState().toggle();
    expect(useThemeStore.getState().theme).toBe('light');
    useThemeStore.getState().toggle();
    expect(useThemeStore.getState().theme).toBe('dark');
  });

  it('setTheme aplica o valor informado', () => {
    useThemeStore.getState().setTheme('light');
    expect(useThemeStore.getState().theme).toBe('light');
  });
});
