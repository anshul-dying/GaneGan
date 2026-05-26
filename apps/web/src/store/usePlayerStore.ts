import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import { lyricsCache } from '@/lib/lyricsCache';

export interface Song {
  id: string;
  name: string;
  type: string;
  album: {
    id: string;
    name: string;
    url: string;
  };
  year: string;
  releaseDate: string;
  duration: string;
  label: string;
  primaryArtists: string;
  artists: {
    primary: { id: string; name: string; role: string; image: any[]; type: string; url: string; }[];
  };
  image: { quality: string; link?: string; url?: string; }[];
  downloadUrl: { quality: string; link?: string; url?: string; }[];
  url: string;
}

export interface LyricLine {
  time: number; // in seconds
  text: string;
}

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number;
  queue: Song[];
  originalQueue: Song[];
  currentIndex: number;
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';
  showQueue: boolean;
  isMuted: boolean;
  previousVolume: number;
  isBrainrotMode: boolean;
  audioElement: HTMLAudioElement | null;
  currentLyrics: {
    lines: LyricLine[];
    plain: string | null;
    isSynced: boolean;
  } | null;
  lyricsLoading: boolean;
  lyricsError: string | null;
  activeLyricIndex: number;
  setCurrentSong: (song: Song) => void;
  setQueue: (songs: Song[], startIndex?: number) => void;
  addToQueue: (song: Song) => void;
  playNext: (song: Song) => void;
  addSongsToQueue: (songs: Song[]) => void;
  togglePlay: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  next: () => void;
  previous: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (startIndex: number, endIndex: number) => void;
  clearQueue: () => void;
  toggleQueue: () => void;
  toggleBrainrotMode: () => void;
  setAudioElement: (element: HTMLAudioElement | null) => void;
  fetchLyrics: (song: Song) => Promise<void>;
  setActiveLyricIndex: (index: number) => void;
}

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentSong: null,
      isPlaying: false,
      volume: 0.7,
      isMuted: false,
      previousVolume: 0.7,
      queue: [],
      originalQueue: [],
      currentIndex: -1,
      shuffle: false,
      repeat: 'off',
      showQueue: false,
      isBrainrotMode: true,
      audioElement: null,
      currentLyrics: null,
      lyricsLoading: false,
      lyricsError: null,
      activeLyricIndex: -1,

      setAudioElement: (element) => set({ audioElement: element }),
      toggleBrainrotMode: () => set((state) => ({ isBrainrotMode: !state.isBrainrotMode })),
      setActiveLyricIndex: (index) => set({ activeLyricIndex: index }),
      fetchLyrics: async (song) => {
        set({ lyricsLoading: true, lyricsError: null, currentLyrics: null, activeLyricIndex: -1 });
        try {
          const cached = await lyricsCache.get(song.id);
          if (cached && cached.version === 2) {
            set({
              currentLyrics: {
                lines: cached.lines,
                plain: cached.plain,
                isSynced: cached.isSynced
              },
              lyricsLoading: false
            });
            return;
          }

          const durationSec = parseDuration(song.duration);
          if (song.name && durationSec > 0) {
            // Clean track title: strip "(From ...)", "[Remix]", etc., strip " - Single", and strip feature suffixes
            const cleanedTrack = song.name
              .replace(/\s*[\(\[][^\)\]]*[\)\]]/g, '') // remove contents of parentheses/brackets
              .replace(/\s*-\s*.*$/, '') // remove dash suffixes
              .replace(/\s+(feat|ft|featuring)\.?\s+.*$/i, '') // remove feature suffixes
              .trim();

            // Clean album title: strip contents of parentheses/brackets and trim
            const cleanedAlbum = song.album?.name
              ? song.album.name
                  .replace(/\s*[\(\[][^\)\]]*[\)\]]/g, '') // remove contents of parentheses/brackets
                  .replace(/\s*-\s*.*$/, '') // remove dash suffixes
                  .trim()
              : '';

            // Extract artist query: prioritize structured song.artists.primary array, fallback to song.primaryArtists string
            let artistQuery = '';
            if (song.artists?.primary && song.artists.primary.length > 0) {
              artistQuery = song.artists.primary[0].name;
            } else if (song.primaryArtists) {
              artistQuery = song.primaryArtists;
            }

            // Clean artist name: take the first primary artist
            const cleanedArtist = artistQuery
              ? artistQuery.split(/, | & | and |;/)[0].trim()
              : '';

            try {
              // Tier 1: Exact match using cleaned metadata
              if (cleanedArtist) {
                const { data: lrcData } = await axios.get('https://lrclib.net/api/get', {
                  params: {
                    track_name: cleanedTrack,
                    artist_name: cleanedArtist,
                    album_name: cleanedAlbum || undefined,
                    duration: durationSec
                  },
                  timeout: 3000
                });

                if (lrcData && (lrcData.syncedLyrics || lrcData.plainLyrics)) {
                  const parsedLines = lrcData.syncedLyrics ? parseLRC(lrcData.syncedLyrics) : [];
                  const result = {
                    lines: parsedLines,
                    plain: lrcData.plainLyrics || null,
                    isSynced: !!lrcData.syncedLyrics,
                    version: 2
                  };

                  await lyricsCache.set(song.id, result);
                  set({ currentLyrics: result, lyricsLoading: false });
                  return;
                }
              }
            } catch (err) {
              console.warn('LRCLIB exact lookup missed, trying Tier 2 (structured search):', err);
            }

            // Tier 2: Lenient structured search if exact match fails
            try {
              if (cleanedArtist) {
                const searchRes = await axios.get('https://lrclib.net/api/search', {
                  params: {
                    track_name: cleanedTrack,
                    artist_name: cleanedArtist
                  },
                  timeout: 3000
                });

                if (searchRes.data && Array.isArray(searchRes.data) && searchRes.data.length > 0) {
                  // Find match closest to track duration (within a threshold of 12 seconds) and verify artist + track match
                  const matchedRecord = searchRes.data.find((item: any) => {
                    const durationDiff = Math.abs(item.duration - durationSec);
                    if (durationDiff > 12) return false;

                    // Verify artist matches
                    const cleanExpectedArtist = cleanedArtist.toLowerCase().replace(/[^a-z0-9]/g, '');
                    const cleanActualArtist = (item.artistName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                    const artistMatches = cleanActualArtist.includes(cleanExpectedArtist) || cleanExpectedArtist.includes(cleanActualArtist);
                    if (!artistMatches) return false;

                    // Verify track name matches
                    const cleanExpectedTrack = cleanedTrack.toLowerCase().replace(/[^a-z0-9]/g, '');
                    const cleanActualTrack = (item.trackName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                    const trackMatches = cleanActualTrack.includes(cleanExpectedTrack) || cleanExpectedTrack.includes(cleanActualTrack);
                    return trackMatches;
                  });

                  if (matchedRecord && (matchedRecord.syncedLyrics || matchedRecord.plainLyrics)) {
                    const parsedLines = matchedRecord.syncedLyrics ? parseLRC(matchedRecord.syncedLyrics) : [];
                    const result = {
                      lines: parsedLines,
                      plain: matchedRecord.plainLyrics || null,
                      isSynced: !!matchedRecord.syncedLyrics,
                      version: 2
                    };

                    await lyricsCache.set(song.id, result);
                    set({ currentLyrics: result, lyricsLoading: false });
                    return;
                  }
                }
              }
            } catch (searchErr) {
              console.warn('LRCLIB structured search fallback missed, trying Tier 3 (general query):', searchErr);
            }

            // Tier 3: General query search (super lenient, e.g. "Track Artist")
            try {
              const queryStr = cleanedArtist ? `${cleanedTrack} ${cleanedArtist}` : cleanedTrack;
              const generalRes = await axios.get('https://lrclib.net/api/search', {
                params: { q: queryStr },
                timeout: 3000
              });

              if (generalRes.data && Array.isArray(generalRes.data) && generalRes.data.length > 0) {
                // Find match closest to track duration (within 12 seconds) and verify artist + track match
                const matchedRecord = generalRes.data.find((item: any) => {
                  const durationDiff = Math.abs(item.duration - durationSec);
                  if (durationDiff > 12) return false;

                  // Verify artist matches
                  const cleanExpectedArtist = cleanedArtist.toLowerCase().replace(/[^a-z0-9]/g, '');
                  const cleanActualArtist = (item.artistName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                  const artistMatches = cleanActualArtist.includes(cleanExpectedArtist) || cleanExpectedArtist.includes(cleanActualArtist);
                  if (!artistMatches) return false;

                  // Verify track name matches
                  const cleanExpectedTrack = cleanedTrack.toLowerCase().replace(/[^a-z0-9]/g, '');
                  const cleanActualTrack = (item.trackName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                  const trackMatches = cleanActualTrack.includes(cleanExpectedTrack) || cleanExpectedTrack.includes(cleanActualTrack);
                  return trackMatches;
                });

                if (matchedRecord && (matchedRecord.syncedLyrics || matchedRecord.plainLyrics)) {
                  const parsedLines = matchedRecord.syncedLyrics ? parseLRC(matchedRecord.syncedLyrics) : [];
                  const result = {
                    lines: parsedLines,
                    plain: matchedRecord.plainLyrics || null,
                    isSynced: !!matchedRecord.syncedLyrics,
                    version: 2
                  };

                  await lyricsCache.set(song.id, result);
                  set({ currentLyrics: result, lyricsLoading: false });
                  return;
                }
              }
            } catch (generalErr) {
              console.warn('LRCLIB general search missed:', generalErr);
            }
          }

          try {
            const saavnApiUrl = process.env.NEXT_PUBLIC_SAAVN_API;
            const { data: saavnRes } = await axios.get(`${saavnApiUrl}/songs/${song.id}/lyrics`, { timeout: 3000 });
            if (saavnRes?.data?.lyrics) {
              const result = {
                lines: [],
                plain: saavnRes.data.lyrics,
                isSynced: false,
                version: 2
              };
              await lyricsCache.set(song.id, result);
              set({ currentLyrics: result, lyricsLoading: false });
              return;
            }
          } catch (err) {
            console.warn('Saavn plain-lyrics client-side fetch missed:', err);
          }

          set({ currentLyrics: null, lyricsLoading: false });
        } catch {
          set({ lyricsError: 'Unable to load lyrics', lyricsLoading: false });
        }
      },

      removeFromQueue: (index: number) => set((state) => {
        const newQueue = [...state.queue];
        const removedSong = newQueue[index];
        newQueue.splice(index, 1);
        
        const newOriginalQueue = state.originalQueue.filter((s) => s.id !== removedSong?.id);
        
        let newIndex = state.currentIndex;
        if (index < state.currentIndex) {
          newIndex -= 1;
        } else if (index === state.currentIndex) {
          // If we remove the current song, play the next one
          if (newQueue.length === 0) {
            return { queue: [], originalQueue: [], currentIndex: -1, currentSong: null, isPlaying: false };
          }
          newIndex = index % newQueue.length;
        }
        
        return { 
          queue: newQueue, 
          originalQueue: newOriginalQueue,
          currentIndex: newIndex, 
          currentSong: newQueue[newIndex] || null 
        };
      }),

      clearQueue: () => set({ queue: [], originalQueue: [], currentIndex: -1, currentSong: null, isPlaying: false }),

      toggleQueue: () => set((state) => ({ showQueue: !state.showQueue })),

      setCurrentSong: (song) => set({ currentSong: song, isPlaying: true }),

      setQueue: (songs, startIndex = 0) => {
        const { shuffle } = get();
        if (shuffle) {
          const currentSong = songs[startIndex];
          const rest = songs.filter((_, idx) => idx !== startIndex);
          const shuffledRest = shuffleArray(rest);
          const shuffledQueue = currentSong ? [currentSong, ...shuffledRest] : shuffledRest;
          set({ 
            queue: shuffledQueue, 
            originalQueue: songs,
            currentIndex: 0, 
            currentSong: currentSong || null,
            isPlaying: true 
          });
        } else {
          set({ 
            queue: songs, 
            originalQueue: songs,
            currentIndex: startIndex, 
            currentSong: songs[startIndex] || null,
            isPlaying: true 
          });
        }
      },

      addToQueue: (song) => set((state) => {
        if (state.queue.some((s) => s.id === song.id)) return {};
        const newQueue = [...state.queue, song];
        const newOriginalQueue = state.originalQueue.some((s) => s.id === song.id)
          ? state.originalQueue
          : [...state.originalQueue, song];
        const newIndex = state.currentIndex === -1 ? 0 : state.currentIndex;
        return {
          queue: newQueue,
          originalQueue: newOriginalQueue,
          currentIndex: newIndex,
          currentSong: state.currentSong || song
        };
      }),

      playNext: (song) => set((state) => {
        if (state.currentSong?.id === song.id) return {};
        
        // Remove the song if it already exists in the queue to avoid duplicates
        const filteredQueue = state.queue.filter((s) => s.id !== song.id);
        const filteredOriginalQueue = state.originalQueue.filter((s) => s.id !== song.id);

        if (filteredQueue.length === 0) {
          return {
            queue: [song],
            originalQueue: [song],
            currentIndex: 0,
            currentSong: song,
            isPlaying: true
          };
        }

        // Insert at currentIndex + 1
        const targetIndex = state.currentIndex === -1 ? 0 : state.currentIndex + 1;
        const newQueue = [...filteredQueue];
        newQueue.splice(targetIndex, 0, song);

        // Mirror in originalQueue
        const newOriginalQueue = [...filteredOriginalQueue];
        const origTargetIndex = state.originalQueue.findIndex((s) => s.id === state.currentSong?.id);
        const origInsertIndex = origTargetIndex === -1 ? 0 : origTargetIndex + 1;
        newOriginalQueue.splice(origInsertIndex, 0, song);

        // Adjust currentIndex if the insertion shifted it (which it won't since we insert at currentIndex + 1, but we should make sure)
        let newIndex = state.currentIndex;
        if (state.currentIndex === -1) {
          newIndex = 0;
        }

        return {
          queue: newQueue,
          originalQueue: newOriginalQueue,
          currentIndex: newIndex,
          currentSong: state.currentSong || song
        };
      }),

      addSongsToQueue: (songs) => set((state) => {
        const filteredSongs = songs.filter(song => !state.queue.some(s => s.id === song.id));
        if (filteredSongs.length === 0) return {};
        const newQueue = [...state.queue, ...filteredSongs];
        const newOriginalQueue = [...state.originalQueue, ...filteredSongs.filter(song => !state.originalQueue.some(s => s.id === song.id))];
        const newIndex = state.currentIndex === -1 ? 0 : state.currentIndex;
        return {
          queue: newQueue,
          originalQueue: newOriginalQueue,
          currentIndex: newIndex,
          currentSong: state.currentSong || filteredSongs[0]
        };
      }),

      reorderQueue: (startIndex: number, endIndex: number) => set((state) => {
        const newQueue = [...state.queue];
        const [removed] = newQueue.splice(startIndex, 1);
        if (removed) {
          newQueue.splice(endIndex, 0, removed);
        }
        
        let newIndex = state.currentIndex;
        if (state.currentIndex === startIndex) {
          newIndex = endIndex;
        } else if (state.currentIndex > startIndex && state.currentIndex <= endIndex) {
          newIndex -= 1;
        } else if (state.currentIndex < startIndex && state.currentIndex >= endIndex) {
          newIndex += 1;
        }
        
        return {
          queue: newQueue,
          currentIndex: newIndex,
          currentSong: newQueue[newIndex] || state.currentSong
        };
      }),

      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
      
      setIsPlaying: (isPlaying) => set({ isPlaying }),

      toggleMute: () => set((state) => {
        if (state.isMuted) {
          return { isMuted: false, volume: state.previousVolume };
        } else {
          return { isMuted: true, previousVolume: state.volume > 0 ? state.volume : 0.7, volume: 0 };
        }
      }),

      setVolume: (volume) => set((state) => ({ 
        volume, 
        isMuted: volume === 0, 
        previousVolume: volume > 0 ? volume : state.previousVolume 
      })),

      toggleShuffle: () => set((state) => {
        const newShuffle = !state.shuffle;
        if (newShuffle) {
          const currentSong = state.currentSong;
          if (!currentSong) return { shuffle: newShuffle };
          const rest = state.queue.filter((_, idx) => idx !== state.currentIndex);
          const shuffledRest = shuffleArray(rest);
          const shuffledQueue = [currentSong, ...shuffledRest];
          return {
            shuffle: newShuffle,
            originalQueue: state.queue,
            queue: shuffledQueue,
            currentIndex: 0
          };
        } else {
          const originalQueue = state.originalQueue.length > 0 ? state.originalQueue : state.queue;
          const currentSong = state.currentSong;
          let newIndex = 0;
          if (currentSong) {
            newIndex = originalQueue.findIndex((s) => s.id === currentSong.id);
            if (newIndex === -1) newIndex = 0;
          }
          return {
            shuffle: newShuffle,
            queue: originalQueue,
            currentIndex: newIndex
          };
        }
      }),

      cycleRepeat: () => set((state) => {
        const modes: ('off' | 'all' | 'one')[] = ['off', 'all', 'one'];
        const currentMode = state.repeat;
        const nextIndex = (modes.indexOf(currentMode) + 1) % modes.length;
        return { repeat: modes[nextIndex] };
      }),

      next: () => {
        const { queue, currentIndex, repeat } = get();
        if (queue.length === 0) return;

        let nextIndex: number;
        if (repeat === 'one') {
          nextIndex = currentIndex;
        } else {
          nextIndex = currentIndex < queue.length - 1 ? currentIndex + 1 : 0;
        }

        set({ currentIndex: nextIndex, currentSong: queue[nextIndex], isPlaying: true });
      },

      previous: () => {
        const { queue, currentIndex } = get();
        if (currentIndex > 0) {
          const prevIndex = currentIndex - 1;
          set({ currentIndex: prevIndex, currentSong: queue[prevIndex], isPlaying: true });
        }
      },
    }),
    {
      name: 'player-store',
      partialize: (state) => ({ 
        volume: state.volume, 
        shuffle: state.shuffle, 
        repeat: state.repeat,
        isBrainrotMode: state.isBrainrotMode,
        queue: state.queue,
        originalQueue: state.originalQueue,
        currentIndex: state.currentIndex,
        currentSong: state.currentSong
      }),
    }
  )
);

export function parseLRC(lrcText: string): LyricLine[] {
  const lines = lrcText.split('\n');
  const result: LyricLine[] = [];
  const timeRegex = /\[(\d+):(\d+)(?:\.(\d+))?\]/;

  for (const line of lines) {
    const match = timeRegex.exec(line);
    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const ms = match[3] ? parseInt(match[3].padEnd(3, '0').substring(0, 3), 10) : 0;
      const timeInSeconds = minutes * 60 + seconds + ms / 1000;
      const text = line.replace(timeRegex, '').trim();
      result.push({ time: timeInSeconds, text });
    }
  }

  return result.sort((a, b) => a.time - b.time);
}

export function parseDuration(duration: string | number): number {
  if (!duration) return 0;
  if (typeof duration === 'number') return duration;
  
  // Handle MM:SS format
  if (duration.includes(':')) {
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
