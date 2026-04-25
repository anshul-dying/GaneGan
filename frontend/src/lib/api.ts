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
    const { data } = await axios.get(`${BASE_URL}/albums?id=${id}`);
    return data.data;
  },

  getSongDetails: async (id: string) => {
    const { data } = await axios.get(`${BASE_URL}/songs?id=${id}`);
    return data.data[0];
  },

  getHomePageData: async () => {
    // Note: The API might have specific endpoints for charts/trending.
    // For now, we'll use a search query for 'top charts' or similar.
    const { data } = await axios.get(`${BASE_URL}/search/songs?query=latest`);
    return data.data.results;
  }
};
