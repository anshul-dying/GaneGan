import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_SAAVN_API;

export const api = {
  searchAll: async (query: string) => {
    const { data } = await axios.get(`${BASE_URL}/search?query=${query}`);
    // The global search might not have downloadUrls. 
    // If it's a song, we might need to use searchSongs instead for better data.
    return data.data;
  },

  searchSongs: async (query: string) => {
    const { data } = await axios.get(`${BASE_URL}/search/songs?query=${query}`);
    return data.data.results;
  },
  
  getTrending: async () => {
    const { data } = await axios.get(`${BASE_URL}/search/songs?query=trending`);
    return data.data.results;
  },

  getAlbum: async (id: string) => {
    const { data } = await axios.get(`${BASE_URL}/albums?id=${encodeURIComponent(id)}`);
    return data.data;
  },

  getPlaylist: async (id: string) => {
    const { data } = await axios.get(`${BASE_URL}/playlists?id=${encodeURIComponent(id)}`);
    return data.data;
  },

  getArtist: async (id: string) => {
    const { data } = await axios.get(`${BASE_URL}/artists?id=${encodeURIComponent(id)}`);
    return data.data;
  },

  getSongDetails: async (id: string) => {
    // saavn.sumit.co (and most Saavn wrappers) expect `ids=`, not `id=`; `id` alone returns 400.
    const { data } = await axios.get(
      `${BASE_URL}/songs?ids=${encodeURIComponent(id)}`
    );
    if (data && typeof data === 'object' && 'success' in data && (data as { success?: boolean }).success === false) {
      return undefined;
    }
    const list = data?.data;
    if (!Array.isArray(list) || list.length === 0) {
      return undefined;
    }
    return list[0];
  },

  getHomePageData: async () => {
    // Note: The API might have specific endpoints for charts/trending.
    // For now, we'll use a search query for 'top charts' or similar.
    const { data } = await axios.get(`${BASE_URL}/search/songs?query=latest`);
    return data.data.results;
  }
};
