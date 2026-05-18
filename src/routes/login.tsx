import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { LoginPage } from '@/pages/login';
import { selectIsAuthenticated, useAuthStore } from '@/features/auth';

const loginSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
});

export const Route = createFileRoute('/login')({
  validateSearch: loginSearchSchema,
  beforeLoad: ({ search }) => {
    if (selectIsAuthenticated(useAuthStore.getState())) {
      throw redirect({ to: search.redirect ?? '/' });
    }
  },
  component: LoginPage,
});
