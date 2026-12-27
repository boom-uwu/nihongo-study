# 第一階段・每單元五關 — LOCAL ONLY

## 狀態／不可跨越的發布閘門

- 起始及目前 HEAD：`eac47fb`；起始 working tree 乾淨。本次**沒有 commit、push、dist→docs、rules publish、正式 Firestore 寫入**。
- 原始碼／rules／tests／ops／package／GAME-CONTRACT 修改前備份：`/root/nihongo-backups/before-five-lessons-local.tar.gz`；目錄 0700、檔案 0600。
- 這是本機候選，交父代理做**獨立 code、日語內容與 rules review**；本文件不是發布許可，也不是本人 Google 正式雙端驗收。
- 若日後獲准發布，必須先審查並發布新 rules、exact readback，再發布前端；目前正式 rules 沒有新文件路徑時，新帳號頁會顯示未確認，不會借訪客紀錄假解鎖。

## 使用流程／最新用戶修正

入口仍是選用「階段」；預設平假名、每日、168 詞 mixed10、頭像、手機 header/nav、Sync badge／登出保持原有流程。

1. 八張階段卡，只能進第一階段；原十個單元標題不變。
2. 每單元五個**實際飯糰按鈕**，區分已完成／目前／鎖定。五關全部確認才完成該單元；50 關完成仍不開第二至第八階段。
3. 點關卡先讀**本關兩詞**：日語、常見漢字及假名讀音、羅馬字、繁中、手動日語 TTS。例句與完整固定輔助語表是收合的可選預覽，不在初入時攤開百題。
4. 題 1–2 日語單詞→中文、題 3–4 中文→日語，兩個互斥選項；先認單詞，**第一題不再是未知整句**。
5. 題 5、7、9 前各有獨立「先學句型，再填詞」畫面，列出本輪功能詞／讀音／意思、兩例句及 TTS；按「認識了，開始填詞」才出題。不算一題，不會代作答。
6. 題 5–10 是真正詞塊庫：中文題面、依序空格、可點詞塊、每詞讀音。點詞塊填下一格；點已填詞塊移回庫；清空重排。**不在空格下顯示完整有序羅馬字答案**。詞庫公平隨機洗牌；詞少時允許偶然同序，但不另顯示整行有序羅馬字答案，也不強制永遠反序形成答案線索。帶主題／回答開頭的句型將開頭明示在空格前且不可移動，避免把自然的全句換主題改寫誤判；這些題是「依給定開頭完成本句型」，不是不限語序的自由翻譯（例如 これは 固定，後面仍需依序填 わたし／の／かばん／です）。
7. 點日語選項／詞塊只朗讀所點內容（助詞 は→わ、を→お、では→でわ），中文選項靜音。填／移／清空不評分、不寫進度、無評分音效。手動已教句型 TTS 留在提示收合區。
8. 檢查才評分且只一次；檢查後鎖定，明確繼續才推題。十次檢查＋最後繼續＋伺服器確認（訪客為同步本機寫入成功）才記完成；錯題也算練習，不要求全對。
9. 最新顏色修正：checked 回饋的**文字本身**正確綠色、錯誤紅色，含日語／羅馬字／中文；不是只改邊框。適用 stage MC／詞塊、假名、mixed 單詞及 placement。錯題明示「答錯了，正確答案：」；未檢查選取維持中性。

### 第一單元前兩關實際順序

- 第 1 關只新增 **みず（水）／ごはん（白飯）**。先做四題單詞辨識；再教 `名詞＋です`（是……）、`名詞＋を＋ください`（請給我……）、`これ＋は＋名詞＋です`（這是……），各教後做兩題詞塊。`ごはんです。` 譯「是白飯。」，不假稱句中有「這」。
- 第 2 關只新增 **スープ（湯）／コーヒー（咖啡）**；沒有把用戶舉例四種食物全擠第一關。
- 第六單元每關後三輪分別是名詞否定、名詞問句、はい／いいえ 真正回答，不只有否定句重複。句型表從實際 tokenizer 的 grammar tokens 導出，不把「ごはん」裡的「は」誤當 wa 助詞教；已 RED→GREEN。

## 內容數量與誠實界線

- 10 單元 × 5 關 = **50 關**；每關恰好 **2 個首次介紹的 lexical entries**（包含固定招呼片語），全路徑 100 筆，沒有重複介紹同一 entry。
- **500 個 checked answer paths**：200 單詞二選一（100 日→中、100 中→日），300 詞塊題。
- 300 詞塊全部至少二格：**270 是有序句型／片語，30 是雙情境招呼配對排序**。招呼不拆假單詞、不硬接 です；需依兩個明確繁中情境，把兩句已學招呼放到正確先後兩格，不是整句答案單格二選一。
- 詞塊共有 **140 種不同日語回應表面**（130 種句／片語、10 種兩情境招呼排列）；其餘為有意練習重用／模板變式。**不是 500 句逐句獨立創作題**。
- `src/stage-lessons.js` 是本機原創資料，沒有字典 API、外部課程題文、品牌圖像／音樂。
- 干擾項只從同關兩詞及已出現句型取，不因湊四選一偷塞未學十詞。詞義分別策劃為互斥；國家／國籍、晚上見面／睡前晚安明確區分，不把道別同義變體互當錯項。
- `validateLessonContent()` 純函數驗 1–2 筆全域唯一介紹、累積 eligibility、每句／每個詞塊實際日語 surface 可由已學＋本關＋固定 scaffold 分詞、明示 wordIds 不含未來詞、選項唯一、詞塊 occurrence IDs 唯一。使用回溯分詞避免把「は＋いぬ」誤吃成「はい」；不是只信手填 IDs。語義／自然度仍需父級日語人工 review，程式不能證明全部自然語言同義關係。
- 固定 scaffold 明列於 `lessonScaffold`，例如 です、ですか、名詞否定、を ください、は／が／の／な、わたし／これ／それ／ここ、はい／いいえ、どこですか；不是偷偷當成每關新詞。對實際題目仍在題前教詞塊／句型。

## 全部新詞（每列一關、依序；精確讀音／繁中見同檔 words 與 primer）

| 單元 | 關 1 | 關 2 | 關 3 | 關 4 | 關 5 |
|---|---|---|---|---|---|
| 1 點食物和飲料 | みず／ごはん | スープ／コーヒー | おちゃ／パン | りんご／たまご | カップ／おさら |
| 2 用形容詞描述名詞 | おおきい／ちいさい | あかい／しろい | あつい／つめたい | あまい／からい | きれい／きたない |
| 3 打招呼和說再見 | おはようございます／こんにちは | こんばんは／おやすみなさい | さようなら／ありがとうございます | はじめまして／どういたしまして | また あした／すみません |
| 4 談論食物 | すき／さかな | にく／やさい | くだもの／チーズ | カレー／アイス | おいしい／おにぎり |
| 5 談論國家和國籍 | にほん／にほんじん | たいわん／たいわんじん | かんこく／かんこくじん | ちゅうごく／ちゅうごくじん | アメリカ／アメリカじん |
| 6 造否定句並回答問題 | ほん／かさ | がくせい／せんせい | いぬ／ねこ | くつ／ぼうし | つくえ／いす |
| 7 談論你的物品 | かばん／かぎ | とけい／ペン | えんぴつ／ノート | でんわ／さいふ | めがね／しゃしん |
| 8 描述你的朋友 | ともだち／しんせつ | げんき／おもしろい | せ／たかい | かみ／ながい | うた／じょうず |
| 9 說出時間 | いちじ／にじ | さんじ／よじ | しちじ／くじ | さんじはん／ろくじ | ごぜん／ごご |
| 10 找旅行物品和地方 | えき／ホテル | トイレ／でぐち | いりぐち／ちず | きっぷ／パスポート | くうこう／バスてい |

完整可機讀 inventory／500 題逐題 solution、teaching、options、bank walkthrough：`/root/nihongo-tools/five-content-report.json`，含每筆 ID、kana、romaji、written、meaning 與上列計數。長音按假名拼寫，如 koohii／suupu／chiizu／pasupooto／kuukou；助詞 wa/o 在句型與 TTS 有專門對應。

## 新字標示／安全渲染

- `renderLessonText(text,lessonId,isNew)` 只標本關明確 IDs；比對全部詞彙（含非新詞）的最長匹配，避免新短詞「せ」誤標舊詞「せんせい」、國名誤吃國籍等。
- 常見漢字寫法與假名同 entry ID；先 HTML escape，再包受控 span，沒有把外部文字當 HTML。XSS／長詞保護有純測試。
- 正在第一次未完成關的日語題面、每個日語選項、詞庫／已填詞塊、guide／teaching 都一致紫字＋虛線底線；`title="新字：…"`、aria-label、可見圖例並存，不只標正解造成答案提示。中文意思不套日語 renderer。
- 課程詞 ID 固定依版本化教材位置 `s1-word-001..100`，每題／詞塊 occurrence ID 也明確含 lesson/question/position；不是持久化「已掌握詞」ledger。
- 完成後重練及 guide 顯示「本關單詞／複習」，正常文字、不宣稱首次遇到；未完成重新進入可重溫新詞。
- 紫字 dark `#cfabff`／light `#7636a5`；checked feedback dark 綠 `#a6df69`／紅 `#ff9eac`，light 綠 `#316315`／紅 `#ac1630`，仍有明文 verdict 與 aria-live。

## 持久化：分開版本，絕不改寫 legacy

### 原文件／key 完整保留

- guest `nihongo-guest-stages-v1`：exact `{version:1,completed:0..10}`。
- account `users/{uid}/learning/stage1`：exact `{version:1,completed:0..10,updatedAt:Timestamp}` 的相容讀取；原公開 rules 還是舊 1..10／+1 寫入條款，本次一字未改。
- 有效 old completed=N 對應前 **N×5 關 grandfathered 完成**；0→0、2→10（第 3 單元第 1 關可開始）、10→50。不是補發寶石，也不是補寫 50 文件。
- load／snapshot／replay **無自動遷移寫入**。舊資料不清、不重設、不覆寫。壞格式 fail closed，不拿新的 schema 當舊單元數讀，也不偷修復。

### 新 guest key

`nihongo-guest-stage1-lessons-v2`，exact：

```js
{version:2, completedLessons:0..50} // 整數；正常第一次成功保存為 1
```

`readGuestLessonProgress` 分別嚴格解碼兩 key，effective `max(old.completed*5,new.completedLessons)`；回傳額外只讀 `legacyCompletedUnits`。缺 key = 0；存在但壞 key 不 fallback 冒充正常、不覆寫。同步 setItem 成功才顯示新增完成；拒絕時只留 quiz 給重試／匯出。重練 no-op 不 set。

### 新 account 文件

只新增 **`users/{uid}/learning/stage1-lessons-v2`**：

```js
{
 version:2,                 // Firestore int
 completedLessons:1..50,    // Firestore int；已確認連續前綴
 updatedAt:serverTimestamp()
}
```

- exact 三欄。不存在代表新前綴 0；存在 0 為無效。不在 load 建文件。
- `createLessonStore` 兩個 owner-private doc listener；兩者都是非 cache、無 pending writes、嚴格有效時才 ready。任一拒絕／壞 schema 不解鎖。
- 完成 transaction **同時重讀最新 old＋new**，base=max(legacy×5,new count)；純函數核對教材 canonical 題目、10 個 checked answers（詞塊依 canonical given prefix 與其餘 token 字面序列）、三次教學 gate 與最後 continue。只完成下一關寫 base+1；舊關 no-op 不寫、不碰 timestamp。
- 並行 permission-denied／aborted 最多額外一次 fresh transaction retry，每次重新讀最新兩文件；雙 SDK 相同關只有一次 changed，另一方 confirmed no-op。
- runTransaction promise server ack 後才成功；離線／未 ready 不排隊假 saved。主畫面 quiz identity＋uid＋generation、Auth epoch、store alive fences 保留。
- 同帳號 listener 與較舊 completion promise 以 `mergeLessonProgress` 同時 monotonic 合併 completedLessons **及 legacyCompletedUnits**，包含「同 count 較舊 promise 不抹掉新版 legacy 對應」的 UI RED→GREEN regression。
- 當舊前端之後完成更多 legacy units，新前端只讀映射隨之升高；下一次新關 transaction 從最新 max+1 寫，原新 doc 不做 load-time catch-up。新前端新關不寫回 old doc；舊前端不會假裝認得細關。

### rules

只新增 owned 新 path 的 28 行版本化 block；原 rules 去掉此新增 block 後與 HEAD **byte-identical**，包括原 stage1／game／vocabulary／avatar／kana。新 path 禁 list/delete／其他 ID，維持既有指定 verified owner predicate；exact keys/types/time、1..50、create=legacyBase+1、update=max(existing,legacyBase)+1。壞 legacy 不准藉新 path 修復。

候選 rules SHA-256：`ffca9ea30da223ccaee27c4b78bae69950b24bdb6c92cf4fff86ecea2f6cf098`。只載入 localhost emulator，**未發布**。rules 無法證明真的看題／答題，這仍是個人練習紀錄，不宣稱防作弊考試。

## 匯出／隔離

- 保留原 export format/version/progress/vocabulary。
- `stages` 明示 preserved-legacy-unit-record-only，completed 只代表原 old 單元數、confirmed 狀態；未確認／壞格式用 null，不偽造舊版通關數。
- `stageLessons` version2：effective confirmed completedLessons、floor(count/5) completedUnits、legacyCompletedUnits、syncStatus、not-word-mastery 語義；是 grandfathered＋真新關的前綴，不是假造單字 mastery。
- `stagePractice` 的 token 選擇不含已給定的開頭，完整句型由版本化題目 ID 對照；只匯出目前 quiz 的 lessonId／unit／lesson／index／selected／selectedTokens／taught／checked answers／confirmed；未保存 draft 不算完成，沒有承諾匯入。
- 不寫 kana attempts、mixed vocabulary encountered、daily/game/day/gems/streak/makeup；stage 成績不發每日20／連日100，不扣補簽50。guest 不自動合併帳號，登出還原 guest，切帳清 draft。

## 檔案

新增 source：`src/stage-lessons.js`、`stage-lesson-progress.js`、`stage-bank.js`、`cloud-stage-lessons.js`。

小幅整合：`src/stages.js` re-export 新教材；`cloud-stages.js` 保留舊 store／舊測試另 export 新 store；`cloud.js` 改用新 store；`core.js` 只加入 bank grader dispatch／next 清 selectedTokens；`main.js`、`stages-view.js`、`stages.css`；`firestore.rules`、`package.json`。

新增 tests：`stages-lessons.test.js`、`stage-lesson-progress.test.js`、`stage-bank.test.js`、`lesson-store.test.js`、`stage-lessons-emulator.mjs`、`lesson-browser-helper.mjs`、`five-lessons-smoke.mjs`、`quiz-feedback-browser.mjs`。原 stage browser／all-units／guards／account 更新為真五關流程；舊純 unit/store/rules tests 保留作 legacy regression。canonical E2E 保留其他所有測試，加全類型 feedback 色彩測試；stage emulator script 包含 old＋new。

## 驗證／證據

TDD 有保留實際 RED：缺 granular factory、缺新 progress/store/bank module、UI 沒五節點、placement feedback 白字而非綠、詞庫固定反序形成答案線索、較舊 equal-count promise 覆蓋 legacy mapping、詞塊點擊誤觸一般音效、句型教學誤把單詞內「は」當助詞、第六單元缺問答階梯、整句單格假排序；均有對應 GREEN。不是拿假資料冒充 emulator。

### 最終命令與記錄

```sh
npm test
APP_URL=http://127.0.0.1:5175 npm run test:e2e
npm run build
npm audit --omit=dev
npm run test:stages:emulator
npm run test:game:emulator
npm run test:vocabulary:emulator
npm run test:avatar:emulator
python3 /root/nihongo-tools/setup-ui-emulator.py
npm run test:stages:account
APP_URL=http://127.0.0.1:5178 node tests/stages-all-units-browser.mjs
APP_URL=http://127.0.0.1:5178 node tests/stages-browser.mjs
git diff --check
```

- `five-unit-final.log`：114 tests pass，0 fail。
- `five-build-final.log`／`five-audit-final.log`：build 成功、0 vulnerabilities；原 Firebase 大 chunk 提醒不是失敗。
- `five-emulator-final.log`：old stage rules/store regression＋new 真 rules、兩 SDK／owner/private/exact schema/no-op/realtime／50上限／old-new interop／legacy0、2、10、corrupt，通過。
- `five-game-regression.log`、`five-vocabulary-regression.log`、`five-avatar-regression.log`：原規則及雙 SDK 整合通過。
- `five-account-final.log`：真 Auth＋Firestore emulator 兩獨立 browser；old2 不改寫且無 load migration、10 真答完成 lesson11 並同步／reload、離線最後 continue 不假解鎖、回線 retry、重練 timestamp 不變、guest15/account11 隔離、old stage1/kana/vocabulary/game 全欄保持，通過。不是正式 Google。
- `five-canonical-final.log`、`five-build-500.log`、`five-build-browser.log`：最終完整狀態見本文末追加的執行結果。
- `five-artifact-scan.json`：dist 14 files、fixture strings 0 hits；docs、game/cloud-game、vocabulary、avatar、kana source 未改；原 rules byte-identical。`five-static-review.json` 無新增 source secret/eval/exec；既有 main escaped-template innerHTML sink 仍需父級 review 新插值安全性。
- 所有 log/report 在 `/root/nihongo-tools/`，不是公開 docs。

### 測試涵蓋及已知執行注意

- 真 UI 50 關／500 次檢查＋繼續，全錯仍完成；200 MC＋300 bank 的真選詞，不是直接呼叫 complete／seed completed50。
- 320／390／1440：五節點、primer、第一題單詞、教學 gate、紫字虛線／title、詞庫／已填詞、取消退出保留選詞、正錯回饋色、重練無新字、匯出／reload、BBox／無 overflow。
- TTS 用 speech dispatch spy 驗所點詞塊及日語／中文靜音；雙情境招呼提示只提供各招呼獨立 TTS，不偷偷朗讀未教的整組正解順序，並驗助詞 speech 字面；這不是聽音品質驗收。
- SDK boundary UI guards 故意 hold/reject/late promise：保存中不可 nav/logout/return，beforeunload；失敗 retry；跨帳晚回應；同帳較新 listener 不被較舊回應倒退。
- 第一輪 canonical 在仍編輯 source 時於 mixed-browser 遇 Vite reload，該輪**不算最終通過**；最後 frozen-source 全量重跑另記 final log。
- account 測試修正 reload 後等首次 Auth 初始化才呼叫 harness（原先 app/no-app race）。另一次重載壓力下 logout click 有 30s timeout；未以 force click／放寬原斷言掩蓋，保留失敗時 DOM／截圖診斷，單獨重新跑真雙 browser 最終通過。此 transient 尚未證實應用根因，父級可重跑 account 命令留意，不把一次重跑冒充完全無 flake。

### 截圖

`/root/nihongo-tools/five-lessons-evidence/`：`overview`、`path`、`primer`、`word-question`、`pattern`、`fillblank`、`correct-green`、`incorrect-red`、`bank-correct-green`、`bank-incorrect-red` 各 `-{320,390,1440}.png`。第一題是水單詞；後面的多詞 bank 才組句。已看 mobile path／fillblank，後續按最終 compiled 截圖更新。

## 父級驗證追加

- 父代理實跑 `npm test` 114/114、完整 canonical E2E、build、audit 0、diff check 全通過。
- 父代理重跑 old/new stage emulator、Auth/Firestore account 雙 context UI，以及 game/vocabulary/avatar emulator 均 exit 0。
- 額外 `tests/five-lessons-correct-browser.mjs` 在 compiled preview 真正完成 50 關、500 次正確選擇／檢查／繼續，每關 10/10；另原 500 錯答路徑重跑通過。不把 1000 次作答宣稱 1000 題獨立教材。
- 父代理將新字圖例改成「同一新詞出現在題目或選項時，也會使用相同標示」，避免誤解所有日語（含舊詞／助詞）都應紫色。
- 正式 26 筆 Firestore 文件唯讀完整快照：`/root/nihongo-backups/firestore-before-gamification-2026-12-26T21-17-23-193Z.json`；rules root-only 前備份 `five-lessons-production-rules-before.json`，確認正式舊 rules 與 HEAD byte-identical。
- 獨立 code/security/rules 與全部50關日語內容雙審查均 PASS（deleg_0f09ec47），無阻擋問題。採納非阻擋修正：離開提示改稱關卡、きれい義項改乾淨／漂亮、kirei na分詞讀音、回答句型說明不再誤稱回應上一題。原新詞與關卡ID/順序不變。
- 尚未代本人驗證正式 Google 雙端或實際可聽音質。

## 父級仍需做

獨立 code/content/rules review；尤其確認各關兩詞、近義選項、自然日語、scaffold／teaching 與新 grader guards。若有明確發布授權，再由父級執行發布流程。本次沒有本人正式 Google 登入、正式雙端或實際可聽品質驗收；沒有對這些做成功宣稱。

## 最終 frozen-source 執行結果

- 最後公平洗牌修正後，`npm test` **114/114**、build、production dependency audit（0 vulnerabilities）、diff whitespace check 均通過。
- 隨後凍結 source/tests/rules/package 共 97 檔，雜湊清單在 `/root/nihongo-tools/five-frozen-source-manifest.json`；最終驗收期間不改產品程式或測試。
- 串行 bounded job `proc_e4963dffae33` **exit 0**，依 `&&` 順序完成：完整 canonical E2E → compiled preview 500 真檢查／繼續 → compiled 320/390/1440 UI → old+new stage rules/emulator → local emulator fixture setup → Auth/Firestore account UI → compiled light-mode 320/390/1440。
- `five-canonical-final.log` 已包括全部 50 關／500 答，以及既有 mixed100、假名、每日／補簽、頭像、手機 header/nav、More export、logout、right-rail、選項 TTS、WebAudio 等完整腳本；不是只跑新增功能。
- `five-build-500.log`：明確 PASS 50 lessons / 500 real checked answers，200 MC＋300 bank；全錯也可完成，因這是練習完成而非能力認證。
- `five-account-final.log` 的「two browsers」實際指 Chromium 的**兩個獨立 browser contexts**（隔離 storage/cookies/JS realm，真 Auth＋Firestore SDK）；非兩台實體裝置，亦非正式 Google。
- 同時啟動三個重型 browser jobs 的一輪曾於不同 page.goto/click 超時；當時讀到主機約 949 MiB available、無 swap。只改執行排程為串行、沒有放寬斷言／force click／改產品，全部通過；資源壓力是合理假說，**未證明 OOM 或唯一根因**。保留先前 transient 說明，不宣稱完全無 flake。
- 最終 compiled 截圖已更新並實際視覺檢視 `path-390.png`、`fillblank-390.png`、`primer-1440.png`：五節點／兩詞 primer／紫字虛線與兩個新詞同時標記、無可見 overflow。桌面 fixed sidebar 在 full-page 截圖的 viewport 以下不延伸是既有行為，不為此擴大修改導覽。精確 BBox、computed styles 與 locked/completed/replay 狀態另由真 UI assertions 驗證。
- 版本化教材發版後不可無版本變更重排 `s1-word-001..100` 或關卡順序；這些 ID 與 prefix 完成語義必須穩定。
- 驗收後再次比對 frozen manifest：**97 檔、0 變更**；HEAD 仍 `eac47fb`，staged diff 空、docs diff 空，備份目錄 0700／archive 0600；最後 smoke 五節點／兩詞／新字 UI 通過。
- 最後再串行重跑 `test:game:emulator`、`test:vocabulary:emulator`、`test:avatar:emulator`，三者均 exit 0／PASS，對應 regression logs 已更新。
- 發布界線仍不變：**未 commit／push／copy docs／publish rules／寫正式資料**；父代理獨立審查及發布尚未執行。
