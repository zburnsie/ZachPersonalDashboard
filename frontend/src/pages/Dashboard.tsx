import { useQuery } from '@tanstack/react-query';
import { journalApi } from '../api/journal';
import { goalsApi } from '../api/goals';
import { basketballApi } from '../api/basketball';
import styles from './Dashboard.module.css';

export function Dashboard() {
  const { data: recentJournal } = useQuery({
    queryKey: ['journal', 'recent'],
    queryFn: () => journalApi.getAll({ to: new Date().toISOString() }),
  });

  const { data: activeGoals } = useQuery({
    queryKey: ['goals', 'active'],
    queryFn: () => goalsApi.getAll({ status: 'Active' }),
  });

  const { data: basketballSummary } = useQuery({
    queryKey: ['basketball', 'summary'],
    queryFn: () => basketballApi.getSummary(),
  });

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Dashboard</h1>

      <div className={styles.grid}>
        <div className={styles.card}>
          <h2>Recent Journal</h2>
          {recentJournal?.slice(0, 3).map((entry) => (
            <div key={entry.id} className={styles.listItem}>
              <span className={styles.label}>{new Date(entry.date).toLocaleDateString()}</span>
              <span>{entry.title}</span>
            </div>
          ))}
          {!recentJournal?.length && <p className={styles.empty}>No entries yet</p>}
        </div>

        <div className={styles.card}>
          <h2>Active Goals</h2>
          {activeGoals?.slice(0, 4).map((goal) => (
            <div key={goal.id} className={styles.listItem}>
              <span className={styles.badge}>{goal.category}</span>
              <span>{goal.title}</span>
              {goal.progressPercent != null && (
                <div className={styles.progressBar}>
                  <div style={{ width: `${goal.progressPercent}%` }} />
                </div>
              )}
            </div>
          ))}
          {!activeGoals?.length && <p className={styles.empty}>No active goals</p>}
        </div>

        {basketballSummary && (
          <div className={styles.card}>
            <h2>Basketball Season</h2>
            <div className={styles.statGrid}>
              <div className={styles.stat}>
                <span className={styles.statValue}>{basketballSummary.gamesPlayed}</span>
                <span className={styles.statLabel}>Games</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>{basketballSummary.winPercent}%</span>
                <span className={styles.statLabel}>Win %</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>{basketballSummary.avgPoints}</span>
                <span className={styles.statLabel}>PPG</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>{basketballSummary.avgAssists}</span>
                <span className={styles.statLabel}>APG</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
