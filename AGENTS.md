# find-me 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 先查 README.md、docs/HANDOFF.md、docs/RIGHTS.md 和 Git 工作區。保留既有修改。新偏好依共用流程維護，不在多個專案重複改寫。
- 修改後執行 `node tools/offline.mjs`、`node --test tools/verify.mjs` 及產品測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。按階段本機存檔。
- 收到明確「存檔並發布」才依共用流程發布。確認該 App 的 GitHub 目的地、隱私、授權與 Pages 設定，乾淨的 main 使用 `node tools/publish.mjs`，不可跳過版本更新。另行等待 Pages 部署並核對線上版號及離線檔。

## 本專案特有需求

- 首頁維持口袋羅盤及「報位置」「找位置」兩鍵。「報位置」先選「使用目前位置」或「指定集合點」（本機離線解析經緯度與 Google Maps／Apple Maps／OSM 完整網址），並支援選填集合點名稱（只存在 URL `#` 片段內）。找位置時只更新使用者自己的定位。維持手動授權、停止清除及誤差提示。點羅盤可單獨啟用方向感測。外圈標方位，單向箭頭只指向目標，無可靠方向時隱藏方位與箭頭。
- 不記錄位置、相片或個人軌跡，不將分享碼放進統計或查詢參數。保留 QR 套件的 MIT 聲明。模擬定位僅可用於獨立本機測試。
- 產品測試由 tools/verify.mjs 一併執行。驗收含直橫向感測器、相簿、無網路與兩台實機交換。
