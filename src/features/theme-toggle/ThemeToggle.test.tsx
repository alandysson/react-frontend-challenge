import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from './ThemeToggle';
import { useThemeStore } from '@/shared/lib/theme-store';

beforeEach(() => {
  useThemeStore.setState({ theme: 'dark' });
});

describe('ThemeToggle', () => {
  it('alterna o tema ao clicar', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    expect(useThemeStore.getState().theme).toBe('dark');
    await user.click(screen.getByRole('button'));
    expect(useThemeStore.getState().theme).toBe('light');
    await user.click(screen.getByRole('button'));
    expect(useThemeStore.getState().theme).toBe('dark');
  });

  it('expõe aria-label condizente com o tema atual', () => {
    useThemeStore.setState({ theme: 'light' });
    render(<ThemeToggle />);
    expect(screen.getByRole('button')).toHaveAccessibleName(/escuro/i);
  });
});
