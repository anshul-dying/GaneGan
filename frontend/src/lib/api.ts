import axios from 'axios';

const BASE_URL = 'https://saavn.sumit.co/api';

export const api = {
  searchAll: async (query: string) => {
    const { data } = await axios.get(`${BASE_URL}/search?query=${query}`);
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
