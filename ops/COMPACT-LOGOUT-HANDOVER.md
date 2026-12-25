# Compact counters / logout confirmation (local review candidate)

- Baseline `093bd63252aba05992c09b3ff7f718aeff7ec1ba`; no commit, push, docs copy or deployment. Backup: `/root/nihongo-backups/compact-logout-093bd63-before.tar.gz`.
- Supersedes only the counters' visible-label description in RIGHT-RAIL-HANDOVER: `.rail-totals` now has two horizontal original inline SVG + number groups (orange flame/warm number, cyan gem/blue number). No visible label/unit/subtext. Semantic labels/titles remain; guest/unconfirmed accessible text does not claim confirmation. Existing real railState/gameView values and guest `—` stay unchanged. Rest of rail, calendar/shop 寶石 text and layout retained.
- Shared logout handler (topbar/More) always asks native `確定要登出嗎？`. Unsaved vocabulary replaces the basic question with the existing discard/export warning plus confirmation; pending cloud writes retain their stricter secondary confirmation. Cancel does not navigate, reset quiz or discard avatar draft. Completion/saving guard and Google login/provider are unchanged.
- Production edits: `src/main.js`, `src/style.css`. Tests: expanded `tests/right-rail-browser.mjs`, added `tests/logout-browser.mjs`; `package.json` includes the latter in canonical E2E. No dependencies, cloud stores, game logic, speech/audio, schema/rules or docs edits.

## Verification

All passed against final source, using existing Vite on `127.0.0.1:5175` (left running):

```sh
npm test                         # 60 passed
npm run build                    # passes; existing 707.11 kB Firebase chunk warning
npm audit --omit=dev              # 0 vulnerabilities
APP_URL=http://127.0.0.1:5175/ RAIL_EVIDENCE=/root/nihongo-tools/compact-logout-evidence npm run test:e2e
```

- TDD RED logs: `rail-red.log` rejects old visible labels; `logout-red.log` rejects missing confirmation for both entries; `aria-red.log` rejects guest confirmation claim. Final canonical log `e2e.log` includes nine new logout/metric SDK-boundary tests, original 3 Auth lifecycle tests, daily/makeup transactions, 100-answer mixed10, More/export, 320–1440px/short layout, real AudioContext/mute and Japanese TTS-dispatch regressions.
- New logout tests stub only Firebase SDK imports. Real UI, cloud.js and stores run; Auth signOut calls are counted at SDK boundary. Both entries dismiss/accept actual native Playwright dialogs; canceled avatar drafts and unsaved-vocabulary answered quizzes remain; pending warning cancel/accept and completing-daily guard are exercised. Both login entries have zero dialogs. Seeded server-confirmed game values remain 2/100 then 3/200; cache snapshot cannot replace confirmed game; offline shows `—`.
- Evidence `/root/nihongo-tools/compact-logout-evidence/`: `unit.log`, `build.log`, `audit.log`, `e2e.log`; `learning-{320,390,768,1024,1280,1440}.png`, `geometry.json`, `compact-account-{desktop,mobile}.png`, `more-*.png`, `short-desktop.png`; `logout-{topbar,more}-cancelled-draft.png`, `logout-{topbar,more}-dialogs.json`, `unsaved-{topbar,more}-dialogs.json`.
- Screenshot review: icon/value pairs legible, aligned and unclipped on desktop/390px; no visible labels restored. Native browser confirmation is verified via actual dialog type/message/accept/dismiss events, not a fake DOM modal; page screenshots show the preserved draft after dismiss, not native browser chrome.
- `git diff --check` and protected-path diff clean. Production JS scan: no emulator IDs/keys or UI fixture markers. Generated `dist/` is local only. Auth SDK fixtures are not formal Google login/device-sync acceptance; no cloud/schema/rules changes or writes were needed. Parent independent review/deploy remains outstanding.
