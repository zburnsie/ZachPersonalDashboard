import client from './client';

export const spotifyApi = {
  getStatus: () =>
    client.get<{ connected: boolean }>('/spotify/status').then((r) => r.data),

  getAuthUrl: () =>
    client.get<{ url: string }>('/spotify/auth-url').then((r) => r.data.url),

  getNowPlaying: () =>
    client.get('/spotify/now-playing').then((r) => r.data),

  getRecentlyPlayed: (limit = 20) =>
    client.get('/spotify/recently-played', { params: { limit } }).then((r) => r.data),

  getTopTracks: (timeRange = 'medium_term', limit = 20) =>
    client.get('/spotify/top-tracks', { params: { timeRange, limit } }).then((r) => r.data),

  getTopArtists: (timeRange = 'medium_term', limit = 20) =>
    client.get('/spotify/top-artists', { params: { timeRange, limit } }).then((r) => r.data),
};
