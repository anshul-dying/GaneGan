# Project Overview: Full-Stack Music Player (Turborepo)

Modern full-stack music player, Spotify inspired. Monorepo managed by Turborepo. Next.js frontend, Node.js/Express backend. Uses third-party API for music, PostgreSQL for user features (liked songs, playlists).

## Technology Stack

### Frontend
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS (v4)
- **State Management:** Zustand (auth, player state)
- **Data Fetching:** TanStack Query (React Query) & Axios
- **Icons:** Lucide React

### Backend
- **Runtime:** Node.js (TypeScript)
- **Framework:** Express.js
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT) & Bcrypt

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
- PostgreSQL database

### Setup
1. Run `npm install` in root.
2. Create `apps/api/.env` (see `package-lock.json` or existing `.env` for vars):
   ```env
   DATABASE_URL="..."
   JWT_SECRET="..."
   PORT=5001
   ```
3. Create `apps/web/.env.local`:
   ```env
   NEXT_PUBLIC_SAAVN_API="..."
   NEXT_PUBLIC_BACKEND_API="http://localhost:5001/api"
   ```

### Commands
- **Dev:** `npx turbo run dev`
- **Build:** `npx turbo run build`
- **Test:** `npx turbo run test`
- **Lint:** `npx turbo run lint`

## Development Conventions

- **State Management:** Zustand for global UI state (player, auth). TanStack Query for server state.
- **Styling:** Tailwind CSS. "Zinc" palette, dark theme.
- **Backend API:** Routes prefix `/api`. Protected routes use `authenticate` middleware.
- **TypeScript:** Strict typing encouraged.
- **Audio Playback:** `usePlayerStore` and `<Player />` component, HTML5 Audio API.

## Recent Fixes

- **Playlist Navigation:** Sidebar and Library cards now link to `/playlist/[id]`.
- **Data Loading:** API client detect UUID for local playlists. Fetch from backend + bulk Saavn song details.
- **UI/UX:** SongCard entire card clickable. CreatePlaylistModal extracted for reuse. Sidebar show real user playlists.
- **Testing:** Fixed Lucide icon mocks. SongCard click test updated.
