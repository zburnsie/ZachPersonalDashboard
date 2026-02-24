import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { goalsApi } from '../api/goals';
import type { CreateGoal, GoalStatus } from '../types';
import styles from './Page.module.css';

const STATUS_COLORS: Record<GoalStatus, string> = {
  Active: '#22c55e',
  Completed: '#60a5fa',
  Paused: '#f59e0b',
  Abandoned: '#6b7280',
};

export function Goals() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateGoal>({ title: '', description: '', category: 'personal', targetDate: '' });

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: () => goalsApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: goalsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals'] });
      setShowForm(false);
      setForm({ title: '', description: '', category: 'personal', targetDate: '' });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: GoalStatus }) =>
      goalsApi.update(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['goals'] }),
  });

  const completeMilestoneMutation = useMutation({
    mutationFn: ({ goalId, milestoneId }: { goalId: number; milestoneId: number }) =>
      goalsApi.completeMilestone(goalId, milestoneId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['goals'] }),
  });

  if (isLoading) return <div className={styles.page}><p className={styles.loading}>Loading...</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Goals</h1>
        <button className={styles.primaryBtn} onClick={() => setShowForm(true)}>+ New Goal</button>
      </div>

      {showForm && (
        <form className={styles.form} onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}>
          <input placeholder="Goal title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={styles.input} />
          <input placeholder="Description (optional)" value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} className={styles.input} />
          <div className={styles.formRow}>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={styles.input}>
              <option value="personal">Personal</option>
              <option value="fitness">Fitness</option>
              <option value="career">Career</option>
              <option value="education">Education</option>
              <option value="financial">Financial</option>
              <option value="health">Health</option>
            </select>
            <input type="date" value={form.targetDate ?? ''} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} className={styles.input} />
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostBtn} onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className={styles.primaryBtn} disabled={createMutation.isPending}>Create Goal</button>
          </div>
        </form>
      )}

      <div className={styles.cardGrid}>
        {goals.map((goal) => (
          <div key={goal.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.badge} style={{ color: STATUS_COLORS[goal.status] }}>{goal.status}</span>
              <span className={styles.categoryBadge}>{goal.category}</span>
            </div>
            <h3 className={styles.cardTitle}>{goal.title}</h3>
            {goal.description && <p className={styles.cardDesc}>{goal.description}</p>}
            {goal.targetDate && (
              <p className={styles.cardMeta}>Target: {new Date(goal.targetDate).toLocaleDateString()}</p>
            )}
            {goal.progressPercent != null && (
              <div className={styles.progressWrap}>
                <div className={styles.progressBar}>
                  <div style={{ width: `${goal.progressPercent}%` }} />
                </div>
                <span className={styles.progressLabel}>{goal.progressPercent}%</span>
              </div>
            )}
            {goal.milestones.length > 0 && (
              <div className={styles.milestones}>
                {goal.milestones.map((m) => (
                  <div key={m.id} className={styles.milestone}>
                    <input type="checkbox" checked={m.isCompleted} readOnly onChange={() => {
                      if (!m.isCompleted) completeMilestoneMutation.mutate({ goalId: goal.id, milestoneId: m.id });
                    }} />
                    <span style={{ textDecoration: m.isCompleted ? 'line-through' : 'none', color: m.isCompleted ? '#6b7280' : 'inherit' }}>
                      {m.title}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {goal.status === 'Active' && (
              <button className={styles.ghostBtn} style={{ marginTop: '0.75rem', width: '100%' }}
                onClick={() => updateStatusMutation.mutate({ id: goal.id, status: 'Completed' })}>
                Mark Complete
              </button>
            )}
          </div>
        ))}
        {!goals.length && <p className={styles.empty}>No goals yet. Set your first one!</p>}
      </div>
    </div>
  );
}
