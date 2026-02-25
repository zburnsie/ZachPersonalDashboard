import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { spotifyApi } from '../api/spotify';
import styles from './Music.module.css';

type TimeRange = 'short_term' | 'medium_term' | 'long_term';
type MusicTab = 'tracks' | 'artists' | 'recent';

interface SpotifyImage { url: string; }
interface SpotifyArtistRef { name: string; }
interface SpotifyAlbum { name: string; images: SpotifyImage[]; }
interface SpotifyTrack {
  name: string;
  artists: SpotifyArtistRef[];
  album: SpotifyAlbum;
  duration_ms: number;
  popularity: number;
}
interface SpotifyArtistFull {
  name: string;
  genres: string[];
  popularity: number;
  images: SpotifyImage[];
}
interface NowPlayingResponse {
  is_playing: boolean;
  progress_ms: number;
  item: SpotifyTrack;
}
interface TopTracksResponse { items: SpotifyTrack[]; }
interface TopArtistsResponse { items: SpotifyArtistFull[]; }
interface RecentlyPlayedResponse {
  items: { track: SpotifyTrack; played_at: string }[];
}

const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  short_term: '4 Wks',
  medium_term: '6 Mo',
  long_term: 'All Time',
};

function fmtDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function fmtPlayedAt(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffH = Math.floor(diffMs / 3600000);
  if (diffH < 1) return 'just now';
  if (diffH < 24) return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}

export function Music() {
  const [tab, setTab] = useState<MusicTab>('tracks');
  const [timeRange, setTimeRange] = useState<TimeRange>('medium_term');

  const { data: status, isLoading: statusLoading } = useQuery({
    queryKey: ['spotify', 'status'],
    queryFn: () => spotifyApi.getStatus(),
    retry: false,
  });

  const connected = status?.connected ?? false;

  const { data: nowPlaying } = useQuery<NowPlayingResponse | null>({
    queryKey: ['spotify', 'now-playing'],
    queryFn: () => spotifyApi.getNowPlaying(),
    refetchInterval: 30000,
    enabled: connected,
  });

  const { data: topTracks, isLoading: loadingTracks } = useQuery<TopTracksResponse>({
    queryKey: ['spotify', 'top-tracks', timeRange],
    queryFn: () => spotifyApi.getTopTracks(timeRange, 20),
    enabled: connected && tab === 'tracks',
  });

  const { data: topArtists, isLoading: loadingArtists } = useQuery<TopArtistsResponse>({
    queryKey: ['spotify', 'top-artists', timeRange],
    queryFn: () => spotifyApi.getTopArtists(timeRange, 20),
    enabled: connected && tab === 'artists',
  });

  const { data: recentlyPlayed, isLoading: loadingRecent } = useQuery<RecentlyPlayedResponse>({
    queryKey: ['spotify', 'recently-played'],
    queryFn: () => spotifyApi.getRecentlyPlayed(20),
    enabled: connected && tab === 'recent',
  });

  const connectSpotify = async () => {
    const url = await spotifyApi.getAuthUrl();
    window.location.href = url;
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Music</h1>
        <button
          className={connected ? styles.ghostBtn : styles.primaryBtn}
          onClick={connectSpotify}
        >
          {connected ? 'Reconnect' : 'Connect Spotify'}
        </button>
      </div>

      {statusLoading && <p className={styles.loading}>Checking connection</p>}

      {!statusLoading && !connected && (
        <div className={styles.connectPrompt}>
          <div className={styles.connectIcon}>♪</div>
          <p className={styles.connectText}>
            Connect your Spotify account to view your top tracks, artists, and listening history.
          </p>
          <button className={styles.primaryBtn} onClick={connectSpotify}>
            Connect Spotify
          </button>
        </div>
      )}

      {connected && (
        <>
          {nowPlaying?.is_playing && nowPlaying.item && (
            <div className={styles.nowPlaying}>
              <div className={styles.nowPlayingLabel}>▶ Now Playing</div>
              <div className={styles.nowPlayingTrack}>{nowPlaying.item.name}</div>
              <div className={styles.nowPlayingArtist}>
                {nowPlaying.item.artists.map((a) => a.name).join(', ')}
              </div>
              <div className={styles.nowPlayingAlbum}>{nowPlaying.item.album.name}</div>
              <div className={styles.progressWrap}>
                <div className={styles.progressBar}>
                  <div
                    style={{
                      width: `${(nowPlaying.progress_ms / nowPlaying.item.duration_ms) * 100}%`,
                    }}
                  />
                </div>
                <span className={styles.progressLabel}>
                  {fmtDuration(nowPlaying.progress_ms)} / {fmtDuration(nowPlaying.item.duration_ms)}
                </span>
              </div>
            </div>
          )}

          <div className={styles.controls}>
            <div className={styles.tabs}>
              {(['tracks', 'artists', 'recent'] as MusicTab[]).map((t) => (
                <button
                  key={t}
                  className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t === 'tracks' ? 'Top Tracks' : t === 'artists' ? 'Top Artists' : 'Recent'}
                </button>
              ))}
            </div>

            {tab !== 'recent' && (
              <div className={styles.timeRange}>
                {(Object.keys(TIME_RANGE_LABELS) as TimeRange[]).map((r) => (
                  <button
                    key={r}
                    className={`${styles.rangeBtn} ${timeRange === r ? styles.rangeBtnActive : ''}`}
                    onClick={() => setTimeRange(r)}
                  >
                    {TIME_RANGE_LABELS[r]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tab === 'tracks' && (
            <div className={styles.dataTable}>
              <div className={`${styles.tableHead} ${styles.trackGrid}`}>
                <span>#</span>
                <span>Track</span>
                <span>Album</span>
                <span>Time</span>
              </div>
              {loadingTracks && <p className={styles.loading}>Loading</p>}
              {topTracks?.items.map((track, i) => (
                <div key={i} className={`${styles.tableRow} ${styles.trackGrid}`}>
                  <span className={styles.rankCell}>{i + 1}</span>
                  <div>
                    <div className={styles.trackName}>{track.name}</div>
                    <div className={styles.trackArtist}>
                      {track.artists.map((a) => a.name).join(', ')}
                    </div>
                  </div>
                  <span className={styles.albumCell}>{track.album.name}</span>
                  <span className={styles.durationCell}>{fmtDuration(track.duration_ms)}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'artists' && (
            <div className={styles.dataTable}>
              <div className={`${styles.tableHead} ${styles.artistGrid}`}>
                <span>#</span>
                <span>Artist</span>
                <span>Genres</span>
              </div>
              {loadingArtists && <p className={styles.loading}>Loading</p>}
              {topArtists?.items.map((artist, i) => (
                <div key={i} className={`${styles.tableRow} ${styles.artistGrid}`}>
                  <span className={styles.rankCell}>{i + 1}</span>
                  <span className={styles.artistName}>{artist.name}</span>
                  <div className={styles.genreList}>
                    {artist.genres.slice(0, 3).map((g) => (
                      <span key={g} className={styles.genre}>{g}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'recent' && (
            <div className={styles.dataTable}>
              <div className={`${styles.tableHead} ${styles.recentGrid}`}>
                <span>When</span>
                <span>Track</span>
                <span>Album</span>
              </div>
              {loadingRecent && <p className={styles.loading}>Loading</p>}
              {recentlyPlayed?.items.map((item, i) => (
                <div key={i} className={`${styles.tableRow} ${styles.recentGrid}`}>
                  <span className={styles.dateCell}>{fmtPlayedAt(item.played_at)}</span>
                  <div>
                    <div className={styles.trackName}>{item.track.name}</div>
                    <div className={styles.trackArtist}>
                      {item.track.artists.map((a) => a.name).join(', ')}
                    </div>
                  </div>
                  <span className={styles.albumCell}>{item.track.album.name}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
