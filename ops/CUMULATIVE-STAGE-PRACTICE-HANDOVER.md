# Cumulative stage practice — implemented LOCAL candidate, not published

## Outcome / boundaries

The previous proposal-only handover is superseded by the **actual dirty-tree implementation** described here. Cumulative composition, bounded run variants, strict completion reconstruction, first-visible-question marking, and actual text-node centering are implemented together. Parent independent review/publication remains required.

**No commit, push, dist→docs copy, cloud/rules deployment or production data write.** Existing stage progress, legacy mapping, rewards, cloud documents and rules are unchanged. Browser guest/SDK-boundary fixtures are not a claim of official Google login or real-account cross-device acceptance.

## Preserved contract

- 10 units × 5 lessons; exact original `s1-word-001`…`s1-word-100` IDs, order and lexical fields; two current words per lesson. Original 50 lesson identities are compared directly with `git show HEAD:src/stage-lessons.js`, not just a copied list.
- Each run is 4 lexical recognition choices + 6 bank questions, 10 actual checked answers; existing teaching acknowledgements and completion-after-final-continue remain.
- Old/current lexical combinations only; common scaffold including と and です is explicitly allowed and does not become extra lexical progress. Existing useful teaching screens remain; no extra mandatory と-only gate was added.
- No claims of 500 independently authored sentences. There are four bounded, in-memory variant keys per lesson, with curated templates and independent ordering contexts. Adjacent random runs may repeat a key; this is variation, not a no-repeat guarantee.

## Actual implementation

| Paths | Behavior |
|---|---|
| `src/stage-cumulative.js` (new) | Four closed variant keys; curated food requests, compatible adjective+noun choices, separate greeting contexts, food likes, nationality/location contexts, noun-negation/question review, ownership lists, friend descriptions, time and travel contexts. No unconstrained Cartesian adjective/noun generator. Japanese, canonical romaji, Traditional Chinese and lexical IDs travel together. |
| `src/stage-lessons.js` | Current entries/recognition preserved; と scaffold appended without renumbering previous scaffold IDs. Deterministic content key and local shuffle stream reconstruct the complete run. Actual lexical token `wordId` retained separately from occurrence `id`. Fixed topic prefix restricted to the first independent expression. `validateLessonContent` enumerates all 50×4 runs and checks actual surfaces, future words, exact lexical IDs, token speech/readings, bank reconstruction, teaching, solutions and expression boundaries. |
| `src/stage-lesson-progress.js` | Completion reconstructs the same bounded-key canonical quiz, requires exact authored question equality, then keeps answer/selection/correctness and teaching checks. Arbitrary fields/answers/prefixes/bank shapes/options/solutions/keys remain rejected; no arbitrary caller-provided catalog accepted. First occurrences are purely derived from visible question prompt/options/prefix/bank surfaces, using the renderer’s longest lexical match. Hidden solutions, metadata and explicit teaching do not consume encounters. |
| `src/stages-view.js` | Per-word first-question allowlist applied consistently to prompt/options/bank/filled/feedback. Generic `新字` tooltip and aria only on quiz surfaces; later questions and completed-lesson replay have no lexical new-word styling. Study/primer retain meanings. Legend/guide reflect current behavior. A non-answer `data-stage-variant` key supports a valid runtime test oracle. |
| `src/main.js` | Chooses the bounded in-memory run key when starting a lesson; no persisted seed/ledger/schema. |
| `src/stages.css` | Actual Japanese text-node center balanced against the left 44px speaker and sparkle gutter; see centering handover. |
| `tests/cumulative-lessons{.test.js,-browser.mjs}` (new) | All 200 variants finish correct and wrong through real pure graders; strict tamper cases, exact lexical identity, future/ID mutations, readings/boundaries, hidden-answer/teaching/first-visible marking regressions. 12 responsive UI runs / 120 actual checks and no pre-completion storage writes. |
| Existing tests/helper/package | Runtime oracle reads the actual variant instead of independently drawing a random answer. Affected tooltip/sparkle tests now expect first-question-only marks while retaining interaction, TTS, tooltip, no-leak, color and geometry checks. Canonical E2E includes cumulative and all-correct 50-lesson UI paths. |

Other modified test paths: `tests/lesson-browser-helper.mjs`, `tests/new-word-sparkle-browser.mjs`, `tests/new-word-tooltip-browser.mjs`, `tests/romaji-display-browser.mjs`, `tests/stage-bank.test.js`, `tests/stage-lesson-progress.test.js`, `tests/stages-all-units-browser.mjs`, `tests/stages-browser.mjs`, `tests/stages-lessons.test.js`; plus `package.json`. No dependency or lockfile change.

## Resume fixes / RED → GREEN

Resumed without resetting or overwriting the interrupted dirty implementation from `deleg_c7107760`. Root-only current-tree archive taken first:

`/root/nihongo-backups/cumulative-resume-20261228-072742.tgz` (0600, parent directory 0700; excludes node_modules/.git). SHA-256: `abd37df8a083c07ea1a657e057929ac6e27b90da2109cf88e85981e35b9dc271`.

Evidence root: `/root/nihongo-tools/cumulative-resume-evidence/`.

1. **Every solution reading:** mutation of the second bank question’s solution romaji was previously missed because only teaching examples were checked. `reading-red.log` shows the actual missed assertion; `reading-green.log` passes after checking every solution against lexical-first canonical token readings.
2. **Independent-expression boundary:** pedagogy audit `deleg_ced42fc4` found noun phrases joined directly to the next expression. `boundary-red.log` reproduces lesson 38 key 0 question 7 as `ともだちの せともだちは おもしろいです。`. The pair constructor now appends an explicit 。 to each expression if absent, without adding a conjunction. All 520 paired questions have two expression boundaries; fixed prefixes cannot span into the second context. Validator mutation catches missing boundaries. `boundary-green.log` passes.
3. Exact repaired examples (`content-audit.log`):
   - Lesson 38 / key 0 / Q7: `ともだちの せ。ともだちは おもしろいです。` — fixedPrefix empty.
   - Lesson 39 / key 0 / Q9: `ともだちの かみ。ともだちの せ。` — fixedPrefix empty.
   - Lesson 40 / key 2 / Q8: `ともだちの かみ。ともだちは うたが じょうずです。` — fixedPrefix empty.

The isolated audit records **200 runs / 2,000 questions / 1,200 bank / 520 paired**, exact 100 lexical entries versus actual HEAD, and zero content-validator errors. Full inspectable corpus is `closed-corpus.json` and `closed-corpus.txt`. Chinese semantic compatibility is curated/reviewed content, not a claim that an automatic token validator can prove natural-language semantics. The separate pedagogy audit reported no other actionable content defect across this closed corpus.

## Final verification

Runtime source/tests are frozen with `/root/nihongo-tools/cumulative-resume-verify.py`; it includes untracked new runtime/tests, tracks 170 files, and excludes only these two editable handover documents. It checks immutable HEAD/index, exact changed-path allowlist, untouched protected tracked files, `git diff --check` and compiled fixture strings.

- `unit-final.log`: **129/129 pass**, zero failures.
- `canonical-final.log`: complete `npm run test:e2e` serial `&&` chain **exit 0**, including 50 lessons / 500 all-wrong checks, 50 lessons / 500 all-correct checks, cumulative 12 responsive runs / 120 checks, plus retained navigation/account-boundary/daily/kana/vocabulary/avatar/audio suites. Source/tests unchanged throughout.
- `build-final.log`: **exit 0**, Vite 6.4.6. Existing Firebase >700kB chunk advisory only.
- `audit-final.log`: `npm audit --omit=dev`, **0 vulnerabilities**.
- `compiled-center.log`: **exit 0**, compiled `dist` preview at `http://127.0.0.1:5184`; 9 actual text-node Range cases at 320/390/1440, **maximum center error 0px**, minimum speaker **44×44px**, no overflow; hover/Tab/touch, generic-only quiz tooltips, study meaning, no later choice/bank marks, speech payloads and missing-voice path retained. Summary: `compiled-geometry-summary.json`.
- `compiled-cumulative.log`: **exit 0**, 12 compiled runs / 120 actual checks at 320/390/1440, real current+prior food/adjective/ownership/travel combinations; first-question/all-surface marks, stable rerender/transfer/feedback, no pre-completion storage writes and no pre-check complete ordered bank reading.
- `compiled-boundaries.log`: **exit 0**, all three reported boundary repros × three widths = **9 compiled UI cases**, two numbered independent contexts, no spanning prefix, correct real bank answers, explicit punctuation in feedback, no later lexical new marks or horizontal overflow. Screenshots recaptured after `scrollTo(0,0)` to avoid a known stitched/cropped screenshot skip-link artifact; no product code change was involved.
- `compiled-correct50.log`: **exit 0**, an **additional** compiled all-correct 50-lesson / 500-real-check UI traversal, all lessons 10/10 with sequential guest confirmation. This is in addition to the canonical all-correct traversal, not a relabelled copy.
- `protected-final.log`: **170 frozen files unchanged** before/after canonical, build and compiled verification; HEAD unchanged, index empty, exact changed-path allowlist, `git diff --check`, protected cloud/rules/game/public/docs/lockfile unchanged and no fixture/harness strings in production build.

Executed from `/root/nihongo-study`:

```sh
python3 /root/nihongo-tools/cumulative-resume-verify.py freeze
npm test
APP_URL=http://127.0.0.1:5175 UI_EVIDENCE=/root/nihongo-tools/cumulative-resume-evidence/canonical npm run test:e2e
npm run build
npm audit --omit=dev
# Independent compiled preview, health-checked HTTP 200:
APP_URL=http://127.0.0.1:5184 UI_EVIDENCE=/root/nihongo-tools/cumulative-resume-evidence/compiled-center node tests/new-word-tooltip-browser.mjs
APP_URL=http://127.0.0.1:5184 UI_EVIDENCE=/root/nihongo-tools/cumulative-resume-evidence/compiled-cumulative node tests/cumulative-lessons-browser.mjs
APP_URL=http://127.0.0.1:5184 node /root/nihongo-tools/cumulative-resume-boundaries.mjs
APP_URL=http://127.0.0.1:5184 node tests/five-lessons-correct-browser.mjs
python3 /root/nihongo-tools/cumulative-resume-verify.py check
```

Built entry assets: `dist/assets/index-CuSk6TbC.js`, `dist/assets/index-CXWVKdtU.css`; all **14 dist file hashes** are in `dist-manifest.json`. `candidate.diff` records the tracked patch; new runtime/test files are also covered by `frozen-manifest.json`. The temporary 5184 preview is stopped after verification; pre-existing servers are untouched.

Commands and evidence tooling are local-only under `/root/nihongo-tools/`. No source/test edits occurred during frozen final suites. Only these handovers were updated after execution. Visual review of compiled 320px word and paired-expression captures found no unintended overlap/overflow: Japanese word is independently centered, tooltip only 新字; paired feedback retains explicit 。 and later tokens are plain. The first target `朋友的身高` is deliberately a noun phrase (the prompt says two expressions, not two full sentences), and `--` romanization is the user's intentional word-boundary format, not an accidental join artifact.

## Remaining acceptance boundaries

Parent independent review and explicit publication are still pending. This is a local Chromium/isolated-guest and SDK-boundary candidate, not a physical iPhone/WebKit or official Google/account synchronization acceptance. TTS spies prove dispatch/payload/language, not audible quality. Production data and public `/docs` remain untouched.
