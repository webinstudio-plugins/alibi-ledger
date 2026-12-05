import type {
  Attempt,
  Seal,
  ShareRequest,
  ShareResponse,
  SlipId,
  SubmitRequest,
  UserStats,
} from './api.ts';

export const emptyStats = (): UserStats => ({
  streak: 0,
  bestStreak: 0,
  solved: 0,
  completed: 0,
  lastDailyDate: null,
  lastCompletedDate: null,
});
export const emptyAttempt = (): Attempt => ({
  stampsUsed: 0,
  seal: null,
  nudge: null,
  elapsedSec: 0,
  slipsOpened: 0,
  streakAtClose: 0,
  solution: null,
});

export function gradeStamp(
  suspect: number,
  proof: SlipId,
  culprit: number,
  correctSlip: SlipId,
  stamp: number
) {
  if (stamp !== 1 && stamp !== 2)
    throw new RangeError('A file has two stamps.');
  if (suspect === culprit && proof === correctSlip)
    return stamp === 1 ? 'gold' : 'silver';
  return stamp === 1 ? 'retry' : 'cold';
}
export function forensicNudge(suspectMatches: boolean, slipMatches: boolean) {
  if (suspectMatches)
    return 'Keep your suspect. Look for a record that directly breaks their claim.';
  if (slipMatches)
    return 'Keep that slip. Whose exact words does its record contradict?';
  return 'Reopen both choices. Match a detail in the testimony to its opposite in the record.';
}

export function currentStats(stats: UserStats, date: string): UserStats {
  return stats.lastDailyDate &&
    Date.parse(date) - Date.parse(stats.lastDailyDate) > 86_400_000
    ? { ...stats, streak: 0 }
    : stats;
}
export function recordDaily(
  stats: UserStats,
  date: string,
  seal: Seal
): UserStats {
  if (stats.lastCompletedDate && date <= stats.lastCompletedDate) return stats;
  const previous = currentStats(stats, date);
  if (seal === 'cold')
    return {
      ...previous,
      completed: stats.completed + 1,
      streak: 0,
      lastCompletedDate: date,
    };
  const streak = previous.streak + 1;
  return {
    streak,
    bestStreak: Math.max(streak, stats.bestStreak),
    solved: stats.solved + 1,
    completed: stats.completed + 1,
    lastDailyDate: date,
    lastCompletedDate: date,
  };
}
export const sealLabel: Record<Seal, string> = {
  gold: 'FIRST-STAMP',
  silver: 'CASE CLOSED',
  cold: 'COLD CASE',
};
export function bestSeal(prior: Seal | null, earned: Seal): Seal {
  if (prior === 'gold' || earned === 'gold') return 'gold';
  if (prior === 'silver' || earned === 'silver') return 'silver';
  return 'cold';
}
export function clockText(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
type Card = {
  caseId: number;
  isDaily: boolean;
  date: string;
  seal: Seal;
  elapsedSec: number;
  slipsOpened: number;
  streak: number;
};
export function formatScorecard(card: Card) {
  const mark = { gold: '🏅', silver: '🥈', cold: '🗃️' }[card.seal];
  const mode = card.isDaily ? `Daily · ${card.date} UTC` : 'Archive';
  return `📋 ALIBI LEDGER · Case #${String(card.caseId).padStart(3, '0')} · ${mode}\n\n${mark} ${sealLabel[card.seal]} · ${clockText(card.elapsedSec)} · 🔎 ${card.slipsOpened}/3 slips · 🔥 ${card.streak}-day streak`;
}
export function boundedInt(v: unknown, min: number, max: number): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
}
export function isShareRequest(v: unknown): v is ShareRequest {
  return (
    typeof v === 'object' &&
    v !== null &&
    'caseId' in v &&
    boundedInt(v.caseId, 1, 45) &&
    'isDaily' in v &&
    typeof v.isDaily === 'boolean' &&
    (!('edition' in v) || typeof v.edition === 'string')
  );
}
export function isSubmitRequest(v: unknown): v is SubmitRequest {
  return (
    isShareRequest(v) &&
    'suspectIndex' in v &&
    boundedInt(v.suspectIndex, 0, 3) &&
    'proofSlipId' in v &&
    (v.proofSlipId === 'A' || v.proofSlipId === 'B' || v.proofSlipId === 'C') &&
    'elapsedSec' in v &&
    boundedInt(v.elapsedSec, 0, 86_400) &&
    'slipsOpened' in v &&
    boundedInt(v.slipsOpened, 1, 3) &&
    (!('expectedStamp' in v) || boundedInt(v.expectedStamp, 1, 2))
  );
}

// Claim before contacting Reddit. An ambiguous network failure must never send a second comment.
export async function shareOnce(
  claim: () => Promise<boolean>,
  submit: () => Promise<string>
): Promise<ShareResponse> {
  if (!(await claim()))
    return {
      ok: false,
      reason:
        'A comment was already requested for this file. You can copy your scorecard.',
    };
  try {
    return { ok: true, commentUrl: await submit() };
  } catch {
    return {
      ok: false,
      reason: 'Reddit could not confirm the comment. Use Copy Scorecard.',
    };
  }
}
