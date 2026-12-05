import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './cases.ts';
import {
  boundedInt,
  clockText,
  currentStats,
  emptyStats,
  forensicNudge,
  formatScorecard,
  gradeStamp,
  isSubmitRequest,
  recordDaily,
  shareOnce,
} from './scoring.ts';
import type { Seal, SlipId } from './api.ts';

await test('each case has exactly one winning pair on either stamp', () => {
  for (const c of cases)
    for (const i of [0, 1, 2, 3])
      for (const s of c.slips) {
        const right = i === c.culpritIndex && s.id === c.proofSlipId;
        assert.equal(
          gradeStamp(i, s.id, c.culpritIndex, c.proofSlipId, 1),
          right ? 'gold' : 'retry'
        );
        assert.equal(
          gradeStamp(i, s.id, c.culpritIndex, c.proofSlipId, 2),
          right ? 'silver' : 'cold'
        );
      }
  assert.throws(() => gradeStamp(1, 'A', 1, 'A', 3));
});
await test('nudges distinguish three mistakes without naming a witness or proof letter', () => {
  const notes = [
    forensicNudge(true, false),
    forensicNudge(false, true),
    forensicNudge(false, false),
  ];
  assert.equal(new Set(notes).size, 3);
  for (const n of notes) {
    assert.doesNotMatch(n, /slip [ABC]\b/i);
    for (const s of cases.flatMap((c) => c.suspects))
      assert.ok(!n.includes(s.name));
  }
});
await test('consecutive UTC solves, duplicate dates, missed days, cold files and new years', () => {
  const first = recordDaily(emptyStats(), '2026-12-31', 'silver'),
    second = recordDaily(first, '2027-01-01', 'gold');
  assert.equal(first.streak, 1);
  assert.equal(second.streak, 2);
  assert.deepEqual(recordDaily(second, '2027-01-01', 'gold'), second);
  assert.deepEqual(recordDaily(second, '2026-12-29', 'silver'), second);
  assert.equal(currentStats(second, '2027-01-02').streak, 2);
  assert.equal(currentStats(second, '2027-01-03').streak, 0);
  const cold = recordDaily(second, '2027-01-02', 'cold');
  assert.deepEqual(
    [cold.completed, cold.solved, cold.streak, cold.bestStreak],
    [3, 2, 0, 2]
  );
  assert.deepEqual(recordDaily(cold, '2027-01-02', 'gold'), cold);
  assert.equal(recordDaily(cold, '2027-01-03', 'silver').streak, 1);
  assert.equal(recordDaily(second, '2027-01-09', 'gold').streak, 1);
});
await test('scorecard is invariant across suspects and proof positions', () => {
  const slips: SlipId[] = ['A', 'B', 'C'],
    seals: Seal[] = ['gold', 'silver', 'cold'];
  for (const c of cases)
    for (const seal of seals)
      for (const isDaily of [false, true]) {
        const input = {
          caseId: c.id,
          date: '2026-12-05',
          isDaily,
          seal,
          elapsedSec: 34,
          slipsOpened: 3,
          streak: 1,
        };
        const card = formatScorecard(input);
        assert.ok(
          card.includes('00:34') &&
            card.includes('3/3 slips') &&
            card.includes('1-day streak')
        );
        assert.equal(card.includes('2026-12-05 UTC'), isDaily);
        for (const s of c.suspects) assert.ok(!card.includes(s.name));
        assert.doesNotMatch(card, /suspect|accused|slip [ABC]\b|\[[✓✗]\]/i);
        for (const culpritIndex of [0, 1, 2, 3])
          for (const proofSlipId of slips) {
            const extra = { ...input, culpritIndex, proofSlipId };
            assert.equal(formatScorecard(extra), card);
          }
      }
  assert.equal(clockText(60), '01:00');
});
await test('wire validation rejects invalid fields, fractions, coercion and non-finite values', () => {
  const valid = {
    caseId: 45,
    suspectIndex: 0,
    proofSlipId: 'C',
    elapsedSec: 0,
    slipsOpened: 1,
    isDaily: false,
  };
  assert.ok(isSubmitRequest(valid));
  for (const v of [
    null,
    undefined,
    {},
    [],
    { ...valid, caseId: 46 },
    { ...valid, caseId: '1' },
    { ...valid, suspectIndex: -1 },
    { ...valid, suspectIndex: 4 },
    { ...valid, proofSlipId: 'D' },
    { ...valid, isDaily: 1 },
    { ...valid, elapsedSec: -1 },
    { ...valid, elapsedSec: NaN },
    { ...valid, elapsedSec: 86401 },
    { ...valid, slipsOpened: 0 },
    { ...valid, slipsOpened: 4 },
    { ...valid, slipsOpened: 1.2 },
    { ...valid, expectedStamp: 3 },
    { ...valid, edition: 7 },
  ])
    assert.equal(isSubmitRequest(v), false);
  assert.equal(boundedInt(Infinity, 1, 45), false);
});
await test('concurrent share clicks produce one comment, and a restricted post yields a fallback', async () => {
  let reserved = false,
    submitted = 0;
  const claim = async () => {
    if (reserved) return false;
    reserved = true;
    return true;
  };
  const send = async () => {
    submitted++;
    return 'https://www.reddit.com/example';
  };
  const replies = await Promise.all([
    shareOnce(claim, send),
    shareOnce(claim, send),
  ]);
  assert.equal(replies.filter((r) => r.ok).length, 1);
  assert.equal(submitted, 1);
  const restricted = await shareOnce(
    async () => true,
    async () => {
      throw Error('locked post');
    }
  );
  assert.equal(restricted.ok, false);
  if (!restricted.ok) assert.match(restricted.reason, /Copy Scorecard/);
});
