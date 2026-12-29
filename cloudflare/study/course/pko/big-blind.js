import {evidence,rates} from './figures.js';

const unit='core-pko-open';
const opener=['UTG','UTG+1','LJ'];
const seats=['LJ','HJ','CO'];
const late=seats.map(p=>'p25-BB-'+p);
const ccall=['fu-9765-CO-BB-R24','after25-PKO-CO-BB-R24'];

export const defendBig={
  nodeIds:['p25-BB-LJ'],focus:'99',holding:'9s9d',
  id:'bounty-co-pairs',unit,sources:['bounty-lj-ten','bounty-hj-ace','bounty-co-call','early-prize-king-ten','early-prize-queen-suit'],
  title:'大盲 34bb，開池位置越後面，就越適合拿中小對子推嗎？',
  intro:'千人 PKO 剩 250 人，BB 有 34bb。依序看三個開池位置，LJ 有 28bb，HJ 有 38bb，CO 只有 24bb。遇到他們開到 2bb，BB 拿 99 分別是每次跟、約九成推、幾乎每次推。這個順序很容易記，換成 22、55 或 66，還能照著做嗎？',
  sections:[
    {title:'先確認你要冒多少風險，才拿得到一樣的底池',explains:['early-prize-queen-suit'],paragraphs:[
      '先把時間往前推到剩 750 人。UTG、UTG+1、LJ 分別有 22、26、28bb，開到 2bb 的頻率從 15% 增到 22%。三個人都比 BB 短，賞金相同。BB 拿 KTs 直接推的頻率，卻依序是約 100%、28%、2%。',
      '這三次只要對手棄牌，BB 都拿走 4.5bb。可是一旦被跟，三次需要再投入 21、25、27bb。對 UTG 推就算輸了還有 12bb，對 LJ 推輸只剩 6bb。開池範圍變寬的同時，打光的價格也變高。',
      '再看同一桌的 CO 24bb。KQo 有八成推，推和平跟的獎金 EV 卻只差約 0.0005。KQs 直接推比平跟少約 0.025。這兩手都能擋掉三組 KK、四組 AK，差在只補 1bb 看翻牌時，KQs 能更常做出強聽牌。',
    ],range:{label:'剩 750 人，BB 面對三個前位開到 2bb',ids:opener.map(p=>'k9361-BB-'+p),labels:['UTG 22bb','UTG+1 26bb','LJ 28bb'],hand:'KTs',after:0},
    chart:evidence('early-prize-king-ten',1,'BB 拿 KTs，剩 750 人和 500 人各有多常直接推？','同一組位置和籌碼，兩個階段都是面對 UTG 最常推。不過剩 500 人時，推或平跟的 EV 已相當接近。',1)},
    {title:'剩 250 人，面對 LJ，TT 和 99 分別想打多大的底池？',paragraphs:[
      'LJ 開到 2bb，BB 平跟後底池 5.5bb，有效後手 26bb，SPR 約 4.7。改成加到 7.5bb，LJ 跟注後底池 16.5bb，後手 20.5bb，SPR 降到 1.24。翻牌拿到超對，從這裡打光容易很多。',
      '一般賽 BB 的 TT 面對 LJ 約 97% 平跟，PKO 幾乎每次加到 7.5bb。99 兩邊都跟。在 8、5、2 上兩手都是超對，換成 T、5、2，TT 中 set，99 卻要擔心對手手上的 Tx。拿 TT 還能向 99 拿價值，主動加注的理由更充分。',
      '直接比較加到 7.5bb 和平跟，99 加注少約 0.04 獎金 EV，TT 已經多約 0.09，JJ 多約 0.19。這裡最值得記的是 TT 開始願意用這個尺寸拿價值。',
    ],range:{label:'剩 250 人，同一位 28bb 的 LJ 開池，BB 怎麼防守？',ids:['i25a-BB-LJ',late[0]],labels:['一般賽','PKO'],hand:'TT',after:0},
    chart:evidence('bounty-lj-ten',2,'PKO 的 BB 加到 7.5bb，相對於平跟的獎金 EV','先找加注從不利轉成有利的位置，再看差距是否夠大。AQs 兩個做法很接近。',1)},
    {title:'BB 拿 TT 加注，LJ 的六組 99 會怎麼回應？',paragraphs:[
      'LJ 拿 99 每次開到 2bb。遇到 7.5bb，有 74.34% 平跟，乘上六組就是 4.46 組。剩下的全部再加到 27.9bb 或直接推 28bb。這六組比 TT 弱的牌，沒有一組會棄牌。',
      '拿 TT 還能向哪些高張拿價值？看 LJ 的 ATs 和 ATo。兩手都會開池，遇到 7.5bb，ATo 每次棄牌，ATs 每次跟。BB 手上的兩張 T 會擋掉一半 ATs，原本的四組還剩兩組。只看開池表就把所有 AT 都當成會跟注的牌，會高估 TT 能拿到的價值。',
    ],range:{label:'LJ 開到 2bb，再面對 BB 加到 7.5bb',ids:['p25-LJ','course-p25-BB-LJ-R7p5'],labels:['LJ 開池','LJ 面對 3bet'],hand:'99',after:0}},
    {title:'HJ 比你多 4bb，99 和 AQo 為什麼還想推？',explains:['bounty-hj-ace'],paragraphs:[
      'HJ 38bb，BB 打光贏了拿不到賞金，輸掉卻會出局。這個時候 BB 拿 99 約 87% 推，AQo 也約 80% 推。對照剛才更短的 LJ，沒有賞金可拿也可能更常加注。',
      '把 HJ 遇到 8bb 和 34bb 的回應放在一起看。BB 加到 8bb，HJ 的 KQo 約 93% 平跟，KJo 也有約 44% 平跟。BB 推到 34bb，兩手每次都棄，但 77 還有約 87% 跟，88 一次也不棄。拿 99 推，可以向更小的對子拿價值，還能打掉 KQo，讓對手失去靠三張 K 和三張 Q 反超的機會。',
      '換成 AQo，擋住部分 AA、QQ 和 AK，卻也會讓原本能壓制的 KQo 棄牌。推和加到 8bb 的獎金 EV 只差約 0.0002，兩者都比跟注高約 0.05。換成 AQs，推比加到 8bb 低約 0.09。實戰可以先養成 AQ 這一段主動加注的習慣，同花更願意保留翻後空間。',
    ],range:{label:'HJ 開到 2bb，面對 BB 的兩個 3bet 尺寸',ids:['course-p25-BB-HJ-R8','course-p25-BB-HJ-R34'],labels:['加到 8bb','推 34bb'],hand:'KQo',after:1},
    comparison:rates('剩 250 人，BB 面對三家開到 2bb，直接推的頻率',late,['LJ 28bb','HJ 38bb','CO 24bb'],
      ['22','55','66','77','99','AQo'].map(h=>[h,'jam',h]),'對 LJ 和 CO 只推到對手的有效籌碼，對 HJ 才是把自己的 34bb 全部投入。')},
    {title:'到了 CO，55 能推的理由有沒有包括對方會跟 44？',paragraphs:[
      'CO 24bb。BB 拿 22 在一般賽約 75% 推，PKO 幾乎都跟。拿 55 卻從約 19% 推增加到約 45%。一個很合理的猜測是，CO 願意拿更小的對子跟注。直接把 CO 的回應攤開來檢查。',
      'CO 開池的 44 平均有約 4.2 組，55 有六組，兩手遇到全下卻都棄牌。多出來的跟注主要在 66，一般賽約 15% 跟，PKO 約 74% 跟，相差約三組半。55 真正想打掉的，反而是 CO 每次都會棄的 KQo、QJo 和 JTs。單看兩手牌發到河牌，它們對 55 各有約 47%、49% 和 52% 的 equity。',
      '對 BB 的 77 來說，CO 願意拿 66 跟注很有價值。估計 77 被跟時有約 41.6% equity，55 約 37.7%。77 推比平跟多約 0.14 獎金 EV。66 推和加到 7bb 卻只差約 0.0002。改用 7bb，原本遇到全下會棄的 55，約 34% 平跟，約 57% 反加到 23.9bb 或 24bb。留住這些更小的對子，是拿 66 不直接推的好處。',
    ],range:{label:'CO 開到 2bb，面對 BB 反推或加到 7bb',ids:[...ccall,'course-p25-BB-CO-R7'],labels:['一般賽 24bb','PKO 24bb','PKO 7bb'],hand:'66',after:0},
    chart:evidence('bounty-co-call',0,'CO 開池之後，各個口袋對遇到 24bb 全下的跟注頻率','兩桌的 44、55 都棄牌。66 的頻率變化大，跟棄之間的 EV 卻都很接近。',1)},
    {title:'同一桌進入泡沫期，哪些結論要重新檢查？',paragraphs:[
      '固定 CO 和 BB 的碼量，剩 160 人時，BB 拿 55 幾乎每次推，66 只推約 2%，77 已經不推。再看 LJ 開池，BB 的 TT 加注從剩 250 人時幾乎每次，到 160 人只剩約 7%。',
      '所以剛才的 77 和 TT 都要連著階段一起記。越靠近泡沫，先更新對手開池後能跟注的下限，再比較自己願意花多少籌碼，讓對手放棄看翻牌。',
    ],range:{label:'剩 250 人與 160 人，BB 面對 CO 開到 2bb',ids:['p25-BB-CO','k11964-BB-CO'],labels:['剩 250 人','剩 160 人'],hand:'66',after:0},
    chart:evidence('bounty-lj-ten',3,'BB 拿 TT 面對 28bb 的 LJ 開池，非全下 3bet 的頻率','只看 PKO，同一桌籌碼。剩 152 人又比 160 人高，調整不一定每一階段都朝同個方向。')},
  ],
  rule:'位置往後移，先確認有效籌碼有沒有跟著改。拿中小對子，從對手願意跟注全下的最小對子開始看。77 對會跟 66 的 CO 有價值，55 卻很難等到 44 跟注，推的好處更多在讓 KQ、QJ 和 JTs 棄牌。',
};

const jam='sqp25-BTN-SB-BB-jam';
const raised='sqp25-BTN-SB-BB-raise';
export const squeeze={
  nodeIds:['sqp25-BTN-SB-BB'],focus:'66',holding:'6s6d',
  id:'core-pko-squeeze',unit,sources:['core-coverage-squeeze','bounty-sb-jack','bounty-squeeze-ace'],
  title:'BTN 開池、SB 平跟，大盲 squeeze 以後，誰能跟注到最後？',
  intro:'千人 PKO 剩 250 人。BTN 32bb 開到 2bb，SB 36bb 平跟，BB 34bb。BB 拿 66 幾乎每次推。把同一手 66 換到 BTN，遇到全下卻要棄牌。等 BTN 棄牌，這次輪到 SB 拿 66，反而每次都跟。沿著這三個決定看，可以找到多一個人入池後，真正改變策略的地方。',
  sections:[
    {title:'多一個人跟注，先看 SB 留了哪些牌',paragraphs:[
      '面對 BTN 開到 2bb，SB 可以跟、加到 6.5bb，或直接推到身後 BB 的 34bb。直接推的範圍只有約 1.4%，裡面卻有幾乎全部的 JTs。再往下一手 T9s，每次平跟。98s 和 87s 則有一部分先加到 6.5bb。',
      '這幾手牌都能做成順子或同花。JTs 還能擋掉 JJ、TT，對手拿 AK 或 AQ 跟注時，自己也有機會中 J 或 T 反超。即便如此，JTs 推只比跟多約 0.014 獎金 EV，換成 T9s 就已經低了約 0.044。不能把這個做法一路套到 98s。',
      '回到 SB 已平跟的那一手。A9s 四組都還在，ATs 約剩 1.07 組，66 約 4.94 組，77 卻只剩約 0.60 組。看到 SB 跟，先把那些已經加注的牌扣掉，才知道 BB 要面對什麼樣的範圍。',
    ],range:{label:'BTN 開到 2bb，SB 36bb 的第一次決定',ids:['sqp25-BTN-SB'],labels:['SB 入池'],hand:'JTs',after:0}},
    {title:'BB 拿 66，原本加到 8bb，現在直接推 34bb',paragraphs:[
      'SB 棄牌，BB 面對 BTN 時，66 約 68% 加到 8bb，其餘平跟。SB 改平跟，桌上從 4.5bb 變成 6bb。BB 整體直接推的頻率從 2.3% 增到 10.2%，66 從不推變成約 98% 推。',
      'BB 推 34bb 想直接拿下底池，得先等 BTN 棄牌，還要 SB 也棄牌。扣掉三家底牌彼此衝突的組合，BB 拿 66 約有 69.8% 能讓兩家都棄牌，直接拿走 6bb。拿 55 是 67.7%，拿 77 是 68.3%。即使只打掉一家也有幫助。假如對手分別拿 KQ 和 AJ，一共有十二張高牌可能讓對手中更大的對子。打掉 KQ，這十二張就少了六張。',
      '不過 BB 能淘汰的只有 BTN。如果 SB 跟注，BB 仍有出局風險。再往下的 55 只約一成推，77 卻全部推。要解釋這個差距，得看前面兩家分別願意拿哪些對子跟注全下。',
    ],range:{label:'BTN 最小加注，SB 棄牌或平跟，BB 的 3bet',ids:['p25-BB-BTN','sqp25-BTN-SB-BB'],labels:['SB 棄牌','SB 平跟'],hand:'66',after:0},
    chart:evidence('core-pko-squeeze',1,'SB 已平跟，BB 三手口袋對推 34bb 的頻率','55 留了不少平跟和加到 8.5bb。66 和 77 直接推的比例都很高。',1)},
    {title:'先輪到 BTN，再回到 SB，66 的價格差在哪裡？',explains:['core-pko-squeeze'],paragraphs:[
      'BB 推到 34bb。BTN 還有 30bb，跟注只能打到 32bb，贏了也淘汰不了任何人。更麻煩的是 SB 還沒決定，原本只要贏過 BB 的牌，可能還得再贏一家。',
      'BTN 棄牌後，SB 已經投了 2bb，再補 32bb，能爭 71bb。跟輸還有 2bb，跟贏卻能淘汰 BB。拿 66，BTN 跟注比棄牌少約 0.72 獎金 EV，輪到 SB 卻多約 0.38。換成 A9s 也一樣，BTN 全棄，SB 每次都跟。',
      'SB 拿來平跟的 55 遇到全下幾乎都棄，66 和 77 都跟。這樣 BB 推 77 有機會被 66 跟，推 55 卻可能剛好撞上這段對子。這是 BB 的 55 和 77 會採取不同打法的一個線索。',
    ],range:{label:'BB 推 34bb，BTN 先決定，BTN 棄牌才輪到圖中的 SB',ids:[jam,jam+'-F'],labels:['BTN 對全下','BTN 棄後的 SB'],hand:'66',after:0},
    comparison:rates('拿到這手牌，輪到自己時有多常跟注全下？',[jam,jam+'-F'],['BTN','SB'],
      ['55','66','77','A9s','ATs'].map(h=>[h,'C',h]),'SB 只計入原本平跟 2bb 的手牌。77 只有約 0.60 組會走到這裡。',1)},
    {title:'BB 只加到 8.5bb，BTN 跟了，SB 反而更難跟',paragraphs:[
      'BB 換成 squeeze 到 8.5bb。BTN 棄牌後，SB 拿 QTs 補 6.5bb，最後底池 20bb。BTN 跟注後，SB 同樣補 6.5bb，最後底池變成 26.5bb。單看底池，門檻從 32.5% 降到約 24.5%。',
      '但是 BTN 跟注到 8.5bb 的牌，已經比原先開池的範圍強很多。SB 拿 Q❤️T❤️，BTN 平跟範圍還有六組 AA、三組 QJs、接近三組 ATs 和 KTs。SB 翻牌中 Q，可能輸給 QJ，中 T 也可能輸給 AT 或 KT，翻後還要第一個行動。',
      '結果 BTN 棄牌，SB 的 QTs 每次跟。BTN 跟注，SB 的 QTs 每次棄，QJs 也只約 5% 跟。ATs 有最大同花潛力，踢腳也比較好，這時還有約 84% 跟注。便宜的價格能不能用得上，要看自己翻牌中對時還有多少機會領先。',
    ],range:{label:'BB 加到 8.5bb，先看 BTN，再看兩種情況下的 SB',ids:[raised,raised+'-F','after25-PKO-BTN-SB-BB-raise-C-SB'],labels:['BTN 回應','BTN 棄後 SB','BTN 跟後 SB'],hand:'QTs',after:0},
    chart:evidence('core-coverage-squeeze',5,'BTN 已跟到 8.5bb，SB 平跟進三人底池的比例','各手牌都已經平跟過 BTN 的 2bb。圖中只計這次再補 6.5bb 平跟的頻率。',1)},
    {title:'BTN 棄牌，SB 再推，最後輪到 BB',paragraphs:[
      'SB 平跟後面對 8.5bb，並非只能跟或棄牌。等 BTN 棄牌，SB 也會推到 34bb。這次輪到 BB 拿 A8o、A9o，兩手都曾經用來 squeeze 到 8.5bb，面對全下的跟注率卻從約 11% 跳到 99%。',
      '對上 SB 這次反推的範圍，估計 A8o 約有 39.8% equity，A9o 約 41.3%。這次 BB 還要補 25.5bb，輸掉會出局，贏了拿不到 SB 的賞金。前一個決定已經投入 8.5bb，不代表兩手都適合繼續打光。',
    ],chart:evidence('core-pko-squeeze',6,'BB 加到 8.5bb，BTN 棄牌，SB 推滿，BB 的跟注頻率','拿 A9o 和 A8o 比較，只看真的面對 SB 推 34bb 的組合。')},
  ],
  rule:'Squeeze 前，把直接拿下的底池和被跟注的風險分開看。面對 squeeze，再確認還有誰能加注、自己能淘汰誰。BTN 跟進來讓價格變好，也會把更多壓制你的牌帶進底池。',
};
