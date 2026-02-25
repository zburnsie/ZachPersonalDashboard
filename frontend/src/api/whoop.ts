import client from './client';

type WhoopParams = { start?: string; end?: string; nextToken?: string };

export const whoopApi = {
  getAuthUrl: () =>
    client.get<{ url: string }>('/whoop/auth-url').then((r) => r.data.url),

  getRecovery: (params?: WhoopParams) =>
    client.get('/whoop/recovery', { params }).then((r) => r.data),

  getSleep: (params?: WhoopParams) =>
    client.get('/whoop/sleep', { params }).then((r) => r.data),

  getWorkouts: (params?: WhoopParams) =>
    client.get('/whoop/workouts', { params }).then((r) => r.data),

  getCycles: (params?: WhoopParams) =>
    client.get('/whoop/cycles', { params }).then((r) => r.data),
};
