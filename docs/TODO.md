# TODO

## 介面圖示母檔（已完成）

- [x] 已新增 10 款 SVG 母檔並更新[品牌圖示表](brand.md#介面圖示)。
- [x] 已同步 `UiIcon.vue` 路徑，導覽列與設定頁改用共用圖示。

## 補分享預覽圖

請設計用的 agent 產生連結預覽用的分享圖，朋友在 LINE、iMessage、Messenger 收到邀請連結時會看到這張圖。

- [ ] 分享圖 `public/og-image.png`：1200×630，PNG 或 JPG，檔案小於 300 KB。重要內容放在中間，避開四周約 60 px，因為部分 app 會裁成接近正方形。用品牌標誌、「分得好」和標語「共享生活，清楚分帳。」
- [ ] 圖完成後，在 `nuxt.config.ts` 的 `app.head.meta` 加上 `og:image`（完整網址 `https://splitwell.ika-studio.dev/og-image.png`）、`og:image:width`、`og:image:height`、`og:image:alt`，以及 `twitter:card` 設成 `summary_large_image`
