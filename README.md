# Rizzify Music Player

Rizzify is a Spotify-inspired, full-stack music streaming web application built on a highly scalable, enterprise-grade monorepo architecture. Using Next.js for the frontend, Express for the backend, and PostgreSQL for persisting user configurations and libraries, it leverages the JioSaavn API to deliver a rich discovery experience and high-fidelity audio playback.

## Project Overview

Rizzify demonstrates modern full-stack web development patterns within a monorepo structure powered by Turborepo. By dividing business concerns into specialized applications and shared packages, the project achieves end-to-end type safety, fast build times via task caching, and highly reusable design assets.

## Technology Stack

### Frontend
* Framework: Next.js (App Router, TypeScript)
* Styling: Tailwind CSS (v4) with custom PostCSS processing
* State Management: Zustand (persisted state for authentication and playback queue)
* Data Fetching: TanStack Query (React Query) and Axios
* Components: Shared atomic UI component library

### Backend
* Runtime: Node.js (TypeScript)
* Framework: Express.js (Express v5)
* Database ORM: Prisma ORM
* Database Engine: PostgreSQL
* Security: JSON Web Tokens (JWT) and BcryptJS for password hashing
* Rate Limiting: express-rate-limit

### Infrastructure and Dev Tools
* Build Tooling: Turborepo for pipeline task management
* Testing: Vitest and React Testing Library
* Linting: ESLint with shared monorepo configurations
* Target Runtime: TypeScript (strict compiler rules)

## Project Structure

The codebase is organized into independent applications (apps) and shared packages (packages) managed via npm workspaces:

```text
music-player/
├── apps/
│   ├── web/                 # User-facing Next.js application
│   └── api/                 # Express.js REST API
├── packages/
│   ├── db/                  # Prisma schema, migrations, and generated client
│   ├── contracts/           # Shared Zod validation schemas and TypeScript types
│   ├── ui/                  # Shared React component library (Button, Card, etc.)
│   └── config/              # Centralized configuration packages
│       ├── eslint-config/   # Linting configurations for Next.js and Node.js
│       └── typescript-config/ # Extensible tsconfig.json templates
├── package.json             # Workspace root config
└── turbo.json               # Turborepo task pipeline config
```

### Module Descriptions

* **apps/web**: Next.js App Router application providing the visual interface. Integrates the audio engine with Zustand, triggers calls to the Saavn API, and executes client side API interactions.
* **apps/api**: REST API that coordinates JWT-based authentication, user account workflows, liked songs registration, and custom playlist creation.
* **packages/db**: Houses the central `schema.prisma` file, database migrations, and exposes a singleton Prisma Client instance for the entire workspace.
* **packages/contracts**: The interface contract between the frontend and the backend. It contains Zod schemas that validate incoming server requests and enforce shared TypeScript type definitions.
* **packages/ui**: A standalone React design system library. Exports performance-optimized component shells styled using Tailwind CSS v4.
* **packages/config**: Contains shared build configs to ensure uniform linting, formatting, and compiling standards across the entire stack.

## Core Features

### 1. Music Discovery and Playback
* Global Search: Instant queries against the JioSaavn API to extract multi-category results including songs, albums, and artists.
* Advanced Audio Player: Feature-rich HTML5 audio player supporting Play, Pause, Track Skip, Seek, Volume scaling, Shuffle, and Repeat.
* Volume Persistence: Automatically caches and recovers user volume settings across sessions via browser localStorage.

### 2. User Authentication and Sessions
* Secure Signup and Login: JWT-backed session issuance with password hashing via BcryptJS.
* Route Guarding: Middlewares automatically handle unauthorized access, redirecting guest users to authentication templates.

### 3. Personal Library and Playlists
* Liked Songs: Hearting tracks persists them in the PostgreSQL database under the user profile, rendering dynamically at `/liked`.
* Playlist Management: Users can create, view, add songs to, and delete custom playlists.
* Smart Metadata Fetching: Synchronizes data across internal PostgreSQL records and external Saavn details to build playlist indexes.

### 4. Custom Onboarding Setup
* Tailored Discoveries: Collects preferences across preferred languages, favorite artists, genres, and mood profiles.

## Database Model (Prisma)

The relational schema represents relational structures for custom libraries, playlists, and preference frameworks:

* **User**: Stores email, password, name, languages, and favorite artist strings.
* **Playlist**: Tracks user-created custom audio folders with a direct user relation.
* **LikedSong**: Links a User ID to a specific Saavn track ID to establish liked song registers.
* **PlaylistSong**: Resolves many-to-many associations between custom Playlists and Saavn track IDs.
* **OnboardingLanguage, OnboardingArtist, OnboardingGenre, OnboardingMood**: Static dictionary tables that power the user onboarding configuration step.

## Shared Contracts Specification

To preserve end-to-end type safety, the `@repo/contracts` package defines Zod schemas which the API uses for middleware validation, and the web application uses to type input payloads:

* `RegisterSchema`: Validates fields for email, password (minimum 6 characters), and name.
* `LoginSchema`: Standardizes authentication requests.
* `LikeSongSchema`: Validates Saavn song IDs targeted for library liking.
* `CreatePlaylistSchema`: Enforces rules for new playlist definitions.
* `UpdateProfileSchema`: Handles optional profile adjustments.
* `UpdatePasswordSchema`: Requires existing and new passwords.
* `AddSongToPlaylistSchema`: Governs adding a track to a specific playlist.

## Visual Design and Styling

Rizzify adopts a premium, glassmorphic visual aesthetic styled strictly using Tailwind CSS v4 tokens and core CSS rules:

* Pure Cyber-Dark Theme: Pinned to absolute dark shades (deep zinc bases like `#09090b` and `#020202`).
* Glassmorphism Effects: Frosted translucent overlays rendered via `backdrop-blur-xl bg-zinc-950/65` classes.
* Neon Vibrancy Accentuation: Interactive states are highlighted using neon emerald (`#10b981`) and neon cyan (`#22d3ee`) hues.
* Floating Capsule Player: The playback console floats as a capsule deck above standard layout constraints, featuring a progress bar that acts as a visual accent line.
* Ambient Shifting Mesh Gradients: Implements a hardware-accelerated animated radial mesh background (`meshGlow` keyframes) shifting between violet, jade, and dark cyan to convey depth without visual stutter.
* Parallax Card Mechanics: Graphic items scale dynamically and elevate on hover while firing low-impact 3D shadow transitions.

## Building and Running

### Prerequisites
* Node.js v18 or higher
* PostgreSQL instance

### 1. Environment Configurations

Create environment configuration files inside the respective workspaces:

#### Backend: `apps/api/.env`
```env
DATABASE_URL="postgresql://username:password@localhost:5432/rizzify_db?sslmode=require"
JWT_SECRET="your-secure-jwt-secret-string-here"
PORT=5001
```

#### Frontend: `apps/web/.env.local`
```env
NEXT_PUBLIC_SAAVN_API="https://jiosaavn-api.anshuldying.workers.dev/api"
NEXT_PUBLIC_BACKEND_API="http://localhost:5001/api"
```

### 2. Workspace Setup

Run the following commands in the root workspace directory:

```bash
# Install dependencies across all applications and packages
npm install

# Run database migrations to provision the schema
npx prisma migrate dev --schema=packages/db/prisma/schema.prisma

# Seed initial onboarding datasets (languages, genres, artists, and moods)
npx prisma db seed --schema=packages/db/prisma/schema.prisma
```

## Developer CLI Commands

Manage the workspace concurrently from the root directory using Turborepo CLI commands:

### Run Development Servers
Starts the Next.js development server and nodemon-wrapped API concurrently:
```bash
npx turbo run dev
```

### Build Workspace Applications
Compiles and bundles the Next.js frontend, Express build targets, and shared package outputs:
```bash
npx turbo run build
```

### Run Test Suite
Executes unit and integration tests across applications using Vitest:
```bash
npx turbo run test
```

### Run Workspace Linters
Runs ESLint check procedures across all workspaces:
```bash
npx turbo run lint
```

### Clean Build Caches
Cleans local `.turbo` configurations, build logs, and compiled target artifacts:
```bash
npx turbo run clean
```

## Testing Architecture

Unit tests and environment simulations are run using Vitest to maintain high stability across components:

* Backend Tests: API endpoints for authentication, playlist creation, and liked songs workflows are mocked and tested against Prisma layers.
* Frontend Tests: State handlers (Zustand store properties) are unit-tested to guarantee accurate state transitions. Core component structures like `SongCard` are simulated under React Testing Library environments.
* Mocks: Integrates custom setup mocks to handle third-party dependency rendering, such as replacing Lucide React icons and mocking standard HTML5 Audio interfaces during component testing cycles.
