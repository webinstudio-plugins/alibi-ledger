import './index.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { SlipId, StateResponse } from '../shared/api';
import { bestSeal, clockText } from '../shared/scoring';
import { errorText, readDesk, submitStamp } from './api';
import { Icon, Portrait } from './marks';
import { Archive, Board, Sheet, Verdict } from './panels';
import { playSound } from './utils/sound';

type Draft = {
  accused: number | null;
  cleared: number[];
  proof: SlipId | null;
  tab: SlipId;
  seen: SlipId[];
};
const slipId = (x: unknown): x is SlipId => x === 'A' || x === 'B' || x === 'C';
const index = (x: unknown): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < 4;
function draftFor(key: string): Draft {
  const defaults: Draft = {
    accused: null,
    cleared: [],
    proof: null,
    tab: 'A',
    seen: [],
  };
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (typeof value !== 'object' || !value) return defaults;
    return {
      accused:
        'accused' in value && index(value.accused) ? value.accused : null,
      cleared:
        'cleared' in value && Array.isArray(value.cleared)
          ? value.cleared.filter(index)
          : [],
      proof: 'proof' in value && slipId(value.proof) ? value.proof : null,
      tab: 'tab' in value && slipId(value.tab) ? value.tab : 'A',
      seen:
        'seen' in value && Array.isArray(value.seen)
          ? value.seen.filter(slipId)
          : defaults.seen,
    };
  } catch {
    return defaults;
  }
}
function useTimer(start: number | null, finished: boolean) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (finished || !start) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [start, finished]);
  return start
    ? Math.max(0, Math.min(86400, Math.floor((now - start) / 1000)))
    : 0;
}

function Desk({
  initial,
  open,
}: {
  initial: StateResponse;
  open: (id?: number) => void;
}) {
  const [data, setData] = useState(initial);
  const c = data.activeCase,
    a = data.userAttempt;
  const draftKey = `alibi:${data.username}:${data.isDaily ? data.dailyInfo.date : 'practice'}:${c.id}`;
  const [d, setD] = useState(() => draftFor(draftKey)),
    [mobileTab, setMobileTab] = useState<'suspects' | 'evidence'>('suspects');
  const [panel, setPanel] = useState<'archive' | 'board' | null>(null),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState('');
  const [mute, setMute] = useState(() => {
    try {
      return localStorage.getItem('alibi:mute') === '1';
    } catch {
      return false;
    }
  });
  const pending = useRef(false),
    finished = !!a.seal,
    timer = useTimer(data.startedAt, finished);
  const slip = c.slips.find((s) => s.id === d.tab)!;
  const paper = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!paper.current || finished) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setD((prev) =>
          prev.seen.includes(slip.id)
            ? prev
            : { ...prev, seen: [...prev.seen, slip.id] }
        );
        observer.disconnect();
      }
    });
    observer.observe(paper.current);
    return () => observer.disconnect();
  }, [slip.id, finished]);
  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(d));
    } catch {
      /* Private browsing. */
    }
  }, [draftKey, d]);
  useEffect(() => {
    const t = setTimeout(
      () => open(initial.isDaily ? undefined : initial.activeCase.id),
      Math.max(0, Date.parse(initial.dailyInfo.nextReset) - Date.now())
    );
    return () => clearTimeout(t);
  }, [initial, open]);
  const viewSlip = (id: SlipId) => {
    setD((p) => ({
      ...p,
      tab: id,
      seen: p.seen.includes(id) ? p.seen : [...p.seen, id],
    }));
    playSound('paper', mute);
  };
  const accuse = (i: number) => {
    setD((p) => ({
      ...p,
      accused: p.accused === i ? null : i,
      cleared: p.cleared.filter((n) => n !== i),
    }));
    playSound('ink', mute);
  };
  const clear = (i: number) => {
    setD((p) => ({
      ...p,
      accused: p.accused === i ? null : p.accused,
      cleared: p.cleared.includes(i)
        ? p.cleared.filter((n) => n !== i)
        : [...p.cleared, i],
    }));
    playSound('ink', mute);
  };
  const stamp = async () => {
    if (pending.current || d.accused === null || !d.proof || finished) return;
    pending.current = true;
    setBusy(true);
    setErr('');
    playSound('stamp', mute);
    try {
      const res = await submitStamp({
        caseId: c.id,
        suspectIndex: d.accused,
        proofSlipId: d.proof,
        elapsedSec: timer,
        slipsOpened: Math.max(1, d.seen.length),
        isDaily: data.isDaily,
        expectedStamp: a.stampsUsed + 1,
        edition: data.dailyInfo.date,
      });
      setData((prev) => ({
        ...prev,
        userAttempt: res.userAttempt,
        userStats: res.userStats,
        communityStats: res.communityStats,
        archive: prev.archive.map((entry) =>
          entry.id === c.id && res.userAttempt.seal
            ? { ...entry, seal: bestSeal(entry.seal, res.userAttempt.seal) }
            : entry
        ),
      }));
      if (res.status === 'silver' || res.status === 'gold')
        playSound('win', mute);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  return (
    <main className="desk">
      <header className="mast">
        <span className="brand">
          <Icon name="file" /> ALIBI LEDGER
        </span>
        <nav aria-label="Desk tools">
          <button className="tool" onClick={() => setPanel('archive')}>
            <Icon name="archive" />
            <span>Archive</span>
          </button>
          <button
            className="tool"
            aria-label="Daily leaderboard"
            onClick={() => setPanel('board')}
          >
            <Icon name="board" />
            <span>Leaderboard</span>
          </button>
          <button
            className="tool"
            aria-label={mute ? 'Unmute sound' : 'Mute sound'}
            aria-pressed={mute}
            onClick={() => {
              setMute(!mute);
              try {
                localStorage.setItem('alibi:mute', mute ? '0' : '1');
              } catch {
                /* Optional preference. */
              }
              if (mute) playSound('ink', false);
            }}
          >
            <Icon name={mute ? 'mute' : 'sound'} />
          </button>
        </nav>
      </header>
      <header className="case-head">
        <div>
          <p className="eyebrow">
            <span className="red-rule" />
            {data.isDaily ? 'DAILY' : 'ARCHIVE'} · {c.code} ·{' '}
            {data.isDaily
              ? data.dailyInfo.date.slice(5).replace('-', '/') + ' UTC'
              : 'PRACTICE'}
          </p>
          <h1>{c.title}</h1>
        </div>
        <div className="time-block">
          <span>
            <Icon name="clock" size={15} />
            {clockText(finished ? a.elapsedSec : timer)}
          </span>
          <small>
            {!finished && (
              <span className="stamp-marks" aria-hidden="true">
                <i />
                <i className={a.stampsUsed ? 'spent' : ''} />
              </span>
            )}
            {finished ? 'FILE CLOSED' : 2 - a.stampsUsed + '/2 STAMPS'}
          </small>
        </div>
      </header>
      {finished ? (
        <Verdict data={data} archive={() => setPanel('archive')} />
      ) : (
        <>
          <div className="incident-strip">
            <b>{c.incidentTime}</b>
            <span>{c.incidentSummary}</span>
          </div>
          <div className="desk-caption">
            <span>
              {c.location} <i> / </i> {c.difficulty}
            </span>
            <span>4 suspects. 3 slips. Stamp the liar &amp; the proof.</span>
          </div>
          <div className="mobile-switch">
            <button
              aria-pressed={mobileTab === 'suspects'}
              onClick={() => setMobileTab('suspects')}
            >
              Suspects {d.accused !== null ? '✓' : '(4)'}
            </button>
            <button
              aria-pressed={mobileTab === 'evidence'}
              onClick={() => {
                setMobileTab('evidence');
                viewSlip(d.tab);
              }}
            >
              Evidence {d.proof ? '✓' : '(3)'}
            </button>
          </div>
          <div className={'work-area mobile-' + mobileTab}>
            <section className="suspect-section">
              <h2 className="section-title">
                <span>Suspect dossiers</span>
                <small>SELECT TO ACCUSE</small>
              </h2>
              <div className="suspect-grid">
                {c.suspects.map((s, i) => (
                  <article
                    key={s.id}
                    className={
                      'dossier ' +
                      (d.accused === i ? 'accused ' : '') +
                      (d.cleared.includes(i) ? 'cleared' : '')
                    }
                  >
                    <button
                      className="testimony"
                      aria-pressed={d.accused === i}
                      aria-label={
                        'Accuse ' + s.name + ' · ' + s.role + '. ' + s.alibi
                      }
                      onClick={() => accuse(i)}
                    >
                      <span className="identity">
                        <Portrait person={s} index={i} />
                        <span>
                          <strong>{s.name}</strong>
                          <small>{s.role}</small>
                        </span>
                      </span>
                      <q>{s.alibi}</q>
                    </button>
                    <div className="card-foot">
                      <span>{d.accused === i ? '● ACCUSED' : ''}</span>
                      <button
                        aria-pressed={d.cleared.includes(i)}
                        aria-label={
                          (d.cleared.includes(i)
                            ? 'Undo clearance for '
                            : 'Clear ') + s.name
                        }
                        onClick={() => clear(i)}
                      >
                        {d.cleared.includes(i) ? '↶ Undo clear' : '✓ Clear'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
            <section className="evidence-section">
              <h2 className="section-title">
                <span>Evidence slips</span>
                <small>{d.seen.length}/3 READ</small>
              </h2>
              <div
                className="slip-tabs"
                role="group"
                aria-label="Open evidence slip"
              >
                {c.slips.map((s) => (
                  <button
                    key={s.id}
                    aria-pressed={d.tab === s.id}
                    onClick={() => viewSlip(s.id)}
                  >
                    Slip {s.id}
                    {!d.seen.includes(s.id) && <i aria-label="unread" />}
                  </button>
                ))}
              </div>
              <article ref={paper} className="slip-paper" key={slip.id}>
                <div className="eyebrow">
                  EXHIBIT {slip.id}
                  <span>{c.incidentTime}</span>
                </div>
                <h3>{slip.label}</h3>
                <p className="source">{slip.source}</p>
                <ul>
                  {slip.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <button
                  className="proof-toggle"
                  aria-pressed={d.proof === slip.id}
                  onClick={() => {
                    setD((p) => ({
                      ...p,
                      proof: p.proof === slip.id ? null : slip.id,
                      seen: p.seen.includes(slip.id)
                        ? p.seen
                        : [...p.seen, slip.id],
                    }));
                    playSound('ink', mute);
                  }}
                >
                  <span>{d.proof === slip.id ? '✓' : '+'}</span>{' '}
                  {d.proof === slip.id
                    ? 'Marked as proof'
                    : 'Mark as Proof Slip'}
                </button>
              </article>
            </section>
          </div>
          <footer className="stamp-tray">
            <div className="tray-copy" aria-live="polite">
              {err ||
                a.nudge ||
                (!data.username ? (
                  'Sign in to Reddit to stamp a verdict.'
                ) : (
                  <>
                    <strong>
                      {d.accused !== null
                        ? c.suspects[d.accused]?.name
                        : 'Choose a suspect'}
                    </strong>
                    <span> / </span>
                    {d.proof ? 'Slip ' + d.proof : 'Choose a proof slip'}
                  </>
                ))}
            </div>
            <button
              className="primary"
              disabled={
                !data.username || busy || d.accused === null || !d.proof
              }
              onClick={() => void stamp()}
            >
              <Icon name="stamp" />
              {busy ? 'STAMPING…' : 'STAMP VERDICT'}
            </button>
          </footer>
        </>
      )}
      {panel === 'archive' && (
        <Sheet title="Case archive" drawer close={() => setPanel(null)}>
          <Archive data={data} open={open} />
        </Sheet>
      )}
      {panel === 'board' && (
        <Sheet title="Daily leaderboard" close={() => setPanel(null)}>
          <Board caseId={data.dailyInfo.caseId} />
        </Sheet>
      )}
    </main>
  );
}

function FileLoader({
  id,
  open,
}: {
  id: number | undefined;
  open: (id?: number) => void;
}) {
  const [initial, setInitial] = useState<StateResponse | null>(null),
    [error, setError] = useState('');
  useEffect(() => {
    const ctl = new AbortController();
    void readDesk(id, false, ctl.signal)
      .then(setInitial)
      .catch((e) => {
        if (!ctl.signal.aborted) setError(errorText(e));
      });
    return () => ctl.abort();
  }, [id]);
  if (!initial)
    return (
      <main className="loading">
        <span className="brand">
          <Icon name="file" /> ALIBI LEDGER
        </span>
        <h1>{error ? 'File unavailable' : 'Opening the file…'}</h1>
        <p role="status">{error}</p>
        {error && (
          <button className="secondary" onClick={() => open(id)}>
            Try again
          </button>
        )}
      </main>
    );
  return <Desk initial={initial} open={open} />;
}
export function Game() {
  const [route, setRoute] = useState<{
    id: number | undefined;
    revision: number;
  }>({ id: undefined, revision: 0 });
  const open = useCallback(
    (id?: number) => setRoute((r) => ({ id, revision: r.revision + 1 })),
    []
  );
  return <FileLoader key={route.revision} id={route.id} open={open} />;
}
createRoot(document.getElementById('root')!).render(<Game />);
