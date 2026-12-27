# Normal browser refresh, same destination — LOCAL ONLY

Baseline: clean `3aafa0b`. Parent review/release only. No commit, push, dist→docs copy, deployment, production write, or rules operation.

## User-visible behavior

The user rejected both a different learning page and the subsequent replacement restoration/preparation screen: 「不能就是單純的刷新嗎 也不要跳其他頁面」.

- Initial HTML has an empty `#app` with the site's dark background, not a restoration card/spinner/page. No-JavaScript instructions are in `noscript` only.
- Until actual Auth determines the identity, JavaScript leaves only a screen-reader-only loading status on that same background. No account navigation key is read before actual Auth; no last-UID pointer or guessed account is used.
- After identity is confirmed, its existing remembered destination renders normally. An account's remembered stage guide still requires both owner-confirmed stage documents; while waiting, no intermediate path, guide, basic page or preparation card is painted.
- Success does **not** wait for a timer. There is no forced one-second interstitial, delayed reload, URL routing, restored quiz answers, completion replay or invented balance.
- A 15-second availability watchdog is an **upper bound before offering help**, not a minimum loading duration. A stalled configuration/Auth request exposes a compact bottom notice with explicit guest/reload actions; a stalled stage confirmation exposes inline unconfirmed-status/actions without unlocking. The existing immediate config-unavailable/Auth-error/offline guest fallback remains functional, and reconnect does not hide it again.
- Module-load failure/no module execution has a separate static compact reload notice. Normal loads never display it. The watchdog runs in the head before Vite's external CSS. On a prolonged unresolved stylesheet it temporarily uses non-matching media so the fallback itself can paint, restoring the original media on eventual load. It does not remove CSS or change successful-load behavior. Explicit guest fallback still warns that guest data is browser-local and eventual actual Auth switches identity.
- First confirmed fresh guest still gets existing onboarding/basic. Explicit navigation or quiz start cancels pending guide restoration. Existing cancellation, identity fences, confirmed locks and storage failure behavior remain unchanged.

This is a normal reload, **not** zero network time or retention of the browser's old rendered document. Browser/network scheduling still controls how long the background is visible. No new offline cache/PWA was added.

## Root cause and bounded changes

`3aafa0b` correctly stopped the wrong basic/guest page, but deliberately substituted visible `正在恢復上次頁面…` static/JS cards and `正在準備階段頁面…` during stage confirmation. Those were precisely the additional pages the user does not want. The correction is presentation-only: `index.html`, `src/main.js` and existing refresh/lifecycle tests. Auth/cloud/stores, navigation allowlist/per-owner keys, curriculum, rewards and rules are untouched.

## Tests and artifacts

- Root-only source/tests/rules backup: `/root/nihongo-backups/normal-refresh-3aafa0b-before.tar.gz` (0600, parent 0700).
- Test-first RED: `/root/nihongo-backups/normal-refresh-red.log`: old visible restoration card gives **3 != 0** at `normal refresh has only background, not a restoration page`.
- `tests/last-page-no-flash-browser.mjs` retains MutationObserver+rAF lifecycle sampling and real browser reloads, now rejects restoration/preparation interstitials as well as wrong basic/foreign routes. 320/390/1440 widths; guest/account stage guide/kana/shop refreshes; original separate delayed owner-guide/identity-switch checks; no pre-Auth account-key access; zero SDK writes. Progress/identity boundary fixtures are not formal Google/Firestore acceptance.
- Same test covers fresh onboarding, config404, aborted network, Auth error, blocked storage, offline/reconnect, explicit failure fallback cancellation, prolonged stage wait followed by user-started daily quiz and late callbacks, unresolved config guest action, and unexecuted-module static reload action. Playwright clock advances only failure/watchdog cases; successful reload sampling does not fast-forward a delay.
- Existing `last-page-auth-browser` updates only presentation expectations; stage lock, owner isolation and no-write assertions stay intact. `initial-guest-auth-browser` now explicitly advances the prolonged-load bound before opting into guest use; all original first-null avatar draft/checked-quiz/reset assertions remain intact.
- DEV evidence: `/root/nihongo-tools/normal-refresh-evidence/` (JSON frame logs + PNGs).
- Compiled harness: `/root/nihongo-tools/normal-refresh-compiled.mjs`; evidence `/root/nihongo-tools/normal-refresh-compiled-evidence/`. Delays hashed JS/CSS on actual reloads at all three widths for guest stage guide/kana/shop. Config404 is an isolated guest fixture, **not** Google login. A compositor screenshot is taken after releasing render-blocking CSS while JS remains held; no claim of seeing a frame before stylesheet completion.
- Logs `/root/nihongo-backups/normal-refresh-{green,unit,build,audit,e2e,compiled}.log`. Frozen source/test/entry/rules manifest `/root/nihongo-backups/normal-refresh-freeze.json`.

## Verification status

- Unit: **119 passed, 0 failed**; `/root/nihongo-backups/normal-refresh-unit.log`.
- Final complete canonical `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`: **exit 0**; `/root/nihongo-backups/normal-refresh-e2e-final.log`. All existing suites ran through interaction-sound, including stage 500 checked answers, quiz-selection, identity/logout guards and first-null draft/quiz retention. No source/test edits occurred during this final run.
- Early-paint matrix: **18** guest/account × stage/kana/shop × 320/390/1440 real-reload JSON artifacts, plus the original three independently held owner-guide refreshes with per-identity transitions. Normal success logs reject restoration/preparation interstitials, basic/foreign pages and wrong stage-guide indices.
- Compiled preview localhost:5188: **9** guest stage/kana/shop reloads, held hashed JS/CSS, all frames background or original route; existing compiled last-page/edge suites also pass. `/root/nihongo-backups/normal-refresh-compiled.log`.
- Additional compiled real failure/never-settling assets: `/root/nihongo-tools/normal-refresh-stalled-assets.mjs` passed static fallback paint while **both CSS+JS remain held**, late stylesheet restoration with original matching media, removal of stale notice after recovery, and immediate reload notice when the main module fails. Test-first CSS-stall RED retained at `/root/nihongo-backups/normal-refresh-stalled-assets-red.log`. Putting the watchdog in body had been blocked by Vite's preceding stylesheet; the final watchdog is in head. A disabled-stylesheet experiment did not correctly recover the sheet; final code uses temporary non-matching media and verifies late recovery. This additional failure handling was followed by another full frozen canonical run, not only a targeted rerun.
- Build: **passed**; only existing large Firebase chunk warning. Final built main `dist/assets/index-nukSgtmh.js`, unchanged CSS `index-Gnc5FOHj.css`.
- `npm audit --omit=dev`: **0 vulnerabilities**. Built JS forbidden fixture/emulator/instrumentation marker scan passed.
- Freeze manifests before/after: **111 source/test/entry/rules files, 0 hash changes** during final E2E. Handover text is outside that freeze.
- `git diff --check`: passed. `git diff --exit-code -- docs firestore.rules src ':!src/main.js'`: passed. HEAD remains **3aafa0b**; only the two production entry/presentation files, three existing browser tests and this new handover differ. No Auth/store/rules/curriculum/data changes, no docs copy, no commit/push/deploy.

Re-run: `npm test`; `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`; `npm run build`; `npm audit --omit=dev`. For compiled checks, serve `dist` at localhost:5188, then run `/root/nihongo-tools/normal-refresh-compiled.mjs` and `/root/nihongo-tools/normal-refresh-stalled-assets.mjs`, plus existing last-page/edge suites with that APP_URL.

No formal owner Google login, real mobile/iPhone rendering, production deployment or personal two-device sync is claimed. Parent must review the actual diff and perform release independently.
