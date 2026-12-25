# 假名文字表與直接點字發音

## 現行需求與取代範圍

用戶否定固定46例詞聯想功能。已移除course中的word/meaning/note/wordRomaji教材及data-word播放、例詞卡與說明；不再以它作完整單詞課程。舊SEQUENTIAL-HIRAGANA/WORD-ROMAJI交接已標示歷史狀態。本次不建立完整詞彙課程。

- 學習頁仍是平假名清音46字10行逐行練習；只剩精簡字卡與讀音，點字直接朗讀。同行10實答、解鎖、錯題、簽到與補簽規則不變。
- 文字頁以平假名／片假名分頁，清音固定5欄55格，其中46個原ID，や／わ／ん的缺位為無焦點空格。文字下方顯示讀音，遵守顯示讀音與羅馬／假名偏好。
- 五個分區同時存在：清音、濁音和半濁音25字、拗音33組、小寫っ／ッ、長元音。每種文字原有104個ID，原kana.js資料及測驗讀音未改。
- 文字表與學習字卡點字直接用既有ja-JP SpeechSynthesis，沒有先開卡片。聆聽不增加作答／熟練／寶石。錯題結果與複習仍可開原歷史卡片。
- を／ヲ文字表標o、發音用お／オ，說明仍註明wo表記；測驗原romaji保持wo。
- 促音不能作獨立正常音節播放，用完整組合聽節奏；長元音有えい／おう並非所有情況固定合音的限定，以及片假名ー。這些少量發音示例不是固定46例詞功能，不加入新假名ID或進度。TTS僅供參考，沒有口說評分。
- 主文字表練習固定抽目前script清音；濁音／拗音有自己的分區練習，不受上次review/group影響。明確點文字清state.review；待複習動作仍進錯題過濾頁。

## 檔案

src/kana-chart.js為表格與發音示例；src/main.js為整合／直接播放／導航修正；src/course.js刪固定例詞但保留序列與測驗；style.css為響應式表格。標準test:e2e含browser、course-browser、kana-chart-browser三套。另有tests/kana-chart.test.js。

## 已執行驗證

- 36個單元測試通過；三套標準E2E通過，包括真錯題→review→明確文字恢復完整表、分區範圍與清音主按鈕。
- build通過、npm audit --omit=dev為0、git diff --check通過；原Firebase707KB chunk警告非失敗。
- production產物未見demo-nihongo-rules/demo-api-key/courseHarness/questHarness/voiceCalls。
- 父級kana-chart-public-check.cjs以實際瀏覽器逐點兩套全部208原字ID，確認正確ja-JP文字派送（wo修正o），無彈窗／無計數；檢查五分區、五欄位置及手機不橫溢。這是Speech API spy，不能當實際聽音品質驗收。
- 父級sequential-all-rows-check.cjs實答全部10行100題通過；sequential-async-cloud-check.cjs非同步進度與每日10實答的隔離UI契約通過，非正式Google登入。
- question-voice-check.cjs確認選用探索4句題朗讀、讀音題無答前聲音且答後保留。
- 手機／桌面截圖在/root/nihongo-tools/kana-chart-parent-evidence，已檢查分區／可讀性／裁切。

## 邊界與備份

未改Firebase schema/rules/cloud與正式紀錄，未動其他專案。正式Google雙裝置本人同步及實際裝置聲音品質未代驗。

改前備份/root/nihongo-backups/before-kana-chart-20261225T170022Z.tar.gz，SHA256 6567f8fc8f05d01708b53a48be982c913469e1dd6246c3a0cd9789e464532be5。

初審曾發現文字導航未清review；實作子程序已在退出前修正並加入真錯題回歸。父級已重跑全部測試，另做有界獨立複審。實作子程序最後因429停止不代表程式失敗；父級承接剩餘交接／正式發布與readback。
