import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { canRunAsUser, showToast } from '@devvit/web/client';
import type { LeaderboardResponse, StateResponse } from '../shared/api';
import { clockText, formatScorecard, sealLabel } from '../shared/scoring';
import { readBoard, shareCard, errorText } from './api';
import { Icon } from './marks';

export function Sheet({
  title,
  children,
  close,
  drawer = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={drawer ? 'sheet drawer' : 'sheet'}
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <header className="sheet-head">
          <h2 id="sheet-title">{title}</h2>
          <button className="square" aria-label="Close panel" onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  );
}
export function Board({ caseId }: { caseId: number }) {
  const [board, setBoard] = useState<LeaderboardResponse | null>(null),
    [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const ctl = new AbortController();
    void readBoard(caseId, ctl.signal)
      .then(setBoard)
      .catch((e) => {
        if (!ctl.signal.aborted) setError(errorText(e));
      });
    return () => ctl.abort();
  }, [caseId, retry]);
  if (!board)
    return (
      <p className="panel-pad" role="status">
        {error || 'Reading the time ledger…'}{' '}
        {error && <button onClick={() => setRetry(retry + 1)}>Retry</button>}
      </p>
    );
  return (
    <div className="panel-pad">
      <p className="eyebrow">DAILY · {board.date} UTC</p>
      {board.entries.length ? (
        <ol className="leaders">
          {board.entries.map((r, i) => (
            <li key={r.username + i}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <strong>u/{r.username}</strong>
              <small>
                {r.seal} · {r.slipsOpened}/3 slips
              </small>
              <b>{clockText(r.elapsedSec)}</b>
            </li>
          ))}
        </ol>
      ) : (
        <p>The time ledger is blank. The first solve takes the top line.</p>
      )}
      <p className="rank">
        {board.rank
          ? `Your rank #${board.rank} of ${board.total} · Percentile ${board.percentile}`
          : 'Solve the daily case to enter the time ledger.'}
      </p>
    </div>
  );
}
export function Archive({
  data,
  open,
}: {
  data: StateResponse;
  open: (id?: number) => void;
}) {
  return (
    <>
      <button className="daily-link" onClick={() => open()}>
        <Icon name="file" /> Return to the daily desk <Icon name="arrow" />
      </button>
      <div className="archive-list">
        {data.archive.map((c) => (
          <button key={c.id} onClick={() => open(c.id)}>
            <span className="index-num">#{String(c.id).padStart(3, '0')}</span>
            <span>
              <strong>{c.title}</strong>
              <small>
                {c.id === data.dailyInfo.caseId ? 'Today’s file · ' : ''}
                {c.difficulty}
              </small>
            </span>
            <span className={c.seal ? 'filed' : 'archive-arrow'}>
              {c.seal ? sealLabel[c.seal] : '→'}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
export function Verdict({
  data,
  archive,
}: {
  data: StateResponse;
  archive: () => void;
}) {
  const { userAttempt: a, activeCase: c, communityStats: stats } = data;
  const [sharing, setSharing] = useState(false),
    [sent, setSent] = useState(false),
    [notice, setNotice] = useState('');
  const busy = useRef(false);
  if (!a.seal || !a.solution) return null;
  const { culpritIndex, proofFact, proofSlipId, clearanceNotes } = a.solution;
  const liar = c.suspects[culpritIndex]!;
  const proof = c.slips.find((s) => s.id === proofSlipId)!;
  const decoys = stats.decoyPicks.reduce((n, v) => n + v, 0);
  const scorecard = formatScorecard({
    caseId: c.id,
    isDaily: data.isDaily,
    date: data.dailyInfo.date,
    elapsedSec: a.elapsedSec,
    slipsOpened: a.slipsOpened,
    seal: a.seal,
    streak: a.streakAtClose,
  });
  const report = (s: string) => {
    setNotice(s);
    showToast(s);
  };
  const send = async (event: MouseEvent) => {
    if (busy.current || sent) return;
    busy.current = true;
    setSharing(true);
    try {
      if (!(await canRunAsUser(event))) {
        report('Reddit comment permission is unavailable. Use Copy Scorecard.');
        return;
      }
      const result = await shareCard({
        caseId: c.id,
        isDaily: data.isDaily,
        edition: data.dailyInfo.date,
      });
      if (result.ok) setSent(true);
      report(result.ok ? 'Scorecard posted to the thread.' : result.reason);
    } catch (e) {
      report(errorText(e));
    } finally {
      busy.current = false;
      setSharing(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(scorecard);
      report('Scorecard copied.');
    } catch {
      report('Clipboard unavailable. Select the scorecard below to copy.');
    }
  };
  return (
    <section className="verdict" aria-label="Case verdict">
      <div className="verdict-banner">
        <div className={'wax ' + a.seal}>
          <Icon name={a.seal === 'cold' ? 'file' : 'seal'} size={34} />
        </div>
        <div>
          <div className="eyebrow">
            {c.code} · {a.seal === 'cold' ? 'FINAL VERDICT' : a.seal + ' seal'}
          </div>
          <h2>{sealLabel[a.seal]}</h2>
          <span className="mono">
            {clockText(a.elapsedSec)} · {a.slipsOpened}/3 slips ·{' '}
            {a.streakAtClose}-day streak
          </span>
        </div>
      </div>
      <div className="verdict-grid">
        <article>
          <h3>Contradiction breakdown</h3>
          <p className="eyebrow">{liar.name} · TESTIMONY</p>
          <blockquote>“{liar.alibi}”</blockquote>
          <p className="eyebrow">
            SLIP {proofSlipId} · {proof.label}
          </p>
          <p className="proof-quote">{proofFact}</p>
          {a.solution.deduction && (
            <p className="proof-quote">{a.solution.deduction}</p>
          )}
          <details>
            <summary>Three verified alibis</summary>
            <ul>
              {clearanceNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </details>
        </article>
        <article>
          <h3>
            {data.isDaily
              ? 'Who fooled Redditors today?'
              : 'Who fooled the archive desk?'}
          </h3>
          <p className="chart-key">
            {decoys} mistaken {decoys === 1 ? 'accusation' : 'accusations'}
          </p>
          {c.suspects.map((s, i) => (
            <div className="bar-row" key={s.id}>
              <span>{s.name}</span>
              <i>
                <b
                  style={{
                    width:
                      (decoys
                        ? (100 * (stats.decoyPicks[i] ?? 0)) / decoys
                        : 0) + '%',
                  }}
                />
              </i>
              <span>{stats.decoyPicks[i] ?? 0}</span>
            </div>
          ))}
        </article>
      </div>
      <div className="verdict-actions">
        <button
          className="primary"
          disabled={sharing || sent}
          onClick={(e) => void send(e.nativeEvent)}
        >
          <Icon name="stamp" />
          {sent ? 'Posted' : sharing ? 'Posting…' : 'Stamp to Comments'}
        </button>
        <button className="secondary" onClick={() => void copy()}>
          <Icon name="copy" />
          Copy Scorecard
        </button>
        <button className="text-btn" onClick={archive}>
          Play Archive Case →
        </button>
      </div>
      {notice && <p role="status">{notice}</p>}
      {notice.startsWith('Clipboard unavailable') && (
        <pre className="score-text">{scorecard}</pre>
      )}
    </section>
  );
}
