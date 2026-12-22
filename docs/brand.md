# splitwell｜分得好 · v1.2

**共享生活，清楚分帳。** 這句是暫定文案，改 `utils/brand.ts` 的 `brandTagline`。產品名稱在同一個檔案的 `brandName`。

色碼只維護 `assets/variables.sass`。`assets/global.sass` 的 `:root` 用這些變數輸出 `--sw-*`。介面預設淺色。深色角色寫在 `:root[data-theme="dark"]`，元件目前仍使用淺色 Sass，還沒有切換開關。

對比用線性化 sRGB 相對亮度，比值是 (亮側 + 0.05) / (暗側 + 0.05)。一般文字 AA 要到 4.5:1。大字（18pt，或粗體 14pt 以上）要到 3:1。辨識控制項所需的圖形和邊界通常要到 3:1。實測見 [contrast.md](contrast.md)。

## 原始色票

| Token | 色碼 | Sass | CSS |
|---|---|---|---|
| primary | `#527D70` | `$color_primary` | `--sw-primary` |
| dark | `#3D6357` | `$color_dark` | `--sw-dark` |
| secondary | `#C3D8C8` | `$color_brand_secondary` | `--sw-secondary` |
| soft | `#E7EFE9` | `$color_soft` | `--sw-soft` |
| background | `#F5F7F3` | `$color_canvas` | `--sw-background` |
| surface | `#FFFFFF` | `$color_surface` | `--sw-surface` |
| text | `#283D36` | `$color_ink` | `--sw-text` |
| text-secondary | `#68786F` | `$color_text`、`$color_muted` | `--sw-text-secondary` |
| border | `#DCE5DD` | `$color_line` | `--sw-border` |
| accent | `#AC482B` | `$color_accent` | `--sw-accent` |
| accent-light | `#FFD1AE` | `$color_accent_light` | `--sw-accent-light` |
| accent-soft | `#FFEDDF` | `$color_accent_soft` | `--sw-accent-soft` |
| danger | `#B3263E` | `$color_danger` | `--sw-danger` |
| danger-dark | `#8E1D32` | `$color_danger_dark` | `--sw-danger-dark` |
| danger-light | `#F2B8C1` | `$color_danger_light` | `--sw-danger-light` |
| danger-soft | `#FCEBEC` | `$color_danger_soft` | `--sw-danger-soft` |

`$color_secondary` 連到 `$color_danger`，不是品牌的 secondary。標籤底用 `$color_brand_secondary`。`$color_muted` 是白底輔助文字；米白底請用 `$color_dark`，對應角色 `--sw-muted`。

primary、secondary 是標誌配色，不要拿來寫一般文字。白字配 primary 是 4.640:1。米白底上的 primary 是 4.304:1，text-secondary 是 4.325:1，一般文字改用 dark（6.242:1）或 text（10.757:1）。border 對白底只有 1.289:1，分隔線可以用；必要外框用 primary。透明、疊色、hover 要拿合成後的背景重算。

## 淺色角色

元件用角色，不要在元件裡直接挑原始色。

| 角色 | 色碼 | 用途 |
|---|---|---|
| page | `#F5F7F3` | 頁面底 |
| panel | `#FFFFFF` | 卡片、輸入框底 |
| body | `#283D36` | 內文、金額、應收、應付 |
| muted | `#3D6357` | 米白底上的輔助說明 |
| line | `#DCE5DD` | 裝飾分隔線 |
| outline | `#527D70` | 表單與按鈕的必要外框 |
| focus | `#3D6357` | 2px 焦點環，間距 2px |
| link | `#3D6357` | 連結，保留底線 |
| action | `#527D70` | 主按鈕底 |
| action-hover | `#3D6357` | 主按鈕懸停 |
| action-pressed | `#304F46` | 主按鈕按下 |
| on-action | `#FFFFFF` | 主按鈕文字 |
| selected | `#E7EFE9` | 選取列、次要按鈕按下 |
| success | `#3D6357` | 已結清文字 |
| success-bg | `#E7EFE9` | 已結清底 |
| attention | `#AC482B` | 待付款、未讀、逾期 |
| attention-bg | `#FFEDDF` | 提醒底、未讀數字底 |
| error | `#B3263E` | 錯誤文字 |
| error-bg | `#FCEBEC` | 錯誤底 |
| destructive | `#B3263E` | 刪除確認按鈕 |
| destructive-hover | `#8E1D32` | 刪除確認懸停 |
| destructive-pressed | `#73152B` | 刪除確認按下 |
| on-destructive | `#FFFFFF` | 刪除確認文字 |
| disabled | `#283D36` | 停用文字 |
| disabled-bg | `#E7EFE9` | 停用底 |

深色角色的色碼在 `assets/global.sass` 的 `:root[data-theme="dark"]`，對照見 [contrast.md](contrast.md) 的 dark 表。切換時只換角色，不反轉圖示。

## 分帳情境

應收、應付是方向，用 body，並保留這兩個詞。交易失敗另用錯誤色，餘額仍用一般文字。

| 情境 | 文案示例 | 角色 |
|---|---|---|
| 一般帳目 | 午餐 · NT$350 | body |
| 金額方向 | 應收 NT$350／應付 NT$350 | body |
| 待付款 | 你還需支付 NT$350 | attention 配 attention-bg |
| 待確認、未讀 | 有 2 筆分帳待確認 | attention，搭數字或圖示 |
| 處理中 | 正在確認付款結果 | muted，搭進度指示 |
| 已結清 | 已結清 · NT$350 | success 配 success-bg |
| 付款失敗 | 付款失敗，請檢查付款方式 | error 配 error-bg |
| 輸入錯誤 | 金額必須大於 0 | error，標出欄位 |
| 刪除帳本 | 刪除「旅行」帳本 | destructive 配 on-destructive |

取消、返回和一般應付金額不用危險色。結果尚未確認時，不要鼓勵重複付款。蔓越莓紅和主綠只有約 1.39:1，錯誤訊息放在 error-bg 上，不要直接疊在綠底。

## 元件

| 元件 | 文字 | 預設底 | 懸停 | 按下 |
|---|---|---|---|---|
| 新增、確認、重試、結算 | on-action | action | action-hover | action-pressed |
| 刪除確認 | on-destructive | destructive | destructive-hover | destructive-pressed |
| 次要按鈕、取消 | body | panel | selected | selected，加內框 |
| 停用 | disabled | disabled-bg | 不變 | 不變 |
| 選取列 | body | selected | selected | selected |
| 提醒、未讀 | attention | attention-bg | — | — |
| 錯誤摘要 | error | error-bg | — | — |
| 結清 | success | success-bg | — | — |

未讀數字是 attention 字配 attention-bg，並加 attention 外框，讓杏色塊在白底上看得見。提示和錯誤都要有文字，不能只靠顏色。

## 標誌

母版 160×160，底色 `#527D70`，圓角半徑 36。兩半圓半徑 44，圓心 (74, 73) 和 (86, 87)。保留路徑，不要改幾何、加描邊、陰影或漸層。介面至少 24px，16px 只給很小的圖示。等比縮放，保留完整畫布。

```svg
<path d="M74 29 A44 44 0 0 0 74 117 Z" fill="#F5F7F3"/>
<path d="M86 43 A44 44 0 0 1 86 131 Z" fill="#C3D8C8"/>
```

| 檔案 | 用在哪 |
|---|---|
| `public/brand/mark.svg` | 主色或深綠底的透明雙色標誌 |
| `public/brand/mark-on-light.svg` | 白底或米白底 |
| `public/brand/app.svg` | 預設圓角圖示 |
| `public/brand/app-light.svg`、`app-dark.svg` | 依周圍背景選的淺底、深底版 |
| `public/brand/mono-dark.svg`、`mono-light.svg` | 單色，分別放淺底、深底 |
| `public/brand/full-bleed.svg` | 滿版方底 |
| `public/favicon.svg`、`public/favicon.ico` | 分頁圖示。ICO 含 16、32、48 px |
| `public/apple-touch-icon.png` | 180 px，不透明方底 |
| `public/icons/any-192.png`、`any-512.png` | PWA，圓角、外圍透明 |
| `public/icons/maskable-192.png`、`maskable-512.png` | PWA 遮罩，不透明方底 |

標誌旁邊已經有「分得好」時，圖片 `alt` 留空。標誌單獨當成回首頁的連結時，可存取名稱用「分得好首頁」。介面圖示和標誌分開，不要拿這組檔案換掉分頁圖示或 PWA 圖示。

## 品牌動態設計 · A＋C

共用 `components/BrandMark.vue`。沿用 A3-2 的 160 × 160 畫布與兩條原始半圓路徑，僅移動與旋轉，不拉伸、不加陰影。以下位移皆為 SVG 畫布單位。淺底左半用 dark，右半用 primary。深色載入頁改用 body 與 action。登入頁、分頁圖示及分享圖維持靜態。

### A｜桌面導覽列的分合動作

`Navbar.vue` 的首頁連結保留 36 px 標誌與「分得好」。桌面導覽列首次掛載時播放一次，游標再次進入連結就重播。播放中忽略重複觸發，移開時自然完成。平常保持靜止，手機版隱藏時不啟動。

| 時間 | 左半圓位移 (x, y) | 右半圓位移 (x, y) |
|---|---|---|
| 0 ms | (0, 0) | (0, 0) |
| 280 ms | (−12, 7) | (12, −7) |
| 530 ms | (3, 8) | (−3, −8) |
| 800 ms | (0, 0) | (0, 0) |

各段使用 ease-in-out。先向外分開，再向內靠攏，最後回到原本高低錯落的位置。品牌名稱與連結範圍保持固定。

### C｜載入畫面的旋轉

`Loading.vue` 在 page 底色中央顯示 104 px 標誌，下方間隔 18 px，保留靜態「載入中」。每 1.6 秒順時針繞 (80, 80) 旋轉一圈。46% 時左右各向外移 9 單位，92% 時完成旋轉並收回，末段靜止。資料就緒便退出，不等整圈結束。

- 首次啟動等資料就緒才掛載頁面。後續操作期間保留頁面，以 inert 暫停互動。預設取消原有的 600 ms 強制等待。
- 超過 180 ms 才顯示載入層，進出各淡化 160 ms。淡出時放行指標事件。桌面導覽列首次出現時接續 A，普通操作完成不重播 A。
- 系統選擇減少動態效果時，停用分合、旋轉與淡化。保留靜態標誌及可供讀屏軟體辨識的狀態文字。
- 驗收時分別測試快速完成、慢速連線、失敗返回與連續操作。確認沒有殘留遮罩、延遲跳出或重複動畫。

## 介面圖示

![原有八款圖示](ui-icons.png)

![新增十款圖示](ui-icons-phase1.png)

畫布 24×24，線寬 1.9，圓端點、圓角接合。母檔在 `public/icons/ui/`。站內由 `components/UiIcon.vue` 內嵌，`stroke` 使用 `currentColor`，顏色跟著周圍文字走。深色主題用同一版，不要反轉圖示。建議以 24 或 36 px 顯示，維持正方形，保留內距。

套件裡的固定色不進站內。尤加利綠由主題的 action 或 dark 決定。灰綠 `#929F97` 在白底不到 3:1，未選取導覽改用 muted，已選取用 dark，並保留現有指示條。刪除圖示跟著 danger；只有紅底確認按鈕才改用 on-destructive。

| 圖示 | 檔案 | 站內 |
|---|---|---|
| 帳本 | `public/icons/ui/wallet.svg` | 切換帳本。目前沒有這個控制項 |
| 明細 | `public/icons/ui/receipt.svg` | 導覽「帳目總表」 |
| 成員 | `public/icons/ui/members.svg` | 導覽「朋友」、朋友列表的空狀態 |
| 設定 | `public/icons/ui/settings.svg` | 導覽「設定」 |
| 刪除 | `public/icons/ui/trash.svg` | 帳目詳情的刪除 |
| 群組 | `public/icons/ui/group.svg` | `components/GroupIcon.vue`：導覽「群組」、帳目上的群組、編輯器的群組、群組空狀態 |
| 新增成員 | `public/icons/ui/member-add.svg` | 加入好友 |
| 新增群組 | `public/icons/ui/group-add.svg` | 新增群組 |
| 通知 | `public/icons/ui/bell.svg` | 導覽列通知、設定頁系統通知 |
| 密碼 | `public/icons/ui/lock.svg` | 更改密碼 |
| 前往 | `public/icons/ui/chevron-right.svg` | 設定選單列尾端 |
| 分享 | `public/icons/ui/share.svg` | 邀請朋友 |
| 複製 | `public/icons/ui/copy.svg` | 複製信箱 |
| 勾選 | `public/icons/ui/check.svg` | 複製成功、儲存名稱 |
| 資訊 | `public/icons/ui/info.svg` | 關於 |
| 相機 | `public/icons/ui/camera.svg` | 更換頭貼 |
| 編輯 | `public/icons/ui/edit.svg` | 修改名稱 |
| 關閉 | `public/icons/ui/close.svg` | 取消修改名稱 |

旁邊已經有文字時，圖示維持 `aria-hidden="true"`。純圖示按鈕要有具體的 `aria-label`。導覽用現有的選取狀態標出當前頁。加入好友和新增群組都保留名稱。點擊範圍建議至少 44×44 px。

## 頁首

```html
<link rel="icon" href="/favicon.ico?v=a3-2" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon.svg?v=a3-2" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=a3-2">
<link rel="manifest" href="/site.webmanifest?v=a3-2">
<meta name="theme-color" content="#527D70">
<meta name="apple-mobile-web-app-title" content="分得好">
```

`public/site.webmanifest` 保留 `start_url`、`theme_color`、`background_color`，以及 192 與 512 的 `any` 和 `maskable`。
