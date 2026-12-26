# Quiz selection / check / continue — local review handover

## Candidate / scope
- Clean starting tree: `main` / `b49f45aaa6eb4db02d35acfe0bc0b36dcd5e54dc`.
- Source backup (before edits): `/root/nihongo-backups/quiz-check-20261226-082001/source.tar.gz` (root-only directory).
- Local changes only. **No commit, push, deployment, docs copy, Firebase/rules/schema changes or production-data writes.** `dist/` was rebuilt locally; `docs/` remains the deployed baseline.

## Behavior
- Choice clicks only change reversible, neutral `selected` state (`aria-pressed` + cyan outline). No answer, result feedback, interaction sound, attempt, daily progress, vocabulary encounter, local persistence or cloud write occurs on selection/reselection.
- `檢查` starts disabled, enables after selection, and invokes the existing grader/persistence branch once. Answered choices are disabled; repeated check/answer events are no-ops.
- Existing feedback and kana post-answer pronunciation remain. `繼續` alone advances, including the final question. Results/placement save/daily-or-makeup completion retain the existing next/result boundary.
- Applies to kana chart/free practice, exam, one-question mistake review, placement kana/phrase, and mixed course/daily/makeup kana/vocabulary. Pre-answer kana TTS stays unavailable; phrase/vocabulary TTS remains available; reading-off vocabulary ROMAJI is unchanged.

## Changed files
- Runtime: `src/core.js`, `src/main.js`, `src/style.css` (selection/check helpers, three quiz renderers, delegated handler, neutral selection outline).
- Canonical runner: `package.json` adds `tests/quiz-selection-browser.mjs` to `test:e2e`.
- New tests: `tests/quiz-selection.test.js`, `tests/quiz-selection-browser.mjs`.
- Existing UI tests now explicitly click check after choosing; their assertions remain unchanged: `tests/{browser,course-browser,initial-guest-auth-browser,kana-chart-browser,logout-browser,mixed-all-rows-browser,mixed-browser,right-rail-browser,vocabulary-account-browser}.mjs`.
- This handover: `ops/QUIZ-SELECTION-HANDOVER.md`.

## Verification / exact evidence
Logs: `/root/nihongo-backups/quiz-check-20261226-082001/`.
- RED: `red-unit.log` — 18 expected failures: selection helper absent; `red-browser.log` — expected `explicit check action exists`, `0 !== 1`. Both recorded before the corresponding implementation.
- `npm test`: **78 passed, 0 failed** (`unit.log`), including 18 new context/kind selection/check/next tests.
- `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`: **exit 0**, complete canonical chain (`e2e.log`). New suite: **21 scenarios / 213 checked answers** across **1440, 390, 320px**, with snapshots proving zero pre-check storage/cloud/counter/audio/new-word effects, exact-once guest/account-boundary writes, duplicate-event guards, explicit continuation, final-check gate and no horizontal overflow. Existing suite retains all-10-row **100 real answers = 46 kana attempts + 54 vocabulary**, daily10/3+7/5+5, reward/makeup/cancel/failure/replay/midnight, auth lifecycle, avatar, logout, rail, export and interaction-audio coverage.
- `npm run build`: exit 0; existing Firebase chunk-size warning remains (`build.log`). `npm audit --omit=dev`: exit 0, **0 vulnerabilities** (`audit.log`). `git diff --check`: exit 0 (`diff-check.log`). Explicit gate codes: `gate-exit-codes.json`.
- Production build scan: no `demo-nihongo-rules`, `demo-api-key`, `emulator-only`, `questHarness`, `quiz-selection-fixture`, or `Isolated UI fixture` markers.
- `scope-audit.json`: **42 protected tracked files** (all remaining `src/`, `docs/`, `public/`, rules/config/lockfile) byte-identical to HEAD, zero mismatches; zero unexpected changed paths. `protected-path-audit.json` contains per-file SHA-256, including `firestore.rules`, `firebase.json`, `package-lock.json`, `src/{cloud,cloud-avatar,game,progress,course,vocabulary,placement,interaction-sound}.js`, every tracked `docs/` and `public/` file. `.firebaserc` and `src/rail.js` do not exist; rail implementation remains in main.

Screenshots/results: `/root/nihongo-tools/quiz-selection-evidence/`.
- Desktop: `course-1440-kana-{selected,graded}.png`.
- Mobile: `course-390-kana-{selected,graded}.png`, `course-320-kana-{selected,graded}.png`.
- Vocabulary: `course-{1440,390,320}-vocabulary-{selected,graded}.png`; daily/makeup/placement/review/exam also captured.
- `results.json`: all 21 scenario outcomes. Captures reset scroll before full-page screenshots to avoid displaced fixed skip-link artifacts.

## Limits / review notes
- Account write assertions use an isolated cloud-module boundary fixture, not production Google login, real account synchronization, or an emulator integration claim. Speech dispatch and AudioContext calls are observed; no claim of human listening. Optional emulator/account suites were updated where needed but not executed for this frontend-only change.
- Initial expanded-test fixture used an inconsistent gems/reward balance; the existing game validator correctly disabled daily entry. Fixed the fixture to a valid earned balance; no production workaround. Diagnostic log: `e2e-invalid-fixture.log`.
- Parent must independently review the dirty candidate and untracked tests before any commit/deploy. No rules deployment is needed. Public/mobile real-account acceptance remains a later authorized step.
