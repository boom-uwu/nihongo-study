# 教學題面：日文／romaji 置中、飯糰稍向左 — LOCAL candidate

Baseline **f7bc80a**, initially clean. Screenshot inspected: `/root/.hermes/cache/images/img_e7d94dc48b44.jpg`. Request: 「是可以 阿這個調整一下到中間 飯糰往左移一點」. This is an isolated teaching presentation fix, **not a release approval**. No commit, push, `docs/` copy, deployment, cloud/rules/data change or Bitpunda action.

## Change and boundaries

- `src/teaching.css`: override inherited `.quiz-symbol` **min-height:220px** only inside `.teaching-prompt`; compact existing Japanese → authored romaji order is preserved. Three grid rows center the `.teaching-word` block vertically while the existing manual audio button occupies the lower row. Japanese text is centered independently of the mascot, not by centering their combined width.
- `src/teaching-view.js`: only the word-prompt markup changes: add `.teaching-word` and `.teaching-mascot` wrappers, move the unchanged audio button to a sibling. Same Japanese/romaji, `data-pronounce`, aria label, original CSS riceball markup and handlers.
- Original mascot is reused, with responsive scale `.6` desktop / `.4` mobile and a clamped offset left of the word axis. It is **not** pushed to the far desktop card edge. For パン its rendered left edge moves left **18.40 / 32.40 / 37.75px** at320/390/1440 versus baseline. Scaling is needed to preserve actual word centering and clearance on narrow screens.
- `tests/teaching-layout-browser.mjs`: actual DOM Range/BBox regression, all3 lessons and retry at320/390/1440 × dark/light; appended to existing canonical `test:e2e` in `package.json` without removing or weakening any original checks.
- This handover is the only new ops document. No curriculum, answers, grading, quiz state, pronunciation implementation, audio, cloud/game/reward, navigation, old stage typography or public `docs/` files changed.

## Backup and RED → GREEN

Before any repository edit: root-only `/root/nihongo-backups/teaching-layout-f7bc80a/` (0700), `baseline.tar` (0600), exact `git archive HEAD`.

Evidence root: **`/root/nihongo-tools/teaching-layout-evidence/`**.

- Initial real-UI RED: `red.log`, `red/geometry.json`, before the implementation.
- Final exact test also run against the archived clean baseline using an isolated Vite: `red-final.log`, `red-final/layout/geometry.json`. **234 samples /630 geometry failures**, expected exit1, full UI execution (not load errors). At320px JP was80px right of prompt center and the JP→romaji gap165px; desktop パン was86px right of center.
- Focused GREEN: `green.log`, `green/geometry.json`. During implementation, intrinsic148px riceball size in a tiny grid slot was found to offset the scaled child; final absolute50%/50% + translate/scale removes that error. Desktop mascot placement was bounded relative to text, rather than anchored to the far card edge.
- Final compiled: `compiled/layout/geometry.json`, `geometry-summary.json`: **234 samples, 0 failures, 0 overflow**,126 word samples. Maximum Japanese horizontal-center error **0px**; romaji **0.0078125px**; text-union vertical-center error **1.03125px**; actual JP→romaji gap **5–7px**. Also asserts whole words remain one line, mascot clearance/containment, and audio below text within the prompt.

## Final verification — serial and frozen

Runner: `/root/nihongo-tools/teaching-layout-runner.py`. Exact commands:

| Command | Result / evidence |
|---|---|
| `python3 /root/nihongo-tools/teaching-layout-runner.py red-final` | expected geometry RED, isolated clean baseline, cleanup complete |
| `python3 /root/nihongo-tools/teaching-layout-runner.py canonical` | all gates below passed, exit0 |
| `npm test` | **159 passed, 0 failed** — `unit-final.log` |
| `npm run build` | exit0 — `build-final.log`; existing >700kB Firebase chunk-size warning only, no CSS warnings |
| `npm audit --omit=dev` | **0 vulnerabilities** — `audit-final.log` |
| `APP_URL=http://127.0.0.1:5193/ npm run test:e2e` | complete canonical chain exit0, including new layout test — `e2e-final.log` |
| `python3 /root/nihongo-tools/teaching-layout-runner.py compiled` | exit0; actual dist served at temporary `/nihongo-study/` on5194 |
| compiled `node tests/teaching-layout-browser.mjs` | **234 geometry samples /126 checked answers**, word/bank/long phrase/retry × widths/themes; exact word/chunk/sentence ja-JP dispatch, Chinese choices silent, select→check→continue — `compiled-layout.log` |
| compiled `node tests/teaching-browser.mjs` | **78 checks**, all3 lessons/correct/wrong/retry/back/cancel/reload/no progress writes/original routes — `compiled-teaching.log` |
| compiled `node tests/teaching-auth-browser.mjs` | Auth reset/first-null/cancel/actualUID navigation isolation/**0 SDK writes** × widths — `compiled-auth.log` |

All four `canonical-freeze-{before,after}.json` / `compiled-freeze-{before,after}.json` maps are identical: **145 source/test/config files, zero differences**, including equality across canonical and compiled phases. Handover prose and external evidence helpers are not source freeze inputs. No source edits after these runs.

## Artifact and screenshots for parent review

Local artifact: `/root/nihongo-tools/teaching-layout-evidence/nihongo-study-teaching-layout-dist.tar.gz`

SHA-256: `f35c2892ed61b75a4001997c5fcc6bf758275662acafbf54ab16b978e8b40913`

`dist-manifest.json`:14 files including `.nojekyll`; archive round-trip hashes verified in `artifact-verification.json`. Main JS `assets/index-BwPpZvNW.js`, CSS `assets/index-DcA3gZtl.css`. `production-scan.json`: no fixture/emulator/spy strings. Local `dist/` only; nothing copied to `docs/`.

Final screenshots (also visually inspected):

- `compiled/layout/dark-320-lesson1-word.png` — requested パン/pan compact center and left riceball.
- `compiled/layout/light-1440-lesson1-word.png` — desktop independent text axis and bounded-left mascot, not far-edge.
- `compiled/layout/light-390-lesson1-bank.png` — longer food+drink bank answer/reading/feedback, natural wrapping, no visible overlap/clipping.
- Remaining deep/light word/bank screenshots are alongside these; original teaching screenshots under `compiled/teaching/`.

## Cleanup / release gate

Runner uses `finally` and process groups for its owned servers/test processes, including failure paths. Initial interactive Vite was also stopped. **`cleanup-final.json`: no5193/5194 listeners and no live Chromium/Vite processes**. No emulator started; no unrelated process stopped.

Parent must independently review this exact source/artifact before release. Guest config404 and speech spies are isolated test fixtures; Auth checks replace only the Firebase SDK boundary, not actual Google login. Japanese dispatch is verified, not audible voice quality. No claim of real Google/two-device or iPhone/WebKit acceptance.
