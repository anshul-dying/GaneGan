# Copilot Instructions for this Repository

## Build, test, and lint commands

This repository has two separate Node/TypeScript apps (`frontend/` and `backend/`), each with its own `package.json`.

| Area | Command | Notes |
| --- | --- | --- |
| Frontend dev | `cd frontend && npm run dev` | Next.js app (App Router) on port 3000 by default |
| Frontend build | `cd frontend && npm run build` | Production build |
| Frontend start | `cd frontend && npm run start` | Runs built app |
| Frontend lint | `cd frontend && npm run lint` | ESLint (Next + TS config) |
| Frontend tests | _Not configured_ | No `test` script or test runner config present |
| Backend dev | `cd backend && npm run dev` | `nodemon` + `ts-node` watching `src/**/*.ts` |
| Backend build | `cd backend && npm run build` | TypeScript compile to `dist/` |
| Backend start | `cd backend && npm run start` | Runs `dist/index.js` |
| Backend tests | `cd backend && npm test` | Placeholder script that currently exits with error |
| Single test execution | _Not available_ | No project test framework/single-test command is configured yet |

## High-level architecture

- The frontend (`frontend/src`) is a Next.js 16 App Router app with a persistent shell in `src/app/layout.tsx` that always renders `Sidebar` + fixed `Player`, and wraps children in React Query via `src/components/Providers.tsx`.
- Music discovery/search data is fetched **directly from the public JioSaavn API** in `frontend/src/lib/api.ts` using Axios, and consumed through TanStack React Query in pages like `src/app/page.tsx` and `src/app/search/page.tsx`.
- Playback state is centralized in Zustand (`src/store/usePlayerStore.ts`) and consumed by `SongCard` + `Player` components; queue/index/current track behavior is driven from this store.
- Auth state is also in Zustand with persistence (`src/store/useAuthStore.ts`), while login/register pages call backend auth via `NEXT_PUBLIC_BACKEND_API` (e.g. `http://localhost:5002/api/auth/...` in local dev).
- The backend (`backend/src`) is an Express API with route split:
  - `auth.routes.ts` (`/api/auth/*`) for register/login
  - `user.routes.ts` (`/api/user/*`) behind JWT middleware for likes/playlists
- Backend persistence uses Prisma + PostgreSQL (`backend/prisma/schema.prisma`). The DB stores users, liked songs, playlists, and playlist-song associations keyed by JioSaavn IDs (the song catalog itself remains external).

## Key conventions for contributors and Copilot

- Follow the existing layering on the backend: **routes -> controllers -> Prisma lib**, with auth enforcement applied at router level (`router.use(authenticate)` in `user.routes.ts`).
- Protected controller handlers type requests as `AuthRequest` and read `req.userId`; preserve this pattern when adding protected endpoints.
- Frontend path alias `@/*` maps to `frontend/src/*` (from `frontend/tsconfig.json`); prefer alias imports over deep relative paths.
- Client components that use hooks/state must keep `'use client';` at top (common in `src/app/*` pages and interactive components).
- JioSaavn payload handling expects arrays for `image` and `downloadUrl`; current code usually uses the last item and falls back between `link`/`url`. Keep this compatibility behavior when normalizing media objects.
- `next.config.ts` explicitly whitelists remote image domains (`c.saavncdn.com`, `c.sop.saavncdn.com`). If new art/image hosts are introduced, update `images.remotePatterns`.
- Existing AI guidance in `frontend/AGENTS.md` applies: this repo uses a newer Next.js where APIs/conventions may differ from older defaults; consult local Next docs in `node_modules/next/dist/docs/` when framework behavior is unclear.
