# New-word tooltip + word-separated romaji — LOCAL ONLY

## Scope and baseline

- Repository `/root/nihongo-study`; starting HEAD `fe31fe0`, clean working tree. No commit, push, docs copy, Firebase/rules publish, production data write, or other-project work.
- Read current five-lessons handover plus cloud/daily/game contracts before editing. Existing five-lessons handover contains historical pre-publication statements; Git HEAD is authoritative.
- Pre-edit source/tests/package/ops archive: `/root/nihongo-backups/new-word-tooltip-before.tar.gz` (0600), directory 0700. No cloud backup/write was needed for this strictly presentation-only change.
- Later clarified user requirement is **word separation**, e.g. `gohan--o--kudasai`, never per-kana `go--ha--n` or `o--o--ki--i`.

## Implementation

- `src/new-word-tooltip.js` (new): single text-only body portal with `role=tooltip`; dynamic `aria-describedby` on lexical span or existing interactive parent. Standalone lexical spans get `tabindex=0`; spans inside buttons/links/summary never receive an additional tab stop or button role. Existing parent choice/token click handlers and speech remain responsible for their original action.
- Hover and actual Tab focus open; Escape/outside close; scroll repositions within viewport or closes when anchor leaves view; resize closes. Every app render removes stale portal/descriptions and prepares the new standalone spans. At most one portal exists.
- Touch does not preventDefault or stop propagation: original single tap selects/pronounces; a requestAnimationFrame re-finds the corresponding controlled word ID after synchronous selection re-render and opens its tooltip. Moving a bank token and removing it still take one tap each.
- `src/stage-lesson-progress.js`: only renderer attribute changed, native title → escaped `data-new-word-tooltip="新字：…"`. Explicit IDs, longest lexical matching, aria labels, escaping and new-word eligibility unchanged. No correctness-specific tooltip behavior.
- `src/stages-view.js`: removed redundant native title from visible new-word legend. All stage romaji presentation fields use escaped `displayRomaji`: primer, example, scaffold, teaching tokens/examples, MC reading, bank-token readings, and correct/incorrect feedback. Japanese, option values, IDs, speech and grading inputs are unchanged.
- `src/stages.css`: tooltip radius 14px, padding 8px 12px, 2px `var(--lime)` border matching selected lesson tabs, theme surface/ink, subtle shadow, fixed positioning with viewport clamp. Original purple/dashed underline retained. Long separated readings can wrap without horizontal overflow.
- `src/romaji-display.js` (new): pure **presentation** formatter uses existing curriculum-authored Latin word/grammar boundaries. Inspection found stage sentence romaji already separates `suki desu`, `kirei na`, particles `wa/o`, and other phrase tokens; no reconstruction/transliteration is introduced. Single lexical compounds remain whole; `ohayou gozaimasu` → `ohayou--gozaimasu`. Punctuation and paired-context ` / ` separators stay intact. Canonical records are not rewritten.
- `src/main.js`: tooltip refresh at render boundary; shared formatter on ordinary travel phrase and mixed-vocabulary displayed readings/feedback only. Kana/romaji answer-option strings and data-answer selectors untouched.

## Exact changed files

Source: `src/main.js`, `src/stage-lesson-progress.js`, `src/stages-view.js`, `src/stages.css`, new `src/new-word-tooltip.js`, new `src/romaji-display.js`.

Tests/config: `package.json`, `tests/stage-lesson-progress.test.js`, `tests/stages-browser.mjs`, `tests/browser.mjs`, `tests/course-browser.mjs`, `tests/mixed-browser.mjs`, `tests/mixed-all-rows-browser.mjs`, new `tests/new-word-tooltip-browser.mjs`, new `tests/romaji-display.test.js`, new `tests/romaji-display-browser.mjs`.

Documentation: this file only. `dist/` rebuilt locally (ignored); **docs remains untouched**.

## TDD and evidence

- Tooltip RED: `/root/nihongo-tools/tooltip-red-unit.log` failed on old native title vs required exact tooltip meaning + aria label; `tooltip-red-browser.log` failed because real hover had no role=tooltip.
- Romaji RED: `romaji-red-unit.log` recorded missing formatter module; pure formatter then passed. `romaji-red-browser.log` failed on actual `gohan o kudasai` vs required `gohan--o--kudasai`; UI integration then passed.
- Focused browser tests cover 1440/390/320, true pointer hover, real Tab progression, Escape/outside, touch, dark/light, exact tooltip text, no native title/duplicate, aria-describedby, singleton, viewport edges, scroll/resize, rerender cleanup, both MC options marked, no nested focus stops, single-tap choice and bank insertion/removal, TTS dispatch unchanged, check/continue and original feedback colors.
- Formatter tests cover requested sentence examples, single-word stability, greeting boundaries, punctuation/context separation, whitespace, and nonmutation across all 50 generated lessons/quizzes.
- Romaji browser tests exercise true primer/example/teaching/MC/checked feedback, single-word mizu, greeting ohayou--gozaimasu, green/red feedback, no pre-check full bank reading, Japanese speech dispatch, 320/390/1440 bounds.
- Existing mixed/course/daily browser assertions now compare the explicit display formatter, retaining exact values rather than deleting reading assertions. Existing purple/dashed style and renderer-ID/escaping checks remain.
- First canonical run was intentionally stopped when the user added the clarified romaji requirement; it is **not** claimed as final verification. Final frozen-source run recorded separately below.

### Screenshots (isolated guest fixtures, NOT real account progress)

`/root/nihongo-tools/new-word-tooltip-evidence/`:
- `ookii-{1440,390,320}.png` and `ookii-light-{1440,390,320}.png`: actual unit 2 / lesson 1 おおきい tooltip `新字：大的`. Fixture seeds five completed lessons only in isolated browser localStorage so this primer is reachable; not a claim of real learning progress.
- `romaji-pattern-{1440,390,320}.png`, `romaji-correct-{1440,390,320}.png`, `romaji-wrong-{1440,390,320}.png`.
- Visual inspection confirmed round lime frame matching the selected lesson, readable tooltip and no clipped box. Like the former native popup, the temporary overlay can cover supporting text beneath the word; Escape/outside dismisses it. Checked feedback at 390 wraps `gohan--desu` across a line while preserving literal double-hyphen text.

## Verification status

- `npm test`: **116/116 pass**, zero fail (`tooltip-unit-final.log`).
- `APP_URL=http://127.0.0.1:5175 npm run test:e2e`: **exit 0**, full canonical suite after both features; log `tooltip-canonical-final.log`. Includes actual 50 lessons / 500 checked answers, original selection/check/continue, mixed100, kana, guest/account boundary, avatar, header/navigation, right rail, daily/makeup, TTS and interaction sound regressions. No assertions bypassed with force clicks.
- `npm run build`: **exit 0** (`tooltip-build-final.log`); existing Firebase chunk >700kB advisory remains, not a build failure.
- `npm audit --omit=dev`: **0 vulnerabilities** (`tooltip-audit-final.log`).
- Compiled preview `http://127.0.0.1:5183`: both new browser scripts **exit 0**, all three widths (`tooltip-compiled-final.log`); final tooltip/romaji screenshots refreshed from compiled output. This was our own preview process, stopped after verification; existing 5175/5177/5178 processes were not modified.
- Source/tests/package frozen manifest `/root/nihongo-tools/tooltip-frozen-manifest.json`: **102 files, 0 changed** across final canonical + compiled verification.
- `git diff --check`: clean; staged diff empty; HEAD still `fe31fe0`. Protected paths `docs/`, `public/`, `firestore.rules`, cloud modules, `stage-lessons.js`, `stage-bank.js`, `core.js`, game/vocabulary data all unchanged. All tracked changes match the exact allowlist above. Build fixture scan found no demo/emulator/harness strings.
- Root-only backup verified mode 0600, parent directory 0700. Logs/evidence are outside public repo. No release action performed.

## Boundaries

No Firebase schema/rules/data, curriculum IDs/order/content, stored romaji, TTS payload, grading, ledger or progress migration changes. No actual Google login/sync or audible voice-quality claim. Parent performs independent review and any separately authorized release; this handover does not authorize publication.
