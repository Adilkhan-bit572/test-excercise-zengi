# Nail Salon CRM — Frontend

React + TypeScript + Vite SPA for managing salon appointments.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **TanStack Router** — file-based routing with type-safe route generation
- **TanStack Query** — server state
- **Tailwind CSS v4** + **shadcn/ui** (base-nova / base-ui primitives)
- **Hey API** — generated, typed API client (axios runtime)

## Getting started

```bash
pnpm install
cp .env.example .env   # adjust VITE_API_BASE_URL if needed
pnpm dev               # http://localhost:3000
```

| Script         | Description                                              |
| -------------- | -------------------------------------------------------- |
| `pnpm dev`     | Start the dev server (generates `routeTree.gen.ts`)      |
| `pnpm build`   | Type-check (`tsc -b`) and build for production           |
| `pnpm lint`    | Run ESLint                                               |
| `pnpm gen-cli` | Generate the Hey API client into `src/client` (see below) |

## Project structure

```
src/
  api/         HTTP client (axios), QueryClient factory, API wrappers
  components/
    common/    Shared building blocks (PageHeader, Placeholder, LoadingScreen)
    ui/        shadcn/ui primitives
  features/    Feature-based modules (auth/ — context, hooks, JWT helpers)
  hooks/       Reusable hooks (useIsMobile)
  layouts/     App shell (DashboardLayout, Header, SidebarNav, nav config)
  lib/         Config, utils, token storage, router-context type
  routes/      File-based routes (TanStack Router)
  app.tsx      Provider composition (QueryClient + Auth + Router)
  router.tsx   Router instance + typed registration
```

Routes (`/login` is public; everything else is wrapped by `_authenticated` and
requires a valid session; `/users` is admin-only):

```
/            → redirects to /dashboard
/login
/dashboard   (_authenticated)
/appointments
/clients
/users       (admin-only)
/profile
```

## Authentication

- `AuthProvider` (`features/auth`) owns the JWT lifecycle, persists the token in
  `localStorage`, and exposes `useAuth()` (`isAuthenticated`, `isAdmin`,
  `isMaster`, `login`, `logout`).
- Login uses the generated SDK (`loginAccessToken…`) via React Hook Form + Zod
  (`routes/login.tsx`).
- The generated client is configured once in `src/api/client.ts`: backend origin
  as base URL, bearer token resolved per request from storage, and 401 →
  `auth:unauthorized` event (which clears the session).
- The current user (and role) is server state loaded with TanStack Query; on a
  hard refresh the app shows a loading screen until the session is restored
  (`isBootstrapping`), so route guards read a settled auth state.
- Route guards live in `beforeLoad`: `_authenticated` redirects anonymous users
  to `/login` (preserving the intended destination via `?redirect=`); `/login`
  redirects authenticated users to `/dashboard`; `/users` requires `auth.isAdmin`
  and otherwise redirects to `/dashboard`.

> **Backend note — role derivation:** the API exposes no current-user endpoint
> and the JWT carries only the user id (no role). `features/auth/queries.ts`
> derives the role from the admin-only `GET /users/{id}`: a `200` means the
> caller is an **admin** (and yields their full profile), a `403` means a
> **master**. Tokens are checked for expiry client-side first, so a 403 reliably
> means "valid token, not an admin". If the backend later adds `GET /users/me`,
> swap it in at that single seam.

## API client

`pnpm gen-cli` regenerates the typed Hey API client into `src/client` from the
running backend's OpenAPI schema. `src/api/client.ts` configures that client once
at startup (base URL, bearer auth, 401 handling); feature code calls the generated
SDK functions directly and wraps server state in TanStack Query.

> **Base URL:** the backend double-mounts its `/api/v1` prefix, so the generated
> SDK paths are `/api/v1/api/v1/...`. `VITE_API_BASE_URL` must therefore be the
> bare **origin** (e.g. `http://127.0.0.1:8080`), not include `/api/v1`.
