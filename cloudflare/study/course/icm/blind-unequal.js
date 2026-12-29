import {evidence,lesson,line,mixed,range,stages} from './comparison.js';

const unit='core-icm-bvb-preflop';
const limp=['bi25a-C-R3.25','fu-10246-SB-C-R3','fu-11623-SB-C-R3','ai30-limp-iso'];
const catchLimp=lesson(unit,'approach-blind-return-queen',['blind-field-two-left','blind-field-jack-ten','blind-last-pair'],limp[3],'Qs5d',{
  title:'SB 36bb 只多兩個大盲，補盲遇到加注，還能用哪些牌加回去？',
  intro:'千人賽，SB 36bb，BB 34bb。剩 152 人，SB 補盲，BB 加到 3bb，Q5o 有八成再加到 10.5bb。Q7o 卻約四分之三跟注。兩手都能擋掉一張 Q，差別從 BB 會拿哪些牌加注開始。',
  evidence:['bi25a-C-R3.25-R10','response-11623-ten','response-10246-nine'],
  sections:[
    {title:'BB 的加注範圍換了，SB 還能照原來的牌跟嗎？',paragraphs:[
      '剩 250 人，SB 補盲，BB 拿 JTs 幾乎每次加注，Q2s 卻多半過牌。剩 152 人，JTs 約九成過牌，Q2s 卻超過九成加注。JTs 在有位置的情況下能免費看翻牌，這個選擇本身就很有價值。',
      '再看加注後會被哪些牌跟。剩 250 人，SB 補盲後再跟到 3.25bb 的牌裡幾乎沒有 AJo。剩 152 人，SB 補盲後跟到 3bb 的 AJo 超過十一組，KJo 也有十一組左右。JTs 中一對 J 還可能被更大踢腳壓制，主動把底池做大的好處就變少了。',
    ],range:range('SB 補盲後，BB 加注的同花牌怎麼換？',line(mixed.slice(1),'BB-limp'),stages.slice(1),'JTs')},
    {title:'先比較 Q5o 和 Q7o 跟到 3bb 的價值',paragraphs:[
      '從剩 250 人到剩 152 人，Q5o 補盲後遇到加注，再加回去的比例從幾乎沒有變成約 82%。兩家都中一對 Q 時，Q7o 能贏過 Q5 和 Q6。BB 拿 Q5o 約 27% 加到 3bb，拿 Q6o 約 35% 加注，這些都是 Q7o 跟注後有機會靠踢腳拿價值的牌。往下看，SB 拿 Q6o 還能平跟約 45%，拿 Q5o 就完全不平跟了。',
      '82% 的分母是先補盲、又遇到 BB 加到 3bb 的 Q5o。只看剩 160 人到 152 人，再加到 10.5bb 的頻率從約 63% 升到 82%，先補盲的 Q5o 卻從 8.36 組減到 6.53 組。兩個頻率都算進去，加到 10.5bb 的 Q5o 只從 5.25 組變成 5.33 組。',
      '用 Q5o 再加注，尺寸也很重要。這裡 Q5o 加到 10.5bb 比棄牌只多約 0.0008 GTOW EV，跟注少約 0.006，直接推卻少約 0.42。前兩個選擇差距很小，最需要避免的是用這手牌直接打光。',
    ],range:range('SB 補盲遇到 BB 加注，先看 Q5o 再看 Q7o',limp,stages.slice(1),'Q5o'),
      chart:evidence('approach-blind-return-queen',2,'剩 152 人，Q5o 三種繼續方式，各比棄牌多多少？',
        '單位為 GTOW EV。再加注和棄牌接近，混合比例可能受收斂誤差影響。',2)},
    {title:'BB 拿 AA 留下弱 Q，QQ 卻推回去',paragraphs:[
      '剩 152 人，SB 補盲再加到 10.5bb，BB 整體約三分之二棄牌。BB 的 AA 每次跟，QQ 每次推。剩 180 人時 SB 加到 9bb，剩 160 人加到 10.5bb，BB 也一樣把六組 AA 留在平跟，六組 QQ 全推。SB 再加注後中頂對，別因為 BB 翻前只跟就排除 AA。QQ 能讓 A 高、K 高的弱牌放棄翻牌反超的機會，AA 比較希望把這些牌留下來。',
      '想到這裡，再問一句，SB 既然會用 Q5o 這樣打，強牌有哪些？泡沫期 SB 補盲後遇到 3bb，AA、QQ 幾乎每次加到 10.5bb，原本留下來的 AQo 也加。BB 面對的是這些強牌和較差的弱 Q、小 A 混在一起的極化範圍。',
    ],range:range('BB 面對 SB 補盲再加注，AA 和 QQ 的去向',['response-10246-nine','response-11623-ten','response-11617-ten'],['180 人','160 人','152 人'],'QQ')},
    {title:'比 BB 多 2bb，SB 就能放心跟注全下嗎？',paragraphs:[
      '回到剩 250 人，BB 加到 3.25bb，SB 再加到 10bb，BB 推到 34bb。SB 還要補 24bb，爭 69bb。跟輸不會立刻出局，可是原本有 36bb，只剩 2bb，下一次繳盲注就會失去大半操作空間。',
      'SB 的 AQo 和 K5o 在前一步都約四分之三加到 10bb，A2o 甚至更常。全下真的來了，AQo 每次跟，A2o 和 K5o 每次棄。只知道能蓋住對手，沒辦法決定拿哪一手跟到底。',
    ],range:range('剩 250 人，SB 加到 10bb 遇到全下',['bi25a-C-R3.25-R10-R34'],['跟 24bb'],'AQo')},
  ],
  rule:'先算補盲後跟注的價值。兩家都中一對時有踢腳優勢的牌優先跟，擋強牌卻不適合跟的牌再考慮加注。只多對手兩個大盲，仍然要替最後一次全下劃出明確的棄牌界線。',
});

const jam=['fu-10246-SB-R5-R34','fu-11623-SB-R5-R34'];
const raise=['fu-10246-SB-R5-R10','fu-11623-SB-R5-R10'];
const approaching=['剩 180 人','剩 160 人'];
const offered=lesson(unit,'approach-blind-return-catch',['approach-blind-return-aces','blind-last-deuces','blind-field-rare-fours'],jam[1],'4s4d',{
  title:'SB 開到 5bb，為什麼 44 能跟注全下，AJs 卻要棄牌？',
  intro:'千人賽剩 160 人，SB 36bb，BB 34bb。SB 開到 5bb，遇到 BB 直接全下。44 幾乎每次都跟，AJs 卻幾乎每次都棄牌。先別把 44 當成跟注全下的下限，這次 BB 推了不少比 44 更小的口袋對。',
  evidence:['br-t11617-SB-R34','response-11617-eighteen-final','ai30-raise-3bet'],
  sections:[
    {title:'先查 44 是怎麼走到這裡的',explains:['approach-blind-return-catch'],paragraphs:[
      '拿到 44，六個組合裡只有約 0.6 組先開到 5bb，AJs 四組也只開了約 0.55 組。看似應該排在 44 上面的 77、88、99，幾乎都沒有開到 5bb。它們早就選了別的打法，沒出現在跟注全下的圖裡。',
      '這條線上 SB 只跟約 19%。如果看到 44 出現在範圍裡，就直覺把所有 44 以上的口袋對都算成會這樣打，實際拿去跟注的組合很容易多好幾倍。',
    ],range:range('SB 第一個決定，先看口袋對的對角線',['t10246-SB','t11623-SB'],approaching,'44')},
    {title:'BB 的 22、33 和 AQo，分別在幫哪一手？',paragraphs:[
      'BB 推到 34bb 的牌裡有 22 和 33。44 對這兩手有很大的領先，AJs 卻得靠公共牌幫忙。再看兩張大牌。扣掉 AJs 後，BB 的 KJo 從剩 180 人推約 3.5 組變成幾乎不推，AQo 卻從約八組變成九組。',
      '兩家都中 J 時，AJs 原本能靠踢腳贏過 KJo。這些牌幾乎都不推了，反倒更常碰到中 A 時壓制自己的 AQ。估計攤牌勝率從約 52% 掉到約 43%。44 相反，還有約 64%。要比較 44 和 AJs 哪手更適合跟注，關鍵在 BB 還會拿哪些小對子推。',
    ],range:range('BB 面對 SB 開到 5bb，哪些牌直接推？',['t10246-BB-SB','t11623-BB-SB'],approaching,'33'),
      chart:evidence('approach-blind-return-catch',1,'SB 面對 BB 全下，兩手的估計攤牌勝率',
        '依對手推牌範圍和自己的阻擋牌估計。兩手都要補 29bb，籌碼打平點約 42%，跟輸只剩 2bb。',1)},
    {title:'BB 只加到 10bb，多出來的選擇有什麼用？',paragraphs:[
      '同一個開池，BB 只加到 10bb，SB 全下可以打掉一部分已經放進 10bb 的牌。A5o 在剩 180 人、160 人分別約 97%、87% 推回去，A6o 兩次都不到 2%。',
      '兩手都有 A，A5o 多了做 A 到 5 順子的機會。拿 A5o 還能留下 BB 約 6.4 組 A6o 加到 10bb，拿 A6o 只剩約五組。這兩個差異都值得查，光靠這一組牌不足以斷定哪個因素占多少。換成 BB 直接推到 34bb，兩手就一起棄牌了。剩 160 人，A5o 跟注比棄牌少約 3.46 GTOW EV，A6o 也少約 3.49。這次連讓 BB 棄牌的機會都沒有，再多一點順子潛力也補不回來。',
    ],range:range('同一位 SB 36bb，先固定剩 160 人，切換 BB 的兩種加注',[raise[1],jam[1]],['加到 10bb','全下 34bb'],'A5o')},
    {title:'加得越大反而越想推，要先還原底池',explains:['blind-field-rare-fours'],paragraphs:[
      '剩 152 人，換到 BB 拿 22。SB 補盲，BB 加到 3bb，SB 再加到 10.5bb，BB 棄牌。另一種打法是 SB 開到 4bb，BB 加到 9bb，SB 再加到 18bb，BB 卻每次全下。',
      '前者還要放 31bb，能直接拿下的底池只有 14.5bb。後者只要再放 25bb，就有機會直接拿下 28bb。價格、雙方走到這裡的範圍都換了。第二種情況，SB 拿原本加到 18bb 的牌，約有四成會棄給全下。',
      '同一桌 SB 如果第一步就推 34bb 呢？原解裡每一百萬次棄到 SB 只發生約十四次。這條線就算 44 混合跟注，也不適合拿來當日常盲戰的跟注標準。',
    ],range:range('BB 面對兩種再加注，觀察 22 和 AA',['response-11617-ten','response-11617-eighteen'],['補盲再加到 10.5bb','開池再加到 18bb'],'22')},
  ],
  rule:'遇到極化的全下，先找對方的弱牌是哪一類。弱牌多是 22、33，44 的攤牌價值特別高。弱牌多是 KJ、QJ，AJs 才能發揮壓制效果。輪到自己推時，再加上立刻贏下底池的機會。',
});

const late=['t9645','t12079','t12335'];
const remaining=['50 人','24 人','16 人'];
const price=['response-12079-R8','response-12335-R7'];
const sizes=['24 人 · 8bb','16 人 · 7bb'];
const postMoney=lesson(unit,'blind-field-queen-seven',['blind-field-ten-two','@blind-field-queen-folds','blind-field-eight-value','blind-field-seventy-two','opening-stage-seven-limp'],'t12079-BB-SB','Qs7d',{
  title:'最後三桌，BB 拿 Q7o 不想再跟，怎麼還能 3bet？',
  intro:'千人賽剩 50 人，SB 36bb 開到 3bb，BB 34bb 拿 Q7o 每次跟注。剩 24 人，SB 改成開到 3.5bb，BB 同一手牌不再平跟，卻還有約三分之一加到 8bb。拿 Q7o 加注，最想打掉哪些牌？',
  evidence:['t9645-BB-limp','t10277-SB','t12079-SB','t12335-SB'],
  sections:[
    {title:'多半個大盲，先影響哪些平跟？',paragraphs:[
      '面對 3bb，BB 再補 2bb 爭 7bb，籌碼打平點約 28.6%。面對 3.5bb，補 2.5bb 爭 8bb，提高到約 31.3%。翻後還會下注，這兩個數字只用來看價格怎麼變。',
      'Q7o 平跟比棄牌多約 0.008 GTOW EV，到剩 24 人變成少約 0.008。Q8o 卻仍然有跟注價值。要同時考慮獎金階段和開池組成，不能把差異都算在那半個大盲上。',
    ],range:range('BB 面對開池，橫向比較 Q7o、Q8o 和 Q9o',line(late,'BB-SB'),remaining,'Q7o')},
    {title:'加到 8bb，有機會打掉比自己更大的 Q',explains:['blind-field-ten-two','blind-field-queen-folds'],
      paragraphs:[
      'SB 有開到 3.5bb 的 Q8o、Q9o。這兩手面對 8bb 都全部棄牌，QTo、QJo 則都繼續。拿 Q7o 平跟，兩邊都中一對 Q，很容易在踢腳落後時還多跟注一兩次。現在加注能先讓一部分壓制自己的牌棄牌。不過加到 8bb 和棄牌的獎金 EV 只差約 0.0003，可能有收斂誤差。這手值得記的是為什麼加注比平跟好，實戰也可以直接棄牌。',
      '剩 16 人，BB 再加注只需要到 7bb，SB 的 Q9o 約六成棄牌，另外四成還能繼續。BB 用 Q7o 估計能讓對手棄牌的比例從約 54% 降到約 48%。加得比較少，能打掉的牌也不一樣。',
      'T2s 和 T4s 也能這樣比較。剩 16 人，T2s 幾乎每次加到 7bb，T4s 卻有九成以上平跟。能靠便宜看翻牌保留價值的牌，不一定最適合拿來加注。',
    ],range:range('回到 SB，對照加注尺寸和弱 Q 的棄牌邊界',price,sizes,'Q9o')},
    {title:'SB 拿 88 推明明比 22 好，怎麼反而只跟？',explains:['blind-field-deuces-back','blind-field-eight-value'],
      paragraphs:[
      '剩 24 人，SB 拿 22 推，估計 BB 約 56% 棄牌，被跟注有約 39% 勝率。換成 88，兩個數字提高到約 57%、42%。但開池後面對 8bb，22 每次推，88 幾乎每次平跟。',
      '關鍵在 88 平跟本來就比 22 好打得多。BB 會加注的 Q7o、T2s 只有一張比 88 大的牌。拿 22 對 Q7o，Q 和 7 都能反超。讓 BB 棄牌能替 22 省掉更多麻煩。22 推比平跟多約 0.262 GTOW EV，88 推卻比平跟少約 0.022。兩手推都賺錢，只有 22 推比平跟更賺。',
    ],chart:evidence('blind-field-eight-value',4,'SB 推回去被跟注，22、55、88 各剩多少勝率？',
      '這張圖只看被跟注的情況。88 被跟注表現更好，還要和保留較弱牌看翻牌的價值比較。')},
    {title:'能平跟的牌變多，詐唬就要換人選',explains:['blind-field-three-back','blind-field-seventy-two'],
      paragraphs:[
      '剩 24 人，SB 的 A3o 遇到 8bb 約 86% 棄牌，A8o 則約八成加到 16bb。剩兩桌，面對 7bb，A8o 約九成改成平跟，A3o 反而幾乎每次加到 14bb。兩手都能擋住 AA、AK，便宜一點看翻牌，A8o 多出來的跟注價值更大。A3o 要加注也不能隨意換尺寸。剩 16 人，加到 14bb 比棄牌多約 0.021 GTOW EV，直接推卻比棄牌少約 0.028。',
      '如果 SB 選補盲，整個比較又不同。A6s 從剩 500 人到剩 16 人，幾乎都留在補盲範圍。剩 50 人時，BB 面對補盲，72s 約 96% 加到 3.25bb，66 卻約 82% 過牌。這次連補 2bb 都不需要，66 已經可以免費看翻牌。',
    ],chart:evidence('blind-field-three-back',0,'先確認 SB 原本拿哪些 A 開到 3.5bb',
      '以上面對 3bet 的分配，只適用於先開池的那部分。剩 24 人和 16 人，A3o 開池的頻率本身就差了一倍。')},
  ],
  rule:'平跟變得勉強，先查加注能不能打掉比自己更好的牌。能打掉 Q8o、Q9o，Q7o 就有拿來 3bet 的理由。反過來，牌本來就能壓制對手不少弱牌，平跟的價值也要一起算。',
});

const firstFour=['response-12079-4bet-R16','response-12335-4bet-R14'];
const fifth=['response-12079-5bet','response-12335-5bet'];
const left=['剩 24 人','剩 16 人'];
const finish=lesson(unit,'blind-field-king-two',['@blind-field-king-two','blind-field-king-call','blind-field-queens-under'],firstFour[1],'Ks2s',{
  title:'盲戰打到 4bet，為什麼 BB 的 K2s 推、Q2s 常跟、T2s 全棄？',
  intro:'最後兩桌，SB 36bb 開到 3.5bb，BB 34bb 加到 7bb，SB 再加到 14bb。BB 拿 K2s 每次推、Q2s 約七成平跟、T2s 每次棄牌。要解釋這三個選擇，先從 SB 什麼牌願意補最後 20bb 看起。',
  evidence:['t12335-BB-SB','response-12079-4bet-R34','response-12335-4bet-R34'],
  sections:[
    {title:'先把 3bet 的頻率和最後全下的頻率分開',paragraphs:[
      'K2s 和 Q2s 原本都只有約一成加到 7bb，T2s 卻幾乎每次都加。換句話說，T2s 每次棄牌，會放掉接近四組。K2s 每次推回去，也只有約 0.43 組。看到一格全紫色，別忘了看前一步到底還剩多少組。',
      '如果 BB 推到 34bb，扣掉 K2s 後 SB 約有 24.4 組跟注。換成 Q2s 約 26.7 組，T2s 約 28.7 組。K2s 能擋到部分 KK 和 AK，比 T2s 更能減少對手跟注的組合。剩 16 人，K2s 推比跟多約 0.057 GTOW EV，Q2s 推卻比跟少約 0.019。T2s 連跟注都比棄牌少約 0.072。',
    ],range:range('BB 面對 SB 的 4bet，對照 K2s、Q2s、J2s、T2s',firstFour,['24 人 · 16bb','16 人 · 14bb'],'K2s')},
    {title:'只數跟注組合，會看錯 K7o 和 A3o',explains:['blind-field-king-seven'],paragraphs:[
      '再比較 BB 的 K7o 和 A3o。剩 16 人，拿 K7o 時 SB 約有 22 組棄牌，換成 A3o 只剩約 18 組。因為 SB 有不少 A9o、A5o、A3o 會先 4bet，對全下又棄牌。拿一張 A，連這批本來能打掉的牌也一起擋住。',
      '這次 K7o 留下的跟注組合比較多，算成比例反而約有 48% 能讓對手棄牌，A3o 約 43%。要把棄牌組合除以全部 4bet 的組合，才知道對手多常棄牌。剩 24 人、SB 加到 16bb，也能看到同樣方向。若把 K7o 換成 Q7o，雖然能擋住 QQ，卻擋不住 KK 或 AK。兩桌拿 Q7o 推都比棄牌少約 0.21 GTOW EV，原解每次都棄牌。',
    ],chart:evidence('blind-field-king-seven',4,'BB 全下到 34bb，扣掉自己兩張牌後，SB 估計有多常棄牌？',
      '分母是 SB 已經加到 16bb 或 14bb 的牌，包含之後會棄牌和會跟注的兩部分。')},
    {title:'回到 SB，看到對手有 K2s，A9o 夠不夠跟？',paragraphs:[
      '剩 24 人，SB 先加到 16bb，再補 18bb 爭 69bb，籌碼打平點約 26%。A9o 對整段全下有約 30% 勝率。剩 16 人，先加到 14bb，再補 20bb，打平點約 29%，估計勝率也提高到 34%。',
      '兩次都超過籌碼門檻，也都看得到 K2s、K7o、A4o 這類比較弱的牌。以 K2s 來說，剩 16 人只有約 0.43 組先加到 7bb。就算這些組合每次都推，A9o 真正遇到它的機會也很少。但跟輸只剩 2bb，A9o 兩次跟注都會損失獎金 EV。ATs 和 AJs 才是兩邊都能跟的牌。',
    ],range:range('SB 面對 BB 最後一次全下，找出 A9o 和 ATs 的差別',fifth,left,'A9o'),
      chart:evidence('blind-field-nine-last',5,'SB 跟到 34bb 比棄牌多多少獎金 EV？',
        '單位為 GTOW EV。只算先選擇 4bet，現在又面對全下的牌。',1)},
    {title:'SB 如果直接全下，BB 的決定要從頭算一次',explains:['blind-field-king-call','blind-field-queens-under'],
      paragraphs:[
      '剩 24 人，BB 加到 8bb 遇到全下，KQo 補 26bb，估計勝率約 44.6%，可以跟。剩 16 人，BB 加到 7bb 遇到全下，ATo 補 27bb，估計勝率約 45.6%，卻棄牌。後者多補 1bb，籌碼門檻從約 37.7% 增加到 39.1%，獎金階段也不同。',
      '最後留意 AA。面對 16bb，BB 只有約 3% 平跟，面對 14bb 卻約 38% 平跟。兩次推比跟分別多約 0.011 和 0.005 GTOW EV。KK、QQ 推比跟的差距大得多。AA 有能力讓對手保留弱牌看翻牌，別把它的混合套給所有大對子。',
    ],chart:evidence('blind-field-queens-under',4,'回到 SB 沒有直接推的情況，BB 拿大對子再推比平跟多多少？',
      '單位為 GTOW EV。這裡比較的是面對 16bb 和 14bb 時推或跟的差別。直接面對全下時，才比較跟注和棄牌。',1)},
  ],
  rule:'遇到 4bet，要先確認對手還能不能棄牌。挑 5bet 詐唬時，同時數能擋掉多少跟注和多少棄牌。輪到自己跟注全下，再把已投入的金額、對手真正推的牌和跟輸後的碼量一起比較。',
});

export const blindUnequal=[catchLimp,offered,postMoney,finish];
