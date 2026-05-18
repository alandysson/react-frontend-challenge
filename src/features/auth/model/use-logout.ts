import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from './auth-store';

export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession);
  const queryClient = useQueryClient();

  return () => {
    clearSession();
    queryClient.clear();
  };
}
