import { useQuery } from '@tanstack/react-query';
import { spotifyApi } from '../api/spotify';
import styles from './Page.module.css';

export function Music() {
  const { data: nowPlaying } = useQuery({
    queryKey: ['spotify', 'now-playing'],
    queryFn: () => spotifyApi.getNowPlaying(),
    refetchInterval: 30000,
  });

  const { data: topTracks, isLoading: loadingTracks } = useQuery({
    queryKey: ['spotify', 'top-tracks'],
    queryFn: () => spotifyApi.getTopTracks('medium_term', 10),
  });

  const { data: topArtists, isLoading: loadingArtists } = useQuery({
    queryKey: ['spotify', 'top-artists'],
    queryFn: () => spotifyApi.getTopArtists('medium_term', 10),
  });

  const connectSpotify = async () => {
    const url = await spotifyApi.getAuthUrl();
    window.location.href = url;
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Music</h1>
        <button className={styles.primaryBtn} onClick={connectSpotify}>Connect Spotify</button>
      </div>

      {nowPlaying && (
        <div className={styles.nowPlaying}>
          <span className={styles.nowPlayingLabel}>Now Playing</span>
          <pre style={{ fontSize: '0.8rem', color: '#9ca3af', overflow: 'hidden', whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(nowPlaying, null, 2)}
          </pre>
        </div>
      )}

      <div className={styles.twoCol}>
        <div className={styles.card}>
          <h2 className={styles.cardHeading}>Top Tracks (6 months)</h2>
          {loadingTracks && <p className={styles.loading}>Loading...</p>}
          <pre style={{ fontSize: '0.75rem', color: '#6b7280', overflow: 'auto', maxHeight: 400 }}>
            {JSON.stringify(topTracks, null, 2)}
          </pre>
        </div>
        <div className={styles.card}>
          <h2 className={styles.cardHeading}>Top Artists (6 months)</h2>
          {loadingArtists && <p className={styles.loading}>Loading...</p>}
          <pre style={{ fontSize: '0.75rem', color: '#6b7280', overflow: 'auto', maxHeight: 400 }}>
            {JSON.stringify(topArtists, null, 2)}
          </pre>
        </div>
      </div>

      <p className={styles.hint}>
        Connect Spotify to see your listening habits. Once connected, this page will show track lists, artists, and listening history visualizations.
      </p>
    </div>
  );
}
