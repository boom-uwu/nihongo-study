# Last page on refresh — LOCAL ONLY candidate

Baseline: clean `19f430c`. No commit, push, docs copy, deploy, rules or production data operation. Parent independent review is required before release.

## Preference schema

Only `localStorage` keys `nihongo-last-page-v1:guest` and `nihongo-last-page-v1:uid:${encodeURIComponent(actualAuthUID)}`. UID is an opaque owner namespace, not email/name/token. No last-known UID pointer is needed: **account keys are never read until actual Auth supplies that UID**. The initial guest may display its own remembered page while authentication initializes, never an unconfirmed account page.

Exact normalized records (extra input fields are discarded):

- All: `{version:1,tab}`; tab is exactly `basic|kana|stages|daily|advanced|exam|shop|profile|settings|help`.
- Kana additionally: `script:hiragana|katakana`, `group:basic|voiced|contracted`, `review:boolean`. Main chart still displays all groups; review preserves its existing group filter.
- Stages additionally: `stagePage:overview|path|guide`. Guide additionally has `stageLesson:integer 0..49`, `stageUnit:floor(stageLesson/5)` (0..9), derived rather than trusted.

Unknown versions/tabs, broken JSON, invalid lesson indices or paths fall back to basic / stage overview. There is no arbitrary HTML/URL, location/hash routing or external deep link. No PII, answers, drafts, overlay state, photos, loading/error text or scroll position is serialized. `more` is explicitly not a destination.

## Identity and loading flow

`navigation.js` is a pure validator plus exception-safe injected-storage reader/writer. It serializes only an allowlisted normalized projection, suppressing redundant writes.

`cloud.js` adds `authResolved` metadata to its existing emit; it becomes true on actual `onAuthStateChanged`. It does not change reset or subscription behavior. In particular the initial null callback still only emits and does not reset a guest quiz/avatar draft. The existing game-store initialization/read transaction remains unchanged; navigation never invokes it.

At boot main reads guest route for presentation. No navigation writes occur before Auth resolves (or configuration is unavailable and guest-only mode is entered). On a real reset/account switch/logout main loads **only the new actual owner's record** after state has changed. Missing record means default basic, not a copy of the previous identity. No guest→account or A→B merging. Initial null preserves actions taken while Auth was loading.

An account guide restore first shows the safe stage path, retaining the requested guide in memory without overwriting storage. Only `stagesReady` for the current owner allows checking the guide against `completedLessons`. A locked/invalid guide falls back to path. Existing cloud epoch/stop fences protect stale callbacks. Explicit navigation away cancels the pending restore. No fake unlock or progress write occurs.

## Quiz / transient state

Rendering saves the accepted current destination, not a proposed click. A rejected quiz-leave confirmation cannot save the proposed destination. More/navigation disclosure/avatar dialogs are not saved. Profile remains the real selected profile destination.

During a stage quiz the normalized destination is that lesson's guide, including at its confirmed final result. Reload discards the draft/result and rechecks the guide against existing confirmed progress. The other quiz types return to their containing current page. No automatic practice restart, answer replay, login, TTS or completion/transaction call is added. No extra notice was added to avoid UI clutter. Already checked ordinary answers retain their existing progress semantics; this change neither clears nor replays them.

Limitations: preference is per browser/origin, not cloud synced; storage disabled/quota errors mean navigation still works but cannot be remembered. It does not restore scroll, open details, focused field, unsaved settings/avatar edits, placement overlay, quiz draft or exact basic-course row. First visitor remains basic plus existing onboarding. Account errors that never confirm stage progress retain a safe path and the pending desired guide without unlocking it. This is not an offline router/PWA.

## Tests / evidence

- TDD RED: `node --test tests/navigation.test.js` failed missing module; `node tests/last-page-browser.mjs` failed kana refresh returning basic on baseline. Then both passed with implementation.
- `tests/navigation.test.js`: allowlist, hostile/corrupt/version/lesson bounds, owner namespace and failure handling, confirmed-prefix gating.
- `tests/last-page-browser.mjs`: actual UI 1440/390/320, all currently reachable destination tabs; stage unit 2 guide before/after; kana script before/after; collapsed mobile retains three primary buttons; More not restored; canceled navigation and quiz reload; unchanged stage progress and no automatic TTS.
- `tests/last-page-auth-browser.mjs`: real production cloud.js/store code with Firebase SDK-boundary fixture, deliberately delayed first Auth callback; no preauth account lookup/clobber; pending guide awaits two owner stage documents; confirmed locked fallback; A→B→guest isolation; no document writes. Existing game initialization transactions read an already-existing fixture document; these are not represented as navigation-triggered writes.
- `tests/last-page-edge-browser.mjs`: retained advanced/review script+group; stage overview/path; malformed records; real ten-answer final lesson result followed by refresh and unchanged non-navigation storage; blocked navigation reads/quota writes still permit navigation and safe basic fallback.
- Existing `tests/initial-guest-auth-browser.mjs` and canonical suite retain initial-null draft/quiz lifecycle assertions. `stages-guards-browser.mjs` fixture now explicitly supplies resolved Auth metadata and navigates to stages after switching to an unseen identity (whose route correctly defaults to basic); all lock/race/count assertions remain intact. `option-speech-browser.mjs` now deterministically resolves guest-only configuration before taking its unchanged whole-storage selection snapshot, avoiding an unrelated late Auth/configuration preference-write race.
- Run `npm test`, `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`, `node tests/last-page-edge-browser.mjs`, `npm run build`, `npm audit --omit=dev`. Exact outcomes recorded below after execution.

Screenshots: `/root/nihongo-tools/last-page-evidence/{stage,kana}-{1440,390,320}-{before,after}.png`. These use isolated guest fixtures, not production account progress. SDK-boundary tests are not formal Google or real Firestore acceptance. No production writes or formal account login were performed.

Backup before writes: `/root/nihongo-backups/last-page-before.tar.gz`, mode 0600 under root-only 0700 directory. Includes baseline src/tests/ops/package manifests/rules. Full canonical log: `/root/nihongo-backups/last-page-e2e.log`.

## Recorded verification

- Unit: 119 passed, zero failures.
- Build: passed; existing Firebase chunk-size warning only.
- Production dependency audit: zero vulnerabilities.
- Full frozen canonical `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`: passed, exit 0; final complete log `/root/nihongo-backups/last-page-e2e.log` (all original journeys plus all three last-page browser files). Earlier runs exposed two obsolete fixture assumptions; changes are documented above and original safety assertions retained.
- Compiled production dist at localhost:5182: `last-page-browser.mjs` and `last-page-edge-browser.mjs` both passed, including all three viewport widths and final-stage refresh. SDK-boundary Auth test remains dev-only by design. Compiled captures: `/root/nihongo-tools/last-page-compiled-evidence/`.
- `git diff --check`: passed. Protected tracked paths (`docs`, rules, game/progress/curriculum/stage-store/vocabulary files) unchanged. Compiled JS scan found no demo emulator, SDK fixture or test callback markers.
- Source remains local/uncommitted on `19f430c`; dist is generated locally only. No formal Google acceptance, production writes or deployment claimed.
