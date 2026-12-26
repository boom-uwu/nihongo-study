# Option click pronunciation

- Baseline bdc31d7. Backup `/root/nihongo-backups/before-option-speech-bdc31d7.tar.gz`.
- User now explicitly permits pre-check speech of the chosen option: romanization maps to Japanese kana, actual kana text is read directly; Chinese meaning options remain silent. This supersedes only the older no-option-speech rule, not check/continue grading boundaries.
- Runtime: `src/option-speech.js` + main selection handler; no cloud, core, game, rules or layout changes. Homophones ji/zu use the first canonical spelling; wo uses existing お/オ pronunciation. Wrong selections read their own sound, never the question's answer.
- Existing `speak` uses only Japanese voices and shows installation reminder if missing. Selection never grades or persists. Already-graded choices remain locked and synthetic duplicate events cannot trigger another utterance.
- RED: new browser expected option utterance timed out before runtime edit (1500ms). GREEN: clicked options match ja-JP utterance, Chinese choices remain silent, no pre-check writes/next; missing Japanese voice reminder preserves selected choice.
- `npm test`: 80 passed. Full canonical E2E passed, including 21 selection/check scenarios across 1440/390/320 and all-row 100 answers. Build passes (existing Firebase chunk warning), audit zero vulnerabilities, diff/protected-path audit clean.
- Tests spy on speech dispatch, not subjective listening quality or real Google synchronization. No production account writes or rules deployment.
