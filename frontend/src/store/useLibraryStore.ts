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
    const auth = useAuthStore.getState();
    const { token } = auth;
    if (!token) return;

    try {
      const { data } = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_API}/user/liked`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ likedSongIds: data.map((s: { saavnId: string }) => String(s.saavnId)) });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        set({ likedSongIds: [] });
        return;
      }
      console.error('Error fetching liked songs:', error);
    }
  },

  toggleLike: async (saavnId) => {
    const id = String(saavnId);
    const auth = useAuthStore.getState();
    const { token } = auth;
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
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        set({ likedSongIds: [] });
        return;
      }
      console.error('Error toggling like:', error);
    }
  },

  isLiked: (saavnId) => {
    return get().likedSongIds.includes(String(saavnId));
  },
}));
