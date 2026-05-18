# Arquitetura — CineDash

Este documento explica as decisões técnicas tomadas no desafio. As escolhas priorizam **manutenibilidade** e **isolamento de regras de negócio**, dentro da stack obrigatória.

---

## 1. Stack (e por quê)

| Camada               | Escolha                               | Motivo                                                                                       |
| -------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------- |
| Bundler / Core       | Vite + React 18 + TypeScript `strict` | Stack obrigatória. Vite dá DX rápido e build enxuto.                                         |
| Estado de servidor   | **TanStack Query v5**                 | Cache, invalidation, `useInfiniteQuery` e `useQueries` (para watchlist).                     |
| Estado de cliente    | **Zustand v5 + persist**              | Stores enxutas (auth, watchlist, tema) sem boilerplate.                                      |
| Roteamento           | **TanStack Router v1** (file-based)   | Type-safety end-to-end, guards via `beforeLoad`, code-splitting automático.                  |
| Tabela               | **TanStack Table v8**                 | Diferencial pedido. Sort headless na watchlist.                                              |
| Formulário/validação | **React Hook Form + Zod**             | Validação declarativa, integração com RHF via `@hookform/resolvers`.                         |
| UI                   | **shadcn/ui + Tailwind**              | Componentes copy-paste, fáceis de customizar; Tailwind com paleta dark-first + accent âmbar. |
| HTTP                 | axios                                 | Interceptor central injeta `Authorization: Bearer <token>` e formata erros.                  |
| Testes               | Vitest + RTL + jsdom                  | Stack pedida; threshold de 80% configurado.                                                  |
| Toasts               | sonner                                | Padrão shadcn, leve.                                                                         |

---

## 2. Organização — Feature-Sliced Design (FSD)

```
src/
├── app/                # bootstrap, providers, estilos globais
│   ├── App.tsx
│   ├── providers/      # QueryClient, Theme, Router
│   └── styles/         # globals.css (tokens HSL para tema)
├── routes/             # file-based routes do TanStack Router
│   ├── __root.tsx
│   ├── login.tsx       # pública
│   ├── _authed.tsx     # layout + guard
│   ├── _authed.index.tsx
│   ├── _authed.watchlist.tsx
│   └── _authed.movie.$id.tsx
├── pages/              # composição de cada rota
│   ├── dashboard/
│   ├── login/
│   ├── movie-details/
│   └── watchlist/
├── widgets/            # blocos compostos (≥ 2 features)
│   ├── header/
│   ├── movie-grid/
│   └── watchlist-table/
├── features/           # interações isoladas
│   ├── auth/           # api + model (schema, store, hooks) + ui
│   ├── movie-search/
│   ├── movie-filters/
│   ├── theme-toggle/
│   ├── watchlist/      # store, hook de detalhes
│   └── watchlist-toggle/
├── entities/           # modelos de negócio + API + UI básica
│   ├── genre/
│   ├── movie/          # dto, mappers, hooks, MovieCard
│   └── user/
└── shared/             # infra reutilizável
    ├── api/            # axios + QueryClient
    ├── config/         # env validation via Zod
    ├── lib/            # utils, hooks, theme store, test-utils
    ├── types/
    └── ui/             # primitives shadcn (button, input, card, …)
```

### Por que FSD

- **Direção de imports**: `app → pages → widgets → features → entities → shared`. Não há imports "para cima" — fácil de reasonar sobre coupling.
- **Cada feature isolada** tem `api/`, `model/`, `ui/` opcionais. Substituir/remover uma feature não derruba as outras.
- **Entities** centralizam a tradução **DTO → domínio**. O resto do app nunca vê snake_case da TMDB.

---

## 3. Autenticação simulada

- **Schema (Zod)** em `features/auth/model/auth-schema.ts`: email válido + senha > 6 caracteres.
- **Fake login** (`features/auth/api/login-request.ts`): retorna `{ user, token }` após 600ms (`setTimeout`) com token UUID prefixado.
- **Store Zustand** (`features/auth/model/auth-store.ts`) com middleware `persist` (chave `cinedash:auth`, escopo: `user` e `token`).
- **`useLogin`** (mutation TanStack Query) chama o fake e popula a store no `onSuccess`.
- **`useLogout`** limpa a store **e** o cache do Query — evita vazar dados entre usuários.
- **Guarda de rota**: `routes/_authed.tsx` usa `beforeLoad` lendo `useAuthStore.getState()` (Zustand fora do React). Se não autenticado, joga `redirect({ to: '/login', search: { redirect: location.href } })`. `routes/login.tsx` faz o inverso (autenticado vai pra `/` ou `?redirect`).
- **Persistência ao refresh**: o `persist` do Zustand hidrata a store antes do primeiro render, então o `beforeLoad` já vê a sessão.

> Trade-off: o token "fake" é inseguro por design — está em `localStorage`, sem expiração. Em produção, usaríamos cookie httpOnly + refresh token. O desafio é claro que não há backend.

---

## 4. TanStack Query — estratégia de cache

- **Defaults** (`shared/api/query-client.ts`): `staleTime: 5min`, `gcTime: 30min`, `retry: 1`, sem refetch em foco. Reduz requests redundantes e mantém UX fluida.
- **Query keys hierárquicas** (`entities/movie/model/keys.ts`):

  ```ts
  movieKeys.all              -> ['movies']
  movieKeys.lists()          -> ['movies', 'list']
  movieKeys.discover(params) -> ['movies', 'list', 'discover', params]
  movieKeys.search(params)   -> ['movies', 'list', 'search',   params]
  movieKeys.detail(id)       -> ['movies', 'detail', id]
  movieKeys.credits(id)      -> ['movies', 'detail', id, 'credits']
  movieKeys.videos(id)       -> ['movies', 'detail', id, 'videos']
  ```

  Hierarquia permite **invalidations** dirigidas (ex.: `invalidateQueries({ queryKey: movieKeys.lists() })` derruba só listagens). Cada filtro vira parte da chave, então mudar gênero faz nova request mas mantém os antigos no cache.

- **Endpoint dinâmico**: `useMoviesInfinite` decide entre `/search/movie` e `/discover/movie` conforme `query` esteja preenchida. As chaves são distintas, então alternar não polui o cache.

- **`useInfiniteQuery`** com `getNextPageParam` na paginação; `IntersectionObserver` (`shared/lib/hooks/use-intersection-observer.ts`) dispara `fetchNextPage` quando o sentinel entra na viewport.

- **Watchlist**: `useQueries` com `combine` faz fan-out paralelo para buscar detalhes de cada filme. Cada query usa `movieKeys.detail(id)`, então a página de detalhes **reaproveita** o cache e abre instantânea.

---

## 5. Watchlist — decisão de armazenamento

**Decisão**: persistir **somente `{ id, addedAt }`** e refazer fetch dos detalhes via TanStack Query.

**Por quê** (vs. snapshot completo):

- Single source of truth permanece a TMDB — rating e dados não ficam desatualizados.
- `useQueries` em paralelo + cache do Query torna o "custo" praticamente zero após a primeira renderização.
- Storage menor; menos risco de migration ao mudar o modelo de `Movie`.

**Como é exposta**:

- Store: `useWatchlistStore` (`features/watchlist/model/watchlist-store.ts`) — actions `add/remove/toggle/clear`, selectors `selectIsInWatchlist`, `selectWatchlistIds`.
- Hook composto: `useWatchlistMovies()` — devolve `rows: { movieId, addedAt, movie }[]`, `isLoading`, `isError`, `errors[]`.
- UI: `widgets/watchlist-table/WatchlistTable.tsx` usa **TanStack Table** com colunas sort-enabled (`title`, `genres`, `rating`).

---

## 6. Tema (dark/light)

- Store dedicada (`shared/lib/theme-store.ts`) com persist (`cinedash:theme`), default `dark`.
- `app/providers/ThemeProvider.tsx` aplica a classe no `<html>` via `useEffect`.
- Tokens HSL em `globals.css` para `:root` e `.dark`. Paleta custom dark-first com **accent âmbar** (HSL 38° 92%).

---

## 7. Tratamento de erros e loading

- **ErrorBoundary global** em `AppProviders`.
- **Skeletons** em todos os fetches (grid, tabela, detalhes, elenco, trailer).
- **EmptyState** reutilizável em três cenários: lista vazia, erro de fetch, filme inválido.
- **Toasts** (sonner) em ações que mudam estado: login, add/remove watchlist.
- O interceptor do axios traduz `error.response.data.status_message` da TMDB para `error.message`, padronizando o que chega no UI.

---

## 8. Testes

- **16 arquivos / 56 testes**. Coverage global ≈ **91% lines / 84% functions / 89% branches** (acima do threshold de 80% configurado em `vite.config.ts`).
- **Unit**: schemas (Zod), stores (Zustand), mappers DTO→domínio, hook `useDebounce`, helpers (`makeUserFromEmail`).
- **Integration**: `LoginForm` (RHF + Zod + mutation), `WatchlistToggle` (Zustand + toast), `MovieFilters` (com `useGenres` mockado), `useWatchlistMovies` (com `fetchMovieDetails` mockado), `useGenres`/`useGenreMap`.
- **Exclusões deliberadas** do coverage (em `vite.config.ts`): rotas (file-based, geradas), `app/` (providers), `pages/widgets` (composição puramente visual, valor é testar suas features), shared/ui (primitives shadcn), `dto.ts` (interfaces puras), `routeTree.gen.ts` (gerado).
- **Mocks**: `IntersectionObserver` é stub global no `vitest.setup.ts`; `localStorage` é limpo entre testes.
- **sonner**: mockado nos testes que disparam toast para inspecionar chamadas.

---

## 9. Decisões deixadas em aberto

- **URL state dos filtros**: por simplicidade, filtros e busca vivem em `useState` na `DashboardPage`. URL state via `validateSearch` do TanStack Router seria o próximo passo (compartilhamento de link).
- **MSW**: para integration tests mais "end-to-end" do dashboard, MSW seria ideal. Hoje, mocks via `vi.mock` cobrem a camada API.
- **Acessibilidade**: foco visível, `aria-pressed`, `aria-sort`, `aria-invalid` e roles estão presentes nos elementos críticos. Auditoria com axe-core ficou fora do escopo.
- **PWA / Service Worker**: fora do escopo.
