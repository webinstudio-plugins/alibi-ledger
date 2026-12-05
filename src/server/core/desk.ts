import { context, redis, reddit } from '@devvit/web/server';
import type {
  Attempt,
  CommunityStats,
  DailyInfo,
  LeaderboardResponse,
  Seal,
  ShareRequest,
  ShareResponse,
  StateRequest,
  StateResponse,
  SubmitRequest,
  SubmitResponse,
  UserStats,
} from '../../shared/api';
import {
  cases,
  getDailyCaseInfo,
  publicCase,
  solutionFor,
  type CaseFile,
} from '../../shared/cases';
import {
  bestSeal,
  currentStats,
  emptyAttempt,
  emptyStats,
  forensicNudge,
  formatScorecard,
  gradeStamp,
  recordDaily,
  shareOnce,
} from '../../shared/scoring';
import { TRPCError } from '@trpc/server';

function fileFor(id: number) {
  const file = cases.find((c) => c.id === id);
  if (!file)
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Unknown case number.',
    });
  return file;
}
function edition(file: CaseFile, daily: DailyInfo, isDaily: boolean) {
  return isDaily ? `daily:${daily.date}:${file.id}` : `practice:${file.id}`;
}
function verifyEdition(input: ShareRequest, today: DailyInfo) {
  if (
    input.isDaily &&
    (input.caseId !== today.caseId ||
      (input.edition && input.edition !== today.date))
  ) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'A new UTC edition is on the desk. Reopen the daily file.',
    });
  }
}
function sealOf(s: string | undefined): Seal | null {
  return s === 'gold' || s === 'silver' || s === 'cold' ? s : null;
}
async function dailyOpen(
  uid: string | undefined,
  file: CaseFile,
  today: DailyInfo
) {
  return (
    file.id === today.caseId &&
    (!uid ||
      !sealOf(
        await redis.hGet(`user:${uid}:${edition(file, today, true)}`, 'seal')
      ))
  );
}
function attemptOf(row: Record<string, string>, file: CaseFile): Attempt {
  const seal = sealOf(row.seal);
  return {
    stampsUsed: Number(row.stampsUsed || 0),
    seal,
    nudge: row.nudge || null,
    elapsedSec: Number(row.elapsedSec || 0),
    slipsOpened: Number(row.slipsOpened || 0),
    streakAtClose: Number(row.streakAtClose || 0),
    solution: seal ? solutionFor(file) : null,
  };
}
async function statsFor(uid: string, date: string): Promise<UserStats> {
  const r = await redis.hGetAll(`user:${uid}:stats`);
  return currentStats(
    {
      streak: Number(r.streak || 0),
      bestStreak: Number(r.bestStreak || 0),
      solved: Number(r.solved || 0),
      completed: Number(r.completed || 0),
      lastDailyDate: r.lastDailyDate || null,
      lastCompletedDate: r.lastCompletedDate || r.lastDailyDate || null,
    },
    date
  );
}
async function crowdFor(scope: string): Promise<CommunityStats> {
  const r = await redis.hGetAll(`${scope}:counts`);
  const gold = Number(r.gold || 0),
    silver = Number(r.silver || 0),
    cold = Number(r.cold || 0);
  const plays = Number(r.plays || 0),
    totalSolveTime = Number(r.totalSolveTime || 0);
  return {
    plays,
    gold,
    silver,
    cold,
    totalSolveTime,
    goldRate: plays ? Math.round((100 * gold) / plays) : 0,
    averageSolveSec:
      gold + silver ? Math.round(totalSolveTime / (gold + silver)) : 0,
    decoyPicks: [0, 1, 2, 3].map((i) => Number(r[`decoy:${i}`] || 0)),
  };
}

export async function deskState(input: StateRequest): Promise<StateResponse> {
  const dailyInfo = getDailyCaseInfo();
  const file = fileFor(input.caseId ?? dailyInfo.caseId);
  const uid = context.userId;
  const isDaily =
    input.caseId === undefined || (await dailyOpen(uid, file, dailyInfo));
  const scope = edition(file, dailyInfo, isDaily);
  const key = `user:${uid}:${scope}`;
  if (uid && !input.cover)
    await redis.hSetNX(key, 'startedAt', String(Date.now()));
  const [row, username, userStats, communityStats, badges] = await Promise.all([
    uid ? redis.hGetAll(key) : {},
    uid ? (context.username ?? reddit.getCurrentUsername()) : null,
    uid ? statsFor(uid, dailyInfo.date) : emptyStats(),
    crowdFor(scope),
    uid && !input.cover ? redis.hGetAll(`user:${uid}:badges`) : {},
  ]);
  const record: Record<string, string> = row;
  const seals: Record<string, string> = badges;
  return {
    username: username ?? null,
    postId: context.postId ?? null,
    dailyInfo,
    isDaily,
    activeCase: publicCase(file),
    userAttempt: uid ? attemptOf(record, file) : emptyAttempt(),
    userStats,
    communityStats,
    startedAt: Number(record.startedAt) || null,
    archive: input.cover
      ? []
      : cases.map(({ id, code, title, difficulty }) => ({
          id,
          code,
          title,
          difficulty,
          seal: sealOf(seals[String(id)]),
        })),
  };
}

async function responseFor(
  attempt: Attempt,
  uid: string,
  today: DailyInfo,
  scope: string
): Promise<SubmitResponse> {
  const [userStats, communityStats] = await Promise.all([
    statsFor(uid, today.date),
    crowdFor(scope),
  ]);
  const common = { userAttempt: attempt, userStats, communityStats };
  if (attempt.seal && attempt.solution)
    return {
      ...common,
      status: attempt.seal,
      stampsRemaining: 0,
      solution: attempt.solution,
    };
  return {
    ...common,
    status: 'retry',
    stampsRemaining: 1,
    nudge: attempt.nudge!,
  };
}

export async function stamp(input: SubmitRequest): Promise<SubmitResponse> {
  const uid = context.userId;
  if (!uid)
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Sign in to Reddit to stamp a verdict.',
    });
  const today = getDailyCaseInfo();
  verifyEdition(input, today);
  const file = fileFor(input.caseId),
    scope = edition(file, today, input.isDaily);
  if (!input.isDaily && (await dailyOpen(uid, file, today))) {
    throw new TRPCError({
      code: 'CONFLICT',
      message:
        'This is the current daily. Finish its two-stamp file before practicing it.',
    });
  }
  const key = `user:${uid}:${scope}`,
    statsKey = `user:${uid}:stats`,
    counts = `${scope}:counts`;
  const badges = `user:${uid}:badges`;
  const username = context.username ?? (await reddit.getCurrentUsername());
  for (let pass = 0; pass < 4; pass++) {
    const tx = await redis.watch(key, statsKey, badges);
    try {
      await tx.multi();
      const [row, stats, best] = await Promise.all([
        redis.hGetAll(key),
        statsFor(uid, today.date),
        redis.hGet(badges, String(file.id)),
      ]);
      const prior = attemptOf(row, file);
      if (!row.startedAt)
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Open the case file before stamping.',
        });
      if (
        prior.seal ||
        (prior.stampsUsed &&
          (input.expectedStamp === 1 ||
            (!input.expectedStamp &&
              row.pick === `${input.suspectIndex}${input.proofSlipId}`)))
      ) {
        await tx.discard();
        return responseFor(prior, uid, today, scope);
      }
      const stampNo = prior.stampsUsed + 1;
      if (input.expectedStamp && input.expectedStamp !== stampNo)
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Reopen the file to sync your stamps.',
        });
      const result = gradeStamp(
        input.suspectIndex,
        input.proofSlipId,
        file.culpritIndex,
        file.proofSlipId,
        stampNo
      );
      const seal = result === 'retry' ? null : result;
      const next =
        seal && input.isDaily ? recordDaily(stats, today.date, seal) : stats;
      const attempt: Attempt = {
        stampsUsed: stampNo,
        seal,
        solution: seal ? solutionFor(file) : null,
        nudge: seal
          ? null
          : forensicNudge(
              input.suspectIndex === file.culpritIndex,
              input.proofSlipId === file.proofSlipId
            ),
        elapsedSec: Math.max(
          1,
          Math.min(
            86_400,
            Math.floor((Date.now() - Number(row.startedAt)) / 1000)
          )
        ),
        slipsOpened: Math.max(prior.slipsOpened, input.slipsOpened),
        streakAtClose: next.streak,
      };
      await tx.hSet(key, {
        seal: seal ?? '',
        stampsUsed: String(stampNo),
        nudge: attempt.nudge ?? '',
        pick: `${input.suspectIndex}${input.proofSlipId}`,
        elapsedSec: String(attempt.elapsedSec),
        slipsOpened: String(attempt.slipsOpened),
        streakAtClose: String(next.streak),
        username: username ?? '[deleted]',
      });
      if (stampNo === 1) await tx.hIncrBy(counts, 'plays', 1);
      if (input.suspectIndex !== file.culpritIndex)
        await tx.hIncrBy(counts, `decoy:${input.suspectIndex}`, 1);
      if (seal) {
        await tx.hIncrBy(counts, seal, 1);
        await tx.hSet(badges, { [file.id]: bestSeal(sealOf(best), seal) });
        if (seal !== 'cold') {
          await tx.hIncrBy(counts, 'totalSolveTime', attempt.elapsedSec);
          if (input.isDaily)
            await tx.zAdd(`${scope}:board`, {
              member: uid,
              score: attempt.elapsedSec,
            });
        }
        if (input.isDaily)
          await tx.hSet(statsKey, {
            streak: String(next.streak),
            bestStreak: String(next.bestStreak),
            solved: String(next.solved),
            completed: String(next.completed),
            lastDailyDate: next.lastDailyDate ?? '',
            lastCompletedDate: next.lastCompletedDate ?? '',
          });
      }
      if ((await tx.exec()).length)
        return responseFor(attempt, uid, today, scope);
    } catch (error) {
      await tx.discard().catch(() => undefined);
      if (
        error instanceof TRPCError ||
        !/watch|abort|conflict|transaction failed/i.test(String(error))
      )
        throw error;
    }
  }
  throw new TRPCError({
    code: 'CONFLICT',
    message: 'The file changed in another window. Reopen it to sync.',
  });
}

export async function leaderboard(
  caseId: number
): Promise<LeaderboardResponse> {
  const today = getDailyCaseInfo(),
    file = fileFor(caseId);
  const daysAgo = (today.caseId - caseId + cases.length) % cases.length;
  const date = new Date(Date.parse(today.date) - daysAgo * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const scope = edition(file, { ...today, date }, true),
    key = `${scope}:board`;
  const [top, total, rankIndex] = await Promise.all([
    redis.zRange(key, 0, 9, { by: 'rank' }),
    redis.zCard(key),
    context.userId ? redis.zRank(key, context.userId) : undefined,
  ]);
  const entries = await Promise.all(
    top.map(async ({ member, score }) => {
      const r = await redis.hGetAll(`user:${member}:${scope}`);
      return {
        username: r.username ?? '[deleted]',
        elapsedSec: score,
        seal: sealOf(r.seal) ?? 'silver',
        slipsOpened: Number(r.slipsOpened),
      };
    })
  );
  const rank = rankIndex == null ? null : rankIndex + 1;
  return {
    entries,
    total,
    rank,
    percentile:
      rank === null ? null : Math.round((100 * (total - rank + 1)) / total),
    date,
  };
}

export async function share(input: ShareRequest): Promise<ShareResponse> {
  const uid = context.userId,
    postId = context.postId,
    today = getDailyCaseInfo();
  if (!uid || !postId)
    return {
      ok: false,
      reason: 'Open this file from the Reddit post to share.',
    };
  verifyEdition(input, today);
  const file = fileFor(input.caseId),
    scope = edition(file, today, input.isDaily);
  const r = attemptOf(await redis.hGetAll(`user:${uid}:${scope}`), file);
  if (!r.seal)
    return { ok: false, reason: 'Finish the case before sharing a scorecard.' };
  const text = formatScorecard({
    ...input,
    date: today.date,
    seal: r.seal,
    elapsedSec: r.elapsedSec,
    slipsOpened: r.slipsOpened,
    streak: r.streakAtClose,
  });
  return shareOnce(
    async () =>
      (await redis.hSetNX(`user:${uid}:shared`, String(file.id), 'claimed')) ===
      1,
    async () =>
      (await reddit.submitComment({ id: postId, text, runAs: 'USER' })).url
  );
}
