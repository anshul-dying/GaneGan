import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuthStore';

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  userId: string;
  songs: { id: string; saavnId: string }[];
  createdAt: string;
  updatedAt: string;
}

interface LibraryState {
  likedSongIds: string[];
  playlists: Playlist[];
  fetchLikedSongs: () => Promise<void>;
  toggleLike: (saavnId: string | number) => Promise<void>;
  isLiked: (saavnId: string | number) => boolean;
  fetchPlaylists: () => Promise<void>;
  createPlaylist: (name: string, description?: string) => Promise<Playlist | null>;
  addSongToPlaylist: (playlistId: string, saavnId: string) => Promise<void>;
  addSongsToPlaylist: (playlistId: string, saavnIds: string[]) => Promise<void>;
  deletePlaylist: (playlistId: string) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, saavnId: string) => Promise<void>;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  likedSongIds: [],
  playlists: [],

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

  fetchPlaylists: async () => {
    const auth = useAuthStore.getState();
    const { token } = auth;
    if (!token) return;

    try {
      const { data } = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_API}/user/playlists`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      set({ playlists: data });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        set({ playlists: [] });
        return;
      }
      console.error('Error fetching playlists:', error);
    }
  },

  createPlaylist: async (name, description) => {
    const auth = useAuthStore.getState();
    const { token } = auth;
    if (!token) return null;

    try {
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_API}/user/playlists`,
        { name, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const newPlaylist: Playlist = { ...data, songs: [] };
      set((state) => ({ playlists: [...state.playlists, newPlaylist] }));
      return newPlaylist;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        return null;
      }
      console.error('Error creating playlist:', error);
      return null;
    }
  },

  addSongToPlaylist: async (playlistId, saavnId) => {
    const auth = useAuthStore.getState();
    const { token } = auth;
    if (!token) return;

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_API}/user/playlists/add`,
        { playlistId, saavnId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      set((state) => ({
        playlists: state.playlists.map((p) =>
          p.id === playlistId
            ? { ...p, songs: [...p.songs, { id: `${playlistId}-${saavnId}`, saavnId }] }
            : p
        ),
      }));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        return;
      }
      console.error('Error adding song to playlist:', error);
    }
  },

  addSongsToPlaylist: async (playlistId, saavnIds) => {
    const auth = useAuthStore.getState();
    const { token } = auth;
    if (!token) return;

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_API}/user/playlists/bulk-add`,
        { playlistId, saavnIds },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      set((state) => ({
        playlists: state.playlists.map((p) =>
          p.id === playlistId
            ? {
                ...p,
                songs: [
                  ...p.songs,
                  ...saavnIds
                    .filter((saavnId) => !p.songs.some((s) => s.saavnId === saavnId))
                    .map((saavnId) => ({ id: `${playlistId}-${saavnId}`, saavnId })),
                ],
              }
            : p
        ),
      }));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        return;
      }
      console.error('Error bulk adding songs to playlist:', error);
    }
  },

  deletePlaylist: async (playlistId) => {
    const auth = useAuthStore.getState();
    const { token } = auth;
    if (!token) return;

    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_API}/user/playlists/${playlistId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      set((state) => ({
        playlists: state.playlists.filter((p) => p.id !== playlistId),
      }));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        return;
      }
      console.error('Error deleting playlist:', error);
    }
  },

  removeSongFromPlaylist: async (playlistId, saavnId) => {
    const auth = useAuthStore.getState();
    const { token } = auth;
    if (!token) return;

    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_API}/user/playlists/${playlistId}/songs/${saavnId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      set((state) => ({
        playlists: state.playlists.map((p) =>
          p.id === playlistId
            ? { ...p, songs: p.songs.filter((s) => s.saavnId !== saavnId) }
            : p
        ),
      }));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        auth.logout();
        return;
      }
      console.error('Error removing song from playlist:', error);
    }
  },
}));
