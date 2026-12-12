# Solver 快取的持久性

`gto_api_cache` 已從 Supabase 移除。熱資料在程序記憶體，持久副本是主機掛載的 `.gto_cache` 原子 JSON 檔。部署時保留掛載並納入主機備份。缺檔或毀損時重新向 GTOW 查詢。

尚未完成此遷移的舊環境須先使用 `7d982dd` 的匯出工具備份與比對，再套用 migration。當時由 `scripts/deploy.sh` 先匯出比對，再停機補齊差額，確認後才套用移除資料表的 migration。2026-07-19 遷移時逐筆驗證 15,018 筆。JSON 在磁碟上未享有 PostgreSQL 壓縮，應以主機實際用量規劃備份。
