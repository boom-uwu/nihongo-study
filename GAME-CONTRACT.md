# Pure game contract

Exports from `src/game.js` (no dependencies, storage, networking, or progress migration):

- `dayKey(date = new Date())`: Asia/Taipei `YYYY-MM-DD`. Input must be a valid Date.
- `createGame(startDay)`: `{ version: 1, startDay, days: {}, totalRewards: 0, gems: 0, makeupCount: 0, lastMakeupDay: '', dailyRewards: 0 }`.
- `completePractice(game, { today, targetDay, answered, mode = 'daily' })`: `{ game, changed, reward, cost }`. Daily must target today; historical targets require explicit `mode:'makeup'`. Midnight never silently converts daily to a paid makeup.
- `gameView(game, today)`: `{ streak, bestStreak, completedToday, nextRewardIn, completedDays }`. `completedDays` is an integer count. `nextRewardIn` is 1–3; after an exact multiple of three it is 3. Current streak can end yesterday; older runs give current streak zero, without losing best streak.

Dates are strict real Gregorian strings, years 0001–9999; adjacency uses UTC day ordinals, never local/DST date arithmetic. `today` is explicit for deterministic transactions. Both operations validate persisted state and reject inconsistent balances/entitlements instead of repairing records. All expected validation errors are human-readable Traditional Chinese Error messages.

`answered` must be a safe integer >=10 for both ordinary practice and makeup, even retries. Targets before startDay or after today are rejected. A valid already-completed target is a no-op (`changed:false, reward:0, cost:0`), including historical makeup retries after the daily limit. No-op returns the original game reference; a change returns new game and days objects; neither success nor failure mutates input.

A new historical target costs 50 existing gems BEFORE any new reward, requires lastMakeupDay != today, increments makeupCount and sets lastMakeupDay=today. Only the selected date is marked true. Normal completion and one makeup can happen on the same day in either order.

Streak entitlement remains `sum(floor(runLength / 3))` over all contiguous true-date runs. Each change recomputes it; `reward = 100 * (newTotalRewards - oldTotalRewards) + (mode === 'daily' ? 20 : 0)`; `gems = 100 * totalRewards + 20 * dailyRewards + 20 * stagePerfectRewards - 50 * makeupCount`. Bridging old runs never re-awards their already-earned segments. Makeup still costs 50 existing gems and gets no daily20, even when it bridges a streak100. Daily/makeup spread and preserve the stage fields, including their absence on legacy records.

`dailyRewards` is the count of newly rewarded daily completions, NOT all historical completed days. It is an optional backwards-compatible version1 field: absent means zero for validation/calculation only. Legacy balances remain unchanged and valid, including prior makeups. No load/snapshot/no-op writes or automatic migration occur. A successful new daily increments the latest snapshot's count by exactly one; makeup preserves it. The existing immutable completed-date map rejects duplicates, including legacy dates. New documents initialize the field to zero; a changed legacy document explicitly writes its resulting counter (possibly zero for makeup).

Core schema is exact: the original seven required fields plus optional `dailyRewards`, `stagePerfectRewards`, `stagePerfectLastLesson`. An explicitly null/undefined counter is invalid, not legacy. Counters/gems must be nonnegative safe integers, `dailyRewards <= completedDays - makeupCount`, and the strict balance/streak entitlement equations must hold. Cloud serialization accepts only these core fields plus the existing `lastCompletedDay`/`updatedAt` metadata; confirmed snapshots are validated before setting ready. Invalid records fail closed without reset, overwrite, or reward.

## First-perfect stage reward (local candidate; publication requires independent review)

`stagePerfectRewards` is optional integer 0..50; absent means zero for validation only. `stagePerfectLastLesson` is a zero-based integer 0..49, required iff the counter is positive, absent iff zero. New game initialization still does not add either field. No load/no-op migration, completed-prefix inference, retroactive award, guest balance or daily/stage cross-credit.

`src/stage-perfect.js` validates a source quiz through `completeStageLesson(50,quiz)` (same bounded variant, exact canonical questions, selections, teaching, ten checked answers and final continue), then requires all ten correct. The pure `awardPerfect` validates the latest game and derives +1/+20; it does not itself enforce idempotency. `src/cloud-stage-perfect.js` owns the actual transaction and immutable receipt check.

Receipt: exact private `users/{uid}/stagePerfect/lesson-{lessonId}`, zero-based 0..49, `{version:1,lessonId,total:10,correct:10,updatedAt:serverTimestamp}`. Owner get/create only; no list, update, delete or cross-owner access. The game transaction reads receipt, latest game and both legacy/current stage progress documents before any write. Canonical completion is persisted separately FIRST; reward requires effective confirmed prefix >= lessonId+1. Previous nonperfect completion and grandfathered prefixes permit a new genuinely perfect replay, but do not by themselves create receipts or gems. Failed reward leaves completion durable and offers explicit retry; an existing valid receipt returns confirmed `changed:false,reward:0` without writes, including after all 50 awards.

Rules couple a new immutable lesson receipt to exactly one counter increment / +20 gems and the pointer, with `getAfter` on both sides. Only these fields and `updatedAt` may change in a stage reward; all dates/daily/streak/makeup metadata remain exact. The bounded pointer lets rules identify the one new per-lesson receipt without listing or scanning 50 documents; it is not another entitlement or inferred progress. A single atomic operation cannot create receipts for multiple lesson IDs. Daily/makeup cannot add/drop/change the optional stage fields. Normal game creation cannot initialize a positive stage balance. Receipt creation requires preexisting completed progress (not a same-batch speculative completion).

Transactions retry `permission-denied`/`aborted` at most once with fresh reads to handle competing contexts. A failed/offline/late-owner response never means earned. Only acknowledged transaction or an existing server-read receipt yields success; the result message can say +20 only for the changed acknowledged result. The visible total always comes from a validated server-confirmed game listener and existing gameReady/online/error gates, never optimistic UI increments. UID, epoch, run and generation fences prevent late completion/award results entering another account or quiz.

Trust boundary: this remains personal client-graded virtual currency. Rules enforce immutable uniqueness, owner privacy, bounded deltas, balance equations and completed-stage eligibility, **not server-side verification that ten questions were honestly solved**. An authorized modified client can claim a perfect score for an eligible lesson; no anti-cheat guarantee is made.

## Firestore caller boundary

Within an owner-scoped Firestore transaction, read the CURRENT game document, call completePractice with that snapshot and the validated practice result, and write result.game only when result.changed. Missing document initialization must also happen within that transaction using the account's actual first-use startDay (do not reset existing state). Transaction retries must call the core again on the latest snapshot. Two computations from the same stale snapshot both report the same award; the core is pure and does not itself serialize writes or prevent nontransactional lost updates. Persist the returned whole game, not additive reward increments outside the transaction. Existing kana progress remains a separate untouched document.

The core validates consistency but cannot authenticate an exercise or clock; the caller owns trusted exercise completion, authentication/ownership, authoritative date policy, and Firestore authorization.

## Verification

Vertical failing-then-passing slices exercised: Taiwan date/initial shape, daily completion/3-6-9 rewards, makeup/bridges, malformed inputs/balances, and views/calendar boundaries. Additional regression tests model retry idempotency and frozen input. Run `npm test` for the canonical suite.
