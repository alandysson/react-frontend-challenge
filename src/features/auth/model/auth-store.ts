import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/entities/user/model';

interface AuthState {
  user: User | null;
  token: string | null;
  setSession: (payload: { user: User; token: string }) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setSession: ({ user, token }) => set({ user, token }),
      clearSession: () => set({ user: null, token: null }),
    }),
    {
      name: 'cinedash:auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    },
  ),
);

export const selectIsAuthenticated = (state: AuthState): boolean =>
  Boolean(state.token && state.user);
