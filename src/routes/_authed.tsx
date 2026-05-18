import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';
import { Header } from '@/widgets/header';
import { selectIsAuthenticated, useAuthStore } from '@/features/auth';

export const Route = createFileRoute('/_authed')({
  beforeLoad: ({ location }) => {
    if (!selectIsAuthenticated(useAuthStore.getState())) {
      throw redirect({
        to: '/login',
        search: { redirect: location.href },
      });
    }
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  return (
    <div className="min-h-dvh">
      <Header />
      <Outlet />
    </div>
  );
}
