import {comparison} from '../../lesson-comparison.js';
import {actionsTable,evidence,handsTable,lesson,range,share,stages} from './comparison.js';

const unit='core-icm-open';
const even=['od-7979','od-9648','od-10237','od-11594','od-11564'];
const early=even.map(p=>p+'-UTG-UTG+1');
const seats=['od-11564-UTG-HJ','od-11564-UTG-CO','od-11564-UTG-BTN'];

const left=lesson(unit,'approach-even-early-queen',['approach-even-early-ace-king','approach-even-early-sixes','approach-even-early-connectors'],'od-9648-UTG-UTG+1','KsQd',{
  title:'30bb 面對 UTG，從 UTG+1 到 BTN，哪些牌可以開始平跟？',
  intro:'千人一般賽，八人都是 30bb，UTG 開到 2bb。剩 250 人時，坐在他左邊的 UTG+1 平跟不到 0.2%，KQo 幾乎每次都加到 5bb。到了剩 152 人，KQo 幾乎全棄，KQs 卻每次都跟。要知道哪些牌能跟，先看身後還有幾個人可以再加注。',
  evidence:['i25-UTG','i15-UTG'],
  sections:[
    {title:'剩 25%，連 KQs 都很少平跟',paragraphs:[
      '打 Chip EV，UTG+1 約 44 組牌會平跟，到了剩 25% 只剩約 1.6 組。後面還有六個人，有人 squeeze，剛才跟的 2bb 就可能被迫放棄。再加上 UTG 原本開池就很緊，能靠平跟賺錢的牌更少。',
      'KQo 拿來 3bet，可以同時減少對方的 KK、QQ、AK 和 AQ。扣掉自己兩張底牌後，KQo 對 UTG 開池約有 45% equity，碰到 AK、AQ 卻只剩 25%。拿這種容易被大踢腳壓制的牌 3bet，能讓對手棄牌、直接贏下底池就很有價值。',
      'KQs 也有同樣的阻擋牌，平跟卻多了同花潛力。KQo 平跟比棄牌少約 0.066 GTOW EV，加到 5bb 則接近打平。KQs 平跟、加注和棄牌三者相差不到 0.001。別因為 KQo 加得多，就認為它本身比 KQs 更適合繼續。',
    ],range:range('UTG+1 面對 UTG，先對照 KQo 和 KQs',early,stages,'KQo')},
    {title:'剩 18%，UTG+1 增加平跟，3bet 更極化',paragraphs:[
      'UTG+1 平跟回到約 31 組，KQs 每次都跟，KQo 只剩約 23% 加到 5bb。最小加注和 3bet 的尺寸都沒變，改變的是裡面用了哪些牌。',
      '把 3bet 細分。從剩 250 人到 180 人，TT 以上從約 26 組降到 16 組，A2 到 A9 卻從約 17 組升到 24 組。中間有攤牌價值的牌可以留在平跟，另一端多用 A 去減少對手能回擊的強牌。判斷範圍有沒有變得更極化，兩邊都要看。',
    ],chart:evidence('approach-even-early-queen',4,'固定加到 5bb，UTG+1 的大對子和小 A 各有幾組？',
      '小 A 包含同花與不同花。按每手實際加到 5bb 的頻率計算。')},
    {title:'同一手 AKo，坐在 HJ 和 BTN 會想做不同的事',paragraphs:[
      '剩 152 人，HJ 有約 92% 的 AKo 直接推，CO 也約 91%。BTN 卻約七成平跟。BTN 身後只剩兩個盲位，即使兩盲都跟注，BTN 翻後每一街都有位置。AKo 可以比較放心讓 UTG 的 AQ、AJ 留在底池裡。',
      'HJ 還要過四個人，直接推能讓他們一次決定是否打光。拿 AK 又同時擋住 AA、KK，遇到後面有人真的拿到這兩手的機會減少。不過 HJ 的 AKo 推和加到 6bb 只差約 0.0002 GTOW EV，這點差距可能只是收斂誤差。AKs 同樣兩個選擇，推卻少約 0.063，幾乎都加到 6bb。',
      '口袋對也有這個方向。HJ 的 66 約四分之一跟，CO 跟約七成，到了 BTN 全跟。77 在 CO 就幾乎都跟了。位置往後，先找出哪些中等牌力的牌終於可以不用靠全下保護。',
    ],range:range('剩 152 人，固定 UTG 開到 2bb，換回應的位置',seats,['HJ','CO','BTN'],'AKo')},
    {title:'移到 BTN 後，哪些同花連張開始平跟？',explains:['approach-even-early-connectors'],paragraphs:[
      'BTN 的 T9s 從剩 180 人完全不跟，到剩 160 人跟約九成。剩 152 人，98s、76s、65s、54s 各有四到五成跟注，87s 卻不到一成。對 UTG 開池的估計 equity，這五手其實都在 35% 到 37% 左右。',
      '小連張中順子也有被壓制的風險。例如 87s 在 9、T、J 湊出順子時，UTG 有 KQ 能做更大順子。76s 在 8、9、T 湊成順子，UTG 能拿到的 QJ、J7 組合就少很多。但這只解釋部分風險，98s 在 T、J、Q 同樣得擔心 AK，還是比 87s 常跟。',
      '從 98s 到 54s，這五手平跟和棄牌最多只差約 0.001 GTOW EV。T9s 平跟卻比棄牌多約 0.013。實戰上，先記得換到 BTN 才有機會平跟這一段同花連張，不必特別把 87s 排除。',
    ],comparison:handsTable('剩 152 人，同花連張在三個位置有多常平跟？',seats,['HJ','CO','BTN'],
      ['T9s','98s','87s','76s','65s'],'call','HJ 和 CO 的平跟範圍裡幾乎還沒有這些牌。')},
  ],
  rule:'前位面對前位，先看哪些牌平跟有利可圖。後面還有很多人，沒辦法平跟的兩張大牌可以靠阻擋牌 3bet。位置往後移，先把有攤牌價值的中對子和 suited broadway 放回平跟範圍，再看同花連張的邊界。',
});

const nearby=['od-11617-UTG-UTG+1','od-11617-UTG-HJ','od-11617-UTG-CO','od-11617-UTG-BTN'];
const nearbyLabels=['UTG+1','HJ','CO','BTN'];

const jacks=lesson(unit,'approach-near-early-jacks',['approach-near-early-king','approach-near-early-queens','approach-near-early-button','approach-patterns-cover'],
  nearby[0],'JsJd',{
  title:'碼量比 UTG 深，為什麼 26bb 的 JJ 還會考慮棄牌？',
  intro:'千人賽剩 152 人，全桌最短的 UTG 有 22bb，開到 2bb。你在 UTG+1 有 26bb，拿到 JJ。跟 UTG 打光，就算輸了也還有 4bb。可是原解裡這手 JJ 超過一半直接棄牌。看看桌上還有誰沒動，就知道只比較你和開池者會漏掉什麼。',
  sections:[
    {title:'輸給 UTG 剩 4bb，身後卻有五家能讓你出局',explains:['approach-near-early-jacks'],paragraphs:[
      '你身後是 LJ 28bb、HJ 38bb、CO 24bb、BTN 32bb、SB 36bb 和 BB 34bb。除了 CO，其他五個人都能淘汰你。你對 UTG 打光，風險溢價約 7.5%，對 HJ 就變成約 14.5%。',
      '同時 UTG 自己也比平常開得緊。JJ 對他整段開池範圍，從 Chip EV 估計有約 64% equity，降到剩 152 人約 57%。這個數字沒有把後面再進來的玩家算進去，也沒有把打光的代價算進去。',
      '這時 JJ 跟注和加到 5bb 相對棄牌都只多不到 0.001 GTOW EV，直接推卻少約 0.294。棄牌雖然占 56%，更值得注意的是哪一個選擇真的會讓你少賺很多。',
    ],chart:evidence('approach-near-early-jacks',4,'UTG+1 面對 UTG，JJ 的三個選擇各比棄牌多多少？',
      '再加上 TT 和 QQ 的 3bet，看看同一個尺寸的價值在哪裡拉開。',1)},
    {title:'換成 HJ，身後沒有一個人能讓你出局',explains:['approach-near-early-queens'],paragraphs:[
      '同一桌改坐 38bb 的 HJ，JJ 約 83% 加到 4.5bb，剩下幾乎都跟。這一次不只 UTG 比你短，後面四家也沒有一個人能讓你在這手出局。',
      'HJ 拿 K2s 約 83% 加到 4.5bb，KJs 卻約四分之三平跟。K2s 有一張 K 能擋住 KK、AK，但平跟後兩家都中一對 K，已經沒有踢腳更差的 Kx 能讓你拿價值。KJs 平跟還有機會利用位置打翻牌，沒必要把每手有 K 的牌都拿來 3bet。',
      '換到 CO，24bb 仍比 UTG 多 2bb，身後三家卻都比自己深。JJ 約 62% 平跟，連 QQ 都約 66% 平跟。不能只看開池的人比你短，就把 HJ 的加注範圍整段搬過來。',
    ],range:range('剩 152 人，UTG 22bb 開池，沿著四個位置看 JJ',nearby,nearbyLabels,'JJ')},
    {title:'為什麼 KQo 到了 CO 反而更常棄？',paragraphs:[
      'CO 面對 UTG，剩 250 人時 KQo 幾乎每次都 3bet，剩 152 人卻約九成棄牌。想知道 UTG 少開了哪些牌，先挑 KJ、KT、K9、QJ、QT、Q9 來看，同花和不同花都算。兩家都只中一對 K 或 Q 時，你有機會靠踢腳贏這些牌。',
      '拿掉手上的 KQo，再乘上每手牌的開池頻率。這六種牌合計從約 36 組減到 10 組，AK、AQ 卻一直都有 24 組。你中頂對能向更弱的牌收費的機會變少了，反而更容易輸給更好的踢腳，反向隱含賠率也就更值得留意。加上 CO 輸給 UTG 只剩 2bb，兩人打光時 CO 的風險溢價從約 7.4% 升到 10.4%。兩邊的變化都讓 KQo 更難玩。',
    ],range:range('固定 CO 24bb 面對 UTG，哪些 offsuit broadway 開始棄牌？',
      ['od-8011-UTG-CO','od-9765-UTG-CO','od-10246-UTG-CO','od-11623-UTG-CO',nearby[2]],stages,'KQo'),
      chart:evidence('approach-patterns-cover',1,'CO 拿 KQo，UTG 開到 2bb 的牌裡，哪一群少得最多？',
        '較小踢腳只計入 KJ、KT、K9、QJ、QT、Q9。這是開池時的組數，還沒考慮 UTG 面對 3bet 會不會跟。')},
    {title:'到 BTN，QJs 又有平跟的理由',explains:['approach-near-early-button'],paragraphs:[
      '剩 160 人，BTN 拿 QJs 約 6% 平跟。剩 152 人卻超過九成。UTG 整體開得更緊，照理說不利於 QJs。但看原本最擔心的 KQ、AQ、KJ、AJ，扣掉自己的牌，這四種牌從約 39 組降到 29 組。UTG 開池的牌也從約 128 組降到 109 組，算下來這四種牌的占比從 31% 降到 27%。雖然 UTG 開得更緊，QJs 反而比較少遇到這些踢腳更大的牌。',
      '所以不能只看「UTG 變緊」四個字。對 KQo 而言，少的是自己想遇到的牌。對 QJs，有一部分少掉的反而是最容易讓自己多跟一兩次的牌。再加上 BTN 後面只剩兩盲，平跟的代價和前面的 CO、UTG+1 都不同。',
    ],comparison:handsTable('剩 152 人，UTG 22bb 開池，這四個位置會平跟多少？',nearby,nearbyLabels,
      ['JJ','QQ','KJs','QJs','99'],'call','每個位置都從中間玩家已經棄牌開始。平跟少的部分也可能改成 3bet。')},
  ],
  rule:'碼量比開池者深，還要再看身後有幾個人能讓你出局。再看對方縮緊時少掉的是被你壓制的牌，還是原本壓制你的牌。相同的開池率變化，對兩手牌可以有不同影響。',
});

const spread=['od-11601-UTG-UTG+1','od-11601-UTG-LJ','od-11601-UTG-HJ','od-11601-UTG-BTN','cold-11601-UTG-SB'];
const spreadLabel=['UTG+1','LJ','HJ','BTN','SB'];

const deep=lesson(unit,'approach-far-early-cover',['@approach-far-early-cover'],'od-11601-UTG-UTG+1','KsJs',{
  title:'UTG 45bb 開池，KJs 在 BTN 全下，換到 10bb 的 SB 卻全棄？',
  intro:'千人賽剩 152 人。UTG 有 45bb，開到 2bb。身後依序有 50、35、25、40、20、10、15bb。同一手 KJs，有人適合平跟，有人 3bet，有人全下，還有人會直接棄牌。先固定開池者，看哪些位置加注後還有棄牌的餘地。',
  sections:[
    {title:'從 UTG+1 換到 LJ，誰能讓誰出局也跟著改變',paragraphs:[
      'UTG+1 有 50bb，KJs 約 92% 加到 6bb。換成 LJ 35bb，約 96% 只跟。UTG+1 輸給 UTG 仍剩 5bb，而且身後沒有人比自己深。LJ 除了輸給 UTG 會出局，身後還有一個 CO 40bb。',
      '這個差別在剩 160 人時就已經看得到。UTG+1 對 UTG 打光的風險溢價約 8.1%，換 LJ 卻要約 13.5%。反過來，UTG 對 UTG+1 要約 12.5%，對 LJ 只要 5.8%。對開池的人來說，同樣被加注，面對的壓力剛好反過來。',
      'KJs 既能擋到 KK、AK、JJ，也有同花和順子的潛力。加注能讓對手多棄牌時，阻擋牌更有用。加注後碰到對方再推代價很高，這手牌也有足夠的翻後價值可以留在平跟。',
    ],range:range('同一個 UTG 開池，先看 KJs 在五個位置怎麼分配',spread,spreadLabel,'KJs')},
    {title:'HJ 有 25bb，為什麼又加回來了？',explains:['approach-far-early-nines'],paragraphs:[
      'HJ 的 KJs 幾乎都加到 5bb。再往下看，整段範圍平跟只剩約 0.45%，加到 5bb 接近 7%。跟 LJ 相比，平跟後能利用位置去贏的籌碼變少，還有 CO、BTN 和兩個短碼盲位能再加注。',
      '99 是個好例子。HJ 拿 99 有約 63% 加到 5bb，但也有約 27% 棄牌。扣掉手上的 99，UTG 開池範圍約一半是兩張都比 9 大的牌。換成 TT 只有約三分之一。99 雖然有保護的需要，卻也很難在對手願意把底池打大時繼續。',
    ],comparison:actionsTable('UTG 45bb 最小加注，五個位置的整體回應',spread,spreadLabel,
      [['平跟','call'],['3bet','raise'],['全下','jam'],['棄牌','fold']],
      '由左到右分別是 50、35、25、20、10bb。每一欄都是其他人已經棄牌才輪到自己。')},
    {title:'CO 有 40bb，能把同花連張整段拿來平跟嗎？',paragraphs:[
      '再往後移到 CO，身後三家最多只有 20bb。把賽程往前拉到剩 160 人，UTG 一樣開到 2bb。CO 的 76s、98s 都有九成以上平跟，夾在中間的 87s 卻只跟約 19%。三手對 UTG 開池範圍的單挑勝率都介於 37% 到 38%，光看這個數字排不出順序。',
      '有人會想到反向隱含賠率。拿 87s 翻出 J♠️T🔷9❤️，UTG 還有十六組 KQ 能贏你。但拿 98s 翻出 Q♠️J🔷T❤️，對手光是 AK 和 K9s 就有十九組更大的順子。只挑一種翻牌，解釋不了為什麼 98s 反而常跟。到了剩 152 人，87s 也已經約 47% 平跟，跟或棄只差約 0.0002 GTOW EV。'
    ],range:range('CO 拿 76s、87s 和 98s，對照兩次面對 UTG 的決定',['od-11588-UTG-CO','od-11601-UTG-CO'],['160 人','152 人'],'87s')},
    {title:'BTN 剩 20bb，連 AK 都要拆成兩種尺寸',explains:['approach-far-early-ace-king'],paragraphs:[
      'BTN 的平跟也只有約 0.4%，但現在直接推的比例超過 4%。KJs 約 96% 全下。後面只剩兩個更短的盲位，自己加到 5bb 也已經放進四分之一的籌碼。直接全下，面對 UTG 或兩盲就不需要再決定要不要跟注全下。',
      '看 AK。AKo 每次都推，AKs 卻每次加到 5bb。兩手都能擋住 AA、KK，但被跟以後 AKs 能在更多牌面繼續。比方說翻牌兩張黑桃，自己有兩張黑桃，轉河至少補一張的機會約 35%。只有一張黑桃，要連續兩張都發黑桃，約 4%。',
      '那 KJs 呢？同樣能做同花，但假如遇到 AJ、KQ 平跟，兩家都中一對時，KJs 比 AKs 更容易被大踢腳壓制。先看踢腳，再看同花能不能讓看翻牌這條路變得更好。',
    ],comparison:handsTable('拿到這手牌時，從 HJ 換到 BTN 再換到 SB，有多常全下？',spread.slice(2),['HJ 25bb','BTN 20bb','SB 10bb'],
      ['AKs','AKo','KJs','KQo','99','ATo'],'jam','只算推到有效籌碼的 3bet，不含較小的加注。')},
    {title:'只剩 10bb，為什麼還能推 KQo，卻棄掉 ATo？',paragraphs:[
      '剩 152 人，SB 的 KJs 幾乎全部棄牌，KQo 卻還有約 77% 推，ATo 則幾乎都棄。UTG 面對 SB 的全下，扣掉 ATo 後估計會跟約 38.5%，扣掉 KQo 後約 36.9%。拿 A 不一定擋到更多會跟注的牌，要看另一張牌也拿走了什麼。',
      '這時 UTG 有 45bb，SB 只有 10bb。UTG 跟輸仍有 35bb，和面對 BTN 20bb 時的代價不同。短到很難平跟，又碰上能負擔跟注的開池者，就不能一路把 BTN 的全下範圍往下擴。',
    ],range:range('固定 SB 10bb，面對 UTG 開池的回應',['cold-8026-UTG-SB','cold-9572-UTG-SB','od-9524-UTG-SB','cold-11588-UTG-SB','cold-11601-UTG-SB'],stages,'KQo')},
  ],
  rule:'先看平跟能保留多少翻後空間，再看自己加完注還有沒有棄牌的餘地。最後把座位換到開池者，算他跟輸會剩多少。你越短，他跟注的代價也越低，能推的牌未必越來越多。',
});

const plus=lesson(unit,'approach-plus-co',['approach-plus-lj','approach-plus-hj','approach-lojack-hijack','approach-lojack-cutoff','approach-patterns-shape','approach-boundaries-aq'],'od-11601-UTG+1-CO','AsJd',{
  title:'AJo 遇到 UTG+1，哪一桌能平跟？先數他還開多少小 A',
  intro:'千人賽剩 152 人，UTG+1 開到 2bb，輪到 CO，手裡是 AJo。三桌的不同只在碼量分布和可用尺寸，這一手平跟的獎金 EV 卻從負的 0.09 到正的 0.084。要決定 AJ 在這裡算不算一手好牌，可以先數一數對手還有多少被你壓制的 A。',
  sections:[
    {title:'先看開池者，扣掉自己手裡的 A 和 J',paragraphs:[
      '第一桌 UTG+1 26bb、CO 24bb。拿掉 AJo 之後，UTG+1 開池範圍裡從 A2 到 AT 只剩約 22 組。第二桌對稱碼量 30bb，約 47 組。第三桌 UTG+1 有 50bb、CO 有 40bb，小 A 卻足足有 108 組。',
      'AJo 對這三段開池範圍，估計 equity 依序約 48%、54%、59%。對上 26bb 那一桌，翻牌中一對 A，遇到對手一路下注，要特別小心反向隱含賠率。換到第三桌，UTG+1 連 A2o、A3o 都幾乎每次開池。雙方都中一對 A 時，AJo 向較小踢腳拿價值的機會就多得多。',
    ],range:range('同樣剩 152 人，UTG+1 最小加注裡有多少小 A？',['t11617-UTG+1','i15-UTG+1','t11601-UTG+1'],['26bb','全桌 30bb','50bb'],'A8o')},
    {title:'面對 UTG+1，同一手 AJo 在 CO 的決定怎麼變？',paragraphs:[
      '第一桌，CO 24bb 平跟少約 0.090 GTOW EV，AJo 幾乎每次都棄牌。同花的 AJs 還能平跟約 93%。除了開池者較緊，身後的 BTN、SB、BB 分別有 32、36、34bb，三家都能讓 CO 出局。',
      '第二桌，30bb 的 AJo 約 39% 平跟、61% 加到 6.5bb，這兩個選擇只差不到 0.0001 GTOW EV。第三桌，CO 40bb 幾乎每次都平跟，比棄牌多約 0.084。這次身後三家只剩 20、10、15bb，沒有人能單獨淘汰你。',
      '所以從第一桌到第三桌，平跟的價值確實提高了。至於第三桌平跟和加到 8bb，差距也只有約 0.001，不能從平跟頻率接近百分之百，推論 3bet 會少賺很多。',
    ],range:range('固定 CO 面對 UTG+1 最小加注，沿著不同花 A 找平跟邊界',['od-11617-UTG+1-CO','od-11564-UTG+1-CO','od-11601-UTG+1-CO'],['CO 24bb','全桌 30bb','CO 40bb'],'AJo')},
    {title:'換成 LJ 開池，哪些 Ax 值得留下來看翻牌？',paragraphs:[
      '第三桌 CO 能靠平跟保留 UTG+1 的小 A，翻後又有位置。現在沿著同一個思路，試著找出比 AJo 更小的不同花 A，哪些也能平跟。',
      '同一桌換成 LJ 35bb 開到 2bb。A9o 也幾乎全部平跟，A4o 卻幾乎全部加到 6.5bb。拿 A4o 跟下去，兩人都中 A 時最容易輸給較大踢腳。拿它 3bet，至少可以減少對方拿到 AA、AK 的機會，還能先打掉一批有機會反超的牌。',
      '看平跟減掉加注的 EV，A4o 少約 0.014，A9o 多約 0.012，ATo 又多到約 0.042 GTOW EV。三手都有一張 A。越能靠踢腳向對方拿價值，平跟就越有吸引力。',
    ],range:range('CO 40bb 面對前面兩位，從 A4o 往上看到 AJo',['od-11601-UTG+1-CO','od-11601-LJ-CO'],['UTG+1 開','LJ 開'],'AJo')},
    {title:'換成 KJ，保留平跟的理由可能來自同花',paragraphs:[
      '回到第一桌，改坐 38bb 的 HJ，前面 28bb 的 LJ 開到 2bb。KJo 幾乎全部加到 5bb，KJs 卻幾乎每次都跟。KJo 平跟比棄牌少約 0.032，加注多約 0.005。KJs 兩個選擇都賺，平跟還多約 0.004 GTOW EV。',
      '再換到 36bb 的 SB，碰到 UTG+1 開池，AQs 全跟、AQo 約七成加到 5bb。兩手都能壓制對方較小的 A 和 Q，遇到 AK 時，AQs 多了同花這條贏法。把同花和不同花放在一起比較，就能看出拿哪一手 3bet，放棄平跟的代價比較低。',
    ],range:range('兩種有碼量優勢的防守，沿對角線比較同花和不同花',['od-11617-LJ-HJ','od-11617-UTG+1-SB'],['HJ 對 LJ','SB 對 UTG+1'],'KJo')},
    {title:'同樣約 9% 的 3bet，內容可能早就換了',explains:['approach-patterns-shape','approach-plus-lj','approach-plus-hj'],
      paragraphs:[
      '固定 SB 36bb 面對 LJ 開到 2bb。Chip EV 約 8.6% 加到 7bb，剩 152 人約 9.1%。可是 TT 從約 97% 加注變成約 98% 平跟。A2s 則從約九成平跟，變成幾乎每次都加到 7bb。',
      '這段 3bet 少了一批中強對子，多了小同花 A，形狀變得更極化。再看 A5s，卻幾乎每次都跟，這桌加到 7bb 比平跟低約 0.015 GTOW EV。小 A 能擋牌是共通點，個別踢腳在平跟時值多少仍然不同。',
      '再把第一桌換到剩 250 人。HJ 拿 A9s 對 UTG 約 98% 加到 5.5bb，對 UTG+1 卻幾乎不加，換成 A8s 約八成加注。扣掉手上的牌，UTG+1 開到 2bb 的 A9o、K9s、Q9s、J9s 和 T9s，拿 A9s 時約剩十六組，拿 A8s 還有約二十二組。如果這些牌會棄，手上那張 9 也擋掉了想讓對手棄的牌。實際會棄多少，還得看對手的回應。',
    ],chart:evidence('approach-patterns-shape',1,'SB 面對 LJ，同樣加到 7bb，有多少組中對和小同花 A？',
      '依各手的加注頻率計算組合。把 99 到 JJ 和 A2s 到 A5s 分開看，比只比較總加注率更容易看出變化。')},
  ],
  rule:'想決定同一組 Ax 該平跟還是 3bet，先數對方較小踢腳還有多少。平跟能向較弱的 Ax 拿價值，又能利用位置或同花潛力，就不必急著用 3bet 打掉這些牌。另一手同樣能擋住 AA、AK，平跟卻不太賺，往往更適合拿來 3bet。',
});

const opener=['od-11601-UTG-BTN','od-11601-UTG+1-BTN','od-11601-LJ-BTN','od-11601-HJ-BTN'];
const openers=['UTG','UTG+1','LJ','HJ'];

const cutoff=lesson(unit,'approach-hijack-cutoff',['approach-patterns-jam','approach-plus-button','approach-lojack-button','approach-hijack-button','approach-boundaries-fives','field-defence-suited-king'],
  'od-11601-HJ-CO','KsJs',{
  title:'有效籌碼只差 1bb，KJs 一桌 3bet jam，另一桌為什麼只加到 5bb？',
  intro:'千人賽剩 152 人，HJ 開到 2bb，CO 有 KJs。第一桌 HJ 38bb、CO 24bb。第二桌 HJ 25bb、CO 40bb。打光最多只差 1bb，KJs 對第一桌開池範圍的估計 equity 還比較高，偏偏是第二桌才願意直接推。先看兩桌各是誰輸了會出局。',
  sections:[
    {title:'同樣是有效籌碼 24、25bb，兩人承擔的風險剛好相反',paragraphs:[
      '第一桌 CO 跟 HJ 打光，CO 的風險溢價約 14.9%，HJ 只有 3.5%。第二桌反過來，CO 約 3.4%，HJ 約 14.8%。第一桌的 HJ 跟輸仍有 14bb，第二桌跟輸就出局。CO 的全下要打掉對方手裡的牌，兩桌的難度不一樣。',
      'KJs 對第一桌 HJ 的開池範圍估計約 54% equity，卻約 99% 只加到 5bb。第二桌對開池估計只有約 49%，反而每次都加到 25bb。這個尺寸可以讓 HJ 手裡不少領先 K high 的牌面臨要不要打光的決定。',
    ],range:range('剩 152 人，CO 面對 HJ 開池，兩桌都看 KJs',['od-11617-HJ-CO','od-11601-HJ-CO'],['CO 24bb','CO 40bb'],'KJs')},
    {title:'能全下了，為什麼推 44，卻拿 88 平跟？',explains:['approach-patterns-jam'],paragraphs:[
      '第二桌看同一個決策，44 約 96% 推到 25bb，88 約 97% 平跟。88 對 HJ 開池範圍估計約 56% equity，44 只有約 49%。平跟的時候，88 還能領先 55 到 77，44 卻比較需要讓這些牌或兩張高牌棄掉。',
      '這一步也能看出單看全下率的問題。Chip EV 時 CO 直接推約 4.9%，剩 152 人約 5%。兩段全下範圍重疊只有約 23 組，各自退出和新增的牌都超過 40 組。44 全下比次佳選擇只多約 0.0003 GTOW EV，AKo 全下卻比最佳選擇少約 0.112。',
    ],chart:evidence('approach-patterns-jam',4,'CO 40bb 面對 HJ 25bb，直接推比其他最佳打法多多少？',
      '正值代表推較好。44 接近打平，不能從九成以上的全下頻率推論它比每個替代打法都好很多。')},
    {title:'換成對稱碼量，KQo 和 KQs 要一起加到 5bb 嗎？',paragraphs:[
      '同樣是 HJ 開到 2bb，CO 做決定。換成剩 180 人，八家各有 30bb。CO 拿 KQo 每次都加到 5bb，KQs 卻有約 94% 平跟。兩手擋到一樣多的 KK、QQ 和 AK。只用阻擋效應解釋，很難說明為什麼兩手差這麼多。',
      'KQs 對 HJ 整段開池有約 52% equity，KQo 約 50%。有位置又有機會做成強同花，KQs 保留平跟的價值更高。直接看加到 5bb 比平跟多賺多少，KQo 多約 0.050 獎金 EV，KQs 卻少約 0.003。',
      '再把 KQo 往後移到 BTN，兩個行動的差距縮到約 0.001。這時候平跟後只剩兩個盲位能再加注。CO 的 KQo 比較需要主動加注，不能推論連 BTN 都該放棄平跟。',
    ],range:range('剩 180 人，30bb 對稱碼量，面對 HJ 時比較兩種 KQ',['od-10237-HJ-CO','od-10237-HJ-BTN'],['CO','BTN'],'KQo')},
    {title:'再往後一位，BTN 20bb 的全下靠什麼賺？',paragraphs:[
      '回到剩 152 人的第二桌。BTN 只有 20bb，以下四個位置的玩家都比 BTN 深。UTG 45bb 開池，QJs 幾乎不推。換 UTG+1 有 50bb，QJs 卻約 97% 推。換成 LJ 35bb 或 HJ 25bb，也都超過九成會推。',
      '先比較前兩位。UTG 整體只開約 25%，UTG+1 能開到約 35%。QJs 對兩段範圍的單挑 equity 估計從約 44% 升到 47%。對手多開一百多組，裡面有不少自己領先或能打掉的牌。換成 QTs，對 UTG+1 的 equity 又低一些，仍然幾乎全棄，到了 HJ 才常推。',
      'AJo 剛好是另一種變化。對 LJ 約 97% 推，換成 HJ 卻只剩約 13%，超過一半平跟。HJ 有不少比較弱的不同花 A，AJo 能保留這些被壓制的牌。遇到較晚位置，不需要把原本會推的每一手牌都繼續推下去。',
    ],range:range('固定 BTN 20bb，開池者從 UTG 換到 HJ',opener,openers,'QJs')},
    {title:'找邊界時，留意擋住的是跟注還是棄牌',explains:['approach-hijack-button','approach-boundaries-fives'],
      paragraphs:[
      '同一桌對 HJ，BTN 的 55 約九成推，77 卻不到兩成。77 對整段開池當然有較好的攤牌價值，問題在於能不能靠平跟留下小對子，以及推了以後對方拿什麼跟。不能直接按對上開池範圍的 equity 高低排出全下順序。',
      '換回第一桌，BTN 32bb 面對 HJ 38bb，K3s 約 93% 加到 6bb，K2s、K4s 卻都不到 2%。三手都把 QQ 以上和 AK 減到同樣的 27 組。可是除了那張 K，2、3、4 還分別拿走約 1、5、9 組其他開池牌。不過光靠這些組合數，還看不出對手原本會拿什麼繼續。K3s 加到 6bb 跟棄牌只差約 0.0002 GTOW EV，可能只是收斂誤差，不需要硬記唯獨 K3s 要 3bet。',
    ],comparison:handsTable('BTN 20bb 面對四個開池位置，哪些牌願意全下？',opener,openers,['QJs','QTs','AJo','55','77'],'jam',
      '同樣 20bb，四個對手都能讓 BTN 出局。不能把這張表當成 CO 40bb 的全下範圍。')},
  ],
  rule:'遇到有效籌碼差不多的兩桌，先比輸了還剩多少，再看打得掉哪些更好的牌。當位置從 CO 換到 BTN，自己從能施壓變成可能出局，中對子和 suited broadway 適不適合全下，也要重新評估。',
});

const four='iv-11601-UTG+1-SB-R4';
const ten='fu-11601-UTG+1-BB';
const vsFour=four+'-F',vsTen='fu-11601-UTG+1-back';
const shallow=lesson(unit,'approach-lojack-small',['approach-plus-small','approach-hijack-small','approach-far-late-pairs','approach-far-late-jack','approach-far-late-ace'],
  'od-11588-LJ-SB','As9d',{
  title:'SB 只剩 10bb，怎麼讀懂加到 4bb、9.9bb 和直接全下？',
  evidence:[four+'-R15','iv-11601-UTG+1-SB-R10-R15'],
  intro:'千人賽剩 160 人，SB 10bb、BB 15bb，前面是 LJ 35bb 開到 2bb。大部分人會先想推還是棄。看原解，SB 約 9% 推到 10bb。到了剩 152 人竟然變成約 10%。同樣剩 10bb，怎麼越接近錢圈還推得更多？',
  sections:[
    {title:'先把 9.9bb 放回原來的比較',paragraphs:[
      '剩 160 人，SB 還有約 4.2% 加到 9.9bb。這兩個尺寸合計約 13.5%。剩 152 人，解裡只剩 4bb 和 10bb，直接推約 10.3%。如果想知道 SB 有多常把幾乎全部籌碼放進去，實際上是變少了。',
      '拿 A9o 最明顯。剩 160 人，約三成加到 9.9bb，七成直接推，兩個選擇都比棄牌多約 0.045 GTOW EV。剩 152 人，A9o 約九成棄牌，剩下加到 4bb。推 10bb 反而少約 0.094。踢腳只大一級的 ATo，全下卻比棄牌多約 0.120。',
      '要注意，合併只是為了看有多常投入至少 9.9bb。如果還要查 BB 或 LJ 能不能再加注，就得把這兩個尺寸拆開。',
    ],range:range('固定 SB 10bb 面對 LJ 開池，先找 A9o',['od-11588-LJ-SB','od-11601-LJ-SB'],['剩 16%','剩 15.2%'],'A9o')},
    {title:'3bet 到 4bb，為什麼反而更常看到 AA？',paragraphs:[
      '把開池者換成 UTG+1。剩 160 人時，AA 約 57% 加到 9.9bb，其餘幾乎都推 10bb。剩 152 人卻幾乎每次只加到 4bb。這次還剩 6bb，BB 或 UTG+1 再推，你得選擇要不要拿剩下的籌碼跟注。',
      '剩 152 人，SB 整體只有約 0.96% 加到 4bb，合計約 12.7 組。AA 接近六組，A9o、A8o、A9s 各有約一組。這個尺寸裡，光 AA 就占 47%。反過來看，SB 約 10.7% 會推 10bb，裡面有全部的 KK 和 QQ，卻沒有 AA。',
      '拿 AA 加到 4bb，比直接推多約 0.020 獎金 EV。換成 KK，卻是直接推多約 0.053。兩手牌都想拿價值，差在對手看到這兩個尺寸，會拿哪些牌繼續。',
    ],range:range('SB 對 UTG+1，AA 在兩個階段分別用哪個尺寸？',['od-11588-UTG+1-SB','od-11601-UTG+1-SB'],['剩 16%','剩 15.2%'],'AA')},
    {title:'拿 KK 推 10bb，哪些牌願意跟？',paragraphs:[
      '先看 BB。他只有 15bb，身後還有 50bb 的 UTG+1。遇到 SB 全下，BB 拿 55、KQo、ATo 都棄牌，整體約 4.5% 會推 15bb。BB 一旦棄牌，UTG+1 拿這三手卻都跟。UTG+1 補 8bb 爭 22bb，跟輸還有 40bb。',
      '扣掉 SB 手上的兩張 K，UTG+1 還有六組 55、六組 KQo、十二組 ATo 願意跟。KK 對他整段跟注範圍的估計勝率約 74%。現在就推，這些比較弱的牌會直接跟到 10bb。',
    ],range:range('SB 推 10bb，兩位對手的 ATo 怎麼打？',[ten,vsTen],['BB 15bb','BB 棄牌後的 UTG+1'],'ATo')},
    {title:'只加到 4bb，KQo 竟然更常棄牌',paragraphs:[
      '固定 BB 棄牌，換 UTG+1 拿 KQo。剛才看到 10bb，每次都跟。現在只要再補 2bb 看 10bb 的底池，竟然有約 61% 棄牌。原因之一是 KQo 完全沒擋到 AA。KQo 對 SB 推 10bb 的範圍約有 39% 勝率，對加到 4bb 的範圍只剩約 29%。中一張 K 或 Q，還可能繼續跟注 AA。',
      '那 SB 的 AA 想讓哪些牌多放籌碼？先看 A2s 和 A3s。遇到全下兩手都棄牌，面對 4bb 卻每次都再加到 10bb。扣掉 SB 的兩張 A，合計還有四組。再看四組 T9s，原本也全棄，遇到 4bb 卻約 19% 平跟，81% 再加到 10bb。',
      '從 UTG+1 的角度，A2s 能把對手的 AA 從六組減到三組，遇到 A9o 或 A8o 也有機會靠再加注讓對方棄牌。小盲拿 AA 剛好能利用這一點。只加到 4bb，就有機會讓原本不願跟注全下的牌主動打光。',
    ],range:range('BB 棄牌後，UTG+1 先看 KQo，再換 A2s 和 T9s',[vsFour,vsTen],['SB 加到 4bb','SB 推 10bb'],'KQo'),
      comparison:comparison('UTG+1 面對 4bb 和 10bb，哪些牌願意繼續？',['手牌','跟到 4bb','再加到 10bb','跟注全下'],()=>
        ['55','KQo','A2s','A3s','T9s'].map(h=>[h,[share(vsFour,'call',h),share(vsFour,'jam',h),share(vsTen,'call',h)]]),
        '前兩欄是面對 4bb，最後一欄是面對 10bb。三欄都先等大盲棄牌。',{after:1,columnColors:['call','jam','call']})},
    {title:'小盲還有 6bb，要看誰再加注',paragraphs:[
      'BB 棄牌，UTG+1 再加到 10bb，小盲只要跟 6bb。AA 每次都跟，A9o、A8o 每次都棄。換成 A9s，多了同花潛力，對這段再加注的估計勝率從 A9o 的 43.5% 提高到 46.6%。A9o 跟注比棄牌少約 0.191 獎金 EV，A9s 卻多約 0.120。',
      '再看 BB 沒棄牌，直接推 15bb。大盲只有約 3.2% 這樣打，連 TT 都棄牌。剛才能跟小盲全下的 ATo，現在 UTG+1 也棄牌。無論 UTG+1 棄牌或跟注，小盲一樣只需要補 6bb，A9s 卻兩次都棄。兩家都願意打光時，小盲的 AA 仍然跟注，但只能爭三家各出 10bb 加上 1bb 前注的主池。',
    ],range:range('SB 加到 4bb，A9s 面對誰願意跟？',[vsFour+'-R10',four+'-R15-F',four+'-R15-C'],['UTG+1 再加注','BB 推，UTG+1 棄','BB 推，UTG+1 跟'],'A9s')},
    {title:'把兩個大尺寸合起來，有些例外依然存在',explains:['approach-far-late-pairs'],paragraphs:[
      '剩 160 人改成 HJ 開池。A5s 看起來只推約 41%，另外約 59% 都在 9.9bb，幾乎每次都會投入至少 9.9bb。A7s 也一樣。夾在中間的 A6s 卻有約九成棄牌。',
      '把踢腳從 6 換成 7，有時就多了一種反超對手的方式。A6s 對 66 估計只有約 34% equity，A7s 卻約 46%。因為 7 中對能贏 66，6 中對卻讓對手成 set。A5s 另外有小順子的潛力。這些是比較踢腳時值得檢查的差異，還不能靠單一口袋對解釋整段全下範圍。',
      '到了剩 152 人，對同一個 HJ，這三手都很少入池。真正會一起改變的，是同花小 A 這整段是否還有足夠的全下收益。',
      '同桌 CO 40bb 開到 2bb，BTN 棄牌，小盲的 22 在剩 250 人時每次都推。到剩 152 人，22 和 33 推都比棄牌差，44 才開始有利。這時 CO 自己的 22 到 55 都已經直接加到 20bb，面對最小加注再推，即使拿 44 也碰不到 CO 用 33 跟注全下。',
    ],range:range('面對 HJ，哪些同花小 A 還能投入 9.9bb 以上？',['od-11588-HJ-SB','od-11601-HJ-SB'],['剩 16%','剩 15.2%'],'A6s')},
    {title:'換成 BTN 開池，能不能拿更小的 A 再加注？',explains:['approach-far-late-jack','approach-far-late-ace'],
      paragraphs:[
      '剩 180 人，SB 對 BTN 拿 A2o 加到 4bb，比直接推多約 0.0065 GTOW EV。A3o、A5o、A6o 則都是直接推稍好。這些牌都會擋到 AA，可是較小的踢腳在被跟到底時通常比較吃虧，也比較需要保留另一個尺寸。',
      '再往後到剩 160 人，SB 拿 KJo 和 QJo 遇到 BTN 跟注全下，估計 equity 分別約 35.4% 和 35.9%。剩 250 人時還是 KJo 比 QJo 高約 3%。連大牌的順序都會隨著對方跟注範圍改變。別只按自己的牌力，替 10bb 寫一張固定的全下表。',
    ],chart:evidence('approach-far-late-ace',1,'剩 180 人，SB 10bb 面對 BTN 開池，加到 4bb 比全下多多少？',
      '正值偏向 4bb。這次比的是 4bb 和 10bb，兩種選擇留給自己和對手的空間差很多。')},
  ],
  rule:'只剩 10bb，先看加完還有多少後手。9.9bb 接近打光，4bb 卻還留著 6bb。拿 KK，先找推了也願意跟的弱牌。拿 AA，還要看對手有沒有 A2s、T9s 這類原本遇到全下會棄牌，看到你留了 6bb 卻可能主動再加注的牌。',
});

export const defendOpen=[left,jacks,deep,plus,cutoff,shallow];
