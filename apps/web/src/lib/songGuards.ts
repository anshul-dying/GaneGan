import type { Song } from '@/store/usePlayerStore';

const NOT_LIKEABLE = new Set(['album', 'playlist', 'artist', 'show', 'channel']);

/** Only real track rows (not album/playlist/artist cards mistaken as tracks). */
export function isLikeableSaavnSong(song: Song | null): boolean {
  if (!song) return false;
  if (NOT_LIKEABLE.has(song.type)) return false;
  return true;
}
