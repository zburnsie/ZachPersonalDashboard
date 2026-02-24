import client from './client';

export const whoopApi = {
  getAuthUrl: () =>
    client.get<{ url: string }>('/whoop/auth-url').then((r) => r.data.url),

  getRecovery: (params?: { start?: string; end?: string }) =>
    client.get('/whoop/recovery', { params }).then((r) => r.data),

  getSleep: (params?: { start?: string; end?: string }) =>
    client.get('/whoop/sleep', { params }).then((r) => r.data),

  getWorkouts: (params?: { start?: string; end?: string }) =>
    client.get('/whoop/workouts', { params }).then((r) => r.data),

  getCycles: (params?: { start?: string; end?: string }) =>
    client.get('/whoop/cycles', { params }).then((r) => r.data),
};
