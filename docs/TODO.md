# TODO

## 補介面圖示母檔

請設計用的 agent 為下列圖示產生母檔，放進 `public/icons/ui/`，並補進 `docs/brand.md`「介面圖示」的表格。規格照同一節：畫布 24×24，線寬 1.9，圓端點、圓角接合，`stroke` 用 `currentColor`，不帶固定色。

目前這些圖示只以暫時的路徑內嵌在 `components/UiIcon.vue`。母檔完成後，用母檔的路徑取代 `UiIcon.vue` 裡對應的分支。

- [ ] 通知 `bell.svg`：`UiIcon` 的 `bell`。設定頁「系統通知」列
- [ ] 密碼 `lock.svg`：`UiIcon` 的 `lock`。設定頁「更改密碼」列
- [ ] 前往 `chevron-right.svg`：`UiIcon` 的 `chevron-right`。設定選單每一列右側的箭頭（`components/SettingsRow.vue`）

### 舊的內嵌圖示

下列圖示直接把 `svg` 寫在元件裡，沒有母檔，也沒有走 `UiIcon`。母檔完成後，在 `UiIcon` 加上對應的名稱，元件改用 `UiIcon`。

- [ ] 通知鈴鐺：`components/Navbar.vue` 的通知按鈕。目前是實心填色，和介面圖示的線條風格不同。和上面的 `bell.svg` 共用同一個母檔
- [ ] 相機 `camera.svg`：`pages/settings/index.vue` 的換頭貼按鈕
- [ ] 筆 `edit.svg`：`pages/settings/index.vue` 的修改名稱按鈕
- [ ] 勾 `check.svg`：`pages/settings/index.vue` 的儲存名稱按鈕
- [ ] 叉 `close.svg`：`pages/settings/index.vue` 的取消修改按鈕
