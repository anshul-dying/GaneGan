# Pre-Launch Checklist

## 1. Missing Core Pages
- **Artist Pages:** Need `/artist/[id]` page. Show discography, biography, top tracks. Currently clicking artist does nothing or plays random.
- **Album Detail Polish:** Verify `/album/[id]` loads tracklists. Handle playback state like playlists.

## 2. Search & Discovery
- **Functional Genres:** "Browse all" genre cards are static. Click should search genre (e.g., `?q=Pop`).
- **Empty State UX:** Better empty states for zero search results or empty library.

## 3. User Experience (Polish)
- **Settings Page:** Allow user change name, password, delete account.
- **Queue Management:** View and reorder upcoming songs in player.
- **Responsive Design:** Check all modals and grids on mobile screens.

## 4. Technical Readiness
- **Rate Limiting:** Protect API from spam.
- **Input Validation:** Enforce `@repo/contracts` Zod schemas strictly on client and server.
- **Production Build:** Run `npx turbo run build`. Ensure cross-package imports (`@repo/ui`) work bundled.

## Top Priority
1. Artist Pages
2. Functional Genre Search
