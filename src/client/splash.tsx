import './index.css';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import type { StateResponse } from '../shared/api';
import { readDesk } from './api';
import { Icon } from './marks';
import { CoverArt } from './CoverArt';

export function Splash() {
  const [data, setData] = useState<StateResponse | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    let busy = false;
    const refresh = async () => {
      if (busy || document.hidden) return;
      busy = true;
      try {
        setData(await readDesk(undefined, true, ctl.signal));
        setError(false);
      } catch {
        if (!ctl.signal.aborted) setError(true);
      } finally {
        busy = false;
      }
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      ctl.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const c = data?.activeCase,
    stats = data?.communityStats;
  return (
    <main className="cover">
      <header className="mast">
        <span className="brand">
          <Icon name="file" /> ALIBI LEDGER
        </span>
        <span className="folio">DAILY EDITION</span>
      </header>
      <div className="cover-body">
        <div className="cover-copy">
          <div className="eyebrow">
            <span className="red-rule" />
            {c?.code ?? 'DAILY FILE'} <span> / </span>{' '}
            {data?.dailyInfo.date.slice(5).replace('-', '.') ?? 'UTC'}
          </div>
          <h1>{c?.title ?? 'Alibi Ledger'}</h1>
          <p className="incident">
            {c?.incidentSummary ??
              (error
                ? 'The feed could not load the file. Open the desk to try again.'
                : 'Opening the daily case file…')}
          </p>
          {c && (
            <p className="place">
              {c.incidentTime} · {c.location}
            </p>
          )}
          <button
            className="primary"
            onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
          >
            OPEN CASE FILE <Icon name="arrow" />
          </button>
        </div>
        <CoverArt code={c?.code ?? 'DAILY FILE'} />
      </div>
      <footer className="cover-stats">
        <div>
          <b>{stats ? stats.gold + stats.silver : '—'}</b>
          <small>Live solvers</small>
        </div>
        <div>
          <b>{stats ? stats.goldRate + '%' : '—'}</b>
          <small>Gold seals</small>
        </div>
        <div>
          <b>
            {data?.userAttempt.seal === 'cold'
              ? 'Filed'
              : data?.userAttempt.seal
                ? 'Solved ✓'
                : data
                  ? data.userStats.streak + 'd'
                  : '—'}
          </b>
          <small>
            {data?.userAttempt.seal ? 'Your daily file' : 'Your streak'}
          </small>
        </div>
      </footer>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Splash />);
