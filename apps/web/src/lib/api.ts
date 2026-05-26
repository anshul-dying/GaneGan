import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_SAAVN_API;
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_API;

const isUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

const getAuthToken = () => {
  if (typeof window === 'undefined') return null;
  try {
    const storage = localStorage.getItem('auth-storage');
    if (!storage) return null;
    const parsed = JSON.parse(storage);
    return parsed?.state?.token || null;
  } catch {
    return null;
  }
};

export const api = {
  async searchAll(query: string) {
    const { data } = await axios.get(`${BASE_URL}/search?query=${query}`);
    return data.data;
  },

  async searchSongs(query: string) {
    const { data } = await axios.get(`${BASE_URL}/search/songs?query=${query}`);
    return data.data.results;
  },
  
  async getTrending() {
    const { data } = await axios.get(`${BASE_URL}/search/songs?query=trending`);
    return data.data.results;
  },

  async getAlbum(id: string) {
    const { data } = await axios.get(`${BASE_URL}/albums?id=${encodeURIComponent(id)}`);
    return data.data;
  },

  async getPlaylist(id: string) {
    // If it's a UUID, it's a local user playlist
    if (isUUID(id)) {
      const token = getAuthToken();
        
      const { data: userPlaylist } = await axios.get(
        `${BACKEND_URL}/user/playlists/${id}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (!userPlaylist.songs || userPlaylist.songs.length === 0) {
        return { ...userPlaylist, songs: [] };
      }

      // Fetch song details for all songs in the playlist
      const saavnIds = userPlaylist.songs.map((s: { saavnId: string }) => s.saavnId).join(',');
      const songDetails = await this.getSongsDetails(saavnIds);
      
      return {
        ...userPlaylist,
        songs: songDetails
      };
    }

    const { data } = await axios.get(`${BASE_URL}/playlists?id=${encodeURIComponent(id)}&limit=100`);
    return data.data;
  },

  async getArtist(id: string) {
    const { data } = await axios.get(`${BASE_URL}/artists?id=${encodeURIComponent(id)}&songCount=100`);
    return data.data;
  },

  async getSongsDetails(ids: string) {
    const { data } = await axios.get(
      `${BASE_URL}/songs?ids=${encodeURIComponent(ids)}`
    );
    return data?.data || [];
  },

  async getSongDetails(id: string) {
    const list = await this.getSongsDetails(id);
    if (!Array.isArray(list) || list.length === 0) {
      return undefined;
    }
    return list[0];
  },

  async getHomePageData() {
    const { data } = await axios.get(`${BASE_URL}/search/songs?query=latest`);
    return data.data.results;
  },

  async getOnboardingMetadata() {
    const { data } = await axios.get(`${BACKEND_URL}/onboarding/meta`);
    return data;
  },

  async searchOnboardingArtists(query: string) {
    const { data } = await axios.get(`${BACKEND_URL}/onboarding/search-artists?query=${encodeURIComponent(query)}`);
    return data;
  },

  async updateProfile(name?: string, email?: string, preferredLanguages?: string[], preferredArtists?: string[], preferredArtistMbids?: string[]) {
    const token = getAuthToken();
    const { data } = await axios.patch(
      `${BACKEND_URL}/user/profile`,
      { name, email, preferredLanguages, preferredArtists, preferredArtistMbids },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return data;
  },

  async updatePassword(currentPassword: string, newPassword: string) {
    const token = getAuthToken();
    const { data } = await axios.patch(
      `${BACKEND_URL}/user/password`,
      { currentPassword, newPassword },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return data;
  },

  async deleteAccount() {
    const token = getAuthToken();
    const { data } = await axios.delete(
      `${BACKEND_URL}/user`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return data;
  }
};
