# 暗色新版／每日練習與偏好設定

## 範圍

獨立專案 `boom-uwu/nihongo-study`。不操作好居所或其他網站。前端以原創飯糰角色、彩色向量導覽、圓角厚底按鈕呈現，沒有使用多鄰國圖像或音樂。

- 首次短動畫可跳過；10題程度探索僅提供五十音／旅遊入門建議，不等同JLPT評級。
- 每日10題全部回答即有簽到資格，不要求全對；只有帳號雲端交易確認後才顯示簽到成功及鼓勵視窗。
- 台灣日期，連續每3天100寶石；日期中斷重算目前連續天數。
- 寶石小店只放50寶石補簽。選首次建立簽到資料至昨天之間的漏簽日，每個台灣日只補1日；仍需完成10題才扣款／補簽。提前離開不扣款。
- 普通每日練習與補簽分開。`completeDay(targetDay,answered,mode)`的mode預設daily；補簽必須明確傳makeup。每日練習跨午夜不會自動轉成扣50寶石補簽。
- 更多→設置：音效、動畫、鼓勵訊息、深色／淺色／系統、讀音顯示及羅馬／假名；聽力專項仍未提供，停用並明示。音效為短互動音，不含音樂。
- 保留原五十音、旅遊例句、測驗、錯題、進度、匯出與日語系統發音；本次沒有新增完整JLPT題庫、語音評分或離線PWA。

## 同步資料與權限

仍只允許指定且已驗證的Google帳號及本人uid。

- `users/{uid}/progress/{characterId}`：原作答計數不變。
- `users/{uid}/meta/game`：版本、起始日、已完成日期、累計三日獎勵、寶石、補簽次數、最後操作日及伺服器時間。真實餘額從雲端取得，不生成訪客寶石。
- `users/{uid}/meta/placement`：10題分數、入門建議與時間。
- `users/{uid}/meta/preferences`：真正可用的偏好與時間。

Firestore transaction內重新讀取最新game再計算，避免兩裝置重複獎勵或扣款。規則檢查日期與台灣伺服器今日、每日增量、餘額式、一次補簽及欄位型別；禁止任意刪除與跨帳號。私人自用寶石不是安全防作弊貨幣；練習答案由前端判定，不能宣稱後端逐題驗證。規則無法代替課程評量系統。

## 驗證與界線

- 30個單元測試通過；build通過，Firebase chunk體積警告非失敗。
- Firestore Rules emulator：本人／陌生／跨uid、每日與三日獎勵、50補簽、重放、未來日、偽造增額／刪除拒絕。
- 真實Firebase SDK+Firestore emulator，兩獨立context：同時完成只發一次100、補簽完成扣50且當日只能一次、重試不重扣、偏好／評估即時同步。
- 本機實際瀏覽器+Auth/Firestore emulator：10題評估保存、每日成功視窗、補簽先退出不扣／完成才扣、兩裝置同步、手機、設定與登出資料清除。測試使用隔離本機身份與測試資料，不是假冒正式Google登入。
- UI fixture回歸另涵蓋答9題退出、全部答錯仍可完成、失敗／重複不跳成功、跨午夜不自動扣款。
- 正式Google互動登入、手機與電腦本人同步仍需使用者自行驗收；不拿模擬器登入代替。

## 本機測試與備份

- 程式改版前：`/root/nihongo-backups/before-dark-gamification-20261225T154524Z.tar.gz`。
- 正式Firestore改版前另有root-only JSON匯出於`/root/nihongo-backups/`；當次API讀回實際0份資料文件，並非用空資料代替失敗匯出。
- 本機整合工具與畫面：`/root/nihongo-tools/game-rules.test.mjs`、`game-integration.test.mjs`、`dark-ui-test.cjs`、`dark-evidence/`。
- `tests/emulator-harness.js`只能在DEV＋明確emulator環境、localhost執行，不由正式入口import，也不進入docs產物。正式編譯不得含demo-nihongo-rules、demo-api-key或emulator-only測試密碼。

部署需先核對規則release內容，再推main/docs，最後逐檔比對公開資產與桌面／手機頁面。日後回滾不要覆蓋或刪除使用者新增的meta資料。
