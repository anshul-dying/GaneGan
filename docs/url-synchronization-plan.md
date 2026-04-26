# Application-Wide URL Synchronization Plan

This document outlines the strategy for implementing deep-linking and state synchronization between the application UI and the URL address bar across all modules.

## 1. Objectives
- **Shareability:** Users should be able to copy a URL and share a specific view (e.g., search results for a song, a specific page of liked songs).
- **Persistence:** Refreshing the page should not reset the user's view (e.g., keeping the search query or active filter).
- **Browser History:** The "Back" and "Forward" buttons should behave as expected, navigating through different states of the application.

## 2. Target Areas

### A. Search Module (`/search`)
- **State to Sync:** Search query (`q`).
- **Behavior:** Update the URL as the user types (with debouncing). Use `router.replace` to avoid polluting history with every keystroke, but ensure the final query is in the URL.
- **Example:** `/search?q=poker+face`

### B. Library & Liked Songs (`/library`, `/liked`)
- **State to Sync:** 
    - **Pagination:** Current page (`page`).
    - **Sorting:** Active sort field and order (`sort=title`, `order=asc`).
    - **Filtering:** Filter by type (e.g., `type=playlist`, `type=album`).
- **Example:** `/liked?page=2&sort=added&order=desc`

### C. Playlist & Album Views (`/playlist/[id]`, `/album/[id]`)
- **State to Sync:** 
    - **Active Song:** If a specific song within a playlist is highlighted or being shared (`songId=XYZ`).
    - **Pagination:** For very large playlists.
- **Example:** `/playlist/123?songId=abc`

### D. Authentication (`/login`, `/register`)
- **State to Sync:** Redirect URL (`callbackUrl`).
- **Behavior:** When a user is redirected to login, save their previous location so they can be sent back after successful auth.
- **Example:** `/login?callbackUrl=%2Fliked`

## 3. Technical Implementation Strategy

### Hooks & APIs
- **Next.js Navigation:** Use `useSearchParams()`, `usePathname()`, and `useRouter()`.
- **URLSearchParams API:** Use the native `URLSearchParams` to modify existing parameters without losing others.
- **Suspense:** All client components using `useSearchParams` must be wrapped in a `<Suspense>` boundary to support Next.js Static Analysis.

### Reusable Utility
Create a custom hook `useUrlState` to simplify this pattern:
```typescript
function useUrlState(key: string, defaultValue: string) {
  // Logic to read from searchParams and update via router
}
```

## 4. Implementation Roadmap
1.  **Phase 1 (Search):** Implement URL sync for the search page (Highest impact).
2.  **Phase 2 (Lists):** Add pagination and sorting to Liked Songs and Library.
3.  **Phase 3 (Auth):** Implement `callbackUrl` logic for login/register.
4.  **Phase 4 (Deep-linking):** Add song-specific highlighting in playlist/album views.
