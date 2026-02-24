import { useQuery } from '@tanstack/react-query';
import client from '../api/client';
import styles from './Page.module.css';

const letterboxdApi = {
  getDiary: () => client.get('/letterboxd/diary').then((r) => r.data),
  getStats: () => client.get('/letterboxd/stats').then((r) => r.data),
  getWatchlist: () => client.get('/letterboxd/watchlist').then((r) => r.data),
};

export function Movies() {
  const { data: diary, isLoading: loadingDiary } = useQuery({
    queryKey: ['letterboxd', 'diary'],
    queryFn: () => letterboxdApi.getDiary(),
  });

  const { data: stats } = useQuery({
    queryKey: ['letterboxd', 'stats'],
    queryFn: () => letterboxdApi.getStats(),
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Movies</h1>
      </div>

      {stats && (
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.totalFilmsLogged}</span>
            <span className={styles.statLabel}>Films Logged</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.averageRating?.toFixed(1) || '—'}</span>
            <span className={styles.statLabel}>Avg Rating</span>
          </div>
          {stats.mostRecentFilm && (
            <div className={styles.statCard}>
              <span className={styles.statValue} style={{ fontSize: '1rem' }}>{stats.mostRecentFilm}</span>
              <span className={styles.statLabel}>Most Recent</span>
            </div>
          )}
        </div>
      )}

      <div className={styles.card}>
        <h2 className={styles.cardHeading}>Recently Watched</h2>
        {loadingDiary && <p className={styles.loading}>Loading Letterboxd diary...</p>}
        {diary && Array.isArray(diary) && diary.map((film: { title: string; rating?: number; published: string; link?: string }, i: number) => (
          <div key={i} className={styles.filmRow}>
            <div>
              <span className={styles.filmTitle}>{film.title}</span>
              {film.rating && (
                <span className={styles.filmRating}>
                  {'★'.repeat(Math.floor(film.rating))}{film.rating % 1 ? '½' : ''}
                </span>
              )}
            </div>
            <span className={styles.filmDate}>{new Date(film.published).toLocaleDateString()}</span>
          </div>
        ))}
        {!loadingDiary && (!diary || !diary.length) && (
          <p className={styles.hint}>Set your Letterboxd username in the backend config to load your diary.</p>
        )}
      </div>
    </div>
  );
}
