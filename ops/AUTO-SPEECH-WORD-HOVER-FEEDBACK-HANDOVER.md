# Automatic Japanese prompt / whole-word speech / CHECK feedback — LOCAL ONLY

## Latest combined candidate: BFCache lifecycle fix (2026-12-28, LOCAL ONLY)

This section supersedes the historical audio-only verification/reward-follow-up status below. The existing dirty audio+perfect-reward candidate was independently reviewed; its one blocker was unconditional pagehide disposal permanently removing word-speech delegation on a persisted-document restore. The parent's interrupted full run `proc_3768556c3a6a` is **not** a passing run. All gates listed here were freshly executed after this narrow fix; no commit, push, docs copy, production/rules deployment or production-data write was performed.

- Before editing, backed up the entire tracked/untracked candidate to root-only `/root/nihongo-backups/bfcache-fix-20261228/before.tar.gz`, with `before.json` SHA256s and `status-before.txt`. Other dirty changes were preserved.
- Only runtime changes in this fix: `src/main.js`, `src/prompt-words.js`, `src/question-audio.js`. Persisted pagehide now **suspends**, clears debounce/active state, invalidates queued speech and cancels synthesis; persisted pageshow resumes the **same six delegated listeners**, never reinstalls duplicates. Nonpersisted pagehide still disposes/removes them. Explicit touch/keyboard requests now also carry the epoch fence, so a voice-readiness callback cannot revive after suspension/leave.
- Automatic speech keeps its entered run/index while suspended. Restoring the same question does not replay it; subsequent question entry still dispatches exactly once. No reward/cloud/rules/curriculum change was made by this lifecycle fix.
- Tests extended: `tests/prompt-words.test.js` executes the actual installer with a lightweight event root and proves three suspension cycles, exactly six listeners, cancellation, stale explicit validity and final disposal; `tests/question-audio.test.js` covers stable run/index and invalidated automatic requests. `tests/question-audio-browser.mjs` dispatches real `PageTransitionEvent` objects with persisted=true in Chromium, three cycles: no replay, hover/focus/Enter/Space/touch/manual speaker remain functional, subsequent question once, delayed auto/touch requests never resume, and nonpersisted cleanup. The same tests run against the compiled bundle.

### Fresh RED → GREEN and frozen combined acceptance

All logs below are under `/root/nihongo-backups/bfcache-fix-20261228/`:

- `red-unit.log`: the two new lifecycle units fail because suspension is absent. `red-browser.log`: real browser restoration-equivalent test fails at restored hover (expected speech count2, actual1). Both were observed **before** changing runtime code.
- `green-unit.log`, `green-browser.log`: focused lifecycle and prior audio regressions pass after implementation.
- `final-unit.log`: **146/146** units pass. `final-build.log`: build pass, only existing large Firebase chunk warning; no CSS warning. `final-audit.log`: **0 vulnerabilities**.
- `final-canonical.log`: **entire serial `APP_URL=http://127.0.0.1:5175/ npm run test:e2e` exit0**. Includes new persisted lifecycle checks, result/reward guards, audio, both 50-lesson/500-CHECK paths, cumulative/selection/mobile/navigation/mixed/kana/account-boundary regressions. Source/tests were frozen, not modified mid-run.
- `compiled-audio.log`, `compiled-result.log`, `compiled-tooltip.log`, `compiled-cumulative.log`: all exit0, serial, newly built bundle staged only under root-only `compiled/nihongo-study/` and temporary localhost5193. Audio includes persisted lifecycle coverage, not DEV source imports. Compiled screenshots are in adjacent `evidence-compiled-*` directories.
- `game-regression.log`, `stage-regression.log`, `perfect-emulator.log`: original game/daily/stage and first-perfect **real SDK/Firestore emulator** suites all exit0. Expected negative rules cases log PERMISSION_DENIED.
- `stage-account.log`, `perfect-account.log`: original stages and perfect **real Auth+Firestore emulator two-browser** suites both exit0, including nonperfect completion, perfect replay/race/idempotency, offline/retry, listener-only balance and legacy preservation. Not official Google/production account acceptance.
- `gate-results.json`, `verification.json`: **191 frozen tracked/untracked files, zero changes during all final gates**, all **14** built/staged output hashes identical, fixture/truncation marker scan empty. `diff-check.log` passes. Candidate rules remain exact SHA256 **db0ff150fb8c645c6bc8a5e50222b4f8cb6ef7339430cb247327e4303b40b40e**.
- `actual-bfcache.mjs` / `actual-bfcache.log` / `actual-bfcache.json`: additionally attempted actual compiled-page navigation away → browser Back with Playwright's explicit BFCache-disable argument omitted. This environment **did not restore the document** (`actualBFCacheRestored:false`, pageshow persisted=false); therefore **no actual BFCache navigation acceptance is claimed**. Synthetic persisted event coverage above is deterministic real-browser lifecycle coverage, not proof of actual cache eligibility. Real BFCache/device/voice listening acceptance remains a separate boundary.

After all gates, only these two handover documents were updated. The final scope/artifact audit is `handoff-verification.json`; `fix-only.diff` is the isolated delta from the starting dirty candidate for a **new independent review**. Parent release review/approval and production deployment remain outstanding; no heavy local suite is left pending by this fix. Temporary worker-owned5193/5194 servers were stopped; pre-existing dev/emulator services were left running.

## Scope and latest user steering

Baseline was clean `0d18faefa1f0da7a1d39d204ec33b92a450dcbc9` in `/root/nihongo-study`. Backup: `/root/nihongo-backups/auto-speech-word-hover-feedback/before.tgz` (root-only). No commit, index staging, push, docs copy, deployment, Firestore/rules publication or production writes.

This is the **three-feature audio/UI slice**, not a publish authorization. Latest reference layout is implemented: existing original riceball **left**, original CSS speech bubble **right**, authored word-separated romaji **above Japanese inside the bubble**, speaker left of Japanese, answer choices below. Actual Japanese glyphs center within the bubble, not within the mascot+bubble scene. Long greetings wrap at 320px instead of overflowing; the 44×44 speaker remains usable. No copied brand art, recording, or music.

### New fourth request — parent follow-up REQUIRED before publication

Mid-task the user added completion celebration, true score (`8/10`, etc.), **「完美！」 only for 10/10**, plus an account-only **20-gem first-perfect reward once per each of 50 stage lessons**. The user explicitly allowed finishing this audio/UI slice and handing reward implementation to the parent first. That option was taken. **No new perfect-reward schema, rules, receipt, game counter, reward transaction or completion animation was implemented here. Do not claim all four requests are complete or publish this slice as the final combined release.** Existing completion scoring remains unchanged.

Parent must implement and verify a secure owner-private immutable per-lesson receipt + atomic game update (or equivalent), optional bounded `stagePerfectRewards` count preserving all existing daily/makeup equations, old completed-prefix compatibility without retroactive perfect inference, successful perfect replays after an earlier nonperfect completion, duplicate/race idempotency, UID/generation/run fences, offline/failed-ack retry, and no visitor fake balance. Keep ordinary 10-answer completion on any score. Back up current production rules/data with existing authorized root-only helpers before that schema/rules work; this slice did not access or write production data. Rules deployment and frontend publication remain parent responsibilities only after independent review and the full combined frozen unit/E2E/emulator/compiled gates.

## Implemented behavior

### Question entry

- `src/question-audio.js`: in-memory question-array identity + index is the stable run key; immutable selection/check/cloud renders never replay the automatic request. First start and actual next entry qualify.
- Only stage `q.speech === q.symbol` visible Japanese prompts qualify. Chinese prompts, bank answers/solutions, explicit teaching, and kana reading questions never auto-read a hidden Japanese answer. Existing explicit teaching/manual speakers and selected Japanese-option speech remain.
- Main TTS keeps existing bounded `japaneseVoice()` readiness and `ja-JP` voice selection, no English/Chinese fallback. A generation/validity fence drops stale pending utterances after leaving/checking/another user speech request. CHECK cancels automatic speech, not a user-chosen option/word unnecessarily; next/leave cancels prior-page speech.
- No retries/intervals/audio loop on blocked autoplay or missing voice. Auto failures are quiet, with the unchanged manual speaker available; manual missing-voice/blocked errors retain the existing Traditional Chinese reminder.
- Effect mute is independent from Japanese TTS, as before; no new preference or preference schema.

### Whole lexical word

- `src/prompt-words.js` uses cumulative authored lexical entries + written variants and existing scaffold, longest first. Old words remain pronounceable even when no longer marked as new. No curriculum additions (including no new kakkoii/gakusei examples).
- Unknown/unavailable Japanese causes a fail-closed plain surface instead of extracting coincidental particles or making kana-by-kana targets. Written variants speak the corresponding authored kana word.
- Only the visible Japanese prompt gets delegated word speech. No option/bank button semantics change, no nested buttons, no new meaning tooltip. New-word aria/tooltip stays exactly generic 「新字」 in quizzes; explicit teaching/study meanings remain unchanged.
- A trusted, actually moved pointer debounces for 140ms; moving inside the same lexical word does not repeat. Pointer-over generated by rerender under a stationary cursor does not speak. Fast hops drop pending earlier words; new Japanese speech cancels the prior synthesis queue. Focus gives the keyboard equivalent; Enter/Space and touch pointer-up explicitly read the whole word once.
- Delegation is installed once; render clears pending hover state. Persisted pagehide suspends speech and pageshow resumes the same listeners without automatic replay; only nonpersisted pagehide permanently disposes them. No encounter/progress writes.

### CHECK feedback

- Original nonmusical WebAudio buffer signals: correct two bell-like pulses, 0.38s; wrong quiet falling thud, 0.20s. No third-party assets or protected melody/sample.
- The single real successful `checkQuiz` transition invokes feedback once, shared by stage MC/bank, mixed/kana/vocabulary and placement flows. Selection, no-selection CHECK, duplicate CHECK, rerender and NEXT do not invoke graded feedback.
- The existing global pup excludes CHECK; the shared engine stops its active pulse before graded feedback and suppresses new pup overlap while graded feedback is active.
- `soundEffects:false` returns before constructing AudioContext. Unsupported/blocked WebAudio remains optional and never blocks grading. Japanese TTS remains separate. Feedback does not depend on animation preference; the bubble itself requires no animation and respects reduced-motion by being static.

## Exact changed files

Runtime:
- `src/main.js` — lifecycle/word speech wiring, stale TTS fence, feedback at the existing successful grader seam, CHECK excluded from pup.
- `src/question-audio.js` — new stable-run auto-entry controller.
- `src/prompt-words.js` — new cumulative lexical tokenizer/prompt renderer/delegated speech listeners.
- `src/stages-view.js` — original mascot/bubble prompt with romaji above Japanese and word speech affordances.
- `src/stages.css` — original responsive scene/bubble styling; balanced speaker rails retained.
- `src/interaction-sound.js` — shared engine feedback and original deterministic samples; old click samples unchanged.

Tests/configuration:
- `package.json` — adds `question-audio-browser.mjs` to the beginning of the unchanged serial canonical chain.
- `tests/question-audio.test.js`, `tests/prompt-words.test.js`, `tests/feedback-sound.test.js` — new focused unit coverage.
- `tests/question-audio-browser.mjs` — new real Chromium guest/dispatch/AudioContext/voice lifecycle/320-390-1440 coverage; no DEV source import, so also runs against compiled output.
- `tests/new-word-tooltip-browser.mjs` — geometry is now bubble-relative and reading is above Japanese per latest explicit user layout; obsolete no-autoplay assumptions updated to visible-word speech, original tooltip/meaning-leak/manual-speaker tests retained.
- `tests/new-word-sparkle-browser.mjs` — resets accumulated automatic speech before the existing exact selected-option speech assertion; no marker assertion removed.
- `tests/quiz-selection-browser.mjs` — retains all no-selection-effect/no-write assertions; adds exactly one AudioContext source per successful CHECK across all original scenarios.
- `ops/AUTO-SPEECH-WORD-HOVER-FEEDBACK-HANDOVER.md` — this handover.

Unchanged protected boundaries: all 100 explicit lexical IDs/order, 50 lessons, four cumulative variants, first-visible-question marker derivation, authored canonical romaji/answers/options, stage completion validation, every cloud module/schema, game/rewards, Firestore rules, lockfile, index and docs bytes. No word encounter writes added.

## Evidence and commands

Root-only evidence directory: `/root/nihongo-tools/auto-speech-feedback-evidence/`.

TDD RED:
- `entry-red.log`: missing auto-entry controller and bubble assertions fail.
- `words-red.log`: missing lexical tokenizer assertions fail.
- `feedback-red.log`: missing feedback sample/engine assertions fail.
- `overlap-red.log` / `overlap-green.log`: two rapid existing pup sources exposed a latest-source-only cancellation gap; the final engine tracks all active sources, stops all before graded feedback, and removes/disconnects them on ended. Full canonical and compiled gates were repeated successfully after that small fix. Pre-fix success logs are separately prefixed `pre-overlap-fix-` and are not final evidence.
- `browser-baseline-red.log`: exact clean HEAD served on isolated 5192, expected first `がくせい` auto-dispatch absent; true feature RED. The earlier `browser-red.log` was an unsuccessful raw-module interception attempt (stylesheet transform mismatch), **not** feature evidence.
- `layout-red.log`: latest romaji-inside-above layout fails before implementing the new steering.
- `browser-first.log`: real touch dispatch once failed before fixing touch's pending timer cancellation; explicit touch now reads synchronously.

Verification completed so far:
- `npm test` — `unit-final.log`, **136/136 pass**.
- `npm run build` — `build-final.log`, pass; existing large Firebase chunk warning only.
- `npm audit --omit=dev` — `audit-final.log`, **0 vulnerabilities**.
- `APP_URL=http://127.0.0.1:5191/ node tests/question-audio-browser.mjs` — `browser-focused.log`, pass: exact first/continue dispatch counts, duplicate rerenders/online/resize/CHECK, no hidden bank/kana answer, new and old whole words, fast hover hops, focus/Enter/touch, muted effects with independent TTS, absent/delayed/blocked voices, stale leave callback and reload back to guide.
- `identity-production-scan.json`: **100 identical lexical entries/IDs/order, all 200 variant runs / 2000 question objects deeply identical to exact HEAD**, no production fixture/harness markers.
- `verify-scope.py` + `frozen.json`: source/tests/docs/config frozen, protected baseline HEAD/index/cloud/rules/game/curricular sources/docs/lock verified unchanged. Snapshot contains 137 files, 27 protected files.
- `new-word-tooltip-browser.mjs` focused pass: actual text-node DOM Range center **0px** error in adjective and long-greeting dark/light at all three widths, left 44px speaker, generic new-word tooltip and no answer leakage; latest bubble-relative geometry.
- `correct-feedback.wav`, `wrong-feedback.wav`, `effect-metrics.log`: optional exact deterministic PCM render of procedural signals for parent/user listening, **not** a claim the agent listened.
- `dist-manifest.json`: all 14 built output-file SHA-256s, staged only in root-only `compiled/nihongo-study/`, never copied to docs.

Final verification, after the all-active-pup overlap fix:
- `APP_URL=http://127.0.0.1:5191/ npm run test:e2e` — `canonical-final.log`, **exit 0**, entire canonical chain serial, source/tests frozen throughout. Includes 50 all-wrong lessons / 500 real checks, 50 all-correct lessons / 500 real checks, cumulative variants, all original row/course/placement/mixed/cloud-boundary/mobile/selection journeys, and all new audio tests. `quiz-selection-browser.mjs` passes all **21 scenarios** with unchanged selection zero-effect assertions plus exactly one sound source at each real CHECK.
- Newly rebuilt compiled output staged under `http://127.0.0.1:5193/nihongo-study/`: `compiled-audio.log`, `compiled-tooltip.log`, `compiled-cumulative.log`, **all exit 0**, sequentially after full E2E. New audio/voice/hover/touch/mute/blocked/readiness cases run on the compiled bundle, not DEV modules. Compiled cumulative test retains first-question markers, old-word plain styling, all 12 mixed-expression runs / 120 real CHECK paths, no answer/ordered-reading leakage or premature progress writes.
- `compiled-geometry-summary.json`: **9** actual text-node Range cases, adjective and long greeting dark/light at **320/390/1440**, maximum glyph-center error **0px** relative to bubble, minimum speaker **44×44px**, no horizontal overflow. Compiled screenshots `compiled-evidence/bubble-{320,390,1440}.png` and corresponding tooltip/greeting captures show latest original mascot-left/bubble-right/romaji-above form.
- Final `verify-scope.py` again reports **137 frozen files / 27 protected HEAD-identical files**, clean index and unchanged HEAD. `verify-artifact.mjs` verifies every current dist + staged compiled file against all **14** output hashes, protected rules SHA-256 `ffca9ea30da223ccaee27c4b78bae69950b24bdb6c92cf4fff86ecea2f6cf098`, 100 lexical entries/IDs/order and 2000 canonical questions, and zero harness/fixture markers. This is local rules-byte verification, **not** a production release readback or deployed-rule change.
- `git diff --check` passes. No commit/push/docs copy/deploy or production writes. Owned temporary test servers were stopped after acceptance; pre-existing services were not touched.

These green gates cover the three-feature audio/UI slice only. The later fourth completion/perfect-reward request still requires parent implementation, rules/Auth+Firestore emulator tests and a **new combined final frozen verification** before publication.

Reproduce locally (do not publish):
```sh
npm run dev -- --host 127.0.0.1 --port 5191 --strictPort
APP_URL=http://127.0.0.1:5191/ npm run test:e2e
npm test
npm run build
npm audit --omit=dev
# Stage dist under a root-only static server's /nihongo-study/ path, then:
APP_URL=http://127.0.0.1:5193/nihongo-study/ node tests/question-audio-browser.mjs
APP_URL=http://127.0.0.1:5193/nihongo-study/ node tests/new-word-tooltip-browser.mjs
APP_URL=http://127.0.0.1:5193/nihongo-study/ node tests/cumulative-lessons-browser.mjs
```

## Acceptance boundaries

Speech results are **dispatch spy observations**, not audible Japanese quality verification. WebAudio source starts/buffers and deterministic sample bounds were exercised, not physically listened to. Browser auto speech remains subject to browser/OS voice/autoplay policy; manual replay is the fallback. Guest/SDK-boundary fixtures do not verify official Google login or production account synchronization. Chromium touch emulation is not a physical iPhone/WebKit test. Existing stage completion already shows true score, but the newly requested celebration/perfect-only word/secure20 reward remains parent follow-up, not covered by this slice's green tests.
