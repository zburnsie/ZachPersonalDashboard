import client from './client';
import type { Goal, CreateGoal, GoalStatus } from '../types';

export const goalsApi = {
  getAll: (params?: { category?: string; status?: GoalStatus }) =>
    client.get<Goal[]>('/goals', { params }).then((r) => r.data),

  getById: (id: number) =>
    client.get<Goal>(`/goals/${id}`).then((r) => r.data),

  create: (data: CreateGoal) =>
    client.post<Goal>('/goals', data).then((r) => r.data),

  update: (id: number, data: Partial<Goal>) =>
    client.put<Goal>(`/goals/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    client.delete(`/goals/${id}`),

  addMilestone: (goalId: number, title: string) =>
    client.post(`/goals/${goalId}/milestones`, { title }).then((r) => r.data),

  completeMilestone: (goalId: number, milestoneId: number) =>
    client.patch(`/goals/${goalId}/milestones/${milestoneId}/complete`),
};
