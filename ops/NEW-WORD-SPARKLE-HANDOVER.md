# New-word double sparkle — LOCAL ONLY

## Baseline and authorization

- Repository `/root/nihongo-study`, clean initial tree at `ef4f1ff` (rounded new-word tooltip / word-separated romaji). HEAD remains `ef4f1ff`; no staging, commit, push, docs copy, deployment, rules release, cloud data write, or other-project changes.
- User reference `/root/.hermes/cache/images/img_4f40a005ebe2.jpg`: accent on largest purple おおきい, not the smaller 常見寫法/romaji. Implemented original generic four-point geometry, **not** a Genshin asset or traced/downloaded artwork.
- Before first repository write: root-only `/root/nihongo-backups/new-word-sparkle-before.tar.gz` (0600), directory `/root/nihongo-backups` (0700). Includes source/tests/package/ops/rules/contract. Cloud backup unnecessary for CSS-only production change; no cloud operations performed.

## Exact changed files

1. `src/stages.css`: **only production file changed**, eleven added lines.
2. `tests/new-word-sparkle-browser.mjs`: new focused Playwright regression.
3. `package.json`: prepend focused regression to existing canonical `test:e2e`; original commands retained.
4. `ops/NEW-WORD-SPARKLE-HANDOVER.md`: this handover.

`dist/` rebuilt locally and remains ignored. `docs/`, `public/`, all JS renderers, new-word eligibility/IDs, curriculum, canonical answers/romaji, TTS, tooltip controller, grading, progress/ledgers, cloud modules, and `firestore.rules` are byte-identical to baseline.

## Implementation

- Empty `::before` and `::after` silhouettes on existing `.stage-new-word[data-word-id]`; original eight-vertex polygon describes a four-point sparkle. Large **14×16 px**, small **6×7 px**, companion diagonally lower-left. Both use `background:currentColor` and `pointer-events:none`.
- Scope: largest first Japanese paragraph in each primer `.stage-word`, plus actual lexical spans in quiz `.quiz-symbol`, `.quiz-options`, `.stage-token-bank`, and `.stage-bank-slots` (including fixed Japanese prefix where applicable).
- No marker on visible 新字 legend, supporting 常見寫法/kana repetitions, romanization, Chinese translation, teaching/scaffold prose, or checked feedback. Replays already omit actual new-word spans, so receive no marker.
- Reserved **22px left gutter per lexical span**, inline-block with max-width/anywhere wrapping, keeps both silhouettes clear of Japanese text and avoids overlap between adjacent new-word IDs. No extra top/left negative card bleed. Marker upper edge is 5px above the span, within existing card/button padding.
- Existing dashed purple underline and theme colors remain: dark `rgb(207,171,255)`, light `rgb(118,54,165)`. Checked answer colors still follow existing green/red cascade; marker inherits whatever the actual lexical text color is at that state.
- No DOM/SVG/Unicode star text, external asset or network fetch. Empty generated content contributes no copied/spoken/accessible word text and creates no Tab stop. Existing word span remains tooltip anchor; no JS events, tap interception or additional selection step introduced.

## TDD and focused checks

- RED `/root/nihongo-tools/sparkle-red.log`: actual primer browser assertion failed because pseudo-element content was `none`, expected empty decorative content. Production CSS added only after observing this failure.
- GREEN `/root/nihongo-tools/sparkle-green.log`: 1440/390/320 all pass. During test development, a direct DOM light-theme fixture reset to the stored dark preference after a real tap/render; test now explicitly reapplies its theme before the selected-bank geometry measurement. Product theme behavior was not changed.
- Browser measures computed generated shape sizes, exact polygon vertex count, same text/marker color, true span/text-range geometry and clipping ancestors; verifies large/small relative position and nonintersection with own/other Japanese words. Empty content, no children/extra focus stops, no viewport overflow.
- Both themes: prominent primer, Japanese MC prompt, word-bank tokens; dark Japanese options and light selected bank. Separate layout-only fixtures temporarily place two **actual rendered** new-word ID spans in one choice and one bank token, check pairwise bounds, then restore before actual interactions. No fake source curriculum or answer IDs.
- Negative assertions: legend/supporting small spelling/replay no sparkle; actual completed lesson UI loses new-word spans. Real one-tap choice/one-tap bank pick/remove retain selected/check/continue contract, rounded tooltip and exact existing Japanese speech dispatch.
- Existing tooltip regression also passes real hover/keyboard Tab/touch, Escape/outside, singleton/render cleanup, no native title or nested Tab stops. Speech spy proves dispatch strings, not audible quality or actual Google synchronization.

## Final verification

Source/tests/package frozen during full canonical and compiled verification. `/root/nihongo-tools/sparkle-frozen-manifest.json`: **103 files, zero changed** at final check.

- `npm test`: **116/116 pass**, zero failed/skipped — `/root/nihongo-tools/sparkle-unit-final.log`.
- `APP_URL=http://127.0.0.1:5175 npm run test:e2e`: **exit 0**, full original canonical plus sparkle regression — `/root/nihongo-tools/sparkle-canonical-final.log`. Includes 50 lessons/500 real checked answer paths, stage guards, old tooltip/romaji, 21 selection/check/continue scenarios, mobile/header/account boundary, mixed100, kana, avatar, daily/makeup, TTS and interaction sound. No existing assertions relaxed or force-click bypasses.
- `npm run build`: **exit 0** — `/root/nihongo-tools/sparkle-build-final.log`. Existing Firebase >700kB advisory remains.
- `npm audit --omit=dev`: **0 vulnerabilities**, exit 0 — `/root/nihongo-tools/sparkle-audit-final.log`.
- Compiled preview `http://127.0.0.1:5184`: sparkle and existing tooltip scripts both **exit 0**, all three widths — `/root/nihongo-tools/sparkle-compiled-final.log`. Browser runs serially after canonical. Own preview process stopped and port closure verified; existing 5175/5177/5178 servers untouched.
- `node --check tests/new-word-sparkle-browser.mjs`: pass. `git diff --check`: clean; index empty.
- Final tracked-diff allowlist before handover was exactly `package.json`, `src/stages.css`; only untracked file was new focused test. This handover is the sole later addition. Protected paths unchanged by exact Git diff; no production JS change at all.
- Compiled assets scan: no `demo-nihongo-rules`, `demo-api-key`, `emulator-only`, `emulator-harness` strings.

## Parent verification

- Parent reran all 116 unit tests, full canonical E2E, build, audit (0 vulnerabilities), diff check, and compiled sparkle regression at 320/390/1440; all exit 0.
- Parent visually inspected `primer-dark-390.png`: double same-purple sparkle at large word top-left; no overlap/cutoff. Protected JS/data/rules/public exact diff is empty.
- Independent final review is separate; no release status inferred from these local checks.

## Evidence

`/root/nihongo-tools/new-word-sparkle-evidence/`:

- **12 compiled screenshots**, `primer-{dark,light}-{1440,390}.png`, `question-{dark,light}-{1440,390}.png`, `bank-{dark,light}-{1440,390}.png`.
- `geometry.json`: **36 measurement batches**, compiled 320/390/1440, both themes and layout fixtures.
- Visual inspection of mobile primer/bank and desktop light question confirmed two visible four-point silhouettes, smaller lower-left companion, no Japanese overlap/card clipping, no legend sparkle. Mobile bank naturally wraps into two rows. The pre-existing temporary tooltip can overlay supporting text until dismissed; this is unchanged and covered by Escape/outside tests.

Evidence uses isolated guest localStorage with five completed lessons to reach おおきい; it is not real account progress. No formal Google sign-in/sync or audible voice-quality claim. Parent must independently review this exact local diff before any separately authorized publication.
