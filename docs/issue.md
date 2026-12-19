# Issues

## Nuxt 3：`nuxt build` 會覆寫開發中的 `.nuxt`

- 狀態：已用暫行做法避開
- 發現：2026-12-19
- 環境：Nuxt 3.13.1

### 現象

本地正在跑 `npm run dev` 時，再執行 `npm run deploy`（內含 `nuxt build`），開發伺服器會開始出現：

```text
/_nuxt/builds/meta/dev.json 404
```

重新整理後，客戶端抓不到開發用的 app manifest。

### 原因

Nuxt 3 預設讓 `nuxt dev` 與 `nuxt build` 共用 `.nuxt`。開發時 `buildId` 是 `dev`，客戶端會請求 `/_nuxt/builds/meta/dev.json`，用來套用 `routeRules` 與判斷預先產生的 payload。

`nuxt build` 會重寫 `.nuxt/manifest`，只留下該次 production 的 UUID JSON，不會產生 `dev.json`。開發行程仍在跑，記憶體裡的 `buildId` 還是 `dev`，所以變成 404。

這不是業務程式自己加的請求。Nuxt 預設開啟 `experimental.appManifest`。

### 目前做法

`nuxt.config.ts` 在 `build` / `generate` 時改寫到 Nuxt 4 之後也會用的快取目錄：

```ts
buildDir: process.argv.includes('build') || process.argv.includes('generate')
  ? 'node_modules/.cache/nuxt/.nuxt'
  : '.nuxt',
```

- `nuxt dev`、`nuxt prepare` 繼續使用 `.nuxt`
- `nuxt build`、`nuxt generate`、`npm run deploy` 寫入 `node_modules/.cache/nuxt/.nuxt`
- 上線產物仍在 `dist/`

### 之後升 Nuxt 4

升上 Nuxt 4 後要刪掉這段 `buildDir`。Nuxt 4 只有在設定檔沒有指定 `buildDir` 時，才會在 `.nuxt` 已存在的情況下，自動把 production build 改到 `node_modules/.cache/nuxt/.nuxt`。若留下現在這段手動指定，會蓋過 Nuxt 4 的預設判斷。
