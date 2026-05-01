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
  setCurrentSong: (song: Song) => void;
  setQueue: (songs: Song[], startIndex?: number) => void;
  togglePlay: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  next: () => void;
  previous: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  toggleQueue: () => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentSong: null,
      isPlaying: false,
      volume: 0.7,
      queue: [],
      currentIndex: -1,
      shuffle: false,
      repeat: 'off',
      showQueue: false,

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

      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
      
      setIsPlaying: (isPlaying) => set({ isPlaying }),

      setVolume: (volume) => set({ volume }),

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
      partialize: (state) => ({ volume: state.volume, shuffle: state.shuffle, repeat: state.repeat }),
    }
  )
);
