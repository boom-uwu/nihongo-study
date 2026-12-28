# Actual Japanese text centering — combined LOCAL candidate

## Actual current state

The actual Japanese **text-node DOM Range bounds**, not the speaker+word wrapper, are centered at the quiz card’s horizontal content midpoint. Speaker remains left, at least 44×44px; 12px track gap and retained 22px sparkle gutter keep it separate. Long greetings wrap without font shrink or overflow at 320/390px. Romaji intentionally remains left-aligned.

**This tree now also implements cumulative composition and first-visible-question-only new-word marking.** The old centering-only / proposal-only statements are superseded. Read `ops/CUMULATIVE-STAGE-PRACTICE-HANDOVER.md` for the combined implementation, strict bounded-key completion guard, exact identity preservation, resume fixes, and current verification. No commit/push/docs copy/deploy has occurred; parent review/publication remain pending.

## CSS and regression coverage

- `src/stages.css`: scoped `.stage-question-prompt` grid `44px minmax(0,max-content) 44px`, 12px gaps. Equal right rail balances the left audio control; lexical span `padding-right:22px` balances the pre-existing left sparkle gutter. Mobile wrapping remains enabled.
- `tests/new-word-tooltip-browser.mjs`: actual text-node Range center versus panel **content** center, <=1px tolerance; >=44px left audio target, separation, vertical alignment, no document/control/text overflow. Adjective and long-greeting prompt at 1440/390/320, greeting in dark/light; existing hover/Tab/touch, generic quiz tooltip, study meaning, icon speech and missing Japanese voice assertions retained.
- Cumulative bank question containment and first-question/later-plain markings are additionally covered by `tests/cumulative-lessons-browser.mjs` at all three widths. Bank questions have no separate question speaker or pre-check complete ordered reading.
- TTS payload and handler, underlying canonical romaji/answers, rules/cloud/rewards and global layouts are not changed by this CSS slice. Combined curricular source changes are explicitly listed in the cumulative handover.

## Historical RED and backup

Original HEAD: `15ca7aec63586db7d78a0ee67120c608dbda6a1e`.

- Original root-only backup `/root/nihongo-backups/quiz-word-center-before-15ca7ae.tar.gz`, SHA-256 `9aaf0e9ab30f8a673689668eab3686f458b88446ce7607186ecf2f13ddb33f05`.
- Original centering RED `/root/nihongo-tools/quiz-word-center-evidence/red.log`: actual adjective glyph center 713 versus panel content center 674, **39px** shifted. Balanced-grid GREEN fixed this.
- Resume backup, taken before touching the already dirty cumulative implementation: `/root/nihongo-backups/cumulative-resume-20261228-072742.tgz`, mode 0600 / directory 0700.

Historical 123-test centering-only results are **not** the final evidence for the expanded implementation. Current evidence root: `/root/nihongo-tools/cumulative-resume-evidence/`.

- `unit-final.log`: **129/129 pass**.
- `canonical-final.log`: full serial canonical E2E **exit 0** on frozen source/tests, including 50 all-wrong and 50 all-correct lesson traversals.
- `compiled-center.log`: **exit 0**, newly built `dist` on independent 5184 preview, real hover/Tab/touch/tooltip/audio checks at 320/390/1440. **9 DOM Range geometry cases, maximum center error 0px, minimum speaker width and height 44px, no horizontal overflow** (`compiled-geometry-summary.json`). The long greeting wraps naturally at narrow widths; both themes checked.
- `compiled-cumulative.log`: **exit 0**, 12 current+prior mixed-expression runs / 120 true checks; no pre-check ordered bank reading or pre-completion storage writes; first-question-only lexical styling and plain later bank/feedback.
- `compiled-boundaries.log`: **exit 0**, 9 responsive paired-expression repros with explicit 。 boundaries and no spanning prefixes. Actual full-page captures start at scroll top to avoid a screenshot stitching skip-link artifact.
- `compiled-correct50.log`: **exit 0**, additional compiled 50 lessons / 500 correct real checked answers.
- Build passes; production audit **0 vulnerabilities**; protected scan passes with **170 source/test/protected files frozen**, unchanged HEAD/index/docs/cloud/rules/game/lockfile.

Compiled entry: `dist/assets/index-CuSk6TbC.js`, CSS `dist/assets/index-CXWVKdtU.css`; `dist-manifest.json` records all 14 output-file hashes. Preview was stopped after testing; no pre-existing server was touched. Loaded compiled 320px word capture and recaptured paired-expression image: no unintended overlap/clipping, independent text center with left speaker and generic 新字, correct expression punctuation, plain later lexical tokens. The noun-phrase target and user-specified `--` romanization are intentional.

## Boundaries

Isolated guest fixtures unlock screenshot lessons only; they do not modify production progress or prove formal Google login/account sync. Chromium touch emulation is not physical iPhone/WebKit. Speech spies do not establish audible voice quality. No dist bytes were copied into docs or published.
