# webFindMe 接手紀錄

2026-12-18。本機獨立 Git main，webapp-kit 初始化 82137b7，首版功能 1c0c821。首次發布版本 v001。使用者已確認公開 [peterkuo/webFindMe](https://github.com/peterkuo/webFindMe)，origin 的 main 根目錄發布至 [GitHub Pages](https://peterkuo.github.io/webFindMe/)。webTimer、共用庫與其他產品均未改。沒有新增跨專案偏好。

## 產品與選擇

- 使用者指定手機、平板、實體工具感、極簡、安心。參考對話的兩個動作是「報位置」和「找位置」。本版採用暖白口袋羅盤，首頁指針示意，點擊才取位置。單次分享無效期，不會自動跟隨對方。使用者移動後要重傳。
- index.html、style.css 及 app.js 控制畫面、權限、前景定位與相片讀取。finder.js 用大圓距離與方位角。羅盤採 iOS 朝向或絕對方位加畫面旋轉角度，請平放。無感測時北朝上。定位誤差相加或至少 5 公尺以內隱藏箭頭，不能判斷樓層或保證已碰面。30 秒沒有新位置會重新取值。停止或離頁會解除監聽。
- HTTPS 用 #p=緯度,經度,誤差公尺,Unix秒數，讀入後移除片段。單檔與本機改發文字位置碼。可直接貼十進位經緯度。QR 是本機 qr.js 產生和辨識，不會開啟任意圖片網址。第三方聲明見 [RIGHTS.md](RIGHTS.md)。定位與圖片不寫入儲存。locales.js 有 18 語系，僅手動語言偏好寫入 webFindMe.language。
- version.js 共用於機身和 sw.js 快取。預覽白名單與快取清單須同步。Ctrl+S、⌘S 及問號下載 offline.html。執行方式見 [README](../README.md)。

## 驗收

- 已跑 node tools/icons.mjs、node tools/offline.mjs、node --test tools/verify.mjs，12 項通過。含座標邊界、跨日期變更線、誤差、旋轉、合成截圖 QR 往返、單檔無網路與儲存模擬、拒絕權限、取消、過期回呼、鍵盤事件、語系、授權及快取清單。本機離線檔 HTTP 200，回應內容與 155016 位元組建置檔一致。
- 桌面內建瀏覽器測試 390×844、360×800、768×1024、800×1280 及反向首頁。320×568 與 568×320 切換 18 種語言，主鍵高度位置穩定，無首頁捲動。驗證阿拉伯文重載、自動模式、繁中直達、說明、無效經緯度。獨立模擬預覽確認 QR 顯示、指針轉動、約 253 m 到 0 m、誤差內提示及停止。未取真實定位。
- 內建瀏覽器不允許開 file://，按鈕及快捷鍵未收到下載完成事件，相片選檔工具逾時。待實測單檔搬至空目錄斷網重開、實際下載、Mac ⌘S、相簿截圖辨識、系統分享、兩台手機互傳，以及真實 GPS 與羅盤。四類實機分別驗收 Safari 或 Chrome 瀏覽器和主畫面、直橫向、觸控、安全區、權限、回前景、斷網、重新連線及舊快取升級。非母語文案待校對。

## 下一步

在專案根目錄執行 `node tools/preview.mjs 4288` 開啟 [本機預覽](http://127.0.0.1:4288/?lang=zh-TW)。另開終端執行 `node tools/demo.mjs` 點輸出連結可模擬步行，僅本機，不納入 App。預覽網址不能跨裝置。

GitHub 已設定英文 About 與 Website。正式站有自動入口、18 個語系、canonical、hreflang 與 sitemap.xml。未提供本專案的 GoatCounter 或 Search Console 資料，未啟用統計、驗證或提交網站地圖。以 node tools/publish.mjs 發布，核對 git rev-parse HEAD、git ls-remote origin refs/heads/main、gh api repos/peterkuo/webFindMe/pages/builds/latest、線上版號、單檔與分享連結。後續版本依遠端遞增。
