import {evidence,lesson,line,range,stages} from './comparison.js';

const unit='core-icm-threebet';
const direct=['ap-7979-BTN-BB-R2-RAI','t10261-BTN-BB3-jam','t10200-BTN-BB3-jam','i25-BTN-BB3-jam'];
const last=['t10142','t9883','t11871','t12351'];
const money=['100 人','50 人','24 人','16 人'];
const call=lesson(unit,'core-stage-fours',['@field-return-five-behind'],direct[1],'4s4d',{
  title:'BTN 開池遇到 BB 全下，從比賽前段到剩兩桌，跟注邊界怎麼移動？',
  intro:'全桌 30bb，BTN 拿 44 開到 2bb，SB 棄牌，BB 直接推。只看 Chip EV 幾乎每次都跟。千人賽還有 750 人，卻已經要棄牌。這手值得先學，因為有些牌看起來領先很多，原本跟注能多贏的籌碼其實非常少。',
  sections:[
    {title:'44 的跟注原本只多約四分之一個大盲',paragraphs:[
      '再補 28bb，最後底池 61.5bb，打平點約 45.5%。只拿 BB 的全下範圍算，44 估計有 48% 勝率，乘回去跟注應該多約 1.56bb。Chip EV 原解卻只多約 0.26bb。',
      '算進 UTG 到 CO 以及 SB 的六次棄牌，44 的估計勝率就降到約 45.9%。很多小牌更可能已經被棄掉，後面更常發到高張。AJo 往相反方向，從約 53% 提高到約 55%。原本就這麼接近的跟注，自然很容易被一點獎金壓力改變。',
    ],chart:evidence('core-stage-fours',3,'同樣是 Chip EV，逐步計入棄牌資訊，兩手的估計攤牌勝率',
      '最後一欄包含前五個位置和 SB。用單挑估算跟實際跟注 EV 互相核對，可以避免高估小對子。')},
    {title:'到了剩 25%，連 55 都不一定保得住',paragraphs:[
      '剩 750 人時，44 已經每次棄牌，55 還每次跟。到剩 250 人，55 每次棄牌，66 只跟約 18%，77 仍每次都跟。66 跟注和棄牌的獎金 EV 只差約 0.0015，77 跟注則多約 0.214。BTN 整體跟注從剩 750 人約 24% 收到 19%。大牌裡，A9s 從跟變棄，AJo 卻還能跟。',
      '實戰不必為「還這麼早也要考慮 ICM」另訂一套打法。先把原本只贏一點點的跟注標出來，從這批牌開始檢查。44 這種拿整個籌碼量去換很小優勢的情況，比一般的最小加注更容易改變。',
    ],range:range('固定全桌 30bb，BTN 面對 BB 推 30bb',direct,['Chip EV','750 人','500 人','250 人'],'44')},
    {title:'有 5bb 可以留下，也不一定能跟 A9s',paragraphs:[
      '換一桌，BTN 20bb，BB 15bb。跟輸還有 5bb，現在補 13bb 爭 31.5bb。剩 250 人，A8s 和 A9s 都能跟。剩 180 人，A8s 已經幾乎全棄，A9s 仍然每次跟。剩 160 人，兩手都棄牌，ATs 卻還是每次都跟，跟注比棄牌多約 0.323 GTOW EV。',
      '這段期間 BB 也在換牌。A9o 從賽事前段每次推，降到剩 250 人只約四分之一推，剩 180 人已經不推。兩手同花 A 不光要承受更大的獎金壓力，還要重新比較推牌裡面有哪些 A 能被自己壓制。',
    ],range:range('BTN 20bb 面對 15bb 全下，先看 A8s 和 A9s',line(['t10275','t9572','t9524','t11588'],'BTN-BB3-jam'),['750 人','250 人','180 人','160 人'],'A9s')},
    {title:'進了錢圈，哪些跟注先回來？',explains:['field-return-bigger-ace'],paragraphs:[
      'BTN 32bb 對 BB 34bb，剩 180 人，AJo 的估計勝率有約 55.5% 卻幾乎全棄。剩 100 人，估計勝率降到約 51%，反而每次跟。跨過泡沫後，棄牌已經不能再多保住那一份基本獎金。',
      '再回全桌 30bb。BB 在進圈後到剩兩桌之間，大約都推 7%。KTs 剩 100 人每次跟，剩 16 人卻每次棄牌。估計勝率從約 50% 提高到 53%，跟注的獎金 EV 反而下降。最後幾桌又開始有很大的名次價差，保留 28bb 再打下一手，重新變得重要。也別假設踢腳大一級就一定更想跟。剩 50 人，KTs 跟注比棄牌多約 0.080 GTOW EV，KJs 的跟注和棄牌卻幾乎打平。',
    ],range:range('全桌 30bb，BB 全下後 BTN 的同花 K',line(last,'BTN-BB3-jam'),money,'KTs'),
      chart:evidence('field-return-two-kings',4,'KTs 跟 BB 全下，比棄牌多多少獎金 EV？',
        '單位為 GTOW EV。剩 24 人接近邊界，仍有部分跟注，留意收斂誤差。',1)},
  ],
  rule:'先找原本跟注只多一點點 EV 的牌，再按跟輸後的碼量調整。接近錢圈、剛進錢圈、準備上決賽桌，保留同樣一筆籌碼的價值會變，不能把跟注範圍一路往內縮。',
});

const six=['cold-7979-BTN-back','cold-9648-BTN-back','cold-10237-BTN-back','cold-11594-BTN-back','cold-11564-BTN-back'];
const blinds=lesson(unit,'core-bubble-pair-ladder',['core-bubble-queen-jack','approach-back-connectors'],'i15-BTN-BB3','QsQd',{
  title:'BTN 30bb 遇到盲位 3bet，99 推、QQ 跟、KK 推、AA 又跟，怎麼理解？',
  intro:'千人賽剩 152 人，全桌 30bb，BTN 開到 2bb。SB 棄牌，BB 加到 10bb。BTN 的四手口袋對，順著對角線往上看，平跟和全下交錯出現。想知道每一手牌想做什麼，得先找到 BB 加到 10bb 以後，還願意跟最後 20bb 的牌。',
  sections:[
    {title:'加到 10bb 和跟注全下，是兩段差很多的範圍',paragraphs:[
      'BB 加到 10bb，BTN 平跟要再付 8bb，翻牌底池 21.5bb，雙方各剩 20bb。BTN 直接推，BB 還能把詐唬棄掉。最後跟注裡可以看到 AA、KK 各六組，QQ 約 4.7 組，AKs 和 AKo 合計十六組。',
      '拿 QQ 推，扣掉自己的牌以後，對 BB 跟注的範圍估計只有約 41% 勝率。BB 的 AA、KK 都沒擋住，原本能跟的 QQ 卻少了大部分。平跟還能讓加到 10bb 的弱牌留在底池。',
    ],chart:evidence('core-bubble-pair-ladder',2,'BB 先加到 10bb，再跟 BTN 全下的主要強牌有幾組？',
      '先看 BB 自己的行動頻率，尚未扣掉 BTN 底牌。各手牌可能只將一部分放在這條線。')},
    {title:'拿 99 推，究竟打得掉哪些牌？',paragraphs:[
      'BB 加到 10bb 的 AK、AQ，遇到 BTN 推 30bb 都會跟。真正能打掉的包括 A2o、K2o、Q2o、J3o 和 T4o。這些牌只有一張比 9 大，卻都是翻牌中頂對就有機會反超 99 的牌。',
      '把 BB 的範圍切到面對全下，原本拿來 3bet 的牌約 68.5% 會棄。BTN 推可以直接收下 13.5bb。拿 99 推比跟多約 0.016 GTOW EV。若對手很少拿這批弱牌加到 10bb，原本能立即贏下底池的機會就少了。',
    ],range:range('先看 BB 會用哪些牌加到 10bb，再看其中哪些牌會跟到底',['i15-BB-BTN','ap-11564-BTN-BB-R2-R10-R30'],['面對 2bb','面對 30bb'],'A2o')},
    {title:'從 QQ 到 AA，哪些牌更希望對手看到翻牌？',paragraphs:[
      '把 99 換成 QQ。對手拿 J3o 或 T4o 在翻牌中一對 J 或 T，QQ 還是領先，平跟比推多約 0.057 GTOW EV。',
      '拿 KK 再推，原本會跟注的 QQ 還有約 4.6 組，AK 扣掉兩張 K 也還有八組。對上 BB 全部跟注的牌，KK 有約 57% 勝率，跟 QQ 的 41% 差很多。這時全下能向 QQ、AK 拿價值，比平跟多約 0.097 GTOW EV。',
      '換成 AA，平跟又比推多約 0.116。碰到 BB 拿 K2o 加到 10bb，KK 只剩一張 K 能讓對方翻到頂對，AA 卻保留了三張。你也不用擔心翻牌出現比口袋對大的牌，讓對手看到翻牌的代價小得多。',
      '這些考量會跟著對手改變。同樣全桌 30bb，99 面對 BB 的 3bet，Chip EV 幾乎每次平跟，剩 18% 約 23% 跟，剩 16% 又回到約 52%，剩 15.2% 才完全改推。每次都要看對手用多大的尺寸，和加注後還有哪些牌願意跟。',
    ],range:range('固定 BTN，對照 99、QQ、KK 和 AA',['ap-7979-BTN-BB-R2-R7.5','i25-BTN-BB3','t10237-BTN-BB3','t11594-BTN-BB3','i15-BTN-BB3'],stages,'QQ')},
    {title:'加注尺寸沒變，76s 也能從幾乎全棄變成幾乎全跟',explains:['approach-back-connectors'],paragraphs:[
      '只比較剩 180 人和 160 人，BB 都加到 8bb。原本約 5.2 組 JJ 加注，後來只剩約 0.6 組。K5o 則從不到半組增加到接近三組。BTN 整段平跟從約 17% 增加到 27%，76s 從約一成跟變成超過九成跟。',
      '這手變化很大，EV 差卻非常小。76s 跟注比棄牌從少約 0.002 變成多約 0.003 GTOW EV，87s 也類似。適合記的是對手換了哪些大對子和弱 K，讓有位置的同花連張能多跟一些。',
    ],chart:evidence('approach-back-connectors',3,'BB 都加到 8bb，兩手連張平跟比棄牌多多少？',
      '單位為 GTOW EV。接近零時，混合比例可能受收斂誤差影響。')},
    {title:'換 SB 加到 6bb，QJs 又從平跟變成常推',paragraphs:[
      '還是 BTN 開到 2bb。這次 SB 加到 6bb，BB 棄牌。從 Chip EV 到剩 152 人，SB 加注後願意跟 BTN 全下的比例從約 54% 降到 28%。這種情況，BTN 拿 QJs 推，可以直接贏下底池的機會就大很多。',
      '剩 152 人，QJs 約 95% 推，KJs 約 59% 推。但 QJs 推比跟只多約 0.009 GTOW EV，KJs 更只有約 0.004。相反地，JTs 和 AQs 平跟的好處明顯。如果 SB 直接推 30bb、BB 棄牌，BTN 的 QJs 每次都棄，跟注比棄牌少約 3.53 GTOW EV。換回 BB 加到 10bb，QJs 又只跟。相同兩張牌，要看自己想留下或打掉的牌分布在哪個尺寸。',
    ],range:range('SB 加到 6bb，BB 棄牌，BTN 的 suited broadway',six,stages,'QJs')},
  ],
  rule:'遇到 3bet，先分開對手加注和跟注全下的範圍。自己推，能打掉哪些原本可能在翻後反超的牌？被跟時，還能向哪些較弱的牌拿價值？兩個問題分開看，就能理解為什麼口袋對不會按大小一路推上去。',
});

const selected=['s17657-BTN-BB3','t10082-BTN-BB3','t9645-BTN-BB3','t12079-BTN-BB3','t12335-BTN-BB3'];
const half=lesson(unit,'core-stage-ace',['approach-back-sixteen','approach-back-short','@field-return-thin-ace'],'t12335-BTN-BB3','AsKd',{
  title:'BTN 32bb 面對 8bb，什麼牌願意先 4bet 到一半？',
  intro:'最後兩桌，BTN 32bb 最小加注，SB 棄牌，BB 34bb 加到 8bb。BTN 拿 AKo 幾乎每次只加到 16bb，KJs 卻幾乎每次推到 32bb。加到 16bb 看似只放一半，卻可能還要面對 BB 全下。哪些牌希望 BB 再推回來？',
  sections:[
    {title:'先找可以留下 16bb 的強牌',paragraphs:[
      '固定 BTN 開到 2bb，SB 棄牌，BB 加到 8bb。只算 Chip EV，輪到 BTN 時約 0.05% 會再加到 16bb。進圈以後，這個尺寸從剩 100 人時的約 3.5%，增加到剩 24 人時的約 7.8%，剩 16 人還有約 7.3%。',
      '剩 16 人，QQ 和 AKo 幾乎都加到 16bb，AA 卻幾乎只平跟 8bb。QQ、AKo 加注能向不少較弱的牌施壓，也還給 BB 一個把弱牌推回來的機會。AA 沒有更大的口袋對要防，直接跟能把 BB 這次 3bet 的全部牌保留下來。',
    ],range:range('BB 都加到 8bb，BTN 從 Chip EV 到進圈後的 4bet',selected,['Chip EV',...money],'AKo')},
    {title:'KJs 直接推，少給對手一個選項',paragraphs:[
      '對 BB 的整段 3bet，AKo 估計有約 63% 勝率，KJs 約 52%。AKo 對 AQ、AJ 有踢腳優勢。KJs 遇到 AK、AJ 卻容易反過來被壓制。這手直接推，可以讓 BB 當下就決定哪些牌願意打光。',
      '把加到 16bb 和直接推的獎金 EV 相減。AKo、AKs、QQ 都偏向 16bb，KJs 偏向推，差距在約 0.01 到 0.03 GTOW EV。這些是同一個場景的相對優劣，換個階段、少一個加注尺寸，打法就會變。',
    ],chart:evidence('core-stage-ace',3,'剩 16 人，BTN 加到 16bb 比直接推多多少？',
      '單位為 GTOW EV。每列都先固定同一手牌，才比較兩種加注。')},
    {title:'BB 拿 K5o，哪一種加注能讓他繼續？',paragraphs:[
      '剩 16 人，BB 拿 K5o 約 17% 會加到 8bb。BTN 直接推，他每次都棄。BTN 只加到 16bb，這批 K5o 反而約有 84% 會再推回 32bb。K6o、K7o 也有類似的分配。拿 AKo 先加到 16bb，能讓這些被自己壓制的 Kx 再放進一筆籌碼。',
      'BTN 拿 AKo 或 QQ 加到 16bb，遇到 BB 推都每次跟。但如果 BB 第一次加注就推到 32bb，還能用剛才的 KJs 跟嗎？這時 KJs 只跟約 1%，跟注比棄牌少約 0.077 GTOW EV。先推還能讓對手棄牌，直接跟注就只剩攤牌勝率。',
    ],range:range('BB 先 3bet 到 8bb，換兩種 4bet 看 K5o 的反應',['response-12335-button','response-12335-knock'],['BTN 加到 16bb','BTN 推 32bb'],'K5o')},
    {title:'有時候看起來少推，只是多了一個接近全下的尺寸',explains:['field-return-last-tenth'],paragraphs:[
      '換全桌 30bb。剩 500、100、50 人，BB 都加到 7.5bb，BTN 拿 KJs 加到 15bb 的比例差不多在三成。可是剩 100 和 50 人還能加到 29.9bb，KJs 大約各有 14% 和 28% 這樣打。只統計推到 30bb，會漏掉這一部分。',
      '再比較最後三桌和兩桌。BB 從 8bb 改成 7bb，BTN 平跟少付 1bb，還多了 4bet 到 14bb 的選項。A9s 從幾乎每次推到 30bb 改成每次平跟。兩次 AA 卻都每次平跟。剩兩桌看到 BTN 跟到 7bb，既可能是剛才的 A9s，也不能排除六組 AA。',
    ],range:range('全桌 30bb，固定 BTN，這次比較 8bb 和 7bb',['t11871-BTN-BB3','t12351-BTN-BB3'],['24 人 · 8bb','16 人 · 7bb'],'A9s')},
    {title:'換到短碼，還要乘回前一步的開池比例',explains:['field-return-thin-ace','field-return-queen-jack'],
      paragraphs:[
      'BTN 20bb、BB 15bb，剩 160 人和 152 人，BB 都加到 4.5bb。Q9o 從約 5% 推回去變成約 99%。實際能走到這裡的 Q9o，卻從原本約 10.4 組先開池，減到只剩約 1.2 組。最後推的數量只從約半組變成一組多。',
      '同樣的事也會發生在 A3o。剩兩桌，它面對 4.5bb 幾乎每次推，卻只有約 1.25 組先開到 2bb。回到 BTN 32bb 對 BB 34bb 的桌子，剩 750 人時 QJs 約七成平跟，剩 500 人變成約七成加到 16bb。到了最後三桌和兩桌，卻都是每次平跟。先算第一步留下多少組，才知道哪一個變化真正值得投入時間。',
    ],range:range('BTN 20bb，BB 都加到 4.5bb，對照 Q9o 和 88',['t11588-BTN-BB3','t11601-BTN-BB3'],['剩 160 人','剩 152 人'],'Q9o')},
  ],
  rule:'看到 4bet 加到一半，先找願意面對下一次全下的強牌，再看哪些牌更需要立即讓對手棄牌。跨階段比較要同時核對可選尺寸、平跟成本和原本有多少組牌先開池。',
});

export const buttonReturns=[call,blinds,half];
