# 賽後複盤 MCP

Model Context Protocol（MCP）服務在 `/mcp` 提供唯讀 Streamable HTTP，僅供賽後研究，禁止對局中使用。每次 solver 查詢都用已驗證 Telegram ID 對應的 `users.gto_*`。不得借用 owner 憑證、跨使用者快取結果或把 token 傳給客戶端。

## 單手選擇下注尺寸

新手牌通常使用 Multi。呼叫 `analyze_text_hand` 時，使用者沒有指定模式就省略 `solution_size`。非單挑的 MTT ChipEV 手牌若明確描述多名玩家的不同籌碼量，系統可自動改用 Single 配對不等籌碼解。例如 `+1 all in 13bb lj has 50bb call hero co has 65bb all in ako`。回覆時請說明 `solution_size` 和 `stack_context.approximation_note` 的籌碼近似，並保留各決策的覆蓋狀態。

使用者明確指定時，在 `analyze_text_hand`、`analyze_structured_hand`、`query_hand_decision` 或 `normalize_preflop_node` 的頂層傳入 `"solution_size": "single"` 或 `"solution_size": "multi"`。重查同一手時傳入原本的 `parsed_hand`，結構化分析與決策查詢會沿用其中的模式。要切回 Multi，明確傳入 `"solution_size": "multi"`，由整手分析重新對應各街尺寸。

節點工具 `query_next_actions`、`query_spot_solution`、`query_range_chart` 和 `advance_solver_node` 在 `spot` 內接收模式。例如查詢 25bb、LJ open、BTN call 後的翻牌節點可傳入下列參數。

```json
{
  "spot": {
    "solution_size": "single",
    "effective_bb": 25,
    "preflop_actions": "F-F-R2-F-F-C-F-F",
    "board": "Qc7s5s",
    "flop_actions": "X"
  }
}
```

不等籌碼時，請依座位讀取 `stack_context.solver_stacks_bb`。`resolved_depth_bb` 標示解庫深度，可能與 Hero 或有效籌碼不同。

接續查詢時原樣傳回 `solver_coverage[].solver_spot`、`followup_spot` 或上一步的 `spot`。不等籌碼解必須保留同組 `solver_depth` 和依座位排列的 `stacks`。切換模式時請重跑原手牌或從翻前逐步重建節點，因為同一位置的開池尺寸就可能不同。收到 `unsupported_solution` 或 `no_solution` 時說明限制。若 `reason` 為 `ZERO_RANGE`，該行動線在這套解中不可達。

## 跨牌面研究

教練與 MCP agent 都可呼叫 `query_aggregate_report`。沿用同一棵解樹、籌碼和 solver 行動代碼。研究翻牌時省略 `board`，保留翻牌決策前的行動。以下範例比較 CO 開池、BB 跟注並過牌後，K 高、彩虹、成對且不連接的翻牌。移除 `filters` 可比較所有最高牌，移除 `group` 可查看逐個牌面。

```json
{
  "spot": {"effective_bb": 20, "preflop_actions": "F-F-F-F-R2-F-F-C", "flop_actions": "X"},
  "filters": {
    "flop_high_card": ["K"], "flop_suits": ["rainbow"],
    "flop_paired": ["paired"], "flop_connectedness": ["disconnected"]
  },
  "group": "HIGH_CARD"
}
```

研究轉牌時固定三張翻牌和完整翻牌行動。以下按轉牌點數比較 BB 策略。要看 BB 過牌後的節點，在 `spot` 加上 `"turn_actions": "X"`。此時可在頂層加上 `"hand": "KsQh"` 查 CO 這組底牌的 47 張合法轉牌，亦可分組。請核對回傳的 `position`。省略 `hand` 則查整體範圍，最多 49 張。翻牌報表只支援整體範圍。

```json
{
  "spot": {
    "effective_bb": 20, "preflop_actions": "F-F-F-F-R2-F-F-C",
    "board": "Jd7h4d", "flop_actions": "X-R1.8-C"
  },
  "group": "CARD_RANKS"
}
```

| 街 | group | 可選群組名稱 |
| --- | --- | --- |
| 翻牌 | HIGH_CARD、MID_CARD、LOW_CARD | 2 至 A，十用 T |
| 翻牌 | SUITS | rainbow、flush_draw、monotone |
| 翻牌 | PAIRING | tripled、paired、not_paired |
| 翻牌 | CONNECTEDNESS | disconnected、oesd_possible、connected |
| 轉牌 | CARD_RANKS | 2 至 A，十用 T |
| 轉牌 | SUITS | clubs、diamonds、hearts、spades |
| 轉牌 | PAIRING | 依報表回傳，例如 paired、not_paired |

翻牌 `filters` 省略欄位代表 Any。最高、中間和最低牌依序用 `flop_high_card`、`flop_mid_card`、`flop_low_card`。另可用 `flop_subset` 指定 25、49、85 或 184 的預選牌面集。篩選在分組前生效，同欄多選取聯集，跨欄取交集。篩選後讀 `filtered_action_totals`、`filtered_player_totals` 和 `filtered_ratio`。原始 `action_totals` 和 `player_totals` 涵蓋整份報表。引用各行動的 `solved_action_count`、行動位置與深度近似。群組列的 `ratio` 是該群組在篩選範圍內的占比，空值代表未提供。頻率和權益 `eq` 以小數表示，`eqr` 是權益實現率。整體範圍資料無法判定個別手牌的 EV 損失。

`group_values` 只挑選顯示的群組，例如 `["A","K"]`。無分組時可用 `cards` 比較翻牌 `["Jd7h4d","AsKsQs"]` 或轉牌 `["2c","Ah"]`。翻牌依花色等價配對，`requested` 保留輸入，`board` 顯示代表牌面。核對單手請用原始花色查 `query_spot_solution`。查看 `missing_cards` 或 `missing_groups` 確認缺漏。可用 `sort_action` 指定動作代碼、`descending` 指定方向，預設每頁最多 50 列。下頁保留條件，將 `next_offset` 傳入 `offset`。選列、排序和分頁都不改變總計。

## 部署

1. 在 BotFather 註冊 OAuth broker 的 Telegram 登入 callback。broker 須驗證 Telegram OIDC 身分，將固定數字 ID **以字串**寫入指定 claim。僅允許一位使用者，不能採用 username 或可編輯欄位。先[同步該帳號的 GTOW session](GTOW_TOKEN_SYNC_DEPLOY.md)。
2. Broker 公布 OAuth metadata，支援 authorization code 與 S256 PKCE。每個 client 分別註冊精確 callback。簽發短效 RS256 JWT，header 帶 `kid`、`typ=at+jwt`，claims 含 `iss`、`aud`（公開的 `https://<review-host>/mcp`）、`exp`、`iat`、`sub`、`client_id`、含 `review:read` 的 `scope` 和 Telegram ID。
3. 複製 [環境範本](../.env.mcp.example) 至私有 `.env.mcp`，填齊六項，client ID 以逗號分隔。六項皆未定義時只啟動 bot。一旦設定任一項，六項都必須有值。兩個程序共用容器，任一退出會終止另一程序並由 Docker 重啟。
4. 主機 HTTPS 反向代理將 `/mcp` 及 `/.well-known/oauth-protected-resource/mcp` 轉給 `127.0.0.1:8078`。保留 Host、Authorization，允許 POST，限制 body 為 32 KiB，停用 bearer 與 body 日誌。用 `bash scripts/deploy.sh` 部署。

## 驗收

```sh
docker compose ps
docker compose logs --tail=80 bot
curl -fsS "https://${REVIEW_HOST}/.well-known/oauth-protected-resource/mcp"
curl -isS -X POST "https://${REVIEW_HOST}/mcp"
```

將 `REVIEW_HOST` 設為公開主機名。確認第一個請求回傳 discovery，第二個收到 401 challenge。逐一驗證 client 登入、列出工具、查詢已完成手牌、過期及登出。其他 Telegram 帳號和未同步 session 都不可取得 solver 資料。

每段新對話先呼叫 `get_coaching_guide` 取得現行流程（[工具實作](../src/post_session_mcp.py)）。對 `analyze_text_hand` 的結果檢查 `grading_status` 與逐決策 `solver_coverage`，`status=ok` 只保證解析成功。保留近似說明，不對未評分節點推測策略。ICM 需先確認賽事階段並用 `resolve_icm_spot` 匹配籌碼，明示 chipEV 回退。

離線測試使用假資料，實際 OAuth、代理與瀏覽器 session 另行驗收。

```sh
uv run --no-project --with-requirements requirements-mcp.txt --with pytest \
  --with pillow --with python-dotenv --with openai \
  python -m pytest -q tests/test_mcp_*.py tests/test_bot_mcp_runtime.py
```
