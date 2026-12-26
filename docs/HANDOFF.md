# webFindMe 接手紀錄

## 目前狀態（v017 · 2026-12-26 Wave3-Flagship90 審查修繕）

- **目前做到哪**：已依 `docs/REVIEW.md` 完成 `v017` Top 3 與關鍵 Bug／體驗修繕、重建 `offline.html`、通過全套單元測試與共用庫 Lint／Smoke 驗收，並準備提交與推送 `origin/main`。
- **本版核心變更**：
  1. **「停止尋找」誤觸防護與記憶體暫存 Undo（Top #1）**：從 `active` / `waiting` 按 `#back` 返回首頁時，僅於 JS 記憶體暫存上一筆 `target`（絕不寫入 `localStorage`、超時或 `pagehide` 自動銷毀），透過互動式 `#toast` 顯示「已停止尋找 · 復原」（5.5 秒），單手誤觸可一秒救回導航。
  2. **品牌抬頭對齊與 `by TaiOne`（Top #2）**：`header > .brand` 去除舊稱 `webFindMe`，改為隨 18 語系同步的產品名稱（`#brandName`），同列右側補上純文字不可點擊的 `by TaiOne` 與版號 `v017`。
  3. **輸入框即時解析預覽、短網址前置引導與流程統一（Top #3）**：`#pickInput` 與 `#input` 綁定即時 `readPoint()` / `isShortMapUrl()` 預檢（有效座標即亮綠色預覽並自動預填 `#pickName`；貼到 `maps.app.goo.gl` 等短網址免按送出直接亮出指引）；`#paste` 送出後統一先進入 `target` 確認頁再點 `#start`；`waiting` 等待定位期間持續顯示 `#placeName`。
  4. **質感與互動打磨**：`#enableCompass` 改為錶盤下緣精緻膠囊（不再覆蓋 `.pivot` 機械軸心，`unavailable` 時縮為低調提示）；`sent` 產出頁的 `#sentName` 預設收摺為「＋ 加上地點名稱／編輯地點名稱」輕按鈕以釋放垂直留白；子畫面新增桌面鍵盤 `Esc` 返回首頁；「？」內離線單檔按鈕 18 語系去工程師腔（「下載離線單檔」／`Save offline file`）。
- **怎麼測試**：
  - `node tools/offline.mjs` 重建 `offline.html`。
  - `node --test tools/verify.mjs`：**34 / 34 PASS**（含新增 `v017` Stop Undo、即時輸入預檢、`waiting` 保留地名與收摺式 `#sentName` 測試）。
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs find-me`：**PASS（0 error）**。
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs find-me`：**PASS（5/5 gates）**。
- **下一步**：
  - 由總控統一同步 `webApps` 公開清單版號至 `v017`。

## 舊版狀態（v016 · 2026-12-25 R2 規範升級、R053 分享、UI 打磨與 CI）

- **目前做到哪**：已完成 `v016` 實作與驗證、封存 `v015` 至 `history/v015.html`（`5c19ba8`）、重建 `offline.html`、補齊 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`，並準備單筆提交推送 `origin/main`（發布 GitHub Pages）。
- **本版核心變更**：
  1. **四層知識庫**：`docs/KNOWLEDGE.md` 對齊 `webapp-kit` `d6540e5` 四層結構（保留既有願景、憲法、原話與踩坑，精簡於 150 行內）。
  2. **穩健性底線**：`webFindMe.language` 讀寫包 `try/catch`、帶 `storageSchemaVersion = 1`、支援舊版純字串遷移與損毀 JSON 安全降級；維持 `tools/history.mjs` 要求的 `localStorage.getItem/setItem/removeItem` 字面呼叫。新增全域 `error`/`unhandledrejection` 低調逃生出口 `#crashGuard`（重設設定／重新載入／關閉）。確保零外部執行期 CDN 依賴。
  3. **系列一致性與 UI/UX 打磨**：`style.css` 補齊共用 CSS Design Tokens（`--bg`、`--surface`、`--ink`、`--accent`、`--line`、`--radius`、`--tap-min: 44px`）、統一 `:focus-visible`、`@media (prefers-reduced-motion: reduce)`；修正 `#version`（`#5f625a`）與 `.primary` 頂部（`#d14d22 → #be3d14`）達 WCAG AA 對比；新增 header 間距、圓形 hover 底色、input 內凹微陰影、`#coords` `tabular-nums`、`#qr` 柔邊框與 `#offline` 快捷鍵 badge 對齊。
  4. **微互動與 R053 分享鍵**：複製位置碼與分享網址改採不擠動版面的 1.8 秒自動淡出 `#toast` / `#helpToast`（`<dialog>` top-layer 專屬）；R053 `#shareApp` 置於「？」說明頁頂端（守住首頁極簡雙鍵），優先呼叫 `navigator.share`，否則複製乾淨正式網址 `https://peterkuo.github.io/find-me/`（不洩漏片段或本機路徑），附 18 語系完整翻譯。補上 `?` 快捷鍵開說明（輸入欄內略過），保留 `Esc` 與 `Ctrl/⌘+S`。
  5. **Open Graph 與 CI**：`index.html` 補齊 `og:type`、`og:title`、`og:description`（`og:url` / `og:image` 置於 `<!-- web:head -->` 以保持 `offline.html` 無外部 URL）。新增 `.github/workflows/verify.yml`、`tools/smoke.mjs` 並匯出 `tools/preview.mjs` 的 `isAllowedPreviewFile`。
- **怎麼測試**：
  - `node tools/offline.mjs`、`node --test tools/verify.mjs`（**33 / 33 PASS**，含新增 R2 基線、DOM 唯一 ID、Design Tokens、Open Graph、R053、錯誤逃生出口與 `schemaVersion` 儲存測試）。
  - 本機預覽：`node tools/preview.mjs 4387`；CI 煙霧測試：`node tools/smoke.mjs`（需 Playwright，GitHub Actions 自動安裝）。
  - 本輪已用系統無頭 Edge CDP 驗證（測完已移除暫存腳本）：`1280×800`、`390×844`、`320×568` 全數 0 `console.error`、0 `pageerror`、0 失敗請求、0 水平溢位；`?` 開說明、`#shareApp`（share 與 clipboard 雙路徑）、`#helpToast` 1.8s 自動淡出不擠動版面、指定集合點產 QR、`#copy` 零偏移 Toast、損毀 JSON 還原、`schemaVersion: 1` 語系持久化、`#crashGuard` 觸發與 `offline.html`（`file://`）皆 PASS。
- **已知限制**：
  1. 本機未安裝 Playwright，故本機以 Edge CDP 煙霧驗證；Playwright 腳本將在 GitHub Actions CI 執行。
  2. 短網址展開限制、本機環境直連 `peterkuo.github.io:443` 逾時及實機 iPhone／Android 權限／鍵盤／GPS／兩機交換仍待後續實測。
- **下一步**：
  1. 確認 GitHub Actions CI 首跑與 Pages 部署完成後，以手機開啟 https://peterkuo.github.io/find-me/ 實測 `v016`（R053 分享、Toast、`?` 快捷鍵與指定集合點）。
  2. 由協調者批次同步 `webApps` 公開清單版號至 `v016`（本輪依指示不直接改 `webApps`）。

## 舊版狀態（v015 · 2026-12-24 階段收尾）

- **目前做到哪**：已完成 `v015` 實作、驗證、本機提交（`de5ba3d`）與發布推送（`5c19ba8b0d150cb05ada949bd1e96930658b651f`，已自動封存 `v014` 至 `history/`）。GitHub Pages API 回報 `5c19ba8` 已建置完成（`status: built`），本機測試清單（`webapp-kit/webApps.html`）已刷新。
- **本版核心變更**：
  1. **「報位置」改為先選再定位**：首頁維持極簡口袋羅盤與「報位置」「找位置」兩鍵；點「報位置」進選擇頁（不立即要求 GPS 權限），可選「使用目前位置」或「指定集合點」。
  2. **純本機離線解析地圖完整網址**：`finder.js` 支援 Google Maps（優先精準圖釘 `!3d...!4d...`，其次 `q=`/`query=`/`ll=`/`daddr=`/`destination=`/`center=`，再其次 `/@lat,lng`，並自動帶入 `/maps/place/...` 地名）、Apple Maps、OpenStreetMap、`geo:` URI 與全形逗號座標。偵測到 `maps.app.goo.gl`、`goo.gl/maps`、`g.co/kgs`、`maps.apple/p` 等短網址時顯示專屬引導提示。「找位置 → 貼上」同步支援。
  3. **選填集合點名稱與指定地點標示**：最多 40 字元，編碼於 URL `#p=lat,lng,acc,sec&n=...`（只留 fragment、不進 HTTP 與統計、相容舊版無名連結）；指定點以 `time=0, accuracy=0` 區分，畫面標示「指定集合點 · 非發起人即時位置」，產出頁可即時編輯名稱更新 QR Code 或按「變更地點」返回修改；收件人確認頁與尋找途中皆顯示地點名稱。
  4. **18 語系與文件**：`locales.js` 補齊 18 語系文案，`AGENTS.md`、`README.md`、`offline.html` 已同步。
- **怎麼測試**：
  - 重建離線檔與執行全套測試：`node tools/offline.mjs`、`node --test tools/verify.mjs`（目前 **32 / 32 PASS**）。
  - 本機預覽：`node tools/preview.mjs 4387`；步行模擬：`node tools/demo.mjs 4386`；鏡頭模擬：`node tools/demo.mjs 4292 --camera`。
  - 本次已通過靜態檢查（9 支 JS 語法、60 個唯一 DOM `id`）與無頭 Edge 檢查（桌面 `1280×800`、手機 `390×844` 無水平溢位、0 `console.error`、0 `pageerror`、0 失敗請求）。
- **已知限制**：
  1. 純前端離線架構無法展開 Google Maps / Apple Maps 短網址（`maps.app.goo.gl` 等受 CORS 限制），已改以明確提示引導長按複製經緯度或貼完整網址。
  2. 本機終端直連 `peterkuo.github.io:443` 逾時，尚未由終端驗證線上 `version.js`／`offline.html` HTTP 回應。
  3. 實機 iPhone / Android 的鍵盤動畫、真實 GPS、羅盤轉向與兩機交換仍待實測。
- **下一步**：
  1. 提交本次收尾更新的 `docs/HANDOFF.md` 與 `docs/KNOWLEDGE.md`（若使用者同意）。
  2. 公開目錄 `webApps` 鎖現已釋放，執行 `node tools/publish-app.mjs find-me --sync`（在 `webapp-kit` 目錄）沿用已發布的 `v015` 補完公開目錄同步（不重發 App）。
  3. 用手機開啟 https://peterkuo.github.io/find-me/ 實測 `v015` 的「指定集合點」、地點名稱與鍵盤顯示。

## v014 發布 · iPhone 鍵盤與指南針

- 本次是使用者直接確認的產品修改。已確認存檔並發布，沿用預覽 v014。前版 1f0f6b2（v013）已核對 GitHub 與 Pages 部署，依發布流程封存。正式網址 https://peterkuo.github.io/find-me/ ，由 peterkuo/find-me 的 main 根目錄發布。先前歷史紀錄的北向備援與平拿指示已取消。
- iPhone 實測回報鍵盤仍會蓋住輸入欄。R016 的前次模擬未涵蓋真機。手機編輯時收起掃描區，欄位至少 16px，依可見區、縮放、位移調整，送出和返回按下時維持焦點，失焦恢復。可輸入有負號的座標、連結與位置碼。
- 首頁被動接收已授權的讀值，點盤面才主動請求方位，無須 GPS。報位置、開始尋找也能請求。外圈標示 N/E/S/W，QR 保持固定，橘色單箭頭只在找位置且誤差範圍未重疊時顯示。方位無效、過久未更新或裝置翻面時不顯示方向。停止尋找清除座標與 GPS 監聽，回到首頁可繼續當指南針使用。
- 方向採 iOS 磁方位或絕對方向，以 W3C Z-X-Y 角計算轉至螢幕朝上的最短旋轉，再加畫面旋轉角度。受磁偏角、磁場干擾與感測器影響，接近垂直時尤須實測。來源見 [W3C](https://www.w3.org/TR/orientation-event/) 和 [WebKit](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/ios/WebCoreMotionManager.mm)。無新增外部程式依賴。
- 已重建 offline.html，30 項 Node 測試通過。含手動授權、拒絕及晚到、異常與過期讀值、轉過北方、合成傾斜和旋轉、定位、單檔 QR 掃描與鍵盤模擬。桌面內建瀏覽器 v014 在 390×340、844×180 共 18 語系各兩組確認欄位、送出與無效值提示可見。另驗證失焦保留內容、模擬步行、首頁啟用、QR 外圈及直橫向。未取用真實感測、定位或相機。預覽階段共用清單 Local v014、Pages v013。部署後以正式站 version.js、離線檔及兩份清單交叉核對。
- 預覽用 `node tools/preview.mjs 4387`。模擬用 `node tools/demo.mjs 4386`。舊 4293 埠曾讀到 v001 快取，請核對畫面版本。區網 HTTP 供鍵盤與排版測試。iPhone Safari 及主畫面需 HTTPS 實測權限、鍵盤動畫、轉向與自然手持，對照平放時四方位、拒絕、重新開啟及兩機離線掃描。iPad、Android 手機與平板實機也待驗。

## v011 發布 · R016（批次 #235）

- 修正鍵盤令整個視窗一起縮小時，焦點欄位留在畫面外的問題。只在焦點或可視尺寸變更時調整，保留手動捲動及鍵盤覆蓋時原有的空間處理。只調整找位置的貼上欄位，保留定位、掃碼、分享流程。未使用真實定位、感測器或兩台裝置交換。
- 26 項測試通過。Edge 在本機、模擬安裝模式及單檔驗證縮窗、旋轉尺寸、可視區縮小與復原。18 語系 × 390×400、844×200 在 900 ms 內欄位完整可見。首次重排 130 ms 時偶有尚未就位。
- 批次 #242 依使用者確認，沿用上述預覽版號提交、封存上一版並發布到 GitHub Pages。手機與平板實機待驗。

## v010 更新說明（R030）

- 「？」把更新與下載說明各自放在對應操作旁。另存目前版本不會更新主畫面版。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，依本輪授權提交及發布，手機實測待確認。

## v009 螢幕鍵盤修正

- 模擬 390 × 844、可視高度 476px，原本座標欄下緣超出 198px，頁面無剩餘捲動距離。編輯時依可見高度補足捲動空間，優先露出整個貼上表單，收起後清除留白。
- webapp-kit 已新增螢幕鍵盤遮擋與捲動驗收。以 origin/main 的下一版預覽，重建 offline.html，`node --test tools/verify.mjs` 通過 25 項。本機及正式版共用 v009。
- Windows Edge 模擬鍵盤可見範圍、直橫向、部分安全區及頂端位移，手機直橫向比對 18 語系，另測平板尺寸。區網及離線單檔已檢查找位置表單、貼上欄、送出鍵及無效值提示，未使用實際定位。
- 待實機確認 iPhone Safari 和主畫面開啟時的鍵盤動畫、欄位切換、旋轉、捲動與收起復原，再依序測 iPad、Android 手機和平板。

## v006 正式站瀏覽統計

- 使用 taione 的 GoatCounter，限定正式站 /webFindMe/ 及其 index.html。線上頂層頁面可見時只計一次，僅傳固定路徑、固定標題及隨機防快取值。不載入第三方統計腳本。此設定取代先前統計相關紀錄，搜尋驗證維持原狀。
- 執行 node --test tools/verify.mjs 檢查私人參數隔離及離線、預覽、其他路徑不計數。發布時另核對正式請求，後台收件須獨立確認。

## v005 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 保留 version.js 與原專案的操作保護。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 20 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

- 本次發布目標 v004，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「集合指南針」。Node 測試 30 項通過。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 安裝名稱跟隨當前介面，包含網址指定、手動選擇與切回自動。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 修改 tools/directory-names.json 或圖示後執行 node tools/offline.mjs，同步更新 home-names.js、18 份安裝檔與單檔離線版。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 手機尺寸模擬驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。另測 file:// 離線開啟。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v004，沿用 https://peterkuo.github.io/webFindMe/ 的 main 根目錄部署。

## 舊版手動更新與頂端檢查（歷史紀錄）

本次列入 [webApps](https://peterkuo.github.io/webApps/) 公開目錄，README 加入回程連結。當時首次成功快取後，僅在問號內按「檢查更新並安裝」才查版。新版下次啟動生效。

Edge 模擬手機、平板直橫向與安全區，測過重開、復線不換版、更新失敗保留原版，以及安裝後斷網重開。仍需在 iPhone、iPad 的 Safari 和主畫面實測頂端清晰度及工具列伸縮，Android 手機和平板 Chrome 亦待實機確認。

2026-12-18。本機獨立 Git main，webapp-kit 初始化 82137b7，首版功能 1c0c821。首次發布版本 v001。使用者已確認公開 [peterkuo/webFindMe](https://github.com/peterkuo/webFindMe)，origin 的 main 根目錄發布至 [GitHub Pages](https://peterkuo.github.io/webFindMe/)。webTimer、共用庫與其他產品均未改。沒有新增跨專案偏好。

## v002 離線相機掃描

- v002 包含 b1821ee 的「找位置 → 掃描 QR Code」。連線時若仍顯示 v001，等新快取安裝完成，關閉舊頁後由相同瀏覽器或主畫面入口重開，確認左上角顯示 v002 且找位置頁有掃描鍵，再斷網測試。已同步 webapp-kit c139464 規則快照，發布驗收後附正式首頁 QR Code，與 App 內的個人位置碼分開。
- 點掃描才要求相機，優先後鏡頭，不取音訊。以預覽中央正方形每隔約 180 ms 交給既有 QR.decode 辨識。讀到有效位置才進入確認，不導向 QR 指定的網站。按開始尋找才申請定位與方位權限。完成、取消、說明、隱藏頁面或鏡頭中斷會釋放串流，拒絕授權仍可用照片及手動輸入。
- 更新後需讓兩端在連線時載入新版並確認斷網重開。用甲顯示位置碼，乙在 App 內掃，確認不離開頁面、不開相簿。用兩支實機補驗對焦、旋轉、權限、切背景、離線定位、照片備援及掃描後鏡頭指示燈熄滅。

## 產品與選擇

- 使用者指定手機、平板、實體工具感、極簡、安心。參考對話的兩個動作是「報位置」和「找位置」。本版採用暖白口袋羅盤，首頁指針示意，點擊才取位置。單次分享無效期，不會自動跟隨對方。使用者移動後要重傳。
- index.html、style.css 及 app.js 控制畫面、權限、前景定位與相片讀取。finder.js 用大圓距離與方位角。羅盤採 iOS 朝向或絕對方位加畫面旋轉角度，請平放。無感測時北朝上。定位誤差相加或至少 5 公尺以內隱藏箭頭，不能判斷樓層或保證已碰面。30 秒沒有新位置會重新取值。停止或離頁會解除監聽。
- HTTPS 用 #p=緯度,經度,誤差公尺,Unix秒數，讀入後移除片段。單檔與本機改發文字位置碼。可直接貼十進位經緯度。QR 是本機 qr.js 產生和辨識，不會開啟任意圖片網址。第三方聲明見 [RIGHTS.md](RIGHTS.md)。定位與圖片不寫入儲存。locales.js 有 18 語系，僅手動語言偏好寫入 webFindMe.language。
- version.js 共用於機身和 sw.js 快取。預覽白名單與快取清單須同步。Ctrl+S、⌘S 及問號下載 offline.html。執行方式見 [README](../README.md)。

## 驗收

- 已跑 node tools/icons.mjs、node tools/offline.mjs、node --test tools/verify.mjs，16 項通過。含座標邊界、跨日期變更線、誤差、旋轉、合成截圖 QR 往返、單檔無網路與儲存模擬、拒絕權限、取消、過期回呼、鍵盤事件、語系、授權及快取清單。新測試在無網路的單檔執行環境用合成影格驗證網址碼與單檔位置碼、無效碼續掃、拒絕、播放失敗、授權晚到、取消及釋放。
- 桌面內建瀏覽器測試 390×844、360×800、768×1024、800×1280 及反向首頁。320×568 與 568×320 切換 18 種語言，主鍵高度位置穩定，無首頁捲動。驗證阿拉伯文重載、自動模式、繁中直達、說明、無效經緯度。獨立模擬預覽確認 QR 顯示、指針轉動、約 253 m 到 0 m、誤差內提示及停止。本次「找位置」頁也已核對上述十種直橫向尺寸，兩個最小尺寸切換 18 語系後掃描鍵不移動。另用瀏覽器模擬串流確認辨識台北 101 測試點、開始尋找顯示約 253 m、橫向取景與返回。未取真實定位或鏡頭。
- 內建瀏覽器不允許開 file://，按鈕及快捷鍵未收到下載完成事件，相片選檔工具逾時。待實測單檔搬至空目錄斷網重開、實際下載、Mac ⌘S、相簿截圖辨識、系統分享、兩台手機互傳，以及真實 GPS 與羅盤。四類實機分別驗收 Safari 或 Chrome 瀏覽器和主畫面、直橫向、觸控、安全區、權限、回前景、斷網、重新連線及舊快取升級。非母語文案待校對。

## 下一步

在專案根目錄執行 `node tools/preview.mjs 4293` 開啟 [本機預覽](http://127.0.0.1:4293/?lang=zh-TW)。另開終端執行 `node tools/demo.mjs` 點輸出連結可模擬步行，僅本機，不納入 App。執行 `node tools/demo.mjs 4292 --camera` 可在 [掃描模擬](http://127.0.0.1:4292/?lang=zh-TW) 試跑合成鏡頭與步行。預覽網址不能跨裝置。

GitHub 已設定英文 About 與 Website。正式站有自動入口、18 個語系、canonical、hreflang 與 sitemap.xml。未提供本專案的 GoatCounter 或 Search Console 資料，未啟用統計、驗證或提交網站地圖。以 node tools/publish.mjs 發布，核對 git rev-parse HEAD、git ls-remote origin refs/heads/main、gh api repos/peterkuo/webFindMe/pages/builds/latest、線上版號、單檔與分享連結。後續版本依遠端遞增。

## v012 · 直接更名

- webFindMe 移至 [find-me](https://peterkuo.github.io/find-me/)，保留 Git 歷史、舊版封存與原有偏好儲存鍵。舊圖示可能需要從新網址重新加入主畫面。後續使用新專案名稱，較早的紀錄沿用當時路徑。
