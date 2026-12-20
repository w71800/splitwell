# VAPID 金鑰設定

Web Push 用 VAPID 證明推播是由分得好的伺服器發出。沒有這組金鑰時，收件匣仍會寫入通知，但不會送出系統推播。

這份文件不放任何真實金鑰。產生後請只寫進本機環境檔或 Cloudflare secret。

## 這組金鑰是什麼

VAPID 是一對 P-256 金鑰：

- `VAPID_PUBLIC_KEY`：公開金鑰。已登入的前端用它向瀏覽器建立推播訂閱。
- `VAPID_PRIVATE_KEY`：私鑰。只放在伺服器，用來簽署每一次推播請求。

公開金鑰可以給已登入的使用者看到。私鑰不能進 git、不能寫進前端、也不能貼到文件或聊天裡。

## 為什麼需要 `VAPID_SUBJECT`

推播服務要求 VAPID JWT 帶聯絡資訊。本專案固定使用：

```text
mailto:w71800@gmail.com
```

`VAPID_PUBLIC_KEY`、`VAPID_PRIVATE_KEY`、`VAPID_SUBJECT` 三項都要設定。缺任何一項時，訂閱 API 會回 503，伺服器會略過推播。

## 產生金鑰

在 repo 根目錄執行：

```bash
node scripts/generate-vapid.mjs
```

指令會印出三行：

```text
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:w71800@gmail.com
```

把這三行存到安全的地方。同一組金鑰要同時用於本機與正式環境，或至少清楚分開兩套環境各自使用哪一對。不要把指令輸出提交進 git。

## 本機開發

本機可用兩個已被 gitignore 的檔案。擇一即可，也可以兩份都放同一組值。

1. Nuxt 開發伺服器讀 `.env.develop`（`npm run dev` 會帶 `--dotenv .env.develop`）。
2. Wrangler 讀 `.dev.vars`。

可從範例複製：

```bash
cp .env.example .env.develop
cp .dev.vars.example .dev.vars
```

再把 `node scripts/generate-vapid.mjs` 的輸出填進去。填完後重啟開發伺服器。

確認這兩個檔案沒有被 `git add`。`.gitignore` 已忽略 `.env.*` 與 `.dev.vars*`，但範例檔 `.env.example`、`.dev.vars.example` 可以提交，裡面應保持空白金鑰欄。

## 正式環境

正式站是 Cloudflare Worker `splitwell`。用 Wrangler 寫入 secret，不要把私鑰寫進 `wrangler.jsonc`：

```bash
npx wrangler secret put VAPID_PUBLIC_KEY
npx wrangler secret put VAPID_PRIVATE_KEY
npx wrangler secret put VAPID_SUBJECT
```

每個指令會提示輸入值。`VAPID_SUBJECT` 輸入 `mailto:w71800@gmail.com`。

寫入後需要重新部署，執行中的 Worker 才會用到新 secret。部署方式見專案既有的 `npm run deploy`。

## 不要提交私鑰

- 不要把真實的 `VAPID_PRIVATE_KEY` 寫進任何會進 git 的檔案。
- 不要把金鑰寫進這份文件、README、PR 說明或截圖。
- 若私鑰曾經外洩，視為這對金鑰已失效，應改用新金鑰，並請使用者重新開啟系統通知。

## 保持同一對金鑰

瀏覽器訂閱時會綁定當時的公開金鑰。伺服器之後必須用同一對金鑰簽署推播。

- 本機重啟、重新部署、換機器，都應繼續使用同一對金鑰。
- 不要每次啟動都重新執行 `node scripts/generate-vapid.mjs`。
- 遺失私鑰等於這對金鑰作廢。

## 輪替金鑰

若更換金鑰對：

1. 產生新的公開金鑰與私鑰。
2. 更新本機環境檔與 Cloudflare secret。
3. 重新部署正式環境。
4. 舊訂閱會失效。使用者需要再次開啟系統通知，才會用新公開金鑰重新訂閱。

輪替期間，尚未重新開啟通知的裝置只看得到收件匣，不會收到系統推播。
