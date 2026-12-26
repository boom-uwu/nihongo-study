# Mobile header/navigation — LOCAL review candidate

Baseline HEAD: `9dffd75` (unchanged). Repository: `/root/nihongo-study`.
No commit, push, docs copy, deployment, cloud/rules/schema or production account write performed.

## Behavior
- <=760px: one existing `.account-area` is reparented beside 日和; no duplicate topbar Auth controls. Desktop resize moves it back.
- Collapsed mobile exposes exactly 學習 / 文字 / 模擬測驗 plus original SVG hamburger. Expand reveals 寶石小店 / 更多 / 個人檔案. aria-expanded/aria-controls, keyboard activation, Escape focus restoration, and in-memory disclosure persistence across renders.
- Only exact ready/online/no-pending/no-unsaved/no-vocabulary-error `已同步・雲端已確認` band is hidden on mobile. Guest privacy, loading, offline, pending saving, unconfirmed snapshots and error messages stay visible. Desktop status/account layout unchanged.
- Latest user correction applied: 旅行表達 nav entry removed at ALL widths. Phrase source, advanced view, placement phrase questions and TTS remain unchanged. No English Test.
- Existing logout confirmation and quiz navigation/save guards unchanged. Selection/check/continue/speech regression passes.

## Exact repository file set
Modified:
- `src/main.js`
- `src/style.css`
- `package.json`
- `tests/browser.mjs`
- `tests/course-browser.mjs`
- `tests/declutter-browser.mjs`
- `tests/kana-chart-browser.mjs`
- `tests/right-rail-browser.mjs`
Added:
- `tests/mobile-header-browser.mjs`
- `tests/mobile-header-account-browser.mjs`
- `tests/navigation-helper.mjs`

Existing tests only expand the actual disclosure before secondary clicks and remove travel-nav expectations. No force-click or relaxed quiz/auth assertions.

## TDD and final execution
Expected UI RED failures recorded before corresponding implementation:
- `/root/nihongo-tools/mobile-header-red-row.log`: brand/account not on same row.
- `/root/nihongo-tools/mobile-header-red-nav.log`: too many collapsed primary tabs (including travel).
- `/root/nihongo-tools/mobile-header-red-status.log`: normal confirmed band remained visible.

Final commands passed:
- `npm test`: 80 passed / 0 failed.
- `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`: complete canonical chain exit 0, including new header/account suites, 21 quiz-selection scenarios, option speech, 100 mixed answers, auth lifecycle, logout guards, avatars, More export and audio regression.
- `npm run build`: passes; existing Firebase 707.11 kB chunk warning remains.
- `npm audit --omit=dev`: 0 vulnerabilities.
- `git diff --check`; `node --check` for main/new tests; protected file/directory `git diff --exit-code`: pass.
- Production JS fixture scan: no demo-nihongo-rules/demo-api-key/emulator-only-study-test-123/questHarness/courseHarness strings.
- Compiled `/nihongo-study/` localhost preview: `tests/mobile-header-browser.mjs` and `tests/app-icons-browser.mjs` pass.
- Independent HEAD baseline comparison: exact unchanged desktop/tablet brand, topbar, account group/button/avatar, status, bottom profile, main and right-rail bboxes at 761/768/1024/1100/1440. Nav item list intentionally differs by travel removal. Script: `/root/nihongo-tools/mobile-header-desktop-baseline.mjs`.

Logs: `/root/nihongo-tools/mobile-header-{unit,e2e,build,audit}.log`.
Backup: `/root/nihongo-backups/mobile-header-9dffd75-source.tar.gz`.

## Evidence
Directory: `/root/nihongo-tools/mobile-header-evidence/`.
- `guest-collapsed-{320,390,760}.png`, `guest-expanded-{320,390,760}.png`.
- `account-collapsed-{320,390,760}.png`, `account-expanded-{320,390,760}.png`.
- `account-saving-{320,390,760}.png`, `account-error-{320,390,760}.png` (header visible; scrolled to top).
- `desktop-{761,768,1024,1100,1440}.png`, `account-desktop-{761,768,1024,1100,1440}.png`.
- `geometry.json`, `desktop-baseline-geometry.json`.
- `compiled/`: same guest UI acceptance against final compiled artifact.
- `icons/`: final compiled metadata/opaque PNG/safety-padding smoke.

Account screenshots/tests are isolated SDK-boundary UI fixtures, NOT official Google login or real device/cloud-sync acceptance. No emulator/rules suites were rerun because cloud/rules are untouched. Subjective voice/audio quality is not certified by dispatch tests.

## Operations / review boundary
- Existing shared dev server 5175 reused and left running.
- Only owned temporary baseline Vite5190 and compiled static preview5189 were started; both stopped, ports verified not listening.
- `dist/` is current locally; private baseline/preview/evidence stay outside repo. `docs/`, `public/`, package lock, cloud/game/vocabulary/speech/FX modules and firestore.rules are unchanged.
- Visual review: no new hero, palette, gradients or decoration; original dark vocabulary retained. Header/tab/menu fits at320; panel actions >=44px. One early pointer interception by the full-width nav was caught by real click testing and fixed with explicit toggle stacking. Resize/offline tests wait for the real DOM/network event instead of racing it.
- Parent independent review remains before any release. No release authorization is implied.
