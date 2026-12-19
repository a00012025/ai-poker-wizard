import {pct} from './frequency.js';

const pair=path=>['i25a','p25'].map(mode=>path.replace('@',mode));
const openLJ=pair('@-LJ');
const vsLJ=pair('@-BB-LJ');
const vsHJ=pair('@-BB-HJ');
const vsCO=pair('@-BB-CO');
const flat=pair('sq@-BTN-SB');
const squeeze=pair('sq@-BTN-SB-BB');
const close=pair('sq@-BTN-SB-BB-jam-F');
const blind=pair('b@-C-R3.25-R34');
const tags=['翻前','ICM','PKO','非等碼'];
const raise=a=>a.code.startsWith('R')&&!a.jam;
const jam=a=>a.jam&&a.code.startsWith('R');
const call=a=>a.code==='C';
function chart(label,ids,action,baseline,...hands){
  const value=(i,h)=>pct(ids[i],action,h);
  return {label,unit:'%',rows:[
    ['ICM · '+baseline,value(0,baseline)],
    ...[baseline,...hands].map(h=>['PKO · '+h,value(1,h)])
  ]};
}

export const bountyCourse=[
  {
    id:'bounty-lj-width',title:'LJ 少開了兩個百分點，98s 怎麼還多開五十個百分點？',
    tags:[...tags,'LJ','28bb','開池'],nodeIds:[...openLJ,...vsLJ],
    intro:'千人賽剩 25%，前兩家都蓋了。LJ 有 28bb，後面依序是 38、24、32、36、34bb。假設已經熟悉一般 ICM 的開池範圍，換到 PKO 只要把最弱的幾手刪掉就好了嗎？',
    question:'兩組解都開到 2bb。K6s 跟 98s 哪一手在 PKO 開得比較多？',
    options:['K6s','98s','一樣多'],answer:1,
    feedback:'普通賽 K6s 全開，98s 約四分之一開。加上賞金，K6s 幾乎全蓋，98s 卻有接近四分之三開。整體其實從 22.2% 縮到 19.9%。',
    sections:[
      {title:'先把百分比乘回組合數',paragraphs:[
        '兩手都是四組。一般賽大約開四組 K6s 加一組 98s，換到 PKO 只剩約三組 98s。總量從五組縮到三組，98s 卻多了兩組。只從原本的範圍刪牌，會漏掉這兩組新開的 98s。',
        '比較 open 相對於 fold 的 EV。K6s 在普通賽多 0.00201，PKO 少 0.00199。98s 的差距更小，分別是 −0.00013 和 +0.00013。這些數字沿用各解的 GTOW EV 單位，連正負號都可能受求解精度影響。比起記 98s 要混幾成，更值得留意它在兩桌都接近打平。',
      ],chart:{label:'LJ 開到 2bb',unit:'%',
        rows:['K6s','98s'].flatMap(h=>openLJ.map((id,i)=>[(i?'PKO':'ICM')+' · '+h,pct(id,raise,h)]))}},
      {title:'如果偷不到盲，哪一手比較希望被跟？',paragraphs:[
        'LJ 後面只有 CO 比 LJ 短。假設其他人都蓋到 BB，大盲的棄牌率從 42.3% 掉到 29.4%。過去拿 K6s 偷盲，看中的是手裡的 K 能減少對方拿到強 K 的組合。現在大盲更常防守，被跟注之後呢？',
        '對上 KJ，K6s 一起中 K 反而容易多付錢，98s 還有機會靠順子贏大池。換成 K5o 呢？這時一起中 K 就是 K6s 領先。這組 PKO 的 BB 對 LJ 拿 K5o 約 91.6% 跟。只挑一手做例子，很容易得到相反的解釋。還要看整段防守範圍裡，兩種情形各占多少。',
      ]},
    ],
    rule:'開池範圍縮小時，把新加入和原本會開、現在改蓋的牌分開列，再挑出兩個行動 EV 差距大的牌優先研究。',
    transfer:'BB 多防守約十三個百分點，LJ 的偷盲成功率就少十三個百分點嗎？',
    resolution:'這是輪到大盲時的條件頻率，前面還有四家能跟或加。要先算他們全蓋的機會，再看大盲拿到哪些組合，手裡那張 K 也會改變這件事。',
  },
  {
    id:'bounty-lj-ten',title:'BB 的 TT 從幾乎都跟變成幾乎都 3b，99 呢？',
    tags:[...tags,'BB','LJ','3bet','28bb'],nodeIds:[...vsLJ,...openLJ],
    intro:'千人賽剩 25%，LJ 28bb open 2bb，其他人都蓋到 BB。大盲有 34bb，補 1bb 就能看翻牌，翻後也有機會淘汰 LJ。那為什麼拿 TT 還要提早把底池做大？',
    question:'換成 PKO，TT 幾乎每次都加到 7.5bb。往下一格的 99 呢？',
    options:['一起加到 7.5bb','推有效 28bb','全部跟注'],answer:2,
    feedback:'普通賽 TT 約 96.6% 跟，PKO 約 99.9% 加到 7.5bb。99 在兩桌都跟。整體小 3b 卻只從 7.1% 變成 8.1%。',
    sections:[
      {title:'多加一次，會把後面幾條街變成什麼樣子？',paragraphs:[
        'BB 跟注，底池 5.5bb，LJ 還有 26bb，有效後手除以底池約 4.73。換成 BB 加到 7.5bb、LJ 跟注，底池變成 16.5bb，後手 20.5bb，只剩約 1.24 倍池。Flop 打四分之一池被跟，Turn 剩下的籌碼已經不到七成池。',
        '要看哪手牌更喜歡這個底池大小，可以先比較 T 高面。TT 在 T83 中 set，99 卻得先問對手有多少 Tx 願意打光。反過來，掉 983 就是 99 中 set。單一牌面只能示範差異，接著看所有可能結果合起來的 EV。',
      ],chart:chart('BB 加到 7.5bb',vsLJ,raise,'TT','AQs','99')},
      {title:'哪一手改成跟注，損失的 EV 最多？',paragraphs:[
        'PKO 的 TT 加到 7.5 跟 call 的 EV 是 0.94859 跟 0.85861，差 0.08998。99 則是 call 0.63084，加注 0.58869，差 0.04215，方向反過來。兩手都各有六組，不能說只是其中一手走到這邊的組合太少。',
        'AQs 雖然也有七成多會加，兩個 EV 卻只差 0.00180。實戰更值得先記 TT 和 99 的分界。兩桌 LJ 開池也從 22.2% 變成 19.9%，要把變化歸因給賞金，還得固定對手範圍再解一次。這裡的 EV 沿用 GTOW 獎金賽單位。',
      ]},
    ],
    rule:'先算加注被跟後剩幾倍池，再拿相鄰一對比同一節點的 call 跟 3b 成本。',
    transfer:'LJ 跟到 7.5bb，Flop BB 打 4.125bb 被跟，Turn 要推幾倍池？',
    resolution:'後手 16.375bb，底池 24.75bb，推進去約 66.2% pot。底池夠大，已經能用這個尺寸打光，至於值不值得推還要看 Turn 掉哪張。',
  },
  {
    id:'bounty-hj-ace',title:'BB 被 HJ cover，AQo 反而快八成推 34bb？',
    tags:[...tags,'BB','HJ','3bet jam','34bb'],nodeIds:[...vsHJ,...pair('@-HJ')],
    intro:'剩 25%，HJ 38bb open 2bb，BB 34bb。大盲贏了，HJ 還有 4bb。大盲輸了，直接出局。普通賽 AQo 約 96.3% 跟，換成 PKO 怎麼反而想推了？',
    question:'PKO 這手 AQo 如果不想推，改成加到 8bb 和只跟 2bb，哪一種更接近推的 EV？',
    options:['加到 8bb','只跟 2bb','兩個差不多'],answer:0,
    feedback:'加到 8bb 是 0.83189，推是 0.83167，只跟是 0.78034。前兩個差 0.00022，純跟相對於最高值差 0.05155，都是這個 PKO 節點的 GTOW EV。',
    sections:[
      {title:'先問到底想不想加，再問要加多大',paragraphs:[
        '只看推的頻率很容易把 AQo 記成一手非推不可的牌。實際上 solver 有約兩成加到 8bb，兩個加注的 EV 在這個精度下很接近。最明顯的改變是他不太想拿去 call 了。',
        '99 也有 87.5% 推，AA 卻全加到 8bb。AA 推的 EV 比小加少 0.72508。假如把所有想加注的牌都簡化成推，AQo 少賺的很有限，AA 的代價就大得多。',
      ],chart:chart('BB 推 34bb',vsHJ,jam,'AQo','99','AA')},
      {title:'他多開的牌，有多少希望他蓋？',paragraphs:[
        'HJ 原本開 28.9%，到了 PKO 約 35%，33、76s 都進來了。假如 HJ 對推會蓋 33，AQo 能避開一場勝率接近五五波的攤牌，AA 卻少了一手原本有機會收價值的牌。這個例子還得用 HJ 實際的接推範圍驗證。',
        'BB 拿著 A 跟 Q，HJ 的 AA、QQ 各從六組剩三組，AK 從十六組剩十二組。但 AQo 同時擋到一些希望對手跟注的 AJ。要評估這個阻擋效果，還得看 HJ 為了 BB 的賞金願意接到哪一手。',
      ]},
    ],
    rule:'被 cover 時先找對方多開了哪些牌，分開估算打蓋它跟讓它繼續的價值。',
    transfer:'BB 拿 A♠Q♥，如果 HJ 的 AK 只接同花，阻擋效果還是少四組嗎？',
    resolution:'AKs 原本只有四組，拿走 A♠ 只移除 A♠K♠，剩三組。少四組是把同花跟不同花合在一起算的結果。',
  },
  {
    id:'bounty-co-pairs',title:'對 CO 的 24bb，22 停止推，55 卻推得更多？',
    tags:[...tags,'CO','BB','24bb','小對子'],nodeIds:[...vsCO,...pair('@-CO')],
    intro:'千人賽剩 25%，CO 24bb 開 2bb，其他人都蓋到 BB。大盲有 34bb，兩組解都能跟、加到 7bb 或推有效 24bb。既然大盲有機會淘汰 CO，加了賞金，小對子都該推得更頻繁嗎？',
    question:'切到 PKO，哪一手從原本四分之三會推，變成幾乎都跟？',
    options:['22','55','77'],answer:0,
    feedback:'22 從 75.2% 推變成 0.01%。55 卻從 18.7% 增加到 44.9%。77 兩桌都推，夾在中間的 66 主要選了第三個動作。',
    sections:[
      {title:'小一點的對子被跟，會差在哪裡？',paragraphs:[
        '假設 CO 願意用 44 接。BB 拿 22 落後，剩兩張 2 可以中 set。換成 55 就是 CO 落後，得期待翻出 4。假如 CO 拿 AK 接，22 跟 55 都是對兩高張。對方接推範圍裡有多少小對子，會影響這兩手適不適合放在一起打。',
        '另一方面，22 也比較怕讓兩張更大的散牌便宜看翻牌。要衡量這兩種影響，回到同一節點比較 GTOW EV。PKO 的 22 跟注比推高 0.01377，55 跟注比推只高 0.00118。55 雖然有四成多會推，跟注的價值也很接近。',
      ],chart:chart('BB 推有效 24bb',vsCO,jam,'22','55','66','77')},
      {title:'如果只考慮跟或推，會漏掉什麼？',paragraphs:[
        '66 在普通賽純跟，換 PKO 約 84.3% 加到 7bb，15.7% 推。加到 7bb 和推的 EV 分別是 0.50052 跟 0.50070，跟注卻只有 0.46596。兩種加注的 EV 很接近，真正有差距的是加注和跟注。',
        '假設 CO 跟到 7bb，底池 15.5bb，後手 17bb。翻牌掉 A，66 打算怎麼打？如果還不熟悉這條線，這手改推反而比改跟損失少。這是在對手策略固定時比較一手牌。整段範圍都改推，對手也會調整。',
      ]},
    ],
    rule:'用三欄檢查小對子。跟、非全下 3bet、推，各自跟最高 EV 差多少？',
    transfer:'假如 66 原本只打算純跟，照這個 PKO 解改成直接推，當下的 EV 變多少？',
    resolution:'0.50070 減 0.46596，多 0.03474 個解庫單位。這是對著原本的對手策略改這一手，不能乘上全部小對子的組合數當成整段收益。',
  },
  {
    id:'bounty-sb-jack',title:'SB 拿 JTs 推到 34bb，T9s 怎麼還停在 2bb？',
    tags:[...tags,'BTN','SB','冷跟','3bet jam'],nodeIds:[...flat,...pair('@-BTN'),...squeeze],
    intro:'千人賽剩 25%，BTN 32bb open 2bb，SB 36bb，BB 34bb。PKO 的小盲整體只推 1.4%。這麼窄的範圍，一手同花連張能占多少？',
    question:'把 87s、98s、T9s、JTs 分開看，哪手幾乎整格都在這 1.4% 裡？',
    options:['87s','T9s','JTs'],answer:2,
    feedback:'JTs 普通賽全跟，到了 PKO 約 99.6% 推。T9s 在 PKO 全跟，98s 跟 87s 則會分一部分加到 6.5bb。',
    sections:[
      {title:'JTs 占了多少小盲的全下範圍？',paragraphs:[
        '四組 JTs 乘上 99.64% 大約 3.99 組。先忽略前面開池和蓋牌的移除效應，拿全範圍 1.4232% 乘上 1,326，約 18.9 組。光是 JTs 就占五分之一左右。要算精確組成，還得按前面行動後各組合出現的條件機率重算。',
        '再看 T9s 跟注的 EV 是 0.06206，推只剩 0.01829。JTs 跟有 0.16175，推有 0.17596。兩手都能靠跟注賺錢，只有 JTs 推出去還能再多一點。這幾個值都在同一個 PKO 節點。',
      ],chart:chart('SB 直接推到有效 34bb',flat,jam,'JTs','T9s','98s')},
      {title:'BTN 只有 32bb，那另外 2bb 在跟誰打？',paragraphs:[
        '大盲還沒講話。SB 推到 34bb，如果 BB 蓋掉，BTN 最多只能跟到 32bb，多出來的 2bb 會退回 SB。如果 BB 接、BTN 蓋，SB 就有機會淘汰 BB。這就是為什麼只看開池者的碼量，會少算 2bb。',
        '假設 BB 願意接 TT，JTs 跟 T9s 都會擋掉一半 TT，但 JTs 有一張比 T 大的牌，T9s 就沒有。對方如果拿 AJ 接又是另一回事。得知道兩家的實際接法，才能判斷是哪一段造成分界。',
      ]},
    ],
    rule:'低頻分支先換算成大概幾組，再看這些牌如果不推，跟注或小加各能保留多少 EV。',
    transfer:'如果兩家都接，光算超過 BTN 32bb 的部分，邊池多大？',
    resolution:'SB 和 BB 各有 2bb 超過主池上限，合計 4bb，只有兩個盲注能爭這一段。SB 起手 36bb，投入 34bb 後還留 2bb。',
  },
  {
    id:'bounty-squeeze-ace',title:'同一手 A9s，BB 想 squeeze jam，SB 還願意接？',
    tags:[...tags,'BTN','SB','BB','squeeze','A9s'],nodeIds:[...squeeze,...close,...flat],
    intro:'剩 25%，BTN 32bb 開 2bb，SB 36bb 跟，BB 34bb。分兩次看 A9s，第一次放在 BB 決定要不要推，第二次換成 SB 面對推。每次只指定行動者的手牌。',
    question:'PKO 的 BB 推到 34bb，BTN 蓋掉，SB 之前拿 A9s 跟進來，現在怎麼打？',
    options:['全蓋','約一半接','全接'],answer:2,
    feedback:'大盲的 A9s 有 99.7% 推，小盲走到這裡的 A9s 則全接。兩邊都是對著另一家的整個範圍做決策。',
    sections:[
      {title:'原本拿來推的同花牌跑去哪了？',paragraphs:[
        '一般 ICM 大盲的 KTs 跟 98s 都推，A9s 幾乎全跟。換 PKO，KTs 跟 98s 幾乎全跟，改成 A9s 推。BB 整體從 14.6% 推降到 10.2%，只把推的底端刪掉沒辦法得到這個結果。',
        'BB 拿一張 A，兩家能拿 AA、AK 的組合都變少。假設 SB 也會拿一些更小的同花 A 接，這張 A 同時擋掉大盲希望被跟注的牌。PKO 的 BB 拿 A9s 推比跟多 0.02113，KTs 卻是跟比推多 0.04562。解釋差距時，還要比較被接時的勝率和原本只跟能拿到的價值。',
      ],chart:chart('大盲面對 open 加 flat，推 34bb',squeeze,jam,'A9s','KTs','98s')},
      {title:'換成 SB，這次終於可以算把錢放完的價格',paragraphs:[
        'BTN 蓋掉以後，底池 39bb，包括他留下的 2bb 和全桌 1bb ante。SB 已經放 2bb，要再補 32bb，單看籌碼打平要 32 ÷ 71，約 45.1%。一般賽 SB 的 A9s 跟注相對於蓋是負 0.52176，PKO 這一桌是正 0.19922。各自看跟蓋的差，不跨賽制相減。',
        'SB 贏了能淘汰 BB，輸了還有 2bb。大盲推的組成剛好也變了。把 45.1% 當成實際跟注門檻，會同時漏掉獎金結構和賞金。反過來，知道 SB 願意接 A9s 也推不出 BB 拿 A9s 就不能推，因為其他會蓋的牌還在。',
      ]},
    ],
    rule:'把同一手牌放到推的人跟接的人各看一次，分清楚誰還有棄牌率，誰只剩攤牌。',
    transfer:'BB 拿 A♠9♠，SB 還有四組 A9s 可以接嗎？',
    resolution:'剩三組。A♠ 和 9♠ 移除的是同一組同花牌。看到 SB 原表有四組到達，指定大盲底牌後要再做一次移除。',
  },
  {
    id:'bounty-blind-king',title:'BB 吃不到小盲的賞金，KQs 怎麼開始接 limp jam？',
    tags:[...tags,'SB','BB','盲注戰','limp jam'],nodeIds:[...blind,...pair('b@-C-R3.25'),...pair('@-BB-limp')],
    intro:'千人賽剩 25%，SB 36bb 補盲，BB 34bb 加到 3.25bb，SB 推有效 34bb。大盲拿 KQs，贏了也拿不到小盲的賞金。這樣可以直接用一般 ICM 的接推範圍嗎？',
    question:'KQs 在兩組解都有完整四組走到這裡。哪一組會跟？',
    options:['只有普通賽','只有 PKO','兩組都跟'],answer:1,
    feedback:'普通賽 KQs 全蓋，PKO 全接。兩邊都要再補 30.75bb，打光都是 69bb，手裡四組也都沒少。那到底哪裡變了？',
    sections:[
      {title:'兩桌都拿不到賞金，接推的代價一樣嗎？',paragraphs:[
        '兩桌的大盲都是輸了出局，贏了也沒有額外賞金。普通賽 KQs 跟注相對於蓋牌是 −1.24253，到了 PKO 是 +0.17450。兩個值各自對照該節點的蓋牌 EV，不能相減當成賞金的籌碼價值。',
        '同樣在 PKO，ATo 跟注比蓋多 0.03398，A9s 多 0.02339。三手都接近純接，KQs 在這組數字裡卻有比較大的餘裕。如果現場對手推得更緊，先檢查 ATo 跟 A9s 的跟注還能不能賺錢。',
      ],chart:chart('BB 面對 limp jam 的跟注比例',blind,call,'KQs','ATo','A9s')},
      {title:'先把小盲的 88 找回來',paragraphs:[
        '普通賽小盲拿 88 走到面對 3.25bb 有約 5.35 組，全部跟。PKO 走到這裡只有約 4.69 組，卻全部推。77 也從全部跟變成幾乎都推。KQs 碰到這些牌至少有兩張高牌，碰到 KK 就連中一張 K 都不夠。',
        '這裡容易漏掉的是要用到達組數乘上推的比例。不能看到一格 100% 就算六組，也不能把所有願意 limp 的大牌都算進 jam，像 PKO 的 TT 走到這裡都加到 10bb。至於 KQs 變成能接有多少是對方組成改變，多少是兩種賽制裡剩餘籌碼價值不同，這兩張表還拆不出來。',
      ]},
    ],
    rule:'拿不到賞金也要重新建構對方的打光範圍。先看各手有幾組走到這裡，再乘上這條線的行動比例。',
    transfer:'假設小盲拿 99 走到這裡的等效組合數是 1.596，當中 86.01% 推，推的範圍裡該算進幾組 99？',
    resolution:'約 1.37 組。KQs 沒有擋到 9，這一步不用再刪 99，但算對手所有牌的相對比例時，還要對有 K 跟 Q 的部分做移除。',
  },
];
