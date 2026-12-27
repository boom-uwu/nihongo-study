# Last-page refresh: no initial learning flash — LOCAL ONLY

Baseline: clean `5d7b0f4`. No commit/push, dist→docs copy, deployment, rules publish, production writes, credentials or formal Google login. Parent independent review is required before release.

## Root cause (observed, not inferred from the final tab)

- `index.html` originally contained an **empty** `#app`, not static learning markup. The learning flash came from JavaScript.
- `src/main.js` initializes `tab:'basic'`, reads the guest preference with `loadNavigation(null)`, and previously called ordinary `render()` before `cloud.init()` could fetch configuration/import Firebase/receive actual Auth. A returning account with no guest preference therefore visibly painted `#hiragana-course` (and possibly onboarding) before its remembered account destination was known. A non-basic guest preference would instead briefly display the wrong identity's route.
- After actual Auth, `loadNavigation(actualUID)` already loaded the correct account key without guessing a UID. A remembered stage guide deliberately becomes a safe path until both owner stage documents are confirmed. Ordinary rendering exposed that intermediate path before the desired guide. No evidence supports claiming a separate post-Auth basic frame for this stage-guide case: the proven basic frame is the pre-Auth guest/default render.
- Existing tests only asserted settled destinations or explicitly expected pre-Auth guest content / interim stage path. They could pass while the visible first frame was wrong.

## Bounded presentation fix

Only production files `index.html` and `src/main.js` change.

1. Static HTML contains a neutral, visible restoration card plus reload link / no-JavaScript explanation. Its small scoped style does not depend on downloaded CSS; JS/CSS failure cannot expose learning markup.
2. While actual Auth is unknown, render **only** `正在恢復上次頁面…`, no active nav, account page, account key lookup, avatar/profile or onboarding. There is no delay/timer and no last-UID pointer.
3. A direct `先使用訪客模式` action allows immediate guest use if initialization stalls. Configuration unavailable, Auth error, or offline state also allows existing guest presentation with the existing visible status. Once shown, that fallback remains usable even if the network returns before Auth. Initial null still preserves edits/quiz; actual account changes keep the original reset/epoch fences.
4. A confirmed owner's pending stage guide shows `正在準備階段頁面…` rather than an interim path/wrong lesson. The saved guide is not overwritten while waiting. Existing confirmed-prefix/invalid/locked gates alone decide guide vs path. Error/offline text and functional route/reload actions remain visible; explicit route/path choice **or an explicitly started quiz** cancels the deferred restore, so a later callback cannot steal the user's navigation.
5. A remembered non-basic destination suppresses only the session's default onboarding presentation; it does **not** manufacture a persisted dismissed preference. Fresh confirmed guests still receive the original basic/onboarding prompt.

No changes to cloud.js/Auth authorization, store transactions, stage gates, curriculum, progress, rewards/gems, rules, cloud schema, or cloud writes. Avatar, first-null and quiz guards remain exercised. Navigation remains per-browser, exception-safe localStorage only. No arbitrary spinner duration or silent unlocking.

## Deterministic RED → GREEN seam

`tests/last-page-no-flash-browser.mjs` uses real main/cloud/store lifecycle with only the Firebase SDK boundary stubbed. This is **not** formal Google or real Firestore acceptance.

- Establish a remembered account stage guide, perform an actual browser refresh, hold configuration response, then hold actual Auth and both owner stage snapshots independently.
- MutationObserver plus requestAnimationFrame samples start at first visible `#app`; deduplicated logs include every observed main text, basic/onboarding presence, guide index, kana presence, active nav and identity phase. Assertions reject any basic/foreign frame, not merely a wrong final tab.
- 320/390/1440 account refresh captures neutral → owner stage-preparation → exact remembered lesson 5; A→B→guest frame/isolation checks; remembered guest katakana; no pre-Auth account-key read or fixture document write.
- Delayed JS/CSS static initial paint, fresh guest prompt, remembered account without guest-dismissal flag, storage read/write blocked, config404, network abort, Auth error, offline→online unresolved identity, stage snapshot error and explicit fallback cancellation.
- Old `last-page-auth-browser.mjs` now expects neutral pre-Auth and preparation instead of interim path; its isolation/locked/no-write assertions remain. `initial-guest-auth-browser.mjs` explicitly opts into guest use before exercising the **unchanged** in-flight avatar draft, checked quiz and actual identity reset assertions.
- Canonical `test:e2e` includes the new early-paint regression.

Original RED log `/root/nihongo-backups/no-flash-red.log`: expected no `#hiragana-course`, observed 1 while config/Auth remained held. Additional REDs: `no-flash-onboarding-red.log` and `no-flash-offline-red.log` independently exposed onboarding over remembered non-basic route and fallback re-hiding on reconnect; each was fixed and rerun.

## Artifacts and reproducibility

- Before-edit source/rules backup: `/root/nihongo-backups/no-flash-5d7b0f4-source.tar.gz` (0600; parent directory 0700).
- RED early-paint screenshot/log: `/root/nihongo-tools/no-flash-red/account-320-before-auth.{png,json}`.
- GREEN evidence: `/root/nihongo-tools/no-flash-evidence/` with width-specific before-Auth, stage-pending, resolved and identity-transition `.json` frame logs and `.png` screenshots; guest, delayed-assets and failure screenshots/logs are separate.
- Freeze manifest: `/root/nihongo-backups/no-flash-freeze.json`; covers source, tests, entry HTML, manifests and rules. Compare after all verification; no source changes during canonical E2E.
- Logs: `/root/nihongo-backups/no-flash-{unit,build,audit,e2e,compiled,final-verification}.log`. Final verification checks the exact changed-file allowlist, all source except main plus docs/rules against baseline, and before/after source hashes.

Re-run locally:

```sh
node tests/last-page-no-flash-browser.mjs
npm test
APP_URL=http://127.0.0.1:5175/ npm run test:e2e
npm run build
npm audit --omit=dev
git diff --check
```

## Verification status

- Unit: 119 passed, 0 failed.
- Build: passed, pre-existing large Firebase chunk warning only.
- Production audit: 0 vulnerabilities.
- Final frozen canonical E2E: passed, exit 0; `/root/nihongo-backups/no-flash-e2e.log`. All original suites plus exact no-flash regression ran to completion. An earlier run stopped at the quiz-selection account fixture because it omitted the already-existing `authResolved` signal; inspection found the same missing signal in the browser/course account mocks. Only explicit fixture metadata was added in `tests/{quiz-selection-browser,browser,course-browser}.mjs`, not a product bypass or relaxed assertion. That first failure is retained in `no-flash-e2e-first-run-fixture-metadata-failure.log`.
- Actual-refresh baseline replay: the final seam was copied into a root-only `git archive 5d7b0f4` baseline and run independently at 320/390/1440. **All three fail `1 !== 0` at `refresh must not paint default/foreign learning before actual Auth`**. At 390 the wrong initial page is the remembered guest katakana route; 320/1440 expose default basic. Logs `no-flash-baseline-red-{320,390,1440}.log`; screenshots/frame logs `/root/nihongo-tools/no-flash-red-{320,390,1440}/`. The identical candidate seam is GREEN at all widths.
- Explicit-start cancellation RED/GREEN: final review added a schema-valid fixture game from production `createGame(dayKey())`, marked confirmed only by the SDK-boundary stub (not real Firestore; no invented balance and no write), so the existing right-rail daily action can be used while stage progress is held. `no-flash-explicit-daily-red.log` caught the started quiz being hidden by preparation. `rememberNavigation()` now treats an existing user-started quiz as explicit cancellation. The test verifies immediate quiz visibility and identical question after late stage snapshots, with zero SDK writes. Full source freeze/unit/build/audit/canonical/compiled checks were rerun after this one-condition fix.
- Compact skeleton RED/GREEN: `.route-bootstrap` initially inherited ordinary main's 70vh minimum; `no-flash-compact-red.log` caught height >=400px. Scoped `min-height:0` fixes it; final 320px card is approximately 325px high and both actions fit without scrolling.
- Compiled production preview at localhost:5188: `/root/nihongo-tools/no-flash-compiled.mjs`, `last-page-browser.mjs` and `last-page-edge-browser.mjs` all passed. Six compiled early-paint journeys cover both remembered guest kana and stage guide at 320/390/1440, delayed hashed assets/config404, every observed main/nav state non-basic, no overflow/progress change. Evidence `/root/nihongo-tools/no-flash-compiled-evidence/`; log `/root/nihongo-backups/no-flash-compiled.log`. Account delayed Auth remains the separate dev SDK-boundary fixture, not claimed as compiled Google acceptance.
- Compiled capture detail: Chrome will not complete compositor screenshots while a render-blocking external stylesheet remains held. An initial capture timed out (retained `no-flash-compiled-blocking-css-capture.log`). The final harness verifies neutral DOM while both CSS/JS are held, then releases CSS **while keeping main JS held**, captures first visible static restoration, and subsequently releases JS/config. No app code was changed to accommodate this browser behavior; no visible frame before stylesheet completion is claimed.
- Final source/test/entry/rules freeze: **112 files, zero hash changes** between `no-flash-freeze.json` and `no-flash-freeze-after.json`, covering the final full E2E and compiled checks. Handover documentation is outside that source freeze.
- `git diff --check`: passed. Explicit baseline diff for `docs`, `firestore.rules`, Auth/cloud stores, game/progress/curriculum/kana/stage/vocabulary files: exit 0. HEAD remains `5d7b0f4`; changes are uncommitted. No copy into docs or production operation.
- Built JS forbidden-marker scan: no emulator/project test IDs, SDK callbacks, account fixture IDs or frame instrumentation found. Existing CSS bundle is unchanged; new main bundle is `dist/assets/index-C3npSI0q.js`.

## Parent rerun

- Parent reran 119-unit suite, complete canonical E2E, build, audit (0 vulnerabilities), diff check: all exit 0.
- Parent reran compiled delayed hashed JS/CSS/config first-paint instrumentation at 320/390/1440 for kana/stage guide; every observed frame non-basic. Compiled last-page and edge suites also pass.
- Protected cloud/store/curriculum/game/rules/public/docs diff remains empty before release. Independent review retry was needed after initial HTTP429; no failed review is represented as approval.

Known boundary: a never-settling remote request cannot be called a confirmed guest; neutral bootstrap always offers explicit guest/reload actions. Stage confirmation remains required indefinitely for unlocking, but not for leaving the preparation screen. Offline use is not a new offline cache/PWA. Personal Google/iPhone interaction remains outside these deterministic local fixtures.
