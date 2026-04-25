import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuthStore';

interface LibraryState {
  likedSongIds: string[];
  fetchLikedSongs: () => Promise<void>;
  toggleLike: (saavnId: string) => Promise<void>;
  isLiked: (saavnId: string) => boolean;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  likedSongIds: [],

  fetchLikedSongs: async () => {
    const { token } = useAuthStore.getState();
    if (!token) return;

    try {
      const { data } = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_API}/user/liked`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ likedSongIds: data.map((s: any) => s.saavnId) });
    } catch (error) {
      console.error('Error fetching liked songs:', error);
    }
  },

  toggleLike: async (saavnId: string) => {
    const { token } = useAuthStore.getState();
    if (!token) return;

    const { likedSongIds } = get();
    const isAlreadyLiked = likedSongIds.includes(saavnId);

    try {
      if (isAlreadyLiked) {
        await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_API}/user/like/${saavnId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        set({ likedSongIds: likedSongIds.filter(id => id !== saavnId) });
      } else {
        await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_API}/user/like`, { saavnId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        set({ likedSongIds: [...likedSongIds, saavnId] });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  },

  isLiked: (saavnId: string) => {
    return get().likedSongIds.includes(saavnId);
  },
}));
