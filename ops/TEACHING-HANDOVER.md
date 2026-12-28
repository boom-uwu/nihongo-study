# 教學 — local candidate; independent review required

Baseline: `dda684f`. The initial implementation began clean; the independent-review revision began with the existing dirty teaching integration, preserved in a separate root-only backup (see revision section below). No commit, push, docs copy, deployment, rules release or production data mutation is authorized in this worker task.

## Official research consulted before the teaching implementation

Only public official sources were used to inform **principles**, not to copy course content, assets, characters, wording or exercises:

1. https://blog.duolingo.com/duolingo-teaching-method/ — Cassie Freeman, 2023-02-02, *The Duolingo Method: 5 key principles that make learning fun and effective*. “Learn by doing”: interactive tasks, easier recognition before harder application; optional hints and short explanations. “Stay motivated”: bite-sized practice. Applied here as playable short lessons, not methodology articles. This module does **not** implement their AI personalization or claim their efficacy results.
2. https://blog.duolingo.com/review-exercises-help-measure-learner-recall/ — Lucy Portnoff, 2021-12-02, *Two simple tricks for remembering what you’ve learned on Duolingo*. Recognition-to-production progression and building earlier material into later skills informed the new module’s cumulative retrieval. This is intra-module retrieval, **not** a spaced-repetition scheduler or evidence of mastery.
3. https://duolingo-papers.s3.amazonaws.com/reports/duolingo-method-whitepaper.pdf — Freeman, Kittredge, Wilson & Pajak, 2023-01-11, *The Duolingo Method for App-based Teaching and Learning*. §2.1 “Learn by Doing” (pp.2–4): small objectives, analogy/contrast, careful variation, active manipulation and short explicit support. §2.2 (pp.4–5): scaffolding, feedback and revisiting errors. Applied as word-first recognition, short word-bank sentence production, constrained scope, immediate explanatory feedback and an explicit missed-question retry. No proprietary algorithm is reproduced.

The official pages and report were fetched/read via web tools. No Duolingo images, audio or lesson corpus were downloaded. The six nouns, explanations, scenarios and exercises in `src/teaching.js` were authored here as original beginner material. Common language words and basic grammar are not an attempt to reconstruct Duolingo exercises.

## Scope and pedagogical decisions

Exact real navigation label **教學**, separate optional `teaching` route, desktop + disclosed mobile navigation. Existing menu items remain. No changes to original 50 lesson IDs, canonical stage content, existing progression, daily/game/reward/cloud schemas or rules.

First module: “在小店開口”, three recommended-order lessons, each six tasks and two new lexical nouns, plus a clearly explained grammatical chunk:

| Lesson | New words | Sentence work | Retrieval |
|---|---|---|---|
| 1 先認飲料，再開口 | みず / mizu / 水; おちゃ / ocha / 茶 | noun + ください / kudasai, simple request; optional explanation distinguishes fuller noun+をください | water and tea revisited without mandatory hint |
| 2 加一份主食 | パン / pan / 麵包; ごはん / gohan / 白飯 | reuse request; A と B ください, explicit requested A/B order to avoid arbitrary rejection of equivalent ordering | tea and water in new food+drink combinations |
| 3 在攤位確認水果 | りんご / ringo / 蘋果; バナナ / banana / 香蕉 | noun + ですか / desu ka, explicitly pointing to an item; then a new fruit+old tea request | bread from lesson2, tea and request/coordination from lessons1–2 |

Before starting a lesson, its course-introduction card directly teaches both nouns with Japanese, romaji, Traditional Chinese and manual Japanese playback, without assessment or acknowledgement. Starting then opens two word-meaning retrieval questions before sentence assembly. The first new construction includes one contextual worked example using a different target noun/combination; later questions and retry remove that model. Optional hints remain available; no mandatory “I have read this” gate. Later questions require retrieval and recombination. Bank options shuffle per run rather than displaying the correct order. Each sentence has 2–4 genuinely selectable chunks, plus a plausible same-category distractor. Native clause ambiguity is avoided by explicit context and A/B order. Romaji is authored per whole word/chunk, passed through existing word-boundary display formatting, not kana-by-kana generation. Current supported skill is assisted reading/recognition and constrained sentence construction, **not** free conversation, speech scoring, listening assessment, full CEFR/JLPT curriculum or validated mastery.

Select → check → continue: selection is reversible and has no grading/storage; check once gives short specific feedback; continue alone advances. Japanese bank selections use existing `speak` ja-JP infrastructure, Chinese choices stay silent. Original riceball and existing preference-controlled feedback audio are reused; no new branded assets/music. Incorrect tasks can be retried separately; result accurately reports that retry’s denominator, not a fabricated full-course perfect score.

## Persistence and safety

**No teaching completion is persisted at all.** No new localStorage completion key, UID cache, cloud store, reward receipt, game claim, schema or rules. The current run uses existing `state.quiz` under isolated `context:'teaching'`; the existing actual-Auth reset clears it. Reload returns to the teaching module list, never unfinished answers or a result. The existing navigation preference allowlist adds only `teaching`, still scoped to guest or **actual Auth UID** by unchanged navigation safety logic. Lesson list, active quiz and result explicitly say no completion storage/cloud/daily/stage/gem credit. Account’s global status indicator still describes the account, not teaching completion.

## Backups and evidence

Root-only before-edit backup: `/root/nihongo-backups/teaching-before-source.tgz`; initial clean diff `/root/nihongo-backups/teaching-before.patch`.

Private evidence directory: `/root/nihongo-tools/teaching-evidence/`.

- `red.log`: missing teaching module before implementation.
- `ui-red.log`: real browser cannot find actual teaching navigation before UI integration.
- `support-red.log`: bank answer-order randomization and cumulative grammar support assertion fails before their addition.
- `selection-red.log`: real UI catches one unexpected selection audio source before teaching selectors were excluded from generic click sound.
- `green-curriculum.log`, `green.log`, `support-green.log`: focused unit checks.
- `ui-final.log`, `browser-results.json`, `wrong-*.png`, `result-*.png`: 320/390/1440 × all3 lessons; 72 actual checks including wrong word, wrong bank ordering, correct answers and missed-only retry. Back cancellation, clear, reload, no progress/reward/completion writes, original learning/kana/50-stage routes also tested. Guest config404 and SpeechSynthesis spy are isolated browser fixtures, **not** formal Google/real audible Japanese verification.

Parent must perform an independent actual-diff/content/security review before release. Worker has no independent-delegation tool and does **not** self-certify as independently reviewed.

## Prior candidate verification (historical; superseded by revision evidence below)

All application/test/config files were frozen during the final canonical E2E and compiled checks. `frozen-final-before.json` and `frozen-final-after.json` cover **141 files, zero differences**. `review.diff` includes both tracked and untracked source/tests for independent review (ordinary Git diff alone omits new files).

| Exact command / check | Result | Evidence under teaching-evidence/ |
|---|---|---|
| `node --test tests/teaching*.test.js` | pass | `support-green.log` |
| `npm test` | **155 passed, 0 failed** | `unit-final.log` |
| `APP_URL=http://127.0.0.1:5193/ npm run test:e2e` | **exit0, complete canonical chain including newly appended teaching-browser** | `e2e-final.log` |
| `npm run build` | exit0; existing large Firebase chunk warning only | `build-final.log` |
| `npm audit --omit=dev` | exit0; **0 vulnerabilities** | `audit-final.log` |
| `APP_URL=http://127.0.0.1:5193/ node tests/mobile-header-browser.mjs` | pass; collapsed three primary items unchanged, expanded/desktop expected set adds only teaching | `mobile-header.log` |
| `APP_URL=http://127.0.0.1:5194/nihongo-study/ node tests/teaching-browser.mjs` | compiled artifact pass, another **9 scenarios / 72 real checks** | `compiled.log`, `browser-results.json`, final wrong/result PNGs |
| `node /root/nihongo-tools/teaching-audio-light.mjs` | compiled light theme at320/390/1440, muted CHECK/clicks, Chinese silence, exact ja-JP dispatch for `みず`, `ください`, `みずください。` | `audio-light.log`, `audio-light-results.json`, `light-bank-*.png` |
| Production artifact scan for fixture/emulator/teaching spy strings | none | `production-scan.json` |
| New teaching modules storage/network/eval/secret boundary scan | none | `boundary-scan.json` |
| `git diff --check` and protected-files unchanged audit | pass | final local Git status/diff; source freeze |

The canonical chain also exercised original stage500 correct +500 wrong checks, cumulative paths, old lesson completion/rewards UI boundaries, navigation/auth restoration, kana/mixed10, settings, More/export, avatar and right-rail regression. It is local browser/SDK-boundary regression, not new formal Google-account acceptance. Cloud/rules/game source remains byte-identical to baseline, so no emulator/rules deployment was started or needed for this frontend-only slice.

### Findings corrected or explicitly limited

- First full canonical run (`e2e.log`) stopped because the old mobile-header **exact tab list** did not include the authorized new category. Updated only those two expected arrays to include teaching; kept old menu-order, collapsed-three, auth/status, hit-target and quiz-cancel assertions. The final entire chain passed.
- At320px the inherited huge quiz font split a word into separate kana lines. `word-layout-red.log` caught this; teaching-only responsive font/nowrap fixes it, with actual DOM Range single-line assertion and final screenshot inspection. No original stage typography changed.
- Adding an auto-placed mobile item initially intersected the hamburger. Teaching is now explicitly row3, columns1–3, hidden when collapsed; existing mobile items stay in their original rows/columns. Real pointer clicks pass.
- New selection initially inherited generic click audio; `selection-red.log` caught it, now the new selectors share the existing no-grading-sound exclusion and CHECK gets only the existing feedback engine.
- The additional audio/light test initially omitted required `version:1` in its private preferences fixture. Fixed **the fixture**, not production preference validation; final exact dispatch/mute/light assertions passed. The canonical teaching test’s simple voice spy is not used as exact TTS proof; the additional tool replaces the utterance class as well and explicitly asserts dispatched text/lang. None of this establishes actual audible voice quality.
- Lesson content is intentionally a **small first module**, two lexical nouns plus a grammatical chunk per lesson. No claim that the full Duolingo method, full beginner Japanese, spaced review, AI adaptation or language mastery is implemented.

### Changed paths

- Modified: `package.json` (append new browser suite only), `src/main.js` (bounded route/render/handlers), `src/nav-icons.js` (one original book icon), `src/navigation.js` (allowlist only), `tests/mobile-header-browser.mjs` (authorized exact tab arrays only).
- New: `src/teaching.js`, `src/teaching-view.js`, `src/teaching.css`, `tests/teaching.test.js`, `tests/teaching-support.test.js`, `tests/teaching-browser.mjs`, this handover.
- Original `docs/`, all cloud/game/reward/rules modules, stage curriculum and existing50 IDs remain unchanged. HEAD remains `dda684f`; no staging/commit/push/release.

### Cleanup and release gate

Owned Vite5193 and static-preview5194 processes were stopped after tests. All browser scripts use `finally` to close their browser. `/root/nihongo-tools/teaching-evidence/cleanup.json` verifies **no5193/5194 listeners and no live Playwright browser processes**. No emulator was started. No Bitpunda/other-project processes or files were touched.

**Parent gate:** independently review actual files (including new/untracked code), pedagogy/Traditional Chinese, auth navigation isolation and new no-write run before any release. Build artifact is local `dist/` only. This task did not copy it into `docs/` or publish. Actual Google owner login/two-device behavior and real iPhone/real Japanese voice quality remain unclaimed.

## Independent-review revision — final LOCAL candidate, not release approval

Review addressed: `/root/.hermes/cache/delegation/subagent-summary-0-20261228_205757_335541.txt`, read in full. The later read-only pedagogical second opinion (`/root/.hermes/cache/delegation/live/deleg_c000854a/task-0.log`, plus parent steering) informed only contextual wording and finer feedback. It saw an in-flight snapshot, **not** the final artifact; a fresh independent review remains required.

### Teaching changes and rationale

- The course introduction now gives each lesson's original two nouns **Japanese + romaji + Traditional Chinese + manual Japanese playback**, before its start button. This is an ungraded encounter, not a hidden answer hint. No acknowledgement, “認識了”, teaching gate, auto-ack or score is added. The small-shop context is explicit; `ごはん` is qualified as **白飯 in this context**, not its only dictionary sense. Results return to the course introductions rather than bypassing the next lesson's first encounters.
- First new constructions have one short contextual worked example: L1Q3 tea request → learner requests water; L2Q5 bread+water → learner requests rice+tea; L3Q3 banana question → learner asks about apple. These are **supported application tasks**, not evidence of independent mastery. The next task and missed-only retry have no standing model; optional hints stay closed and only explain the relevant construction. Later recall is still word-bank assisted, not free speaking.
- Direct L2/L3 entry offers a **collapsed, optional prerequisite recap** of previously taught nouns/readings/meanings, playback and patterns. Opening/playing it never starts or grades a run.
- L2Q5, L2Q6 and L3Q6 now offer **both water and tea** as meaningful competitors. The prompts require discriminating the earlier drink noun in natural food+drink combinations, not merely finding the only drink. No tasks, lexical IDs, lesson counts, persistence or reward rules were added.
- Feedback distinguishes an unexpected noun (including what the selected noun means), a misplaced `と`, and reversed requested A/B order. The last explicitly says the reversed noun order **can still express the two requested things**, while this exercise asks for a particular order; it does not call valid reversed coordination ungrammatical. Other ordering errors receive a short sentence-position explanation.
- Results still report actual current-run / retry denominators and explicitly deny a mastery inference. Option shuffling is not new task content; immediate retry is not durable retention or spaced review.

The three official sources were re-fetched during this revision: their descriptions support progressive challenge, analogy/contrast, short support and cumulative review as design principles, not this module's efficacy.[1][2][3]

An additional independent source is Pashler et al., *Organizing Instruction and Study to Improve Student Learning* (IES, September 2007), recommendation 2, printed pp.9–11: alternate worked examples with problem solving and reduce example support as expertise develops.[4]

That recommendation's evidence is rated moderate and chiefly concerns mathematics/science/technology; using a model→changed Japanese task→later no-model retrieval sequence here is a **design analogy**, not direct validation of these Japanese lessons.[4] No brand assets, recordings or lesson corpus were copied. There is no new personalization, SRS, listening/speaking assessment or CEFR/JLPT claim.

### Test-first regressions and real verification

New `tests/teaching-pedagogy.test.js` was exercised RED before each production slice: `encounter-red.log`, `model-red.log`, `contrast-red.log`, `intro-path-red.log`, and `second-opinion-red.log`; focused GREEN evidence includes `model-green.log`, `contrast-green.log`, and `second-opinion-green.log`. These test actual curriculum/run/renderer behavior: first encounter, no gate, contrasting example, support fading, bounded hint, optional recap, older drink alternatives, noun/connector/requested-order diagnosis and no next-lesson introduction bypass.

Evidence root: **`/root/nihongo-tools/teaching-revision-evidence/`**. Final source/test/config freeze covers **144 files**, equal before/after the entire final canonical chain, equal before/after compiled checks, and equal across both runs. `canonical-freeze-{before,after}.json` and `compiled-freeze-{before,after}.json` are the exact maps. Handover prose and external evidence helpers are not part of that source freeze.

| Exact command/check | Final result | Evidence |
|---|---|---|
| `npm test` | **159 passed, 0 failed** | `unit-final.log` |
| `APP_URL=http://127.0.0.1:5193/ npm run test:e2e` | **exit0, full canonical chain**, including new teaching Auth test after teaching UI suite | `e2e-final.log` |
| `npm run build` | exit0; existing >700kB Firebase chunk warning only | `build-final.log` |
| `npm audit --omit=dev` | **0 vulnerabilities**, exit0 | `audit-final.log` |
| `APP_URL=http://127.0.0.1:5194/nihongo-study/ node tests/teaching-browser.mjs` | actual compiled application, all3 lessons ×320/390/1440; **78 checked answers** across wrong/correct/missed-only retry; introductory audio, model/next/retry fading, per-question overflow, back cancellation, refresh/no storage and original routes | `compiled-teaching.log`, `compiled/browser-results.json`, introduction/model/wrong/result PNGs |
| Same compiled `APP_URL`, `node tests/teaching-auth-browser.mjs` | ×320/390/1440, actual cloud.js Auth reset, first-null guest draft, selection/checked navigation cancel, guest→A→B→guest isolation; **0 SDK writes** | `compiled-auth.log` |
| Same compiled `APP_URL`, `node /root/nihongo-tools/teaching-revision-recaps.mjs` | direct L2/L3 optional recap expansion, exact Japanese dispatch, no assessment/ack ×3 widths | `compiled-recaps.log`, `compiled-recaps.json` |
| Same compiled `APP_URL`, `node /root/nihongo-tools/teaching-revision-feedback.mjs` | **30 additional actual checks**, requested A/B reversal vs connector-position feedback ×3 widths | `compiled-feedback.log` |
| Same compiled `APP_URL`, `node /root/nihongo-tools/teaching-revision-audio-light.mjs` | light theme, mute leaves TTS active, Chinese choices silent, exact word/chunk/sentence ja-JP dispatch ×3 widths | `compiled-audio-light.log`, `compiled/audio-light-results.json` |
| Production fixture scan / teaching storage-network-eval boundary scan | no matches | `production-scan.json`, `boundary-scan.json` |
| `git diff --check`; dirty baseline preservation / protected files audit | pass; original integration retained, no cloud/game/rules/stage/docs edits | `dirty-preservation-audit.json`, final Git status |

`tests/teaching-auth-browser.mjs` replaces only the **Firebase SDK import boundary**, not cloud.js or the teaching application. DEV matches Firebase Vite deps; compiled mode fetches the exact SDK entry chunks and identifies their named exports before replacing only those SDK modules; application/common chunks stay unchanged. This exercises the compiled application's real Auth callback/reset/navigation logic, **not real Firebase/Google authentication**. The fixture includes an existing valid game to avoid unrelated normal account initialization writes, and asserts no teaching-triggered SDK writes. No emulator or production cloud was used.

### Operational findings, scope and cleanup

- Root-only dirty-candidate backup created **before any repo edit**: `/root/nihongo-backups/teaching-revision-before-20261228-205830.tar.gz`, mode0600. Existing dirty `src/main.js`, `src/navigation.js`, `src/nav-icons.js`, `tests/mobile-header-browser.mjs` and the two earlier teaching unit suites remain byte-identical to that backup. No reset/stash/staging occurred.
- This revision modifies `src/teaching.js`, `src/teaching-view.js`, `src/teaching.css`, `tests/teaching-browser.mjs`, `package.json` (append Auth suite only), and this handover; adds `tests/teaching-pedagogy.test.js` and `tests/teaching-auth-browser.mjs`. External verification helpers/evidence are under `/root/nihongo-tools/`, not public build inputs.
- Early Auth fixture failures were fixture defects, not product fixes: missing required `appId`; navigation captured before actual first-null resolution; and an absent-game snapshot triggering the existing normal game initialization transaction. The final fixture supplies valid configuration/existing game and captures navigation only after Auth resolution. Production Auth/cloud/reward code was not changed to accommodate tests.
- One early canonical attempt was intentionally interrupted before a test-coverage adjustment; another completed before the second-opinion wording/diagnostic refinements. Neither is cited as final. After all refinements, the entire frozen canonical chain and compiled checks were rerun serially. No source edits occurred during those final runs; no assertions were loosened.
- `/root/nihongo-tools/teaching-revision-runner.py canonical` owns Vite5193; its `compiled` mode builds and stages dist at a temporary `/nihongo-study/` subpath on5194. All scripts close browsers in `finally`; the runner terminates only its owned process groups in `finally`, including failure/interrupt paths. Final cleanup is recorded in `cleanup-final.json`: no5193/5194 listener, no live Playwright Chromium process. No Bitpunda or unrelated processes were touched.
- Build remains **local dist only**; `docs/`, original50-stage curriculum/IDs, all cloud/game/rewards/rules and deployment state are untouched. HEAD is still `dda684f`; **no commit, push, docs copy or deployment**.
- Visual screenshots and DOM geometry were checked, including320px introductions and models. Japanese models may wrap naturally on narrow screens; the task retains the original site's global mobile rail/scroll layout. No claim of real audible Japanese quality, real iPhone/WebKit behavior, formal Google-owner/two-device acceptance, or learning efficacy is made.

**Next gate: fresh independent review of this exact frozen candidate, especially beginner comprehensibility and diagnostic wording. Not a deployment approval.**

## Sources

[1] https://blog.duolingo.com/duolingo-teaching-method
[2] https://blog.duolingo.com/review-exercises-help-measure-learner-recall
[3] https://duolingo-papers.s3.amazonaws.com/reports/duolingo-method-whitepaper.pdf
[4] https://files.eric.ed.gov/fulltext/ED498555.pdf
