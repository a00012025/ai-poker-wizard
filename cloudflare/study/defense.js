import nodes from './data.js';
import {pct} from './frequency.js';

function gap(id, hand, a, b){
  const n=nodes[id];
  const ev=code=>n.hands[hand].ev[n.actions.findIndex(x=>x.code===code)];
  return +(ev(a)-ev(b)).toFixed(3);
}

const blinds=['d10-BTN-SB-2jam','c10-BB-BTN'];
const pairs=hand=>({
  label:hand+' 面對 BTN 推 10bb，call 比 fold 多多少',unit:'bb',
  rows:blinds.map(id=>[nodes[id].actor,gap(id,hand,'C','F')])
});
const small=['d10-UTG-BB-2','d10-BTN-BB-2'];
const shove=['c10-BB-UTG','c10-BB-BTN'];
const folds=(label,ids)=>({
  label,unit:'%',rows:ids.map((id,i)=>[i?'BTN':'UTG',pct(id,a=>a.code==='F')])
});
const bb=[small[1],'c12-BB-BTN','c14-BB-BTN','c17-BB-BTN','c25-BB-BTN'];
const sb=['d12-BTN-SB-2','d14-BTN-SB-2','d17-BTN-SB-2','d25-BTN-SB-2'];
const switchCost=(ids,hand,a,b)=>({
  label:hand+(a==='C'?' 跟注減掉直接推':' 直接推減掉跟注'),unit:'bb',
  rows:ids.map(id=>[nodes[id].depth+'bb',gap(id,hand,a,b)])
});
const connectors=hand=>({
  label:'25bb 大盲拿 '+hand+'，各行動跟蓋牌比',unit:'bb',
  rows:['C','R6.3','RAI'].map((code,i)=>[['跟注','加到 6.3','直接推'][i],gap(bb.at(-1),hand,code,'F')])
});

export const defense=[
  {
    id:'defend-deuces',title:'BTN 推 10bb，22 往左移一格就差了 0.6bb？',
    tags:['翻前','ChipEV','10bb','BTN','SB','BB','Open jam'],
    nodeIds:[...blinds,'d10-BTN-SB-2',small[1],'c10-BTN'],
    intro:'我在 SB 拿 22，前面蓋到 BTN 直接推。我原本想說 BTN 這個位置推那麼寬，22 應該可以接吧？結果回去查，還真的要看自己在哪一個盲位',
    question:'八人等碼，ante 合計 1bb。哪一個位置拿 22 接，在這個解裡比蓋牌賺？',
    options:['只有 SB','只有 BB','兩個位置都賺'],answer:1,
    feedback:'SB 接比蓋少 0.003bb。輪到 BB 時 SB 已經蓋了，這時候接比蓋多 0.604bb。先把這兩種跟注各自要付多少錢算一次',
    sections:[
      {title:'只差半個盲，能解釋全部嗎？',paragraphs:[
        '兩個位置眼前的底池都是 12.5bb。BB 補 9bb 就攤牌，打平要 9 ÷ 21.5 ≈ 41.9%。從跟注 EV 反推，22 對這條線的勝率含分池約 (9 + 0.604) ÷ 21.5 = 44.7%',
        '假設 SB 接完 BB 一定蓋，SB 補 9.5bb，打平要 9.5 ÷ 22 ≈ 43.2%。暫時沿用剛才的勝率，接還有約 0.33bb。這樣看，光是多付半個盲，還不夠把這手牌算到負的',
      ],chart:pairs('22')},
      {title:'那另外三分之一個盲跑去哪裡？',paragraphs:[
        'SB 跟了以後 BB 可以挑牌再跟。比方他拿 88，22 原本對上 BTN 的兩高張有機會撐到攤牌，現在常常得中一張 2 才有辦法贏。BB 多放的錢會拉高底池，但我分到這個池的比例也跟著變了',
        '連 BB 蓋掉時，留下來的牌也未必跟剛才 SB 蓋掉時一樣。要拆出第三家到底影響多少，還要看 BB 面對兩家打光的跟注範圍。我不會把剛才估的 0.33bb 全部算在某一個原因上',
        '再往上一格看 33，SB 跟就多了 0.366bb。22 的純蓋只差千分之三個盲，遇到一個 BTN 比解推得更寬，或 BB 很少跟進的桌子，我會先重看這一格',
      ],chart:pairs('33')},
    ],
    rule:'跟全下以前先確認能不能關門。還有一家沒說話，單挑所需勝率就只能當起點。',
    transfer:'同一個 BTN 如果只開 2bb，BB 有 22。既然 10bb 都能接，推回去可以嗎？',
    resolution:'推比蓋多 0.268bb，但跟多 0.513bb。換了一個開池尺寸，面對的範圍變了，而且我可以只補 1bb 看翻牌。這裡推比跟少 0.245bb。',
  },
  {
    id:'tiny-open',title:'10bb 大盲，怎麼遇到 BTN 小開反而蓋更多？',
    tags:['翻前','ChipEV','10bb','UTG','BTN','BB','Minraise'],
    nodeIds:[...small,...shove,'c10-UTG','c10-BTN'],
    intro:'前面一家開到 2bb，其他人都蓋了，我在大盲只要再補 1bb。通常碰到 BTN 我會想辦法多守一點。結果把 10bb 的兩個位置擺在一起，順序竟然反過來',
    question:'面對 UTG 跟 BTN 開 2bb，哪一家讓 BB 更常蓋？',
    options:['UTG','BTN'],answer:1,
    feedback:'UTG 小開，大盲蓋 39.9%。換成 BTN 蓋 42.4%。那 BTN 小開就比 UTG 強嗎？先把 BB 剩下的行動拆開看',
    sections:[
      {title:'蓋多一點，卻推了快要三倍',paragraphs:[
        '對 UTG，BB 有 53.0% 平跟、7.1% 推。對 BTN 只剩 38.1% 平跟，卻有 19.6% 推。兩個位置的棄牌率只差兩個半百分點，裡面平平跟跟推的分工差得更多',
        '拿 JTs 看。對 UTG 跟有 0.543bb，推只剩 0.037bb。換成 BTN 跟有 0.909bb，推卻有 0.962bb。這手牌兩邊都不蓋，光看防守率會漏掉一個很大的差別',
      ],chart:folds('開到 2bb，BB 的蓋牌率',small)},
      {title:'我當下想到的 BTN 範圍，到底是走哪一條線？',paragraphs:[
        'BTN 首入池大約玩 39%，但直接推就佔整個範圍的 37.6%，開 2bb 只有 1.43%。用起手 1,326 組粗估，走小開這條線才約 19 組的量。AA 有 35.5% 小開，光這一手就大概 2.13 組。這是先不管前面蓋牌效應的估算',
        '我如果把 BTN 那些純推的 87s、QJo 都帶進小開，就會高估跟進去以後能壓制多少牌。換個角度，一手 65o 對 UTG 小開跟有 0.074bb，對 BTN 小開跟只打平。這兩手的差別沒辦法只用哪一家開得比較鬆解釋',
        '真的遇到推，順序又回來了。解裡 BTN 這麼少小開，如果現場有人習慣幾乎每手都小開，我會先放掉剛才那個反轉的結論',
      ],chart:folds('直接推 10bb，BB 的蓋牌率',shove)},
    ],
    rule:'一個位置有兩種開池尺寸時，先算自己遇到的那個尺寸佔多少，才去想裡面有幾手能打蓋。',
    transfer:'只因為對 UTG 推 JTs 還有正 EV，能把這手也編進推的範圍嗎？',
    resolution:'這樣會少拿 0.506bb。反過來對 BTN 小開，選跟只比推少 0.053bb。要簡化時，先避開前面這種差很多的情況。',
  },
  {
    id:'defend-switch',title:'BTN 小開，BB 的 22 跟 JTs 怎麼往相反方向走？',
    tags:['翻前','ChipEV','BTN','BB','10bb','12bb','14bb','17bb','25bb','3bet jam'],
    nodeIds:[...bb,'c10-BTN','c12-BTN','c14-BTN','c17-BTN','c25-BTN'],
    intro:'10bb 大盲拿 22 直接跟，拿 JTs 直接推。如果多兩個盲，哪一手會改？我把推的 EV 減掉跟的 EV，想看這個轉折在哪裡',
    question:'從 10bb 變成 12bb，BTN 一樣開 2bb。哪一手從跟注為主變成直接推？',
    options:['22','JTs','兩手都改推'],answer:0,
    feedback:'22 改推。JTs 剛好反過來，12bb 有 94.5% 平跟。但這兩個動作各自只領先另一個 0.014bb',
    sections:[
      {title:'跟注變差了嗎？',paragraphs:[
        '22 從 10bb 到 12bb，平跟從 0.513 降到 0.411bb，同時推從 0.268 升到 0.425bb。兩邊一起動才跨過去。到 14bb 跟又回到 0.536bb，推卻漲到 0.669bb',
        '拿 22 我會想打蓋一些對我有兩張高牌的牌。譬如 98o，光是 Flop 至少中一張 9 或 8 的機會，已知雙方底牌大約有 1 − 42/48 × 41/47 × 40/46 = 33.6%。這還沒算到順子。讓他現在蓋有好處，但前提是他本來有開進來，又會蓋給我',
        '這幾個深度 BTN 小開從約 1.4% 增加到 10.4%、14.2%。多了很多可以考慮打蓋的對象，究竟能打掉幾組，要再查他面對全下會接的牌',
      ],chart:switchCost(bb,'22','RAI','C')},
      {title:'那 JTs 呢？',paragraphs:[
        '拿 JTs 我就沒那麼怕跟 98o 一起看 Flop。比方掉 Q97，98o 有一對，JTs 有兩頭順。兩手都能繼續投入。換成 22，在這個面只剩小對，很多時候連下一張牌都看不到',
        'JTs 到 14bb 跟比推多 0.070bb，17bb 又換推多 0.020bb，這時還多了加到 6bb 的選擇，跟推只差 0.002bb。25bb 的開池也改成 2.1bb。這條線同時換了範圍和尺寸，不能把轉折全部歸到多幾個盲',
      ],chart:switchCost(bb,'JTs','RAI','C')},
    ],
    rule:'看到純跟突然變純推，分別畫出兩個行動的 EV。剛好交叉的地方，動作變化最大，選錯的代價可能很小。',
    transfer:'17bb 的 22，如果只想加到 6bb，會比推少整整 0.431bb 嗎？',
    resolution:'0.431bb 是推跟平跟的差距。加到 6bb 有 1.123bb，跟推的 1.195bb 差 0.072bb。要看你準備用什麼打法取代它。',
  },
  {
    id:'sb-trap',title:'SB 拿 AA，12bb 跟、14bb 推、17bb 又跟？',
    tags:['翻前','ChipEV','BTN','SB','12bb','14bb','17bb','25bb','Flat'],
    nodeIds:[...sb,'c12-BTN','c14-BTN','c17-BTN'],
    intro:'BTN 開到 2bb，我在 SB 拿 AA。後面還有一個大盲，有時候我會想平跟，讓他有機會推進來。但看到 14bb 的解，我差點以為看錯位置',
    question:'如果 12、14、17bb 都平跟 AA，哪一個深度會少拿最多？',
    options:['12bb','14bb','17bb'],answer:1,
    feedback:'14bb 的確少拿最多。不過這裡的最多，在顯示精度只有 0.001bb。把三組都打成直接推，代價反而大很多',
    sections:[
      {title:'中間這一格，真的有什麼特別嗎？',paragraphs:[
        '12bb 跟比推多 0.085bb，17bb 多了 0.383bb，兩邊都是純跟。中間的 14bb 卻有 94.5% 推。把 EV 攤開來看，跟 7.903、推 7.904bb。只憑這一格，我還不敢說 14bb 特別適合推 AA',
        '我想平跟的理由有兩個。BTN 原本會打蓋的牌還在，有機會中一對再付我錢。BB 如果看到死錢想 squeeze，我還有機會一次收兩家的投入。代價是 BB 也可以便宜跟進來，我反而要在前面對兩家行動',
        '這裡能看到平跟把這些後續情況加總以後的價值。要知道哪個理由比較重要，我還需要 BB 在 BTN 小開、SB 平跟後拿什麼推，以及 BTN 面對 SB 直接推會接哪些牌',
      ],chart:switchCost(sb,'AA','C','RAI')},
      {title:'再看一次整個小盲的平跟範圍',paragraphs:[
        '14bb 小盲平跟只有 0.47%，連百分之一都不到。17bb 卻有 7.6%，像 QJo 就有 53% 跟。假如我只把 AA 改成純跟，其他牌全部照舊，在原本這麼窄的範圍裡，對手遇到平跟時看到 AA 的比例可能差很多',
        '到了 25bb，BTN 改開 2.1bb，SB 多一個加到 6bb 的選項。AA 平跟比推多 0.501bb，但加到 6bb 又比平跟多 0.001bb。這次 95% 走的是小 3bet。兩個能把對手留下來的方式，效果非常接近',
      ],chart:{label:'BTN 開池，SB 整個範圍平跟的比例',unit:'%',rows:sb.map(id=>[nodes[id].depth+'bb',pct(id,a=>a.code==='C')])}},
    ],
    rule:'強牌慢打前先看自己還有哪些牌也會跟。只改一手牌的 EV 很接近，整條線暴露的資訊可能差很多。',
    transfer:'17bb 如果 BB 非常少 squeeze，可以直接把跟的 EV 扣掉 0.383bb 嗎？',
    resolution:'0.383bb 是原解跟與推的總差距。BB 少推以後會多跟還是多蓋，連 BTN 的後續打法都可能受影響，得另外估算。',
  },
  {
    id:'defend-connectors',title:'25bb 大盲，87s 會 3bet，為什麼一推就不見了？',
    tags:['翻前','ChipEV','25bb','BB','BTN','3bet','同花連張'],
    nodeIds:['c25-BB-BTN','c17-BB-BTN','c25-BTN','d25-BTN-SB-2'],
    intro:'BTN 開 2.1bb，SB 蓋掉。我在 BB 拿 87s，原本想說同花連張翻後很好打，平跟就好了。結果解有四成多加到 6.3bb，直接打光卻一次都沒有',
    question:'如果只看 87s，我把加到 6.3bb 的部分全部改成跟，照這個解的行動 EV，平均每次改動少拿多少？',
    options:['約 0.15bb','約 0.015bb','顯示到小數第三位看不出差別'],answer:2,
    feedback:'跟和加到 6.3bb 都有 0.778bb。0.015bb 是改成直接推才出現的差距。三種打法的數字其實蠻接近',
    sections:[
      {title:'把這兩種加注各自會發生什麼寫出來',paragraphs:[
        '現在池裡 4.6bb。跟只要再放 1.1bb，看到翻牌時底池 5.7bb，後手 22.9bb。加到 6.3bb 如果被跟，池裡變 14.1bb，後手剩 18.7bb。後手除以底池從約 4 倍變成 1.33 倍',
        '小加注有機會直接收掉底池，被跟還能看牌面決定要不要投入剩下的錢。代價是 BTN 可以再推，逼我決定值不值得再放 18.7bb。自己直接推可以保證被跟時看到五張公牌，但這次我一開始就多放了 24bb',
        '87s 不會擋到 AA、KK、AK。如果我推，對方這些能接的牌一組都沒少。這可以解釋我為什麼會想先找別的牌推。不過解裡 87s 推也有 0.763bb，拿它當成絕對不適合推的例子就講太滿了',
      ],chart:connectors('87s')},
      {title:'把兩張牌各往下移一格',paragraphs:[
        '76s 也一樣，平跟和小加注都是 0.737bb。推只剩 0.657bb，這次差到 0.080bb。兩手看起來都是同花連張，也都沒擋到大對，光靠 blocker 就沒辦法說明這段差距',
        '我會先找對方可能接的中對。譬如遇到 77，87s 還有一張高於對方的 8，76s 兩張都沒有高過 7。可是對 88，87s 又少了一張能配對的 8。要確認這個猜想，還要把對方實際會接的牌按組數算回去',
      ],chart:connectors('76s')},
    ],
    rule:'分開估跟、小加注、推。想減少尺寸時，先看哪兩個行動最接近，再想整個加注範圍會少掉哪些牌。',
    transfer:'如果把 87s 移到小盲，一樣可以在平跟和小 3bet 之間隨便挑嗎？',
    resolution:'同一個 BTN 開到 2.1bb，小盲拿 87s 跟約打平，加到 6bb 卻比蓋少 0.150bb。小盲還有 BB 沒行動，跟注要再付 1.6bb，連加注尺寸也換了。',
  },
];
