# 階段課程 — LOCAL ONLY 候選交接

## 狀態與發布閘門

- 基線 HEAD 已確認：`17604e2f1bdd5f089f8ef680d419fbf1e92a45aa`。沒有 commit、push、部署 rules、複製 dist→docs、正式 Firestore 寫入。
- 本機可用候選，**仍待父代理獨立 code/content/rules review**。本文件不是部署授權或正式 Google 驗收。
- 舊正式規則沒有新路徑；在獨立審查、明確授權並部署／exact-readback 新 rules 之前，不得發布本前端。未允許路徑的帳號狀態會顯示讀取失敗／不解鎖，絕不退回訪客紀錄冒充帳號完成。
- 改動前 root-only 備份：`/root/nihongo-backups/before-stages-local.tar.gz`，檔案 0600、目錄 0700，含 src、firestore.rules、tests、package.json、ops。
- 本機 preview：`http://127.0.0.1:5178/`（dist）；一般 DEV 5175；明確 emulator DEV 5177。測試服務僅供本機，不是發布。

## UI／範圍

- 新側欄「階段」；手機收合仍只有「學習／文字／模擬測驗」三個主入口，展開才出現階段。保留既有單一 account area、More、個人檔案與登出。
- 八張原創既有 CSS 飯糰風格卡片，只有第一階段可進；第二至第八階段是原生 disabled、明示「尚未開放／鎖定」。不加跳級、假等級／假完成數、愛心、XP 或新寶石獎勵。
- 第一階段是十節循序路徑，每節有繁中指引、十組日語／羅馬字／中文例句、手動日語朗讀、十題四選一。
- 日語題面全用假名，常見漢字與讀音寫在指引；羅馬字以 ou／oo 等長音表記，は 作助詞 wa、を 作助詞 o。讀音不受卡片「顯示讀音」開關隱藏。
- 預設首頁仍為平假名循序課程。階段是獨立選用入門路徑，不宣稱完整日語／JLPT。
- 探索／學習為主要介面：原有字體／色票／飯糰、可讀的順序路徑、明確狀態。參考圖片僅提取階段入口／循序概念；無引用品牌圖像、題文、角色或獎勵機制。設計自檢沒有新增漸層、玻璃、假統計或宣傳 feature tiles；既有系統字體沿用而非另設。

## 內容覆蓋（100 題）

每節十個獨立原創例句／片語，一半日語選中文、一半中文選日語；題目 ID 永久明示 `stage1-unit{1..10}-q{1..10}`。選項順序及干擾項抽樣變動，單元題目順序固定，方便漸進教學與查核。

| 單元 | 用戶指定標題（原樣） | 內容 |
| --- | --- | --- |
| 1 | 點食物和飲料 | を ください、ひとつ、食物飲料 |
| 2 | 用形容詞描述名詞 | い形容詞直接接名詞、な形容詞＋な |
| 3 | 打招呼和說再見 | 早／午／晚招呼、睡前、道別、道謝、初次見面 |
| 4 | 談論食物 | が すき、甜辣燙冷、好吃 |
| 5 | 談論國家和國籍 | 國籍 ～じん、來處 ～から きました |
| 6 | 造否定句並回答問題 | 名詞句 では ありません、ですか、はい／いいえ |
| 7 | 談論你的物品 | これ／それ、わたしの、あなたの、だれの |
| 8 | 描述你的朋友 | 形容朋友、身高／髮長、が じょうず |
| 9 | 說出時間 | なんじ、整點、よじ／しちじ／くじ、半、午前／午後 |
| 10 | 找旅行物品和地方 | は どこですか、ここ／あそこ、車站／旅館／旅行物品 |

- 互斥語義設計：食物同一物品的「一份」／未指定份數，不互為錯選項；道別變體不互相當錯選項；しんせつ／やさしい 不互相當錯選項。`concept` 是出題用混淆分組，非學習進度／等級。
- 內容測試跑 100 固定種子 × 十單元，檢查每題四選一、唯一答案、無重複 option／ID／例句及混淆組排除。
- 168 詞彙 `src/vocabulary.js`、既有每日新字 ledger、kana 題庫沒有變更。

## 作答與完成契約

- 重用 `selectQuiz` → `checkQuiz` → `nextQuestion`。只在 core 的 grader 加 `kind==='stage' ? q.answer : ...`，不把日語答案塞進 romaji。
- Stage MC 欄位：`kind:'stage'`、`answer`、`optionLanguage:'ja'|'zh'`、`speech`（只有真正日語題面）、`reading`、`explanation`、`options`。
- 選項只選取：日語選項朗讀「所點選項」，中文選項靜音；日語題面允許手動朗讀其完整短句。中文題面沒有預先正解朗讀；無選後自動洩漏答案。檢查後才顯示解說，選項鎖定；繼續才推題。
- 每單元必須有十個實際 checked answer，加最後一次明確「繼續」（index===10），`completeStageUnit` 核對十個題目／答案的 ID、kind、合法 selected 與 grader 一致性才完成。不要求全對。
- 完成數是線性前綴 `completed`；只有目前前綴的下一節能新完成，之前能重練，重練不增加計數。百分比 `completed*10`，不算作答中／未確認儲存的題數。
- 階段不寫 kana attempt、vocabulary encounter、game/day，不呼叫 completeDay，不觸發每日20／連日100／補簽費，也沒有階段寶箱獎勵。right rail 既有每日任務保持其原先獨立語義。
- 已完成第一階段仍不開放第二階段。
- 離開單元／切頁會確認；取消不改選項狀態。階段練習的登入切身分也需確認；切帳重置 quiz／階段頁。返回回到第一階段路徑；有明確下一節指引入口。
- 保存中沿用 quiz.saving 全域防護：禁止切頁／登出／結果返回，beforeunload 警告。未完成／未確認階段 quiz 也警告 beforeunload。失敗只給重試，不先顯示下一節。

## 持久化 exact schema

### 訪客

- 唯一新增 localStorage key：`nihongo-guest-stages-v1`。
- JSON exact `{ "version":1, "completed":0 }`；completed 為整數 0..10。無額外欄位，不合格視為未有可讀進度。
- `setItem` 成功後才改畫面完成數。被拒絕時只留目前 quiz 供重試／匯出，不解鎖。
- 重練時兼看本機既有合法完成數，避免較舊分頁把已完成前綴倒退。
- 不與登入帳號自動合併。

### 帳號 Firestore

唯一新增文件：`users/{uid}/learning/stage1`（不存在代表零完成，載入不建立文件）。

```js
{
  version: 1,        // int
  completed: 1,      // int 1..10，已確認完成的連續單元數
  updatedAt: serverTimestamp() // request.time
}
```

- exact 三欄，無逐題 counter／mastery／score／寶石。第一節完成才建立，且 completed==1；更新只接受最新 resource.completed+1，最大10。
- 只准 existing `owner(uid)`（本人 uid＋指定 email＋email_verified）get/create/update；禁止 learning collection list、delete、其他 stage ID、陌生／跨 uid／未驗證／匿名。既有 owner predicate 沒改。
- Store 使用單 doc listener，只接受非 fromCache、非 hasPendingWrites、嚴格有效 schema。無文件可確認為0，但存在文件的0為無效，不能修補／覆蓋。
- whole-document transaction 重新讀最新 snapshot，純函數驗證本次十題，只有新增完成才 set；重放不 set、不改 updatedAt。並發首次完成遇 permission-denied／aborted，只額外一次 fresh transaction 重讀，持續拒絕 fail closed。
- transaction promise 已由伺服器確認才回 ok。無離線排程假成功；離線或未 ready 拒絕。
- SDK 僅 memory cache；store.stop alive fence、cloud.js Auth epoch、main quiz identity＋generation fence 擋切帳晚結果；訪客與帳號分別 reset。
- **誠實界線：** rules 可強制擁有權、schema、線性增量與上限，不能證明使用者真的看題／答題；前端檢查是個人練習紀錄，不是防作弊評量。

### rules diff

只在原 `progress` match 前新增 `match /users/{uid}/learning/stage1` 15行，未修改／放寬 game、placement、preferences、avatar、vocabulary、kana match。

候選 rules SHA-256：`0697a060319683e87ac9856294a590c5538cdbf32ec3cc95c4cdb2667e15558e`。未部署；父級須 review exact diff、重新跑 emulator，再自行決定是否有授權發布。

## 匯出

保留 `format:'nihongo-study'`、`version:1`、既有 progress/vocabulary/scope 欄位。新增：

- `stages:{version:1,completed,syncStatus}`。syncStatus 會區分 guest-local／guest-memory-unsaved、server-confirmed／loading／unconfirmed／error／offline-cache；只有已確認前綴，不含假完成。
- `stagePractice:null` 或 `{unitIndex,index,answers,confirmed}`，允許失敗／尚未確認作答備份；不把該 draft 算完成。不增加匯入承諾。

## 變更檔案

- 新增：`src/stages.js`（原創內容／純函數）、`src/stages-view.js`、`src/stages.css`、`src/cloud-stages.js`。
- 小幅整合：`src/main.js`、`src/core.js`、`src/cloud.js`、`src/nav-icons.js`、`firestore.rules`、`package.json`。
- 新增測試：`tests/stages.test.js`、`stages-store.test.js`、`stages-browser.mjs`、`stages-all-units-browser.mjs`、`stages-guards-browser.mjs`、`stages-emulator.mjs`、`stages-account-browser.mjs`。
- 既有 nav 測試只擴增合法 stage 目的地：`tests/mobile-header-browser.mjs`、`tests/nav-icons.test.js`。未刪除原斷言或放寬舊安全檢查。
- `docs/`、`src/game.js`、`src/cloud-game.js`、`src/vocabulary.js`、`src/avatar.js` 對 HEAD 保持不變。

## 真實驗證與重跑

### TDD

觀察過新內容模組缺失、completeStageUnit 缺失、階段入口缺失（`stages-browser-red.log`）、混淆組缺失的 RED，後續對應 GREEN。新增 core 測試驗十個 checked＋最後continue、全錯仍完成、重放、線性順序與 schema。沒有拿 fabricated API 回應替代 emulator 測試。

### 已通過

```sh
cd /root/nihongo-study
npm test
# 97 tests, 97 pass, 0 fail
APP_URL=http://127.0.0.1:5175 npm run test:e2e
npm run build
npm audit --omit=dev
# found 0 vulnerabilities
npm run test:stages:emulator
npm run test:game:emulator
npm run test:vocabulary:emulator
npm run test:avatar:emulator
npm run test:stages:account
APP_URL=http://127.0.0.1:5178 node tests/stages-browser.mjs
APP_URL=http://127.0.0.1:5178 node tests/stages-all-units-browser.mjs
node tests/stages-guards-browser.mjs
git diff --check
```

- canonical test:e2e 已加入 stage browser／all-units／guards，並保留全部原每日20、mobile header/account、option-speech、quiz-selection、daily/makeup、kana/course、avatar、mixed10、initial guest、declutter/right rail、logout、interaction sound 測試。完整 canonical 最終 source 通過。
- Stage guest：320／390／1440，stage0／八卡七鎖、10真答後才完成、下一節解鎖、重練不重數、reload、More export、離開取消、其他 storage 完全不變；overview/path/guide/quiz 均驗 document overflow 及 main button bbox。
- 所有十節 100 真實 browser checked answers，全錯也能完成；每節正常下一節、最終100%但其他七階段仍鎖。日語錯選 option 精準 TTS dispatch、中文靜音、題面 TTS不代讀正解；本機拒絕setItem不先解鎖、重試成功。這是派送 spy，不是實際聽音品質驗收。
- SDK-boundary UI 故意 hold/reject/late：讀取拒絕不解鎖、保存中 nav/logout/result-return 不動、beforeunload、失敗重試、切帳晚回應不污染新帳號。此 fixture 不是正式 Auth。
- 真 Firestore emulator：owner／nonowner／cross-uid／email_verified／匿名、exactshape／非法增量／非法id／delete/list 拒絕、two SDK 並發首次只新增一次且雙方 ok、realtime、重放 updatedAt 不變、依序完成至10、11拒絕；不建立 kana/vocabulary/game。
- 真 Auth＋Firestore emulator UI：兩獨立 browser 登入同一隔離 owner，離線最後題 continue 不假完成、回線重試才同步下一節；reload、重練不寫時間、guest completed3 不合併、登出還原guest3、再登入 account1、legacy kana／vocabulary 及 game 全欄（含 updatedAt、days、dailyRewards、gems）不變。**不是本人 Google 正式登入。**
- legacy game／daily20／vocabulary／avatar rules 與雙SDK整合 regression 全通過。
- 編譯 dist 也實跑 320／390／1440 及100題，不只 DEV。build 僅既有 Firebase ~707kB chunk 提醒，不是失敗。
- dist fixture scan 無 `demo-nihongo-rules`、`demo-api-key`、`emulator-only-study-test-123`、`emulator-harness`、stage fixture 識別字。

### 服務前置（只 localhost demo）

```sh
/root/nihongo-tools/node_modules/.bin/firebase emulators:start \
  --only auth,firestore --project demo-nihongo-rules \
  --config /root/nihongo-tools/ui-emulator.json
python3 /root/nihongo-tools/setup-ui-emulator.py
npm run dev -- --port 5175 --strictPort
VITE_FIREBASE_EMULATORS=true npm run dev -- --host 127.0.0.1 --port 5177 --strictPort
npm run preview -- --host 127.0.0.1 --port 5178 --strictPort
```

emulator tests 會清 localhost demo 的隔離測試資料；絕不對正式 project 跑 fixture。account 測試明定127.0.0.1／localhost:5177且只刪明確 seeded fixture 的 learning/stage1。

## 證據

- `/root/nihongo-tools/stages-unit.log`、`stages-canonical-e2e.log`、`stages-build.log`、`stages-audit.log`。
- `stages-emulator-test.log`、`stages-game-regression.log`、`stages-vocabulary-regression.log`、`stages-avatar-regression.log`、`stages-account.log`、`stages-guards.log`。
- `stages-build-browser.log`、`stages-build-all-units.log`、`stages-artifact-scan.json`。
- 截圖 `/root/nihongo-tools/stages-evidence/{overview,path,guide,quiz}-{320,390,1440}.png`（最後一次由編譯 preview 重跑產生）。已檢視 mobile overview／guide／quiz 與 desktop path，無可見裁切；完整頁截圖前先回頂，已排除隱藏 skip-link 的截圖位移 artifact。測試另驗全部四畫面的真 bbox。

## 父級驗證補充

- 父級獨立重跑97單元、完整canonical E2E、build/audit及真Firestore stage/game/vocabulary/avatar emulator，並重跑真Auth＋Firestore雙瀏覽器階段驗收，全部通過。
- 內容獨立審查逐項檢視100題與十份指南，無阻擋日語／翻譯／多選歧義。
- Code review發現同帳號較舊save回應會覆蓋較新listener進度；已新增真UI held-response regression，先RED（completed2倒退成1），再只接受不低於目前confirmed completed的回應。既有identity/generation fence保留。最終完整測試再次通過。
- 發布前正式Firestore唯讀快照 `/root/nihongo-backups/firestore-before-gamification-2026-12-26T16-19-12-095Z.json`，25文件；rules備份 `/root/nihongo-backups/stages-production-rules-before.json`。不以模擬器資料替代正式備份。

## 剩餘界線

- 原子代理交付時未做父級review；後續review與修正見上節。正式發布狀態依Git／Pages／exact rules readback，不由本段候選文字推定。
- 未作任何正式帳號資料寫入、本人 Google 互動登入、真手機語音／可聽品質驗收。
- Stage2–8 沒內容且永不因 stage1完成解鎖，待未來明確授權。無每日新字課程改動、無完整日語或日檢保證。
