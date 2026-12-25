# Right rail / More alignment / original click FX

## Status and boundary

- Baseline: `e57ebbc2e9b6be3fe82e419367c2c28d69ba0e8d` (`boom-uwu/nihongo-study`). Independent review passed with no blockers. Parent reran60 unit tests, completeE2E, build/audit0 and checked desktop/mobile/More screenshots. Frontend is released from the same Git commit docs and verified via Pages exact commit/public bytes/browser flows. No rules release, production account writes or billing changes.
- Source/rules backup made before editing: `/root/nihongo-backups/right-rail-e57ebbc-source.tar.gz`.
- `src/cloud*.js`, `src/game.js`, `src/vocabulary.js`, `firestore.rules`, `SCHEMA.md`, app icons/manifest and speech implementation are unchanged. The initial guest Auth(null) race fix is preserved.
- Existing dev process on `127.0.0.1:5175` was reused and left running. Only our temporary static preview on `127.0.0.1:5188` was started, health-checked and stopped after verification. Static staging remains at `/root/nihongo-tools/right-rail-preview/nihongo-study/`; current compiled artifact is `dist/` (not published).

## Implemented

- Shared `.learning-layout`: main content plus a 300px sticky right rail with viewport-bounded internal scrolling. <=1099px uses a compact top task area rather than squeezing three columns; phone rail is under 320px tall, and phone progress statistics use a 2×2 grid.
- Real `gameView(...).streak`, labelled **連續學習**, and real confirmed gems. Guest/unconfirmed/offline/error views show **—**, not fabricated balances or wins. `src/right-rail.js` is presentation-only and catches invalid game views without repairing data.
- Compact mini profile uses the existing avatar editor's saved markup and real display name (honest account/guest fallback). `data-action=view-profile` avoids duplicating the existing unique `data-tab=profile`; the left-bottom profile navigation remains intact. Saved uploaded photos also render in the mini profile.
- Daily start moves out of the left navigation into the rail, with selected/pinned row, actual 5+5 or 3+7 composition, actual current-day daily answers /10, or confirmed today 10/10. Ordinary row/makeup questions cannot count as today's daily answers. Quiz-active rail navigation/restart buttons are disabled and guarded; the actual current quiz remains on screen, so there is no separate resumable draft claim.
- The main home/profile no longer embed the large daily/promo board. Calendar remains the real `daily` route, reached via **詳情／日曆**, with one `#makeup-date`, original seven-day/date history, original 50-gem/10-answer/once-per-day makeup logic and consequences. No transaction or game algorithm changed.
- More: **設置** is the first row, no user header or English test. On normal desktop, its row center equals the More trigger center; menu extends to the right/down. Height-limited desktop clamps within the viewport and can scroll; mobile/tablet use in-flow menu layout. Help/export/account action remain. Escape returns focus to More; outside click dismisses. Export verified as a real browser download on desktop and 320/390px.
- Click FX replaces the old random hiss with one original deterministic rounded/damped **pup** pressure pulse. `src/interaction-sound.js`: 105ms, no sampled recording, water sound, music, noise burst or external provider. Trusted gesture only; respects soundEffects and existing reduced-motion behavior; awaits suspended AudioContext resume and tolerates rejection. Japanese TTS is unchanged and independent. No claim of having listened to the result.

## Tests and actual commands

All commands below passed against the final implementation:

```sh
cd /root/nihongo-study
npm test
npm run build
npm audit --omit=dev
APP_URL=http://127.0.0.1:5175/ npm run test:e2e
```

- Unit suite: **60 passed, 0 failed**. New presentation and audio tests were written/run failing before implementation. Layout first failed because the rail did not exist; More center alignment first failed before its positioning implementation. A later strengthened short-menu bbox test caught the old short-height width override; it now passes with explicit desktop width.
- Canonical E2E now includes **9 browser scripts plus 3 initial-Auth lifecycle tests**. All pass: general UI/daily transaction fixtures, sequential course, kana chart/voice dispatch, avatar upload/private storage, mixed10 and all ten rows, initial guest race, declutter/export, rail geometry/quiz safety, AudioContext/mute/TTS.
- Existing daily/makeup fixture assertions remain: nine answers then cancel causes no transaction; ten actual all-wrong answers still qualify; 3-day reward; failure/duplicate do not celebrate; 50-gem makeup distinct from daily; insufficient balance; encouragement toggle; Taiwan midnight never silently becomes paid makeup. Added real 3-kana/7-vocabulary daily answers and per-answer rail progress assertions, confirmed 2→3 streak /100→200 gem display, unconfirmed/error —, real fixture name/avatar.
- Mixed all-rows regression performs **100 actual answers = 46 kana + 54 vocabulary** and confirms vocabulary never pollutes kana progress. No schema or security tests weakened.
- Build passes; existing Firebase 707.11 kB chunk warning remains (not a new failure). Audit: **0 vulnerabilities**. Production JS scan finds no `demo-nihongo-rules`, `demo-api-key`, emulator test password, `questHarness`, or `courseHarness`.
- `git diff --check` passes. Protected file/directory `git diff --exit-code` listed above is clean.

Compiled subpath checks (separate static preview, not Pages/deployment):

```sh
# Staged current dist under /nihongo-study/; served on localhost:5188 only.
APP_URL=http://127.0.0.1:5188/nihongo-study/ \
  ICON_EVIDENCE=/root/nihongo-tools/right-rail-evidence/icons \
  node tests/app-icons-browser.mjs
APP_URL=http://127.0.0.1:5188/nihongo-study/ node tests/right-rail-browser.mjs
```

Both pass, including app title/name/manifest, all original opaque/padded riceball icons and the actual built rail/menu/quiz layout. Static preview was stopped afterward.

## Evidence / reproduction

- Final test logs: `/root/nihongo-tools/right-rail-{unit,e2e,build,audit}.log`.
- Exact review diff including new files: `/root/nihongo-tools/right-rail-review.diff`.
- Primary screenshots / DOM geometry: `/root/nihongo-tools/right-rail-evidence/`:
  - `learning-{320,390,768,1024,1280,1440}.png` (real browser, final compiled UI).
  - `more-aligned-desktop.png`, `more-mobile-{320,390}.png`, `short-desktop.png`.
  - `geometry.json`: six full-width geometries, plus normal menu centers and short viewport bbox. 1280/1440 rails measure 300px. Normal More/Settings centers both **461.5px**. Short 1280×480 menu: x227, y216.8125, width170, height251.1875; entirely inside the viewport. Tests also check all page widths, unique IDs, guest avatar, mini profile/calendar, active quiz state and no normal-row daily advancement.
  - `audio-results.json`: actual Chromium AudioContext source start calls, no auto/synthetic playback, mute suppression, unmute behavior and two independent ja-JP speech-dispatch spy calls.
  - `click-pup-exact.wav`: **the exact 48kHz OfflineAudioContext-rendered FX**, mono PCM16 preview; 5040 samples, 105ms, peak **0.12091232091188431**, rendered Float32 samples identical to `clickSamples(48000)`, no clipping. Source generation is deterministic across 22050/44100/48000/96000 Hz. Preview is not a listening-quality certification.
  - `icons/`: final compiled metadata/icon pixel verification and mobile screenshot.
- `/root/nihongo-study/evidence/`: canonical journey JSON/screenshots including `account-fixture-desktop.png`, `daily-celebration.png`, `quest-ui-results.json`, row/course/mixed results. Account screenshot is explicitly an **isolated UI contract fixture, not a real account**.
- `/root/nihongo-tools/declutter-evidence/`, `/root/nihongo-tools/avatar-evidence/`: refreshed original regression evidence.

## Files changed / added

- Modified: `src/main.js`, `src/style.css`, `package.json`, `tests/browser.mjs`, `tests/course-browser.mjs`, `tests/declutter-browser.mjs`, `tests/avatar-browser.mjs`.
- Added: `src/right-rail.js`, `src/interaction-sound.js`, `tests/right-rail.test.js`, `tests/right-rail-browser.mjs`, `tests/interaction-sound.test.js`, `tests/interaction-sound-browser.mjs`, this handover.
- No dependencies added; package lock unchanged. Generated `dist` and private external evidence are not deployed or added to docs.

## Review notes / limits

- Normal desktop, all specified widths and a 480px-high desktop have real screenshots and bbox checks. Tiny-screen text remains intentionally secondary; phone account/task block precedes learning content, without three-column compression. Locked course rows remain disabled by the original unlock logic.
- Visual self-check: no new marketing hero, fake metrics, branded artwork, rank/hearts/ads/subscription/XP widgets, or new palette. Original task/account cards provide the hierarchy; existing brand typography is preserved. Screenshots reviewed for clipping.
- Official Google login/device synchronization and Firestore emulator suites were **not** rerun in this frontend-only change; all signed-in daily UI checks here use clearly isolated module-boundary fixtures. Existing cloud/game unit tests pass, and no cloud/rules file changed. Do not relabel this as official account acceptance.
- Parent independent review approved the exact source and focused runtime checks; normal docs/Pages deployment and public readback are required. Subjective sound cuteness/listening remains for parent/user to audition using the exact WAV.
