# 日和・日語自習室

網站：https://boom-uwu.github.io/nihongo-study/

原始碼：https://github.com/boom-uwu/nihongo-study

以自己的步調學日文。繁體中文、手機優先的原創奶油／深綠學習工作台，使用 Vite、原生 JavaScript 與 Firebase modular SDK。沒有音樂、付費 API 或人工成績。

## 本機啟動與驗證

需求：Node.js 20.19+ 或 22.12+，npm。

```sh
npm ci
npm test
npm run dev
# 另一個終端，開發伺服器保持運行
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

瀏覽器測試預設使用 `http://localhost:5173`，可用 `APP_URL` 覆寫。自動化的訪客測試刻意將 cloud-config 回應設為 404，測試離線／本機路徑，**不冒充真實 Google 登入**。產物與截圖在 `evidence/`。核心使用 Node 內建 test runner，涵蓋完整假名資料、選項唯一性、重複提交防護、最終題計分、實際錯題、逐字累積計數、帳號快取隔離、壞資料處理、初次離線快照保護與日語語音檢查。核心依逐項 RED→GREEN 建置，不以測試替代真實雲端驗證。

`vite.config.js` 使用相對 `base: './'`，適用 GitHub Pages `/nihongo-study/` 子路徑。正式建置輸出在 `dist/`。Firebase Firestore SDK 的單一壓縮 chunk 較大，Vite 可能發出效能提醒；這不是建置失敗。

## 內容與操作

- **基礎**：平假名 46 個清音、片假名 46 個清音；每套另有 25 個濁音／半濁音與 33 個常用拗音，共 208 張卡片。
- 可隱藏／顯示羅馬拼音，開卡片看逐字作答次數與答對次數；朗讀使用瀏覽器 `speechSynthesis`、`ja-JP`、裝置日語聲音。會等待 `voiceschanged`；未安裝日語聲音時提示安裝，不使用英文聲音假裝日語。聲音品質依裝置而異。
- 10 題隨機範圍練習（範圍不足 10 字時全出），每題四選一，題目與選項均洗牌；已作答不可重複計數。
- **錯題複習**取自實際 `lastCorrect === false`，最近答對後移除；不是虛構的待學清單。
- **進階**：四段原創旅行表達與例句，不假裝完整文法課程，不記錄虛構完成度。
- **模擬測驗**：20 題全假名綜合練習；清楚標示「日檢題庫尚未提供」。不是 JLPT 模擬考或程度評量。
- 「を／ヲ」表記 `wo`、作助詞讀 `o`；「ぢ／ヂ」與「づ／ヅ」採現代標準日語常見的 `ji`、`zu` 讀音，干擾選項會去除重複讀音。

## Google 登入與 Firebase

執行時取得 `import.meta.env.BASE_URL + 'cloud-config.json'`，不是網域根目錄的絕對路徑。設定檔放在 `public/cloud-config.json`，由基礎設施設定者提供與維護。形狀如下，**這不是要填私密憑證**：

```json
{
  "apiKey": "Firebase web API key",
  "authDomain": "your-project.firebaseapp.com",
  "projectId": "your-project",
  "appId": "Firebase web app id"
}
```

可另外帶 `storageBucket`、`messagingSenderId` 等標準 Firebase web 設定。不要放服務帳號、私鑰、OAuth client secret 或使用者 token。

使用 `GoogleAuthProvider` + `signInWithPopup`。Google 登入需在 Firebase Console 啟用，並將正式網站網域列入授權網域。使用 `localhost` 開發；`127.0.0.1` 若未授權會被拒絕。彈窗被擋或使用者取消會明確提示重試。刻意不自動改用 redirect：GitHub Pages 與 Firebase authDomain 不同源，瀏覽器第三方儲存限制使 redirect 不是可靠後備；允許彈窗後重試較可預期。

前端僅接受 `cscscs62066206@gmail.com` 且 `emailVerified === true`；其他帳號立即登出，不讀取其資料。這只是 UX 限制，真正保護必須由 Firebase 安全規則獨立執行。登入／登出會重置畫面中的帳號進度及進行中測驗；各 uid 與訪客使用不同本機快取，不偷偷混合。

Firestore 路徑與四欄 schema 見 [`SCHEMA.md`](./SCHEMA.md)：

```text
users/{uid}/progress/{characterId}
  attempts: increment(1)
  correct: increment(0 or 1)
  lastCorrect: boolean
  lastReviewed: serverTimestamp()
```

用 `onSnapshot` 即時讀取及 `setDoc(..., {merge:true})` 原子增加作答，避免多裝置讀取後覆寫累計數。伺服器時間不是客戶端自製 timestamp。第一次連線只收到 memory cache 快照時，不會清空本機帳號備份，也不開放測驗寫入，直到收到伺服器資料。

**自動化測試不代表已驗證使用者的真實 Google 登入。** 正式帳號仍須由本人在手機與桌面瀏覽器完成互動登入、作答，並確認另一裝置更新。Google 登入 provider、安全規則及免費 Firestore 已設定並讀回驗證；GitHub Pages 公開網站已部署，桌面／手機訪客作答測試與官方 Google 登入視窗導向已驗證。跨客戶端原子計數及即時同步另以 Firestore emulator 驗證，不能冒充正式手機／電腦登入驗收。

## 儲存狀態與離線限制

- 訪客進度只是這個瀏覽器的 `localStorage` 快取，並非雲端資料。登入後不會自動把訪客紀錄加進帳號，以免重複計數。
- 帳號的 UI 顯示「連線中／儲存中／已同步／離線／錯誤」；只有收到非快取、無待寫入的伺服器快照才宣告雲端確認，不把 localStorage 成功寫入當成雲端成功。
- Firestore 使用預設 **memory-only cache**，避免把 SDK 持久資料留給另一個帳號。已連線的分頁暫時離線，SDK 可在同一分頁排隊寫入，恢復網路後送出。**關閉／重載分頁前尚未傳送的 memory queue 不保證保留或自動重播**；畫面會提醒保持開啟及匯出備份。登出有待寫入時會要求確認。
- 本機帳號快取只作離線顯示；伺服器資料為權威。未確認作答在重新載入後可能不在伺服器紀錄內，不能把備份當作成功同步證明。
- 本版沒有 service worker，不保證全新離線開啟網站或離線重新整理可用。Google Fonts 是可選視覺資源，失聯會退回裝置字型。
- 所有統計都來自實際記錄，沒有假連續學習天數、假勳章或預填分數。

## 備份與範圍限制

側欄或結果頁可匯出 JSON，包含 `format`、`version`、匯出時間、訪客／帳號快取範圍、當下雲端狀態與逐字進度，供手動備份及日後遷移。**本版不提供 JSON 匯入**，避免不安全資料寫入與把累計數重複加進雲端。匯出不是雲端同步。

尚未提供：間隔複習排程、鍵盤拼字作答、完整 JLPT 課綱、聽解題庫、漢字筆順、跨裝置離線待傳佇列、帳號間資料移轉。本版旅遊句型不設完成紀錄。

## 檔案分工

- `src/kana.js`：教材資料。
- `src/core.js`：純函式測驗與進度計算。
- `src/progress.js`：帳號資格、快取驗證、原子寫入欄位與快照策略。
- `src/cloud.js`：Firebase 真實登入、即時資料、寫入狀態。
- `src/speech.js`：日語聲音取得，無不正確語音回退。
- `src/main.js`、`src/style.css`：介面與互動。
- `tests/`：核心與瀏覽器測試；`evidence/`：實際測試產物。
- `public/cloud-config.json`、`firebase.json`、`firestore.rules`、`.firebaserc` 與 `ops/` 基礎設施交接文件由主代理維護。
