import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { whoopApi } from '../api/whoop';
import styles from './Page.module.css';

export function Fitness() {
  const [tab, setTab] = useState<'recovery' | 'sleep' | 'workouts'>('recovery');

  const { data: recovery, isLoading: loadingRecovery } = useQuery({
    queryKey: ['whoop', 'recovery'],
    queryFn: () => whoopApi.getRecovery(),
  });

  const { data: sleep, isLoading: loadingSleep } = useQuery({
    queryKey: ['whoop', 'sleep'],
    queryFn: () => whoopApi.getSleep(),
  });

  const { data: workouts, isLoading: loadingWorkouts } = useQuery({
    queryKey: ['whoop', 'workouts'],
    queryFn: () => whoopApi.getWorkouts(),
  });

  const connectWhoop = async () => {
    const url = await whoopApi.getAuthUrl();
    window.location.href = url;
  };

  const isLoading = loadingRecovery || loadingSleep || loadingWorkouts;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Fitness</h1>
        <button className={styles.primaryBtn} onClick={connectWhoop}>Connect Whoop</button>
      </div>

      <div className={styles.tabs}>
        {(['recovery', 'sleep', 'workouts'] as const).map((t) => (
          <button key={t} className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {isLoading && <p className={styles.loading}>Loading Whoop data...</p>}

      {!isLoading && (
        <div className={styles.jsonPreview}>
          <pre>{JSON.stringify(tab === 'recovery' ? recovery : tab === 'sleep' ? sleep : workouts, null, 2)}</pre>
        </div>
      )}

      <p className={styles.hint}>
        Connect your Whoop account to see recovery scores, sleep stages, and workout data.
        Once connected, this page will display charts and detailed metrics.
      </p>
    </div>
  );
}
