# 主畫面／favicon 飯糰圖示交接

## 範圍與來源
- 僅替換網站捷徑／favicon 圖示；名稱仍為 **日和・日語自習室**。
- 圖案直接取自 `src/main.js` 的既有 `mascot` HTML 與 `src/style.css` 的原始 `.riceball`／五官／海苔 CSS，沒有重畫或換成通用飯糰。
- `scripts/generate-app-icons.mjs` 用既有 Playwright/Chromium 重新渲染；不改原網站角色、CSS、應用 JS、雲端、Firestore schema/rules 或學習功能。
- 背景不透明 `#161f29`；角色寬約畫布 70%，保留安全邊界，讓 iOS 自行套圓角。

## 檔案／快取
- `public/icons/riceball-v1-{32,180,192,512}.png`：32 favicon、180 Apple touch、192/512 manifest。
- `index.html` 宣告 apple-touch-icon、PNG favicon、manifest，全部使用 `/nihongo-study/` 子路徑。
- `public/manifest-v1.webmanifest` 的 name/short_name 均保持完整原名，display 明確為 `browser`；沒有新增 service worker、離線、standalone 或完整 PWA 功能。
- 圖示與 manifest 使用版本化檔名。日後更換圖片需升版並更新 metadata／測試，避免裝置快取舊檔。

## 備份與驗證
- 修改前備份：`/root/nihongo-backups/before-riceball-icons-20261225T215110Z.tar.gz`（root-only，未加入 repo）。
- `tests/app-icons.test.js` 先確認缺少 metadata／manifest 時 RED，再以實作 GREEN；測試原名、Pages 路徑、manifest、PNG 簽章／尺寸／RGB 無透明色。
- `npm test`：39/39；`npm run build`：通過；`npm audit --omit=dev`：0 vulnerabilities；既有 Firebase 大 chunk 警告仍存在。
- `npm run test:e2e`：既有 browser/course/kana-chart 三組通過；使用本機 dev，非本人 Google 登入驗收。
- `APP_URL=http://127.0.0.1:5176/nihongo-study/ node tests/app-icons-browser.mjs`：實際 production build 放在 Pages 子路徑，驗 metadata／manifest、4 張圖片解碼、全像素不透明、安全邊界、手機 smoke、無 pageerror。Vite 現有 base `./`，dev root 不模擬公開子路徑靜態資產，因此 icon 測試使用子路徑靜態 preview，不改 Vite 設定。
- 圖示已視覺檢查：飯糰五官／腮紅／海苔保留，無裁切，沒有額外文字。
- 生成 build 的所有 JS/CSS 與改版前 docs/assets 逐位元一致；沒有任何應用功能程式變更。

## 發布與讀回
- 將 dist 原樣同步至 docs，保留 `.nojekyll`，依 main/docs 發布；須核對本 commit 的 Pages run 成功。
- `python3 /root/nihongo-tools/verify-public.py` 比對 docs 所有公開檔案 SHA-256（含 HTML、manifest、icons、JS/CSS、cloud-config）。
- `APP_URL=https://boom-uwu.github.io/nihongo-study/ node tests/app-icons-browser.mjs` 對正式站重驗。證據存 `/root/nihongo-tools/icon-evidence/`：`browser-icon-results.json`、`riceball-icon.png`、`mobile-site.png`。
- 實際 iPhone Safari「加入主畫面」原生 sheet 無法由 Linux Chromium 驗證；公開 Apple metadata／圖片已可驗證，不宣稱真機 sheet 已通過。

## iPhone 快取提醒
若仍看到舊綠色「日」：先關閉「加入主畫面」畫面，重新整理網站再開啟加入。既有主畫面捷徑不一定自動更新；需要時只移除該捷徑再重新加入（不要清除網站資料／帳號進度）。名稱保持 **日和・日語自習室**。
