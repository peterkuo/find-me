# webFindMe 素材與授權

2026-12-18 本機開發查核。TaiOne 僅作個人筆名，保留臺灣寄語。自有程式、文件與素材使用 MIT。根目錄 LICENSE 與單檔均保留兩份完整 MIT 聲明。

| 內容與來源 | 權利人及條款 | 處理 |
| --- | --- | --- |
| 本機 webapp-kit 範本、安裝文案及本專案程式與翻譯 | 2026 TaiOne，MIT | 保留原始聲明，商用與再散布保留授權。 |
| 羅盤、等高線、定位圖示及主畫面 PNG | 本專案自行繪製，MIT | SVG、CSS 及 tools/icons.mjs，系統字型無打包。 |
| [@paulmillr/qr 0.3.0](https://github.com/paulmillr/qr) | 2023 Paul Miller，套件提供 MIT 或 Apache-2.0，選 MIT | npm 套件 index.js 與 decode.js 加上瀏覽器包裝，移除 source map 連結，保留原註解及 LICENSE-MIT 於 qr.js 與 LICENSE。商用與再散布保留完整聲明。 |
| 使用者提供的 Gemini 分享對話 | 操作情境參考 | 未取用對話文字、程式、圖像或第三方品牌素材。 |

套件壓縮檔 SHA-256 為 `D32744663A484E79F24D9FE06B8699C31CFB29A45B547414FB3BD71A28843236`。無執行時 CDN、地圖服務或相片上傳。定位、方位、相機、剪貼簿及分享使用瀏覽器與作業系統提供的介面。掃描透過 getUserMedia 只請求影像，以既有 QR 套件在本機辨識，無新增相依。App 不儲存、上傳或錄製鏡頭影像，不主動開啟掃到的網址。定位連結與截圖含敏感精確位置，持有者可以留存或轉寄，不可撤銷。限本人同意分享固定地點。

2026-12-18 查核[智慧局商標檢索](https://cloud.tipo.gov.tw/S282/S282WV1/)，資料更新至 12 月 17 日。WEBFINDME 文字近似的 12 筆結果中未見完全同名。以申請案號 114053136、114053138 核對 TaiOne 設計字註冊 02553111（009、020 類）、02520391（042 類）。維持 webFindMe 產品名，自繪羅盤圖示，TaiOne 僅為普通文字作者署名，未使用他人的標誌或設計字。這是初步檢索，無法排除全部風險。

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) 供應公開的靜態檔案，主機會因安全需要記錄訪客 IP。分享座標位於 URL 片段，App 不將座標送至主機，不設位置追蹤後端。

## 瀏覽統計（2026-12-20）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽。未散布第三方統計程式。固定路徑和標題，排除網址參數、操作與輸入。服務會處理 IP 與瀏覽器資訊以辨識工作階段。見[隱私說明](https://www.goatcounter.com/help/privacy)和[使用條款](https://www.goatcounter.com/help/terms)。公開說明見 README，下載版不啟用。
