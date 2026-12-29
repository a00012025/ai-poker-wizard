import {evidence,rates} from './figures.js';

const unit='core-pko-open';
const events=['一般賽','PKO'];
const seats=['UTG','CO'];
const pairs=(id,point)=>seats.map(p=>'cold-'+id+'-'+p+'-'+point);
const mids=pairs(9370,'SB'),catches=pairs(9370,'catch');
const before=pairs(11964,'SB'),price=pairs(11964,'catch');

export const reraise={
  nodeIds:['cold-9370-UTG-catch'],focus:'ATo',holding:'AsTd',
  id:'core-pko-reraise',unit,sources:['core-coverage-wheel','return-bounty-connectors'],
  title:'小盲有 36bb，先決定哪些牌能 3bet，再看能不能跟注全下',
  intro:'千人 PKO 剩 250 人。SB 有 36bb，BB 有 34bb。比較兩手牌，一次是 22bb 的 UTG 開到 2bb，另一次是 24bb 的 CO 開到 2bb。兩次淘汰對手都能立即拿到折合 3.67bb 的賞金。拿 ATo，SB 面對兩家都會 3bet。如果對方直接推回來，為什麼面對 22bb 會棄牌，面對 24bb 卻能跟？',
  sections:[
    {title:'開池的人一換，小盲多加注的是哪段牌？',paragraphs:[
      '先看輪到 SB 時，BB 還沒行動的情況。面對 UTG，SB 平跟 12%，加到 7bb 約 8%。換成 CO 開池，SB 平跟仍約 11%，加到 6.5bb 卻接近 15%。多防守的牌，大部分進了 3bet。',
      '對 UTG，KQs 約 86% 平跟，AJo 全部平跟。對 CO，KQs 約 96% 加注，AJo 也幾乎每次加。這兩手跟較弱的大牌打翻後有踢腳優勢，對手開得更寬，主動把底池打大的理由也更多。',
      '但往下一格，面對 UTG 的 ATo 反而有一半加到 7bb，A9o 甚至約七成加注。它們能擋住一部分 AA 和 AK，平跟碰上較大踢腳又難打。AJo 願意保留平跟，不代表再弱一點的 ATo 就一定棄牌。',
    ],range:{label:'剩 250 人，SB 面對 UTG 或 CO 的最小加注，BB 還沒行動',ids:mids,labels:['UTG 22bb','CO 24bb'],hand:'AJo',after:0}},
    {title:'換到開池者的位置，哪些牌會 4bet jam？',paragraphs:[
      'BB 棄牌。UTG 面對 7bb，約 24% 推滿 22bb。CO 面對 6.5bb，約 26% 推滿 24bb。這兩家也都會加到只留 0.1bb。這裡先只看真的全下，因為那才是接下來 SB 能直接跟注到攤牌的範圍。',
      'UTG 拿 77 幾乎不推，AJo 每次棄牌。CO 的 77 約有 5.9 組推滿，AJo 約 10.7 組，KQo 也有約 7.1 組。這些組數還沒扣掉 SB 的底牌。兩邊推的百分比很接近，但 CO 從比較寬的開池範圍開始選，最後帶來更多 offsuit broadway。',
      '對上 AJo，ATo 中 A 仍輸。對上 KQo，ATo 即使兩邊都沒中，也可能靠 A high 贏。對上 77，A 和 T 都有機會反超。先分清楚新增的牌裡哪些還壓制 ATo，哪些讓 ATo 領先，才能判斷這多出的 2.5bb 值不值得跟。',
    ],range:{label:'SB 已 3bet，BB 棄牌，輪到開池者決定',ids:pairs(9370,'back'),labels:['UTG 遇到 7bb','CO 遇到 6.5bb'],hand:'AJo',after:0}},
    {title:'為什麼多補 2.5bb，反而比較值得跟？',explains:['core-pko-reraise'],paragraphs:[
      'UTG 推滿，SB 從 7bb 補到 22bb，花 15bb 爭 46bb。CO 推滿，SB 要從 6.5bb 補到 24bb，花 17.5bb 爭 50bb。先把兩份相同的賞金各自加到分母、暫時忽略平分，兩次門檻約為 30.2% 和 32.6%。',
      '拿 ATo 對真正全下的範圍，估計 equity 從約 29.9% 增到 35.9%。兩桌的打平門檻只差約 2%，實際勝率卻差了 6%。再回到原解，跟 UTG 比棄牌少約 0.46 獎金 EV，跟 CO 多約 0.19。',
      'A9o 對 CO 估計有 33.4%，看似也夠了，完整獎金 EV 卻低約 0.35。剛才加上賞金的算法沒有計入輸掉後籌碼價值的改變。即使自己還剩 12bb，也不能只用這個門檻判斷邊緣牌。回到 UTG 開池。SB 拿 55 約 37% 加到 7bb，六組裡平均有 2.23 組走到這裡。這些 55 遇到 22bb 全下都會跟。UTG 推的 AQo、AKo 合計接近十八組，55 一組都沒擋到，還有一對領先。ATo 碰上這兩手，卻都被壓制。',
    ],range:{label:'SB 已經 3bet，BB 棄牌，現在面對 4bet jam',ids:catches,labels:['UTG 推 22bb','CO 推 24bb'],hand:'ATo',after:0},
    chart:evidence('core-pko-reraise',4,'SB 拿兩手相鄰的不同花 A，跟注全下相對棄牌的獎金 EV','ATo 和 A9o 都常先 3bet，只有 ATo 面對 CO 全下能繼續跟。',1)},
    {title:'同樣要補 17.5bb，為什麼 A5s 勝率降低，跟注反而更有利？',paragraphs:[
      '固定 CO 的 24bb 和 SB 的 6.5bb，換到同一桌籌碼的一般賽。面對 CO 推滿，A5s 估計有 38.8% equity，比 PKO 的 36.5% 還高。一般賽跟注卻比棄牌少約 0.27，PKO 反而多約 0.17。',
      '這時兩桌都要補 17.5bb，但 PKO 贏下底池還能淘汰 CO，立即拿到賞金。輸給 CO 雖然都還有 12bb，兩種賽制剩餘獎金的價值也不同。拿同一手牌比較時，還要看對手被淘汰時能拿多少賞金，以及自己輸掉後還能用多少籌碼繼續比賽。',
      '再往前追一步。PKO 的 SB 拿 A5s 大約七成平跟，只約三成加到 6.5bb。這裡說的每次跟注全下，是那三成先加注的 A5s，平均只有 1.15 組。',
    ],range:{label:'SB 先加到 6.5bb，面對 CO 全下',ids:['cold-9765-CO-catch',catches[1]],labels:events,hand:'A5s',after:0}},
    {title:'到了泡沫期，A 的阻擋效應還夠不夠？',paragraphs:[
      '剩 152 人，籌碼一樣，SB 這次加到 5bb。CO 的 AA、KK 都沒有直接推到 24bb，QQ、AKo、AQo 卻每次都推。手上的 A 讓 AKo、AQo 各從十二組變成九組。連同花一起算，AK、AQ 各少四組。留下來的組合依然壓制 AJo。',
      '只看對上 AK、AQ 的情況，AJo 估計約 26% equity，JTs 約 40%。JTs 兩張底牌都可能中對反超，還能做成順子或同花。對整段全下範圍，AJo 約 36%，JTs 約 38%。結果 JTs 補 19bb 跟注有利，AJo 卻要棄牌。',
    ],range:{label:'剩 152 人，CO 24bb 遇到 5bb，哪些牌會推？',ids:['cold-11943-CO-back'],labels:['CO 回應'],hand:'AQo',after:0},
    chart:evidence('return-bounty-connectors',2,'剩 152 人，SB 面對 CO 推 24bb，跟注相對棄牌的獎金 EV','AJo 和 AJs 分開看。這次 SB 先加到 5bb，尚需補 19bb，跟剩 250 人時的價格不同。',1)},
  ],
  rule:'準備 3bet 前先想好對方全下時怎麼打。A 能擋掉哪些牌，取決於那幾手會不會用這個尺寸。真正遇到全下，再看留下來的 Ax 有沒有壓制你、你要補多少，以及贏了能不能淘汰對手。',
};

export const bubbleSmall={
  nodeIds:['cold-11964-UTG-catch'],focus:'AQo',holding:'AsQd',
  id:'pko-field-queen-five',unit,sources:['pko-field-ace-call','prize-comparisons-jacks','return-bounty-ace'],
  title:'接近泡沫，小盲面對前位和後位，價值 3bet 從哪裡開始？',
  intro:'千人 PKO 剩 160 人，SB 有 36bb，身後 BB 34bb。22bb 的 UTG 和 24bb 的 CO 都開到 2bb，小盲都能加到 5bb。等 BB 棄牌，兩家分別推回來，SB 的跟注率都是 42% 多一點。看起來差不多，拿 AQo 卻一邊全部棄牌，另一邊每次都跟。',
  sections:[
    {title:'先在 3bet 範圍裡找出真正想跟注全下的牌',paragraphs:[
      'UTG 開池約 11%，CO 約 22%。SB 面對 UTG 加到 5bb 約 7.5%，面對 CO 約 14.8%。把兩段範圍從大對子往下看，JJ 兩邊都幾乎每次加注，TT 卻從只加三成半變成每次加。',
      '同樣的變化也出現在 KQs 和 AQo。面對 UTG，KQs 幾乎都跟，AQo 約四分之三平跟。面對 CO，兩手都幾乎每次加到 5bb。AQo、TT 加注比平跟分別多約 0.18、0.22 獎金 EV，KQs 卻只多約 0.003。',
      '這三手都頻繁加注，應用時先抓 AQo、TT。對手開的弱 Ax、較小的口袋對變多，兩手比較能把底池打大拿價值。KQs 這一格還有同花的可玩性，平跟和加注差距小很多。',
    ],range:{label:'剩 160 人，SB 面對 2bb 的平跟和加到 5bb',ids:before,labels:seats,hand:'AQo',after:0},
    chart:evidence('pko-field-queen-five',2,'SB 加到 5bb，相對於平跟的獎金 EV','每次只在同一個位置、同一手牌裡比較兩種行動。KQs 遇到 UTG 和 CO 有不同的平跟價值。',1)},
    {title:'換到 BB，為什麼還要理會開池者的位置？',paragraphs:[
      'UTG 開池、SB 加到 5bb。這組解沒有讓 BB 平跟的選項，BB 拿 JJ 幾乎每次都棄牌。換 CO 開池，同樣是 SB 加到 5bb，BB 的 JJ 卻有超過 99% 直接推。KQs 也從大多加到 10bb，變成幾乎每次推。',
      'BB 能淘汰 UTG 或 CO，卻不能淘汰 SB。最難處理的是，開池者還沒回應，SB 又比自己深。對 UTG，兩家能接受打光的範圍都得考慮。對 CO，SB 加注的牌多了一倍，BB 的 JJ 更有機會領先對方的 3bet 範圍。',
      '所以 SB 決定要不要先加注，還得看 BB 會不會再加回來。只把 SB 和 CO 當作已經單挑，會高估一些想靠 5bb 就讓對手棄牌的手牌。',
    ],range:{label:'SB 加到 5bb，原開池者還在，輪到 BB',ids:pairs(11964,'BB'),labels:['UTG 開池','CO 開池'],hand:'JJ',after:0}},
    {title:'BB 棄牌了，兩個 42% 裡的 AQo 差在哪裡？',paragraphs:[
      'UTG 推 22bb，SB 要補 17bb。CO 推 24bb，要補 19bb。SB 拿 AQo，扣掉底牌後，兩家都還有約九組 AKo 全下。真正變化大的是 KK、99 和 AJo。',
      'UTG 的 KK 約有 5.5 組，AJo 沒有，99 只有約 0.6 組。CO 的 KK 只剩約 1.7 組，AJo 卻有約 4.6 組，99 有六組。AQo 對 KK 只有一張高牌，對 99 有兩張，對 AJo 還能靠踢腳贏。',
      'AQo 對這兩段全下範圍的 equity 從約 35% 變成 45%，跟注相對棄牌的獎金 EV 從低約 0.26 變成高約 1.35。還要記得，SB 最早只拿約三組 AQo 對 UTG 加到 5bb，對 CO 卻拿了接近十二組。兩個 42% 的分母本來就不同。',
    ],range:{label:'SB 已經加到 5bb，BB 棄牌，面對開池者反推',ids:price,labels:['UTG 22bb','CO 24bb'],hand:'AQo',after:0},
    chart:evidence('pko-field-ace-call',5,'SB 面對 4bet jam，三手牌跟注相對棄牌的獎金 EV','TT 對兩家跟注都有利，AQo 只對 CO 跟。AJo 對 CO 已經接近打平。',1)},
    {title:'開池者換到 BTN，ATo 的加注率怎麼比 AJo 更高？',paragraphs:[
      'BTN 有 32bb，SB 這次加到 6bb。拿 ATo 約 84% 加注，AJo 約 66%。等 BB 棄牌，BTN 的 KTo 幾乎都棄，KJo 約九成平跟，ATo 每次跟，AJo 卻有七成直接推。',
      '回到 SB 面對 BTN 開池的決定。拿 AJo，平跟 2bb 也很有價值。ATo 主動加注，可以讓對手的 KTo 放棄中 K 反超的機會。等 BTN 把 32bb 全部推進來，情況就變了。SB 要再補 26bb，拿 ATo 跟注少約 0.25 獎金 EV，AJo 卻多約 0.37。',
      '這就是為什麼不能按 3bet 頻率來背跟注順序。ATo 在第一次決定時經常加注，最後面對全下卻每次棄牌。AJo 雖然留了一部分平跟，用來加注的那些組合卻都願意打光。',
    ],range:{label:'BTN 32bb 開池，SB 先加到 6bb，BB 棄牌後再看 BTN 的動作',ids:['cold-11964-BTN-SB','cold-11964-BTN-back','cold-11964-BTN-catch'],labels:['SB 對 2bb','BTN 對 6bb','SB 對全下'],hand:'ATo',after:0}},
    {title:'真正到泡沫期，同一手 JJ 在兩邊都能更常加注',explains:['prize-comparisons-jacks'],paragraphs:[
      '剩 152 人，回到 UTG 對 SB。一般賽 SB 拿 JJ 約 29% 加到 4.5bb，PKO 約 100% 加到 5bb。換到 UTG 拿 JJ，BB 棄牌後，面對 SB 的 3bet，直接推也從約 4% 增到 80%。',
      '在 PKO，SB 更多 AKo 願意先加注再跟注全下。UTG 拿 JJ 推，被跟注時更常遇到兩張高牌，估計 equity 從約 34% 增到 38%。不過 UTG 推和平跟只差約 0.0005 獎金 EV。先理解對方怎麼選擇願意打光的牌，比硬記八成更有用。',
    ],chart:evidence('prize-comparisons-jacks',4,'剩 152 人，SB 對 UTG 先 3bet、再跟注全下的組數','一般賽加到 4.5bb，PKO 加到 5bb。組數同時反映第一次加注和第二次跟注，尚未扣 UTG 的底牌。')},
  ],
  rule:'找價值 3bet，先比較兩個開池者有哪些較弱的牌會繼續，再看 BB 還能怎麼加注。遇到全下後只用真正推滿的組合判斷。SB 的 ATo 常加到 6bb，並不保證它比 AJo 更適合打光。',
};

const blindCalls=['cold-9765-CO-jam-BB','cold-9370-CO-jam-BB'];
const backCalls=['cold-11617-CO-jam-back','cold-11943-CO-jam-back'];
export const rarePush={
  nodeIds:['cold-9370-CO-jam-BB'],focus:'88',holding:'8s8d',
  id:'return-bounty-live',unit,sources:['pko-field-rare-eight','return-bounty-refund'],
  title:'小盲很少直接推 34bb，怎麼判斷 BB 和 CO 的跟注範圍？',
  intro:'千人賽剩 250 人。CO 有 24bb，開到 2bb，BTN 棄牌，SB 有 36bb，直接推到 34bb。BB 有 34bb，拿 88，在一般賽約 2% 跟，PKO 卻幾乎每次跟。最容易誤會的地方，是以為這次拿 88 能贏小盲的賞金。',
  sections:[
    {title:'先把桌上三個人的籌碼排好',paragraphs:[
      'SB 推到 34bb，因為身後的 BB 最多只能投入 34bb。即使輸給 BB，SB 還有 2bb。BB 贏了，唯一可能拿到的是 CO 的賞金，但 CO 得先願意把剩下的 22bb 跟進來。',
      'BB 已經放了 1bb，還要補 33bb。CO 棄牌時，兩盲各投入 34bb，加上 CO 的 2bb 和 ante，底池 71bb。CO 跟注時，三家各有 24bb 在主池，加上 ante 共 73bb。兩個盲位各多投 10bb，另外爭 20bb 的邊池。',
      '這時 BB 即使贏過 SB，也可能只拿到 20bb 邊池。要拿 CO 的賞金，還得贏下主池。先確認這件事，才能分清楚接下來看的勝率是對一個人還是兩個人。',
    ],range:{label:'剩 250 人，CO 開到 2bb，SB 在 BB 前面怎麼打？',ids:['cold-9765-CO-SB','cold-9370-CO-SB'],labels:events,hand:'88',after:0}},
    {title:'換成賞金賽，88 和 AQo 往兩個方向調整',paragraphs:[
      'CO 還沒回應。BB 拿 88，跟注率從一般賽約 2% 增到 PKO 近 100%。拿 AQo，卻從約 99% 降到 53%。這兩手都得冒出局風險，能淘汰的也只有 CO。差別在哪裡？先看 SB 用什麼牌推。',
      '固定 BB 拿 AQo，扣掉底牌後，SB 推牌裡的 44 到 99，從一般賽約 17% 增到 PKO 約 55%。拿 88 會希望多遇到 44 到 77，被 99 壓制才麻煩。拿 AQo，遇到這段對子就常常需要中 A 或 Q。',
      '暫時只比較兩個盲位的牌力，88 的 equity 約從 56.9% 到 57.6%，AQo 從 57.9% 降到 52.2%。CO 尚未行動，這組單挑數字只能協助辨認方向。PKO 的 AQo 跟注依然比棄牌高約 0.097 獎金 EV，不能把頻率降低當成應該全面棄牌。',
    ],range:{label:'SB 推 34bb，CO 還沒決定，BB 的跟注範圍',ids:blindCalls,labels:events,hand:'88',after:0},
    chart:evidence('return-bounty-live',2,'先只看 BB 對 SB 推牌的估計 equity','依 BB 自己的底牌扣除被擋掉的組合。此圖未算 CO 跟注後三家爭主池的結果。',1)},
    {title:'BB 棄牌後，CO 只需要對付一個人',paragraphs:[
      '換成剩 152 人。CO 同樣開到 2bb，SB 推到 34bb，這次 BB 棄牌。CO 最多只能投入 24bb，SB 多推的 10bb 會退回去。CO 還要補 22bb，兩人各 24bb，加上 BB 的 1bb 和 ante，爭的是 50bb。',
      'CO 贏了，SB 還有 12bb。這裡也沒有賞金可拿。可是一般賽 CO 的 KQs 每次棄牌，PKO 卻幾乎每次跟。扣掉 KQs，SB 推牌裡的 KJs、KTs 從約 39% 增到 50%，A4s、A5s 則從約 18% 降到不到 1%。',
      '對手拿著較差的 K，兩邊中 K 時 KQs 通常能靠踢腳拿下底池。對上 A5s，兩邊都沒中就輸。KQs 對整段推牌的 equity 從約 54% 到 56%。PKO 的 KQs 跟注高約 0.34 獎金 EV，KQo 仍低約 0.05。能不能拿賞金是一回事，對手為了賞金改用哪些牌推，也會改變你的跟注。',
    ],range:{label:'剩 152 人，SB 推 34bb，BB 棄牌，CO 面對有效 24bb',ids:backCalls,labels:events,hand:'KQs',after:0},
    chart:evidence('return-bounty-refund',3,'剩 152 人，PKO 的 CO 補 22bb 跟注相對棄牌的獎金 EV','此時 BB 已棄牌，CO 沒有淘汰 SB 的機會。',1)},
    {title:'88 的策略看起來不合理，先查這條行動線有多常出現',explains:['pko-field-rare-eight'],paragraphs:[
      '回到 BB 拿 88。剩 250 人時，CO 開池，SB 直接推 34bb 的頻率只有約 0.12%，約當 1.61 組。剩 160 人換 UTG 開池，SB 直接推只剩約 0.0012%，約當 0.016 組。這次 BB 的 88 居然仍有約 59% 跟注。',
      '同一個決策裡，88 跟注比棄牌少約 0.44 獎金 EV，99 也少約 1.33。當前面幾乎沒有牌會走到這裡，後面的跟注頻率和 EV 方向卻明顯不合，就不宜用 59% 設定自己的跟注下限。先看 SB 正常的 3bet 尺寸會用哪些牌，才知道對手突然全下時，哪一段可能換了尺寸。',
      '因此這幾手最值得留下的，是誰有機會淘汰誰、哪一部分籌碼會退回，以及口袋對和兩張大牌需要的對手組合不同。罕見分支上的精確混合比例，參考價值低很多。',
    ],chart:evidence('pko-field-rare-eight',1,'PKO，SB 面對開池直接推 34bb 的加權組數','位置指開池者，人數指當時剩餘玩家。以每手牌的全下頻率乘回組數，相加後可能少於一組。')},
  ],
  rule:'看見大碼推到身後第二大碼的上限，先把自己真正能跟的數量和退回的籌碼分開。再判斷能拿誰的賞金、對方有哪些牌會這樣推。前面連一組都不到的行動，尤其要檢查後面顯示的頻率和 EV 是否相符。',
};
