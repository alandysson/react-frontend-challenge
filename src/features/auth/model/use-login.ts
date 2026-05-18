import { useMutation } from '@tanstack/react-query';
import { loginRequest, type LoginResponse } from '../api/login-request';
import { useAuthStore } from './auth-store';
import type { LoginInput } from './auth-schema';

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation<LoginResponse, Error, LoginInput>({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      setSession(data);
    },
  });
}
