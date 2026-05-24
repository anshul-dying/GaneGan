# RIZZIFY: Engineering Roadmap & Future Plans

This document provides a comprehensive overview of the current operational state of the **RIZZIFY** monorepo, followed by detailed architectural plans for key features prioritized for subsequent development.

---

## 📊 Current System Capabilities

### 1. Robust Infrastructure & Quality Assurance
* **All Tests Passing**: A comprehensive Vitest test suite is active across both the frontend (`apps/web`) and backend (`apps/api`), covering core stores, user operations, schemas, and UI components.
* **IndexedDB Cache Management**: Synced lyrics are automatically cached client-side in the browser using version-controlled IndexedDB with custom validation rules and auto-invalidation schemas.
* **Next.js Global Optimization**: Zero-overhead CDN image streaming with custom configuration to prevent Vercel Image Transformation limit exhaustion.

### 2. Personalized Discovery
* **Onboarding Synthesis**: A Postgres database-backed onboarding personalization mechanism allowing users to select visual genres, moods, preferred languages, and favorite artists.
* **Targeted Recommendations**: A personal taste feed compiled dynamically using language preferences and artist selections configured during onboarding.

### 3. Audio & Aesthetic Experience
* **Cinematic Visualizers**: Dual-channel frequency analyzers, interactive circular visualizers, and atmospheric blurred backdrops responsive to real-time Web Audio API analysis.
* **Deep-Linked URL Syncing**: Bi-directional URL state synchronization for search, active playlist items, album pagination, and authorization return callbacks.

---

## 🚀 Key Next Steps & Implementation Blueprints

We have mapped out four high-value modules ready for design and integration:

### 1. Complete Artist Profiles & Discography Routing
Ensure clicking artist names on all components (e.g. `SongCard`, `MiniVisualizer`, `Player`, `Queue`, search page) routes users smoothly to the correct verified or standard artist page `/artist/[id]`, displaying their full discography, bio, monthly listeners, and top tracks.

#### Technical Details & Affected Files
* **Routing Logic**: `apps/web/src/components/SongCard.tsx`, `apps/web/src/components/player/MiniVisualizer.tsx`, and standard queues.
* **Artist Page**: Refined UI inside `apps/web/src/app/artist/[id]/page.tsx` utilizing dynamic artist metadata matching fetched via JioSaavn endpoints.
* **Visual Polish**: Verified artist badges and follower analytics mapping.

---

### 2. Advanced AI Recommendations: Content-Based Filtering
Implement a content-based similar song recommender that computes track-to-track similarity using metadata (genres, languages, artists) and cosine similarity of audio feature vectors.

#### Technical Details & Affected Files
* **Data Pipelines**: Extrapolate metadata from the Saavn API to formulate low-dimensional content vectors.
* **Matching Engine**: Create utility functions for cosine similarity checks inside the backend:
  * `apps/api/src/utils/similarity.ts`
* **API Endpoints**: Add recommendation endpoint `/api/songs/:id/similar` under `apps/api/src/routes/user.routes.ts`.
* **Frontend Integration**: Display "More Like This" shelves below player views and album tracklists.

---

### 3. Floating "Dynamic Island" Player Capsule (UI/UX Plan)
Refactor the classic pinned edge-to-edge rectangular player bar into an elegant, floating glassmorphic **capsule deck** positioned above the layout with floating offsets.

#### Technical Details & Affected Files
* **Design Pattern**: Glassmorphic frosted panel styling:
  * `backdrop-blur-xl bg-zinc-900/85 border border-zinc-800/60 shadow-2xl`
* **Affected Components**:
  * `apps/web/src/components/Player.tsx`
  * `apps/web/src/components/AppShell.tsx` (adjust absolute padding/offsets for scroll boundaries)
* **Progress Neon Traces**: Incorporate progress-reactive glowing border-top or backdrop-neon gradient tracks.

---

### 4. Express Server Hardening & Zod Contracts Enforcements
Harden the Express API endpoints from request spamming and enforce shared contracts Zod schemas strictly on all incoming payloads.

#### Technical Details & Affected Files
* **Rate Limiting**: Integrate `express-rate-limit` as global and route-specific middleware inside `apps/api/src/index.ts`.
* **Body Validations**: Map Zod schemas from `@repo/contracts` inside routes:
  * `apps/api/src/routes/auth.routes.ts`
  * `apps/api/src/routes/user.routes.ts`
* **Error Handling**: Integrate express-wide Zod validation error catchers to return clean JSON validation arrays to the client.
