import { Link, useNavigate } from '@tanstack/react-router';
import { Film, LogOut } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { ThemeToggle } from '@/features/theme-toggle';
import { useAuthStore, useLogout } from '@/features/auth';
import { cn } from '@/shared/lib/cn';

export function Header() {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    void navigate({ to: '/login' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Film className="size-5 text-primary" />
          <span className="text-lg">
            Cine<span className="text-primary">Dash</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          <NavLink to="/">Descobrir</NavLink>
          <NavLink to="/watchlist">Minha lista</NavLink>
        </nav>

        <div className="flex items-center gap-2">
          {user && (
            <span className="hidden text-sm text-muted-foreground md:inline">
              Olá, <span className="text-foreground">{user.name}</span>
            </span>
          )}
          <ThemeToggle />
          {user && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Sair"
              onClick={handleLogout}
            >
              <LogOut className="size-5" />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

interface NavLinkProps {
  to: '/' | '/watchlist';
  children: React.ReactNode;
}

function NavLink({ to, children }: NavLinkProps) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: true }}
      className={cn(
        'rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
      )}
      activeProps={{ className: 'text-foreground bg-secondary' }}
    >
      {children}
    </Link>
  );
}
