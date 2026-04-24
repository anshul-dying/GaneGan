# Project Overview: Full-Stack Music Player

This project is a modern, full-stack music player application inspired by Spotify. It features a Next.js frontend and a Node.js/Express backend, utilizing a third-party API for music data and a PostgreSQL database for user-specific features like liked songs and playlists.

## Technology Stack

### Frontend
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **State Management:** Zustand (for authentication and player state)
- **Data Fetching:** TanStack Query (React Query) & Axios
- **Icons:** Lucide React
- **API Wrapper:** Interacts with `https://saavn.sumit.co/api` (JioSaavn API wrapper)

### Backend
- **Runtime:** Node.js (TypeScript)
- **Framework:** Express.js
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT) & Bcrypt for password hashing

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
3. Create a `.env` file based on `.env.example` (if available) or add:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/music_player"
   JWT_SECRET="your_secret_key"
   PORT=5000
   ```
4. Run Prisma migrations: `npx prisma migrate dev`.
5. Start development server: `npm run dev`.

### Frontend Setup
1. Navigate to `frontend/`.
2. Install dependencies: `npm install`.
3. Start development server: `npm run dev`.
4. The app will be available at `http://localhost:3000`.

## Development Conventions

- **State Management:** Use Zustand for global UI state (player controls, auth). Use TanStack Query for server state/data fetching.
- **Styling:** Prefer Tailwind CSS for all styling. Follow the "Zinc" color palette for a dark theme.
- **Backend API:** All backend routes should be prefixed with `/api`. Protected routes must use the `authenticate` middleware.
- **TypeScript:** Strict typing is encouraged across the codebase.
- **Audio Playback:** Managed via the `usePlayerStore` and the `<Player />` component using the HTML5 Audio API.
