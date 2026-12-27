# Quiz new-word labels + inline question speaker — LOCAL ONLY

## Baseline / scope

- Repository `/root/nihongo-study`, actual starting HEAD `d617909b0f3cbfe80a5ab17eafebf331b43302b7`, initially clean. Inspected the two supplied screenshots: `img_8d9a3fd34b8d.jpg` and additional speaker-position request `img_65d2ee06adf6.jpg`.
- Loaded development/TDD skills and read cloud/daily/game/five-lessons/tooltip contracts before edits.
- Pre-edit archive `/root/nihongo-backups/quiz-new-word-before-d617909.tar.gz`: parent 0700, archive 0600. SHA-256 `ecb5c78fcf919474e1387bda8b6e0a85ab5a923e16bbcefd33d6e0bfcc232298`. Includes source, rules, tests, ops, package/lock and game contract. No cloud/data writes are part of this task.
- **No commit, push, docs copy, deploy, rules publish or production data operation.** Existing local servers are not stopped or reconfigured.

## Exact implementation delta

| File | Exact change |
|---|---|
| `src/stage-lesson-progress.js` | `renderLessonText` gains fourth presentation-only `context='study'` argument. Quiz spans have exactly `data-new-word-tooltip="新字"` and `aria-label="新字"`; no native title. Study default preserves original meaning tooltip and Japanese/new-word aria label. Matching, explicit IDs, escaping, eligibility and progress functions unchanged. |
| `src/stages-view.js` | `stageQuizView` passes quiz context, except explicit `teachingRequired(quiz)` screen passes study context. Thus question, all Japanese choices, bank, filled tokens, fixed prefixes and checked feedback lexical spans are generic consistently; guide/primer and explicit teaching retain meanings. Existing `q.speech` button moves before the Japanese word in `.stage-question-prompt`, using one decorative inline SVG, empty visible text, `aria-label="聽題目日語"`, and original `data-question-speak`. Old lower button removed. Only existing stage playback is affected; no bank answer audio button added. |
| `src/stages.css` | One added rule line: flex prompt row, centered vertical alignment, 12px gap, wrapping word block, fixed 44×44px speaker target with 24px stroke SVG. Existing purple/dashed/two-star rules unchanged. |
| `tests/stage-lesson-progress.test.js` | Two new regressions: all 50 lessons / all ten rendered questions, bank filled slots and explicit teaching/guide retention; accessible single icon placement and no bank prompt button. |
| `tests/new-word-tooltip-browser.mjs` | Added real question hover/Tab/touch and DOM-attribute leak checks; option/bank/filled generic checks; explicit teaching meaning check; original adjective speaker geometry, real click and keyboard activation, exact current-question speech and ja-JP/no autoplay; long greeting at all widths/themes and missing-Japanese-voice behavior. Evidence directory configurable. Original interaction/selection/TTS/tooltip/style assertions retained. |
| `tests/new-word-sparkle-browser.mjs` | Only quiz tooltip expected text changed from meaning to `新字`; primer expectation remains meaning. |
| `tests/stages-browser.mjs` | Only question tooltip and aria-label expected text changed to `新字`; original title/style/progress/grading assertions retained. |
| `ops/QUIZ-NEW-WORD-HANDOVER.md` | This handover only. |

Complete exact source/test unified patch (not a description): `/root/nihongo-tools/quiz-new-word-evidence/candidate.diff`, SHA-256 `1f8001c4e06c792b1183c800bbb54aca92363433b1efa13ed8ee2613ff046922`.

No curriculum records, canonical Japanese/romaji, answer values, grading, speech handlers/payloads, progress, cloud modules, rules, settings, game logic or public/docs artifacts changed. The existing TTS handler still reads `q.speech` once with ja-JP, no autoplay. Kana reading pre-answer audio remains absent and is covered by unchanged canonical tests.

## RED → GREEN

- `red-unit.log`: old renderer failed required exact `data-new-word-tooltip="新字"`; old lower text button failed accessible inline SVG/left placement. Both are expected feature failures before production edits.
- `red-browser.log`: actual original adjective question returned `新字：大的` instead of `新字`, before production edits.
- Focused GREEN `green-focused.log`: 1440/390/320 all pass, including guide/primer meanings and bank/filled generic text.
- First canonical attempt stopped on an obsolete, directly affected `stages-browser.mjs` question expectation (`新字：水` vs `新字`); preserved in `canonical-attempt1-old-assertion.log`. Updated only that question's two expected attributes, then restarted the entire canonical suite with source/tests frozen.
- One added missing-voice test initially lacked event-listener methods on its speech fixture; fixture corrected to match existing speech tests. No product behavior changed to accommodate it.

## Reproduction commands / evidence

Run from `/root/nihongo-study`:

```sh
node --test tests/stage-lesson-progress.test.js
APP_URL=http://127.0.0.1:5175 node tests/new-word-tooltip-browser.mjs
python3 /root/nihongo-tools/quiz-new-word-verify.py freeze
npm test
APP_URL=http://127.0.0.1:5175 npm run test:e2e
npm run build
npm audit --omit=dev
python3 /root/nihongo-tools/quiz-new-word-verify.py check
git diff --check
```

`test:e2e` is the unchanged full canonical serial `&&` chain from package.json. Final frozen manifest covers all 112 source/test/package files. Logs and screenshots are under `/root/nihongo-tools/quiz-new-word-evidence/`, outside the repository/public output.

- `ookii-{width}.png`, `ookii-light-{width}.png`: real guide tooltip retains `新字：大的`.
- `quiz-ookii-{width}.png`: actual adjective question `おおきい`, only `新字`, speaker left of the word.
- `quiz-bank-{width}.png`: actual bank/filled token, only `新字`.
- `quiz-long-{dark,light}-{width}.png`: long real greeting with icon/reading wrapping.
- Existing sparkle test also verifies both themes at all widths, purple/dashed decoration and original star geometry on questions/options/bank/filled slots; only its directly affected quiz tooltip expectation changed.

## Final verification

- `npm test`: **123/123 pass**, zero failures (`unit-final.log`).
- `APP_URL=http://127.0.0.1:5175 npm run test:e2e`: **exit 0**, complete unchanged canonical serial suite (`canonical-final.log`), including 50 lessons / 500 real checked answers, mobile/desktop selection, speech/no-preanswer-kana, guest/account boundary, progress, daily/makeup and all retained tools. Final orchestrated process exited 0.
- `npm run build`: **exit 0** (`build-final.log`); pre-existing Firebase chunk >700kB advisory only.
- `npm audit --omit=dev`: **0 vulnerabilities** (`audit-final.log`).
- Compiled local preview `http://127.0.0.1:5184`: focused regression **exit 0** at 1440/390/320 (`compiled-final.log`), including real hover/focus/touch, speech count/lang, long greeting and missing voice. Supplementary viewport screenshots passed all six width/lesson pairs (`panels-final.log`). Reproduce with `APP_URL=http://127.0.0.1:5184 UI_EVIDENCE=/root/nihongo-tools/quiz-new-word-evidence/compiled node tests/new-word-tooltip-browser.mjs` and `APP_URL=http://127.0.0.1:5184 node /root/nihongo-tools/quiz-new-word-panels.mjs` after starting `npm run preview -- --host 127.0.0.1 --port 5184 --strictPort`.
- Additional compiled panel evidence in `panels/`: `question-{5,10}-{dark,light}-{320,390,1440}.png`, `guide-{width}.png`, `bank-filled-{width}.png`. Main quiz panel, reading, choices and check are fully visible in revised mobile viewport captures. Visual inspection confirmed original adjective tooltip exactly `新字`, left icon and no clipped quiz controls at 320/390/1440; long 320px greeting wraps but remains contained. Full-page capture initially introduced the known skip-link/portal capture artifact; final supplementary captures use actual scrolled viewports, not altered product CSS. An initial supplementary hover retry after Escape required moving the pointer out then back in (`compiled-attempt1-panel-hover.log`); compiled focused regression itself passed on that attempt and the final supplementary run is green.
- Frozen SHA-256 manifest `frozen-manifest.json`: **112 files, 0 changed** throughout final full canonical/build/audit and compiled verification. `protected-final.log` verifies exact changed-path allowlist, empty staged diff, unchanged HEAD, clean `git diff --check` and production fixture scan.
- All non-allowlisted tracked paths are byte-identical to HEAD, including `docs/`, `public/`, rules, cloud modules, curriculum/data, grading, original TTS handler, progress and game code. `dist/` is locally rebuilt/ignored, not copied to docs. Root-only backup remains 0600 within 0700 parent.
- Preview was created only for this verification and stopped afterward; existing 5175/5177/5178/5188 servers were not modified. No release action performed.

## Boundaries

Isolated browser localStorage completion fixtures unlock lesson 5 (adjective) and lesson 10 (long greeting) only for test contexts; not real learning/account progress. Speech spies establish exact payload/lang/count, not audible voice quality. SDK-boundary canonical fixtures are not real Google login/sync. Chromium touch emulation is not physical iPhone WebKit verification. Long Japanese words may wrap at 320px; icon remains to the left and the reading follows below without horizontal overflow. Existing temporary tooltip overlay behavior is unchanged.
