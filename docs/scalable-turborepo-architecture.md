# Highly Scalable Turborepo Architecture Plan

This document outlines the strategy for migrating the Music Player project into a highly scalable, enterprise-grade Turborepo monorepo.

## 1. Directory Structure

The core principle is to move business logic, data access, and configuration out of the application code and into modular, independent packages.

```text
/
├── apps/
│   ├── web/                 # User-facing Next.js application
│   ├── api/                 # Express.js REST API
│   ├── admin/               # (Future) Admin dashboard
│   └── worker/              # (Future) Background jobs (audio processing, etc.)
│
├── packages/
│   ├── db/                  # Prisma schema and generated client
│   ├── ui/                  # Shared UI components (Tailwind + Radix)
│   ├── contracts/           # Zod schemas & shared TypeScript types
│   ├── utils/               # Shared helpers (auth, formatting, etc.)
│   ├── logger/              # Centralized logging service
│   │
│   └── config/              # Shared configuration packages
│       ├── eslint-config/   # Linting rules for apps/packages
│       ├── typescript-config/ # Base tsconfig.json templates
│       └── tailwind-config/ # Shared design tokens and Tailwind themes
│
├── turbo.json               # Pipeline configuration
└── package.json             # Root workspace management
```

## 2. Key Modules & Packages

### @repo/db (Database Layer)
- **Problem:** Currently, the Prisma schema is tied to the backend.
- **Scalable Solution:** Move Prisma to a standalone package.
- **Benefit:** Both the API and background workers can use the same typed client without code duplication.

### @repo/contracts (End-to-End Type Safety)
- **Problem:** API changes in the backend can break the frontend silently.
- **Scalable Solution:** Use **Zod** in a shared package to define request/response schemas.
- **Benefit:** The backend uses schemas for validation; the frontend uses them for API client generation and form validation. A breaking change in the API will cause a build-time error in the frontend.

### @repo/ui (Design System)
- **Problem:** UI components are locked inside the Next.js app.
- **Scalable Solution:** Extract components (Button, Player, etc.) to a shared UI package.
- **Benefit:** Reusability across multiple apps (Web, Admin, Mobile) and consistent branding.

### @repo/config (Shared Tooling)
- **Problem:** Duplicate `.eslintrc` and `tsconfig.json` files across directories.
- **Scalable Solution:** Centralize configs. Apps simply extend from the base config package.
- **Benefit:** Global updates to compiler options or linting rules are applied instantly across the entire repo.

## 3. Scalability Benefits

### Remote Caching
Using Turbo's remote caching, CI/CD runs only the tasks that have changed. If you change a component in `@repo/ui`, Turbo knows exactly which apps need to be rebuilt and which ones can be pulled from the cache.

### Isolated Deployments (`turbo prune`)
The `turbo prune` command allows for building microscopic Docker images. Instead of shipping the entire monorepo to your API server, you ship only the subset of packages required for the API to run.

### Parallel Execution
Turbo executes tasks (build, test, lint) in parallel across all apps and packages, significantly reducing build times as the project grows to dozens of modules.

## 4. Migration Steps

1.  **Workspace Setup:** Initialize root `package.json` with `workspaces` and install `turbo`.
2.  **App Relocation:** Move `frontend` and `backend` into `apps/web` and `apps/api`.
3.  **Config Extraction:** Create `@repo/eslint-config` and `@repo/typescript-config`.
4.  **Database Decoupling:** Move `backend/prisma` to `packages/db`.
5.  **Contract Definition:** Create `@repo/contracts` and start extracting Zod schemas from the backend controllers.
6.  **UI Component Migration:** Iteratively move components from `apps/web/src/components` to `packages/ui`.
