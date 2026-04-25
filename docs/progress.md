# Project Progress: Full-Stack Music Player

**Date:** April 25, 2026  
**Status:** Functional Prototype (Streaming + User Library)

## 🚀 Implemented Features

### 1. Music Discovery & Playback
- **Global Search:** Multi-category search (Songs, Albums, Playlists, Artists) using the JioSaavn API.
- **Enriched Song Data:** Specialized mapping to ensure playback metadata (download URLs) is fetched correctly.
- **Modern Music Player:**
  - Play/Pause, Next/Previous controls.
  - Interactive progress bar with seeking.
  - Volume control with visual feedback.
  - Auto-load and explicit track lifecycle management to prevent "0:00" duration bugs.
- **Genre Browsing:** Visual genre cards on the search page with stable, non-mismatching styles.

### 2. User Authentication
- **Backend Auth:** Secure Registration and Login endpoints using Node.js, Express, and Prisma.
- **Security:** Password hashing with `bcryptjs` and session management via JWT.
- **Frontend Integration:**
  - Dedicated Login and Register pages.
  - Global `useAuthStore` (Zustand) with persistence to keep users logged in.
  - `NEXT_PUBLIC_BACKEND_API` in `frontend/.env.local` points the client at the Express API (e.g. `http://localhost:5002/api` in local dev).

### 3. Personal Library (Liked Songs)
- **Like/Unlike Logic:** Ability to "Heart" songs directly from the player.
- **Backend Sync:** Liked songs are persisted in the PostgreSQL database.
- **Real-time UI:** The heart icon dynamically updates (green/filled) based on the user's library.
- **Liked songs page:** Route `/liked` lists liked tracks in order; each id is resolved via the public Saavn API (`getSongDetails`) so the grid can reuse `SongCard` and the player queue. Failed lookups are skipped with a small footer message.
- **Likes = songs only:** The player heart and backend `LikedSong` rows are for **track** ids. Search **album / playlist / artist** hits use a separate card that loads real tracks from the API (e.g. album `songs` list) into the queue so the heart only applies to `type: song` playback. No liked-album or saved-playlist model in this MVP.
- **Stale likes:** If Saavn no longer returns a stored id, `/liked` shows a dashed “Not in catalog” card for that id with **Remove** (same as unlike).
- **Library overview:** The Library home card shows the live like count from `useLibraryStore`.
- **Efficiency:** Library state is managed via `useLibraryStore` and refreshed when you open the Library or Liked page.

---

## 🛠 Technical Infrastructure

### Local development
- **Backend:** `cd backend && npm install && npx prisma migrate dev && npm run dev` — serves HTTP on **port 5002** by default (`PORT` in `backend/.env`).
- **Frontend:** `cd frontend && npm install && npm run dev` — **http://localhost:3000** (loads `frontend/.env.local`).
- **CORS / ports:** The API must match what the browser calls. Set `NEXT_PUBLIC_BACKEND_API=http://localhost:5002/api` in `frontend/.env.local` to match `PORT` in `backend/.env`, then restart both dev servers after any change.
- **macOS gotcha:** Port **5000** is often taken by system services (e.g. AirPlay Receiver). Port **5001** on `127.0.0.1` may be used by **Docker** (e.g. registry) while the Node server listens on IPv6 only — the browser can hit the wrong process and show a bogus “CORS” error. The project standard is **5002** for the API to avoid that collision.

### Environment Configuration
- **Frontend** (`frontend/.env.local`): public vars only, e.g. `NEXT_PUBLIC_SAAVN_API`, `NEXT_PUBLIC_BACKEND_API`.
- **Backend** (`backend/.env`): `PORT`, `DATABASE_URL`, `DIRECT_URL` (Prisma), `JWT_SECRET` — never commit real secrets; copy pattern from team/docs when onboarding.
- `NEXT_PUBLIC_SAAVN_API`: External JioSaavn-style API base URL.
- `NEXT_PUBLIC_BACKEND_API`: Base URL for auth and user API calls (trailing path is `.../api`; client code appends `/auth/...` or `/user/...`).

### Database Schema (Prisma)
- `User`: Profile and credentials.
- `LikedSong`: Unique mapping of `userId` and `saavnId`.
- `Playlist` & `PlaylistSong`: Prepared models for upcoming playlist features.

### Testing Suite (Vitest)
- **Backend:** 
  - `auth.test.ts`: Validates registration and login flows.
  - `user.test.ts`: Validates the Liked Songs logic.
- **Frontend:**
  - `playerStore.test.ts`: Ensures core playback logic is sound.
  - `SongCard.test.tsx`: Verifies UI rendering and interaction.
  - **Setup:** Configured JSDOM, React Testing Library, and specialized mocks for `next/image`.

---

## 🚧 Next Steps & Roadmap

1. **Shuffle & Repeat:** Implement randomization and looping logic in the player store.
2. **Playlist Management:** Complete the UI for creating and managing custom playlists.
3. **Library polish:** (Liked list shipped at `/liked`.) Add richer library layout, playlist creation UI, and filters.
4. **Volume Persistence:** Save user volume settings to `localStorage`.
5. **UI Polish:** Add skeleton loaders for searching and trending sections.
