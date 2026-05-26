import { Router } from 'express';

const router = Router();

// Helper to parse duration
function parseDuration(duration: string | number): number {
  if (!duration) return 0;
  if (typeof duration === 'number') return duration;
  
  if (typeof duration === 'string' && duration.includes(':')) {
    const parts = duration.split(':');
    if (parts.length === 2) {
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    } else if (parts.length === 3) {
      return parseInt(parts[0], 10) * 3600 + parseInt(parts[1], 10) * 60 + parseInt(parts[2], 10);
    }
  }
  const parsed = parseFloat(duration);
  return isNaN(parsed) ? 0 : Math.round(parsed);
}

// Clean helper
function cleanTitle(title: string): string {
  return title
    .replace(/\s*[([][^)\]]*[)\]]/g, '')
    .replace(/\s+-\s+.*$/, '')
    .replace(/\s+(feat|ft|featuring)\.?\s+.*$/i, '')
    .trim();
}

router.get('/', async (req: any, res: any) => {
  console.log('[Lyrics Proxy] Incoming request query:', req.query);
  const { name, artist, album, duration } = req.query;

  // We require the song name to fetch lyrics. Artist is highly recommended but optional.
  if (!name) {
    return res.status(404).json({ message: 'Missing track name' });
  }

  const durationSec = parseDuration(duration as string);
  const trackName = name as string;
  
  let artistName = artist as string || '';
  if (artistName.toLowerCase().trim() === 'unknown') {
    artistName = '';
  }

  const albumName = album as string || '';

  const cleanedTrack = cleanTitle(trackName);
  const cleanedArtist = artistName ? artistName.split(/, | & | and |;/)[0].trim() : '';
  const cleanedAlbum = albumName ? cleanTitle(albumName) : '';

  let lrclibOffline = false;

  // 1. Try LRCLIB Exact Lookup (only if we have a valid artist)
  if (cleanedArtist) {
    try {
      const url = new URL('https://lrclib.net/api/get');
      url.searchParams.append('track_name', cleanedTrack);
      url.searchParams.append('artist_name', cleanedArtist);
      if (cleanedAlbum) url.searchParams.append('album_name', cleanedAlbum);
      if (durationSec) url.searchParams.append('duration', String(durationSec));

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500); // 1.5s timeout for fast lookup

      const response = await fetch(url.toString(), {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data && (data.syncedLyrics || data.plainLyrics)) {
          return res.json({
            synced: data.syncedLyrics || null,
            plain: data.plainLyrics || null
          });
        }
      }
    } catch (err: any) {
      console.warn('[Lyrics Proxy] LRCLIB exact lookup missed:', err?.message || err);
      if (err?.name === 'AbortError' || err?.message?.toLowerCase().includes('timeout') || err?.message?.toLowerCase().includes('aborted')) {
        lrclibOffline = true;
      }
    }
  }

  // 2. Try LRCLIB Search Fallback (only if LRCLIB is not offline)
  if (!lrclibOffline) {
    try {
      const queryStr = cleanedArtist ? `${cleanedTrack} ${cleanedArtist}`.trim() : cleanedTrack;
      const url = new URL('https://lrclib.net/api/search');
      url.searchParams.append('q', queryStr);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500); // 1.5s timeout

      const response = await fetch(url.toString(), {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const matched = data.find((item: any) => {
            if (item.instrumental) return false;
            if (!item.syncedLyrics && !item.plainLyrics) return false;
            const diff = Math.abs(item.duration - durationSec);
            return diff <= 20;
          }) || data.find((item: any) => !item.instrumental && (item.syncedLyrics || item.plainLyrics));

          if (matched) {
            return res.json({
              synced: matched.syncedLyrics || null,
              plain: matched.plainLyrics || null
            });
          }
        }
      }
    } catch (err: any) {
      console.warn('[Lyrics Proxy] LRCLIB search missed:', err?.message || err);
    }
  }

  // 3. Try NetEase Cloud Music API as ultimate fallback (runs if LRCLIB misses or is offline)
  try {
    const url = new URL('https://music.163.com/api/search/get');
    const queryStr = cleanedArtist ? `${cleanedTrack} ${cleanedArtist}`.trim() : cleanedTrack;
    url.searchParams.append('s', queryStr);
    url.searchParams.append('type', '1');
    url.searchParams.append('limit', '3');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s timeout for NetEase search

    const response = await fetch(url.toString(), {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const searchRes = await response.json();
      const songs = searchRes?.result?.songs;
      if (Array.isArray(songs) && songs.length > 0) {
        // Iterate through top search results to find the first one that has lyrics
        for (const song of songs) {
          const songId = song.id;
          try {
            const lyricUrl = new URL('https://music.163.com/api/song/lyric');
            lyricUrl.searchParams.append('id', String(songId));
            lyricUrl.searchParams.append('lv', '1');
            lyricUrl.searchParams.append('kv', '1');
            lyricUrl.searchParams.append('tv', '-1');

            const lyricController = new AbortController();
            const lyricTimeoutId = setTimeout(() => lyricController.abort(), 2000); // 2s timeout per lyric fetch

            const lyricResponse = await fetch(lyricUrl.toString(), {
              signal: lyricController.signal
            });
            clearTimeout(lyricTimeoutId);

            if (lyricResponse.ok) {
              const lyricRes = await lyricResponse.json();
              const lrc = lyricRes?.lrc?.lyric;
              if (lrc && lrc.trim().length > 0) {
                console.log(`[Lyrics Proxy] Found NetEase lyrics for song ID ${songId} ("${song.name}")`);
                return res.json({
                  synced: lrc,
                  plain: null
                });
              }
            }
          } catch (e: any) {
            console.warn(`[Lyrics Proxy] NetEase lyric fetch failed for ID ${songId}:`, e?.message || e);
          }
        }
      }
    }
  } catch (err: any) {
    console.warn('[Lyrics Proxy] NetEase fallback missed:', err?.message || err);
  }

  return res.status(404).json({ message: 'Lyrics not found' });
});

export default router;
