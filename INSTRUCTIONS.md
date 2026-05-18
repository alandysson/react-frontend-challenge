# CineDash — Instruções

Projeto escolhido: **Opção A — CineDash (Filmes)**.

Dashboard de curadoria de filmes consumindo a [TMDB API v3](https://developer.themoviedb.org/docs) (autenticada via token v4), com listagem, busca com debounce, filtros, watchlist persistida, página de detalhes (sinopse, elenco, trailer) e autenticação simulada.

---

## Pré-requisitos

- **Node.js 20+** (testado com `v20.19.4`)
- **npm 10+**
- Uma conta gratuita no [TMDB](https://www.themoviedb.org/) para obter o **Read Access Token (v4)**

---

## Setup

```bash
# 1) Instalar dependências
npm install

# 2) Copiar o template de variáveis de ambiente
cp .env.example .env

# 3) Editar .env e colar seu token TMDB v4
#    VITE_TMDB_TOKEN=eyJhbGciOiJIUzI1NiJ9...
```

> O token é o **API Read Access Token (v4)** disponível em https://www.themoviedb.org/settings/api. Ele é enviado como `Authorization: Bearer ...` em todas as requisições.

### Variáveis de ambiente

| Variável                   | Obrigatória | Default                              |
| -------------------------- | ----------- | ------------------------------------ |
| `VITE_TMDB_TOKEN`          | Sim         | —                                    |
| `VITE_TMDB_BASE_URL`       | Não         | `https://api.themoviedb.org/3`       |
| `VITE_TMDB_IMAGE_BASE_URL` | Não         | `https://image.tmdb.org/t/p`         |

---

## Scripts

| Script                  | O que faz                                                            |
| ----------------------- | -------------------------------------------------------------------- |
| `npm run dev`           | Inicia o Vite em modo desenvolvimento (`http://localhost:5173`)      |
| `npm run build`         | Gera o `routeTree.gen.ts`, roda `tsc` (typecheck) e empacota com Vite |
| `npm run preview`       | Sobe um servidor estático em cima do build                           |
| `npm run lint`          | ESLint flat config (TypeScript + React Hooks + React Refresh)        |
| `npm run format`        | Prettier (com plugin de Tailwind)                                    |
| `npm run typecheck`     | Apenas `tsc -b --noEmit`                                             |
| `npm run test`          | Vitest em modo watch                                                 |
| `npm run test:run`      | Vitest em modo single-run                                            |
| `npm run test:coverage` | Vitest com cobertura V8 (threshold de 80%)                           |
| `npm run routes:generate` | Regenera `src/routeTree.gen.ts` (já é chamado pelo build)          |

---

## Login (simulado)

Não há backend real. Qualquer email válido + senha com **mais de 6 caracteres** entra. O usuário e o token gerado ficam em `localStorage` (`cinedash:auth`) e a sessão sobrevive ao refresh.

Exemplos:

- `curador@cinedash.app` / `segura123`
- `alan.dev@x.com` / `senha1234`

---

## Estrutura de URLs

| Rota              | Descrição                                  | Auth |
| ----------------- | ------------------------------------------ | ---- |
| `/login`          | Tela de login                              | —    |
| `/`               | Dashboard de descoberta                    | ✅   |
| `/watchlist`     | Tabela da watchlist com ordenação          | ✅   |
| `/movie/$id`      | Detalhes do filme                          | ✅   |

Rotas autenticadas são protegidas por `beforeLoad` no layout `_authed`. Acesso sem token redireciona para `/login?redirect=<href>`.

---

## Observações

- O token TMDB **não é commitado**. Sem ele, o app sobe mas as requisições falham com 401.
- O cache do TanStack Query é limpo no logout (`useLogout`).
- Persistência: `cinedash:auth`, `cinedash:watchlist` e `cinedash:theme` no `localStorage`.
