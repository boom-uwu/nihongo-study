# Feedback sound — approved clip, THREE race blockers fixed LOCALLY; parent RE-REVIEW REQUIRED

## LATEST: three independent RED → GREEN review fixes (not published)

This section supersedes the previous candidate's lifecycle/ownership acceptance claims. Exact user-approved correct audio and completed listening approval below remain unchanged. HEAD stays `207de789f9df68a843ffe2319a4b05afa37c04c3`.

### Backup / exact scope / behavior

Before edits, all inherited dirty files, exact WAV and original status were backed up to `/root/nihongo-backups/feedback-approved-race-20261229T075409/`. No reset/stash/checkout/staging/commit/push.

Only these **five paths differ from that inherited dirty candidate**:

1. `src/main.js`: synchronous render entry tracks **questions-array run identity + actual UID**. Actual owner/run transitions cancel pending/active effects. This centrally covers Auth reset, confirmed navigation/quit/back/finish/stage-return/course-next/placement and new/replaced quizzes. Same-run immutable selection/CHECK/next and ordinary cloud/settings rerenders retain their questions identity and do **not** cancel feedback. Actual route/Auth/grading/storage logic is unchanged.
2. `src/interaction-sound.js`: correct ownership is marked **before any await**, including suspended-context resume. Generic pup suppression therefore precedes generation invalidation. After resume, **all three branches** (correct/wrong/generic) recheck latest soundEffects, state and generation. Correct retains its asset-await fence; finally only clears its own epoch. Existing pagehide/TTS/BFCache handling remains intact.
3. New `tests/feedback-owner-race.test.js`: executes actual Auth callback/navigation/replacement statements and actual render lifecycle prefix with the real sound engine; held resume/clip, mute every branch, pending-correct pup ownership.
4. New `tests/feedback-owner-browser.mjs`: unchanged dev/compiled app, native WebAudio resume scheduling and Firebase SDK-boundary fixtures. **22 scenarios per target** across stage/teaching: Auth-owner switch, confirmed leave, replacement, pending-next pup suppression, correct/wrong mute. Replacement injects a button through the actual teaching-start handler, not a claim that a second start control is normally exposed mid-quiz. No SDK writes; compiled `/src/` imports forbidden.
5. This handover.

All other inherited dirty assets/tests remain byte-exact with the backup. Overall candidate now has **11 changed/untracked repository files**: previous nine plus the two new tests. Exact paths/hashes are in `final-scope-cleanup.json`.

No sample/tone/timing/normalization edits. Preview/public/dist/staging/dev/compiled approved WAV remains **308778 bytes, PCM16 stereo 44100Hz, 77175 frames/channel, 1.75s, unity payload gain**, SHA-256 **`7404c6ba5705d05b83ef62d53028c1c80bf8b68389230a64167d8a7ce9f75ce2`**. Wrong is still bit-exact `207de78` previous-correct; generic pup also remains bit-exact at six rates, directly compared with `git show` baseline. Optional RIFF length/byte-rate/block-align hardening was **not** added; scope is the three blocking races.

### Three real RED → GREEN slices

Evidence root: `/root/nihongo-tools/feedback-payment-evidence/approved-race-fix/`.

1. `red-1-owner.log`: actual Auth reset clears quiz, but releasing held clip starts **1** stale source (expected **0**). `green-1-owner.log`: passes Auth reset/confirmed leave/replacement × held clip and held resume+clip.
2. `red-2-mute.log`: wrong resumes after mute and starts **1** source (expected **0**). `green-2-mute.log`: correct/wrong/generic stay silent after mute during held resume.
3. `red-3-pup.log`: generic preempts first correct during suspended resume: actual length **5040**, expected approved **77175**. `green-3-and-focused.log`: all **10 focused tests PASS**, including all three new blockers and inherited regressions.

Each RED was observed before its corresponding production edit. No test was relaxed. Fresh full verification followed all three fixes, with no acceptance-run retry/interruption.

### Fresh complete frozen SERIAL verification

Actual command, exit **0**: `NODE_OPTIONS=--max-old-space-size=256 python3 /root/nihongo-tools/feedback-payment-evidence/approved-race-fix/verify.py`.

| Actual command / target | Result | Evidence log |
| --- | --- | --- |
| `node tests/feedback-owner-browser.mjs`, dev :5191 | PASS 22 lifecycle/resume/clip/mute/ownership scenarios | `focused-owner-browser.log` |
| `node tests/feedback-sound-browser.mjs`, dev | PASS exact stereo correct/baseline wrong, cold first asset, mute/TTS/duplicate CHECK | `focused-browser.log` |
| `npm test` | **167 pass; 0 fail/cancel/skip** | `final-unit.log` |
| `npm run build` | PASS; unchanged Firebase >700kB chunk warning only | `final-build.log` |
| `npm audit --omit=dev` | **0 vulnerabilities** | `final-audit.log` |
| `APP_URL=http://127.0.0.1:5191/ npm run test:e2e` | entire unchanged **36-script canonical chain PASS**, including original all-wrong/all-correct 50-stage 500-answer paths | `final-canonical.log` |
| `node tests/feedback-owner-browser.mjs`, compiled :5193/nihongo-study/ | PASS same 22 actual application scenarios, no `/src/` import | `compiled-owner-browser.log` |
| `node tests/feedback-sound-browser.mjs`, compiled | PASS exact native approved stereo/cold first CHECK once/wrong/mute/TTS | `compiled-feedback.log` |
| `node tests/teaching-auth-browser.mjs`, compiled | PASS actual cloud.js/Auth reset/initial-null/cancel/no SDK writes ×320/390/1440 | `compiled-teaching-auth.log` |
| `node tests/question-audio-browser.mjs`, compiled | PASS TTS/CHECK-once + synthetic persisted lifecycle ×320/390/1440 | `compiled-question-audio.log` |
| `node tests/teaching-browser.mjs`, compiled | PASS three lessons × three widths / 78 CHECKs | `compiled-teaching.log` |
| `node tests/interaction-sound-browser.mjs`, dev | PASS existing generic/settings mute/unmute/independent ja-JP | `dev-generic-pup.log` |

`gate-results.json`: all **12** exits 0. `verification.json`: **212 files frozen unchanged**, **15 compiled files byte-exact** with dist, no configured fixture/demo markers. This handover was updated only **after** frozen gates completed. Compiled entry `assets/index-CtXvrwb1.js` SHA-256 **`f69a357c1c241a0ce99fe070b92919957695410cb4cc8988a67ef6cb93438470`**.

Fresh `final-artifact-audit.mjs` → `final-artifact-audit.log` / `.json` passes approved hashes/raw PCM, six-rate direct Git wrong/pup comparisons, independent native Chromium decoder-convention comparison, all 12 gates/freeze/manifests/production scans and cleanup. Prior decoder-convention explanation remains applicable; no audio changes. JS syntax and `git diff --check` pass.

### Cleanup / release boundary

`cleanup.json` records owned Vite PID **1356411** and private static-server PID **1364657** stopped. `final-scope-cleanup.json` independently reads :5191/:5193 connection-refused errno111 and no active test browser/Vite/test-node processes **after** decoder audit; records exact backup delta/final candidate hashes. Each gate/server process group is scoped and cleaned in finally; the private runner also has SIGTERM cleanup handling for future invocations.

**LOCAL ONLY. Parent independent RE-REVIEW remains mandatory.** No docs copy, commit, push, deploy, cloud/content/schema/rules/reward/settings-storage changes or Bitpunda operations. User listening approval is already complete. Local Chromium/SDK-boundary evidence is not production Google/account sync, iPhone/WebKit, agent audible listening or proof of a real BFCache hit. Synthetic persisted lifecycle coverage remains accurately labeled; no new backend/emulator/account claim.

---
## Previous approved-clip integration evidence (race acceptance claims superseded above)

## LATEST: user-provided exact clip APPROVED「好」— supersedes ALL generated correct prototypes

The user supplied `/root/.hermes/cache/videos/video_4a1ad0ed2b40.mp4`. Parent extracted **start 3.55s, length 1.75s**, sent the exact `/root/nihongo-tools/feedback-payment-evidence/user-provided/correct-extracted.wav` preview, and the user approved「好」. **Listening approval is complete for this exact clip; do not ask again or restore any generated correct candidate below.** Historical sections below are superseded, including their old listening-approval-pending statements. Only parent independent review / publication authorization remain.

### Exact local asset / provenance / playback

- Video SHA-256: `1df9e190b81081e7d7d9aa85f76c4ceac780df52f0e9f4ab35b803f790da9e61`.
- Versioned asset: `public/audio/correct-approved-v1.wav`, a **byte-for-byte copy** of the approved extracted WAV, not a new rendition. **308778 bytes; PCM16 stereo, 44100Hz, 77175 frames/channel, exactly 1.75s**.
- WAV SHA-256: **`7404c6ba5705d05b83ef62d53028c1c80bf8b68389230a64167d8a7ce9f75ce2`**. Approved preview, repository public asset, dist, private compiled staging, and dev/compiled evidence `correct-new.wav` all have this exact hash.
- No timing/tone alteration, fade, normalization, downmix, added material, or reconstruction. No external audio fetch/model/provider was used. Use only this supplied segment. Both source-buffer channels retain their native rate and every signed PCM16 integer via exact `integer/32768` conversion.
- Playback uses the existing WebAudio source/buffer engine, direct to destination with **unity payload gain 1.0**, no gain node or extra processing. Source channel peaks are `0.522491455078125` / `0.525848388671875`, finite and below clipping. Browser output-device resampling/mixing is platform behavior, not an application edit.
- Preparation is an eager **same-origin versioned static WAV fetch and pure PCM byte unpack**, with no AudioContext construction / autoplay. The first trusted CHECK builds/resumes the existing context, awaits the prepared clip if cold, then plays it exactly once. The cold-fetch browser test holds this WAV request until after the first CHECK, proves no fallback/early source, releases it, and verifies the exact native stereo buffer.
- New wrong CHECK is immediate and invalidates a pending correct CHECK; generic pup cannot cancel/overlap pending or playing feedback. The existing preference getter is checked again after the asynchronous asset wait, and pagehide cancels active/pending effects without disposing the original TTS/BFCache delegated handlers. Missing/unusable asset stays optional and silent, never falls back to a rejected generated sound.
- **Wrong remains exactly baseline `207de78` previous correct**, 0.38s. Direct `git show` module comparison at 8000/22050/44100/48000/96000/192000Hz confirms every sample, including signed zero; generic pup renderer is also exact at all six rates.

### Backup and exact repository scope

All five inherited dirty files were backed up **before edits** to `/root/nihongo-backups/feedback-approved-20261229T073204/`; original status is included. No reset/stash/checkout/staging/commit/push occurred.

Changed/added paths for this integrated candidate (including inherited paths):

1. `src/interaction-sound.js` — static approved WAV loader/PCM unpacking and existing engine integration; obsolete generated correct renderer removed, previous-correct wrong retained.
2. `src/main.js` — only latest soundEffects getter passed to the engine and existing pagehide handler calls its cancellation fence.
3. `public/audio/correct-approved-v1.wav` — exact approved asset, new.
4. `tests/approved-feedback.test.js` — new exact SHA/PCM/stereo/length/finite bounds, cold first playback and newer-wrong/mute fences.
5. `tests/feedback-preference-race.test.js` — new pending-asset preference/pagehide regression.
6. `tests/feedback-sound.test.js` — inherited wrong baseline and overlap tests preserved; obsolete generated-correct duration/shape assertions replaced by actual asset contracts.
7. `tests/feedback-sound-browser.mjs` — dev/compiled exact native stereo CHECK buffers, held cold asset, selection silence, duplicate CHECK/rerender guards, pup suppression, mute/no context and independent ja-JP; compiled network `/src/` imports forbidden.
8. `tests/question-audio-browser.mjs` — legitimate correct duration 1.75s / wrong duration 0.38s updates; all lifecycle/TTS/CHECK-once assertions retained.
9. `ops/FEEDBACK-SOUND-HANDOVER.md` — this updated handover.

No lesson/content, grading, cloud/data/schema/rules/rewards/navigation/preference storage or package/dependency changes. `dist` is a local generated build only; **no docs copy, commit, push, cloud/rules operation, deployment, or Bitpunda operation**. Parent must review this candidate before publishing.

### RED → GREEN / fresh complete frozen serial verification

Evidence: `/root/nihongo-tools/feedback-payment-evidence/approved/`.

- `red.log`: two expected failures against inherited generated candidate (approved asset absent; old immediate synth plays instead of waiting).
- `red-preference-race.log`: expected pending correct plays despite newly muted preference; fixed via latest preference getter.
- `red-lifecycle.log`: expected missing cancellation fence; fixed using the existing pagehide lifecycle.
- `green-focused.log`: all 10 focused tests pass.
- One initial runner was deliberately interrupted after discovering the pending-preference race during review. Its partial logs/cleanup are retained in `interrupted-before-race-fix/` and are **not** acceptance evidence. After the fixes, the following **fresh complete run exited 0**, with no gate retries: `NODE_OPTIONS=--max-old-space-size=256 python3 /root/nihongo-tools/feedback-payment-evidence/approved/verify.py`.

| Actual command / target | Final result | Evidence log |
| --- | --- | --- |
| `node tests/feedback-sound-browser.mjs`, dev :5191 | PASS stage + teaching, correct/wrong × muted/unmuted; cold first asset | `focused-browser.log` |
| `npm test` | **164 pass, zero fail/cancel/skip** | `final-unit.log` |
| `npm run build` | PASS, pre-existing Firebase chunk-size warning only | `final-build.log` |
| `npm audit --omit=dev` | **0 vulnerabilities** | `final-audit.log` |
| `APP_URL=http://127.0.0.1:5191/ npm run test:e2e` | entire unchanged 36-script canonical chain PASS, including original 50-stage wrong/correct real 500-answer paths and teaching | `final-canonical.log` |
| `node tests/feedback-sound-browser.mjs`, compiled :5193/nihongo-study/ | PASS native approved stereo buffer / exact wrong; cold first CHECK, mute, TTS, duplicate guards, no `/src/` network import | `compiled-feedback.log` |
| `node tests/question-audio-browser.mjs`, compiled | PASS 320/390/1440 and synthetic persisted lifecycle regressions | `compiled-question-audio.log` |
| `node tests/teaching-browser.mjs`, compiled | PASS 3 lessons × 3 widths / 78 CHECKs | `compiled-teaching.log` |
| `node tests/interaction-sound-browser.mjs`, dev | PASS existing generic pup/settings mute/unmute/independent TTS | `dev-generic-pup.log` |

`gate-results.json` records every command/URL/exit. `verification.json` proves **210 tracked/untracked source/test/config files frozen unchanged throughout all nine gates**, 15 compiled files byte-exact with dist, no configured fixture/demo markers. This handover section was added only after the frozen run. Compiled entry `assets/index-D3ggxUtg.js` SHA-256 is `6a81e27362dfbced11fe0d263e981248d5fff107c730afae837289c83b595b02`.

`final-artifact-audit.mjs` → `final-artifact-audit.log` / `.json` passes direct Git-baseline wrong/pup comparisons, all approved WAV file hashes, every raw decoded integer, actual browser source buffers, all nine gates/freeze/static manifests/cleanup and production fixture/source-import scans. Independent Chromium `OfflineAudioContext.decodeAudioData` also verifies both native-rate channels. Diagnostic detail: Chromium uses a float32 `1/32767` reciprocal for positive S16 values, whereas the application's exact signed-linear PCM conversion uses `/32768`; the independent comparison explicitly accounts for that decoder convention (all samples match it), with maximum absolute differences `0.000014334917068481445` / `0.00001537799835205078`, each below one PCM16 LSB. This is not a changed asset, gain/normalization stage, or a resampling/timing discrepancy. Initial overly strict decoder audit diagnostics are retained in `native-decode-diagnostic.log` / `native-scale-diagnostic.log`; no product change was made to disguise them.

The broad audit's initial `eval(` scan matched the **unchanged pre-existing Firebase SDK** chunk, not this audio implementation. `inherited-sdk-eval-diagnostic.log` is retained; the final audit separately asserts no eval in the new audio code and byte-equal existing SDK versus untouched docs (`1ab0668eff1df259f4bddae9666054fa216ce9ace104f1abe4777a8166d9d65b`). No large encoded payload or runtime eval was introduced. `git diff --check` and JS syntax checks pass.

### Cleanup / release boundary

`cleanup.json` confirms final runner-owned Vite/static servers stopped; `final-cleanup-readback.json` independently confirms :5191/:5193 connection-refused errno111 and **no active test browser/Vite/test-node processes**, including after the independent decoder audit. Initial interrupted runner cleanup also completed. Unrelated services were not stopped.

User listening approval for this exact clip is already complete. Remaining: **parent independent review and authorized publication**. Local Chromium guest/SDK-boundary tests are not production Google/account, physical listening by the agent, iPhone/WebKit, or proof of a real BFCache navigation hit. Synthetic persisted lifecycle assertions remain accurately labeled. No new backend/emulator/account claim is made for this frontend audio-only slice.

---
## HISTORICAL generated two-pulse candidate — superseded by approved clip above

- The latest user requirement is **two clearly separated successive audible pulses**, not simultaneous frequency components. Correct now repeats the same original inharmonic texture at 0s and 0.32s: each pulse lasts 0.26s, with **60ms exact silence**, total **0.58s**. No melody, pitch sequence, branded signature, fetched recording or external sample. This supersedes every old 0.26s/single-attack correct description/hash below; older sections remain historical evidence only.
- First pulse is sample-for-sample identical to the inherited original correct timbre at all six tested rates. Wrong remains sample-for-sample baseline `207de78` previous correct, including its 0.38s duration; generic pup and the complete audio engine are untouched.
- Before edits backed up all five inherited dirty files to `/root/nihongo-backups/feedback-two-pulse-20261229T064919/`. No reset/stash/checkout, unrelated edit, docs copy, commit, push, cloud/rules operation or deployment.
- Narrow revision changed only the correct renderer in `src/interaction-sound.js`, the two-lobe tests in `tests/feedback-sound.test.js`, correct duration expectation in `tests/question-audio-browser.mjs`, and this handover. Inherited `tests/feedback-sound-browser.mjs` is unchanged. Existing CHECK exactly-once assertions were not relaxed.

### Fresh RED → GREEN and complete frozen verification

All new evidence is isolated under `/root/nihongo-tools/feedback-payment-evidence/two-pulse/`; previous evidence/WAVs are retained unchanged.

- `red-unit.log`: expected exit 1 against inherited renderer, two-pulse duration contract fails; other two focused tests pass. `red-energy.log` independently tests the old candidate's missing second lobe (RMS 0, expected failure). `green-unit.log`: all three focused tests pass after implementation.
- Six rates (8000/22050/44100/48000/96000/192000): tests assert finite samples, <0.25 peak, deterministic exact buffers, bounded 0.58s duration, soft attack/near-zero end, **two >0.02 RMS energy lobes**, zero RMS between 0.26–0.32s. `pulse-energy.json` records both lobes ≈0.0384 RMS, gap 0, exact preserved first pulse.
- Fresh serial runner command: `NODE_OPTIONS=--max-old-space-size=256 python3 /root/nihongo-tools/feedback-payment-evidence/two-pulse/verify.py` — exit **0**, no retries, 207 source/test/package/config files frozen unchanged throughout all nine gates. `verification.json`: 14 compiled files exact against dist, no configured production test/demo markers. The handover latest section was added only after frozen gates completed.

| Actual command / scope | Result | Log in two-pulse evidence |
| --- | --- | --- |
| `node tests/feedback-sound-browser.mjs`, dev `http://127.0.0.1:5191/` | PASS stage/teaching × muted/unmuted | `focused-browser.log` |
| `npm test` | 160 pass; zero fail/cancel/skip | `final-unit.log` |
| `npm run build` | PASS, existing chunk-size warning only | `final-build.log` |
| `npm audit --omit=dev` | 0 vulnerabilities | `final-audit.log` |
| `APP_URL=http://127.0.0.1:5191/ npm run test:e2e` | entire canonical 36-script chain PASS, exit 0 | `final-canonical.log` |
| `node tests/feedback-sound-browser.mjs`, compiled `http://127.0.0.1:5193/nihongo-study/` | PASS correct/wrong real buffers, selection silent, CHECK once, no rerender replay, pup suppression, mute no context, independent ja-JP | `compiled-feedback.log` |
| `node tests/question-audio-browser.mjs`, compiled URL above | PASS 320/390/1440 and synthetic lifecycle regression | `compiled-question-audio.log` |
| `node tests/teaching-browser.mjs`, compiled URL above | PASS 3 lessons × 3 widths, 78 CHECKs | `compiled-teaching.log` |
| `node tests/interaction-sound-browser.mjs`, dev URL above | PASS settings mute/unmute, independent TTS, unchanged generic pup | `dev-generic-pup.log` |

`gate-results.json` contains exact runner commands/URLs/exits. `final-artifact-audit.mjs` → `final-artifact-audit.log` / `.json` passed direct actual Git-baseline wrong/generic comparison at six rates, dev=compiled WAV bytes, exact PCM16 quantization, nine gates/freeze/artifact/cleanup. `git diff --check` passed.

### Latest exact previews and hashes (use these, not historical single-pulse WAV)

Real Chromium CHECK buffers match the renderer exactly; OfflineAudioContext output is identical before PCM16 quantization, with no normalization or processing. These are generated previews, **not a claim of human listening approval**.

- Correct **TWO pulses**: `/root/nihongo-tools/feedback-payment-evidence/two-pulse/compiled/correct-new.wav` — mono 48kHz, 27840 samples, 0.58s, float peak 0.11814027279615402.
  - SHA-256 `3f1e8d03ad7b5f2d19e2af7824e7395be53489579bc56dfe0eab340473d90a4d`
- Wrong unchanged: `/root/nihongo-tools/feedback-payment-evidence/two-pulse/compiled/wrong-previous-correct.wav` — 18240 samples, 0.38s.
  - SHA-256 `53078a9cce02427348f69856b8359a5696c32599273442fced4c8fdb83cf5487` (same as earlier wrong WAV).
- Matching copies in `two-pulse/dev/`; original earlier preview files retained.
- Renderer SHA-256 `846f6fe901fa9d805bc4c310bb37b5a4979c6ca190ddddd4eb44d15ebdbe8aa3`.
- Compiled `assets/index-CXMF51iV.js` SHA-256 `870d1e151f8834d6f4b5fa25306025ecc49f6b114278af5e8052d88661c13f24`.
- Four candidate source/test hashes in `two-pulse/candidate-scope.json`; complete compiled manifest in `two-pulse/verification.json`.

### Cleanup / release boundary

`two-pulse/cleanup.json` confirms owned dev/static servers stopped; independent `final-cleanup-readback.json` confirms :5191/:5193 connection-refused errno111 and no active test browser/Vite/test-node processes. Unrelated services left untouched. No blocker or retry occurred in this revision's completed nine-gate run. Local Chromium guest/SDK-boundary evidence is not production Google/account, physical listening, iPhone/WebKit, or actual BFCache-hit acceptance. **Parent independent review and user listening approval are still pending. Do not publish/copy docs/commit/push without separate authorization.**

---
## Historical single-pulse recovery (superseded above)

## Candidate and scope

- Baseline/unchanged HEAD: `207de789f9df68a843ffe2319a4b05afa37c04c3`.
- Recovered the interrupted dirty candidate without reset, checkout, stash, commit or push. Read the actual prior transcript `/root/.hermes/cache/delegation/live/deleg_61194332/task-0.log`; preserved inherited evidence in `/root/nihongo-tools/feedback-payment-evidence/recovery-inherited/`.
- Wrong feedback is now **sample-for-sample the previous correct renderer**, duration 0.38s. Verified directly against the actual Git baseline module at 8000/22050/44100/48000/96000/192000 Hz, not only a handwritten oracle.
- Correct feedback is a new original 0.26s single-attack, bright inharmonic confirmation texture: simultaneous resonances, no melody, stepped-note sequence, branded signature, external sample or recording. No Apple Pay audio was fetched or reconstructed.
- `clickSamples` and the entire `createClickSound` engine remain byte-identical to HEAD. Existing trusted-gesture, mute/settings, blocked/resume handling, generic pup, overlap suppression and TTS separation are preserved.
- Runtime change: only `src/interaction-sound.js`'s feedback renderer. Tests: `tests/feedback-sound.test.js`, `tests/question-audio-browser.mjs`, new `tests/feedback-sound-browser.mjs`. This handover is the only added repository document.
- No lesson/content, grading, cloud code/data/schema, Firebase rules, rewards, navigation, settings implementation or package scripts changed. No cloud/rules deployment, docs copy, commit/push or release. No unrelated systems/services operated.

## Interrupted runs versus completed verification

The prior run is **not** a completed acceptance run. Its `red-unit.log` records the expected two behavior failures before implementation; `green-unit.log` records six focused passes. Its first browser attempt failed on an obsolete post-grading CHECK locator; later runs did not produce completed canonical/compiled evidence or WAVs.

Recovery reproduced and diagnosed memory-cgroup OOM (kernel excerpts: `recovery-oom-kernel.log`). The inherited mute fixture omitted required preference fields, so the existing validator correctly rejected it and retained default unmuted preferences. A diagnostic run reached the muted case with generic source buffers; formatting its large failed array assertion consumed about 1.6GiB in Node. The fix is a **schema-complete test fixture**, not relaxed product validation, and an exact zero-length assertion with bounded diagnostics. `recovery-fixture-schema.log` independently confirms old fixture rejection and valid mute acceptance. The private runner now bounds each gate and owns/cleans its gate/server process groups.

The following **fresh serial run completed with exit 0**, using `NODE_OPTIONS=--max-old-space-size=256 python3 /root/nihongo-tools/feedback-payment-evidence/verify.py`:

| Gate | Result | Actual log under evidence root |
| --- | --- | --- |
| `node tests/feedback-sound-browser.mjs` on dev :5191 | PASS, stage/teaching × muted/unmuted | `focused-browser.log` |
| `npm test` | **160 passed, 0 failed/skipped/cancelled** | `final-unit.log` |
| `npm run build` | PASS; existing >700kB chunk-size warning only | `final-build.log` |
| `npm audit --omit=dev` | **0 vulnerabilities** | `final-audit.log` |
| `npm run test:e2e` with APP_URL=:5191 | PASS, entire unchanged **36-script canonical chain**, exit 0 | `final-canonical.log` |
| `node tests/feedback-sound-browser.mjs` on compiled :5193/nihongo-study/ | PASS, stage/teaching × muted/unmuted | `compiled-feedback.log` |
| `node tests/question-audio-browser.mjs` on compiled | PASS, 320/390/1440 + lifecycle | `compiled-question-audio.log` |
| `node tests/teaching-browser.mjs` on compiled | PASS, 3 lessons × 3 widths, 78 CHECKs | `compiled-teaching.log` |
| `node tests/interaction-sound-browser.mjs` on dev | PASS, actual settings mute/unmute + independent ja-JP + exact generic WAV | `dev-generic-pup.log` |

Source/tests/package/config stayed frozen: **206 files unchanged during all nine gates**. Compiled staging contains 14 files, byte-identical to `dist`; production marker scan found no configured test/demo/truncation markers. Details/full SHA-256 manifest: `verification.json`. Exact commands/URLs/exits: `gate-results.json`. Syntax checks for all four JS/test files and `git diff --check` passed.

The new real-UI test compares each CHECK source buffer exactly with the renderer, verifies selection silence, correct/wrong dispatch, duplicate CHECK/rerender non-replay, pup suppression during feedback, zero AudioContext creation while muted and independent ja-JP pronunciation. It uses compiled JS unchanged, with no network `/src` import or replacement of the application's audio engine. The canonical and compiled question-audio tests retain three synthetic persisted pagehide/pageshow cycles, listener/replay/stale-request fences and nonpersisted cleanup. **Synthetic lifecycle events are not proof of an actual browser BFCache hit.**

## Actual renderer previews (private, not repository assets)

Evidence root `/root/nihongo-tools/feedback-payment-evidence/` has mode 0700. These are mono 48kHz PCM16 WAVs from identical OfflineAudioContext rendering, without normalization or postprocessing other than PCM16 quantization. Real CHECK buffers were independently matched sample-for-sample. Dev and compiled preview bytes are identical.

- New correct: `/root/nihongo-tools/feedback-payment-evidence/compiled/correct-new.wav` — 12480 samples, 0.26s, float peak 0.11814027279615402.
  - SHA-256 `b83fe5480cea6a89101e7b2cebc06de4c2f0e3655a26ca0f61338315c72171f3`
- Wrong = previous correct: `/root/nihongo-tools/feedback-payment-evidence/compiled/wrong-previous-correct.wav` — 18240 samples, 0.38s, float peak 0.1442357897758484.
  - SHA-256 `53078a9cce02427348f69856b8359a5696c32599273442fced4c8fdb83cf5487`
- Matching copies are in `dev/`; the generic unchanged pup preview is in `dev-generic-pup/click-pup-exact.wav`.

`final-artifact-audit.json` / `.log` confirms direct Git-baseline equality, exact WAV quantization, dev=compiled bytes, nine passing gates, artifact freeze and runner cleanup. Its first private audit probe needed integer-zero canonicalization because PCM16 does not encode JavaScript negative zero; the corrected audit passed. No product/test-gate change was needed.

Renderer source SHA-256: `e0a9d759b561106168fa90fe6831427572a5a30518f12e8d02f3858e8682f676`.
Compiled `assets/index-DNrnlGEj.js` SHA-256: `085532d0bc3c8878f62ea10b16d54d9cd2696e64636d51a68dab00973be225e0`.
All four candidate file hashes: `candidate-scope.json`.

## Cleanup and acceptance boundary

- Owned dev server PID 1319219 and private static server PID 1326252 stopped in runner finally; both have terminal return codes. `cleanup.json` reports all owned servers stopped.
- Independent readback (`final-cleanup-readback.json`) found no active test browsers/Vite/test-node processes and localhost :5191/:5193 both refused connections (errno 111). A plain bind probe initially encountered TCP reuse/TIME_WAIT; actual listener/process/connection checks, not that bind probe, are the cleanup evidence.
- No remaining owned test servers/browsers. Unrelated services left untouched.
- This is local Chromium guest/SDK-boundary regression evidence, not production Google/account synchronization acceptance, physical listening, iPhone/WebKit validation or actual BFCache navigation acceptance. Backend emulator/account gates were not rerun for this renderer-only slice, and no new claim is made about them.
- User listening/taste approval and **independent parent review remain pending**. Do not copy dist to docs, commit/push, deploy, change cloud/rules or claim the public site contains this candidate until separately authorized.
