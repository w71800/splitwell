---
name: deploy
description: Deploy the Splitwell Nuxt app to Cloudflare Workers with the project's existing npm run deploy script. Use when the user asks to deploy, 部署, 上線, or publish splitwell.ika-studio.dev.
---

# Splitwell 部署

正式站是 `https://splitwell.ika-studio.dev`。部署指令固定用專案腳本，不要改成 `wrangler pages deploy`，也不要重查通用 Cloudflare 部署教學，除非這份 skill 和現況明顯不符。

## 目標

- Worker 名稱：`splitwell`
- 自訂網域：`splitwell.ika-studio.dev`
- 設定檔：`wrangler.jsonc`
- D1 binding：`DB`，資料庫名稱 `splitwell`
- 建置產物：`dist/`
- Nitro preset：`cloudflare-pages`（只影響 build；上傳仍走 `wrangler deploy`）

## 步驟

1. 在 repo 根目錄確認 `package.json` 的 `deploy` 仍是：

```bash
NITRO_PRESET=cloudflare-pages nuxt build && printf '%s\n' '_worker.js' '_worker.js/**' '_routes.json' '_headers' '_redirects' '.DS_Store' '**/.DS_Store' > dist/.assetsignore && wrangler deploy --tag v$npm_package_version
```

`--tag` 會把 `package.json` 的 `version` 標在 Cloudflare 的 Worker 版本上。一定要用 `npm run deploy` 執行，`$npm_package_version` 才有值。

部署前用 `git status` 和 `git log -1 --oneline` 看一下：如果最新的 commit 不是版號 commit（`version: release vX.Y.Z`），或還有沒 commit 的改動，在回覆裡告訴使用者，這次部署的內容比 `vX.Y.Z` 新，但不要擋下部署，也不要自己打版。

2. 用完整權限跑 Wrangler 登入檢查。沙盒會讓 `wrangler whoami` 寫 log 失敗，也可能誤判成未登入。

```bash
npx wrangler whoami
```

未登入或 token 失效時，停下來請使用者自己跑 `npx wrangler login`。不要把 token 寫進指令或聊天。

3. 部署：

```bash
npm run deploy
```

這段 build 可能超過 30 秒。本機若正在 `npm run dev`，可以照樣部署；`nuxt.config.ts` 會把 production build 寫到 `node_modules/.cache/nuxt/.nuxt`，避免覆寫開發中的 `.nuxt`。細節見 `docs/issue.md`。

4. 成功時輸出應包含：
   - `Uploaded splitwell`
   - `splitwell.ika-studio.dev (custom domain)`
   - `Current Version ID: ...`
   - bindings 有 `env.DB (splitwell)` 和 `env.ASSETS`

   要確認版號標籤，可以跑 `npx wrangler versions list`，最新一筆的 Tag 應該是 `v` 加上 `package.json` 的版號。

## 打版

版號只放在 `package.json` 的 `version`，使用者說要打版時才改。使用者習慣先把功能 commit 完，再做一個版號專用的 commit：

```bash
git status                # 必須是乾淨的
npm version minor         # 或 patch、major
npm run deploy
git push --follow-tags    # 只在使用者要求推送時執行
```

`npm version` 會依 `.npmrc` 建立 commit `version: release vX.Y.Z`，並打上 git tag `vX.Y.Z`。版號顯示在設定 › 關於（`pages/settings/about.vue`），由 `nuxt.config.ts` 的 `runtimeConfig.public.appVersion` 帶入。

## 部署後檢查

用 `curl`，不要用 Playwright，除非使用者明確要求開瀏覽器。本機 Python `urllib` 可能因 SSL 憑證失敗，改用 `curl`。

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://splitwell.ika-studio.dev/auth
```

若這次有改 `server/db/migration.ts` 的 `STATEMENTS`，再打一支會呼叫 `ensureDb()` 的 API，讓 D1 在第一次請求時建表或補欄位。然後只做讀取確認：

```bash
npx wrangler d1 execute splitwell --remote --command "SELECT name FROM sqlite_master WHERE type='table' AND name='<new_table>';"
```

不要對正式資料做寫入測試，也不要重設真實使用者密碼。

## 不要做的事

- 不要為了這次部署升級 Wrangler 或改 `compatibility_date`
- 不要提交或推送，除非使用者另外要求
- 不要把 `.env`、`.env.develop`、`.env.production` 內容寫進 skill、指令或回覆
- Nitro 結束時若出現 `npx wrangler pages deploy dist/`，忽略它
