# Pure game contract

Exports from `src/game.js` (no dependencies, storage, networking, or progress migration):

- `dayKey(date = new Date())`: Asia/Taipei `YYYY-MM-DD`. Input must be a valid Date.
- `createGame(startDay)`: `{ version: 1, startDay, days: {}, totalRewards: 0, gems: 0, makeupCount: 0, lastMakeupDay: '', dailyRewards: 0 }`.
- `completePractice(game, { today, targetDay, answered, mode = 'daily' })`: `{ game, changed, reward, cost }`. Daily must target today; historical targets require explicit `mode:'makeup'`. Midnight never silently converts daily to a paid makeup.
- `gameView(game, today)`: `{ streak, bestStreak, completedToday, nextRewardIn, completedDays }`. `completedDays` is an integer count. `nextRewardIn` is 1–3; after an exact multiple of three it is 3. Current streak can end yesterday; older runs give current streak zero, without losing best streak.

Dates are strict real Gregorian strings, years 0001–9999; adjacency uses UTC day ordinals, never local/DST date arithmetic. `today` is explicit for deterministic transactions. Both operations validate persisted state and reject inconsistent balances/entitlements instead of repairing records. All expected validation errors are human-readable Traditional Chinese Error messages.

`answered` must be a safe integer >=10 for both ordinary practice and makeup, even retries. Targets before startDay or after today are rejected. A valid already-completed target is a no-op (`changed:false, reward:0, cost:0`), including historical makeup retries after the daily limit. No-op returns the original game reference; a change returns new game and days objects; neither success nor failure mutates input.

A new historical target costs 50 existing gems BEFORE any new reward, requires lastMakeupDay != today, increments makeupCount and sets lastMakeupDay=today. Only the selected date is marked true. Normal completion and one makeup can happen on the same day in either order.

Streak entitlement remains `sum(floor(runLength / 3))` over all contiguous true-date runs. Each change recomputes it; `reward = 100 * (newTotalRewards - oldTotalRewards) + (mode === 'daily' ? 20 : 0)`; `gems = 100 * totalRewards + 20 * dailyRewards - 50 * makeupCount`. Bridging old runs never re-awards their already-earned segments. Makeup still costs 50 existing gems and gets no daily20, even when it bridges a streak100.

`dailyRewards` is the count of newly rewarded daily completions, NOT all historical completed days. It is an optional backwards-compatible version1 field: absent means zero for validation/calculation only. Legacy balances remain unchanged and valid, including prior makeups. No load/snapshot/no-op writes or automatic migration occur. A successful new daily increments the latest snapshot's count by exactly one; makeup preserves it. The existing immutable completed-date map rejects duplicates, including legacy dates. New documents initialize the field to zero; a changed legacy document explicitly writes its resulting counter (possibly zero for makeup).

Core schema is exact: the original seven required fields plus optional `dailyRewards` only. An explicitly null/undefined counter is invalid, not legacy. Counters/gems must be nonnegative safe integers, `dailyRewards <= completedDays - makeupCount`, and the strict balance/streak entitlement equations must hold. Cloud serialization accepts only these core fields plus the existing `lastCompletedDay`/`updatedAt` metadata; confirmed snapshots are validated before setting ready. Invalid records fail closed without reset, overwrite, or reward.

## Firestore caller boundary

Within an owner-scoped Firestore transaction, read the CURRENT game document, call completePractice with that snapshot and the validated practice result, and write result.game only when result.changed. Missing document initialization must also happen within that transaction using the account's actual first-use startDay (do not reset existing state). Transaction retries must call the core again on the latest snapshot. Two computations from the same stale snapshot both report the same award; the core is pure and does not itself serialize writes or prevent nontransactional lost updates. Persist the returned whole game, not additive reward increments outside the transaction. Existing kana progress remains a separate untouched document.

The core validates consistency but cannot authenticate an exercise or clock; the caller owns trusted exercise completion, authentication/ownership, authoritative date policy, and Firestore authorization.

## Verification

Vertical failing-then-passing slices exercised: Taiwan date/initial shape, daily completion/3-6-9 rewards, makeup/bridges, malformed inputs/balances, and views/calendar boundaries. Additional regression tests model retry idempotency and frozen input. Run `npm test` for the canonical suite.
