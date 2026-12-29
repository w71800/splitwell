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
| body | `#283D36` | 內文、一般金額、應收、餘額 |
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
| attention | `#AC482B` | 帳目列表的應付標籤與金額、待付款、未讀、逾期 |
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

帳目列表與好友、群組頁的摘要框中，「應付」與對應金額一起使用 `--sw-attention`（淺色為陶土紅 `#AC482B`，深色為 `#FFD1AE`），沿用原本底色。「應收」與對應金額使用 `--sw-body`。經典與聖誕主題都適用，並保留「應收」「應付」文字，讓使用者不靠顏色也能辨識方向。

陶土紅用來提醒使用者留意應付金額，單憑應付方向不能判定逾期或付款失敗。逾期應加上明確文字，付款失敗使用 error。其他一般金額維持 body。

| 情境 | 文案示例 | 角色 |
|---|---|---|
| 一般帳目 | 午餐 · NT$350 | body |
| 帳目列表・應收 | 應收 NT$350 | body |
| 帳目列表・應付 | 應付 NT$350 | attention，沿用列表底色 |
| 摘要框・應付 | 你應付潘威利 NT$350 | attention，沿用摘要框底色 |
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

`Loading.vue` 在 page 底色中央顯示 104 px 標誌，下方間隔 18 px，保留靜態「載入中」。聖誕主題依[聖誕載入規範](nordic-christmas.md)同步旋轉與跳帽。經典主題每 1.6 秒順時針繞 (80, 80) 旋轉一圈。46% 時左右各向外移 9 單位，92% 時完成旋轉並收回，末段靜止。資料就緒便退出，不等整圈結束。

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
| 提醒 | `public/icons/ui/alert-triangle.svg` | 分帳資料待確認 |
| 調色盤 | `public/icons/ui/palette.svg` | 外觀設定 |
| 錯誤 | `public/icons/ui/alert-circle.svg` | 操作失敗 |
| 搜尋 | `public/icons/ui/search.svg` | 帳目總表搜尋 |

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

## 操作回饋與確認視窗

全站共用 `components/FeedbackDialog.vue`，由 `app.vue` 掛載一次。一般操作完成沿用輕提示。可直接修正的錯誤顯示在欄位旁。需要使用者做決定或閱讀重要訊息時，才使用確認視窗或單鍵提示。

| 情境 | 呈現方式 | 圖示與操作 |
|---|---|---|
| 刪除帳目 | danger，列出名稱、金額及無法復原的後果 | trash，刪除帳目 |
| 清空通知 | danger，明示帳目和分帳紀錄會保留 | bell，清空通知 |
| 變更管理員權限 | warning，指出成員與權限變化 | members，設為管理員／取消管理員 |
| 登出 | normal，提醒需要重新登入 | lock，登出 |
| 登出失敗 | danger，顯示可採取的下一步，隱藏技術訊息 | info，我知道了 |
| 未登入 | 登入表單上方的行內提示 | 不阻斷輸入 |
| 登入過期 | 導向登入頁，再顯示一則 normal 提示 | info，重新登入 |

### 版面與動態

| 規則 | 手機與平板，低於 1024 px | 桌面，1024 px 起 |
|---|---|---|
| 定位 | 貼齊視窗底部，水平置中，滿寬且上限 480 px | 水平與垂直置中，寬 420 px |
| 面板 | 上角 28 px，底部保留 16 px 加安全區 | 四角 24 px，內距 32 px |
| 操作 | 主按鈕在上、取消在下 | 取消在左、主按鈕在右 |
| 動態 | 280 ms 滑入、200 ms 滑出、240 ms 回彈 | 240 ms 從 94% 放大淡入、160 ms 縮小淡出 |

外層以 fixed 定位，左右均為 0，水平 margin 為 auto。只有內層面板移動，避免拖曳時偏離中心。面板最高 92dvh，長文可捲動。標題 22 px、說明 15 px、按鈕至少高 50 px。使用 68 px 淡色圓底搭配 32 px 線條圖示。遮罩使用深墨綠 42% 與 4 px 模糊。減少動態模式略過自動補間。

normal 用 action 與 selected，warning 用 attention 與 attention-bg，danger 用 destructive 與 error-bg。按鈕使用對應的前景角色。用具體動詞與圖示說明操作，避免只用顏色表達風險。

### 呼叫與驗收

從 `@/utils/feedback` 匯入 `askUser` 或 `showNotice`。只有明確選擇主按鈕才回傳 true。單鍵提示不可用來授權破壞性操作。

```ts
const accepted = await askUser({
  title: '清空全部通知？',
  message: '所有通知都會移除，帳目和分帳紀錄會保留。',
  icon: 'bell', tone: 'danger', action: '清空通知'
})
if (!accepted) return
```

- 同時只顯示一個視窗。退出後再執行請求，沿用頁面的處理中狀態與防重送機制。登入過期優先取消未決操作，合併並行的 401 回應。
- 確認視窗優先聚焦取消。單鍵提示聚焦唯一按鈕。原生 dialog 管理背景互動與焦點，關閉後回到仍存在的觸發點。
- 取消鍵、遮罩、Esc 與站內返回都不執行主操作。從把手或標題往下拖超過面板高度 28% 時取消，未達門檻就回彈。
- 驗收 390、480、768 px 時，左右預期各留 0、0、144 px，底部無縫。1024 px 起切成置中視窗。另測安全區、長帳名、鍵盤操作、系統返回及網路失敗。

## Toast 輕提示

由 `app.vue` 提供狀態並掛載一次 `components/Toast.vue`。在元件 setup 內呼叫 `const showToast = useToast()`，從 `@/utils/composable` 匯入。使用 `showToast('success', '已儲存帳目')` 等簡短文案，描述操作結果。需要使用者決定的事項交給確認視窗，重要錯誤另保留可查閱的說明。

| 狀態 | 圖示 | 前景／圓底 | 自動關閉 | 範例 |
|---|---|---|---|---|
| success | check | success／success-bg | 2 秒 | 已新增帳目 |
| info | info | link／selected | 2.5 秒 | 已切換帳本 |
| warning | alert-triangle | attention／attention-bg | 3.5 秒 | 分帳金額尚未分配完畢 |
| error | alert-circle | error／error-bg | 4 秒 | 儲存失敗，請稍後再試 |

- 手機置於安全區下方 16 px，水平置中，左右各至少留 16 px。1024 px 起靠右上方 20 px。最寬 380 px，長文換行。
- panel 卡片搭配 line 細框、16 px 圓角、柔和陰影、15 px 中等字重。34 px 圓底內放 20 px 線條圖示，不顯示倒數條。
- 由上滑入淡顯 240 ms，成功勾線繪製 320 ms。從顯示起算停留時間，到期後往上淡出 180 ms。向上滑動 32 px 可提前關閉。減少動態時停用過渡和勾線動畫。
- 一次只顯示一則。相同狀態與文案重設計時，不堆疊或重播。新訊息取代舊訊息。以 status 禮貌播報，不移動焦點。

## 季節限定主題

[北歐森林聖誕設計規範](nordic-christmas.md)涵蓋限定色票、圖示、動效與主題切換。
