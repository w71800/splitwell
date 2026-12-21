---
name: release
description: Cut a new Splitwell version with npm version, deploy it to Cloudflare, and push the commit and tag. Use only when the user explicitly asks to 打版, 發版, release, or bump the version. For deploying without a version bump, use the deploy skill instead.
---

# Splitwell 打版

只有使用者明確說要打版時才執行。單純「部署」用 deploy skill，不要順便打版。

```
Release Progress:
- [ ] 1. 決定版號（使用者確認）
- [ ] 2. 打版前檢查
- [ ] 3. 打版
- [ ] 4. 部署與檢查
- [ ] 5. 推送
- [ ] 6. 回報
```

## 1. 決定版號

1. 讀 `package.json` 的 `version`，以及上一個 tag 之後的 commit：

```bash
git log --oneline $(git describe --tags --abbrev=0)..HEAD
```

2. 依 commit 內容建議版號類型：
   - 只有 fix、樣式、文案 → patch
   - 有 feat → minor
   - 不相容的大改（資料結構、網址、登入流程）→ major
3. 用 AskQuestion 讓使用者確認類型，並在問題裡顯示「vX.Y.Z → vX.Y.Z」和要包含的 commit 摘要。使用者沒確認就不要繼續。
4. 上一個 tag 之後沒有任何 commit 時，告訴使用者沒有東西可以打版，停下。

## 2. 打版前檢查

任何一項不過就停下，回報原因：

- 目前分支是 `main`
- `git status --porcelain` 是空的。使用者習慣先把功能 commit 完，有未 commit 的改動就停下，不要幫忙 commit
- `git fetch` 後，`git rev-list --count HEAD..@{u}` 是 0（沒有落後遠端）
- `npx wrangler whoami` 已登入（用完整權限跑，理由見 deploy skill）
- `npx vitest run` 全部通過

## 3. 打版

```bash
npm version <patch|minor|major>
```

依 `.npmrc` 產生 commit `version: release vX.Y.Z` 和 tag `vX.Y.Z`。不要自己手寫 commit 或 tag，也不要加 `--no-git-tag-version`。

## 4. 部署與檢查

照 deploy skill 的步驟 3、4 和「部署後檢查」執行 `npm run deploy`，另外確認 `npx wrangler versions list` 最新一筆的 Tag 是 `vX.Y.Z`。

部署失敗時：

- 不要推送
- 網路或暫時性錯誤：重試一次 `npm run deploy`
- 仍然失敗：停下，回報錯誤，並告訴使用者兩個選項：
  - 修好後執行 `npm run deploy && git push --follow-tags`
  - 撤回打版：`git tag -d vX.Y.Z && git reset --hard HEAD~1`
- 不要自己執行 `reset --hard` 或刪除 tag

## 5. 推送

部署和檢查都成功後：

```bash
git push --follow-tags
```

推送失敗不要 force push，回報錯誤即可，並說明正式站已經是新版。

## 6. 回報

用幾句話告訴使用者：

- 新版號
- 包含的主要改動
- Cloudflare 的 Version ID
- 是否已推送

## 不要做的事

- 不要在使用者沒要求時打版
- 不要跳過確認版號類型的步驟
- 不要修改 `.npmrc`、`package.json` 的 `deploy` 腳本或 Wrangler 版本
- 不要 force push
