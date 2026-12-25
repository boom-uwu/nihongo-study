# Mixed10 入門練習交接

## 閘門與範圍

- 基線 HEAD：`c8df60ec187050a7f52c70060d951da7463495d8`。父代理已完成獨立教學／code review、歧義修正複審與完整回歸；正式規則已發布且exact readback通過。前端由同次Git commit的docs發布並驗Pages及公開bytes。
- 只修改 `/root/nihongo-study` 的 mixed practice／詞彙隔離紀錄與測試；新詞彙規則沿用原owner邊界，舊規則逐字保留。
- 未讀寫正式使用者文件；僅 read-only 查正式 rules release/ruleset 並備份。沒有 billing、Storage、新模型／API provider、runtime dictionary 或其他網站操作。
- 父代理教學審查找到看書／閱讀／看作干擾答案的歧義，已增加互斥語義群與600個固定種子回歸（先RED再GREEN），複審通過；「わたし は いく」中文改為「我會去」。原168個ID不變。
- 父代理另重跑53個原單元、完整規則模擬器及混合10行100答；額外測試數量以最終執行輸出為準。
- 最新需求取代舊「同一行重複10題」：**5字行 = 5字各一次＋5選義；3字行 = 3字各一次＋7選義**。課程／明確選行／每日／補簽共用 `createRowQuiz`。完整文字表的獨立測驗、錯題範圍、20題綜合測驗、探索與旅行工具保留原範圍。

## 已完成行為

- 前段假名只取當前行，每字一次，選項仍為同行讀音。作答前不顯示正確羅馬字、不給朗讀按鈕；答後原朗讀保留。
- 後段抽原創編寫的入門單字／短句，日文只顯示假名（短句詞間含空白），四選一中文意思。**ROMAJI 永遠顯示**，包括 `showReading=false`、annotation=kana。日文題目可作答前朗讀；答後顯示日文／ROMAJI／中文與正誤樣式。
- 每個實際答覆只計一次。全份結果以真實10答計分，另列假名與單字實際分數；單字錯題獨立列出，不進假名錯字區。
- 單字答對或答錯都只標記「已遇見／作答過」，**不是掌握／熟練**。從實際 encountered ledger 決定初次提示；題目生成／卡片聆聽不記詞彙。首次作答前即顯示「新單字」。本份測驗固定開始時的 new 狀態，不因答後重繪閃動。
- 同份不重複單字；以每身份／每行 recent IDs 避免相鄰重開抽到相同 **set**。即使 deterministic RNG，候選有剩餘時也換至少一詞。不承諾永久唯一。localStorage 不可用時當次抽樣正常，但重載後不能保證相鄰去重。
- 假名 attempts/correct/lastCorrect 只由真的假名答案更新。結果下一行除了原逐字 rowComplete，也要求本次假名全對；錯假名不能靠後面的單字答對抵銷，需另跑新一份。單字錯誤不影響假名解鎖。
- game algorithm、10真答門檻、每日獎勵 transaction、50補簽、changed=false 防重發與午夜不轉付費補簽 **不改**。
- 父代理回歸曾重現首次Auth(null)晚回應會清除訪客頭像草稿／答題；src/cloud.js已限制初次null只更新狀態，真正身份切換仍reset。tests/initial-guest-auth-browser.mjs延遲config的3項RED→GREEN回歸已納標準E2E。54單元及最終全部E2E／build／audit0通過。
- 原頭像模組、原飯糰／sidebar profile／nav icons、favicon/manifest、app name 都保留。CSS 僅新增 `.vocabulary-quiz` 限域樣式：ROMAJI、新詞標記、縮短題目空白。

## 詞庫與教學契約

`src/vocabulary.js`：**168筆**，全部可在10行清音學完後使用。`vocab-001` 至 `vocab-168` 是永久 explicit IDs，改中文／拼音不得換 ID；移除不可重用 ID。新增 ID 也要擴充 isolated rules allowlist 並重驗。

- 原創編寫／挑選常見日常詞與3個短句，沒有複製第三方詞典或從不明 API 抓詞，沒有固定46假名聯想卡，也沒有假例詞填數。
- 每字串的 **所有** 日文假名都必須屬於當行或以前的清音；不是只看第一個字或目標假名。濁音／拗音／小字／片假名皆不在候選。連助詞也要先學相應的寫出假名。
- 各行累積候選數（index 0–9）：`10, 25, 42, 59, 74, 93, 118, 130, 154, 168`，每行均至少 required+1。
- ASCII Hepburn（長音保留完整拼寫，如 ookii、kinou）；助詞 は/へ/を 對應 wa/e/o，短句羅馬字詞間分開。こんにちは 的 wa 作明確例外。單字可有多義，此庫每個假名拼寫只選一個常用義，不同同音義不重複加入選項池；色名名詞／形容詞與近義聲音詞不會互作誤導選項。不是完整詞典或JLPT級別宣告。

第一行完整候選：

| 日文 | ROMAJI | 中文 |
|---|---|---|
| あい | ai | 愛 |
| あお | ao | 藍色 |
| うえ | ue | 上面 |
| いえ | ie | 家 |
| あう | au | 見面 |
| いう | iu | 說 |
| いい | ii | 好的 |
| あおい | aoi | 藍色的 |
| おおい | ooi | 多的 |
| いいえ | iie | 不是 |

## 隔離資料／同步

唯一新增 Firestore collection：`users/{uid}/vocabulary/{wordId}`。

```js
{ version: 1, encountered: true, updatedAt: serverTimestamp() }
```

- 沿用 existing Auth callback、原指定 verified-email owner(uid)，不新增登入機制。owner 可 read/list 與 create；規則 exact keys、version int、encountered true、request.time、精確168筆 ID 範圍。update/delete 拒絕。
- 每次真單字答案後 transaction get；不存在才 create，已存在不改 timestamp。重答／跨裝置同時答同詞仍 idempotent。不寫入 `users/{uid}/progress`，沒有 vocabulary attempts/correct/mastery。
- snapshot 必須非 fromCache 且非 pendingWrites 才當成 confirmed ledger。帳號練習入口等待假名與詞彙初次 server snapshot，避免把尚未載入的詞假裝全部新。
- transaction 拒絕離線排程；await server ack 才成功。cloud pending／錯誤參與上方狀態；未確認詞維持在該 session 的 `vocabularyUnsaved`，結果可重試、匯出，離開與登出有未確認警告。不默默顯示 synced。
- Auth change 停舊 listener，cloud epoch＋main generation/UID 擋晚回應，reset 清 account session ledger。訪客 `nihongo-guest-vocabulary-v1` 只儲存 `{id:true}`；不自動合併帳號。account ledger不寫持久本機cache。
- 限制：失敗且尚未重試確認的帳號詞彙只在目前記憶體，強制關閉／確認登出會丟失；已提醒可匯出。未承諾離線同步佇列或匯入。已確認的紀錄可雙裝置/reload恢復。
- recent 選題 key：`nihongo-mixed-recent-v1:{uid|guest}:{rowIndex}`。只含非敏感選題 IDs，不是學習紀錄，不跨身份合併。
- owner私人自習紀錄，前端評題；規則不證明人類真的答過，也不提供防作弊／服務端語文評分。

### Export additive contract

原 `format/version/exportedAt/scope/cloudStatus/progress` 不變（version=1）。新增：

```js
vocabulary: {
 version: 1,
 encountered: { 'vocab-001': true },
 meaning: 'answered-at-least-once-not-mastery',
 syncStatus: 'guest-local' // or guest-memory-unsaved, loading, server-confirmed,
                         // unconfirmed, error, offline-cache
}
```

export 是目前 ledger subset，不含完整詞庫／照片，也沒有假complete欄位。account未確認的實答可匯出，但 status不冒充confirmed；Firestore的updatedAt未投射到前端此簡化匯出形狀。

## 備份／規則保留證明

- source/rules tar，0600：`/root/nihongo-backups/mixed-before-20261225T224019Z.tar.gz`。
- exact正式release/ruleset，0600：`/root/nihongo-backups/mixed-production-rules-before.json`。
- 修改前 `verify-rules.cjs` PASS 正式/local exact match。
- 修改後以程式移除唯一新 vocabulary block，剩餘bytes同時等於 `git show HEAD:firestore.rules` 與 exact正式備份。原規則 SHA-256：`26db18a6237c617c2579b034e2d6f01ba28c04da4f228b6dd7025172510e3bdd`。原owner／game／preferences／placement／avatar／progress規則逐字不動。
- 新詞庫由ordinal改explicit IDs前後序列化JSON雜湊完全相同：`a9cef9cbf21b3ccd6f4fa8bbccbc44cca87054717b81a4c2198615ed84d09ec0`。

## 實跑驗證與證據

RED→GREEN 已見：舊重複假名不符合 once-only；新cloud詞彙模組不存在；詞彙UI沒有ROMAJI；原rules拒絕新collection create；短句粒子拼音／分詞不一致；名詞形容詞誤導選項；compact卡片高度；離線失敗後beforeunload警告缺失。已修正並重跑，不以新規格修改測試去掩蓋舊功能回歸。

最終驗證全部 PASS：

- `npm test`：**53 tests**。
- `npm run build`：PASS，僅原Firebase chunk >700kB warning；`npm audit --omit=dev`：**0 vulnerabilities**。
- `APP_URL=http://127.0.0.1:5175 npm run test:e2e`：完整原 journeys/course/chart/avatar＋mixed guest＋all10rows。
  - 10行真100答＝46個假名各一次＋54選義答案；假名progress正好46 attempts，每字1次，單字全錯仍不污染假名。
  - 原每日9題離開、補簽9題離開、不全對仍簽到、失敗／重複不鼓勵、真扣50、午夜安全測試均保留，改以真正mixed題型作答。
  - 讀音關閉／kana偏好仍有單字ROMAJI、新詞beforeanswer、reload／不同相鄰set、kana錯誤須重跑、中文feedback／語音dispatch、320/390/1440無horizontal overflow。
- `tests/declutter-browser.mjs`：PASS profile/footer/More真匯出，不重加宣傳卡或重複入口。
- `npm run test:vocabulary:emulator`：PASS owner／未驗證／陌生／匿名／跨uid／extra欄位／timestamp／ID／update/delete拒絕；兩個真SDK contexts同步、transaction同詞競答／重播不改timestamp、不污染kana collection。
- 原 `/root/nihongo-tools/{rules.test.mjs,game-rules.test.mjs,game-integration.test.mjs}`：PASS 原學習／game規則與真SDK每日100防重發、50補簽與偏好同步。
- `npm run test:avatar:emulator`：PASS原頭像規則／雙SDK同步。
- `APP_URL=http://127.0.0.1:5177 npm run test:vocabulary:account`：PASS真Auth＋Firestore emulator兩browser contexts：實答才同步／reload／offline不假保存／progress無vocabID／guest不合併／logout-relogin隔離／未確認離開警告。
- 同5177 `npm run test:avatar:account`：PASS原照片／preset／reload／offline／guest隔離回歸。
- production dist fixture掃描 PASS：無demo project/API key/emulator password/harness。`git diff --check` PASS。

完整stdout：`/root/nihongo-tools/mixed-evidence/`，以 `final-canonical.log`、`final-account.log`、`emulator.log` 為主；另有單項log。

UI資料／圖片（本機測試，無私人照片）：
- `evidence/mixed-browser-results.json`
- `evidence/mixed-all-rows-results.json`（每行所有實答IDs、100答與46attempts）
- `evidence/mixed-word-mobile.png`、`evidence/mixed-result-mobile.png`
- 原 browser/course/chart/avatar/declutter 證據維持各測試原路徑。

界線：Speech spy僅證明ja-JP派送，不代替真聽音品質；emulator不代替本人正式Google互動／手機電腦同步。獨立教學／code review與正式本人驗收仍待父代理／使用者。

## 本機重跑

```sh
cd /root/nihongo-study
/root/nihongo-tools/node_modules/.bin/firebase emulators:start --only firestore,auth --project demo-nihongo-rules --config /root/nihongo-tools/ui-emulator.json
# 另一terminal；普通DEV如5175已被既有server使用，不另佔。
npm run dev -- --host 127.0.0.1 --port 5175 --strictPort
# 第三terminal
VITE_FIREBASE_EMULATORS=true npm run dev -- --host 127.0.0.1 --port 5177 --strictPort
python3 /root/nihongo-tools/setup-ui-emulator.py
npm test
npm run build
npm audit --omit=dev
APP_URL=http://127.0.0.1:5175 npm run test:e2e
npm run test:vocabulary:emulator
node /root/nihongo-tools/rules.test.mjs
node /root/nihongo-tools/game-rules.test.mjs
node /root/nihongo-tools/game-integration.test.mjs
npm run test:avatar:emulator
APP_URL=http://127.0.0.1:5177 npm run test:vocabulary:account
APP_URL=http://127.0.0.1:5177 npm run test:avatar:account
```

emulator測試串行跑，不要同時clear／改同一模擬DB。vocabulary-account測試明確限制localhost5177，會清已seed fixture UID的 **本機** progress/vocabulary，適合重跑；不指向正式API。

本次自啟的 Vite5177（managed proc_79cb205e69dc）與Auth/Firestore emulator（proc_f8aa1fd1e08b）已停止。ss已驗5177/18087/19099無listener。既有5175/PID699700未動。

## 發布及重驗命令（須先Review通過）

```sh
cd /root/nihongo-study
# 必須先重新確認正式 rules baseline，若已被別人更新就停下來重新整合，不盲蓋。
# 父代理獨立review後：
/root/nihongo-tools/node_modules/.bin/firebase deploy --only firestore:rules --project nihongo-study-38258
node /root/nihongo-tools/verify-rules.cjs
npm run build
# 依原發布流程把dist完整同步docs、保留.nojekyll；只stage本次已review路徑
# git diff --cached --check，限定commit/push，GH_CONFIG_DIR=/root/nihongo-tools/gh-auth
# 等Pages main/docs build成功，再全檔公開bytes驗證：
python3 /root/nihongo-tools/verify-public.py
```

順序重要：未發布新詞彙rules時，新前端帳號課程會等待／報詞彙讀取錯誤，而不假裝同步成功。不得把此行為當作可跳過rules測試。回滾前端不要刪除新詞彙文件或既有學習／game／avatar紀錄。

## 精確變更檔案

- Runtime：`src/course.js`、`src/core.js`、`src/main.js`、`src/cloud.js`、`src/style.css`；新增 `src/vocabulary.js`、`src/cloud-vocabulary.js`。
- Local候選規則／scripts：`firestore.rules`、`package.json`。
- 調整舊測試：`tests/course.test.js`、`tests/course-browser.mjs`、`tests/browser.mjs`（只把過時的10個同行重複答案改為mixed真答，未刪原驗收路徑）。
- 新測試：`tests/mixed.test.js`、`tests/vocabulary.test.js`、`tests/cloud-vocabulary.test.js`、`tests/mixed-browser.mjs`、`tests/mixed-all-rows-browser.mjs`、`tests/vocabulary-emulator.mjs`、`tests/vocabulary-account-browser.mjs`。
- 本交接：`ops/MIXED-PRACTICE-HANDOVER.md`。
- Repo外：default profile 的 `nihongo-study-development` skill已更正舊重複10題規則並補mixed驗證流程；未動其他profile。
