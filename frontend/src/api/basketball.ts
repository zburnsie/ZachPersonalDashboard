import client from './client';
import type { BasketballGame, BasketballSeasonSummary } from '../types';

export const basketballApi = {
  getAll: (params?: { from?: string; to?: string }) =>
    client.get<BasketballGame[]>('/basketball', { params }).then((r) => r.data),

  getById: (id: number) =>
    client.get<BasketballGame>(`/basketball/${id}`).then((r) => r.data),

  getSummary: (params?: { from?: string; to?: string }) =>
    client.get<BasketballSeasonSummary>('/basketball/summary', { params }).then((r) => r.data),

  create: (data: Omit<BasketballGame, 'id' | 'createdAt'>) =>
    client.post<BasketballGame>('/basketball', data).then((r) => r.data),

  delete: (id: number) =>
    client.delete(`/basketball/${id}`),
};
