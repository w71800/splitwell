# splitwell｜分得好

**共享生活，清楚分帳。** 這句是暫定文案，改 `utils/brand.ts` 的 `brandTagline`。產品名稱在同一個檔案的 `brandName`。

介面維持淺色。`color-scheme: light`，不要另做一套深色主題。深色底只影響標誌要選哪一張。

## 色彩從哪裡改

色碼只維護 `assets/variables.sass`。`assets/global.sass` 的 `:root` 用這些變數輸出 `--sw-*`，不要在別處再抄一份色票。

| Token | 色碼 | Sass | CSS | 用途 |
|---|---|---|---|---|
| primary | `#527D70` | `$color_primary` | `--sw-primary` | 主按鈕底，搭白字。必要的控制項外框也可以用 |
| dark | `#3D6357` | `$color_dark` | `--sw-dark` | 淺底上的連結、圖示，以及主按鈕的按下狀態 |
| secondary | `#C3D8C8` | `$color_brand_secondary` | `--sw-secondary` | 標誌右半、標籤底。文字用 text，不要用這個顏色寫字 |
| soft | `#E7EFE9` | `$color_soft` | `--sw-soft` | 選取區塊底 |
| background | `#F5F7F3` | `$color_canvas` | `--sw-background` | 頁面底、標誌左半 |
| surface | `#FFFFFF` | `$color_surface` | `--sw-surface` | 卡片底、主按鈕上的字 |
| text | `#283D36` | `$color_ink` | `--sw-text` | 內文、金額 |
| text-secondary | `#68786F` | `$color_text`、`$color_muted` | `--sw-text-secondary` | 白底上的輔助文字 |
| border | `#DCE5DD` | `$color_line` | `--sw-border` | 裝飾用分隔線 |

`$color_secondary` 不是品牌的 secondary。它連到 `$color_error`，只給警告和錯誤。品牌標籤底請用 `$color_brand_secondary` 或 `var(--sw-secondary)`。

## 不要把標誌色拿去當文字

primary、secondary 是標誌配色。一般文字不要用這兩個顏色。

對比用線性化 sRGB 相對亮度，比值是 (亮側 + 0.05) / (暗側 + 0.05)。一般文字 AA 要到 4.5:1。大字（18pt，或粗體 14pt 以上）要到 3:1。辨識控制項所需的圖形和邊界通常要到 3:1。全部組合見 [contrast.md](contrast.md)。

- 白字配 primary 是 4.640:1，主按鈕可以這樣配。
- 米白底上的 primary 是 4.304:1，text-secondary 是 4.325:1，一般文字都不夠。改用 dark（6.242:1）或 text（10.757:1）。
- border 對白底只有 1.289:1。分隔線可以用它；控制項必須被看見時，外框用 primary。
- 深綠底配 secondary 是 4.479:1，普通字改用白色。
- 透明、疊色、hover 要拿合成後的實際背景重算，不能沿用上表。

金額用 text。應收、應付靠這兩個詞區分，不要再為方向加一個顏色。

## 成功、警告、錯誤

這三個不屬於品牌色票，沿用原本的色碼。

| 用途 | 色碼 | Sass |
|---|---|---|
| 成功 | `#F15A24` | `$color_success` |
| 未讀徽章 | `#FFC53D` | `$color_warning`、`$color_accent` |
| 警告與錯誤 | `#E23B4A` | `$color_error`、`$color_secondary` |

紅色只用於警告和錯誤，例如表單錯誤、登入失敗、拒絕、登出、刪除。不要拿來標應付或未分配金額。

## 標誌

母版是 160×160。底色 `#527D70`，圓角半徑 36。兩半圓半徑 44，圓心 (74, 73) 和 (86, 87)，中縫 12，右側低 14。保留這兩條路徑，不要改幾何、加描邊、陰影或漸層。

```svg
<path d="M74 29 A44 44 0 0 0 74 117 Z" fill="#F5F7F3"/>
<path d="M86 43 A44 44 0 0 1 86 131 Z" fill="#C3D8C8"/>
```

介面上至少 24px，16px 只給很小的圖示。等比縮放，保留完整畫布。

| 檔案 | 用在哪 |
|---|---|
| `public/brand/mark.svg` | 主色或深綠底。左半 `#F5F7F3`，右半 `#C3D8C8` |
| `public/brand/mark-on-light.svg` | 白底或米白底。左半 `#3D6357`，右半 `#527D70` |
| `public/favicon.svg`、`public/favicon.ico` | 分頁圖示。ICO 含 16、32、48 px |
| `public/apple-touch-icon.png` | 180 px，不透明方底 |
| `public/icons/any-192.png`、`any-512.png` | PWA，圓角、外圍透明 |
| `public/icons/maskable-192.png`、`maskable-512.png` | PWA 遮罩，不透明方底 |

標誌旁邊已經有「分得好」時，圖片 `alt` 留空。標誌單獨當成回首頁的連結時，可存取名稱用「分得好首頁」。

導覽和帳目裡的群組圖示是 `components/GroupIcon.vue`，不是品牌標誌。顏色跟所在表面走，淺底用 dark。

## 頁首

網站放在根目錄。圖示網址若要改版，沿用 `?v=`，避免瀏覽器吃到舊檔。

```html
<link rel="icon" href="/favicon.ico?v=a3-2" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon.svg?v=a3-2" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=a3-2">
<link rel="manifest" href="/site.webmanifest?v=a3-2">
<meta name="theme-color" content="#527D70">
<meta name="apple-mobile-web-app-title" content="分得好">
```

`public/site.webmanifest` 保留 `start_url`、`theme_color`、`background_color`。圖示要同時有 192 與 512 的 `any` 和 `maskable`。manifest 裡的圖示路徑相對於 manifest 本身。
