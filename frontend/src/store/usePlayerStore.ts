import { create } from 'zustand';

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
  setCurrentSong: (song: Song) => void;
  setQueue: (songs: Song[], startIndex?: number) => void;
  togglePlay: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  next: () => void;
  previous: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  volume: 0.7,
  queue: [],
  currentIndex: -1,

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

  next: () => {
    const { queue, currentIndex } = get();
    if (currentIndex < queue.length - 1) {
      const nextIndex = currentIndex + 1;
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
}));
