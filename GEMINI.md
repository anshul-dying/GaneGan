# Project Overview: Full-Stack Music Player

Modern full-stack music player, Spotify inspired. Next.js frontend, Node.js/Express backend. Uses third-party API for music, PostgreSQL for user features (liked songs, playlists).

## Technology Stack

### Frontend
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **State Management:** Zustand (auth, player state)
- **Data Fetching:** TanStack Query (React Query) & Axios
- **Icons:** Lucide React
- **API Wrapper:** Interacts with `https://saavn.sumit.co/api` (JioSaavn API wrapper)

### Backend
- **Runtime:** Node.js (TypeScript)
- **Framework:** Express.js
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT) & Bcrypt

## Project Structure

```text
├── backend/                # Express server
│   ├── prisma/             # Database schema and migrations
│   ├── src/
│   │   ├── controllers/    # API route handlers
│   │   ├── lib/            # Shared utilities (Prisma client)
│   │   ├── middlewares/    # Express middlewares (Auth)
│   │   ├── routes/         # API route definitions
│   │   └── index.ts        # Entry point
│   └── package.json
└── frontend/               # Next.js application
    ├── src/
    │   ├── app/            # Next.js App Router pages
    │   ├── components/     # React components (Player, Sidebar, etc.)
    │   ├── lib/            # API client and utilities
    │   ├── store/          # Zustand state stores
    │   └── globals.css     # Global styles
    └── package.json
```

## Building and Running

### Prerequisites
- Node.js (v18+)
- PostgreSQL database

### Backend Setup
1. Navigate to `backend/`.
2. Install dependencies: `npm install`.
3. Create `.env` based on `.env.example` or add:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/music_player"
   JWT_SECRET="your_secret_key"
   PORT=5002
   ```
4. Run Prisma migrations: `npx prisma migrate dev`.
5. Start development server: `npm run dev`.

### Frontend Setup
1. Navigate to `frontend/`.
2. Install dependencies: `npm install`.
3. Start development server: `npm run dev`.
4. App at `http://localhost:3000`.

## Development Conventions

- **State Management:** Zustand for global UI state (player, auth). TanStack Query for server state.
- **Styling:** Tailwind CSS. "Zinc" palette, dark theme.
- **Backend API:** Routes prefix `/api`. Protected routes use `authenticate` middleware.
- **TypeScript:** Strict typing encouraged.
- **Audio Playback:** `usePlayerStore` and `<Player />` component, HTML5 Audio API.
