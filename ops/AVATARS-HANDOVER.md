# 個人頭像交接

## 功能／範圍
- 個人檔案 → 更換頭像：預覽、6 個原創選項（原飯糰／貓／兔／狐／布丁／雲）、上傳、儲存、取消。側欄個人入口、檔案頁、已登入帳號列共用已確認頭像；草稿不改側欄。
- 飯糰沿用現有 mascot markup/CSS。品牌、favicon、manifest 名稱「日和」完全不改；課程、發音、每日、偏好及進度匯出合約不改，匯出不包含私人照片。
- 訪客用 `nihongo-guest-avatar-v1` localStorage。容量錯誤不顯示成功。登入不自動合併，帳號照片不寫 localStorage；登出恢復獨立訪客頭像。

## 私人資料／限制
唯一新增 Firestore 文件：`users/{uid}/profile/avatar`。
```
{ version: 1, kind: 'preset' | 'photo', value: string, updatedAt: serverTimestamp() }
```
- preset value：`riceball|cat|rabbit|fox|pudding|cloud`。
- photo value：只接受 `data:image/jpeg;base64,/9j/...`，最多 136559 ASCII 字元，約 137 KB 文件、遠低於 1 MiB。前端實際 JPEG blob 最多 102400 bytes。
- 本機檔案僅 JPG/PNG/WebP、最多 5242880 bytes。先驗 MIME／signature／header 尺寸，再 browser 真解碼，再驗實際尺寸：每邊 1–8192、最多 24000000 pixels。不能輸入 URL 或 SVG。
- 置中正方形裁切（無拖曳調整），白底 256×256 canvas JPEG 重編碼，品質 .85/.7/.5/.3、移除原檔 metadata；預覽就是待儲存 JPEG。
- 規則只新增 exact avatar path 的 get/create/update；沿用原 owner(uid)：指定 email、verified、uid。exact keys/types/version/server time/preset allowlist/photo prefix+base64+length。list/delete/匿名／跨 uid／陌生人全部拒絕。規則不能解碼圖片驗像素或保證 JPEG 語意；這由客戶端處理，且只有 owner 可寫本人文件。
- 不用 Storage、公開 uploads 或 GitHub 存使用者照片，不啟用 billing／服務。既有 learning/game rules 逐字保持；沒有讀寫正式個人文件。
- 新訂閱只接既有 Auth callback。cache/pending snapshot 不作已確認；停止 unsubscribe、epoch+editor generation 擋切帳／晚回應。帳號儲存用 transaction（離線不排入 setDoc 待送佇列），await server ack 才顯示成功；畫面頭像由訂閱驅動，避免晚回應覆蓋其他裝置更新。
- 儲存 preset 是 whole document replacement，會移除原照片字串（不承諾 Firebase 平台備份立即抹除）。

## 備份／發布閘門
- source/rules：`/root/nihongo-backups/avatar-before-20261225T221244Z.tar.gz`（0600）。改前 `verify-rules.cjs` exact published/local 比對 PASS。
- exact 正式 release/ruleset：`/root/nihongo-backups/avatar-production-rules-before.json`（0600）。
- 父代理獨立複審通過（無阻擋），重跑47單元／完整E2E／頭像上傳瀏覽器／頭像規則模擬器通過。正式規則已最小發布且exact readback通過；前端依同次Git commit發布Pages並讀回。正式 owner Google 互動與本人雙裝置仍待本人驗收。
- 自行啟動的 Vite（5175 已占用，實際 fallback 5176；另 explicit emulator 5177）及 Auth/Firestore emulator 均已停止；測試用既有 5175 dev server 保持不動（PID 699700）。最後 ss 確認 5176/5177/18087/19099 無 listener。

## 已實跑
- RED：新 avatar/cloud 模組未存在、UI 更換入口未存在、emulator avatar allow 未存在、header parser 未存在時各有失敗輸出；再補實作通過。
- `npm test`：47 tests（含 avatar validation/store/editor/account switch race）；`npm run build`；`npm audit --omit=dev` 0 vulnerabilities。
- `APP_URL=http://127.0.0.1:5175/ npm run test:e2e`：原 journeys/course/chart + avatar guest upload/presets/cancel/save/reload/error、真 PNG/JPEG/WebP decode/reencode、置中裁切像素、偽造／SVG／過大檔／過大尺寸拒絕、390/320px overflow。
- `APP_URL=http://127.0.0.1:5175/ node tests/declutter-browser.mjs`：profile、More 匯出回歸。
- `node tests/avatar-emulator.mjs`：owner valid、extra/type/size/timestamp/URL/SVG、unauth/unverified/stranger/cross-uid/list/delete 拒絕；兩個獨立 SDK contexts 真 realtime photo→preset replacement。
- `node tests/avatar-account-browser.mjs`：真 Auth+Firestore emulator、兩個 browser contexts，照片／preset 同步與 reload、offline 不假成功、guest 不合併、logout 隔離、re-login。不是正式 Google。
- 原 `/root/nihongo-tools/{rules.test.mjs,game-rules.test.mjs,game-integration.test.mjs}` 全 PASS。拒絕測試的 PERMISSION_DENIED log 是預期結果。
- 生產 dist 無 emulator project/key/password/harness/fixture UID；新增行 injection/secret scan、`git diff --check` PASS。build 只有既有 Firebase 大 chunk warning。
- 圖片證據 `/root/nihongo-tools/avatar-evidence/{desktop,mobile,presets-desktop,presets-mobile}.png`，全部為測試合成色塊／內建頭像，無使用者照片。

## 重跑（全部本機，先啟動並確認 HTTP readiness）
```
cd /root/nihongo-study
/root/nihongo-tools/node_modules/.bin/firebase emulators:start --only firestore,auth --project demo-nihongo-rules --config /root/nihongo-tools/ui-emulator.json
# another terminal: normal Vite 5175 and explicit emulator Vite 5177
npm run dev -- --port 5175
VITE_FIREBASE_EMULATORS=true npm run dev -- --port 5177
python3 /root/nihongo-tools/setup-ui-emulator.py
npm test
npm run build
npm audit --omit=dev
APP_URL=http://127.0.0.1:5175/ npm run test:e2e
npm run test:avatar:emulator
APP_URL=http://127.0.0.1:5177/ npm run test:avatar:account
```
`avatar-emulator.mjs` 刻意沿用 `/root/nihongo-tools` 的 rules-unit-testing + 同一份 firebase SDK；混用 repo SDK 會因不同 module instance 而 invalid-argument。此檔不由 production import。帳號 UI 測試使用既有 DEV-only emulator harness。測試完停自己啟動的 Vite/emulator。

## 發布／重驗命令（發布前須 review 通過）
```
cd /root/nihongo-study
/root/nihongo-tools/node_modules/.bin/firebase deploy --only firestore:rules --project nihongo-study-38258
node /root/nihongo-tools/verify-rules.cjs
npm run build
# 依既有發布流程，將 dist 同步至 docs、保留 .nojekyll；限定本次檔案 commit/push
# GH_CONFIG_DIR=/root/nihongo-tools/gh-auth，檢查 Pages main/docs build
python3 /root/nihongo-tools/verify-public.py
```
先 exact rule readback 再前端發布。若任何驗證失敗停止，不擴改既有規則或讀寫正式進度；回滾不要刪除使用者 avatar 或既有 learning/game 文件。
