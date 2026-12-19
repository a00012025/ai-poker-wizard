import nodes from './data.js';
import {pct} from './frequency.js';

function gap(id, hand, a, b){
  const n=nodes[id];
  const ev=code=>n.hands[hand].ev[n.actions.findIndex(x=>x.code===code)];
  return +(ev(a)-ev(b)).toFixed(3);
}

const blinds=['d10-BTN-SB-2jam','c10-BB-BTN'];
const pairs=hand=>({
  label:hand+' 面對 BTN 推 10bb，跟注比蓋牌多賺多少',unit:'bb',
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
    intro:'八人等碼，前注合計 1bb。前面都蓋到 BTN，他直接推 10bb。先看 SB 拿 22 的跟注，再假設 SB 蓋掉，換 BB 拿 22。',
    question:'大盲接了就攤牌，小盲跟完還要等',
    feedback:'BB 拿 22 接推能賺約 0.6bb，SB 卻剛好卡在打平附近。要看還沒行動的大盲影響有多大，先做個假設。要是他一定蓋牌，小盲的 22 還能賺多少？',
    sections:[
      {title:'只差半個盲，能解釋全部嗎？',paragraphs:[
        '兩個位置眼前的底池都是 12.5bb。BB 補 9bb 就攤牌，打平要 9 ÷ 21.5 ≈ 41.9%。從跟注 EV 反推，22 對這條線的勝率含分池約 (9 + 0.604) ÷ 21.5 = 44.7%。',
        '假設 SB 接完 BB 一定蓋，SB 補 9.5bb，打平要 9.5 ÷ 22 ≈ 43.2%。暫時沿用剛才的勝率，接還有約 0.33bb。這樣看，光是多付半個盲，還不夠把這手牌算到負的。',
      ],chart:pairs('22')},
      {title:'那另外三分之一個盲跑去哪裡？',paragraphs:[
        'SB 跟了以後，BB 可以挑牌再跟。比方 BB 拿 88，22 原本對上 BTN 的兩張高牌還有機會靠一對 2 贏，現在往往得再中一張 2。BB 多放的錢讓底池變大，但 22 能分到的比例也變了。',
        '即使最後只剩單挑，BB 蓋牌和 SB 蓋牌也可能讓 BTN 各種手牌剩下的組合數不同。要拆出第三家影響多少，還得看 BB 面對兩家打光的跟注範圍。前面估的 0.33bb 不能全算在單一原因上。',
        '再往上一格，SB 拿 33 跟就多了 0.366bb。22 雖然純蓋，跟注卻只差千分之三個盲。若 BTN 比解推得更寬，或 BB 很少跟進，22 就是值得重新評估的邊界牌。',
      ],chart:pairs('33')},
    ],
    rule:'跟全下以前先確認能不能關門。還有一家沒說話，單挑所需勝率就只能當起點。',
    transfer:'同一個 BTN 如果只開 2bb，BB 有 22。既然 10bb 都能接，推回去可以嗎？',
    resolution:'推比蓋多 0.268bb，但跟多 0.513bb。換了一個開池尺寸，面對的範圍變了，而且 BB 可以只補 1bb 看翻牌。這裡推比跟少 0.245bb。',
  },
  {
    id:'tiny-open',focus:'JTs',title:'10bb 大盲，怎麼遇到 BTN 小開反而蓋更多？',
    tags:['翻前','ChipEV','10bb','UTG','BTN','BB','Minraise'],
    nodeIds:[...small,...shove,'c10-UTG','c10-BTN'],
    intro:'八人等碼 10bb，前面一家開到 2bb，其他人都蓋了。BB 再補 1bb 就能看翻牌。現在把開池的人從 UTG 換成 BTN，先看這筆跟注值多少。',
    question:'對 BTN 少跟的牌，有多少改成直接推？',
    feedback:'BB 面對 BTN 小開，比面對 UTG 少跟了將近 15 個百分點。多蓋的只是其中一小部分。把平跟和全下拆開看，才知道哪些牌是怕碰到強牌，哪些牌反而想主動加注。',
    sections:[
      {title:'蓋多一點，卻推了快要三倍',paragraphs:[
        '對 UTG，BB 有 53.0% 平跟、7.1% 推。對 BTN 只剩 38.1% 平跟，卻有 19.6% 推。兩個位置的棄牌率只差兩個半百分點，平跟和推的比例卻明顯不同。',
        '拿 JTs 看。對 UTG 跟有 0.543bb，推只剩 0.037bb。換成 BTN 跟有 0.909bb，推卻有 0.962bb。這手牌兩邊都不蓋，光看防守率會漏掉一個很大的差別。',
      ],chart:folds('開到 2bb，BB 的蓋牌率',small)},
      {title:'BTN 會玩的牌，有幾成真的開到 2bb？',paragraphs:[
        'BTN 首入池大約玩 39%，但直接推就佔整個範圍的 37.6%，開 2bb 只有 1.43%。用起手 1,326 組粗估，小開範圍只相當於約 19 組。AA 有 35.5% 小開，光這一手就大概 2.13 組。這是先不管前面蓋牌效應的估算。',
        '如果把 BTN 純推的 87s、QJo 也放進小開範圍，就會高估 BB 跟進去能壓制多少牌。換一手 65o 看，對 UTG 小開跟有 0.074bb，對 BTN 小開卻只打平。只比兩個位置的總入池率，會漏掉尺寸篩選過的差別。',
        '換成直接推，BB 又對 UTG 蓋得更多了。實戰若遇到 BTN 幾乎每手都開 2bb，他的小開範圍就和解裡的 1.43% 差很遠，這時不能沿用剛才的反轉。',
      ],chart:folds('直接推 10bb，BB 的蓋牌率',shove)},
    ],
    rule:'遇到同一個位置用兩種尺寸開池，先看眼前這個尺寸佔多少，再找出有哪些牌能打蓋。',
    transfer:'只因為對 UTG 推 JTs 還有正 EV，能把這手也編進推的範圍嗎？',
    resolution:'這樣會少拿 0.506bb。反過來對 BTN 小開，選跟只比推少 0.053bb。要簡化時，先避開前面這種差很多的情況。',
  },
  {
    id:'defend-switch',title:'BTN 小開，BB 的 22 跟 JTs 怎麼往相反方向走？',
    tags:['翻前','ChipEV','BTN','BB','10bb','12bb','14bb','17bb','25bb','3bet jam'],
    nodeIds:[...bb,'c10-BTN','c12-BTN','c14-BTN','c17-BTN','c25-BTN'],
    intro:'BTN 開到 2bb，SB 蓋牌。10bb 時，BB 拿 22 只跟，拿 JTs 直接推。加深到 12bb，22 改推，JTs 卻以平跟為主。',
    question:'兩手都換打法，跟和推的收益其實很接近',
    feedback:'12bb 時，22 推比跟多賺 0.014bb，JTs 剛好是跟比推多賺 0.014bb。要看出這兩手牌往哪個方向變，可以先固定跟注，再單獨比較推的收益。',
    sections:[
      {title:'跟注變差了嗎？',paragraphs:[
        'BB 拿 22，從 10bb 到 12bb，平跟 EV 由 0.513 降至 0.411bb，推的 EV 則由 0.268 升至 0.425bb。兩個行動一降一升，到了 12bb，推才領先 0.014bb。14bb 時，平跟回升到 0.536bb，推卻升到 0.669bb，差距已經拉開。',
        '拿 22 推，可以打蓋一些有兩張高牌的組合。譬如 98o，已知雙方底牌，翻牌至少中一張 9 或 8 的機會約 1 − 42/48 × 41/47 × 40/46 = 33.6%。這還沒算到順子。不過，要靠打蓋 98o 賺到這筆錢，前提是 BTN 真的會拿它小開，遇到推又願意蓋。',
        '10、12、14bb 的 BTN 小開頻率依序約為 1.4%、10.4%、14.2%。小開範圍變寬，BB 推回去能打蓋的牌也可能變多。要知道多了幾組，還得先扣掉 BTN 願意接推的牌。',
      ],chart:switchCost(bb,'22','RAI','C')},
      {title:'那 JTs 呢？',paragraphs:[
        'JTs 留住 98o 就有不同的機會。比方翻出 Q97，98o 有一對，JTs 有兩頭順，兩手都有理由繼續。換成 22，在這個面只剩小對，遇到下注可能連下一張牌都看不到。',
        '14bb 時，JTs 跟注比推多 0.070bb。17bb 時，推反而比跟注多 0.020bb，但這裡還可以加到 6bb，EV 跟推只差 0.002bb。到 25bb，BTN 的開池尺寸也改成了 2.1bb。比較這幾組解時，碼量、範圍和可選尺寸都在變。',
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
    intro:'BTN 開到 2bb，SB 拿 AA，後面還有 BB。固定這條線，從 12bb 看到 17bb，只有中間的 14bb 大多選擇直接推。',
    question:'想把 AA 的打法簡化，先算改跟和改推各要少賺多少',
    feedback:'把三個深度全部改成平跟，只有 14bb 會少賺一點。反過來全部改成推，到了 17bb 卻有明顯損失。先看 AA 自己的收益，再回到小盲整個平跟範圍。',
    sections:[
      {title:'中間這一格，真的有什麼特別嗎？',paragraphs:[
        '12bb 跟比推多 0.085bb，17bb 多了 0.383bb，兩邊都是純跟。14bb 卻有 94.5% 推。看 EV，跟 7.903、推 7.904bb。兩個動作這麼接近，不能單憑 94.5% 就認定 14bb 特別適合推 AA。',
        '平跟有兩個潛在好處。BTN 原本會蓋給全下的牌還在，有機會中一對再付錢。BB 如果看到死錢想 squeeze，AA 可能一次收到兩家的投入。代價是 BB 也可以便宜跟進來，SB 翻後就得在兩家前面先行動。',
        '原解的平跟 EV 已經合計了各種後續結果。要分辨哪一項貢獻比較大，還得看 BTN 小開、SB 平跟以後 BB 拿什麼推，以及 SB 直接推時 BTN 會接哪些牌。',
      ],chart:switchCost(sb,'AA','C','RAI')},
      {title:'再看一次整個小盲的平跟範圍',paragraphs:[
        '14bb 小盲整體只平跟 0.47%。17bb 卻有 7.6%，像 QJo 就有 53% 跟。假如只把 AA 改成純跟，其他牌照舊，對手遇到平跟時撞到 AA 的機會會增加。原本的平跟範圍越窄，這個變化就越明顯。',
        '到了 25bb，BTN 改開 2.1bb，SB 多一個加到 6bb 的選項。AA 平跟比推多 0.501bb，但加到 6bb 又比平跟多 0.001bb。這次 95% 走的是小 3bet。兩個能把對手留下來的方式，效果非常接近。',
      ],chart:{label:'BTN 開池，SB 整個範圍平跟的比例',unit:'%',rows:sb.map(id=>[nodes[id].depth+'bb',pct(id,a=>a.code==='C')])}},
    ],
    rule:'強牌慢打前先看自己還有哪些牌也會跟。只改一手牌的 EV 很接近，整條線暴露的資訊可能差很多。',
    transfer:'17bb 如果 BB 非常少 squeeze，可以直接把跟的 EV 扣掉 0.383bb 嗎？',
    resolution:'0.383bb 是原解跟與推的總差距。BB 少推以後會多跟還是多蓋，連 BTN 的後續打法都可能受影響，得另外估算。',
  },
  {
    id:'defend-connectors',title:'25bb 大盲拿 87s，會再加注，為什麼不直接推？',
    tags:['翻前','ChipEV','25bb','BB','BTN','3bet','同花連張'],
    nodeIds:['c25-BB-BTN','c17-BB-BTN','c25-BTN','d25-BTN-SB-2'],
    intro:'25bb，BTN 開到 2.1bb，SB 蓋牌。BB 拿 87s，平跟就能看到翻牌，卻有四成多加到 6.3bb，完全不直接推。',
    question:'平跟和小加注賺得一樣，翻牌還能打多少？',
    feedback:'87s 的三個選項裡，直接推只比另外兩個少賺 0.015bb。先把頻率放一邊，假設兩家都想看翻牌，算算小加注被跟之後，還有多少籌碼能留到轉牌。',
    sections:[
      {title:'加到 6.3bb，對方還能怎麼回應？',paragraphs:[
        '現在池裡 4.6bb。跟只要再放 1.1bb，看到翻牌時底池 5.7bb，後手 22.9bb。加到 6.3bb 如果被跟，池裡變 14.1bb，後手剩 18.7bb。後手除以底池從約 4 倍變成 1.33 倍。',
        '小加注有機會直接收池，被跟還能看牌面再決定要不要繼續投入。代價是 BTN 可以再推，逼 BB 決定要不要再放 18.7bb。直接推能保證被跟時看到五張公牌，但一開始就得再放 24bb。',
        '87s 不擋 AA、KK、AK。BB 推時，BTN 這些能接的強牌一組都沒少。這是比較全下候選牌時可以考慮的一點。不過原解 87s 推也有 0.763bb，只比跟少 0.015bb。',
      ],chart:connectors('87s')},
      {title:'把兩張牌各往下移一格',paragraphs:[
        '76s 也一樣，平跟和小加注都是 0.737bb。推只剩 0.657bb，這次差到 0.080bb。兩手看起來都是同花連張，也都沒擋到大對，光靠 blocker 就沒辦法說明這段差距。',
        '先看 BTN 可能接的中對。遇到 77，87s 的 8 還比 7 大，76s 兩張都沒高過 7。遇到 88，87s 雖然很難靠一對反超，卻也擋掉一半 88。這些效果要按對手實際會接的組合數加權，才能判斷最後差多少。',
      ],chart:connectors('76s')},
    ],
    rule:'分開估跟、小加注、推。想減少尺寸時，先看哪兩個行動最接近，再想整個加注範圍會少掉哪些牌。',
    transfer:'如果把 87s 移到小盲，一樣可以在平跟和小 3bet 之間隨便挑嗎？',
    resolution:'同一個 BTN 開到 2.1bb，小盲拿 87s 跟約打平，加到 6bb 卻比蓋少 0.150bb。小盲還有 BB 沒行動，跟注要再付 1.6bb，連加注尺寸也換了。',
  },
];
