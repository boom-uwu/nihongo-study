# Example-word romanization

Course mnemonic cards show the full example word's romanization immediately below the Japanese example and above its Chinese meaning. First row: あめ/ame, いぬ/inu, うみ/umi, えき/eki, おに/oni. All46 examples have explicit readings in src/course.js (`wordRomaji`); the particle example みずを のむ uses `mizu o nomu`, not `wo` pronunciation.

Shown with 標註讀音 on and 羅馬拼音 selected; hidden when reading hints are off or 日語假名 is selected. Existing per-kana readings, word speech, sequential progression, quizzes, daily/makeup, cloud schema and rules remain unchanged. No quiz pre-answer audio or answer hints added.

Verified failing-before/passing-after unit and real-browser assertions; 33 unit tests, both e2e journeys, build, audit0 and whitespace checks pass. /root/nihongo-tools/word-romaji-check.cjs checks vertical position under Japanese words, desktop/mobile, toggle hide/restore and page errors; screenshots in word-romaji-evidence. Backup before edit: /root/nihongo-backups/before-word-romaji-20261225T165147Z.tar.gz. Parent owns release and public readback.
