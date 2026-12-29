import {evidence,sizeTable} from './evidence.js';

const unit='core-turn-bc';
const a='srp80-utg-btn-As7d2c-vs-R2p35-C-4h';
const k='srp80-utg-btn-Ks7d2h-vs-R2p35-C-';
const cards=[k+'9c',k+'Ac'];
const short=id=>id.replace('srp80-','srp50-');
const depths=[...cards,...cards.map(short)];
const names=['9☘️','A☘️'];
const labels=['80bb・9☘️','80bb・A☘️','50bb・9☘️','50bb・A☘️'];
const kings={
  id:'core-turn-king-second',unit,sources:['@king-second-aces'],
  title:'UTG 對 BTN 打第二槍，K72 轉 A，誰還想向一對收費？',
  focus:'KQo',holding:'KcQd',
  intro:'80bb，UTG 開到 2.3bb，BTN 平跟。翻牌 K♠️7🔷2❤️，UTG 打 2.35bb，BTN 跟。轉牌底池 11.8bb。A 和 9 這兩張牌，UTG 整體都打五成多。先看 KQ、AA 和 77 分別怎麼選，再換到 BTN 的位置，看同一張 A 留下哪幾手可以詐唬的牌。',
  sections:[
    {title:'轉 A 少掉的半池，換成誰來打超池？',paragraphs:[
      '轉 9☘️，UTG 拿 KQo 有約 48% 打 6.5bb。換成 A☘️ 只剩不到 1%。兩張都可能讓 BTN 多出兩對或暗三條，先把這些強牌放在一旁，看看跟注裡的一對。',
      '固定 UTG 打 3.9bb。BTN 拿 K🔷J🔷 在兩張牌上都幾乎每次跟。但 A♠️8♠️ 在 9☘️ 幾乎每次都棄，轉 A☘️ 卻每次跟。翻牌的 A high 帶後門同花跟注，現在中了頂對，剛好超過 KQ。',
      'UTG 拿 K☘️Q🔷 打 3.9bb 被跟，equity 從 85% 掉到 57%。反過來，A🔷K☘️ 從 89% 增加到 96%。同一段 A8 的跟注，讓 KQ 比較難拿價值，卻讓 AK 更容易向頂對收費。',
    ],comparison:sizeTable('UTG 的整體下注接近，尺寸怎麼變？',cards,names,['總下注','6.5bb','14.75bb'],['bet','R6.5','R14.75'],'轉 A，6.5bb 明顯減少，14.75bb 增加。要知道是哪一批牌在換尺寸，對照下面的跟注範圍。'),
    range:{label:'BTN 面對 3.9bb，找出原本棄牌、現在會跟的 A8s',ids:cards.map(id=>id+'-vs-R3p9'),labels:names,hand:'A8s',after:1}},
    {title:'轉 A 中暗三條，為什麼 UTG 更常拿 AA 慢打？',paragraphs:[
      '固定兩組花色來看。A♠️A❤️ 約 85% 過牌，7❤️7☘️ 卻只有 5% 過牌。兩手對 BTN 都有 98% 以上 equity。扣掉自己手上的兩張牌，再數一次 BTN 的頂對和兩對。UTG 拿 AA，BTN 能帶 A 的牌約 9.9 組，UTG 拿 77 卻有約 30.4 組。',
      '拿 77 可以直接向 AJ、AQ 收費。碰上 AK，河牌還有兩張 A 和兩張 K 會讓對方反超。拿 AA 留給對方的頂對少得多，免費發牌也比較沒關係。UTG 過牌，BTN 拿 3❤️3🔷 約 82% 打 14.75bb，原本很難跟大注的小對子，反而會主動把底池做大。',
      '再把 80bb 換成 50bb，轉 A☘️，這兩手的過牌率各是 99% 和 27%。兩桌都很少用 AA 打超池，但 77 能向頂對拿價值，打 14.75bb 和過牌的 EV 又很接近。',
      '換回 80bb，轉 9☘️，A♠️A❤️ 的過牌率只剩 0.2%。此時 AA 沒拿走任何一張 K，對方拿 KQ、KJ 還是頂對。慢打要看自己讓哪一批跟注的牌變少，這批牌會隨轉牌改變。',
    ],range:{label:'UTG 的第二槍，對照 AA、77 和 KQo',ids:depths,labels,index:1,hand:'AA',after:0},
    chart:evidence('king-second-aces',4,'轉 A☘️，打 14.75bb 比過牌多賺幾 bb？','50bb 和 80bb，AA 打大都比過牌少賺 2bb 以上。77 打大和過牌則相當接近。',1)},
    {title:'BTN 對小注，為什麼一對 7 比 88 更好跟？',explains:['king-second-seven'],paragraphs:[
      '轉 9☘️，UTG 打 3.9bb。BTN 拿 7♠️6♠️，對 KQ 可以出兩張 7 中三條，或三張 6 中兩對。8❤️8🔷 對 KQ 只剩兩張 8。遇到 QJ 這種還沒中的牌，兩手卻都暫時領先。',
      '跟注比棄牌，76 多賺 1.59bb，87 多賺 1.37bb，88 卻在損益兩平附近。76 還有約三分之一直接加到 27.4bb。這樣做可以讓 UTG 手上的兩張高牌很難繼續，碰到 KQ 仍有五張牌能反超。',
      '對方也可能有 99。這時候 76 的五張都沒用。同樣面對一個小注，對手願意拿來打的頂對和暗三條各有多少，會大幅影響這種加注的價值。',
    ],chart:evidence('king-second-seven',0,'9☘️ 上，BTN 跟 3.9bb 比棄牌多賺多少？','只算跟注、不含加注。88 的差距小到可能是收斂誤差。')},
    {title:'輪到 BTN 在 A☘️ 詐唬，先找過牌最難贏的牌',paragraphs:[
      'UTG 過牌。BTN 的 A♠️3♠️ 和 J♠️T♠️ 在 A☘️ 都幾乎每次過牌。A3 已經有頂對，JT 還有 Q 可以補成最大順子。這兩手拿免費河牌都有好處。',
      '3❤️3🔷 則從轉 9☘️ 有 31% equity，掉到轉 A☘️ 只剩約 12%。它原本贏的 AQ、AJ 都已經領先，自己過牌很難贏。打 14.75bb，UTG 會棄掉約 4.5 組 44 到 66，另有超過 10 組 88 到 TT。',
      'UTG 拿 44 和 55 全部棄牌，99 也有約 89% 棄牌。這手 33 打超池只比過牌多賺約 0.07bb。若對方很少拿口袋對打翻牌，轉牌過牌又留了很多強 Ax，33 想打掉的那批牌就少了。',
    ],range:{label:'UTG 過牌後，BTN 拿 33 如何利用轉牌的 A？',ids:[cards[0]+'-X',cards[1]+'-X',cards[1]+'-X-vs-R14p75'],labels:['BTN 轉 9☘️','BTN 轉 A☘️','UTG 對 14.75bb'],index:1,hand:'33',after:1}},
  ],
  rule:'轉牌發出高張，先找原先跟注、現在升級的 A high。你還打得贏這群牌，才考慮把價值下注打大。你拿走太多 A，就多想過牌讓對手詐唬。輪到你詐唬，優先檢查被高張超過、免費看河牌也很難贏的小對。',
};

const aces={
  id:'core-turn-ace-pocket',unit,sources:['@ace-four-barrel'],
  title:'A724 上 UTG 再打三分之一，BTN 的 55 為什麼可以加注，66 卻常棄牌？',
  focus:'55',holding:'5h5d',
  intro:'80bb，UTG 開到 2.3bb，BTN 跟。翻牌 A♠️7🔷2☘️，UTG 打 2.35bb，BTN 拿 55 或 66 幾乎都跟。轉牌 4❤️，UTG 再打 3.9bb 進 11.8bb。兩手牌還是輸給同一批頂對，卻在這張 4 開始分開。先看 UTG 願意拿哪些頂對打第二槍。',
  sections:[
    {title:'AJ 和 AK 被跟的機會差不多，拿到的價值卻不一樣',paragraphs:[
      'UTG 拿 A❤️J🔷 打 3.9bb，BTN 約 28% 棄牌、59% 跟注、13% 加注。換成 A❤️Q🔷、A🔷K♠️，三個比例都只差不到 1%。看起來踢腳沒什麼影響。',
      '看 BTN 實際跟什麼。9♠️9🔷 約 97% 跟，三手頂對都喜歡這個結果。遇到 AQ 跟，AJ 卻輸給 AQ，AK 能向 AQ 拿價值。所有跟注的牌加起來，AJ 還有 73% equity，AQ 有 81%，AK 有 87%。',
      '再看加注。如果 BTN 拿 4🔷4☘️，即使河牌出 A，UTG 的三條也輸給葫蘆。面對整個加注範圍，三種頂對的 equity 剛好都在 54% 左右。好踢腳的優勢主要表現在對手平跟的那一段。',
    ],chart:evidence('ace-four-barrel',2,'UTG 打 3.9bb 被跟，三種頂對還有多少 equity？','每一手都先排除跟自己重複的兩張牌，再對 BTN 實際跟注的範圍計算。',1),
    range:{label:'UTG 哪些 Ax 會打第二槍？',ids:[a,short(a)],labels:['80bb','50bb'],hand:'AJo',after:2}},
    {title:'先算跟注要贏多少，再數落後時能補哪幾張',paragraphs:[
      'BTN 跟完底池 19.6bb，3.9 除以 19.6 約 19.9%。拿 6❤️6🔷 對 UTG 打小注的範圍約有 30% equity，看起來很好跟。問題是跟完雙方都還剩 71.45bb，UTG 河牌還能打第三槍。',
      '對手拿 AJ，66 只有兩張 6 能贏。5❤️5🔷 除了兩張 5，還能靠四張 3，用 A、2、3、4、5 做成順子。對上 AJ，這四張 3 都能反超。對手換成 A5，河牌的 3 就只能平分。',
      'UTG 拿 QJ，兩手本來都還領先。河牌沒補到，碰上大注要不要再跟？這就是用目前的 equity 算跟注容易高估的地方。實際的跟注 EV，55 多賺 1.38bb，66 只多約 0.01bb。',
    ],range:{label:'BTN 面對 3.9bb，從 44、55 看到 66',ids:[a+'-vs-R3p9'],labels:['BTN 防守'],hand:'55',after:1}},
    {title:'55 跟 44 都加到 27.4bb，各自在向誰施壓？',paragraphs:[
      '4🔷4☘️ 約 68% 加到 27.4bb，讓 AJ、AQ 這些還很強的頂對決定要不要再補 23.5bb。雙方一旦跟到河牌，底池 66.6bb、剩下 47.95bb。現在加注，暗三條就有機會分兩街把籌碼打光。',
      '5❤️5🔷 約 71% 跟，21% 也加到 27.4bb。比自己大的口袋對面對這麼大的加注很難受，遇到 AJ 跟注又能靠 3 或 5 反超。加到 27.4bb 和跟注只差約 0.02bb，但 66 拿來加注就要少賺約 0.38bb。',
      '實戰可以先用 44 想好價值加注，再從只剩一對的牌裡挑有順子機會的 55。光看對方打得小就把 66 一起加進來，碰上願意跟到底的頂對，能反超的河牌就少很多。',
    ],chart:evidence('core-turn-ace-pocket',4,'BTN 加到 27.4bb 比跟注多賺多少？','55 兩個選項接近。44 和 55 常見的大加注，可以從河牌剩下的碼量理解。',1)},
    {title:'UTG 改過牌，BTN 的詐唬也要重新挑',paragraphs:[
      '此時 BTN 拿 44，50bb 約九成打 14.75bb。80bb 還有更大的尺寸，約一半打 23.6bb。這次 UTG 過牌範圍約有四分之一是 88 到 KK，看看 BTN 拿哪一手可以打掉這一段。',
      '8♠️7♠️ 約 29% 打兩倍池，8❤️8🔷 幾乎不用。拿 87 先少碰到一批 77，對 99 也有三張 8 和兩張 7 可以贏。UTG 面對這一注，99 和 QQ 幾乎每次都棄，AK 卻幾乎每次都繼續。',
      '對 AK，87 仍有五張能贏。換成 88 就只剩兩張 8。拿 87 打兩倍池跟過牌的 EV 差約 0.01bb，拿 88 卻少賺 0.75bb。這跟前面拿 55 和 66 對小注的差別很像，都是一對，遇到頂對以後能反超的牌卻差了好幾張。',
    ],range:{label:'UTG 過牌，先看 BTN 的 44 和 88 怎麼打，再看 80bb 面對兩倍池的防守',ids:[short(a)+'-X',a+'-X',a+'-X-vs-R23p6'],labels:['50bb BTN','80bb BTN','80bb UTG 防守'],index:1,hand:'88',after:1}},
  ],
  rule:'拿一對決定跟、加注或過牌，先列出對方能打價值的頂對。對這些牌，口袋對常只剩兩張可以反超，一對加順子聽牌，或踢腳有機會補成兩對時，卻可能有五、六張。剩餘籌碼越多，這些河牌能拿的額外價值也越值得算。',
};

export const outOfPosition=[kings,aces];
