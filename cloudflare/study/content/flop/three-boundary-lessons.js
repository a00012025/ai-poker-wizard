import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {planReplay} from '../../replay-motion.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';

const kingBB='c30-BB3-Ks7d2h-vs-R4p5',kingHJ='hj3-Ks7d2h-X-vs-R3p8';
const queenBB='c30-BB3-QhQd6h-vs-R4p5',queenHJ='hj3-QhQd6h-X-vs-R3p8';
const aceKing=['AcKs','AhKc','AcKh','AhKh'];
const before=id=>nodes[id].parent;
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const round=(x,d=2)=>+x.toFixed(d);
const percent=(x,d=1)=>round(100*x,d);
const cards=(combos,read)=>combos.map(c=>[boardText(c),read(c)]);
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);

function evidence(id,other,combo){
  return {nodeIds:[before(id),id,before(other),other],spectrum:before(id),
    focus:handClass(combo),replyStudy:{id,combo}};
}

function callValues(ids,combos){
  return ids.flatMap(id=>combos.map(c=>{
    const {ev}=suitDecision(id,c);
    return [nodes[id].actor+' '+boardText(c),round(ev[index(id,'C')]-ev[index(id,'F')],3)];
  }));
}

// The caller holds 9c8c. The bettor's reach already includes the specified bet.
function kingBets(id){
  const seat=nodes[before(id)].actor;
  const rows=legalReplies('9c8c',jointDeal(id).find(p=>p.pos===seat).rows);
  const share=keep=>percent(mass(rows.filter(keep))/mass(rows),2);
  return [
    [seat+' 一對 7 或 2',share(({key:[a,b]})=>
      [a,b].some(k=>'72'.includes(k))&&[a,b].some(k=>!'K72'.includes(k)))],
    [seat+' 有 K 或 88+',share(({key})=>key.includes('K')||/^(AA|QQ|JJ|TT|99|88)$/.test(key))],
  ];
}

function jacks(id,code){
  const r=replyEquity(id,'JdJc'),raise=r.actions.find(a=>a.code===code);
  return [[r.hero+' 被跟',percent(r.call.equity)],
    [r.hero+(code==='RAI'?' 遇全下':' 遇加到 11.3bb'),percent(raise.equity)]];
}

function heartDraws(combo){
  const jam=index(queenHJ,'RAI');
  const hands=legalReplies(combo,suitDecisions(queenHJ));
  return round(hands.filter(r=>r.combo[1]==='h'&&r.combo[3]==='h')
    .reduce((sum,r)=>sum+r.reach*r.freq[jam],0));
}

function jamCalls(){
  const {pot,seats}=planReplay(nodes[queenHJ]).steps.at(-1);
  const left=seats.find(s=>s.name==='BTN').behind;
  const final=pot+left+seats.find(s=>s.name==='HJ').behind;
  return cards(aceKing,c=>{
    const jam=replyEquity(queenHJ,c).actions.find(a=>a.code==='RAI');
    return round(final*jam.equity-left);
  });
}

export const threeBoundaryLessons=[
  {
    id:'three-boundary-king',title:'K high 乾燥面，為什麼 J high 棄牌，9 high 反而能跟？',
    tags:['Chip EV','30bb','3bet','BTN','BB','HJ','後門順子','過牌加注','JJ'],
    ...evidence(kingBB,kingHJ,'JdJc'),
    replayFrom:kingBB,holding:'9c8c',focusByNode:{[kingBB]:'98s'},
    intro:'30bb，BTN 開到 2.1bb，大盲 3bet 到 8.2bb，BTN 跟。翻牌 K♠️7🔷2❤️，底池 17.9bb，大盲打 4.5bb。BTN 拿 9☘️8☘️ 有 98% 跟注，換成 J☘️9☘️ 卻有 98% 棄牌。',
    question:'兩手都沒有後門花。J 比 8 大，轉牌中一對理論上也比較好打，怎麼會先放棄 J9？',
    feedback:'如果現在就把公共牌發完，J9 確實比較常贏，攤牌權益有 22.3%，98 只有 18.1%。差別在於轉牌沒中一對時，哪幾張牌還能讓你繼續？',
    sections:[
      {title:'把轉牌的 6 和 T 各發一次',paragraphs:[
        '假設你拿 98。轉牌來 6，現在有 6789，河牌 5 或 T 都成順。轉牌來 T，現在有 789T，河牌 6 或 J 都成順。兩種轉牌一共八張，每一張都讓你從 9 高變成聽雙頭順。',
        '換成 J9，轉牌來 T 也不差，河牌 8 能湊到 J high 順，Q 能湊到 K high 順。但來 6 呢？剩一張牌，已經湊不出順子了。要是大盲再打，J high 原本還有機會贏過對手沒中對的高牌，現在可能得放棄。',
        '再看另一桌。HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。同一張翻牌，HJ 過牌，BTN 在 15.1bb 裡打 3.8bb。兩邊都打約 25% 底池，跟到同額只要約 17% 的攤牌權益。這次連 98 跟注都虧超過 1bb。',
      ],chart:chart('跟注比現在棄牌多拿多少？',()=>callValues([kingBB,kingHJ],['9c8c','Jc9c']),
        '上兩手是 BTN 面對大盲，下面換成 HJ 面對 BTN。98 能聽雙頭順的轉牌沒變，對手拿來下注的牌卻不一樣了。',null,'bb',2)},
      {title:'中一張 9，能超過多少原本領先你的牌？',paragraphs:[
        '先固定自己拿 9☘️8☘️。大盲拿 A7、J7，轉牌發 9，你就從落後變成領先。碰到 AK、JJ，來 9 只是讓你多了一個要不要跟第二槍的決定。',
        '把用到你兩張底牌的組合拿掉，再按每手牌翻前 3bet、翻牌打這個尺寸的比例去算。大盲的下注裡，光是一對 7 或一對 2 就有約 8.14 組。換成 BTN 對 HJ 下注，同一群牌只剩 0.20 組。',
        '這些牌也要逐手看。對手拿 97，來 9 反而讓他中兩對。拿 A9，原本就靠 A high 領先，來 9 還是贏你的 8 踢腳。BTN 這筆下注裡就有約 2.5 組不同花 A9。加上 HJ 轉牌得先行動，很難照搬 BTN 防守大盲的方式。',
      ],chart:chart('拿 9☘️8☘️ 時，這兩群牌各占對手下注範圍多少？',()=>[kingBB,kingHJ].flatMap(kingBets),
        '帶 K 和 88+ 合起來算，KK 只數一次。這裡比較翻牌當下的範圍，尚未指定轉牌花色。')},
      {title:'HJ 拿 98 棄牌，怎麼拿 65 卻會加注？',paragraphs:[
        'HJ 對這筆小注會棄掉四成，另外約 18% 過牌加到 11.3bb。先看 HJ 為什麼拿 K☘️Q🔷 幾乎每次都加注。BTN 會拿 K❤️T♠️ 這類較弱的頂對下注，HJ 有機會向它拿價值。假如 BTN 拿的是 AJ，想靠轉牌的 A 反超，現在就得多跟一些籌碼，或直接棄牌。',
        '7♠️7❤️ 拿到三條卻全部跟。面對 AJ，轉牌一張 A 讓對手中頂對，你還是贏，反而多了願意跟注的牌。這手慢打的 EV 比加到 11.3bb 高約 1.11bb。K☘️Q🔷 選加注與平跟則只差約 0.04bb。',
        '再找現在落後、被跟還有機會改善的牌。6♠️5♠️ 等到 4 或 8 也會聽雙頭順，還能靠黑桃多聽一門。直接跟幾乎打平，加到 11.3bb 約賺 0.13bb。少了後門花的 6☘️5☘️，連加注都虧約 0.44bb。',
      ],chart:chart('HJ 面對 3.8bb，過牌加到 11.3bb 的頻率',()=>cards(['6c5c','6s5s','KcQd','7s7h'],
        c=>percent(suitDecision(kingHJ,c).freq[index(kingHJ,'R11.3')])),
        '後門花也有例外。9♠️8♠️ 跟和加的 EV 都低於棄牌，碰到 BTN 的 A9 和 Q9，發一張 9 仍輸踢腳。','raise')},
      {title:'換到下注的那家，JJ 想被跟還是被加？',followCombo:'JdJc',paragraphs:[
        '回到第一桌，大盲拿 J🔷J☘️。最怕的 K 呢？BTN 連 K☘️Q🔷、K7s 和三條 7 都只跟。反而是 88、A7 和 A2 有一部分直接推，讓大盲的兩張高牌沒辦法用原來的價格看轉牌。',
        '扣掉手上兩張 J，BTN 全下的範圍裡，光是 88 就占了將近一半。所以 JJ 碰到全下，比遇到平跟還常贏。換到第二桌，BTN 同樣拿 JJ，面對 HJ 加到 11.3bb，光是不同花的 KQ 就占這筆加注約 28%。',
        '這裡加到 11.3bb，BTN 再補 7.5bb，底池就有 37.7bb，兩人還各剩 12.4bb。圖上的 35.4% 是直接發到攤牌的結果。轉牌還可能面對 12.4bb 全下，不能用這個數字直接決定 JJ 跟注或再推。',
        '回到 K72，大盲打 4.5bb，BTN 推 21.8bb。要補 17.3bb 爭 61.5bb，打平需要約 28.13%。對 BTN 的全下範圍，A☘️Q☘️ 有 27.88%，A♠️Q♠️ 有 28.25%。後者多了後門花，剛好跨過門檻。兩手都離打平很近，別把這個結果推廣成有後門花的 AQ 一律能跟。',
      ],chart:chart('J🔷J☘️ 下注後，對不同回應的攤牌權益',()=>[
        ...jacks(kingBB,'RAI'),...jacks(kingHJ,'R11.3')],
        '四列都看下注那一方的 JJ 能分回多少底池。前兩列是大盲對 BTN，後兩列是 BTN 對 HJ。至於遇到反擊的機會，第一桌約有 3.8% 遇到全下，第二桌約有 18.7% 遇到加注。')},
    ],
    rule:'跟小注之前，先替自己找一張能反超的轉牌和一張沒中也能繼續的轉牌。遇到加注時，再確認對手哪些強牌原本就會留在平跟。',
    transfer:'回到大盲打 4.5bb、BTN 全下。既然 88 這麼常推，大盲拿 AQ 兩張高牌可以跟注嗎？',
    resolution:'再補 17.3bb 爭 61.5bb，需要約 28.13%。A☘️Q☘️ 有 27.88%，A♠️Q♠️ 有 28.25%。兩手剛好分居門檻兩側，換個對手，只要他少推幾手弱對或多推幾手 K，就值得重新估一次。',
  },
  {
    id:'three-boundary-queen',title:'QQ6 面對全下，AK 的紅心在 A 還是 K 上有差嗎？',
    tags:['Chip EV','30bb','3bet','HJ','BTN','BB','疊牌面','過牌全下','阻擋效應','AK'],
    ...evidence(queenHJ,queenBB,'AcKh'),
    intro:'30bb，HJ 開到 2.1bb，BTN 3bet 到 6.3bb，HJ 跟。翻牌 Q❤️Q🔷6❤️，HJ 過牌，BTN 在 15.1bb 裡打 3.8bb。HJ 把剩下的 23.7bb 全部直接推了。',
    question:'BTN 拿 A❤️K☘️ 和 A☘️K❤️ 都有一張紅心。如果只能挑一手跟，想留下哪一張紅心？',
    feedback:'拿 K❤️ 比較少遇到全下，真的遇到時，跟下去卻比棄牌少約 2.26bb。要弄清楚這個差別，先坐到 HJ 的位置，把會棄牌、會跟、會推的手牌一層一層分開。',
    sections:[
      {title:'先找一手拿到紅心才想跟注的牌',paragraphs:[
        'HJ 拿 K☘️J♠️，對這筆下注有 21.8% 的攤牌權益。跟注 3.8bb 後，底池有 22.7bb，直接發到底只需要約 17%。但轉牌來 K，對手的 AK 還是贏你。來 J 呢？碰到 KK 或任何一張 Q 也沒用。實際跟注的 EV 約負 0.60bb。',
        '把 J♠️ 換成 J❤️。公共牌已經有兩張紅心，轉牌再發紅心，你就多了同花聽牌。對手也少了幾手能拿來下注的雙紅心。跟注 EV 回到零附近，HJ 約有 43% 會跟。',
        '同一張牌面，換成 BTN 開 2.1bb、大盲加到 8.2bb、BTN 跟。大盲在 17.9bb 裡打 4.5bb，也約 25% 底池。這次有位置的 BTN 連 K☘️J♠️ 都常跟。對手換了，下注範圍、底池和後手也不同，兩次跟注的價差不能全算在位置上。',
      ],chart:chart('兩桌都拿 KJ，跟注相對棄牌的 EV',()=>callValues([queenBB,queenHJ],['KcJs','KcJh']),
        'BTN 面對大盲，HJ 面對 BTN。兩桌的 J 換成紅心，跟注都更有利。跟棄接近時，少量 EV 落差也可能受解算收斂影響。',null,'bb',2)},
      {title:'HJ 哪幾手三條會拿去推？',paragraphs:[
        'HJ 這筆過牌全下只占整體約 7.5%。如果把所有 Q 都當成會推的價值牌，會多算很多。先把 Q☘️ 固定住，從 8 踢腳一路換到 J，看看哪兩手最常打光。',
        'Q☘️9☘️ 有九成會推，踢腳更好的 Q☘️J☘️ 卻有九成多只跟。拿 Q9 時，BTN 打這筆小注的 JJ 還有約 2.50 組。改拿 QJ，就剩 1.29 組。反過來，不同花 A9 從 2.26 組增加到 3.01 組。',
        '哪手牌有足夠的權益跟注？讓 BTN 分別拿這兩手，對 HJ 整個全下範圍算一次。六組 JJ 都有超過五成攤牌權益，十二組不同花 A9 全部不到 31%。待會算過跟注成本，就知道為什麼擋掉 JJ、留下 A9 時，有理由等對手再打。',
        '這個解釋有個例外。Q8 跟 Q9 一樣都沒擋 JJ，卻幾乎全部跟注。只看能不能向 JJ 收費，還解釋不了整排踢腳。',
      ],chart:chart('HJ 拿三條，換一張踢腳後的全下頻率',()=>cards(['Qc8c','Qc9c','QcTc','QcJc'],
        c=>percent(suitDecision(queenHJ,c).freq[index(queenHJ,'RAI')])),
        'Q9 全下比平跟多約 0.063bb，QT 兩者相差不到 0.001bb。這張圖用來還原對手會看到哪些三條，實戰拿 QT 不必執著於推多少。','jam')},
      {title:'AK 擋掉的是哪一批聽牌？',followCombo:'AcKh',paragraphs:[
        '回到 BTN。先拿 A☘️K♠️，兩張都不擋紅心。看 HJ 的全下範圍，把每手雙紅心過牌到這裡的權重乘上全下頻率，加起來有 5.45 組。像 K❤️9❤️ 約有 79% 會推，9❤️8❤️ 卻接近全部跟注，兩手不能各算一整組。',
        '換成 A❤️K☘️，拿掉 A❤️8❤️ 這類聽最大同花的牌，還留著 K❤️9❤️、K❤️8❤️。換成 A☘️K❤️，換你擋掉後面這批。結果拿 K❤️ 時，能碰到的雙紅心更少，對方推的三條卻幾乎沒變。',
        '把這兩種 AK 分開算，拿 A❤️ 時，HJ 全下的牌約有三分之一帶 Q。拿 K❤️ 時，這個比例升到 37%。而且一旦連發兩張紅心，A❤️ 有機會反超對手的 K high 同花，K❤️ 卻贏不了對手的 A high 同花。',
      ],chart:chart('BTN 拿到這手 AK，HJ 還有幾組雙紅心會全下？',()=>cards(aceKing,heartDraws),
        '算的是會全下的組合數，還沒除以全下總數。最後一手自己已經在同花聽牌，不能只憑擋掉最多聽牌就判斷它最不想跟。',null,' 組')},
      {title:'現在只剩一個價格，跟下去差幾個 bb？',paragraphs:[
        'BTN 已經打了 3.8bb。面對 HJ 全下，需要再補 19.9bb。兩家各拿 23.7bb 進去，加上原來的 15.1bb，最後底池 62.5bb。沒有下一街要決定了，跟注門檻就是 19.9 除以 62.5，等於 31.84%。',
        '把 HJ 會推的每一手，按能拿到這手牌、又選擇全下的比例去算。A❤️K☘️ 有 32.02%，只比門檻高一點。A☘️K❤️ 剩 28.22%，差了 3% 以上。乘回整個底池，就知道這兩手的跟注成本差多少。',
        '還有一個容易忽略的地方。完全沒有紅心的 A☘️K♠️ 也有 32.02%。A❤️ 能幫自己在連發紅心時贏更多，卻同時擋掉一些對手拿去推的聽牌。最後對整個全下範圍的權益幾乎一樣。',
        '再看大盲 3bet 那桌。大盲打 4.5bb 被 BTN 推回來，補 17.3bb 爭 61.5bb，只要約 28.1%。BTN 拿 Q9s、QJs 都跟注，全下裡卻有 77、K6s 和 A9o。這次 A☘️K❤️ 對全下有約 42.2% equity，跟注很足夠。拿著同一張 K❤️，先確認對方有多少三條真的拿來推。',
      ],chart:chart('用全下範圍試算，BTN 跟注比棄牌多拿多少？',jamCalls,
        '用攤牌權益乘 62.5bb，再扣掉現在要補的 19.9bb。這是根據 HJ 全下範圍算出的結果，前面已經投入的 3.8bb 不用再扣一次。',null,'bb')},
    ],
    rule:'遇到全下，先把需要的勝率算出來，再檢查自己擋住的是對手的價值牌，還是你希望他拿來推的聽牌。勝率只比門檻高不到 1% 時，對手少推一部分聽牌就可能改變決定。',
    transfer:'換成大盲打 4.5bb，BTN 全下。大盲拿 A☘️K❤️ 也得棄牌嗎？',
    resolution:'這次 BTN 拿 Q9s、QJs 都只跟，全下反而常見 77、K6s、A9o。大盲這手 AK 有 42.15%，補 17.3bb 爭 61.5bb 只需要 28.13%。同一張 K❤️ 留在手上，對手願意推的牌換了一批，決定就反過來了。',
  },
];
