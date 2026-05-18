import { Film } from 'lucide-react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { LoginForm } from '@/features/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

export function LoginPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: '/login' });

  const handleSuccess = () => {
    void navigate({ to: search.redirect ?? '/' });
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-br from-background via-background to-secondary/30 px-4 py-12">
      <Card className="w-full max-w-md border-border/60 shadow-2xl">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/40">
            <Film className="size-6 text-primary" />
          </div>
          <CardTitle>
            Cine<span className="text-primary">Dash</span>
          </CardTitle>
          <CardDescription>Entre para acessar o painel de curadoria.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm onSuccess={handleSuccess} />
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Acesso simulado · qualquer email e senha (mais de 6 caracteres) funcionam
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
