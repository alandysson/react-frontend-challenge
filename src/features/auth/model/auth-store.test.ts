import { describe, expect, it } from 'vitest';
import { selectIsAuthenticated, useAuthStore } from './auth-store';

const sampleUser = { id: 'u-1', email: 'curador@cinedash.app', name: 'Curador' };

describe('useAuthStore', () => {
  it('inicia sem sessão', () => {
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(selectIsAuthenticated(useAuthStore.getState())).toBe(false);
  });

  it('persiste user e token ao chamar setSession', () => {
    useAuthStore.getState().setSession({ user: sampleUser, token: 'tk-1' });
    expect(useAuthStore.getState().user).toEqual(sampleUser);
    expect(useAuthStore.getState().token).toBe('tk-1');
    expect(selectIsAuthenticated(useAuthStore.getState())).toBe(true);
  });

  it('limpa user e token ao chamar clearSession', () => {
    useAuthStore.getState().setSession({ user: sampleUser, token: 'tk-1' });
    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(selectIsAuthenticated(useAuthStore.getState())).toBe(false);
  });
});
