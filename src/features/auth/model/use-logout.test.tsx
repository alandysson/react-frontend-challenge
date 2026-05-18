import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import { useLogout } from './use-logout';
import { useAuthStore } from './auth-store';

const sampleUser = { id: 'u-1', email: 'curador@cinedash.app', name: 'Curador' };

beforeEach(() => {
  useAuthStore.getState().clearSession();
});

describe('useLogout', () => {
  it('limpa a sessão e o cache do TanStack Query', () => {
    const client = new QueryClient();
    const clearSpy = vi.spyOn(client, 'clear');
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    useAuthStore.getState().setSession({ user: sampleUser, token: 'tk-1' });

    const { result } = renderHook(() => useLogout(), { wrapper });
    act(() => result.current());

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(clearSpy).toHaveBeenCalled();
  });
});
