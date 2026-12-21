# TODO

## 補介面圖示母檔

請設計用的 agent 為下列圖示產生母檔，放進 `public/icons/ui/`，並補進 `docs/brand.md`「介面圖示」的表格。規格照同一節：畫布 24×24，線寬 1.9，圓端點、圓角接合，`stroke` 用 `currentColor`，不帶固定色。

目前這些圖示只以暫時的路徑內嵌在 `components/UiIcon.vue`。母檔完成後，用母檔的路徑取代 `UiIcon.vue` 裡對應的分支。

- [ ] 通知 `bell.svg`：`UiIcon` 的 `bell`。設定頁「系統通知」列
- [ ] 密碼 `lock.svg`：`UiIcon` 的 `lock`。設定頁「更改密碼」列
- [ ] 前往 `chevron-right.svg`：`UiIcon` 的 `chevron-right`。設定選單每一列右側的箭頭（`components/SettingsRow.vue`）
- [ ] 分享 `share.svg`：`UiIcon` 的 `share`。設定頁「邀請朋友」列、朋友頁搜尋列旁的邀請按鈕
- [ ] 複製 `copy.svg`：`UiIcon` 的 `copy`。設定頁信箱旁的複製按鈕
- [ ] 勾 `check.svg`：`UiIcon` 的 `check`。複製信箱成功後的回饋。和下方「舊的內嵌圖示」的勾共用同一個母檔
- [ ] 資訊 `info.svg`：`UiIcon` 的 `info`。設定頁「關於」列

### 舊的內嵌圖示

下列圖示直接把 `svg` 寫在元件裡，沒有母檔，也沒有走 `UiIcon`。母檔完成後，在 `UiIcon` 加上對應的名稱，元件改用 `UiIcon`。

- [ ] 通知鈴鐺：`components/Navbar.vue` 的通知按鈕。目前是實心填色，和介面圖示的線條風格不同。和上面的 `bell.svg` 共用同一個母檔
- [ ] 相機 `camera.svg`：`pages/settings/index.vue` 的換頭貼按鈕
- [ ] 筆 `edit.svg`：`pages/settings/index.vue` 的修改名稱按鈕
- [ ] 勾 `check.svg`：`pages/settings/index.vue` 的儲存名稱按鈕。母檔完成後改用 `UiIcon` 的 `check`
- [ ] 叉 `close.svg`：`pages/settings/index.vue` 的取消修改按鈕

## 補分享預覽圖

請設計用的 agent 產生連結預覽用的分享圖，朋友在 LINE、iMessage、Messenger 收到邀請連結時會看到這張圖。

- [ ] 分享圖 `public/og-image.png`：1200×630，PNG 或 JPG，檔案小於 300 KB。重要內容放在中間，避開四周約 60 px，因為部分 app 會裁成接近正方形。用品牌標誌、「分得好」和標語「共享生活，清楚分帳。」
- [ ] 圖完成後，在 `nuxt.config.ts` 的 `app.head.meta` 加上 `og:image`（完整網址 `https://splitwell.ika-studio.dev/og-image.png`）、`og:image:width`、`og:image:height`、`og:image:alt`，以及 `twitter:card` 設成 `summary_large_image`
