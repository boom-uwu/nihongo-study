# Daily completion +20 gems — LOCAL candidate

Base: `fc5ad142b45b769d809d7edc5b90958f7790a224`. No commit, push, rules publish, frontend deployment, docs/ copy, or production data write performed. `dist/` is a local verification build only. Parent must independently review and publish/read back exact rules **before** publishing frontend.

## Contract / backwards compatibility

- A new genuine daily ten-answer completion pays **20**, plus the unchanged **100 per three consecutive completed days**. Qualifying daily pays **120** total. Fresh three daily completions leave **160** gems.
- Existing `totalRewards` continues to mean streak100 entitlements. New optional version1 integer `dailyRewards` counts only newly rewarded daily completions, not all dates. Missing field means zero for calculation only. Explicit null, undefined, fractional, negative, excessive counts and inconsistent balances fail closed.
- Exact core keys: original `version/startDay/days/totalRewards/gems/makeupCount/lastMakeupDay`, optional `dailyRewards`. Cloud permits only existing `lastCompletedDay/updatedAt` metadata in addition. Bound: `0 <= dailyRewards <= number of completed dates - makeupCount`. Balance: `gems = 100*totalRewards + 20*dailyRewards - 50*makeupCount`.
- Existing documents remain valid with their original balance. Snapshot/load/ensure/no-op performs no migration write or retroactive reward. New documents initialize count0. A successful changed legacy document writes resulting count1 for daily or count0 for makeup.
- Original completed-date map prevents any previously completed date from receiving20, including historical retries. Both SDK transaction callbacks and the bounded retry read the latest snapshot and recompute the core. No additive increments outside transactions.
- Makeup still costs **50 existing gems**, once per Taiwan day, after ten answers. No daily20 for makeup; original bridge streak100 remains possible. Starting40 cannot use a prospective100 to fund50. Explicit daily/makeup mode enforced in both caller and core; normal daily crossing midnight cancels without cost or20. Future dates remain rejected.
- Confirmed snapshots run strict gameView validation before becoming ready. Corruption clears readiness and reports an error, never rewrites/reset records.

## Minimal rules change

Only `validGame()` and the two branches of `gameUpdate()` changed:

1. Add optional `dailyRewards` to allowed keys, `get(...,0)` for old documents.
2. Validate integer/nonnegative/completed-date bound; add `20*dailyRewards` to balance equation.
3. Today's new date requires counter exactly old+1; historical new date requires counter unchanged. Existing target/date-map immutability, streak increment bound, prior50-gem balance, one makeup/day, owner/read/create/delete contracts remain.

Owner policy and all rules starting at `meta/placement` were byte-compared to HEAD and unchanged (preferences/avatar/vocabulary/progress included).

**Deployment compatibility:** old documents are compatible, but stale old frontend code cannot make a rewardless daily write under the new rules. Keep the rules-before-frontend interval short and ask open tabs to refresh. Do not relax counter increments to accommodate old clients. After new balances exist, an old frontend rollback will fail old balance validation; do not reset data or strip the new field to force rollback.

## Real concurrency finding

The real Firestore emulator can reject a raced stale transaction with `permission-denied` before surfacing an SDK-retryable conflict. Original integration tests only checked one changed result, allowing the other device's error to go unnoticed. New tests require both results ok, one changed and one confirmed no-op. Store now retries **once**, in a new whole transaction, for permission-denied/aborted only. No inferred success, no unbounded retry, persistent denial still fails. Deterministic unit repro and three repeated real two-SDK runs passed after this change.

## Files

Production: `src/game.js`, `src/cloud-game.js`, `src/main.js`, `src/style.css`, `firestore.rules`.

Contract/scripts: `GAME-CONTRACT.md`, `package.json`, this handover.

Existing tests updated to the new arithmetic/explicit mode without dropping checks: `tests/game.test.js`, `tests/cloud-game.test.js` (uses real core rather than permissive fake), `tests/right-rail.test.js`, `tests/browser.mjs`.

New tests: `tests/daily-reward.test.js`, `tests/daily-reward-cloud.test.js`, `tests/daily-reward-emulator.mjs`, `tests/daily-reward-browser.mjs`, `tests/game-rules-emulator.mjs`, `tests/game-integration-emulator.mjs`.

The latter two preserve original `/root/nihongo-tools/game-{rules,integration}.test.mjs` coverage with daily20 arithmetic; originals outside repo were not modified. Emulator dependencies use the existing `/root/nihongo-tools/node_modules` SDK/rules-unit-testing pair, consistent with avatar/vocabulary tests.

UI label: `每日完成20寶石・每連續3天另100寶石`; visible at320/390/1440px,12px with1.7 line-height. Mobile spacing preserves the original <=320px rail-height acceptance criterion; no test threshold was relaxed. Celebration already used result.reward and now is explicitly verified at20 and120; makeup UI verifies balance220→170.

## Verification and evidence

Root-only pre-edit source/tests/rules archive (0600 in0700 directory):
`/root/nihongo-backups/daily20-before-20261226T152300Z.tar.gz`.

- RED observed: daily reward0 versus20; missing explicit mode/strict optional schema; dropped counter/invalid snapshot readiness; new field denied by old rules; old reward text/11px readability; real raced-device denial. Implemented only after corresponding failure.
- `npm test`: **91/91 pass**. Log `/root/nihongo-backups/daily20-unit-verified.log`.
- `npm run test:game:emulator`: all three rules/real-SDK scripts pass. Log `daily20-full-emulator-final.log`; repeated contention logs `daily20-race-{1,2,3}.log` in same directory. Expected permission-denied messages are negative assertions, not failed tests.
- `npm run test:avatar:emulator` and `npm run test:vocabulary:emulator`: pass with the candidate rules. Logs `daily20-{avatar,vocabulary}-emulator.log`.
- Full canonical `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`: **pass, exit0** after final production changes; log `daily20-e2e-verified.log`.
- `npm run build`: pass. Log `daily20-build-verified.log`; existing Firebase707KB chunk warning only.
- `npm audit --omit=dev`: zero vulnerabilities. Log `daily20-audit-verified.log`.
- New reward UI geometry/screenshots: `/root/nihongo-backups/daily20-ui-evidence/`; canonical actual20/120 celebration and makeup screenshots/results under existing ignored `evidence/`.

To start an isolated emulator if not running:

```sh
java -jar /root/.cache/firebase/emulators/cloud-firestore-emulator-v1.23.0.jar --host 127.0.0.1 --port 18087 --project_id demo-nihongo-rules
```

Tests target localhost18087/demo project only. They use simulated owner claims, not production Google sign-in. Full E2E's account flows are isolated SDK-boundary fixtures; real two-client Firestore verification is the emulator suite. Formal production Google/mobile cross-device acceptance is not claimed.

## Remaining gate

Parent independent review, authorized exact rules deployment/readback, then frontend deployment and public-byte verification. None performed here. No implementation or local-verification blocker remains. The isolated emulator started for this task is stopped at handoff; pre-existing Vite5175 is left untouched.
