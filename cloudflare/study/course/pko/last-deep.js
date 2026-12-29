import {evidence,rates} from './figures.js';

const unit='core-pko-open';
const front=['UTG','UTG+1','LJ'];
const openers=front.map(s=>'k9477-'+s);
const guards=front.map(s=>'k9477-BB-'+s);
const closing=['k12208-BB-CO','k12478-BB-CO','k17138-BB-CO'];
const late=['24 人','16 人','8 人'];

export const lastDeep={
  nodeIds:['k9477-BB-UTG'],focus:'TT',holding:'TsTd',
  id:'endgame-table-pair-six',unit,sources:['endgame-table-ten-switch','endgame-table-odd-five','endgame-table-nines',
    'endgame-table-ace-shot','late-prize-queen-jack','late-prize-nines','late-prize-sevens','bubble-hunt-king-six','final-reply-five'],
  title:'進圈後全桌都超過 20bb，大盲要提防誰、主動向誰加注？',
  intro:'千人 PKO 剩 50 人。UTG 22bb、UTG+1 有 26bb、LJ 有 28bb，HJ 38bb，CO 卻只有 24bb。你在 BB 有 34bb。除了 HJ，這幾個位置都比你短。拿同一手 TT，為什麼對最早開池的 UTG 幾乎每次推，對下一家的 26bb 卻幾乎不推？',
  sections:[
    {title:'從對手的第一個決定找差別',explains:['endgame-table-pair-six'],paragraphs:[
      '前三家開到 2bb 的比例依序是 15.4%、17.6%、20.4%。以 QJo 為例，UTG 十二組只開了約 0.58 組，UTG+1 約六組，LJ 已經接近十二組。一般賽同樣剩 50 人、同一桌籌碼，UTG 已經會開約 6.35 組。',
      '這裡 UTG 是全桌最短的 22bb。只要有人再加注，就得考慮自己有多常能繼續，打光贏了還淘汰不了任何一人。QJo 中 Q 或 J，有機會遇到更好的踢腳。能用位置打翻後的機會少，開池回報也更依賴後面的人棄牌。',
      '到剩 16 人，UTG 拿 66 開約 77%，55 開池比棄牌低約 0.008 獎金 EV。往後一個位置，55 已經接近打平，到 LJ 才多約 0.008。前位除了 offsuit broadway，小對子也要另外找界線。',
    ],range:{label:'剩 50 人，三個前位依次開到 2bb',ids:openers,labels:front,hand:'QJo',after:0}},
    {title:'同一手 TT，推 22bb 和推 26bb 相差多少？',explains:['endgame-table-ten-switch','endgame-table-odd-five'],
      paragraphs:[
      '大盲面對 UTG，TT 幾乎每次推。面對 UTG+1，推約 2%，面對 LJ 更只剩不到 1%。看起來只要後移一個位置，TT 的價值就差很多。我們把平跟、加到 7bb 或 7.5bb、直接全下的 EV 放在一起比較。',
      '對 UTG，推 22bb 比加到 7bb 多約 0.016 獎金 EV。換到 UTG+1 和 LJ，推 26bb、28bb 分別比加到 7.5bb 少約 0.008、0.004。真正差得多的是平跟。這三次 TT 最好的加注方式都比平跟多約 0.09 到 0.13。先記 TT 都想把底池打大，再考慮對手多了幾個大盲，需不需要現在就打光。',
      '換成 99，對 UTG+1 推 26bb 比平跟少約 0.030，對 LJ 推 28bb 卻只比平跟少約 0.0006。雖然多冒了 2bb 的風險，LJ 也多開了一些較弱的牌。光看有效籌碼，你可能會猜錯哪一次推的損失比較大。',
      '再換到 K5o。剩 16 人，面對 UTG+1 大約六成四跟，對 LJ 幾乎每次跟。兩次都只補 1bb。98s 的開池頻率從 UTG+1 的 7% 增到 LJ 的 49%，K5o 對上這手牌，雙方沒中對還能靠 K high 贏。對手也多開了 A9o，這時同樣沒中對，K high 就輸了。兩次跟注比棄牌都只多不到 0.001，K5o 仍在跟注邊緣。',
    ],range:{label:'剩 50 人，BB 面對三個前位的最小加注',ids:guards,labels:['UTG 22bb','UTG+1 26bb','LJ 28bb'],hand:'TT',after:0},
    chart:evidence('late-prize-nines',2,'BB 的 TT，直接推相對於加到 7bb 或 7.5bb 的獎金 EV','剩 100 人、50 人各比較一次。直接推和加到 7bb 或 7.5bb 的 EV 差，遠比使用頻率的差距小。',1)},
    {title:'HJ 開得比 CO 寬，反而更不適合拿 77 推',explains:['late-prize-sevens'],
      paragraphs:[
      '剩 50 人，HJ 38bb 開了 34%，CO 24bb 只開 28.7%。BB 拿 77、AJo 對 HJ 都不推，對 CO 卻都直接推。這次兩家不只深度不同，誰能淘汰誰也反過來了。',
      '對 HJ 打光，BB 最多冒 34bb 的風險，贏了 HJ 還有 4bb。對 CO 只打到 24bb，BB 輸了還有 10bb，贏了有賞金。拿 77，對 HJ 推比平跟低約 0.067，對 CO 推卻高約 0.20。',
    ],comparison:rates('剩 50 人，BB 面對 HJ 或 CO 的最小加注，直接推的頻率',['k9477-BB-HJ','k9477-BB-CO'],['HJ 38bb','CO 24bb'],
      ['77','88','99','TT','AJo'].map(h=>[h,'jam',h]),'對 HJ 是自己推 34bb，對 CO 是推到對方的 24bb。不要把這兩次當作相同的下注成本。')},
    {title:'最後三桌，TT 加到 10bb，哪些較小的對子會繼續？',explains:['endgame-table-nines'],paragraphs:[
      '換到最後三桌，HJ 一樣有 38bb。BB 拿 TT，每次加到 10bb。如果直接推 34bb，HJ 拿 66 只會跟 1.5%。加到 10bb，66 卻幾乎每次平跟。TT 有機會在翻牌後繼續向它拿價值。',
      '再看 55。面對全下，HJ 一樣很少跟，面對 10bb 卻有約 88% 會再推到 34bb。BB 拿 TT 加到 10bb，還有機會讓較小的口袋對主動把籌碼打光。',
      '這兩個例子能說明加到 10bb 的好處，但 TT 加到 10bb 只比直接推多約 0.007 獎金 EV，比平跟多約 0.062。實戰先記 TT 值得加注。換成 99，雖然約八成直接推，卻只比平跟多 0.00002，這種微差可能來自求解精度。',
    ],range:{label:'剩三桌，HJ 開到 2bb 再面對 BB 的 3bet',ids:['course-pko-t3-hj-10','course-pko-t3-hj-34'],labels:['加到 10bb','推到 34bb'],hand:'66',after:0}},
    {title:'再回到 CO，越靠近決賽桌，哪些牌換了打法？',explains:['bubble-hunt-king-six'],paragraphs:[
      '先回到剩 180 人。同樣 CO 開池，一般賽 BB 的 K6s 幾乎每次推，PKO 卻不推。即使能領賞金，也要看被跟時手上的 K 還是不是活牌，以及補 1bb 平跟本來能保留多少價值。',
      '到最後三桌，BB 對 CO 約有 11.7 組 AJo 直接推，最後兩桌只剩約五組。A4s 卻從約 0.42 組增到幾乎四組都推。兩手都有 A，但 AJo 跟注後能壓制較弱的 Ax 和 Jx，A4s 中 A，遇到較大的 Ax 卻容易多跟注一兩次。',
      '到了決賽桌，BB 拿 55 面對 CO 約 99.8% 推，66 卻幾乎每次跟。看 55 的獎金 EV，推比跟高約 0.005。JJ 雖然推也有利，加到 6bb 又比推多約 0.061。',
    ],range:{label:'同樣 34bb 的 BB 面對 CO 24bb，換剩餘人數',ids:closing,labels:late,hand:'AJo',after:0},
    chart:evidence('final-reply-five',1,'決賽桌 BB 面對 CO，55 和 JJ 各種行動相對棄牌的獎金 EV','先比較同一手牌的三種做法。55 推或跟很接近，JJ 加到 6bb 則更有利。',1)},
    {title:'同一手 66，BB 拿 55 想打掉，拿 JJ 卻想留住',explains:['final-reply-five'],paragraphs:[
      '決賽桌的 CO 開到 2bb。如果 BB 推到 24bb，CO 拿 66 每次棄牌，77 也只有 6.7% 會跟。BB 拿 55 直接推，有機會打掉兩手比自己大的口袋對。',
      '換 BB 拿 JJ，會希望較小的口袋對願意跟注。只加到 6bb，CO 拿 66、77 幾乎都跟，88 約 39% 跟、61% 再推。判斷要不要推時，把對手原本會棄掉的那段牌列出來，同一批牌對兩手口袋對的意義就很清楚了。',
    ],range:{label:'PKO 決賽桌，CO 面對 BB 的兩個尺寸',ids:['course-pko-ft-co-6','course-pko-ft-co-24'],labels:['加到 6bb','推到 24bb'],hand:'66',after:0}},
  ],
  rule:'全桌都還有二十幾個大盲，仍要把自己能淘汰的 22bb、24bb，和有機會讓自己出局的 38bb 分開。開池位置決定手牌組成，有效籌碼決定推的成本，兩項一起看，再找平跟和加注的分界。',
};

const replies=['k10088','k11964','k11943'].map(k=>k+'-BTN-BB3');
const stops=['180 人','160 人','152 人'];
const pairs=['k12208-BTN-BB3-jam','k12478-BTN-BB3-jam'];
export const buttonFlat={
  nodeIds:['k10088-BTN-BB3'],focus:'TT',holding:'TsTd',
  id:'ko-button-fourbet',unit,sources:['ko-final-close','bubble-hunt-jack-shove','bubble-hunt-nines','endgame-table-two-pairs',
    'endgame-table-ace-jack','endgame-table-catch-six','@early-prize-last-chip','@late-prize-threes'],
  title:'BTN 有 32bb，面對 8bb 的 3bet，怎麼分配平跟、4bet 和全下？',
  intro:'千人 PKO 剩 180 人，BTN 有 32bb，兩盲分別有 36bb 和 34bb。BTN 開到 2bb，SB 棄牌，BB 加到 8bb。拿 TT 幾乎每次推，QQ 卻加到 16bb，KK 和 AA 都平跟。牌越強，怎麼反而越不急著把籌碼放進去？',
  sections:[
    {title:'先算跟注後的 SPR，判斷要不要現在就打光',paragraphs:[
      'BTN 再補 6bb，底池 17.5bb，雙方有效後手 24bb，SPR 約 1.37。翻後即使只用兩次下注，也很容易打光。加到 16bb 被跟，底池直接變成 33.5bb，後手只剩 16bb。',
      '看 BB 的範圍。一般賽的 BB 拿 99 不會加到 8bb，TT 也只約四分之一加注。PKO 這兩手幾乎每次都用這個尺寸。BTN 拿 QQ 以上，對手更有機會帶著較小的對子去看翻牌。',
      '拿 TT，遇到 J、Q、K、A 都得擔心高牌。拿 AA，這幾張牌反而能讓對方一些本來沒中的手牌願意繼續。TT 希望打掉部分兩張高牌，AA 更在意怎麼向它們拿價值。',
    ],range:{label:'剩 180 人，BTN 開到 2bb，BB 的 3bet 範圍',ids:['t10246-BB-BTN','k10088-BB-BTN'],labels:['一般賽','PKO'],hand:'99',after:0}},
    {title:'把 99 到 AA 連著看，先記最不想直接推的牌',explains:['early-prize-last-chip'],paragraphs:[
      'PKO 的 BTN 拿 99 約八成推，TT 幾乎每次推。TT、JJ 直接推都比平跟高約 0.08 獎金 EV。QQ 幾乎每次選 16bb。KK 平跟比推多約 0.045，AA 平跟比推更高約 0.58。',
      'AA 慢打不只出現在這個階段。剩 750 人和 500 人，AA 遇到 8bb，平跟比推分別多約 0.92、0.85 獎金 EV。有位置，後手又只比底池多一點，平跟也有機會在翻後打光。大對子裡優先留下最不怕翻出高牌的 AA。',
      '這兩個較早的階段還有一個容易誤讀的細節。剩 750 人，AJo 約 33% 推滿 32bb，另外約 67% 加到 31.9bb。如果只看全下那一欄，很容易以為還有三分之二的 AJo 在平跟。其實兩種加注只差 0.1bb，獎金 EV 也只差約 0.00002。',
    ],range:{label:'BB 加到 8bb，BTN 的 4bet 和平跟',ids:replies,labels:stops,hand:'QQ',after:0},
    chart:evidence('ko-button-fourbet',2,'剩 180 人，BTN 直接推 32bb 相對平跟 8bb 的獎金 EV','只比較推和平跟。QQ 還有加到 16bb 這個選項，不能因為推比跟高就說應該推。',1)},
    {title:'KJs 從幾乎都跟，到幾乎都推，AJs 卻往另一邊走',explains:['bubble-hunt-jack-shove','endgame-table-ace-jack'],
      paragraphs:[
      'BB 加到 8bb 的頻率，從剩 180 人的 16% 到 152 人的 14.8%。BTN 的 KJs 卻從幾乎不推變成每次推，AJs 從約四分之一推到不推。KTs 在三個階段的全下率也不一樣。',
      '先看這個變化有多值得記。KJs 推比跟，從低約 0.006 到高約 0.005。AJs 到剩 152 人時，推卻已經比跟低約 0.041。兩手都能做同花，AJs 有最大同花潛力，也有機會利用位置向較弱的 Ax 拿價值。這手保留平跟比 KJs 的混合比例更重要。',
      '最後三桌到兩桌，面對相同的 8bb，AJs 平跟從約 63% 降到 11%，加到 16bb 卻從 12% 增到 41%。KK、AA 可以平跟，不代表只要翻後好打的牌都該平跟到底。',
    ],comparison:rates('BTN 面對 BB 的 8bb，直接推 32bb 的頻率',replies,stops,
      ['KTs','KJs','KQs','AJs','TT'].map(h=>[h,'jam',h]),'這三個階段都能平跟或加到 16bb。全下減少時，先找其他去處。')},
    {title:'BB 直接推，拿 99 和拿 33 看到的範圍差在哪？',explains:['bubble-hunt-nines','late-prize-threes'],paragraphs:[
      '剩 152 人，BB 只有約 0.84% 直接推。這個範圍有多窄？還沒看 BTN 的底牌，光是 33 就有約 4.09 組，99 約 3.19 組。',
      '你拿 99，對手只剩最後兩張 9 能配成對子。這唯一一組乘上全下率 53.13%，只剩約 0.53 組。你領先的 4.09 組 33 卻都還在。換成你拿 33，就只剩約 0.68 組同點數的 33，對手的 99 仍有約 3.19 組。BTN 拿 99 每次都跟，33 每次都棄。',
      '剩 100 人，BB 加到 8bb 約 14.5%，推到 32bb 只有約 3.1%。BTN 的 33 面對前者，推比棄牌高約 0.002，平跟卻低約 0.096。遇到後者，33 已經不能讓對手棄牌，就直接放棄。',
    ],range:{label:'BB 直接推到 32bb，BTN 哪些口袋對願意跟注？',ids:['k11943-BTN-BB3-jam','k10208-BTN-BB3-jam'],labels:['152 人','100 人'],hand:'99',after:1}},
    {title:'最後兩桌，為什麼 BB 的 77 更願意加到 8bb？',explains:['endgame-table-two-pairs','endgame-table-catch-six'],paragraphs:[
      '先站在 BTN 這邊看。拿 66，最後三桌遇到全下還有約 68% 跟，兩桌時只剩約 9%。面對 8bb，補 6bb 平跟在兩個階段都比棄牌多至少 0.20 獎金 EV。看到 66 少跟注全下，不能連 8bb 也跟著棄。',
      'BB 推的 33 從約六組減到四組，99 約從 0.64 組增到 1.88 組，但 77 也從六組減到約 1.5 組。前兩個變化對 66 不利，第三個卻有利。合起來看，66 跟注全下的獎金 EV 從略高於棄牌到低約 0.04。',
      '再換到 BB。最後三桌，77 幾乎每次推，有機會讓 66 跟滿。最後兩桌，想向 66 拿價值，改加到 8bb 就能讓它每次跟。這時 77 約四分之三加到 8bb，剩下四分之一直接推。兩個尺寸只差約 0.001 獎金 EV，不需要硬背比例。',
    ],range:{label:'BB 直接推到有效 32bb，BTN 要再補 30bb',ids:pairs,labels:['24 人','16 人'],hand:'66',after:0},
    chart:evidence('endgame-table-catch-six',1,'BTN 拿 66，跟到 8bb 或跟注全下相對棄牌的獎金 EV','同樣的 66，補 6bb 和補 30bb 是不同的決定。',1)},
    {title:'KTs 和 QJs，哪一手中對比較少輸踢腳？',explains:['late-prize-king-call','early-prize-suited-jack'],paragraphs:[
      '剩 50 人時，BTN 的 KTs 面對 BB 全下幾乎每次跟，QJs 卻幾乎都棄牌。對上 BB 的 55 或 88，兩手估計都有接近五成 equity。碰到 AJo，QJs 中 J 還輸，估計約 31%，KTs 卻約 41%。',
      '再往前看剩 500 人，BTN 面對同樣的全下，QJs 跟不到 1%，JTs 卻有約 32% 跟。碰到大盲的 KQo，QJs 只剩約 30% equity，JTs 卻還有約 39%。對手多推大踢腳的 Qx，拿 JTs 中一對有時比拿 QJs 更好贏。這時 JTs 跟注也比棄牌少約 0.01 獎金 EV，別只憑三成跟注就當成穩定能跟。',
    ],range:{label:'BB 推到 32bb，換一張踢腳，BTN 有多常跟？',ids:['k9477-BTN-BB3-jam','k11535-BTN-BB3-jam'],labels:['50 人','500 人'],hand:'QJs',after:0}},
    {title:'兩盲都能淘汰 BTN，開池前就要先算進去',explains:['ko-final-close'],paragraphs:[
      '再回到決賽桌，兩盲仍然比 BTN 深。一般賽 BTN 開到 2bb 約 43%，PKO 只有約 39%。這桌 BTN 和任何一個盲位打光，贏了都拿不到賞金，輸了卻會出局。',
      '拿 22 開池比棄牌少約 0.008 獎金 EV，換成 44 則多約 0.030。遇到 BB 加到 8bb，BTN 雖然有位置，後手卻只剩約 1.37 倍底池。指望翻牌中暗三條才繼續，能贏的籌碼有限。要把小對子開進去，得連沒中暗三條的底池也有機會贏。',
    ],range:{label:'決賽桌 BTN 32bb，兩盲都是更深的對手',ids:['t17657-BTN','k17138-BTN'],labels:['一般賽','PKO'],hand:'22',after:0}},
  ],
  rule:'BTN 比兩盲短，遇到 8bb 先算平跟後的 SPR，再找哪些牌希望對手保留高牌、哪些牌希望直接打掉它們。BB 先推滿，改看真正推牌裡的大 Ax 和口袋對。能 4bet jam 的牌，不一定能拿來跟注全下。',
};
