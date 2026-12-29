import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const blindSeats=['f17470-SB','f17562-SB','f17469-SB','f17541-SB'];
const replies=['17470','17562','17469','17541'].map((id,i)=>'contrast-'+id+'-BB-F-F-F-F-F-F-R'+(i<2?19:16));
const limits=['一般 23bb','PKO 23bb','一般 16bb','PKO 16bb'];

export const queenPressure={
  nodeIds:['f17562-SB'],focus:'Q6s',holding:'Qs6s',
  id:'prize-comparisons-queen-six',unit,
  sources:['prize-comparisons-jack-six','prize-comparisons-cover-fives','prize-comparisons-queen-block'],
  title:'盲戰小盲有 19bb，少了 3bb 有效籌碼，哪些同花牌會從 limp 改成推？',
  intro:'兩桌都棄牌到 SB，自己有 19bb。第一桌 BB 有 23bb，第二桌只有 16bb。你拿 Q♠️6♠️，這手能擋住一半的 QQ。第一次要冒出局風險，第二次贏了還能拿賞金。先看這兩桌的 Chip EV。有效籌碼從 19bb 變成 16bb，還沒把賞金算進去，幾手邊緣牌的打法就已經不同。',
  sections:[
    {title:'先看沒有名次獎金、也沒有賞金的兩桌',paragraphs:[
      '第一桌只看 Chip EV，Q6s、86s、97s 都有超過九成五先 limp。第二桌三手都超過九成八直接推到 16bb。這個變化在加入 PKO 之前就已經出現。',
      '小盲前面放了 0.5bb。要讓對手面對全下，第一桌還得放 18.5bb，第二桌只要放 15.5bb。若大盲棄牌，贏到的都是同一個 2.5bb 底池。對 Q6s 來說，推比 limp 從少約 0.015bb 變成多約 0.003bb。',
      '但 T3s 兩桌都不推。T 和 3 不能一起做成順子，T high 的攤牌價值又不如 Q high。即使全下變便宜了，也不能把所有小同花牌一起推。',
    ],range:{label:'只看 Chip EV，19bb 小盲面對兩個大盲碼量',ids:['f8034-SB','f8055-SB'],labels:['BB 23bb','BB 16bb'],hand:'Q6s',after:0},
    chart:evidence('prize-comparisons-queen-six',1,'Chip EV 的小盲，直接推相對 limp 的 EV 差','單位是 bb。兩桌整體籌碼分布也不同，先把數字當成兩個實際桌況來比。',1)},
    {title:'到了 PKO，自己比較短的那一桌先發生什麼事？',explains:['prize-comparisons-queen-six'],paragraphs:[
      'BB 有 23bb。一般賽 SB 直接推約 34%，PKO 只推約 18%。可是 Q6s 從約 5% 推增加到 75%。97s 剛好相反，從約 96% 降到 46%。86s 在 PKO 則幾乎每次都留在 limp 和開到 3bb。',
      '原本最常推的 T3s 更值得注意。一般賽每次推，PKO 一次也不推，其中約三分之二 limp。這手在 PKO 直接推比 limp 低約 0.04 獎金 EV。Q6s 和 97s 的兩種做法卻都差不到 0.001。',
      '再看能淘汰 BB 的第二桌。PKO 的 Q6s、97s 和 86s 都幾乎每次推，連 T3s 也推約 99%。這兩張決賽桌除了誰能淘汰誰，其他六家的籌碼和可選的開池尺寸也不同。',
    ],range:{label:'固定小盲 19bb，按大盲碼量對照一般賽與 PKO',ids:blindSeats,labels:limits,hand:'Q6s',after:0},
    comparison:rates('SB 直接推到有效籌碼的頻率',blindSeats,limits,
      ['Q6s','97s','86s','T3s'].map(h=>[h,'jam',h]),'對 23bb 的大盲，Q6s 和 T3s 在 PKO 往相反方向調整。',1)},
    {title:'Q6s 擋到 QQ，真的能讓大盲多棄很多嗎？',explains:['prize-comparisons-queen-block'],paragraphs:[
      '第一桌 PKO，扣掉 Q6s，BB 願意跟注約 173.1 組。扣掉 97s，約 173.7 組。按兩家底牌估算，BB 的棄牌率分別約 85.87% 和 85.82%。少掉三組 QQ，對整段跟注範圍的影響卻很小。',
      '原因是 97s 也會擋到 99、77，兩手的阻擋效應要把所有願意跟的牌一起算。再比較被跟的結果，Q6s 遇到 66 只剩約 35% equity，97s 有約 49%。兩張都高於 6，跟只有一張 Q 能中更大的對子，差很多。',
      '按完整跟注範圍加權，Q6s 約 34.5%，97s 約 35.4%。光憑 QQ 被擋掉，解釋不了 Q6s 怎麼會推得更多。回到推和 limp 幾乎一樣好的事實，就不需要替兩手的混合頻率硬找一個原因。',
    ],chart:evidence('prize-comparisons-queen-block',0,'扣掉小盲手牌後，大盲跟注全下的組數','只算兩家相容的底牌。PKO 對 23bb 的大盲，兩手相差還不到一組。')},
    {title:'大盲拿 55，有 23bb 每次都跟，為什麼剩 16bb 只跟約 3%？',paragraphs:[
      '第一桌 BB 要補 18bb 爭 39bb，輸了還有 4bb，贏了能淘汰 SB。第二桌補 15bb 爭 33bb，輸了直接出局，贏了 SB 還有 3bb。單看底池，第二桌的跟注還稍微便宜一點。',
      '拿 55 對上這兩段推牌，估計 equity 分別約 56% 和 58%。第二桌勝率還高一點，跟注比棄牌卻低約 0.012 獎金 EV，只有約 3% 跟。第一桌跟注高約 0.32，每次都跟。換成 66，兩桌才都跟。',
      '再看 A6o 和 KJo。兩手在 23bb 都棄牌，16bb 卻都跟。原來第二桌 BB 整體跟得更寬。對手推到 16bb 的牌多了一大段，這次不能因為 55 少跟，就把整個大盲範圍都縮起來。',
    ],range:{label:'SB 推滿之後，大盲的跟注範圍',ids:replies,labels:limits,hand:'55',after:0},
    chart:evidence('prize-comparisons-cover-fives',4,'大盲拿 55、66，跟注全下相對棄牌的獎金 EV','先看 55 在兩張 PKO 桌的差別，再看相同位置換成 66。',1)},
    {title:'連有效籌碼都相同時，哪些頻率可以不背？',explains:['prize-comparisons-jack-six'],paragraphs:[
      '另外三桌，SB 都是 13bb，面對 18、21、30bb 的 BB。只算 Chip EV，J6s 直接推從約 90% 到 50% 再到 9%。推和 limp 的 EV 差卻都不到 0.003bb，J5s 和 J7s 三桌也都幾乎每次推。',
      '到了 PKO 決賽桌，J6s 在三桌都幾乎不推，改用 limp 或開到 2bb、2.5bb。與其花時間記住 Chip EV 那三個頻率，這裡更值得先把 PKO 的整段調整學起來。',
    ],chart:evidence('prize-comparisons-jack-six',4,'PKO 的 13bb 小盲，J6s 不推時改用哪些方式入池？','中間一桌使用 2bb，另外兩桌是 2.5bb。')},
  ],
  rule:'比較兩桌盲戰，先用 Chip EV 確認全下的價格改了多少，再看誰能淘汰誰。阻擋效應要算所有跟注組合。兩手推和 limp 都差不多好時，優先記清楚旁邊哪一手推了會明顯損失 EV。',
};

const first='ft-17134-SB-BB-';
const next='ft-17142-SB-BB-';
const sb=['f17134-SB','f17142-SB'];
const deep=first+'C',short=next+'C';
const opening=[first+'R2',next+'R2p5'];
const blinds=['SB 10 對 BB 45','SB 26 對 BB 17'];

export const blindPairs={
  nodeIds:['ft-17134-SB-BB-C'],focus:'55',holding:'5s5d',
  id:'covered-final-limp-pair',unit,
  sources:['covered-final-king-seven','covered-final-four-shove','covered-final-pair-return','covered-final-king-seven-caught'],
  title:'盲戰大盲拿中小對子，要看對手 limp 的牌，還是最後會跟的牌？',
  intro:'第一桌 SB 只有 10bb，BB 有 45bb。第二桌 SB 有 26bb，BB 只有 17bb。兩張決賽桌都棄牌到小盲，他補到 1bb。你在大盲拿 55，哪一次會比較常推？有機會拿賞金的第一桌，原解只推約 25%，第二桌卻推了約 47%。',
  sections:[
    {title:'小盲先補半個盲，哪些對子跟著進來？',paragraphs:[
      '先看小盲第一次行動，暫時不扣掉大盲的兩張牌。第一桌 SB 約 9% limp、7% 開到 2bb、39% 直接推。第二桌 SB 約 12% limp、37% 開到 2.5bb、29% 推。拿 55，兩桌都只有約一組留在 limp。其他的 55，第一桌都先推，第二桌主要開到 2.5bb。',
      '往上看 88。第一桌約 2.84 組補盲，第二桌只剩約 0.74 組。QQ 也從約 2.18 組降到 1.42 組。你在 BB 拿 55，若兩家直接把公共牌發完，對第一桌的 limp 範圍估計有約 51% equity，第二桌約 59%。',
      '這兩個數字適合用來判斷目前的牌力。但 BB 選擇過牌，後面還有三街。若現在全下，也不會是整段 limp 的牌都跟。',
    ],range:{label:'先看小盲第一次入池，用 88 和 55 比較',ids:sb,labels:blinds,hand:'88',after:0},
    chart:evidence('covered-final-pair-return',0,'假設不再下注，BB 的三手對子面對整段 limp 的估計 equity','第一桌 BB 45bb，第二桌 BB 17bb。兩桌都還沒有篩掉小盲會棄的牌。',1)},
    {title:'推完被跟，55 的五成勝率還剩多少？',explains:['covered-final-pair-return'],paragraphs:[
      'BB 推到有效籌碼，第一桌 SB 原本 limp 的牌約 69% 會棄，第二桌約 86% 會棄。扣掉 BB 手上的兩張 5，兩桌 SB 留下來跟注的牌分別只有約 37 組和 21 組。',
      '現在只看真的會跟的牌。55 的勝率從 51% 降到約 36%，另一次從 59% 降到約 42%。兩次都是強牌更常留下來。第一桌就算 BB 能淘汰 SB，也得先等 SB 跟注，再贏過這段更強的牌才有賞金。',
      '再看原本能打掉的那批牌，55 的勝率分別約 58% 和 62%。自己原本就領先，但對方還有接近四成能追過。要衡量全下的好處，先想清楚你讓對方放棄多少勝率，也想想過牌能不能讓這些比較弱的牌在翻後繼續投入。',
    ],range:{label:'小盲已經 limp，碰到大盲直接推',ids:['return-17134-SB-C-R10','return-17142-SB-C-R17'],labels:['SB 對 10bb','SB 對 17bb'],hand:'88',after:0},
    chart:evidence('covered-final-pair-return',3,'只剩會跟注全下的牌，BB 的估計 equity','第一桌能拿賞金，卻更常被跟，而且被跟之後的勝率較低。',1)},
    {title:'44、55 和 66 的全下率差很多，值得背嗎？',paragraphs:[
      '第一桌 BB 拿 44 推約 87%，55 約 25%，66 幾乎不推。過牌能免費看到翻牌，66 比 44 更容易保住領先。舉例來說，對手拿 85s，翻牌中一對 5 能超過 44，卻還落後 66。',
      '不過看獎金 EV，第一桌 44 和 55 推或過牌都差不到 0.001，第二桌這三手也都差不到 0.005。邊緣的混合有時會受收斂程度影響。不能因為 55 在第二桌推得較多，就說拿不到賞金反而比較想推。',
      '改看小盲直接推 17bb。BB 的 44 面對整段推牌估計有 55% equity，跟注卻比棄牌低約 0.10 獎金 EV。55 有約 58%，跟注多約 0.15。這一次才有一條更值得分清楚的跟注界線。',
    ],range:{label:'同一位大盲，遇到 limp 或小盲直接推',ids:[deep,short,next+'R17'],labels:['45bb 對 limp','17bb 對 limp','17bb 對全下'],hand:'55',after:0},
    chart:evidence('covered-final-four-shove',4,'大盲只有 17bb，SB 主動推，跟注相對棄牌的獎金 EV','BB 輸了出局，贏了 SB 還有 9bb。PKO 的 55 願意跟，44 還是棄。',1)},
    {title:'換成小盲先開池，為什麼大盲有時候推 K7o，卻只跟 55？',paragraphs:[
      '回到第一桌，SB 開到 2bb。BB 拿 K7o 幾乎每次推，55 每次只跟，A9s 則幾乎每次加到 4.5bb。拿 K7o 推，被跟時估計只剩約 30% equity。55 呢？也只有約 29%。',
      '再把會棄牌的算回來。扣掉 K7o，估計 SB 棄約 58%，扣掉 55 則約 54%。K 可以減少 KK 等跟注牌，5 能擋到的 55 卻早就走了 limp 或直接推。拿 55 平跟又只要補 1bb，翻牌還有位置。',
      'A9s 推比平跟多約 0.010 獎金 EV，但加到 4.5bb 又比推多約 0.009。要是只比較推或平跟，反而會漏掉這手最想選的尺寸。',
    ],range:{label:'SB 改成開池，BB 拿 K7o、55 和 A9s 的不同選擇',ids:opening,labels:['對 2bb','對 2.5bb'],hand:'K7o',after:0},
    chart:evidence('covered-final-king-seven-caught',3,'BB 反推被跟之後，按小盲跟注範圍估計的 equity','第一桌 K7o 和 55 被跟之後都不到三成。第二桌 55 的勝率提高到約 41%。',1)},
    {title:'主動推和跟注全下，要分開記',explains:['covered-final-four-shove'],paragraphs:[
      '第二桌 SB 先開到 2.5bb，BB 的 44 每次推，55 約一半推，88 每次推。回頭看小盲，44 都已經先推了，看到 2.5bb 就不用把這六組對子算進去。',
      'BB 拿 44 主動推，能打掉小盲用來開到 2.5bb 的 K7o，QJo 也幾乎每次都棄。這兩手原本各有兩張高牌可以反超。若對手自己先推 17bb，BB 既打不掉任何牌，還要面對另一段全下範圍。這才會出現 44 能反推，卻不能跟注全下的情況。',
    ],range:{label:'第二桌小盲開到 2.5bb，面對大盲推回 17bb',ids:['return-17142-SB-R2p5-R17'],labels:['SB 回應'],hand:'K7o',after:0}},
  ],
  rule:'大盲遇到 limp，先用整段範圍看自己現在多強，再把對手會棄和會跟的牌分開算。被跟的勝率決定攤牌時的處境，能打掉哪些高牌、過牌原本有多少價值，才告訴你這手牌值不值得主動推。',
};
