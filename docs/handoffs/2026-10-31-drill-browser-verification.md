# GTOW Trainer 瀏覽器驗證（2026-10-31）

這是當日瀏覽器與 API 的實測，修改參數前需重驗。操作見 `gtow-trainer-drill` skill。

- Street 模式的路由參數為 `fh_trainer_mode=stop_end_of_street`，API 範圍為 `street`。路由依 `gmff_variant` 與 `depth_list` 推導 gameformat。選 Any 會在淺碼同時納入兩種樹，混合深度的處方需分開。
- 8 人桌、ante 0.125 的 `MTTMRonlyGeneral`（no limps）有 8、9、10、12、14、17、20、25bb，前兩個深度只有翻前。SB 開池保留可 limp 的 `MTTGeneral`，此樹亦有 8、9bb。30bb 實測只有 SB 可先入池跟注。
- BTN RFI 用 `fh_groups_selection=manual&fh_groups=Q6o,Q7o,AA`，實際發到 14bb 的 Qd7s，前五家棄牌。這三手只用於參數驗證。
- 暫存練習建立後兩次讀回，11 個設定值均相同且只匹配一個 ID，驗證可依設定重用。測後已刪除測試練習。
