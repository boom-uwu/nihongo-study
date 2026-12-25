# Sequential hiragana beginner course

**Update: kana-chart revision supersedes mnemonic word cards.** The current course retains row sequencing, quiz/progress logic and daily/makeup behavior, but shows compact kana listening buttons with no fixed example words or wordRomaji. Current UI and verification: [KANA-CHART-HANDOVER.md](./KANA-CHART-HANDOVER.md). Implementation details and test results below are a historical handover for the original course, not the latest chart release.

## Scope and boundaries

Implemented in `/root/nihongo-study`, starting from `61bf4d2`. Existing backup supplied by parent: `/root/nihongo-backups/before-sequential-hiragana-20261225T163630Z.tar.gz`.

- Main 學習 page is now a 10-row, 46-character hiragana clear-sound course: あいうえお → かきくけこ → … → わをん.
- Each character has a Japanese example word and Traditional Chinese meaning, plus an honest memory-aid note. を uses the particle example `みずを のむ` and explains ordinary pronunciation o / spelling wo; ん uses word-final `ほん` and explains that it normally does not begin a word. No invented etymology.
- First onboarding prominently starts the beginner row; mixed 10-question placement remains explicitly optional. Manual full kana library, chosen-range practice, exam, travel, review, export, and optional phrase-question voice remain available.
- Default course, daily, and makeup generate exactly 10 real question slots from the selected row. Five-/three-item rows repeat their own characters; distractors are distinct readings only from that row. Three-character rows show three choices. No synthesized answer counts or padding.
- Completion derives exclusively from existing per-kana attempts/correct/lastCorrect: every character in a row must have actually been practiced and its latest answer must be correct. Placement does not advance the course.
- Before selection, row derivation is nonmutating so a delayed account snapshot can reveal the actual next row. Starting a session or explicitly selecting a row pins it. Completing answers does not silently advance the active session; next-row buttons are explicit and earlier rows remain revisitable. Account reset clears selection. Final row never auto-starts katakana.
- Course cards honor reading visibility and kana/romaji preferences. Lesson-card/word voice is available; kana recognition quizzes expose voice only after answering. Optional placement phrase voice is retained.
- Daily rewards, completion transaction, makeup fees, Taiwan date/midnight behavior, and cloud/rules are unchanged. Course retry says 再練這一行・10 題 because it repeats a whole row.

Implementation-stage boundary: the implementation subagent did not change Firebase schemas, rules, cloud implementation, production records, or other projects, and did not deploy/commit/push. The parent release step publishes the verified local build to `docs/` and verifies GitHub Pages separately.

## Changed files

- `src/course.js` — ordered mnemonic lesson data, derived completion, row-only ten-slot quiz generator.
- `src/main.js` — primary course UI, explicit progression/revisit/session pin, onboarding, row-based daily/makeup, accurate retry label, account reset, lesson voice.
- `src/style.css` — responsive dark/light-compatible course panels/cards using existing theme tokens.
- `tests/course.test.js` — lesson coverage and notes, placement-independent completion, all-row ten-answer quizzes and distractors, three-item rows.
- `tests/course-browser.mjs` — dedicated browser journey and delayed-account/reset fixture.
- `tests/browser.mjs` — library assertions now explicitly enter optional library; original diagnostic/voice checks retained; daily/makeup questions and options asserted row0-only with no pre-answer voice.
- `package.json` — standard `test:e2e` runs both browser journeys.
- `ops/SEQUENTIAL-HIRAGANA.md` — this handover.

## TDD and verification evidence

Observed failing tests before corresponding implementation, then passing:

1. Course data: empty/missing course failed expected 10 rows; implementation passed complete 46-character mnemonic checks.
2. Derived progress: missing currentRow failed; implementation passed placement-independent row progression and latest-answer correction checks.
3. Row quizzes: missing createRowQuiz failed; implementation passed ten real answers for every row, row-local choices, and three-choice short rows.
4. Browser vertical slice: missing beginner-start timed out; UI implementation passed row0 mnemonic cards, ten row0-only questions, no pre-answer speaker, explicit next, revisit, mobile overflow.
5. Reading preferences: five visible annotations versus expected zero failed; card preference fix passed visibility/kana-annotation checks.
6. Delayed snapshot: first card あ versus expected か failed; nonmutating initial derivation plus session pin passed asynchronous progress/reset checks.
7. Whole-row retry: old 只練這次錯題 label failed; accurate whole-row label passed and retry stayed in the row.
8. Optional diagnostic/daily scope copy: mandatory-looking placement banner failed explicit-optional assertion; updated banner and current-row daily description passed.

Final executed commands:

- `npm test` — **33 tests passed, 0 failed**.
- `npm run build` — **passed**. Existing Firebase bundle warning remains: one chunk is 707.11 kB, above the configured 700 kB warning threshold; not a build failure.
- `npm audit --omit=dev` — **0 vulnerabilities**.
- `APP_URL=http://127.0.0.1:5175/ npm run test:e2e` — **both browser journeys passed**; no page errors. Existing diagnostic, library, settings, daily reward, makeup, cancellation after 9 answers, failed/duplicate transaction, encouragement, and midnight regressions retained. Dedicated journey also exercises final three-character row through 10 actual answers and final 46-kana message without katakana transition.
- `git diff --check` — **passed**.
- Local production artifact scan for `demo-nihongo-rules`, `demo-api-key`, `questHarness`, `courseHarness`, `emulator-only` — **no matches**.
- Loopback readiness: HTTP 200. `ss` confirmed listening only on `127.0.0.1:5175`.

Browser-generated evidence is ignored/local in `evidence/`: `course-row0-mobile.png`, `course-browser-results.json`, plus existing `browser-results.json`, `quest-ui-results.json`, screenshots. Mobile checked at 390×844 with document width <= viewport. Screenshot inspection found readable kana/example words, consistent dark style, no obvious clipping; supporting small text remains consistent with the existing application style.

## Process and remaining boundary

Vite dev server deliberately left available for parent verification:

- URL: `http://127.0.0.1:5175/`
- Tool background handle: `proc_11cf374b1324`
- Launcher PID: `688303`; listening Vite Node PID observed: `688337`.
- Command: `npm run dev -- --host 127.0.0.1 --port 5175 --strictPort`.

No blocking issues. Parent owns independent review and deployment. Browser cloud fixtures are isolated local contracts, not real Google login or production cross-device synchronization acceptance.
