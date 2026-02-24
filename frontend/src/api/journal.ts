import client from './client';
import type { JournalEntry, CreateJournalEntry } from '../types';

export const journalApi = {
  getAll: (params?: { from?: string; to?: string; tag?: string }) =>
    client.get<JournalEntry[]>('/journal', { params }).then((r) => r.data),

  getById: (id: number) =>
    client.get<JournalEntry>(`/journal/${id}`).then((r) => r.data),

  create: (data: CreateJournalEntry) =>
    client.post<JournalEntry>('/journal', data).then((r) => r.data),

  update: (id: number, data: Partial<CreateJournalEntry>) =>
    client.put<JournalEntry>(`/journal/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    client.delete(`/journal/${id}`),
};
