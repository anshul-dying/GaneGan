# Project Overview: Full-Stack Music Player (Turborepo)

Spotify-inspired music player. Monorepo via Turborepo. Next.js frontend, Node.js/Express backend. Use Saavn API, PostgreSQL for user features.

## Technology Stack

### Frontend
- Framework: Next.js (App Router, TypeScript)
- Styling: Tailwind CSS (v4)
- State: Zustand (auth, player)
- Data: TanStack Query & Axios
- Icons: Lucide React

### Backend
- Runtime: Node.js (TypeScript)
- Framework: Express.js
- ORM: Prisma
- DB: PostgreSQL
- Auth: JWT & Bcrypt

## Project Structure

```text
├── apps/
│   ├── api/                # Express server
│   └── web/                # Next.js application
├── packages/
│   ├── contracts/          # Shared types and Zod schemas
│   ├── db/                 # Prisma schema and client
│   ├── ui/                 # Shared React components
│   ├── eslint-config/      # Shared linting config
│   └── typescript-config/  # Shared TS configs
├── package.json            # Workspace root
└── turbo.json              # Turbo pipeline config
```

## Building and Running

### Prerequisites
- Node.js (v18+)
- PostgreSQL

### Setup
1. `npm install` in root.
2. `apps/api/.env`:
   ```env
   DATABASE_URL="..."
   JWT_SECRET="..."
   PORT=5001
   ```
3. `apps/web/.env.local`:
   ```env
   NEXT_PUBLIC_SAAVN_API="..."
   NEXT_PUBLIC_BACKEND_API="http://localhost:5001/api"
   ```

### Commands
- Dev: `npx turbo run dev`
- Build: `npx turbo run build`
- Test: `npx turbo run test`
- Lint: `npx turbo run lint`

## Development Conventions

- State: Zustand global UI, TanStack Query server state.
- Styling: Tailwind CSS. Zinc palette, dark theme.
- API: `/api` prefix. `authenticate` middleware for protected routes.
- TS: Strict typing.
- Audio: `usePlayerStore` + `<Player />`, HTML5 Audio API.

## Recent Fixes

- Playlists: Sidebar/Library cards link to `/playlist/[id]`.
- Data: API detect UUID for local playlists. Fetch backend + Saavn details.
- UI: `SongCard` fully clickable. `CreatePlaylistModal` extracted. Sidebar show real playlists.
- Tests: Lucide mocks fixed. `SongCard` test updated.
