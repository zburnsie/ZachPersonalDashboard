import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { whoopApi } from '../api/whoop';
import s from './Fitness.module.css';

// ── Types ────────────────────────────────────────────────────────────────────

interface RecoveryRecord {
  cycle_id: number;
  created_at: string;
  score_state: string;
  score?: {
    recovery_score: number;
    resting_heart_rate: number;
    hrv_rmssd_milli: number;
    spo2_percentage: number;
    skin_temp_celsius: number;
    user_calibrating: boolean;
  };
}

interface SleepRecord {
  id: string;
  start: string;
  end: string;
  score_state: string;
  score?: {
    sleep_performance_percentage: number;
    sleep_efficiency_percentage: number;
    respiratory_rate: number;
    stage_summary?: {
      total_in_bed_time_milli: number;
      total_awake_time_milli: number;
      total_light_sleep_time_milli: number;
      total_slow_wave_sleep_time_milli: number;
      total_rem_sleep_time_milli: number;
    };
  };
}

interface WorkoutRecord {
  id: string;
  start: string;
  end: string;
  sport_id: number;
  score_state: string;
  score?: {
    strain: number;
    average_heart_rate: number;
    max_heart_rate: number;
    kilojoule: number;
    distance_meter?: number;
  };
}

// ── Sport data ────────────────────────────────────────────────────────────────

const SPORT_NAMES: Record<number, string> = {
  [-1]: 'Activity',
  0: 'Running', 1: 'Cycling', 16: 'Baseball', 17: 'Basketball',
  18: 'Rowing', 19: 'Fencing', 20: 'Field Hockey', 21: 'Football',
  22: 'Golf', 24: 'Ice Hockey', 25: 'Lacrosse', 27: 'Rugby',
  28: 'Sailing', 29: 'Skiing', 30: 'Soccer', 31: 'Softball',
  32: 'Squash', 33: 'Swimming', 34: 'Tennis', 35: 'Track & Field',
  36: 'Volleyball', 37: 'Water Polo', 38: 'Wrestling', 39: 'Boxing',
  42: 'Dance', 43: 'Pilates', 44: 'Yoga', 45: 'Weightlifting',
  47: 'Cross Country Skiing', 48: 'Functional Fitness', 49: 'Duathlon',
  51: 'Gymnastics', 52: 'Hiking', 53: 'Horseback Riding', 55: 'Kayaking',
  56: 'Martial Arts', 57: 'Mountain Biking', 59: 'Powerlifting',
  60: 'Rock Climbing', 61: 'Paddleboarding', 62: 'Triathlon',
  63: 'Walking', 64: 'Surfing', 65: 'Elliptical', 66: 'Stairmaster',
  70: 'Meditation', 71: 'Other', 73: 'Diving', 74: 'Operations Tactical',
  75: 'Operations Medical', 76: 'Operations Flying', 77: 'Operations Water',
  82: 'Ultimate Frisbee', 83: 'Climber', 84: 'Jumping Rope',
  85: 'Australian Football', 86: 'Skateboarding', 101: 'Pickleball',
  102: 'Inline Skating', 103: 'Box Fitness', 104: 'Spikeball',
  105: 'Wheelchair Pushing', 106: 'Paddle Tennis', 107: 'Barre',
  108: 'Stage Performance', 109: 'High Stress Work', 110: 'Parkour',
  111: 'Gaelic Football', 112: 'Hurling', 113: 'Circus Arts',
  121: 'Massage Therapy', 123: 'Strength Training', 125: 'Watching Sports',
  126: 'Assault Bike', 127: 'Kickboxing', 128: 'Stretching',
  230: 'Table Tennis', 231: 'Badminton', 232: 'Netball', 233: 'Sauna',
  234: 'Disc Golf', 235: 'Yard Work', 236: 'Air Compression',
  237: 'Percussive Massage',
};

const SPORT_ICONS: Record<number, string> = {
  [-1]: '◈', 0: '▶', 1: '⊙', 16: '◉', 17: '●', 18: '≋', 19: '◇',
  20: '▷', 21: '◼', 22: '⛳', 24: '◆', 25: '◈', 27: '◼', 28: '◁',
  29: '▽', 30: '⬡', 31: '◉', 32: '◇', 33: '≋', 34: '◈', 35: '▶',
  36: '◈', 37: '≈', 38: '◼', 39: '◉', 42: '◇', 43: '◇', 44: '◇',
  45: '▲', 47: '▽', 48: '◈', 49: '▶', 51: '◇', 52: '▲', 55: '≋',
  56: '◉', 57: '▶', 59: '▲', 60: '◈', 62: '▶', 63: '›', 64: '≈',
  65: '◁', 66: '▲', 70: '◐', 71: '◈', 84: '◎', 123: '▲', 126: '◉',
  127: '◉', 128: '◇',
};

function sportIcon(id: number) { return SPORT_ICONS[id] ?? '◈'; }
function sportName(id: number) { return SPORT_NAMES[id] ?? `Sport ${id}`; }

// ── Helpers ───────────────────────────────────────────────────────────────────

function recoveryColor(score: number) {
  if (score >= 67) return '#1a8c0a';
  if (score >= 34) return '#9a7a00';
  return '#cc2244';
}

function strainColor(strain: number) {
  if (strain >= 18) return '#cc2244';
  if (strain >= 14) return '#c85a00';
  if (strain >= 10) return '#9a7a00';
  return '#005a8a';
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
}

function fmtTime(ms: number) {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function fmtDuration(start: string, end: string) {
  return fmtTime(new Date(end).getTime() - new Date(start).getTime());
}

// ── Recovery tab ──────────────────────────────────────────────────────────────

function RecoveryTab({ data }: { data: { records: RecoveryRecord[] } }) {
  const records = data?.records ?? [];
  if (!records.length) return <p className={s.empty}>// no records found</p>;

  const cols = '90px 80px 1fr 80px 90px 80px 90px';

  return (
    <div className={s.dataTable}>
      <div className={s.tableHead} style={{ gridTemplateColumns: cols }}>
        <span>Date</span>
        <span>Score</span>
        <span></span>
        <span>RHR</span>
        <span>HRV</span>
        <span>SpO₂</span>
        <span>Skin °C</span>
      </div>
      {records.map((r) => {
        const sc = r.score;
        const scored = r.score_state === 'SCORED' && sc;
        const color = scored ? recoveryColor(sc!.recovery_score) : undefined;
        return (
          <div key={r.cycle_id} className={s.tableRow} style={{ gridTemplateColumns: cols }}>
            <span className={s.dateCell}>{fmtDate(r.created_at)}</span>
            {scored ? (
              <>
                <span className={s.scoreCell} style={{ color }}>
                  {sc!.recovery_score}%
                </span>
                <div>
                  <div className={s.scoreBar} style={{ width: `${sc!.recovery_score}%`, background: color }} />
                </div>
                <span className={s.metricVal}>
                  {sc!.resting_heart_rate}<span className={s.metricUnit}>bpm</span>
                </span>
                <span className={s.metricVal}>
                  {sc!.hrv_rmssd_milli.toFixed(1)}<span className={s.metricUnit}>ms</span>
                </span>
                <span className={s.metricVal}>
                  {sc!.spo2_percentage.toFixed(1)}<span className={s.metricUnit}>%</span>
                </span>
                <span className={s.metricVal}>
                  {sc!.skin_temp_celsius.toFixed(1)}
                </span>
              </>
            ) : (
              <span className={s.unscored} style={{ gridColumn: '2 / -1' }}>
                {r.score_state.toLowerCase().replace('_', ' ')}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Sleep tab ─────────────────────────────────────────────────────────────────

function SleepTab({ data }: { data: { records: SleepRecord[] } }) {
  const records = data?.records ?? [];
  if (!records.length) return <p className={s.empty}>// no records found</p>;

  return (
    <div className={s.sleepList}>
      {records.map((r) => {
        const sc = r.score;
        const stages = sc?.stage_summary;
        const totalSleep = stages
          ? stages.total_light_sleep_time_milli + stages.total_slow_wave_sleep_time_milli + stages.total_rem_sleep_time_milli
          : 0;

        return (
          <div key={r.id} className={s.sleepCard}>
            <div className={s.sleepCardHeader}>
              <div>
                <div className={s.sleepDate}>◐ {fmtDate(r.start)}</div>
                <div className={s.sleepDuration}>{fmtDuration(r.start, r.end)} in bed</div>
              </div>
              {sc && (
                <div className={s.sleepPerfBlock}>
                  <div className={s.sleepPerfValue}>{Math.round(sc.sleep_performance_percentage)}%</div>
                  <div className={s.sleepPerfLabel}>performance</div>
                </div>
              )}
            </div>

            {sc && stages && totalSleep > 0 && (
              <>
                <div className={s.stageBar}>
                  <div style={{ width: `${(stages.total_awake_time_milli / stages.total_in_bed_time_milli) * 100}%`, background: '#c8bc98' }} />
                  <div style={{ width: `${(stages.total_light_sleep_time_milli / stages.total_in_bed_time_milli) * 100}%`, background: '#005a8a' }} />
                  <div style={{ width: `${(stages.total_slow_wave_sleep_time_milli / stages.total_in_bed_time_milli) * 100}%`, background: '#3a18a0' }} />
                  <div style={{ width: `${(stages.total_rem_sleep_time_milli / stages.total_in_bed_time_milli) * 100}%`, background: '#7a00cc' }} />
                </div>
                <div className={s.stageLegend}>
                  <span><span style={{ color: '#c8bc98' }}>█</span> WAKE {fmtTime(stages.total_awake_time_milli)}</span>
                  <span><span style={{ color: '#005a8a' }}>█</span> LIGHT {fmtTime(stages.total_light_sleep_time_milli)}</span>
                  <span><span style={{ color: '#3a18a0' }}>█</span> SWS {fmtTime(stages.total_slow_wave_sleep_time_milli)}</span>
                  <span><span style={{ color: '#7a00cc' }}>█</span> REM {fmtTime(stages.total_rem_sleep_time_milli)}</span>
                </div>
                <div className={s.sleepMeta}>
                  <span><span className={s.metaKey}>sleep</span><span className={s.metaVal}>{fmtTime(totalSleep)}</span></span>
                  <span><span className={s.metaKey}>eff</span><span className={s.metaVal}>{Math.round(sc.sleep_efficiency_percentage)}%</span></span>
                  {sc.respiratory_rate > 0 && (
                    <span><span className={s.metaKey}>resp</span><span className={s.metaVal}>{sc.respiratory_rate.toFixed(1)} rpm</span></span>
                  )}
                </div>
              </>
            )}

            {r.score_state !== 'SCORED' && (
              <span className={s.unscored}>{r.score_state.toLowerCase().replace('_', ' ')}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Workouts tab ──────────────────────────────────────────────────────────────

function WorkoutsTab({ data }: { data: { records: WorkoutRecord[] } }) {
  const records = data?.records ?? [];
  if (!records.length) return <p className={s.empty}>// no records found</p>;

  const cols = '90px 36px 1fr 80px 70px 70px 70px';

  return (
    <div className={s.dataTable}>
      <div className={s.tableHead} style={{ gridTemplateColumns: cols }}>
        <span>Date</span>
        <span></span>
        <span>Sport</span>
        <span>Strain</span>
        <span>Avg HR</span>
        <span>Max HR</span>
        <span>Duration</span>
      </div>
      {records.map((r) => {
        const sc = r.score;
        const scored = r.score_state === 'SCORED' && sc;
        return (
          <div key={r.id} className={s.tableRow} style={{ gridTemplateColumns: cols }}>
            <span className={s.dateCell}>{fmtDate(r.start)}</span>
            <span style={{ color: '#334466', fontSize: '0.85rem' }}>{sportIcon(r.sport_id)}</span>
            <span className={s.metricVal}>{sportName(r.sport_id)}</span>
            {scored ? (
              <>
                <span className={s.strainVal} style={{ color: strainColor(sc!.strain) }}>
                  {sc!.strain.toFixed(1)}
                </span>
                <span className={s.metricVal}>
                  {sc!.average_heart_rate}<span className={s.metricUnit}>bpm</span>
                </span>
                <span className={s.metricVal}>
                  {sc!.max_heart_rate}<span className={s.metricUnit}>bpm</span>
                </span>
                <span className={s.metricVal}>{fmtDuration(r.start, r.end)}</span>
              </>
            ) : (
              <span className={s.unscored} style={{ gridColumn: '4 / -1' }}>
                {r.score_state.toLowerCase().replace('_', ' ')}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Pagination state ──────────────────────────────────────────────────────────

type PageState = { token: string | null; history: (string | null)[] };
const initPage = (): PageState => ({ token: null, history: [] });

// ── Main page ─────────────────────────────────────────────────────────────────

export function Fitness() {
  const [tab, setTab] = useState<'recovery' | 'sleep' | 'workouts'>('recovery');
  const [recoveryPage, setRecoveryPage] = useState<PageState>(initPage);
  const [sleepPage, setSleepPage]       = useState<PageState>(initPage);
  const [workoutsPage, setWorkoutsPage] = useState<PageState>(initPage);

  const pageFor    = (t: typeof tab) => t === 'recovery' ? recoveryPage : t === 'sleep' ? sleepPage : workoutsPage;
  const setPageFor = (t: typeof tab) => t === 'recovery' ? setRecoveryPage : t === 'sleep' ? setSleepPage : setWorkoutsPage;

  const { data: recovery, isLoading: loadingRecovery, error: errorRecovery } = useQuery({
    queryKey: ['whoop', 'recovery', recoveryPage.token],
    queryFn: () => whoopApi.getRecovery({ nextToken: recoveryPage.token ?? undefined }),
    retry: 1,
  });

  const { data: sleep, isLoading: loadingSleep, error: errorSleep } = useQuery({
    queryKey: ['whoop', 'sleep', sleepPage.token],
    queryFn: () => whoopApi.getSleep({ nextToken: sleepPage.token ?? undefined }),
    retry: 1,
  });

  const { data: workouts, isLoading: loadingWorkouts, error: errorWorkouts } = useQuery({
    queryKey: ['whoop', 'workouts', workoutsPage.token],
    queryFn: () => whoopApi.getWorkouts({ nextToken: workoutsPage.token ?? undefined }),
    retry: 1,
  });

  const connectWhoop = async () => {
    const url = await whoopApi.getAuthUrl();
    window.location.href = url;
  };

  const tabLoading = tab === 'recovery' ? loadingRecovery : tab === 'sleep' ? loadingSleep : loadingWorkouts;
  const tabError   = tab === 'recovery' ? errorRecovery   : tab === 'sleep' ? errorSleep   : errorWorkouts;
  const tabData    = tab === 'recovery' ? recovery        : tab === 'sleep' ? sleep        : workouts;

  const goNext = () => {
    const nextToken = (tabData as any)?.next_token;
    if (!nextToken) return;
    setPageFor(tab)((p) => ({ token: nextToken, history: [...p.history, p.token] }));
  };

  const goPrev = () => {
    setPageFor(tab)((p) => {
      const history = [...p.history];
      const token = history.pop() ?? null;
      return { token, history };
    });
  };

  const latestRecovery = (recovery as any)?.records?.[0];

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h1 className={s.heading}>Fitness</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className={s.ghostBtn} onClick={() => { setRecoveryPage(initPage()); setSleepPage(initPage()); setWorkoutsPage(initPage()); }}>
            ↺ Refresh
          </button>
          <button className={s.primaryBtn} onClick={connectWhoop}>
            ⟳ Reconnect
          </button>
        </div>
      </div>

      {/* HUD strip — today's metrics */}
      {latestRecovery?.score && (
        <div className={s.hudStrip}>
          <div className={s.hudStat}>
            <span className={s.hudLabel}><span className={s.hudIcon}>◈</span> Recovery</span>
            <span className={s.hudValue} style={{ color: recoveryColor(latestRecovery.score.recovery_score) }}>
              {latestRecovery.score.recovery_score}<span className={s.hudUnit}>%</span>
            </span>
          </div>
          <div className={s.hudStat}>
            <span className={s.hudLabel}><span className={s.hudIcon}>♥</span> Resting HR</span>
            <span className={s.hudValue} style={{ color: '#007a6c' }}>
              {latestRecovery.score.resting_heart_rate}<span className={s.hudUnit}>bpm</span>
            </span>
          </div>
          <div className={s.hudStat}>
            <span className={s.hudLabel}><span className={s.hudIcon}>∿</span> HRV</span>
            <span className={s.hudValue} style={{ color: '#007a6c' }}>
              {latestRecovery.score.hrv_rmssd_milli.toFixed(0)}<span className={s.hudUnit}>ms</span>
            </span>
          </div>
          <div className={s.hudStat}>
            <span className={s.hudLabel}><span className={s.hudIcon}>◉</span> SpO₂</span>
            <span className={s.hudValue} style={{ color: '#007a6c' }}>
              {latestRecovery.score.spo2_percentage.toFixed(1)}<span className={s.hudUnit}>%</span>
            </span>
          </div>
          <div className={s.hudStat}>
            <span className={s.hudLabel}><span className={s.hudIcon}>⬡</span> Skin Temp</span>
            <span className={s.hudValue} style={{ color: '#007a6c' }}>
              {latestRecovery.score.skin_temp_celsius.toFixed(1)}<span className={s.hudUnit}>°c</span>
            </span>
          </div>
        </div>
      )}

      <div className={s.tabs}>
        {(['recovery', 'sleep', 'workouts'] as const).map((t) => (
          <button key={t} className={`${s.tab} ${tab === t ? s.tabActive : ''}`} onClick={() => setTab(t)}>
            {t === 'recovery' ? '◈' : t === 'sleep' ? '◐' : '▲'} {t}
          </button>
        ))}
      </div>

      {tabLoading && <p className={s.loading}>Loading</p>}

      {!tabLoading && tabError && (
        <div className={s.errorBox}>
          {String((tabError as any)?.response?.data ?? (tabError as Error)?.message ?? tabError)}
        </div>
      )}

      {!tabLoading && !tabError && tabData && (
        <>
          {tab === 'recovery' && <RecoveryTab data={tabData as any} />}
          {tab === 'sleep'    && <SleepTab    data={tabData as any} />}
          {tab === 'workouts' && <WorkoutsTab data={tabData as any} />}

          <div className={s.pagination}>
            <button className={s.pageBtn} onClick={goPrev} disabled={pageFor(tab).history.length === 0}>
              ◁ Prev
            </button>
            <button className={s.pageBtn} onClick={goNext} disabled={!(tabData as any)?.next_token}>
              Next ▷
            </button>
          </div>
        </>
      )}
    </div>
  );
}
