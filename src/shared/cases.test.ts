import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cases,
  getDailyCaseId,
  getDailyCaseInfo,
  publicCase,
  solutionFor,
} from './cases.ts';

// Independent editorial answer key. Each pair identifies the incompatible details,
// so moving a proof, changing an alibi or reversing a unit breaks the corresponding check.
type Audit = [name: string, slip: string, claim: string, record: string];
const audit: Audit[] = [
  ['Mara Pike', 'A', 'on its hook', 'holding the blue paddle overhead'],
  ['Inez Kay', 'B', 'stars', 'crescent'],
  ['Kit Rook', 'C', 'in black', 'in red'],
  ['Ava Kern', 'B', 'moonphase dial', 'plain dial'],
  ['Bea Lyle', 'C', 'lens cap on', 'lens uncapped'],
  ['Dev Shah', 'B', 'before the first beat', 'after beat one'],
  ['May Osei', 'C', 'ADULT', 'on CHILD'],
  ['Tess Pond', 'A', 'pointing up', 'rose down'],
  ['Liv Noor', 'C', 'removable sleeve only', 'bare glass'],
  ['Dina Roth', 'B', 'rope six', 'rope nine'],
  ['Zev March', 'A', 'seat eight', 'placing that card at seat three'],
  ['Mio Hart', 'B', 'triangle die', 'stamping that ticket with the round die'],
  ['Ren Firth', 'B', 'D label', 'putting C'],
  ['Cora Voss', 'C', 'to the left', 'on the right'],
  ['Yuri Beck', 'A', 'two full measures', 'one measure'],
  ['Fia Clay', 'B', 'iron clapper', 'as felt'],
  ['Nora Dell', 'A', 'plum filling', 'no plum'],
  ['Dae Song', 'C', 'east of zero', 'two degrees west'],
  ['Mae Goss', 'B', 'different seats', 'both read balcony F12'],
  ['Amir Cale', 'B', 'white tile', 'sixth tile BLACK'],
  ['Ines Thorn', 'A', 'less than one ounce', '1.8 oz'],
  ['Oona Clay', 'B', 'all twelve bars', 'bar eight'],
  ['Peri Blue', 'C', 'FALLING', 'RISING'],
  ['Ivo Finch', 'B', 'untouched by a hinge', 'fresh hinge'],
  ['Jules Yeo', 'C', 'ORANGE', 'ROOT BEER'],
  ['Ash Okafor', 'A', 'pocket two', 'pocket four'],
  ['Enzo Sill', 'C', 'rider 18', 'WINNER 81'],
  ['Hugo Star', 'A', 'faced left', 'right-facing R'],
  ['Theo Rim', 'B', 'a nib', 'rubber die'],
  ['Anya Gale', 'B', 'silver thread', 'plain flax'],
  ['Tari Gold', 'A', 'above zero', 'at zero'],
  ['Noa Pearce', 'B', 'one right', 'both hand outlines'],
  ['Nia Lake', 'C', 'under B', 'in H'],
  [
    'Fen Birch',
    'A',
    'after the last stone',
    '20:16:02. The crossing is at 20:16:05',
  ],
  ['Kel Nash', 'C', 'Every letter lit', 'R dark'],
  ['Beni Grey', 'A', 'square scoop', 'round scoop'],
  ['Rui Kemp', 'B', 'smaller azimuth', 'Mars 140°, Moon 110°'],
  ['Paz Bower', 'C', 'sat level', '8 mm and 13 mm'],
  ['Dara Birch', 'A', 'coupled to the express', 'clear gap'],
  ['June Penn', 'C', 'no more than ten', '72 feet of line'],
  ['Nico Finn', 'B', 'facing the floor', 'facing the ceiling'],
  ['Uma Quay', 'C', 'A barge', 'entire chamber empty'],
  ['Timo Kaye', 'B', 'hive six', 'hive nine'],
  ['Lyle Brook', 'B', 'exactly one minute', 'OPEN 22:06:30, CLOSE 22:08:00'],
  ['Vera Flint', 'A', 'Friday', 'THURSDAY'],
];

await test('45 consecutive case numbers, unique settings, titles, names and portrait IDs', () => {
  assert.equal(cases.length, 45);
  assert.equal(audit.length, 45);
  assert.deepEqual(
    cases.map((c) => c.id),
    Array.from({ length: 45 }, (_, i) => i + 1)
  );
  for (const values of [
    cases.map((c) => c.title),
    cases.map((c) => c.location),
    cases.flatMap((c) => c.suspects.map((s) => s.name)),
    cases.flatMap((c) => c.suspects.map((s) => s.id)),
  ])
    assert.equal(new Set(values).size, values.length);
});
for (const c of cases) {
  await test(c.code + ' · ' + c.title, () => {
    assert.equal(c.code, 'CASE #' + String(c.id).padStart(3, '0'));
    assert.match(c.incidentTime, /^([01]\d|2[0-3]):[0-5]\d$/);
    assert.ok(c.incidentSummary.length > 10 && c.incidentSummary.length <= 115);
    assert.ok(['Standard', 'Sharp', 'Tricky'].includes(c.difficulty));
    assert.equal(c.suspects.length, 4);
    assert.equal(new Set(c.suspects.map((s) => s.role)).size, 4);
    assert.equal(new Set(c.suspects.map((s) => s.accentTone)).size, 4);
    for (const s of c.suspects) {
      assert.match(s.monogram, /^[A-Z]{2}$/);
      assert.match(s.accentTone, /^#[\da-f]{6}$/);
      assert.ok(s.alibi.length > 0 && s.alibi.length <= 115);
    }
    assert.deepEqual(
      c.slips.map((s) => s.id),
      ['A', 'B', 'C']
    );
    for (const s of c.slips) {
      assert.ok(
        s.source && s.label && s.facts.length >= 2 && s.facts.length <= 3
      );
      for (const f of s.facts) assert.ok(f.length > 0 && f.length <= 75, f);
    }
    const [name, letter, claim, record] = audit[c.id - 1]!;
    assert.ok(
      Number.isInteger(c.culpritIndex) &&
        c.culpritIndex >= 0 &&
        c.culpritIndex < 4
    );
    const liar = c.suspects[c.culpritIndex]!;
    assert.equal(liar.name, name);
    assert.ok(liar.alibi.includes(claim));
    assert.equal(c.proofSlipId, letter);
    const matches = c.slips.flatMap((s) =>
      s.facts
        .filter((f) => f.toLowerCase().includes(record.toLowerCase()))
        .map((f) => [s.id, f])
    );
    assert.deepEqual(matches, [[letter, c.proofFact]]);
    assert.ok(
      c.contradictionSummary.includes(liar.alibi) &&
        c.contradictionSummary.includes(c.proofFact)
    );
    assert.equal(new Set(c.clearanceNotes).size, 3);
    const facts = c.slips.flatMap((s) => s.facts);
    for (const [i, s] of c.suspects
      .filter((_, i) => i !== c.culpritIndex)
      .entries()) {
      const note = c.clearanceNotes[i]!;
      assert.ok(facts.includes(note) && note !== c.proofFact);
      assert.ok(
        note.includes(s.name.split(' ')[0]!),
        s.name + ' needs a named witness record'
      );
    }
    const front = publicCase(c);
    for (const secret of Object.keys(solutionFor(c)))
      assert.equal(secret in front, false);
  });
}
await test('UTC midnight, leap day, year end, and cycles on either side of the first edition', () => {
  assert.equal(getDailyCaseId(new Date('2026-12-05T00:00:00Z')), 1);
  assert.equal(getDailyCaseId(new Date('2026-12-04T23:59:59.999Z')), 45);
  assert.equal(getDailyCaseId(new Date('2026-12-06T08:59:59+09:00')), 1);
  for (const iso of [
    '2024-02-28',
    '2024-02-29',
    '2025-12-31',
    '2026-12-05',
    '2027-01-18',
  ]) {
    const day = new Date(iso + 'T12:00:00Z'),
      info = getDailyCaseInfo(day),
      next = new Date(info.nextReset);
    assert.equal(info.date, iso);
    assert.equal(next.getUTCHours(), 0);
    assert.equal(getDailyCaseId(new Date(next.getTime() - 1)), info.caseId);
    assert.equal(getDailyCaseId(next), (info.caseId % 45) + 1);
    const cycle = Array.from({ length: 45 }, (_, i) =>
      getDailyCaseId(new Date(day.getTime() + i * 86400000))
    );
    assert.equal(new Set(cycle).size, 45);
    assert.equal(
      getDailyCaseId(new Date(day.getTime() + 45 * 86400000)),
      info.caseId
    );
  }
});
