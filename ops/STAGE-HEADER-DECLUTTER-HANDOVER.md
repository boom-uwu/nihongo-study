# Stage header declutter — LOCAL ONLY candidate

## Scope and baseline

- Clean starting tree at `bede30d30a9f9354fe6e50839f2eb55c4e211925`.
- User reference: `/root/.hermes/cache/images/img_f9439a8db4cc.jpg`.
- Root-only source/tests/rules backup: `/root/nihongo-backups/stage-header-before-20261228-030957.tgz` (0600, parent 0700).
- No commit, push, docs copy, deployment, rules changes, production writes, or production login. Parent must independently review and publish.

## Exact repository file set

1. `src/stages-view.js`: move existing guide `stage-path` and path `stage-overview` back buttons before the introductory H1 in main; no back button on overview. Omit the ordinary confirmed-account stage storage paragraph, but retain loading, errors, invalid-record and guest persistence warnings. Remove only the exact guide footer beginning `選擇 → 檢查 → 繼續。十題全部檢查並確認儲存才完成`.
2. `src/style.css`: extend the existing exact-confirmed `.status-message.mobile-confirmed` suppression to desktop too. The old class name is retained to avoid changing its already strict safety predicate or existing lifecycle tests. No generic status container suppression.
3. `tests/mobile-header-account-browser.mjs`: replace the old desktop-success-band-visible expectation with explicit hidden expectation; existing single account badge, loading, offline, saving and error assertions remain.
4. `tests/stage-header.test.js` (new): rendered back placement, no duplicate/overview back, omitted success/footer, retained stage safety/teaching.
5. `tests/stage-header-browser.mjs` (new): real UI + isolated Firebase SDK boundary, 320/390/1440; account sync single/green/visible, duplicate bands absent, back H1 geometry + real navigation + actual reload, teaching/romaji retained, offline/saving/loading/permission error visible.
6. `package.json`: add the focused browser test to canonical `test:e2e`.
7. This handover.

`src/main.js` including the existing exact-success safety predicate is unchanged. Cloud stores, rules, curriculum, game/progress/navigation modules, quiz controls and grading/completion logic are unchanged. The entire `stageQuizView` function is byte-identical to HEAD. Rules remain ten checked answers + final continue + successful acknowledgement; stage practice still grants no gems or daily credit.

## TDD evidence

Evidence directory: `/root/nihongo-tools/stage-header-evidence/`.

- `red.log`: new browser test fails on baseline because confirmed stage paragraph still exists.
- `unit-red.log`: new rendered test fails because guide back is below H1; safety test already passes.
- `desktop-red.log`: updated existing account test fails because desktop success band is still visible.
- Focused tests subsequently GREEN: `node --test tests/stage-header.test.js`, `node tests/stage-header-browser.mjs`, `node tests/mobile-header-account-browser.mjs`.
- A new test initially checked offline visibility before the browser's offline event rendered; fixed the test to wait for the actual offline text, without changing product code or relaxing visibility checks.

## Validation

- `unit.log`: `npm test` — 121/121 pass.
- `build.log`: `npm run build` — pass; existing >700 kB Firebase chunk advisory only.
- `audit.log`: `npm audit --omit=dev` — 0 vulnerabilities.
- `compiled.log`: compiled candidate passes the same account/geometry/navigation/reload/safety assertions at 320/390/1440.
- `protected-audit.json`: all 159 tracked files outside the four authorized existing edited files are byte-identical to HEAD, including docs, index, rules, all cloud/game/curriculum/progress files; quiz renderer byte-identical; built artifacts contain none of the checked demo/harness/fixture markers.
- `bbox-comparison.log`, `before-desktop-boxes.json`, `after-desktop-boxes.json`: actual compiled baseline vs candidate at 320/390/761/768/1024/1100/1440. Brand/account/topbar/sidebar/profile boxes identical. Main/rail x and width identical; y changes only by removed confirmed band's 38.6875 px on desktop (0 on mobile).
- `e2e-serial.log`: `APP_URL=http://127.0.0.1:5175/ npm run test:e2e` — complete canonical suite PASS (exit 0), including 50 lessons / 500 intentionally wrong but genuinely checked answers, confirmed-save guards, no-flash refresh, tooltip/star/romaji, all 10 mixed rows, unsaved-vocabulary logout warnings and pending-cloud safety. Source/tests remained frozen throughout the passing run.
- First full run (`e2e.log`) stopped in unchanged `stages-all-units-browser.mjs` at a 30s `data-stage-teach` click timeout while additional compiled-browser validation was being run. No force clicks, weakened assertions, changed timeout, or product workaround. Re-running the exact canonical command serially, with source/tests frozen. Resource contention is a hypothesis, not a proven cause.

## Before / after production-style evidence

Compiled baseline is built from `git archive HEAD` in root-only `/root/nihongo-backups/stage-header-baseline-bede30d/`; candidate is normal `npm run build` output in local `dist`.

- `/root/nihongo-tools/stage-header-evidence/compiled/before-account-{320,390,1440}.png`
- `/root/nihongo-tools/stage-header-evidence/compiled/after-account-{320,390,1440}.png`
- `/root/nihongo-tools/stage-header-evidence/compiled/geometry.json`
- Extra source/dev screenshots are also present at the evidence directory root.
- `/root/nihongo-tools/stage-header-compiled.mjs`: same focused UI test adapted to intercept only the compiled Firebase SDK module boundary (actual app bundle and production CSS execute).
- `/root/nihongo-tools/stage-header-boxes.mjs`: compiled baseline/candidate UI-box recorder.

These account screenshots and tests use an isolated SDK fixture, not real Google sign-in or production Firestore. Real cloud.js, rendering, stores and navigation run; SDK response/transaction boundaries alone are mocked. No claim of real-owner cross-device sync acceptance.
