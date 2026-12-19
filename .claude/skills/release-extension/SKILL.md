---
name: release-extension
description: Package and publish a Chrome extension GitHub release when requested or when a deployment includes extension changes.
---

# Release the Chrome extension

A deploy request with an extension diff includes the matching release. Deploy any
backend changes first. Use the clean merged commit. Compare `chrome-extension/manifest.json`
against the latest published `ext-v*` tag (see `deploy-production`). If needed, bump the semver
through a worktree PR first. Never reuse a published tag.

```bash
VERSION=$(jq -er .version chrome-extension/manifest.json)
bash scripts/package_extension.sh
ZIP="dist/ai-poker-wizard-gtow-sync-v${VERSION}.zip"
unzip -t "$ZIP"
```

Fix packaging failures at the source. Set `NOTES` in Traditional Chinese based on the
extension diff. Include 新功能, 安裝方式 and token privacy. Users download and unzip,
then open `chrome://extensions`, enable developer mode and load the unpacked folder.
Existing users reload after replacing the files. There is no automatic update.

```bash
gh release create "ext-v$VERSION" "$ZIP" --target "$(git rev-parse HEAD)" \
  --title "AI Poker Wizard GTOW 自動同步 Extension v$VERSION" --notes "${NOTES:?Missing notes}"
gh release view "ext-v$VERSION" --json tagName,body,assets
```

Verify the notes, zip name and nonzero size. Report the tag, asset URL and update steps.
