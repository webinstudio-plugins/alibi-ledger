# Alibi Ledger

A daily deduction game played inside a Reddit post. An orchid tag has turned up in the mint. A night train has sold a berth it never had. Four people give their accounts. Three scraps of evidence survive. To close the file, name the liar **and** stamp the slip that proves it.

## At the desk

Open the dossier in the feed. Read the four alibis, cross off anyone you can clear, and mark a proof slip. A correct first stamp earns gold. A missed stamp gives a forensic nudge and one more try for silver. The second miss closes the file cold. Every ending opens the evidence, quotes the disputed claim, and accounts for the three innocent witnesses.

Everyone in the subreddit gets the same case at UTC midnight. The thread can compare times, seals, and streaks while the next reader still has a mystery to solve. A shared card looks like this:

```text
📋 ALIBI LEDGER · Case #001 · Daily · 2026-12-05 UTC

🏅 FIRST-STAMP · 00:34 · 🔎 3/3 slips · 🔥 1-day streak
```

The verdict also shows which witnesses attracted mistaken accusations. Gold and silver solves enter the daily time ledger. Each player gets their rank and percentile alongside the ten fastest solvers. Tied times follow Redis's member ordering.

## Editions and practice

The first edition is December 5, 2026 UTC. Its 45-file rotation covers an auction room, a night train, an apiary, a community radio station, and 41 other settings. Each edition keeps its own attempt and leaderboard when the case numbers cycle. The server starts the clock on opening the expanded file and keeps it running across reloads. The feed cover refreshes community figures every 30 seconds while visible.

The archive keeps a separate two-stamp practice record per file and shows the best seal earned for each case. Opening today's archive row first takes a player to their unfinished daily attempt. After filing that verdict they can practice the same file. Practice has its own crowd counts. Daily solves alone count toward streaks and the leaderboard.

## Application

| Layer | Where to look | Responsibility |
| --- | --- | --- |
| Feed cover | `src/client/splash.tsx` | Inline edition, incident, community figures, and Reddit's expanded-mode gesture |
| Expanded desk | `src/client/game.tsx`, `panels.tsx` | Suspects, evidence, verdict, archive, sharing, and leaderboard |
| Canonical files | `src/shared/cases.ts` | 45 cases, UTC selection, public projections, and sealed solutions. Imported at runtime only by the server and tests |
| Deduction rules | `src/shared/scoring.ts` | Two-stamp grading, nudges, UTC streaks, wire validation, and scorecard formatting |
| HTTP and contracts | `src/server/routes/api.ts`, `src/server/trpc.ts`, `src/shared/api.ts` | Hono exposes the four named HTTP routes and dispatches to validated tRPC v11 procedures |
| Persistence | `src/server/core/desk.ts` | Devvit identity, Redis transactions, ranks, and Reddit comments |

React 19 renders both views. Vite and Tailwind CSS 4 build the clients and the Hono server. The cover illustration and witness portraits are local SVGs. The expanded desk synthesizes its paper, ink, stamp, and chime sounds with Web Audio.

### HTTP routes

| Request | Result |
| --- | --- |
| `GET /api/state` | Today's public case, saved attempt, user and community figures, and archive badges. The cover uses `?cover=1` to skip the timer and archive list. Add `?caseId=17` to open an archive file. |
| `POST /api/submit` | Grades a suspect and proof pair. Sends a nudge on a first miss, or the complete reveal on closure. The client supplies its expected stamp number so a retried request keeps its original stamp. |
| `GET /api/leaderboard?caseId=17` | Ten fastest solves and the caller's standing for that case's most recent daily edition. |
| `POST /api/share-comment` | Uses the saved outcome to construct the scorecard and posts it on the current Reddit post after the player's sharing gesture. |

### Redis records

Keys use installation-scoped Redis. Here, `{scope}` is either `daily:{YYYY-MM-DD}:{caseId}` or `practice:{caseId}`.

| Key | Type | Contents |
| --- | --- | --- |
| `user:{userId}:{scope}` | Hash | Server start time, last pick, stamps used, nudge, elapsed seconds, slips, seal, username, streak at close |
| `{scope}:counts` | Hash | Plays, gold, silver, cold, total solve seconds, and mistaken accusations by suspect index |
| `daily:{YYYY-MM-DD}:{caseId}:board` | Sorted set | Reddit user IDs ordered by server-measured solve seconds |
| `user:{userId}:stats` | Hash | Daily completions, solves, current and best streak, last solve and completion dates |
| `user:{userId}:badges` | Hash | Best seal by case number |
| `user:{userId}:shared` | Hash | One comment reservation per case number |

The first submitted stamp counts as a play. Gold rate uses plays as its denominator. Average solve time uses gold and silver finishes. Each mistaken suspect selection adds one mark to that decoy. The server commits the attempt, counters, badge, streak, and leaderboard update in one watched transaction.

User ID and post ID come from Devvit request context. The case bank stays out of both browser bundles. The comment formatter takes only public result fields. An atomic share reservation prevents duplicate comments on retries. If Reddit cannot confirm a comment, the player can copy the same card.

## Local verification

Use Node 24 for the repository tooling. The pinned local version is in `.nvmrc`.

```powershell
npm.cmd ci
npm.cmd run test:types
npm.cmd run lint
npm.cmd run test:unit
npm.cmd run build
```

The Node test suite checks each case against a separately written editorial answer key, including its exact proof detail and three named clearances. It exercises all 12 suspect/slip pairs on both stamps, UTC midnight and cycle boundaries, streak rollover, input validation, duplicate sharing, and scorecard independence from the solution.

## Reddit playtest and upload

From an account with access to the app, choose a test subreddit you moderate and substitute its name below.

```powershell
npm.cmd run login
npm.cmd run dev -- your_test_subreddit
```

Installation creates **Alibi Ledger — Daily 60s Deduction Desk**. Moderators can open another thread with **Post Alibi Ledger Daily** in the subreddit menu. In a playtest, open the cover, file a verdict, and use **Stamp to Comments** to exercise Reddit's user consent and comment permissions.

For an owner-initiated upload after verification:

```powershell
npx.cmd devvit upload
```

The manifest enables Redis and Reddit user scope and requests the `SUBMIT_COMMENT` user action. Devvit Web 0.15.6 checks that action when a comment uses `runAs: 'USER'`. Interactive posts are created under the app account.
