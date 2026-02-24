import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { basketballApi } from '../api/basketball';
import type { BasketballStats } from '../types';
import styles from './Page.module.css';

const emptyStats: BasketballStats = {
  points: 0, assists: 0, rebounds: 0, steals: 0, blocks: 0, turnovers: 0,
  fieldGoalsMade: 0, fieldGoalsAttempted: 0,
  threePointersMade: 0, threePointersAttempted: 0,
  freeThrowsMade: 0, freeThrowsAttempted: 0, minutesPlayed: 0,
};

export function Basketball() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    opponent: '', isWin: false, teamScore: 0, opponentScore: 0,
    location: '', notes: '', stats: emptyStats,
  });

  const { data: games = [], isLoading } = useQuery({
    queryKey: ['basketball'],
    queryFn: () => basketballApi.getAll(),
  });

  const { data: summary } = useQuery({
    queryKey: ['basketball', 'summary'],
    queryFn: () => basketballApi.getSummary(),
  });

  const createMutation = useMutation({
    mutationFn: basketballApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['basketball'] });
      setShowForm(false);
      setForm({ date: new Date().toISOString().split('T')[0], opponent: '', isWin: false, teamScore: 0, opponentScore: 0, location: '', notes: '', stats: emptyStats });
    },
  });

  const stat = (label: string, key: keyof BasketballStats) => (
    <div className={styles.formField}>
      <label className={styles.fieldLabel}>{label}</label>
      <input type="number" min={0} value={form.stats[key]} onChange={(e) => setForm({ ...form, stats: { ...form.stats, [key]: +e.target.value } })} className={styles.input} />
    </div>
  );

  if (isLoading) return <div className={styles.page}><p className={styles.loading}>Loading...</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.heading}>Basketball</h1>
        <button className={styles.primaryBtn} onClick={() => setShowForm(true)}>+ Log Game</button>
      </div>

      {summary && summary.gamesPlayed > 0 && (
        <div className={styles.statsRow}>
          {[
            { label: 'Record', value: `${summary.wins}-${summary.losses}` },
            { label: 'Win %', value: `${summary.winPercent}%` },
            { label: 'PPG', value: summary.avgPoints },
            { label: 'APG', value: summary.avgAssists },
            { label: 'RPG', value: summary.avgRebounds },
            { label: 'FG%', value: `${summary.fieldGoalPercent}%` },
            { label: '3P%', value: `${summary.threePointPercent}%` },
            { label: 'FT%', value: `${summary.freeThrowPercent}%` },
          ].map(({ label, value }) => (
            <div key={label} className={styles.statCard}>
              <span className={styles.statValue}>{value}</span>
              <span className={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <form className={styles.form} onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}>
          <h3 style={{ marginBottom: '1rem', color: '#9ca3af' }}>Game Info</h3>
          <div className={styles.formRow}>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={styles.input} />
            <input placeholder="Opponent" required value={form.opponent} onChange={(e) => setForm({ ...form, opponent: e.target.value })} className={styles.input} />
          </div>
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label className={styles.fieldLabel}>Your Score</label>
              <input type="number" value={form.teamScore} onChange={(e) => setForm({ ...form, teamScore: +e.target.value })} className={styles.input} />
            </div>
            <div className={styles.formField}>
              <label className={styles.fieldLabel}>Their Score</label>
              <input type="number" value={form.opponentScore} onChange={(e) => setForm({ ...form, opponentScore: +e.target.value, isWin: form.teamScore > +e.target.value })} className={styles.input} />
            </div>
            <label className={styles.checkLabel}>
              <input type="checkbox" checked={form.isWin} onChange={(e) => setForm({ ...form, isWin: e.target.checked })} />
              Win
            </label>
          </div>
          <h3 style={{ margin: '1rem 0 0.75rem', color: '#9ca3af' }}>Your Stats</h3>
          <div className={styles.statsFormGrid}>
            {stat('Points', 'points')}
            {stat('Assists', 'assists')}
            {stat('Rebounds', 'rebounds')}
            {stat('Steals', 'steals')}
            {stat('Blocks', 'blocks')}
            {stat('Turnovers', 'turnovers')}
            {stat('FGM', 'fieldGoalsMade')}
            {stat('FGA', 'fieldGoalsAttempted')}
            {stat('3PM', 'threePointersMade')}
            {stat('3PA', 'threePointersAttempted')}
            {stat('FTM', 'freeThrowsMade')}
            {stat('FTA', 'freeThrowsAttempted')}
            {stat('Min', 'minutesPlayed')}
          </div>
          <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={styles.textarea} rows={3} />
          <div className={styles.formActions}>
            <button type="button" className={styles.ghostBtn} onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className={styles.primaryBtn} disabled={createMutation.isPending}>Save Game</button>
          </div>
        </form>
      )}

      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <span>Date</span><span>Opponent</span><span>Score</span>
          <span>Pts</span><span>Ast</span><span>Reb</span><span>Stl</span><span>Blk</span>
        </div>
        {games.map((game) => (
          <div key={game.id} className={`${styles.tableRow} ${game.isWin ? styles.win : styles.loss}`}>
            <span>{new Date(game.date).toLocaleDateString()}</span>
            <span>{game.opponent}</span>
            <span>{game.teamScore}-{game.opponentScore}</span>
            <span>{game.stats.points}</span>
            <span>{game.stats.assists}</span>
            <span>{game.stats.rebounds}</span>
            <span>{game.stats.steals}</span>
            <span>{game.stats.blocks}</span>
          </div>
        ))}
        {!games.length && <p className={styles.empty}>No games logged yet</p>}
      </div>
    </div>
  );
}
