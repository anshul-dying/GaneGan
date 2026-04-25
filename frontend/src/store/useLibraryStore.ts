import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuthStore';

interface LibraryState {
  likedSongIds: string[];
  fetchLikedSongs: () => Promise<void>;
  toggleLike: (saavnId: string | number) => Promise<void>;
  isLiked: (saavnId: string | number) => boolean;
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
      set({ likedSongIds: data.map((s: { saavnId: string }) => String(s.saavnId)) });
    } catch (error) {
      console.error('Error fetching liked songs:', error);
    }
  },

  toggleLike: async (saavnId) => {
    const id = String(saavnId);
    const { token } = useAuthStore.getState();
    if (!token) return;

    const { likedSongIds } = get();
    const isAlreadyLiked = likedSongIds.includes(id);

    try {
      if (isAlreadyLiked) {
        await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_API}/user/like/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        set({ likedSongIds: likedSongIds.filter((x) => x !== id) });
      } else {
        await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_API}/user/like`, { saavnId: id }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        set({ likedSongIds: [...likedSongIds, id] });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  },

  isLiked: (saavnId) => {
    return get().likedSongIds.includes(String(saavnId));
  },
}));
