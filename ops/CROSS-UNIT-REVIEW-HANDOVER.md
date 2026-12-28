# Cross-unit review + direct quiz flow — LOCAL candidate

Base: `29e7472fbd8926c913288903298c3efd8e9b2780`. No commit, push, docs copy, deployment, production rules release, or production data write was performed.

## Latest semantic review correction — final local artifact

This section supersedes older pre-correction verification counts below. Existing dirty cross-unit/no-interstitial work was preserved. Before any edits, all modified/untracked files and the complete candidate diff were archived root-only at `/root/nihongo-backups/cross-unit-semantic-before-20261228-151405/` (`dirty.tar.gz`, `diff.patch`, `status.txt`).

### Narrow correction

- Only `src/stage-cumulative.js` changed in application code during this correction. Lesson **index 8**, `questions[7]`, keys **0/1/2/3** now uses **`スープは からいですか。` / `suupu wa karai desu ka` / `湯是辣的嗎？`**. Its actual lexical solution is the existing `スープ` (`s1-word-003`) and current `からい` (`s1-word-018`), with already-covered question grammar. No new food, vocabulary ID, lesson ID, grammar gate, persistence, reward, schema or rules change.
- Root cause: the previous noun-phrase branch offered soup/tea, then excluded soup because the base example already contained it. This deterministically left unnatural `からい おちゃ` for all keys. Changing sentence form retains natural soup content while remaining distinct from the base noun phrase.
- Added one behavioral regression in `tests/cross-unit-review.test.js`: all four canonical solutions/readings/translations, actual solution lexical IDs, no spicy tea, six distinct banks and at least two real earlier-unit retrieval questions. Existing semantic/content/grading assertions remain intact. The optional manual-hint copy was not changed.

### Final verified evidence (same private evidence directory)

Every command below exited **0**, except the deliberate RED. Heavy browser runs were strictly serial, with application source/tests/config frozen throughout final canonical, build, compiled UI, emulator and original account checks.

| Gate | Exact evidence |
| --- | --- |
| RED before implementation: actual `からい おちゃ` / `辣的茶` / `karai ocha` mismatch, exit1 | `semantic-red.log` |
| New semantic test + exhaustive existing cumulative checks, 9/9 | `semantic-green.log` |
| `npm test`, **150/150** (prior149 + new1); all200 runs correct and wrong completion, canonical tamper rejection, future surface/fake-ID/content validator, exact original100-ID identity | `semantic-full-unit.log` |
| `APP_URL=http://127.0.0.1:5175 npm run test:e2e`, complete original canonical chain | `semantic-final-e2e.log` |
| `npm run build`; `npm audit --omit=dev`, zero vulnerabilities | `semantic-final-build.log`, `semantic-final-audit.log` |
| Lesson8 true UI: all4 actual runtime keys ×320/390/1440, **12runs/120 real checks** on dev; repeated on newly compiled artifact, **another12runs/120 checks** | `semantic-lesson8-dev.log`, `semantic-lesson8-compiled.log`; `semantic-ui/results.json`, `semantic-ui/lesson8-*-key*.png` (compiled screenshots) |
| Compiled existing cumulative UI: another12runs/120checks across lessons1/7/31/49 ×320/390/1440; six distinct banks, actual cross-unit retrieval, no gates, canonical feedback, markers/containment/storage safety | `semantic-cumulative-compiled.log`, `semantic-cumulative-compiled/` |
| ORIGINAL repository `npm run test:perfect:emulator`, `test:stages:emulator`, `test:game:emulator` against localhost18087 | `semantic-perfect-emulator.log`, `semantic-stages-emulator.log`, `semantic-game-emulator.log` |
| ORIGINAL repository `APP_URL=http://127.0.0.1:5177/ npm run test:perfect:account`, default script/assertions/timeouts unchanged; real Auth/Firestore two-context race, server acknowledgements, offline/retry, balances100/120/140/160 | `semantic-perfect-account-original.log` |
| ORIGINAL repository `APP_URL=http://127.0.0.1:5177/ npm run test:stages:account` | `semantic-stages-account-original.log` |
| Frozen hashes identical before/after all gates; exact commands/env/exit codes for postcanonical sequence | `semantic-frozen-before.json`, `semantic-frozen-after.json`, `semantic-final-gates.json`, `semantic-serial-runner.log` |
| Updated200-run inventory, minimum2 prior-unit questions and all six distinct; compiled forbidden fixture/gate/spicy-tea scan clear; full dist hashes | `semantic-coverage-200.json`, `semantic-coverage.log`, `semantic-final-summary.json` |
| Protected cloud/reward/audio/CSS/rules/package/docs bytes unchanged vs29e7472; `git diff --check` exit0 | `semantic-protected-audit.json`, `semantic-final-diffcheck.log` |

Compiled preview was a private copy of the newly built `dist` at localhost5201 `/nihongo-study/`; the owned server was shut down. It was never copied into `docs`. Reusable root-only verification drivers: `/root/nihongo-tools/semantic-lesson8-ui.mjs`, `/root/nihongo-tools/semantic-final-verify.py`.

The existing original parent passes **`parent-account-original.log`** and **`parent-stage-account.log`** are retained as earlier evidence, not substituted for the new post-fix original passes above. The earlier copied90-second account adaptation is **not** used or counted. No new verification blocker occurred; only the existing Firebase >700kB chunk warning remains. No CSS parsing warnings.

Scope audit against the root backup found only `src/stage-cumulative.js` and `tests/cross-unit-review.test.js` changed before this handover update. All other pre-existing dirty files were byte-preserved. Final change set for this narrow correction is those two files plus this handover. Still **local only**: no commit/push/docs copy/deploy/rules release or production data write. Parent must independently review the complete combined candidate before publishing; emulator/boundary fixtures are not production Google/two-device/iPhone or audible-quality acceptance.

## Behavior

- Fifty lessons retain the original ordered 100 lexical IDs, exactly two introductions per lesson, four recognition questions followed directly by six bank questions, and four bounded deterministic content keys.
- Each of the 200 bounded runs has six distinct Japanese bank solutions after Unicode punctuation/whitespace normalization. For every unit after the first, at least two bank questions require an actual earlier-UNIT lexical word in the answer tokens. Supplied prefixes, distractors and hand-written metadata do not count.
- The final review pair schedules earlier units with `(lessonIndex * 2 + variantKey * 3 + questionOffset) % unitIndex`. Coverage across each unit's progression includes every eligible earlier unit, not just its nearest predecessor. The first unit instead retrieves previous lessons once they exist.
- Retrieval uses authored earlier examples as meaningful standalone tasks. Only indivisible greeting expressions use explicitly ordered two-context pairing; the current greeting pair appears once, rather than repeating its reversal. Adjective nouns and food combinations remain restricted compatible sets. Ordered item prompts and supplied topics preserve the single canonical answer without arbitrarily rejecting topic/order paraphrases.
- Mandatory `先學句型，再填詞` / `認識了，開始填詞` screens are removed from the renderer and event handler. `teachingRequired`, acknowledgement functions, runtime `taught` state, and bank-grading/completion acknowledgement prerequisites are removed, not hidden or auto-acknowledged. Optional prestart study and explicitly opened manual hints remain. The legacy JSON export retains its existing empty `taught` compatibility field; it has no gating effect and does not mark anything taught.
- Ten actual checked answers and final continue remain required. Completion and perfect eligibility reconstruct the same bounded canonical questions and reject tampering. Reward/cloud/receipt/game/rules behavior is unchanged.
- New-word markers remain limited to each word's first visible question, with no quiz meaning tooltip. Hidden bank solutions are not automatically spoken. Original riceball bubble, authored romaji above, actual text centering, 44px speaker, hover/auto-TTS lifecycle, CHECK effects and 0/8/10 result/perfect20 behavior are preserved.

## Changed source files

- `src/stage-cumulative.js`: prior-unit retrieval schedule and distinct natural bank content.
- `src/stage-lessons.js`: no acknowledgement state; validator reports corrupt factories and validates actual required-token retrieval/distinct bank answers.
- `src/stage-bank.js`: remove teaching acknowledgement functions and grading/pick prerequisites.
- `src/stage-lesson-progress.js`: remove acknowledgement completion prerequisite; retain canonical question/selection/check/final-continue validation.
- `src/stages-view.js`: direct bank renderer and quiz-only new-word presentation.
- `src/main.js`: remove only the acknowledgement import/handler.

## Changed tests

New: `tests/cross-unit-review.test.js`, `tests/direct-stage-flow.test.js`.

Updated only curriculum-position/removed-interstitial contracts and callers:
`tests/cumulative-lessons.test.js`, `tests/stages-lessons.test.js`, `tests/stage-lesson-progress.test.js`, `tests/stage-bank.test.js`, `tests/lesson-store.test.js`, `tests/stage-perfect.test.js`, `tests/cloud-stage-perfect.test.js`, `tests/stage-lessons-emulator.mjs`, `tests/stage-perfect-emulator.mjs`, `tests/lesson-browser-helper.mjs`, `tests/stages-browser.mjs`, `tests/stages-all-units-browser.mjs`, `tests/cumulative-lessons-browser.mjs`, `tests/new-word-sparkle-browser.mjs`, `tests/new-word-tooltip-browser.mjs`, `tests/romaji-display-browser.mjs`, `tests/question-audio-browser.mjs`.

The negative curriculum still has actual noun negation, a question, affirmative reply and negative reply in every lesson/variant of that unit; positions changed to leave the last pair for prior-unit retrieval. Grammar assertions were not removed. Helper callers no longer manufacture acknowledgements.

## Verified results

Primary private evidence directory: `/root/nihongo-tools/cross-unit-review-evidence` (mode700).

- Backup of the interrupted tree before editing: `resume-tree-backup.tar.gz` (excludes `.git` and `node_modules`). The initial dirty cumulative module and new test were preserved, not reset.
- RED: `resume-red.log`, `resume-unit-red.log`, `direct-red.log`, `validator-red.log`; clean HEAD archive also fails the new coverage/validator tests in `head-baseline-red.log`.
- GREEN `npm test`: **149/149**, `final-unit-serial.log`. This includes all 200 variants' correct/wrong/tamper checks and direct no-ack canonical perfect checks; future Japanese and fake lexical IDs remain rejected.
- Complete canonical `npm run test:e2e`, strictly serial, exit0: `final-e2e-serial.log`. Includes real 50-lesson all-correct and all-wrong paths (500 actual checks each), original account-boundary/reward/audio/navigation/preferences/storage regressions, and mobile/desktop checks. `frozen-before.json` and `frozen-after-canonical.json` match for all source/test/config files recorded.
- Production build and `npm audit --omit=dev` pass: `final-build-serial.log`, `final-audit.log` (zero vulnerabilities). Existing Firebase chunk-size warning remains; no CSS parse warning.
- Compiled output at an owned private `/nihongo-study/` preview passed: 320/390/1440 cross-unit/distinct/no-gate/no-meaning-leak checks; first-question markers; exact canonical feedback; centering/44px/hover/TTS/lifecycle; real 0/8/10 results; and another 50 all-correct plus 50 all-wrong lesson runs. `compiled-ui.log`; `compiled-ui/` screenshots. This was a copy of dist, never docs.
- `coverage-50x4.json`: 200 rows with zero-based lesson/unit/question indexes, distinct-solution count, each required lexical answer token's source lesson/unit, actual prior-unit source sets, Japanese/romaji/Traditional Chinese solutions. `coverage-summary.json` verifies all earlier units appear across progression and minimum prior-unit question count is two. `negative-patterns-20-runs.json` verifies the actual four negative/question/reply forms across all 20 relevant runs.
- Protected byte comparison and added-line/compiled scans: `protected-and-security-audit.json`. Cloud modules, game, perfect receipt/reward logic, audio modules, stage CSS, rules, package files and docs remain byte-identical to HEAD; no emulator fixture or removed-gate strings in compiled HTML/JS.
- Original game/daily20, stage/lesson and perfect20 emulator regressions passed, exit0: `emulator-regressions.log`. Actual two-SDK race yields one award and one acknowledged already-awarded result; receipt/privacy/balance/daily/makeup/legacy/owner guards remain exercised.

## Emulator/account isolation and timing limitation

Only owned localhost services were started. Existing 5175/5177/5178/5188 and 18087/19099 services were not stopped or written to. A root-only frozen candidate copy in `emulator-tree/` uses Firestore18089/Auth19101/Vite5194, hub4403/log4503/websocket9153. Repository cloud/rules files were not changed. `emulator-port-adaptations.json` records endpoint/fixture-path substitutions.

Parent recovery completed after this checkpoint: the ORIGINAL repository `APP_URL=http://127.0.0.1:5177 npm run test:perfect:account` exited0 (`parent-account-original.log`), and original `test:stages:account` exited0 (`parent-stage-account.log`), without copied-test timeout/assertion adaptations. Parent also reran 149 units, compiled 12 runs/120 checks, build and zero-vulnerability audit. The earlier isolated account attempt below failed; it is not counted as a pass. Earlier attempts using ordinary 30-second waits timed out in navigation/result waiting; diagnostic handlers sometimes masked the original exception. Their logs are retained (`account-regressions*.log`, `account-low-memory.log`, `account-bounded-heap.log`). Linux memory/IO pressure was measured (`account-pressure-after-failure.json`). Only the isolated test copy received safe failure logging, Chromium64MiB renderer heap/GPU-off settings, and a bounded90-second UI wait configuration. No score, receipt, server-acknowledgement, balance or two-context race assertion was removed or loosened. This must not be represented as a pass of the original default-timeout account command. See `account-diagnostic-adaptation.json`; final run log is `account-resource-bounded-final.log`.

The first full canonical attempt also timed out while a concurrent build stalled; both failed logs are retained. A fresh strictly serial build, targeted recheck and complete frozen canonical rerun passed without changing source or assertions. This supports a resource-pressure explanation, not a proven OOM diagnosis or a guarantee of no flakes.

## Limits / release boundary

- Local candidate only. No production Google login/two-device acceptance, audible-device quality or iPhone WebKit claim.
- BFCache coverage is synthetic persisted lifecycle events in real Chromium, not proof of an actual BFCache navigation hit.
- Parent independent code review remains required before release; this subagent has no reviewer delegation tool.
- Further source/test changes invalidate frozen regression evidence and require rerunning the applicable gates.
