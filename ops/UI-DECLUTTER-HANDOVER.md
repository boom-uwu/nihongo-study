# 導覽與文字減量

## 本次範圍
- 移除側欄底部「日々／不用一次學會全部／匯出學習進度」宣傳卡。
- 「個人檔案」從主導覽移到側欄底部，只有一個入口；選中狀態、aria-current、鍵盤焦點維持。手機在主導覽後自然接一列，不使用原本會隱藏的 sidebar-bottom。矮桌面側欄可捲動，更多選單改為行內，避免裁切。
- 更多選單保留實際 JSON 匯出按鈕（原有 moreView 並非選單的實際入口）。結果頁匯出仍在。
- 刪除裝飾英文字眉、側欄標語、飯糰對話泡泡、頁尾鼓勵文字、重複學習筆記與旅行頁技術註腳。旅行教材範圍／不記完成度合併成一行，發音需求仍在幫助。
- 不作全站隱藏 small／p／eyebrow。保留中文操作指引、課程行數、羅馬讀音、日文示例／教學、統計、狀態錯誤、訪客／帳號界線、補簽價格／條件及確認流程。品牌仍日和，圖示／manifest 未改。
- 不改 Firebase、規則、schema、教材資料或實際學習紀錄。

## 驗證
- 先跑新 tests/declutter-browser.mjs：原版因「個人檔案仍在主導覽」失敗，再移動入口。
- 新 tests/declutter.test.js 先因 NIHONGO STUDY 尚在而失敗，再減量；全單元 41/41。
- npm run build 通過；npm audit --omit=dev：0 vulnerabilities。既有 Firebase >700 kB chunk 提醒保留，不是編譯失敗。
- npm run test:e2e 原三套全通過；沒有弱化／刪除既有斷言。browser.mjs 另增加桌面／手機帳號 fixture 個人檔案入口斷言；這不是真實 Google 登入。
- node tests/declutter-browser.mjs：1440／390／320px 訪客個人檔案與學習畫面、各主要頁面無水平溢位；唯一底部入口／active／aria-current／可聚焦；1100×600 矮桌面與更多匯出下載通過。
- 證據 /root/nihongo-tools/declutter-evidence/；正式站可用 APP_URL=https://boom-uwu.github.io/nihongo-study/ UI_EVIDENCE=/root/nihongo-tools/declutter-public-evidence node tests/declutter-browser.mjs 重驗。
- 發布 dist→docs/.nojekyll；推 main 後核對 Pages run 的 head_sha 與逐檔 public bytes。公開逐檔驗證結果 /root/nihongo-tools/public-evidence/assets-verification.json。

## 尚待本人驗收
正式 Google 互動登入與本人跨裝置同步仍需使用者親自完成；fixture 只證明 UI 契約。Chromium 截圖不等於 iPhone 原生加入主畫面或可聽語音品質驗收。不得清除網站資料來更新 UI。
