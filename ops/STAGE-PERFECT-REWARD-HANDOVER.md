# Stage completion celebration + first-perfect20 — LOCAL candidate

## Latest BFCache blocker resolution and combined re-verification (2026-12-28)

**LOCAL ONLY; new independent review still required.** The subsequent independent review found one audio lifecycle blocker: unconditional pagehide disposal removed all six whole-word listeners permanently on BFCache restore. This narrowly scoped fix distinguishes persisted suspension/resumption from permanent disposal, preserves the entered automatic-question run/index (no restore replay), fences queued automatic and explicit word requests, and retains nonpersisted cleanup. No reward, cloud, rules, game contract, curriculum or CSS source was edited by this fix. Existing dirty candidate changes remain intact. Parent's interrupted `proc_3768556c3a6a` was not counted as passing.

Root-only pre-edit dirty-tree backup and all fresh evidence: `/root/nihongo-backups/bfcache-fix-20261228/`. See `before.tar.gz`, `before.json`, `status-before.txt`, `fix-only.diff`, `gate-results.json`, `verification.json`, and final `handoff-verification.json`. Runtime files changed: `src/main.js`, `src/prompt-words.js`, `src/question-audio.js`; regression tests extended: `tests/prompt-words.test.js`, `tests/question-audio.test.js`, `tests/question-audio-browser.mjs`; both feature handovers updated after test freeze. No other candidate bytes were changed by this fix.

Fresh **post-fix** acceptance, serial against one frozen source/test candidate:

- RED observed before runtime changes: `red-unit.log` (actual installer/controller missing suspension), `red-browser.log` (restored hover expected2 calls, actual1). Focused GREEN: `green-unit.log`, `green-browser.log`.
- `final-unit.log` **146/146**; `final-build.log` success (known Firebase chunk warning only, no CSS warning); `final-audit.log` zero production vulnerabilities.
- `final-canonical.log`: **entire `APP_URL=http://127.0.0.1:5175/ npm run test:e2e` exit0**, including new persisted lifecycle coverage, result/perfect guards, audio and all pre-existing regression scripts. This fresh complete run replaces the interrupted parent's run and historical pre-lifecycle acceptance as the final candidate evidence.
- Newly compiled bundle, root-only `/root/nihongo-backups/bfcache-fix-20261228/compiled/nihongo-study/`: `compiled-audio.log`, `compiled-result.log`, `compiled-tooltip.log`, `compiled-cumulative.log`, all exit0. Auto speech/word hover/focus/touch/keyboard/manual/no-replay/no-stale-request restored lifecycle tests run against compiled JS as well as DEV.
- **All requested original/backend account regressions were rerun**: `game-regression.log` (`test:game:emulator`), `stage-regression.log` (`test:stages:emulator`), `perfect-emulator.log` (`test:perfect:emulator`), `stage-account.log` (`test:stages:account`), `perfect-account.log` (`test:perfect:account`), all exit0. Emulator race still one changed20/onealready0, daily/makeup/legacy exact preservation, nonperfect then perfect replay, offline/failure retry and server-listener balances remain green. These are isolated localhost Auth/Firestore suites, not production Google/device verification.
- `verification.json`: **191 frozen tracked/untracked files, zero changes throughout final gates**; all14 dist/staged hashes identical; fixture/truncation scan empty; `diff-check.log` passes. Exact candidate rules SHA256 remains **db0ff150fb8c645c6bc8a5e50222b4f8cb6ef7339430cb247327e4303b40b40e**.
- Deterministic real-browser `PageTransitionEvent` persisted=true coverage passes for three suspension/restoration cycles, no duplicate listeners or old queued speech, manual/hover/focus/Enter/Space/touch working, next question exactly once, nonpersisted disposal. Additional actual navigation probe (`actual-bfcache.log`/`.json`) **did not enter BFCache** in this environment (`actualBFCacheRestored:false`); do not describe synthetic lifecycle events as actual BFCache restoration. Actual cache/device behavior and audible Japanese remain unverified.

No commit/staging/push/docs copy/deploy/rules publication/production-data writes. Worker-owned5193/5194 static servers stopped; pre-existing local services untouched. Parent must obtain a **new independent review of this tested combined artifact** before any release. No local canonical/compiled/emulator/account gate is left pending; production backup/readback/release and actual-owner acceptance retain the existing parent-only authorization boundary. Historical records below describe previous slices/runs, not a waiver of this latest review gate.


## Delivery boundary / backups

- Repository `/root/nihongo-study`; baseline HEAD remains `0d18faefa1f0da7a1d39d204ec33b92a450dcbc9`. Started from the existing dirty verified audio/word-hover/CHECK slice, not a clean checkout. Read `AUTO-SPEECH-WORD-HOVER-FEEDBACK-HANDOVER.md`; this document supersedes its **still-to-do fourth request**, not its three-feature implementation/evidence.
- **Before any edits**, root-only backup of CURRENT tracked/untracked tree: `/root/nihongo-backups/stage-perfect-current-20261228-085210.tgz`, mode0600, parent directory0700. Excludes node_modules and .git contents. Git/index untouched.
- Parent reported an authorized successful READ-ONLY production logical Firestore backup: `/root/nihongo-backups/firestore-before-gamification-2026-12-28T00-52-53-605Z.json`, mode0600, **50 documents / 1 missing parent placeholder**. This worker did not open/print that private snapshot, repeat production access, or perform production writes.
- Production deployed-rules backup/exact-readback and independent review are **still parent release prerequisites**. Worker only loaded candidate rules into isolated `demo-nihongo-rules` localhost Firestore18087; Auth19099. NO rules deployment, commit, staging, push, docs copy, Pages/public changes, or production data writes.

## Actual behavior

- After ten real checked answers + final Continue, original existing riceball celebrates with one finite WAAPI jump and decorative sparks. True `0 / 10`, `8 / 10`, `10 / 10`, etc.; **「完美！」 only at 10/10**, otherwise 「練習完成！」. Any score still completes the lesson after ordinary completion acknowledgement.
- Entry is keyed by the questions-array identity in a WeakSet. Same-result saving/listener/online/resize renders do not replay it; the live scene DOM is preserved across rerenders so initial save/ack does not immediately destroy the animation. Animation preference off or reduced-motion suppresses it without deferring a later surprise replay.
- Account-only first genuinely perfect run for each of the 50 lessons awards **20** once. Previous 8/10 completion can later receive its first-perfect award on replay. Perfect repeats return already-claimed without writing or awarding. Legacy completed prefixes are NOT perfect claims, do not receive automatic gems, and do not trigger migrations.
- Completion and award are separate transactions: completion is durable FIRST. Failure to award never loses completion/unlock; result retains an explicit reward retry button. Offline/failure/pending does not claim earned20. Pending award blocks navigation and participates in beforeunload guards; failed award permits existing next/return actions. Replaying perfect later safely recovers an unclaimed award.
- Total gems are never locally incremented. Existing validated server-confirmed game listener + gameReady/online/error gate drives the rail/shop. An award acknowledgement may show its confirmed +20 before the separate balance listener arrives, but cannot fabricate the total.
- Existing daily20 / each-three-days100 / makeup50 remain separate. Stage completion alone, nonperfect results, guests, and old completed-prefix loads do not modify game. No XP, hearts, rank, new currencies, kana/vocabulary pollution, or curriculum changes.
- Audio slice retained: visible Japanese auto-TTS, whole authored word hover/focus/touch speech, original correct/wrong nonmusical FX, mascot-left/bubble-right, romaji above Japanese, bubble-relative centered glyphs and 44px speaker, cumulative variants and first-question-only new markers.

## Exact schema / why the extra pointer exists

`users/{uid}/meta/game` remains version1, existing required fields unchanged. Add optional:

- `stagePerfectRewards`: integer **0..50**, absent means0 for calculation ONLY.
- `stagePerfectLastLesson`: integer **0..49**, required iff count>0; absent iff count0. This is a bounded linkage pointer, NOT a second entitlement/progress counter. It lets Firestore rules identify exactly one new per-lesson receipt through getAfter without scanning 50 paths or allowing list. Count0 may be explicit, but new-game initialization/load/no-op does not add either stage field.

Strict pure/cloud/rules balance:

```
gems = 100*totalRewards + 20*dailyRewards + 20*stagePerfectRewards - 50*makeupCount
```

Missing daily/stage counters mean0; explicit null/undefined/fraction/negative/overflow is invalid. Positive stage count requires valid pointer. All other exact-shape and daily/streak validations remain. Successful daily/makeup spread preserves BOTH optional stage fields, including absence. Rules forbid daily/makeup changes that add/drop/alter either field.

Immutable owner-private receipt:

```
users/{uid}/stagePerfect/lesson-{lessonId}   # lessonId zero-based0..49
{version:1, lessonId, total:10, correct:10, updatedAt:serverTimestamp()}
```

Exact keys and integer types; owner (existing verified designated email + UID) **get/create only**, no list/update/delete/cross-owner. No public reward collection.

Rule coupling:

1. Receipt requires existing effective legacy/current completed prefix >= lessonId+1; completion cannot be speculative in the same batch.
2. Receipt creation requires getAfter(game) exactly +1 stage counter, +20 gems, pointer==its lessonId, updatedAt==request.time; changed keys ONLY counter/pointer/gems/updatedAt.
3. Stage-game update requires valid strict game shape/balance, same delta, receipt **does not exist before**, and getAfter(new receipt) exact valid shape/time/lessonId, plus completed eligibility.
4. Cannot create standalone receipt, mint via standalone game write, reuse old receipt, combine daily changes, or create two different lesson receipts against the same pointer/delta. Normal game creation cannot initialize positive stage count/gems.
5. Game daily/makeup branch retains original target/date/cost/reward checks and disallows stage-field changes. Other private document rules unchanged.

`perfectLesson(quiz)` calls canonical `completeStageLesson(50,quiz)` before requiring all ten `correct===true`. This reconstructs same bounded variant and validates every question/selected choice/token occurrence/teaching gate/checked answer/final Continue. Reward transaction rereads CURRENT game, receipt, legacy stage1 and granular v2 progress before writes. Existing receipt returns acknowledged already/0 without changing timestamps, including after all50 awards. `permission-denied`/`aborted` get at most one fresh transaction retry; other/continued failures fail closed. Active-store/online checks occur before reads, before writes and after ack; cloud epoch + main actual UID/generation/quiz fences drop late results.

**Trust boundary:** this remains personal virtual rewards on an existing client-graded app. Rules enforce ownership, immutable uniqueness, bounded atomic deltas, balance, and completed-lesson eligibility; they do NOT independently prove that an authorized modified client really solved ten questions. No server grading or anti-cheat claim.

## Dirty-tree accounting

Already-dirty files further changed here:
- `package.json`: adds result/held-reward browser tests to canonical serial chain, plus perfect emulator/account scripts; retains prior audio test addition.
- `src/main.js`: completion→award orchestration, explicit retry, pending guards, UID/generation/quiz fences, one-entry scene lifecycle; prior audio wiring preserved.
- `src/stages-view.js`: true-score/perfect-only heading/original mascot celebration/reward status/retry; prior prompt/bubble/word markup preserved.
- `src/stages.css`: new result scene styling; prior bubble/audio styling preserved. See integrity repair below.

Existing dirty/untracked audio files verified BYTE-IDENTICAL to starting backup (not rewritten here): `src/interaction-sound.js`, `src/prompt-words.js`, `src/question-audio.js`, `tests/new-word-sparkle-browser.mjs`, `tests/new-word-tooltip-browser.mjs`, `tests/quiz-selection-browser.mjs`, `tests/feedback-sound.test.js`, `tests/prompt-words.test.js`, `tests/question-audio-browser.mjs`, `tests/question-audio.test.js`, `ops/AUTO-SPEECH-WORD-HOVER-FEEDBACK-HANDOVER.md`.

Newly modified tracked files: `GAME-CONTRACT.md`, `firestore.rules`, `src/game.js`, `src/cloud-game.js`, `src/cloud.js`, `tests/stages-account-browser.mjs`.

New files: `src/stage-perfect.js`, `src/cloud-stage-perfect.js`, `src/result-celebration.js`; `tests/stage-perfect.test.js`, `tests/cloud-stage-perfect.test.js`, `tests/stage-result.test.js`, `tests/stage-css-integrity.test.js`, `tests/stage-result-browser.mjs`, `tests/stage-perfect-guards-browser.mjs`, `tests/stage-perfect-emulator.mjs`, `tests/stage-perfect-account-browser.mjs`; this handover.

Protected HEAD-identical: lesson IDs/order/100 lexical entries/50 lessons/all cumulative questions, `stage-lessons.js`, `stage-cumulative.js`, `stage-lesson-progress.js`, `stage-bank.js`, `core.js`, stage completion stores, lockfile, docs. Game create shape intentionally retains old defaults; no load-time field initialization. Build writes ignored dist only, never docs.

### Discovered pre-existing CSS corruption and exact repair

Initial `npm run build` reported CSS syntax error at `.stage-unit.current .unit-node,.s... [truncated]`. The literal truncated line was **already present in the CURRENT-tree backup before this worker edited anything** (backup CSS11818 bytes). It removed the original base styles for stage-guide/examples/options/results. Added a RED integrity test that failed on the literal marker/missing selectors. Restored ONLY line2 from `git show HEAD:src/stages.css` using exact bytes and preserved all other current dirty audio/bubble CSS. GREEN build has no CSS warning; only known Firebase large-chunk warning. Final full/compiled gates are against this repaired combined tree, not earlier artifact. Do not restore the damaged initial CSS during merge/rollback.

Existing account browser regression now deliberately answers8/10 so it continues to assert exact game preservation under the new reward contract. Retains offline/reload/legacy/guest/account/no-op assertions. Its login helper now follows actual saved guide→path→overview back controls before asserting overview percentage (initial runs timed out because legitimate last-page restore reopened guide; no product gate weakened).

## Evidence / reproducible local commands

Root-only output logs under `/root/nihongo-backups/`, UI captures `/root/nihongo-tools/stage-perfect-evidence/`.

Observed RED before implementation: missing `stage-perfect.js` core, missing `claimStagePerfect` store on a REAL SDK/emulator run, missing result controller/UI, and later literal-CSS integrity failure before repair. Focused GREEN plus full units confirmed real implementations; no fabricated server responses presented as emulator proof.

Commands (all serial; do not run heavy browsers simultaneously):

```sh
cd /root/nihongo-study
# Existing isolated local services only; if absent start these separately:
/root/nihongo-tools/node_modules/.bin/firebase emulators:start --only auth,firestore --project demo-nihongo-rules --config /root/nihongo-tools/ui-emulator.json
VITE_FIREBASE_EMULATORS=true npm run dev -- --host 127.0.0.1 --port 5177 --strictPort
# Auth fixture is existing isolated ui-emulator-user.json/setup-ui-emulator.py.
npm run test:game:emulator
npm run test:stages:emulator
npm run test:perfect:emulator
APP_URL=http://127.0.0.1:5177/ npm run test:stages:account
APP_URL=http://127.0.0.1:5177/ npm run test:perfect:account
npm test
npm run build
npm audit --omit=dev
# Non-emulator guest/held-boundary canonical server:
npm run dev -- --host 127.0.0.1 --port 5191 --strictPort
APP_URL=http://127.0.0.1:5191/ npm run test:e2e
# Compiled: root-only static staging of dist under /nihongo-study/, not docs.
APP_URL=http://127.0.0.1:5193/nihongo-study/ node tests/stage-result-browser.mjs
APP_URL=http://127.0.0.1:5193/nihongo-study/ node tests/question-audio-browser.mjs
APP_URL=http://127.0.0.1:5193/nihongo-study/ node tests/new-word-tooltip-browser.mjs
APP_URL=http://127.0.0.1:5193/nihongo-study/ node tests/cumulative-lessons-browser.mjs
```

Verified so far:
- `stage-unit-final.log`: **144/144** units pass, including actual canonical perfect validation, strict old/new game validation, finite response/retry/owner-stop/ack tests, truthful result/once-entry/reduced-motion, CSS integrity, all previous audio/core/curriculum tests.
- `stage-build-final.log`: build pass, known large Firebase chunk warning only (CSS integrity repaired).
- `stage-audit-final.log`: zero production vulnerabilities.
- `stage-game-regression.log`: original game rules + integration + daily20 SDK regression pass, including daily20/three-day100/makeup50/bridge/idempotency/owner/invalid/tamper bounds.
- `stage-progress-regression.log`: original stage/50-lesson SDK/rules regressions pass.
- `stage-perfect-emulator-final.log`: real independent SDK stores race **one changed20 / one already0**, both ok; old game nonmigrating; nonperfect/completion prerequisite/immutable receipt/list/cross-owner/forged gems/counter/path/score/extra/reuse rejected; full **50 claims** and count cap/repeats; daily20 and makeup50 preserve stage fields and final formula. Negative cases intentionally log PERMISSION_DENIED.
- `stage-nonperfect-account-final.log`: real Auth+Firestore two-browser legacy/nonperfect progression/offline/retry/reload + exact old game preservation pass, after fixing test helper's saved-guide assumption.
- `stage-perfect-account-final.log`: real Auth+Firestore browser UI dual-context race, old100/no retroclaim, actual8/10 completion(no gems), perfect replay(one20/onealready), repeat/reload, actual invalid server game disables readiness but keeps stage completion, explicit repair+retry, actual network-offline no fakeunlock/reward then retry; realtime balances100→120→140→160. Isolated fixtures only.
- Held-boundary UI independently verifies pending/retry/no optimistic total, no late old UID/run reward, same-run nonperfect does not even request award. Not a substitute for above real emulators.
- `stage-frozen.json`: source/tests/docs/public/config/rules/contract SHA256 manifest; full canonical verification status below.
- `stage-dist-manifest.json`:14 output SHA256s; dist scan contains no emulator project/key/password/harness or literal truncation markers. HEAD/index/docs unchanged.

Final combined verification COMPLETE (after CSS integrity repair; no application/test changes during or after these gates):
- `stage-canonical-final.log`: **entire canonical `npm run test:e2e` exit0**, serial, frozen. Includes new 320/390/1440 result score/animation cases and held-reward guards, all previous audio/hover/FX/layout paths, **50 all-wrong lessons/500 genuine CHECKs + 50 all-correct lessons/500 genuine CHECKs**, cumulative/first-question markers, all21 selection scenarios, kana/mixed/placement/daily/makeup/avatar/navigation/cloud-boundary regressions.
- `stage-compiled-result.log`: current built bundle under root-only `/root/nihongo-tools/stage-perfect-compiled/nihongo-study/`, **320/390/1440 × actual0/8/10 scores**, guest no coins, original riceball once per result despite rerenders, preference-off/reduced-motion, no overflow, all pass. Captures `stage-perfect-evidence/compiled/result-{width}-{score}.png`.
- `stage-compiled-audio.log`: actual compiled auto-entry/continue/whole-word hover/focus/touch/mute/voice-lifecycle/blocked-readiness/CHECK/cleanup regression pass at all three widths.
- `stage-compiled-tooltip.log`:9 real glyph Range geometry cases, **max center error0px**, speaker minimum44×44px, no overflow; tooltip/first-question meaning-leak/teaching/replay/click/keyboard/audio tests pass, dark/light long prompts included.
- `stage-compiled-cumulative.log`:12 runs/120 real CHECKs, all three widths, cumulative expressions/first-question markers/old-word plain/bank transfers/no premature writes pass.
- After compiled tests, BOTH real Auth/Firestore account suites rerun successfully against the FINAL source/CSS (`stage-nonperfect-account-final.log`, `stage-perfect-account-final.log`), not only an earlier layout.
- Extra isolated SDK acceptance `/root/nihongo-tools/stage-perfect-legacy-acceptance.mjs` -> `stage-perfect-legacy-acceptance.log`: legacy-only prefix (no granular v2 doc) loads without award, fresh true perfect replay grants20 once without creating granular progress/changing legacy; attempted two-receipt/single-delta batch is rejected atomically and balance stays20.
- `stage-final-verification.json`: **156 frozen files, zero source/test/docs/config/rules/contract changes**, all14 dist/staged output hashes identical, unchanged HEAD/index/docs. Candidate rules SHA256 **db0ff150fb8c645c6bc8a5e50222b4f8cb6ef7339430cb247327e4303b40b40e**. Production marker/truncation scan empty; `git diff --check` passes.
- Worker-owned5191 DEV and5193 compiled static servers stopped after acceptance; pre-existing5175/5177/5178/5188/emulator services left untouched.


## Parent-only release sequence (NOT executed by this worker)

1. Independently inspect full dirty diff INCLUDING untracked sources/tests and the CSS integrity repair. Rerun frozen combined gates if any source/tests change. This is a whole audio+results+reward batch, not reward-only deployment.
2. Confirm the private successful production logical snapshot above and take a fresh one with existing helper if later production data changed. Never copy private data/tokens to repo/docs/screenshots. Current candidate has no migration/backfill.
3. BEFORE rules deployment, back up the **actually deployed release + exact rules source**, not candidate/HEAD masquerading as deployed. Using existing admin helper under root-only mode:

```sh
umask 077
node /root/nihongo-tools/stage-perfect-backup-deployed-rules.cjs
# Root-only helper was created and syntax-checked by worker, NOT executed.
# It calls existing cloud-admin.cjs GET for actual release then that ruleset,
# validates200/project/exact source, creates unique mode0600 release.json,
# ruleset.json and firestore.rules backups under printed root-only prefix,
# and prints source SHA256 (no token/data output).
# Compare deployed source to expected baseline HEAD BEFORE deployment:
# baseline rules SHA256 ffca9ea30da223ccaee27c4b78bae69950b24bdb6c92cf4fff86ecea2f6cf098.
# Unexpected production drift requires review; NEVER replace it blindly.
```

4. Only after that backup, review and explicit parent release approval:

```sh
/root/nihongo-tools/node_modules/.bin/firebase deploy --only firestore:rules --project nihongo-study-38258
node /root/nihongo-tools/verify-rules.cjs
```

The verifier fetches CURRENT cloud.firestore release then its source and compares exact bytes to `/root/nihongo-study/firestore.rules`. Save successful release/readback output root-only; on mismatch/error stop before frontend publication. CLI success alone is insufficient. This worker has NOT executed either command.
5. Then parent publishes the reviewed new whole bundle by established dist→docs/.nojekyll/explicit scoped commit/push/Pages build/public all-file hash readback workflow. No deployment was done here. Verify public320/390/1440 result/autoaudio/hover/geometry, actual owner account interaction and dual-device sync with user; emulator Auth is not official Google login.
6. Old active tabs predate stage counter support and will correctly fail closed once new fields exist. Refresh required; do not weaken rules or strip new fields to support stale clients.

## Safe rollback

- Before any stage awards exist: parent may restore reviewed pre-feature frontend/rules from exact deployed backup, preserving all actual data; assess daily field compatibility separately.
- **After any stage reward exists**, never deploy old seven/eight-field-only reader/rules, remove stage counter/pointer/receipts, reset game, subtract legitimate coins, or restore an earlier whole-data snapshot over new activity. Old rules cannot validate the new balance. Keep new field-aware game validation/serialization/balance rules and immutable receipt protection.
- To disable future claims, parent must use a reviewed compatibility rollback: turn off UI/claim call and deny new receipt creation/stage award branch while retaining reads and existing daily/makeup balance + preservation for positive stage fields. Previously earned balance/receipts stay intact. A rollback feature flag/build is not implemented here; do not pretend old bundle is safe.
- Re-enable idempotently against the same immutable receipts, not a renamed receipt namespace. A failed/unconfirmed result may have committed server-side; retry on the latest server state, never manually add20 from a screenshot.

## Acceptance boundaries

No official production Google/device sync performed by this worker. Browser results are Chromium, not physical iPhone/WebKit. TTS tests observe ja-JP dispatch and voice lifecycle, not audible human quality; procedural FX are nonmusical originals, not a listening claim. Existing client-grading trust boundary remains explicit. Parent must not publish until independent review and the updated final combined canonical/compiled status are green.
