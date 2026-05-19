// To bypass CORS in the browser for development, we use a proxy.
// corsproxy.io is generally reliable for quick prototyping.
const PROXY_URL = 'https://corsproxy.io/?';
const BASE_URL = 'https://api.deezer.com';
const DEFAULT_LIMIT = 100;

const isLocalDev = import.meta.env.DEV || ['localhost', '127.0.0.1'].includes(window.location.hostname);
const isDesktop = Boolean(window.vibraDesktop?.isDesktop);

const withLimit = (endpoint, limit = DEFAULT_LIMIT) => {
  if (!limit) return endpoint;
  const separator = endpoint.includes('?') ? '&' : '?';
  return `${endpoint}${separator}limit=${limit}`;
};

const fetchDeezer = async (endpoint) => {
  try {
    const url = isLocalDev || isDesktop
      ? `${PROXY_URL}${encodeURIComponent(`${BASE_URL}${endpoint}`)}`
      : `/api/deezer?endpoint=${encodeURIComponent(endpoint)}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Deezer API Error: ${response.status}`);
    }
    const data = await response.json();
    if (data.error) {
      throw new Error(`Deezer API Error: ${data.error.message}`);
    }
    return data;
  } catch (error) {
    console.error('Error fetching Deezer API:', error);
    throw error;
  }
};

export const deezerApi = {
  // Chart endpoints
  getTopTracks: (limit = DEFAULT_LIMIT) => fetchDeezer(withLimit('/chart/0/tracks', limit)),
  getTopArtists: (limit = 50) => fetchDeezer(withLimit('/chart/0/artists', limit)),
  getTopPlaylists: (limit = 50) => fetchDeezer(withLimit('/chart/0/playlists', limit)),
  
  // Search endpoints
  search: (query, limit = DEFAULT_LIMIT) => fetchDeezer(withLimit(`/search?q=${encodeURIComponent(query)}`, limit)),
  searchPlaylists: (query, limit = 50) => fetchDeezer(withLimit(`/search/playlist?q=${encodeURIComponent(query)}`, limit)),
  
  // Specific entities
  getPlaylist: (id) => fetchDeezer(`/playlist/${id}`),
  getPlaylistTracks: (id, limit = DEFAULT_LIMIT) => fetchDeezer(withLimit(`/playlist/${id}/tracks`, limit)),
  getArtistAlbums: (id, limit = 50) => fetchDeezer(withLimit(`/artist/${id}/albums`, limit)),
  getArtistTopTracks: (id, limit = 50) => fetchDeezer(withLimit(`/artist/${id}/top`, limit)),
  getArtistRelated: (id, limit = 50) => fetchDeezer(withLimit(`/artist/${id}/related`, limit)),
  
  // Genres
  getGenres: () => fetchDeezer('/genre'),
  getGenreArtists: (id, limit = 50) => fetchDeezer(withLimit(`/genre/${id}/artists`, limit)),
};
