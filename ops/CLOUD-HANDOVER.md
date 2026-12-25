# 雲端部署與驗收界線

此專案與既有好居所及其他站點獨立。

- GitHub：boom-uwu/nihongo-study，公開原始碼；任何私人金鑰、OAuth憑證、資料庫匯出均不可提交。
- 網站：預期 https://boom-uwu.github.io/nihongo-study/ ，GitHub Pages 使用 main 分支 /docs 編譯產物。
- Firebase：nihongo-study-38258；Web App nihongo-study-web。
- Firestore：(default)，asia-east1，STANDARD，啟用刪除保護；確認 freeTier=true。
- Billing：本次確認 billingEnabled=false，沒有綁定帳單或啟用付費方案。
- Google Authentication：已啟用；authorizedDomains 包含 boom-uwu.github.io。
- public/cloud-config.json 為官方網站公開設定，不是管理員憑證。資料隔離由 firestore.rules 強制執行，不能靠隱藏 API key。
- Google 帳號登入會由使用者自行在官方視窗完成；Firebase CLI 管理授權不等同網站使用者登入。

## 進度安全

Firestore僅開放指定owner email且email_verified=true的本人uid資料：`users/{本人uid}/progress/{characterId}`保留固定attempts/correct/lastCorrect/lastReviewed，整數計數須符合每次一次作答遞增；另有`meta/game`、`meta/placement`、`meta/preferences`供簽到／寶石、程度探索與偏好同步。禁止跨uid及任意資料覆寫；詳見`DAILY-DARK-HANDOVER.md`。無公開房源、LINE/FB或其他正式資料。

已驗收：Firestore emulator owner讀寫/list、陌生/未驗證/匿名拒絕、跨uid拒絕、額外欄位拒絕、任意計數跳增拒絕；兩個獨立SDK context並行作答且realtime listener一致。正式規則release已讀回並逐字比對本機；公開匿名Firestore HTTP403。

Emulator測試使用模擬身份，不代表真實Google互動登入已驗。上線後仍需使用者在手機與電腦完成Google登入，做題並互相確認進度同步。不得以mock或本機快取替代這項驗收。

## 再發布

npm ci
npm test
npm run build

將 dist 內容複製到 docs，保留 .nojekyll；commit/push 後檢查 Pages build 和正式網址，確認 HTML/CSS/JS/cloud-config 全部是最新。不要以dev server正常推斷Pages已發布。

## 轉本機

保留全部原始碼、Firebase公開設定與安全規則；可先維持Firebase同步、只更換前端託管。新網域需加入Firebase authorizedDomains。若連Firebase也要移除，需另行建立本機登入及同步後端並遷移進度，不是只複製靜態檔即可。網站JSON匯出可保留進度備份，但本版未承諾支援匯入。
