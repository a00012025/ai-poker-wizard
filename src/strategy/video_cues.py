"""What is being compared and which mechanism could explain it?

Each required cue has alternatives in poker terminology and everyday language.
Keep this independent of the worked example's ranks, suits and numbers.
"""

_NAMED_CARD = r"(?:黑桃|紅[桃心]|方[塊片]|梅花)\s*[2-9tjqka]\b"

CUES = {
    "low-connected": (
        r"低張|低牌|三張小牌|小牌|低連|low (?:flop|board|connected)",
        r"連接|連張|連在|湊在|危險|順子|兩對|connected|danger|straight",
        r"超對|大口袋|翻牌|\b(?:aa|kk|qq)\b|overpair|flop|c.?bet",
    ),
    "two-tone": (
        r"翻牌|flop",
        r"兩張同花|兩張.{0,2}(?:紅心|黑桃|梅花|方塊)|聽花面|彩虹.*(?:同花|聽花)|翻牌有(?:同花聽|花聽)|two.?toned?",
        r"下注|注碼|尺寸|打大|大小|頻率|策略|整體|範圍|size|sizing|bet|frequen|range",
    ),
    "split-sizes": (
        r"大注.*小注|小注.*大注|大小(?:注|兩)|兩(?:個|套|種)尺寸|小.*滿池|兩成池.*滿池|small.*big|two siz",
        r"拆|分配|怎麼分|價值牌|收得到|跟得起|付得起|哪.*牌|價值.*詐唬|split|value|bluff",
    ),
    "shove-folds": (
        r"全下|反推|推回|推光|直接推|shove|jam|\ball[ -]?in\b",
        r"棄牌率|棄幾成|棄多少|要.*棄|逼棄|偷到|讓.{0,10}(?:扔|棄|丟)|fold equity|folds?|folding",
        r"所需|需要|得有|要多少|至少|才[能夠]|打平|門檻|保本|補得回|反算|追平|值不值|break.?even|need|require",
    ),
    "protection": (
        r"免費.{0,6}看一張|保護|權益剝奪|剝奪權益|反超|被超車|逼走.*權益|equity denial|den(?:y|ied|ying).*equity|equity den|protection|白送|送他.*一張|送他.*看|怕.*抽",
        r"量化|衡量|估算|怎麼估|免費看|免費牌|怎麼看|判斷|保護.*留|白看|放免費|反超|超車|程度|多少|指標|哪(一)?手|需要|影響|價值|eqr|equity|protect|白送|送他.*一張|慢慢打",
    ),
    "foldable-draws": (
        r"聽牌|花聽|抽牌|draws?",
        r"保護|慢打|逼(走|退)|趕走|棄得掉|不會棄|收費|趕不走|den(y|ial)|slow.?play",
    ),
    "range-or-nuts": (
        r"面是我的|全部大對|範圍優勢|堅果優勢|強牌優勢|平均牌力|頂端強牌|超強的?牌|很大的?牌|最強.{0,3}牌|強端|(?:平均|整體)(?:勝率|權益)|range advantage|nut advantage|堅果.*(?:多|少)|多.*堅果|優勢.*堅果",
        r"大注|打大|下注|尺寸|大尺寸|超池|頻率|優勢.*優勢|兩者|極化|sizing|bet|advantage.*advantage|範圍|平均|頂對|比較|哪[邊方]|誰|範圍.*優勢",
    ),
    "overpairs": (
        r"超對|口袋對|大對|overpair|(?:aa|kk|qq|tt).*(?:aa|kk|qq|tt)",
        r"留住|留下|免費|高張|補到|追上|保護|慢打|讓他|超車|slow.?play|protect",
    ),
    "barrel-plan": (
        r"翻牌|第一[槍發]|flop|翻牌圈",
        r"第二[槍發]|兩槍|續打|後門|二槍|下一街|barrel|backdoor|轉牌",
        r"詐唬|詐[雞唬]|炸唬|bluff|空氣|沒中|沒牌|半詐唬|半詐",
    ),
    "river-plan": (
        r"河牌|river|兩街",
        r"街|籌碼|底池|打光|推完|幾何|尺寸|spr|geometric|shove|stack",
        r"回推|倒推|倒算|反推|打光|打完|推完|一次.*完|後手|幾何|geometric|shove|兩街.*打完",
        r"心算|估底池|控制|規劃|設計|安排|分配|回推|倒推|反推|plan|geometric|背後|還剩|一次|打光",
    ),
    "probe-range": (
        r"過回|過過|雙方過牌|沒[人有]下注|check(?:s|ed)?.?back|x.?x\b|check.?through|probe|兩邊.*過|翻牌.*都過|翻牌.*過過|(?:他|人家|對方|對手).*翻牌沒打",
        r"轉牌|下一張|turn|probe|先出手",
        r"重建|強牌|弱牌|範圍|判斷|優勢|分析|極化|何時|什麼時候|領打的原因|range|分辨|留給|哪些牌|先出手|主動打|主動|怎麼挑|如何挑|該打|stab|我先打",
    ),
    "turn-lead": (
        r"轉牌|turn",
        r"領打|主動打|先下|主動領|donk|lead",
        r"順子|成順|順面|高順|低順|straight",
    ),
    "thin-raise": (
        r"頂對|top pair",
        r"加注|過加|raise",
        r"薄價值|極化|第二槍|次對|第二對|polar|thin",
    ),
    "randomize": (
        r"隨機|亂數|抽.{0,16}數字|數字.{0,4}抽|兩位數.{0,4}抽|randomi[sz]|rng|混頻.*練|(?:混合|頻率).*抽",
        r"下注|混合|策略|尺寸|頻率|動作|比例|mix|bet|frequency|混頻|多種動作|各種動作",
    ),
    "simplify-sizes": (
        r"簡化|砍掉|刪掉|減少|只(?:用|剩|留|想用)|合併尺寸|合成一個|simplif|remove|(?:practice|keep|learn|use) (?:just |only )?one",
        r"尺寸|注碼|大小注|大注|小注|下注額|size|sizing",
    ),
    "two-draw-value": (
        r"雙花|兩門|第二門花|兩個花色|兩種(?:花色|同花)|two flush|double flush|梅花.*方塊|方塊.*梅花|"
        r"(?:翻牌|轉牌).*(?:口袋對|拿|手上|底牌|持有).*" + _NAMED_CARD + r".*擋.*下注",
        r"強牌|價值|願意跟|頂對|收錢|付錢|留下|兩對|value|top pair|擋.*(?:聽花|聽牌|對手.*組合)",
    ),
    "two-draw-bluff": (
        r"雙花|兩門|兩個花色|兩種(?:花色|同花)|two flush|double flush|梅花.*方塊|方塊.*梅花|兩種花|兩個同花|同點數.*花色|(?:換|只差).*花色.*(?:ev|期望值)|same ranks?.*suit|"
        r"有沒有(?:帶|拿到?|持有)?" + _NAMED_CARD + r".*(?:差|影響)",
        r"詐唬|聽花|半詐|繼續打|下注|過牌|第二槍|選.*花色|barrel|bluff|兩個花色|花色.*比",
    ),
    "read-ranges": (
        r"只猜|猜到?|留.*可能|讀牌|推估|倒推|推回|重建|推斷|還原|更新|縮[小窄]|過濾|逐街|一街一街|hand reading|narrow|reconstruct|一路.*排除|剔除|刪.*牌|收窄|讀.*牌|一[步街][一步街]+.*刪|刪掉|刪太快|可能.*刪",
        r"對方|對手|行動線|範圍|讀牌|每輪|每一輪|其他可能|range|hand reading|強牌|牌力|手牌|他可能|猜他|可能的牌|牌譜|他.{0,6}拿|他.{0,6}有",
    ),
    "realization": (
        r"權益實現|實現權益|實現率|eqr|realiz|realis|隱含賠率|(?:賠率|勝率|權益).*(?:仍|還|卻|超過|足夠|達標)|拿不回|很難.*拿回|勝率.*夠|勝率.*跟進|實現不了|(?:便宜|難).*(?:回本|打回|收回)|轉成收益|realise|realize|打不回|補.{0,4}(?:一點|很少|少少|不多)|賠率.*便宜",
        r"跟注|跟不|不能跟|不該跟|門檻|未來|後街|有位置|無位置|棄牌|實現率|raw equity|call|fold|odds|大盲|跟進|跟進去|拿回|跟了|很難|防守|defend|達標|拿不回|\bbb\b|還是要丟|補.*翻牌",
    ),
    "sandwich": (
        r"多人|多家|一開一跟|三人池|三個?人看翻牌|三家|身後|夾在|multi.?way|(?:three|four).way pot|sandwich",
        r"價格|便宜|底池賠率|跟注|跟入|平跟|要跟|防守|還有人|(?:後面|後位|身後).{0,9}(?:沒|還能)|權益|call|odds|defend",
    ),
    "bluff-cost": (
        r"詐唬|詐[雞唬]|炸唬|唬人|bluff|繼續打|兩槍|詐到",
        r"攤牌|機會成本|過牌.*贏|放棄.*價值|輸的牌|最[爛弱]|showdown|sdv|中對|中了對|打到.*對子",
    ),
    "reach": (
        r"組合|數牌|combos?|combo|權重|整個範圍|不同牌型|牌類",
        r"加權|到達|走到|走完|走這條|打到|頻率|一路|組合數.*(算|挑)|reach|weight",
    ),
    "catch-removal": (
        r"抓詐|抓雞|接詐|抓.*bluff|抓唬|該抓|抓他|bluff.?catch|hero call|只贏.*詐唬",
        r"阻[擋隔]|擋住|擋到|擋牌|阻斷|花色|移除|同牌力|不擋|block|removal|踢腳|踢角|kicker|哪些花色",
    ),
    "missed-draws": (
        r"河牌|river|詐唬不足|under.?bluff|河底",
        r"沒中|落空|未中|聽牌|打不夠|不夠多|詐唬不足|詐唬不夠|under.?bluff|missed|錯過|沒成|沒到",
        r"打不夠|不夠多|詐唬不足|夠多|足夠|詐唬不夠|抓[詐雞]|對手|跟注|under.?bluff|bluff.?catch|enough|可以.*抓|我.*抓|多抓|只贏|打不打得夠",
    ),
    "thin-bluffs": (
        r"薄價值|薄的價值|薄取|打薄|薄注|thin value",
        r"詐唬|抓詐|抓雞|太多|不打|過多|bluff|call",
    ),
    "review-loss": (
        r"復盤|複盤|覆盤|檢討|錯[誤牌]|失誤|漏[洞錢]|手牌紀錄|牌譜|牌局紀錄|hand review|review|leaks?|手牌歷史|打完|總結|複習|錯.*一直|亂打|輸最多.*底池|挑.*練|每天.*練|(?:練習|重練).{0,30}(?:ev|損失)|ev.*重練",
        r"有效|流程|做法|步驟|一批|幾十|一堆錯|先排|先修|先挑|先看|順序|怎麼做|怎樣做|怎麼開始|怎麼復盤|優先|整理|找出|找.*漏|hand review|mistakes?|prioriti[sz]|leaks?|排序|分辨|訂正|值得|挑題|先練|先改|累積|怎[樣麼]檢討|規劃|每週|每周|分[組堆]|怎麼[復複]盤|常錯|挑牌|選牌|怎麼挑|怎麼選",
    ),
    "prior-street": (
        r"前一街|上一街|往前|前[面段]的|前一[步個]|上一[步個]|上游|earlier|previous",
        r"錯|虧|決策|被加注|損失|查|mistake|error",
    ),
    "ev-frontier": (
        r"\bev\b|期望值|邊界牌|邊緣牌|臨界牌|邊界|indifferent|marginal",
        r"邊界|分界|臨界|比較動作|選項接近|差異|邊緣|indifferent|marginal|compar\w* .{0,16}(?:actions?|fold|call|raise)",
    ),
    "counterexample": (
        r"報表|歸納|通則|口訣|規律|假說|經驗法則|一類牌面|一批翻牌|heuristic|aggregate|generaliz",
        r"驗證|反例|例外|失效|檢驗|推翻|驗算|找出|靠譜|檢查|確認|測試|test|falsif|except",
    ),
    "within-class": (
        r"同類|同牌類|同一類|同種類|同類型|不同牌面|兩個牌面|hand class",
        r"保護|口袋對|剝奪|反超|protect",
    ),
    "mix-coverage": (
        r"混合|為什麼.*(?:拆開|分流)|簡化|單一動作|全都打|全部都下|全拿去|都過牌|mix|simplif|混頻|保護.{0,10}過牌範圍|過牌.*沒東西|好牌都打",
        r"過牌範圍|覆蓋|失衡|暴露|原因|為什麼|保護|後續|下一街|轉牌|河牌|range|why|cover|代價|損失|檢查|哪條線|所有|一律|去哪|安全|過牌.*沒東西|過牌.*沒牌",
    ),
    "lock-upstream": (
        r"節點鎖定|鎖定節點|鎖定|鎖住|鎖.*重算|node.?lock|怎麼鎖|如何鎖|該鎖|nodelock",
        r"上游|範圍|偏差|行動|前面|到達|前一|重算|假設|upstream|range|棄得|棄太多|棄牌過|多棄|棄太少|棄牌太|over.?fold|overfold",
    ),
    "test-blocker": (
        r"阻擋|阻隔|擋[到住掉]|擋牌|blocker|擋|唬人|拿著.*[ak]|(?:手上|拿).*有\s*a",
        r"檢查|驗證|判斷錯|錯在哪|前提|真的|實際|無效|test|verify|怎麼看|反而|什麼情況|什麼狀況|好唬|不該唬|擋到|跟.*丟|擋.*棄|棄.*跟|好壞",
    ),
    "payout-threshold": (
        r"icm|泡沫因子|風險溢價|獎金|bubble factor|risk premium|等.*出局|等.*淘汰|獎金.*籌碼",
        r"門檻|要幾成|權益|勝率|打平|全下跟注|跟注.{0,6}(?:額外|獎金).{0,6}風險|怎麼算|量化|equity|threshold|break.?even|calculate|跟推|等.*出局",
    ),
    "stage-pressure": (
        r"泡沫|錢圈|決賽桌|短碼|短籌|小碼|大碼|中碼|獎金跳|bubble|final table|pay.?jump|中籌|淘汰|獎金|算獎金|獎金.*籌碼|快進錢|進錢|超短|快被盲死|大籌碼",
        r"誰最|誰更|壓力|生存|誰怕|最怕|跳級|階段|差別|差異|反轉|pressure|survive|輸光|撐到|互撞|比.*贏|出局成本|不對稱|風險大|贏.*輸|失去|cost of losing|怕.*不一樣|偷.*深|互打|多緊|小心|打中碼|別桌",
    ),
    "stack-distribution": (
        r"短碼|籌碼分[布佈]|整桌籌碼|已棄牌|沒有入池|stack distribution|short stack|folded|其他人.*碼量|其他.*籌碼|籌碼.*沒打|只剩.{0,6}(?:很少|一點|不多).{0,3}籌碼",
        r"開池|偷盲|首入|開多少|第一個加注|開牌|open|steal|按鈕.*壓力",
    ),
    "blind-pressure": (
        r"大盲|\bbb\b|big blind",
        r"風險溢價|雙向|壓力差|被覆蓋|互相覆蓋|誰更怕|risk premium",
        r"防守|開池|覆蓋|反推|兩邊|defend|defen[cs]e",
    ),
    "icm-open": (
        r"icm|獎金壓力|泡沫|進圈|錢圈|賽段|bubble",
        r"開池|首入|偷盲|open|steal",
        r"口袋對|同花連|牌型|高張|選牌|牌類|同花|suited|pairs?",
    ),
    "short-blind": (
        r"短碼|超短|微短|最短|盲.*很短|剩.*盲|剩十[來幾]個|short stack|micro stack",
        r"盲位|大盲|小盲|兩個盲|坐哪|位置|\bbb\b|\bsb\b|blind",
        r"開池|開哪些牌|開牌|首入|偷盲|牌型|open|steal",
    ),
    "bounty-risk": (
        r"pko|賞金|人頭|bount|獵頭",
        r"風險|多個|兩[人顆]|壓力|icm|能贏|淘汰|risk|跟注|多跟",
    ),
    "lock-response": (
        r"決賽桌|final table|\bft\b",
        r"鎖|node.?lock|偏差",
        r"反制|調整|反應|尺寸|自身|自己|response|exploit",
    ),
    "paired-flop": (
        r"翻牌|flop|aax|kkx",
        r"範圍[都全]?下|全範圍|閉.{0,3}眼|一律|無腦|全打|打小小|範圍打|常常.*先讓|必須先讓|range.?bet|entire range",
        r"成對|公對|位置|小注|打小|小尺寸|四分之|主動權|paired|small|position|aax|kkx",
    ),
    "paired-turn": (
        r"轉牌|轉\s*[2-9tjqka]\b|turn",
        r"成對|配[到對]|公對|配成|桌面配|又來.{0,6}(?:最大|最小|中間|一樣)|pair",
        r"領打|搶先|先打|白板|怎麼|哪|不同|比|再掉|三條|底張|大張|小張|高張|低張|中張|donk|lead|differ|impact",
    ),
    "overcard-turn": (
        r"(?:轉牌|turn)(?!.*(?:河牌|river))",
        r"高張|高牌|比.{0,8}都大|比.{0,5}更大|轉牌\s*[akq]|overcard|轉牌.{0,6}一張\s*[akq]",
        r"被跟|跟注|跟了|範圍|優勢|加注者|誰|好牌|煞車|有利|call|advantage|range|繼續|續打|嚇|開槍|再開一槍",
    ),
    "multiway-flop": (
        r"多人|多家|兩個盲(?:都)?跟|第三[者人個]|三[人家]|[三四五六][四五六]?個人|多[了一]+個人|多一位|multi.?way|three.way|好幾個人|[兩二三四五][三四五]?個人跟",
        r"翻牌|flop|持續下注|c.?bet|一槍|彩虹|單色",
        r"偷[池到]|想偷|下注|打小|小打|整[把個]範圍|打法|頂對|小對子|取值|c.?bet|bet|value|少打|多打|全打|要不要打|怎麼打|怎樣打|照打",
    ),
    "bet-purpose": (
        r"(?<!保護的)(?<!保護)價值|[取收]值|收錢|比我.*(?:弱|爛|差)|更差.*跟|更好.*棄|value",
        r"保護|對手.*棄|趕走|怕下一張|目的|逼退|反超|protect|equity denial|比我.*跟",
    ),
    "trap": (
        r"過牌(?!加注)|不下|check(?![- ]?raise)|slow.?play",
        r"強牌|暗三|兩對|好牌|價值|保留|頂對|strong|top pair",
        r"誘|陷阱|留下|留給|放進|挑|慢打|擋|分配|trap|block|induce",
    ),
    "outs": (
        r"補牌|聽花|聽順|同花聽|中花|九張|九個出路|\bouts\b|flush draw",
        r"重複|扣掉|照算|全算|乾淨|不乾淨|幾張|有用|機率|命中|(?:一張|兩張)(?!同花|花)|怎麼數|如何數|clean|count|dirty|twice|chance",
    ),
    "mdf": (
        r"最低防守|最小防[禦守]|mdf|minimum defen|to defend|防守率|守一半|防一半|至少要守|至少防|要守多少|整體防守|防守頻率|防守.{0,4}(?:分之|[%成趴])",
        r"牌力|前一?半|都跟|通通跟|勝率|權益|跟注|才能跟|賠率|打平|門檻|區別|差別|call|equity|odds|自動|隨便偷|空氣|詐唬|偷池|賺錢|保本|bluff",
    ),
    "mixed-ev": (
        r"頻率|很少出現|混合|混頻|比例|紅綠各半|\d\s*%|有跟有加|兩個動作都佔|[一二兩三四五六七八九]成|mix|frequen",
        r"\bev\b|期望值?|收益|固定做|格子怎麼讀|紅綠各半|expected value",
        r"一樣|相同|接近|沒差|一律|都[是顯]|多少錢|差不多|差很小|相等|相近|一個動作|固定做|怎麼讀|佔不少|equal|same|similar|identical|indiffer",
    ),
    "semi-bluff": (
        r"聽牌|聽花|聽順|同花聽|半詐|draws?|semi.?bluff|兩頭順|雙頭順|開口順|抽[牌花順]|oesd",
        r"加注|半詐|過加|raise|semi.?bluff|加回去|打快|蓋下去",
        r"跟|反推|再加|全下|[幾八九張]張|放棄|挑|哪|選|選擇|call|shove|which|pick|(?:選|挑).*加注|選[哪擇]|打快|蓋下去",
    ),
    "overbet": (
        r"河牌|river",
        r"(?:河牌|river).{0,20}(?:超池|一倍半|兩倍池|兩倍底池|比底池大|over.?bet|larger than pot|比.{0,4}底池.{0,2}大)|超池(?:下注)?的?河牌|(?:over.?bet|more than (?:the )?pot|larger than (?:the )?pot).{0,22}river",
        r"條件|機會|跟|極化|值得|要不要|什麼時候|時機|用|怎[樣麼]|如何|何時|頻率|when|why|choose|should|candidate|justify",
    ),
    "bluff-suit": (
        r"河牌|river",
        r"同花|聽花|成花|門花|flush|suit|抽到花|那個花色|花色的",
        r"詐唬|唬人|放棄|bluff|拿.*偷|偷池",
        r"阻|擋|丟|花色|棄牌|門花.{0,4}[ak]|block|fold",
    ),
    "ticket": (
        r"衛星|門票|拿票|一樣的票|資格賽|satellite|ticket",
        r"安全|保住|強牌|起手牌|穩拿|不打.{0,6}拿票|連.{0,12}(?:丟|棄)|穩的|要棄|棄掉|拚|不打|不跟|跟注|fold|strong|call|跟全下|接.*全下|所需勝率|跟推|接推",
    ),
    "induce": (
        r"短碼|短籌|短棧|十幾個盲|short.?stack|只剩.*盲",
        r"小開|小加|小注開|開到|迷你|開池|mini?.?raise|open",
        r"等我|設陷|誘推|誘導|示弱|等.*推|反推|不推|trap|induce",
    ),
    "reshove-folds": (
        r"反推|推回|全下|再推|3.?bet|reshove|jam",
        r"擋|阻|移除|有\s*a|拿\s*a|(?<!單)挑.*反推|block",
        r"誰.*跟|(?<!單)挑.*反推|強牌|棄牌|逼走|值不值|跟注|勝率|fold|call",
    ),
    "hu-limp": (
        r"單挑|最後兩人|最後兩個人|heads.?up|\bhu\b",
        r"補齊|補進|平跟|limp|complete",
        r"反推|隔離|加注|多深|深度|raise|jam|iso",
    ),
    "flat-risk": (
        r"泡沫|接近錢圈|快進錢圈|bubble",
        r"平跟|跟入|冷跟|flat|cold.?call",
        r"擠壓|擠走|再加注|後面|後位|squeeze|3.?bet",
    ),
    "zero-frequency": (
        r"頻率.*(?:太低|近零|為零|為\s*0)|\b0\s*%|幾乎(?:不|沒|零)|極低頻|零頻率|zero.?frequency|never",
        r"範圍|行動|下[一個]街|重建|重設|重算|對手|rebuild|range|opponent",
    ),
    "bluff-ranks": (
        r"詐唬|唬人|去唬|不該唬|bluff|沒有攤牌|沒攤牌|會跟.*會棄|沒中.*河牌|河牌.*沒中|硬偷",
        r"詐唬牌|拿.{0,12}(?:唬|詐)|去唬|該唬|唬人|我.*(?:bluff|詐唬)|挑.*放棄|bluff with|踢腳|沒中.*挑|挑.*河牌|該偷",
        r"移除|擋|阻|有\s*a|拿\s*a|沒中的聽牌|放棄|block|removal|沒中.*挑|挑.*沒中|沒.*聽牌",
    ),
    "second-barrel": (
        r"轉牌|turn",
        r"第二[槍發]|開第[二2]|再開|續打|兩槍|延後取值|barrel",
        r"踢腳|頂對|值得.*打|我.*繼續開|top pair|kicker",
    ),
    "shove-threshold": (
        r"全下|推了|推太|多推|少推|推牌|推得|推哪些|跟推|shove|\ball[ -]?in\b",
        r"範圍|調整|盈虧|多推|少推|推哪些|推太|推得|wide|tighter|range",
        r"跟注|跟推|勝率|夠跟|打平|門檻|跟得|call|equity|pot odds",
    ),
    "showdown-bias": (
        r"一直跟|很黏|愛跟|太黏|什麼都跟|跟到底|跟太[鬆多寬]|跟得.{0,2}[多寬鬆]|跟注站|支付站|calling station|over.?call|never folds?|很少棄|攤牌樣本|只(?:有|看到).{0,18}(?:亮牌|攤牌)的?[紀記]錄",
        r"樣本|幾次|真的|確定|看出|分辨|辨別|確認|剛好|分清|筆記|攤牌|亮牌|亮出|判斷|檢查|猜|enough|tell|sample|verify",
    ),
    "flop-transfer": (
        r"練習|做題|練|學會|靠背|背.{0,4}答案|驗收|會分析|重[做練]|學到|有沒有學|memori[sz]|learn|practice|stud(y|ied)",
        r"新題|變式|換.*(?:牌|底|花色)|沒看過|不是.{0,3}背|只背|死背|靠背|學會|學到|有沒有用|真的會|驗收|重做|不同.*牌面|memor[iy]|unseen|test|transfer|(?:new|unseen|other) (?:boards|flops|hands)",
    ),
    "defense-chart": (
        r"大盲|big blind|\bbb\b",
        r"防守|再補一個|練.{0,5}範圍|防禦|範圍表|defend|defen[sc]e",
        r"記住|整理|分類|分組|練|表格|要背|好記|上限|按.*開池|換.*位置|memori[sz]|practi[cs]e|study|chart",
    ),
    "iso-size": (
        r"隔離|limp|跛入|跟進|(?:先|多人|有人|多家|[兩三]人|[兩三]家|前面).*平跟|先.{0,6}(?:跟|丟|付|放|投).{0,4}(?:個|一)大盲|iso.?raise",
        r"尺寸|大小|加到|加多少|加幾倍|加少|加大|隔離加注|抬價|墊高|價錢|isolat|siz(?:e|ing)|how much|how big",
    ),
    "implied-odds": (
        r"眼前.{0,6}補不回|(?<!反向)隱含(?:賠率|勝率)|追[順花]|(?:中了|命中|補到|成花).*(?:給|錢|多贏|多收|贏多少|再贏)|聽[順花牌]|聽同花|同花聽|implied odds|draw",
        r"後面.{0,10}拿.{0,6}補|再[付收贏]|給錢|給多少|收.{0,6}錢|多[贏收賺拿]|肯付|會付|付多少|要拿多少|賠率不夠|直接.*不夠|中.*付|隱含賠率.*(?:算|估)|(?:估|算|衡量)隱含賠率|implied odds|win more",
    ),
    "reverse-implied": (
        r"反向隱含|反隱含|reverse implied|小同花|低同花|小花|小聽花|被壓制|dominated",
        r"賠率|計算|成本|輸|賠|損失|倒貼|第二大|代價|多付|反而|虧|odds|loss|cost",
    ),
    "set-mine": (
        r"暗三|中三條|等三條|小對子|小口袋對|set.?min|flop a set|買\s*set|等\s*set",
        r"隱含|身後|後手|籌碼|空間|夠深|多深|多淺|深碼|多少倍|[幾十]倍|倍數|(?:暗三|中(?:一次)?三條).*(?:夠|賺|值得|划算)|比我[短深]|剩.{0,7}盲|擠壓|再加注|跟注.*夠|stack|deep|squeeze|implied|買\s*set|剩多少|還有多少|跟人.*再加|補多少",
    ),
    "thin-value": (
        r"河牌|最後一張|最後一街|打薄|漏.*價值|少收|river|亮牌|攤牌.*少",
        r"薄價值|打薄|太薄|薄薄|薄過頭|少收|漏掉.*價值|少打.*價值|漏.*一街|miss.*value|thin value|too thin|更差.*肯跟|較差.*肯跟|過回.*可惜|再收|多收|打多.*付|贏.*沒人.*跟|再拿.*價值",
    ),
    "deep-plan": (
        r"頂對|最大(?:的)?一對|最高(?:的)?一對|top.?pair",
        r"深碼|深[一點]|深[度籌]|一路|打光|錢.*放光|往後|三條街|連打|打三街|三槍|三街|deep|three streets|three barrels",
        r"翻牌|後街|規劃|計畫|計劃|打光|三街|尺寸|往後|三槍|選擇|flop|plan|stack off|size",
    ),
    "overlimp": (
        r"平跟|先跟|limp|跛入|跟進|先.{0,6}(?:跟|丟|付|放|投).{0,4}(?:個|一)大盲",
        r"隔離|加注|加大|墊高|抬價|iso|raise",
        r"跟入|跟著|後位|選牌|挑牌|還是|哪些牌|哪[些種]手|over.?limp|when|choose",
    ),
    "bubble-attack": (
        r"泡沫|泡泡|錢圈|進圈|快進錢|bubble|in the money",
        r"(?:身後|後面|左邊|大籌碼).{0,12}(?:偷盲|開池)|(?:開池|偷盲).{0,10}(?:身後|後面)|積極|激進|更兇|更鬆|開得|開寬|不敢開|寬[一點]|保守|多開|多偷盲|更緊|進攻|aggress|wider|steal more",
    ),
    "backdoor-raise": (
        r"過牌加注|過加|反打|反加|check.?raise|x/?r\b",
        r"後門|沒成牌|沒中|空氣|高牌|花色|反打|成對.*半詐唬|backdoor|air|unpaired|bluff",
        r"挑|選|哪些牌|理由|還能|判斷|適合|差別|分辨|花色|choose|pick|candidate|why",
    ),
    "high-card-call": (
        r"翻牌|小注|小尺寸|打很小|只打|連兩張|flop|small bet|點[一二兩三]成|打[一二兩三]成|下一點點",
        r"沒中|沒配|沒成牌|高牌|未成牌|高張|兩張大|後門聽牌|空氣|high cards?|unpaired|overcards|一對都沒|一對也沒|沒有對|沒對子",
        r"撐|防守|值得跟|跟注|跟一槍|跟下|跟進|再跟|要跟|跟還是|棄[掉牌]|放棄|call|fold|defend|float|繼續|一直蓋|能蓋|能留",
    ),
    "dry-raise": (
        r"過牌加注|過加|反打|反加|check.?raise|x/?r\b",
        r"四分之一|25\s*%|1/4|quarter",
        r"後門|沒中|沒成牌|換花色|阻擋|花色|backdoor|bluff",
    ),
    "sb-limp": (
        r"小盲|\bsb\b|small blind",
        r"平跟|先補|補齊|補半|補那半|跛入|limp|complete|跟入",
        r"短碼|推|小開|強牌|好牌|補半|半顆|都棄|沒人玩|先\s*limp|選牌|玩哪些|怎麼分|該分|強牌也|達成什麼|棄到小盲|shove|why|mix",
    ),
    "bb-isolate": (
        r"小盲|\bsb\b|small blind",
        r"補齊|補進|平進|平跟|補了|跛入|limp|complete|補半",
        r"大盲|\bbb\b|big blind",
        r"反推|免費|點過|打回去|過牌|拿去推|什麼深度|(?:大盲|\bbb\b).{0,5}全下|free|check|isolate",
    ),
    "delayed-bet": (
        r"延遲|過回|都過.*(?:補打|有位置|在位置上)|後面.{0,3}過牌|check.?back|delayed|翻牌沒.{0,4}(?:打|下|c.?bet)",
        r"轉牌|turn|延遲|delayed",
        r"延遲下注的?範圍|空氣|價值|取值|想挑|怎麼挑|補打|開始偷|又敲|又過|check again|check twice|delayed|沒中|沒聽牌|a 高|k 高|詐唬|bluff|value",
    ),
    "one-suit": (
        r"單色|同花面|三張(?:同花|黑桃|梅花|紅心|方塊)|三同花|monotone",
        r"一張|只有.*花色|一門花|一張花|one (?:card|heart|spade|diamond|club)",
        r"蓋|跟|加注|防守|持有|棄|小注|阻擋|聽花|defend|call|fold|raise",
    ),
    "one-suit-big": (
        r"單色|同花面|三張(?:同花|黑桃|梅花|紅心|方塊)|三同花|monotone",
        r"有花|一張|跟注|跟嗎|能跟|不跟|棄|聽花|防守|聽順|call|fold|defend",
        r"大注|大尺寸|超池|125|超過.*池|比.*池.*[大多]|overbet",
    ),
}
