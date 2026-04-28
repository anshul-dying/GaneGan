# Database Improvement Plan

This document outlines a practical roadmap to improve the PostgreSQL + Prisma data layer for reliability, performance, and future product features.

## 1. Current State (Summary)

The schema currently includes:

- `User`
- `LikedSong` (`@@unique([userId, saavnId])`)
- `Playlist`
- `PlaylistSong` (`@@unique([playlistId, saavnId])`)

Strengths:

- Clear relational model for likes and playlists
- Good uniqueness protection against duplicates
- Prisma-based typed access across apps

Gaps to address:

- Missing supporting indexes for common list queries
- Missing ownership guardrails in some write flows (API-level validation needed)
- Limited operational metadata (no soft-delete/audit/version fields)
- No explicit migration/backfill strategy for growth

---

## 2. Goals

1. Improve query speed for user library and playlist endpoints.
2. Harden data integrity and authorization boundaries.
3. Prepare schema for scalable playlist/library features.
4. Improve observability and safer migration workflows.

---

## 3. Proposed Roadmap

## Phase A — Low-risk, High-impact (Immediate)

### A1. Add read-path indexes

Add explicit composite and sort-friendly indexes:

- `LikedSong(userId, createdAt desc)`
- `Playlist(userId, createdAt desc)`
- `PlaylistSong(playlistId, createdAt asc)`

Why:

- `GET /user/liked` and `GET /user/playlists` become predictable under load.
- Pagination/sorting by creation time stays performant as rows grow.

### A2. Normalize ID columns and lengths

Ensure IDs that come from external providers (`saavnId`) are stored as canonical text and consistently trimmed/lowercased where applicable in application writes.

Why:

- Prevents hidden duplicates from formatting differences.

### A3. Tighten API-level ownership checks

In playlist write operations (e.g., adding songs), verify the authenticated user owns the target playlist before insert/delete.

Why:

- Prevents cross-user modification by guessed playlist IDs.

---

## Phase B — Data model hardening (Near-term)

### B1. Add lifecycle fields

Introduce optional fields:

- `deletedAt` on `Playlist`, `PlaylistSong`, `LikedSong` (soft delete path)
- `updatedAt` on `LikedSong` and `PlaylistSong` if update workflows are introduced

Why:

- Supports recovery, analytics, and safe moderation tooling later.

### B2. Add playlist ordering support

Add ordered position on playlist entries:

- `position Int?` on `PlaylistSong`
- Unique constraint: `@@unique([playlistId, position])` (when ordering is enabled)

Why:

- Enables deterministic playback/order editing UI.

### B3. Optional denormalized counters

Add `songsCount Int @default(0)` on `Playlist` and maintain transactionally in API writes.

Why:

- Faster list rendering without expensive relation counts.

---

## Phase C — Operational excellence (Mid-term)

### C1. Migration discipline

- Use forward-only Prisma migrations.
- Add migration naming convention: `YYYYMMDD_feature_scope`.
- Document rollback strategy (compensating migration, not down-migration in prod).

### C2. Seed/backfill scripts

- Create scripts for rebuilding counters, backfilling `position`, and deduplicating malformed IDs.
- Run in maintenance windows or via idempotent jobs.

### C3. Query observability

- Add Prisma query logging in non-production debug mode.
- Track p95 latency on: liked songs fetch, playlist list, add/remove operations.

---

## 4. Concrete Schema Changes (Proposed)

These are the first schema changes recommended:

1. Add indexes:
   - `LikedSong @@index([userId, createdAt])`
   - `Playlist @@index([userId, createdAt])`
   - `PlaylistSong @@index([playlistId, createdAt])`
2. Add `position` to `PlaylistSong` for future playlist ordering.
3. Add optional `deletedAt` fields for soft delete readiness.

---

## 5. API Changes Required with Schema Updates

When implementing the above, update API behavior:

1. Enforce playlist ownership checks in create/update/delete song operations.
2. Add pagination parameters (`cursor` or `page/limit`) on liked songs and playlists.
3. Return stable sorting defaults (`createdAt desc` for lists).
4. Keep write operations transactional when updating counters/order.

---

## 6. Validation Checklist

Before rollout:

1. Run migrations in local + staging with realistic row volumes.
2. Verify no duplicate rows break new constraints.
3. Confirm all library/playlist endpoints still pass tests.
4. Compare endpoint latency before/after index additions.

---

## 7. Suggested Implementation Sequence

1. Add indexes + API pagination defaults.
2. Add ownership checks + transactional writes.
3. Add `position` and playlist reordering support.
4. Add soft-delete fields + optional counters.
5. Add backfill/maintenance scripts and observability dashboards.

This order minimizes risk while delivering user-visible performance and safety improvements early.
