# Project structure

This document provides an overview of the Music Player monorepo architecture. 
The project uses Turborepo to manage multiple applications and shared 
packages in a single repository.

## Root directory

The root directory contains the configuration for the entire workspace.

- `package.json`: Defines the npm workspaces and global development scripts.
- `turbo.json`: Configures the Turborepo pipeline, task dependencies, and 
  caching strategy.
- `PROJECT_STRUCTURE.md`: This file, explaining the organization of the 
  codebase.

## Apps

The `apps/` directory contains the deployable applications.

- `apps/web`: A Next.js application providing the user interface. It uses 
  React, Tailwind CSS v4, and Zustand for state management.
- `apps/api`: An Express.js application providing the REST API. It handles 
  authentication, user data, and music metadata via third-party wrappers.

## Packages

The `packages/` directory contains shared modules used by the applications and 
other packages.

### Database
- `packages/db`: The centralized database layer. It contains the Prisma 
  schema and exports a singleton Prisma client. This ensures both the API 
  and any future background workers use the same typed database interface.

### Shared logic and types
- `packages/contracts`: A shared package containing Zod schemas and 
  TypeScript types. It defines the "contract" between the frontend and 
  backend, ensuring request and response structures are consistent across 
  the stack.

### User interface
- `packages/ui`: A shared React component library. It contains atomic 
  components like `Button` and `Card`, styled with Tailwind CSS v4. These 
  components are consumed by the `web` application.

### Configuration
- `packages/config/eslint-config`: Shared ESLint configurations for Node.js 
  and Next.js environments.
- `packages/config/typescript-config`: Centralized TypeScript base 
  configurations used by all apps and packages to maintain consistent 
  compiler rules.

## Development workflow

You can manage the entire project from the root using `turbo`.

- **Install dependencies**: Run `npm install` in the root.
- **Run all apps**: Run `npx turbo run dev` to start both the API and the 
  Web app.
- **Build all**: Run `npx turbo run build`.
- **Lint all**: Run `npx turbo run lint`.

## Next steps

If you are new to this architecture, we recommend exploring the 
`packages/contracts` directory to understand how data is shared between the 
frontend and backend.
