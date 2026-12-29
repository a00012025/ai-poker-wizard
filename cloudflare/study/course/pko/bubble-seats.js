import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const early=['k10204','k11996','k11969'];
const second=['k10088','k11964','k11943'];
const heads=['180 人','160 人','152 人'];
const values=['LJ','HJ'];
const responses=['pair-k11969-BB-LJ-LJ-R15','pair-k11969-BB-HJ-HJ-R15'];

export const bubbleEarly={
  nodeIds:['k11969-UTG+1'],focus:'22',holding:'2s2d',
  id:'prize-comparisons-twos',unit,sources:['prize-comparisons-king-eight','prize-comparisons-nine-six',
    'prize-comparisons-wheel','prize-comparisons-ten','prize-comparisons-cover-ace','prize-comparisons-block-kings','prize-comparisons-as-many'],
  title:'泡沫期坐 UTG+1，身後都比你短，和只有 CO 比你短，開池會差多少？',
  intro:'千人 PKO 剩 152 人，UTG 棄牌。第一桌 UTG+1 有 50bb，身後最深只有 40bb。第二桌 UTG+1 有 26bb，身後只有 CO 的 24bb 比他短。第一桌拿 22 約九成開池，第二桌拿 55 幾乎都棄牌。先固定 UTG+1，比較兩桌 BB 能拿哪些牌防守，接著看開池遇到全下時，哪些牌還能跟。',
  sections:[
    {title:'固定 UTG+1，把兩桌都從剩 180 人看到 152 人',explains:['prize-comparisons-twos'],paragraphs:[
      '從剩 180 人到剩 152 人，第一桌 UTG+1 的開池率從約 28% 增到 36%，第二桌卻從約 15% 降到 13%。這時兩邊的差距已經超過 20%。要是只記「泡沫期前位開緊一點」，在其中一桌就會往相反方向調整。',
      '看小對子。50bb 的 22，剩 180 人幾乎都棄牌，160 人約六成開池，152 人已經超過九成。26bb 的 55 卻從一成開池降到幾乎每次都棄牌。',
      '第一桌 UTG+1 能淘汰身後任何人，輸給最深的 CO 也還有 10bb。第二桌 34bb 的 BB 能淘汰自己，身後的 LJ、HJ、BTN、SB 也都比自己深。即使只開到 2bb，想繼續抵抗 3bet，得承擔的出局風險差很多。',
    ],range:{label:'剩 152 人，固定 UTG+1 比較兩桌的開池範圍',ids:['k11969-UTG+1','k11943-UTG+1'],labels:['50bb 開池','26bb 開池'],hand:'22',after:1},
    comparison:rates('千人 PKO，同一位置換兩桌籌碼，開到 2bb 的頻率',early.map(k=>k+'-UTG+1'),heads,
      [['50bb 全部','R2'],['26bb 全部','R2',null,second.map(k=>k+'-UTG+1')],['50bb 22','R2','22'],['26bb 55','R2','55',second.map(k=>k+'-UTG+1')]],
      '50bb 桌的 BB 只有 15bb，26bb 桌的 BB 有 34bb。兩桌其他座位和賞金分布也不同。')},
    {title:'第一桌，對手開得越來越寬，BB 的 K8o 怎麼反而棄了？',paragraphs:[
      '第一桌 BB 15bb。UTG+1 開到 2bb，自己只要補 1bb。剩 180 人 K8o 每次跟，160 人只剩約 9%，152 人每次都棄。但改拿 54s 和 K6s，這三次都跟。',
      '只看攤牌，K8o 對 UTG+1 的開池範圍，估計從 39% equity 提高到 42%。54s 到最後只有約 37%。問題是平跟後不會自動攤牌。K8o 中 K 要小心對手更大的踢腳，翻牌後即使手上還有 13bb，自己仍要先行動。',
      '54s 和 K6s 在沒中對的翻牌也能靠同花聽牌繼續，54s 另外還能聽順。拿 54s 比較不怕對手用大踢腳壓制自己，做成順子時還有機會向大對子拿價值。原解裡 54s 平跟比棄牌多約 0.043 獎金 EV，K6s 多約 0.063。',
    ],range:{label:'第一桌，15bb 大盲面對 50bb 的 UTG+1',ids:early.map(k=>k+'-BB-UTG+1'),labels:heads,hand:'K8o',after:0}},
    {title:'第二桌，BB 面對更緊的 13%，反而能多跟嗎？',paragraphs:[
      '第二桌 BB 有 34bb，UTG+1 只有 26bb。BB 面對 2bb，從棄牌 34% 降到約 30%。剩 152 人，96o 平跟比棄牌只高約 0.0001，65o 卻高約 0.052。看範圍圖都像是可以跟，真正有餘裕的是後者。',
      '例如對上 99，96o 翻牌中 9，對手就有暗三條。換成 65o，兩張牌連在一起，遇到 AKo 也有更多做成順子的可能。65o 仍會撞到 66 或 55，不能只挑一個對手看。整段開池範圍估算下來，兩手的 equity 只差約 1%。',
      '更重要的是，這次 BB 打光能淘汰 UTG+1，輸了還有 8bb。換回第一桌只剩 15bb 的 BB，65o 平跟比棄牌少約 0.042 獎金 EV。兩次都只補 1bb，後續打光的風險和能拿的賞金卻不同。',
    ],range:{label:'剩 152 人，兩桌的大盲都面對 UTG+1 開到 2bb',ids:['k11969-BB-UTG+1','k11943-BB-UTG+1'],labels:['15bb 大盲','34bb 大盲'],hand:'96o',after:0}},
    {title:'跟注全下的比例從 45% 降到 36%，為什麼組數沒少？',explains:['prize-comparisons-wheel','prize-comparisons-as-many'],
      paragraphs:[
      '回到第一桌，BB 推到 15bb，UTG+1 還要補 13bb。剩 180 人時，UTG+1 開池後約 45% 跟。剩 152 人，只有約 36% 跟。先把這兩個比例乘回原先的開池組數。',
      '還沒扣 BB 的底牌，兩個階段開池後跟注的牌都約 169 組。開池再棄牌的卻從約 207 組增加到 305 組。這次跟注比例降低，主要因為 UTG+1 增加了一大段可以先開池、遇到反推再棄牌的手牌。',
      '再比較這 169 組的牌型。QTs 從接近四組都跟，變成只剩約 0.15 組。KQo 卻從約九組跟注增到十二組。BB 的 A4s 和 A5s 也從前者較常推，換成後者更常推。兩手推和平跟的 EV 差都不到 0.01，不必為這個次序放棄前面的整體判斷。',
    ],range:{label:'第一桌，UTG+1 開到 2bb 再面對 BB 全下',ids:['contrast-10204-UTG+1-F-R2-F-F-F-F-F-R15','contrast-11969-UTG+1-F-R2-F-F-F-F-F-R15'],labels:['180 人','152 人'],hand:'QTs',after:0},
    chart:evidence('prize-comparisons-as-many',1,'UTG+1 從第一次開池算起，遇到 BB 反推會跟幾組、棄幾組？','先以 UTG+1 自己的開池和回應頻率加權，沒有扣除 BB 的手牌。',1)},
    {title:'決賽桌再驗一次，擋掉跟注不一定增加棄牌率',explains:['prize-comparisons-ten','prize-comparisons-block-kings','prize-comparisons-cover-ace'],
      paragraphs:[
      '同一組籌碼到決賽桌。BB 拿 55 幾乎每次推，KTs 每次跟。先算阻擋。拿 55，UTG+1 還有約 136.5 組跟注、208.7 組棄牌。拿 KTs，只剩 124.7 組跟注，看起來少了快十二組。',
      '但 KTs 也擋掉了接近十九組原本會棄牌的手牌。算成比例，兩邊 UTG+1 都棄約 60.4%。這次拿 KTs 推並沒有換來更多棄牌。再看被跟時，KTs 遇到 KQo 或 AKo 都只剩約 30% equity，55 對上這兩手卻分別有約 53%、55%。',
      '換回 UTG+1，自己有 50bb，面對 BB 推 15bb。從一般賽換到 PKO，ATo 從全棄變成約 98% 跟，A9s 卻從約 57% 降到 36%。大盲的全下範圍多了近十一組 ATo，讓 A9s 更常輸踢腳。兩手都能贏賞金，額外碰到哪些牌卻要分開看。',
    ],chart:evidence('prize-comparisons-block-kings',2,'決賽桌，先固定 BB 手牌，再估算 UTG+1 面對全下的棄牌率','分母是扣除 BB 兩張底牌後，原本還有可能開到 2bb 的組合。')},
  ],
  rule:'泡沫期比較兩個開池範圍，先找身後有幾家能淘汰你。再看 BB 推回來時，自己的跟注組數和棄牌組數各變多少。用阻擋效應挑全下手牌，也得把能擋掉的跟注和棄牌都數過。',
};

export const bubbleMiddle={
  nodeIds:['k11969-BB-LJ'],focus:'A5s',holding:'As5s',
  id:'prize-comparisons-neighbors',unit,sources:['prize-comparisons-swap','prize-comparisons-queen-jack',
    'prize-comparisons-called','prize-comparisons-extra','pko-field-seven-high','bubble-hunt-fours','bubble-hunt-deuce',
    'early-prize-small-pairs','endgame-table-jack-or-ten','endgame-table-two-tens','endgame-table-nine-switch','endgame-table-nine-suit','endgame-table-suit-nine','final-reply-queen-jack'],
  title:'兩個中位都開三成，15bb 大盲要拿同一段牌反推嗎？',
  intro:'千人 PKO 剩 152 人。LJ 有 35bb，HJ 有 25bb，兩家開到 2bb 都約三成。BB 只有 15bb，面對兩家都約 21% 平跟、10% 推。三個比例都很接近，但拿 A5s 幾乎只對 LJ 推，拿 JTs 卻幾乎只對 HJ 推。先從兩個中位各自要過哪些人開始看。',
  sections:[
    {title:'LJ 和 HJ 的三成，哪些牌交換了位置？',explains:['endgame-table-suit-nine'],paragraphs:[
      'LJ 身後有 25bb 的 HJ、40bb 的 CO、20bb 的 BTN，還有 10bb 和 15bb 的兩盲。換到 HJ，身後少一家，自己卻只剩 25bb。兩個位置後面都有更深的 CO，打光輸給 BTN 時，LJ 還有 15bb，HJ 只剩 5bb。',
      'LJ 的 T7s、97s 幾乎每次開，33 也開一半，A3o 都棄。換成 HJ，T7s、97s、33 都棄牌，A3o 卻約九成開。雖然 HJ 的位置好一點，手牌選擇卻更偏向帶 A 的阻擋，少了一些希望看翻牌的同花牌和小對子。',
      '早在剩 160 人，HJ 就幾乎每次開 A4o，87s 每次棄。LJ 的 A4o 只開約三分之一，87s 還有兩成。要記這兩個中位，先用弱 Ax 和同花連張把它們分開。',
      '這個差別不會一直維持到決賽桌。剩三桌時，兩個位置的 98s 都開約 98%。剩兩桌，LJ 降到 51%，HJ 還有 61%。兩桌的 LJ 開池率都在 23% 左右，98s 和 44 加起來卻少開了約五組。這兩手開池和棄牌的獎金 EV 都差不到 0.0004，實戰更該留意的是 HJ 的 44，兩個階段都值得開池。',
    ],range:{label:'剩 152 人，身後相差一家，自己相差 10bb',ids:values.map(p=>'k11969-'+p),labels:['LJ 35bb','HJ 25bb'],hand:'T7s',after:0},
    comparison:rates('拿到這手牌，開到 2bb 的頻率',values.map(p=>'k11969-'+p),values,
      [['全範圍','R2'],...['T7s','97s','33','A3o'].map(h=>[h,'R2',h])],'兩個開池範圍總量差不到 1%，裡面卻有幾手幾乎全部換了打法。',1)},
    {title:'BB 先看自己能打掉多少牌',explains:['pko-field-seven-high'],paragraphs:[
      'BB 拿 A5s，對 LJ 約 99% 推，對 HJ 幾乎都不推。換成 JTs，對 LJ 不到 1% 推，對 HJ 幾乎每次推。兩手一樣可以補 1bb 看翻牌，直接推要再投入 14bb。',
      '手上的 A5s 會讓 HJ 少約 21 組能跟注的牌，JTs 只擋掉約 15 組。不過 A5s 也會少掉約 34 組原本會棄牌的手牌，JTs 只少約 26 組。分母也變了，估算 HJ 跟注率約 31.2% 和 31.6%，差不到 0.5%。',
      '光看這兩個跟注率，很難解釋 BB 為什麼把 A5s 和 JTs 的打法對調。先看選錯一次會少賺多少。面對 LJ，A5s 推比跟多約 0.0035，JTs 則少約 0.0025。面對 HJ，A5s 推比跟少約 0.006，JTs 反而多約 0.011 獎金 EV。',
      '這個差別從什麼時候開始？剩 750 人，JTs 對 LJ、HJ 推，都比平跟少至少 0.30。到了剩 160 人，兩家都開約 29%，JTs 已經對 HJ 每次推，對 LJ 不到 1% 推。要知道這手有沒有理由改成推，下一步就要看誰會跟。',
    ],range:{label:'BB 15bb，對照面前的開池位置',ids:values.map(p=>'k11969-BB-'+p),labels:values,hand:'JTs',after:0}},
    {title:'哪些開池的牌會跟注？先找能壓制 JTs 的 QJs',paragraphs:[
      'BB 推到 15bb，LJ 還要補 13bb，HJ 也一樣。LJ 遇到全下約 33% 跟注，HJ 約 32%。但 QJs 在 LJ 幾乎每次跟，在 HJ 卻只約六分之一跟。',
      'JTs 對 QJs，兩邊中 J 時輸踢腳，估計只有約 30% equity。換成 A5s，對 QJs 卻有約 56%。遇到 55 則剛好反過來，JTs 有兩張高牌，估計約 52%，A5s 只有約 37%。拿 A5s 還會擋掉一半 55。',
      '所以碰到常跟 QJs 的 LJ，A5s 有一個相對優勢。這只是整段範圍的一部分。QJs 這一手在 HJ 跟注比棄牌低約 0.004，換到 LJ 高約 0.013。看得出對手組成不同，不需要把每個混合比例都記下來。',
      '另一手值得看的是 HJ 開了卻不跟的 JTo。BB 拿 JTs 對上 JTo，估計有 52.5% equity，看起來略占優勢。可是光算籌碼，跟到攤牌平均只賺 31.5 × 52.5% − 14，約 2.54bb。HJ 直接棄牌，BB 卻能拿下眼前的 4.5bb。即使對手沒有壓制你，讓他棄牌仍然有價值。',
    ],range:{label:'兩個開池者都遇到 BB 推 15bb',ids:responses,labels:['LJ 回應','HJ 回應'],hand:'QJs',after:0},
    chart:evidence('prize-comparisons-called',3,'BB 拿 A5s 或 JTs，被指定手牌跟注時的估計 equity','同一手牌被不同組合跟注，勝率可能差很多。這是個別對局，沒有乘上對手的跟注頻率。',1)},
    {title:'實戰怎麼記？先找對兩個位置都想推的口袋對',explains:['bubble-hunt-fours','bubble-hunt-deuce','early-prize-small-pairs'],
      paragraphs:[
      '剩 500 人，BB 的 44 面對 UTG 都不推，遇到 UTG+1、LJ、HJ 卻每次推。到了剩 180 人，44 面對 LJ 常平跟，對 HJ 幾乎都推。不過推和平跟的獎金 EV 相差不到 0.003。',
      '往上一格，55 對兩家推比跟都高約 0.05 以上，66 更高約 0.13。實戰先抓住這兩手會主動推，再把 44 當作分界，比從最不穩定的一手開始背更好記。',
      '再看剩 152 人，40bb 的 CO 開到 2bb。BB 拿 A2s 幾乎每次都推，A5s 每次都跟。其實 A5s 全下比 A2s 全下賺得更多，只是 A5s 平跟還能再多賺約 0.010。想找哪些牌適合反推，要比較同一手牌推和跟的 EV。',
    ],chart:evidence('bubble-hunt-fours',3,'剩 180 人，BB 面對 LJ 或 HJ，推 15bb 相對平跟的獎金 EV','55 和 66 在兩個位置都有明顯差距，22 到 44 卻多在接近打平的地方。',1)},
    {title:'到了最後兩桌，同一手 JTs 要重新看誰在推',explains:['final-reply-queen-jack'],paragraphs:[
      '最後三桌，HJ 開到 2bb，遇到 BB 推 15bb，JTs 每次跟。最後兩桌只剩約 15% 跟，KTs 卻從約 71% 跟到約 97%。扣掉 HJ 的 JTs，BB 拿 KJs 推的牌從約 1.3 組增到三組，ATs 從約 2.24 組幾乎消失。',
      'JTs 遇到 KJs，中 J 被壓制。遇到 ATs，中 T 也被壓制。算進整段全下範圍，JTs 的估計 equity 其實從 41.2% 略升到 41.8%，跟注的獎金 EV 卻從比棄牌多約 0.047 降到幾乎打平。KTs 兩次都很接近打平。',
      '換成 HJ 拿 A9。最後兩桌，A9s 和 A9o 都讓 BB 剩下約 146.7 組推牌。這次阻擋的組數一樣，但 A9s 對整段範圍有約 44% equity，A9o 只有約 41%。A9s 每次都跟，A9o 每次都棄。A9s 跟注比棄牌多約 0.30 獎金 EV，這個跟注比剛才的 JTs、KTs 更值得先記。',
      '決賽桌的 BB 拿 QJs，對 UTG、LJ、HJ 都改成平跟，推比跟低約 0.009 到 0.012。一樣有 15bb，這手並不需要靠全下來實現全部 equity，先補 1bb 也有價值。',
    ],range:{label:'HJ 已開到 2bb，BB 推 15bb，哪一手同花 T 能跟？',ids:['response-12063-HJ-R15','response-12471-HJ-R15'],labels:['24 人','16 人'],hand:'JTs',after:0}},
  ],
  rule:'兩個人開池率相同，先比弱 Ax 和同花連張的組成，再看誰會跟 QJs 或小對子。用阻擋效應解釋全下之前，先把少掉的棄牌也算進去。原本只要補 1bb，平跟的價值也不能漏。',
};
