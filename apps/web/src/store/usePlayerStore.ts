import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number;
  queue: Song[];
  currentIndex: number;
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';
  showQueue: boolean;
  isMuted: boolean;
  previousVolume: number;
  isBrainrotMode: boolean;
  audioElement: HTMLAudioElement | null;
  setCurrentSong: (song: Song) => void;
  setQueue: (songs: Song[], startIndex?: number) => void;
  addToQueue: (song: Song) => void;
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
      currentIndex: -1,
      shuffle: false,
      repeat: 'off',
      showQueue: false,
      isBrainrotMode: true,
      audioElement: null,

      setAudioElement: (element) => set({ audioElement: element }),
      toggleBrainrotMode: () => set((state) => ({ isBrainrotMode: !state.isBrainrotMode })),

      removeFromQueue: (index: number) => set((state) => {
        const newQueue = [...state.queue];
        newQueue.splice(index, 1);
        
        let newIndex = state.currentIndex;
        if (index < state.currentIndex) {
          newIndex -= 1;
        } else if (index === state.currentIndex) {
          // If we remove the current song, play the next one
          if (newQueue.length === 0) {
            return { queue: [], currentIndex: -1, currentSong: null, isPlaying: false };
          }
          newIndex = index % newQueue.length;
        }
        
        return { 
          queue: newQueue, 
          currentIndex: newIndex, 
          currentSong: newQueue[newIndex] || null 
        };
      }),

      clearQueue: () => set({ queue: [], currentIndex: -1, currentSong: null, isPlaying: false }),

      toggleQueue: () => set((state) => ({ showQueue: !state.showQueue })),

      setCurrentSong: (song) => set({ currentSong: song, isPlaying: true }),

      setQueue: (songs, startIndex = 0) => set({ 
        queue: songs, 
        currentIndex: startIndex, 
        currentSong: songs[startIndex] || null,
        isPlaying: true 
      }),

      addToQueue: (song) => set((state) => {
        if (state.queue.some((s) => s.id === song.id)) return {};
        const newQueue = [...state.queue, song];
        const newIndex = state.currentIndex === -1 ? 0 : state.currentIndex;
        return {
          queue: newQueue,
          currentIndex: newIndex,
          currentSong: state.currentSong || song
        };
      }),

      addSongsToQueue: (songs) => set((state) => {
        const filteredSongs = songs.filter(song => !state.queue.some(s => s.id === song.id));
        if (filteredSongs.length === 0) return {};
        const newQueue = [...state.queue, ...filteredSongs];
        const newIndex = state.currentIndex === -1 ? 0 : state.currentIndex;
        return {
          queue: newQueue,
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

      toggleShuffle: () => set((state) => ({ shuffle: !state.shuffle })),

      cycleRepeat: () => set((state) => {
        const modes: ('off' | 'all' | 'one')[] = ['off', 'all', 'one'];
        const currentMode = state.repeat;
        const nextIndex = (modes.indexOf(currentMode) + 1) % modes.length;
        return { repeat: modes[nextIndex] };
      }),

      next: () => {
        const { queue, currentIndex, shuffle } = get();
        let nextIndex: number;

        if (shuffle) {
          nextIndex = Math.floor(Math.random() * queue.length);
        } else {
          nextIndex = currentIndex < queue.length - 1 ? currentIndex + 1 : 0;
        }

        if (queue.length > 0) {
          set({ currentIndex: nextIndex, currentSong: queue[nextIndex], isPlaying: true });
        }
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
        currentIndex: state.currentIndex,
        currentSong: state.currentSong
      }),
    }
  )
);
