import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {byHand,callEV} from '../core/rfi-evidence.js';
import {matchPrice} from './cold-field-lines.js';
import {step} from './jam-small-evidence.js';
import {matchedThirty} from './blind-rare-thirty.js';
import rare from './rare-responses.json' with {type:'json'};

const tags=['翻前','Chip EV','盲戰','BvB','SB','BB','跟注全下'];
const startColors=['call','raise','jam'];
const twelve='bc12-R2-R4.5',afterFour=twelve+'-RAI';
const extras=['98s','Q8o','99'];
const openJam=[['先補盲','bc12-C-RAI'],['先開 2bb','bc12-R2-RAI']];
const short=[['補盲遇 4bb','bc12-C-R4'],['開 2 遇 4.5',twelve]];
const smallJam=[['加到 2.5','bc12-C-R2.5-RAI'],['加到 4','bc12-C-R4-RAI'],['加到 4.5',afterFour]];
const jacks=['KJo','99','85o'];
const lines=[['17bb','bc17-R2.5-R5.5'],['20bb','d20-SB-BB-3']];
const bigJam=[['17bb','bc17-R2.5-RAI'],['20bb','d20-SB-BB-3jam']];
const last=[['17bb',lines[0][1]+'-RAI'],['20bb','d20-SB-BB-4jam'],['25bb','br-bc25-R3-R8-RAI']];
const paired=last.slice(0,2);
const pairs=['77','88','99','TT','AKs'];
const spots=[['17bb','c17-BB-SB','R5.5'],['20bb','c20-BB-SB','R6.5'],['25bb','c25-BB-SB','R8']];
const loose=['T6o','97o','KQo'];
const kings=['K8o','KQo','T6o','97o'];

function rows(paths,hands,read=callEV){
  return ()=>paths.flatMap(([label,id])=>hands.map(h=>[label+' '+h,read(id,h)]));
}

function matchups(id,hero,other){
  return ()=>other.flatMap(k=>hero.map(h=>{
    const {eq}=versus(id,h,'RAI').kept.find(t=>t.name===k);
    return [h+' 對 '+k,percent(eq)];
  }));
}

// Here either blind closes the action. The 1bb ante is already in the pot.
function prices(paths,hands){
  return ()=>paths.flatMap(([name,id])=>{
    const {cost,pot}=matchPrice(id);
    return [[name+' 打平',percent(cost/pot)],...hands.map(h=>
      [name+' '+h,percent((cost+callEV(id,h))/pot)])];
  });
}

const reach=(id,h)=>nodes[id].hands[h].reach;
const pushEdge=(id,h)=>gap(id,h,'RAI','C');
const called=(id,h)=>percent(versus(id,h,'C').eq);

const eight={
  id:'blind-rare-eight',holding:'9s8s',focus:'98s',
  tags:[...tags,'12bb','98s','Q8o','99','補盲','最小加注'],
  nodeIds:['bc12-R2-RAI','c12-SB','c12-BB-SB','bc12-C-RAI','c12-BB-limp',
    'bc12-C-R4',twelve,'bc12-C-R4-RAI',afterFour],
  focusByNode:{'c12-BB-SB':'AQo','c12-BB-limp':'A9o','bc12-C-R4-RAI':'KJo',[afterFour]:'TT'},
  title:'12bb 開到 2bb 被推，小盲拿 98s 能跟，Q8o 卻不行？',
  intro:'八人桌，每人 12bb，棄牌到小盲，你拿 9♠️8♠️ 開到 2bb，大盲全下。原解這手每次跟注。把 9♠️ 換成 Q🔷，手上多了一張高牌，反而每次棄牌。',
  question:'如果你一開始就只補盲，大盲一樣推 12bb，現在多補 1bb，這兩手會換打法嗎？',
  feedback:'先算兩次跟注要拿回幾成底池。再找出對方拿哪些牌推時，你手上的 Q 反而讓你更難贏。',
  sections:[
    step('先開到 2bb，會讓你少賺很多嗎？',[
      '只算籌碼 EV。12bb 小盲整體約 43% 補盲、38% 直接推，只有 1.74% 開到 2bb。拿到 98s，約 73% 直接推，也有約 16% 會開到 2bb。',
      '98s 三個選項只差 0.001bb，Q8o 也一樣。這點差距可能有收斂誤差。真正不宜一起簡化的是 99。它約 96% 補盲，偶爾開到 2bb 也行，每次直接推卻少賺 0.25bb。',
    ],'小盲第一個動作，補盲、開到 2bb 和直接推各比棄牌多多少？',
    ()=>extras.flatMap(h=>[['補盲','C'],['開 2bb','R2'],['推','RAI']].map(([k,c])=>
      [h+' '+k,gap('c12-SB',h,c,'F')])),
    '同一手先比較三個選項。拿 98s 和 Q8o，先補盲都很接近最佳打法，遇到全下卻得分開處理。','bb',extras.flatMap(()=>startColors)),
    step('兩次都被推，先前多放的 1bb 有沒有幫助？',[
      '大盲遇到補盲約 12% 推，遇到 2bb 約 21% 推。先假設你兩次都拿 98s。補盲後跟注比棄牌多 0.335bb，先開到 2bb 再跟，多 0.540bb。',
      'Q8o 兩次跟注都虧。再看 99，你先前明明多放了 1bb，最後跟注卻從多賺 6.482bb 降到 6.127bb。想知道為什麼，得把最後補進去的籌碼加回去。',
    ],'小盲面對大盲推 12bb，跟注比當下棄牌多賺多少？',
    rows(openJam,extras),'只比較已經被推的情況。圖中沒有算進大盲棄牌、過牌或加到其他尺寸的結果。','bb','call'),
    step('99 的跟注便宜了，分到的底池卻少了更多',[
      '兩人打光，各出 12bb 加上全桌 1bb 前注，最後都有 25bb。補盲後還要跟 11bb，權益要 44% 才打平。先開到 2bb，只要跟 10bb，門檻降到 40%。',
      '拿 99 先補盲，跟一次平均分回 11 加 6.482，合計 17.482bb。先開到 2bb，平均只分回 16.127bb。換算成權益，從約 70% 降到 65%。省下 1bb，補不回少拿的 1.355bb。',
    ],'大盲全下，小盲跟注打平的門檻與三手牌從原解倒推的權益',
    prices(openJam,extras),'平分時拿一半。98s 的權益也下降，幅度小於門檻的降幅，所以跟注的 EV 反而提高。','%'),
    step('中了一張 Q，什麼時候比中一張 9 麻煩？',[
      '回到小盲開到 2bb。大盲拿 AQo 約有六成直接推。你拿 Q🔷8♠️，對方原本十二組 AQo 剩九組，按全下比例算還有約 5.4 組。換成 9♠️8♠️，你沒擋到 AQo，會遇到約 7.2 組。',
      '碰上 A❤️Q☘️，翻牌 Q♠️7🔷2☘️，你拿 Q8o 也中頂對，卻輸在踢腳。換成 98s，翻出 9❤️7🔷2☘️ 就是你領先。再讓大盲拿 Q☘️2❤️。同樣是 Q♠️7🔷2☘️，他中了兩對，仍然贏你的 Q🔷8♠️。翻牌只換一張，改成 Q♠️7🔷3☘️，這時才輪到你的 8 踢腳領先。',
    ],'小盲開到 2bb，面對大盲指定的全下手牌，兩手各有多少權益？',
    matchups('c12-BB-SB',extras.slice(0,2),['AQo','K8o','Q2o','A9o']),
    '每種對戰按合法花色和五張公牌抽樣 25 萬次，平分算一半。碰上 A9o，拿 98s 也會遇到踢腳問題。','%'),
    step('只看兩家，Q8o 甚至算得出能跟',[
      '扣掉小盲的兩張牌，把每手大盲全下的組數乘上對戰權益，再除以全下總組數。開到 2bb 後，Q8o 估計有 40.21%，略高於 40%。回頭看原解，跟注仍比棄牌少 0.272bb，倒推只有 38.91%。',
      '這裡只看兩家，沒有重建前六家的棄牌，也有單挑抽樣和公開數值精度的限制。這些因素各影響多少，單靠這張圖分不出來。兩種算法都支持 98s 比 Q8o 更好跟，實際跟棄仍看同桌原解。',
    ],'只按兩家底牌和大盲的全下頻率加權，小盲的估計攤牌權益',
    rows([['先補盲','c12-BB-limp'],['先開 2bb','c12-BB-SB']],extras,
      (id,h)=>percent(versus(id,h,'RAI').eq)),
    '同一桌換個開局。大盲拿 AQo 遇到補盲沒有直接推，遇到最小加注才會拿它推。','%'),
    step('大盲只加到 4.5bb，還要把 98s 推回去嗎？',[
      '先從常見的情況算。小盲補盲，大盲約 13.51% 加到 4bb。98s 可以補 3bb 跟注，或再放 11bb 推。原解全推，卻只比跟注多 0.019bb。',
      '如果先開到 2bb，大盲只有約 0.13% 加到 4.5bb。這時補 2.5bb 跟，底池 10bb，兩家各剩 7.5bb，翻牌你先行動。這次 98s 每次平跟，比推多賺 0.113bb。Q8o 也跟，99 才推。',
      'Q8o 開池後遇到推 12bb 會棄牌，遇到 4.5bb 卻能跟，比棄牌多賺約 0.17bb。別把同樣有 12bb 的兩次決定當成同一個價格。',
    ],'大盲加注後還有後手，小盲推 12bb 比跟注多賺多少？',
    rows(short,extras,pushEdge),'4bb 和 4.5bb 都是大盲的總額。小盲先前投入的籌碼也不同，不能只看大盲多加了半個盲。'),
    step('推了被跟，兩次碰上的牌差在哪裡？',[
      '你拿 98s，先補盲再對 4bb 推，對方約有 105 組跟注，裡面有十二組 AJo。開到 2bb 再對 4.5bb 推，約只剩 1.13 組跟注，一組 AJo 也沒有，卻有約 0.24 組 TT。',
      '碰上 TT，你兩張牌都比對方的口袋對小，只剩約 18% 權益。這裡拿 98s 對 4.5bb 推是試算，沿用大盲原本的跟注打法。對方用這個尺寸的次數非常少，實戰先練熟遇到直接全下的跟棄。',
    ],'假設小盲再推，已經被大盲跟注時的估計攤牌權益',
    rows([['補盲遇 4bb','bc12-C-R4-RAI'],['開 2 遇 4.5',afterFour]],extras,called),
    '只估兩家，沒加上大盲棄牌時的收益。Q8o 兩次都沒有推，拿它當比較用的假設。','%'),
  ],
  transfer:'你拿 Q🔷8♠️ 開到 2bb，原本就打算遇到大盲推 12bb 棄牌。大盲只加到 4.5bb，也跟著棄嗎？',
  resolution:'這次跟注比棄牌多 0.173bb。對手直接全下你會棄，留了 7.5bb 後手，你反而能跟到翻牌。',
  rule:'第一個動作 EV 很接近時，可以沿用自己熟悉的打法。被加注後，重新算這一次的跟注成本和對手願意拿哪些牌打光。',
};

const jack={
  id:'blind-rare-jack',holding:'KsJd',focus:'KJo',
  tags:[...tags,'12bb','KJo','Q7o','85o','99','3bet','4bet'],
  nodeIds:[afterFour,'c12-BB-SB',twelve,'c12-BB-limp','bc12-C-R2.5','bc12-C-R2.5-RAI','bc12-C-R4','bc12-C-R4-RAI'],
  focusByNode:{[twelve]:'AA','bc12-C-R2.5':'99','bc12-C-R4':'99'},
  title:'12bb，大盲 KJo 加到 4.5bb，遇到反推還是要跟？',
  intro:'八人桌，每人 12bb。前面六家棄牌，小盲開到 2bb。你在大盲拿 K♠️J🔷 加到 4.5bb，小盲推。這裡補 7.5bb 跟注，比棄牌多賺 3.147bb。',
  question:'既然最後跟注賺這麼多，拿到 KJo 為什麼不常加到 4.5bb？如果小盲先補盲，又該加到多少？',
  feedback:'先回到小盲剛開池的時候。那時你還不知道對手會不會推。平跟、加到 4.5bb 和直接推，哪兩種最常用？',
  sections:[
    step('省略 4.5bb，能不能把這些牌都改成全下？',[
      '小盲約 1.74% 開到 2bb。大盲遇到這個尺寸，整體約 64% 跟注、21% 直接推，只有約 0.13% 加到 4.5bb。拿到 KJo，則是 58% 平跟、39.5% 全下、2.5% 加到 4.5bb。',
      'KJo 三種打法只差 0.005bb。拿 TT 或 99，加到 4.5bb 也和平跟非常接近，但改成直接推，一次就比平跟少賺約 0.46bb 和 0.35bb。兩手在這裡都以平跟為主，連 AA 也只跟。',
    ],'大盲面對 2bb，加到 4.5bb 或直接推比平跟多賺多少？',
    ()=>[['加到 4.5','R4.5'],['推','RAI']].flatMap(([label,c])=>
      ['KJo','TT','99','85o'].map(h=>[h+' '+label,gap('c12-BB-SB',h,c,'C')])),
    '越接近零，簡化打法的損失越小。少見行動的微差也可能有收斂誤差。'),
    step('KJo 真正常加的是小盲補盲後的 4bb',[
      '小盲如果只補，大盲拿 KJo 約 58% 加到 4bb，還有約 36% 過牌。兩種 EV 顯示相同。小盲若推回來，先前加到 4bb 的 KJo 有約 6.91 組要決定跟棄。',
      '改成小盲先開到 2bb，你加到 4.5bb，遇到反推只剩約 0.31 組 KJo。先前的 2.5% 乘十二是 0.30 組，和最後一手公布的 0.312 組略有出入。下面用最後一步的組數，保留這些小數。',
    ],'小盲推回 12bb，三條路各有幾組大盲的牌要決定跟棄？',
    rows(smallJam,jacks,reach),
    '前兩組是小盲先補盲，最後一組是先開到 2bb。只算大盲先前選了這個尺寸的組數，沒有再乘上小盲的全下率。',' 組','raise'),
    step('4.5bb 那桌還少補半個盲，怎麼 99 反而少賺 3bb？',[
      '兩次打光都爭 25bb。先加到 4bb，跟注還差 8bb。加到 4.5bb，最後只補 7.5bb。門檻從 32% 降至 30%。',
      '可是 99 先加到 4bb 再跟，平均能分回 14.399bb。加到 4.5bb 再跟，只分回 10.885bb。扣掉各自最後要補的籌碼，跟注相對棄牌的 EV 從 6.399bb 降到 3.385bb。',
    ],'大盲遇到反推，跟注的打平門檻和從原解倒推的權益',
    prices(smallJam,jacks),
    '三次都只剩跟注和棄牌。先加到 2.5bb 的那桌還要補 9.5bb，KJo 仍然夠，85o 三次都不夠。','%'),
    step('手上有兩張 9，先看小盲拿哪幾對推',[
      '你拿 9♠️9🔷。小盲補盲遇到 4bb，約有 5.70 組 77、5.56 組 88 推，TT 和 AA 都沒有推。遇到 88，估計你能分到約 82% 的底池。',
      '小盲先開到 2bb 再對 4.5bb 推，77 不見了，88 只剩約 0.24 組。還多了約 0.40 組 TT 和 0.44 組 AA。碰到這兩手大對子，99 各只有約兩成權益。',
    ],'已知大盲底牌，小盲反推的牌裡有多少是口袋對？',
    rows([['加到 2.5','bc12-C-R2.5'],['加到 4','bc12-C-R4'],['加到 4.5',twelve]],jacks,(id,h)=>{
      const g=versus(id,h,'RAI');
      return shareOf(g,g.kept.filter(v=>v.name.length===2).map(v=>v.name));
    }),
    '先扣兩張大盲底牌，再按小盲最後全下的組數估計。小盲面對 4.5bb 的明細，比面對大盲直接全下少了 54o，沒有替它假設打法。','%','jam'),
    step('大盲手裡沒有對子，哪兩張高牌能派上用場？',[
      '換回大盲 KJo，已經加到 4.5bb。碰上 TT，K 和 J 都能讓你反超。換成 Q7o，單中一張 7 還是落後，估計權益只剩約 28%。',
      '小盲還有 QTo 會推。翻牌 Q♠️6🔷2☘️，你拿 Q❤️7🔷 對 Q☘️T❤️，兩人都中頂對，你的踢腳比較小。發牌前 KJo 對 QTo 還有約六成權益，Q7o 卻不到三成。',
    ],'小盲開到 2bb 再反推，KJo 和 Q7o 對上四種牌的攤牌權益',
    matchups(twelve,['KJo','Q7o'],['TT','KJs','QTo','A4s']),
    '每種對戰取 25 萬次合法花色和公牌抽樣，平分算一半。只看兩家，沒有重建前六家的棄牌。','%'),
    step('真正該避免的是因為前面加過，就跟完剩下的 7.5bb',[
      '大盲加到 4.5bb 後遇到全下，約七成跟注。最後要棄的四手是 Q7o、J4o、T7o、85o。合計只有 0.504 組，除以走到這一步的 1.696 組，仍然接近三成。',
      '拿 85o，先前加到 4.5bb 只比平跟少 0.005bb。現在若多跟一次，卻比棄牌少 1.564bb。兩筆都是在各自輪到你時算，一開始不會每次都面對這筆全下。',
    ],'大盲加到 4.5bb 遇到全下，跟注相對於棄牌的 EV',
    ()=>byHand(['KJo','KQo','99','Q7o','J4o','T7o','85o'],h=>callEV(afterFour,h)),
    '圖中只列七手。另外 AJs、ATs、AQo 和 TT 也走得到這一步，四手都跟注。','bb','call'),
  ],
  transfer:'小盲只補盲，你拿 8♠️5🔷 加到 4bb。他再推，跟注比剛才的情況好一點，能跟了嗎？',
  resolution:'跟注仍比棄牌少賺 0.87bb。換成 KJo，三種尺寸遇到反推都能跟，但小盲還沒反推之前，兩手都不需要靠少見的 4.5bb 才能打好。',
  rule:'先挑能替代少見尺寸的打法，再替真的加出這個尺寸的牌準備跟棄。前者差幾千分之一個盲，後者可能差一個盲以上。',
};

// Deliberately omit earlier folds for this check. Compare the estimate to
// the original decision before making a recommendation between flat and jam.
function shoveEstimate(id,h){
  const price=matchPrice(id);
  const before=nodes[nodes[id].parent].pot;
  const risk=price.pot-before-price.cost;
  const call=versus(id,h,'C');
  return +((1-call.share)*before+call.share*(price.pot*call.eq-risk)).toFixed(3);
}

const nines={
  id:'blind-rare-nines',holding:'9s9d',focus:'99',
  tags:[...tags,'17bb','20bb','77','88','99','TT','AKs','4bet','阻擋效應'],
  nodeIds:[lines[0][1],lines[1][1],...paired.map(([,id])=>id),...bigJam.map(([,id])=>id),
    'c17-SB','c20-SB','c17-BB-SB','c20-BB-SB'],
  title:'17bb 小盲遇到大盲加到 5.5bb，77 推、88 跟，99 怎麼辦？',
  intro:'每人 17bb，棄牌到你的小盲。你拿 9♠️9🔷 開到 2.5bb，大盲加到 5.5bb。你能補 3bb 平跟，也能推回 17bb。原解平跟約 50%，兩種選擇只差 0.001bb。',
  question:'如果你想少記一個混合比例，77、88、99、TT 都一律平跟，哪一手放棄的價值最多？',
  feedback:'先分清楚大盲加到 5.5bb 和直接推的兩批牌。再看你推回去，對手會拿哪些對子跟注。',
  sections:[
    step('先把最常碰到的全下處理好',[
      '17bb 小盲約六成七的 99 開到 2.5bb，其餘補盲。大盲面對這個開池尺寸，約 15% 直接推，只有約 0.96% 加到 5.5bb。遇到直接推，99 補 14.5bb 爭 35bb，每次都跟。',
      '換成每人 20bb，小盲約 86% 的 99 開到 3bb。大盲約 13% 直接推，約 0.52% 加到 6.5bb。遇到全下，99 要補 17bb，爭 41bb 的底池。兩桌就連 77 跟注也都很有利。',
    ],'大盲直接推，小盲跟注全下比棄牌多賺多少？',
    rows(bigJam,pairs),'這些小盲的牌都選了開池。17bb 的 77 約三成五開到 2.5bb，到了 20bb 則約六成四開到 3bb。','bb','call'),
    step('大盲 3bet 到 5.5bb 或 6.5bb，88 和 99 怎麼選？',[
      '回到 17bb，小盲面對 5.5bb。平跟後底池 12bb，兩人各剩 11.5bb，你先行動。77 每次推，88 每次跟，99 約一半推，到了 TT 又每次都推。大盲加到 5.5bb 的牌裡，沒有 88，卻有約 0.82 組 99。',
      '到了 20bb，大盲加到 6.5bb。小盲平跟要補 3.5bb，跟完底池 14bb，各剩 13.5bb。77 和 99 都只剩約四分之一推。TT 仍幾乎全推，AKs 兩桌都推。',
    ],'大盲再加注但沒全下，小盲各手牌推回去的比例',
    rows(lines,pairs,(id,h)=>rate(id,'RAI',h)),
    '17bb 的小盲約有 4 組 99 開到 2.5bb，乘上 49.55% 後約 1.98 組推回去。起點是先前開池的四組，不能直接拿六組 99 對半分。','%','jam'),
    step('拿 99 會少碰到幾組也拿 99 跟注的大盲？',[
      '先拿 88。17bb 大盲約 0.816 組 99 會加到 5.5bb，遇到反推每次都跟。只看對手這手牌，88 已經落後。你改拿 TT，同樣會碰上 0.816 組 99，這次換你領先。',
      '自己拿 9♠️9🔷 呢？大盲只剩 9❤️9☘️ 這種搭配。六種裡剩一種，原本 0.816 組就只剩 0.136 組。20bb 同樣算一次，從 0.156 組剩 0.026 組。大盲真拿到 99，兩桌都毫不猶豫地跟。按他的原解，跟注分別比棄牌多 6.110bb 和 5.823bb。',
    ],'已知小盲的口袋對，大盲再加注後用 99 跟注全下的組數',
    rows(paired,['88','99','TT'],(id,h)=>+versus(id,h,'C').kept.find(t=>t.name==='99').w.toFixed(3)),
    '17bb 的 88 原解沒有推。這一列假設它改推，沿用大盲原本的跟注範圍。',' 組','call'),
    step('擋到跟注，也可能一併擋掉棄牌',[
      '17bb 的大盲也會拿 97o 加到 5.5bb，遇到反推就棄。當你拿 88，還有 0.48 組 97o。當你拿 99，兩張 9 擋掉十二種搭配中的六種，只剩 0.24 組。',
      '所有牌一起算，大盲遇到 99 約有 4.68 組棄、7.12 組跟。用 4.68 除以合計的 11.80 組，約四成棄牌。換成 88，棄牌約 4.38 組，跟注 7.80 組，棄牌率約 36%。',
    ],'小盲推回去，大盲有多常棄牌？',
    rows(paired,pairs,(id,h)=>percent(versus(id,h,'F').share)),
    '只看走到這裡的兩家。拿 AKs 還擋到願意跟注的 AKs 和 AQs，兩桌估計都有約 42% 讓大盲棄牌。','%','fold'),
    step('77 和 88 被跟注時，結果竟然很像',[
      '17bb 的 77 和 88 都沒擋到任何大盲會跟的牌。那 7.80 組跟注裡有 JJ、TT、99，其他都是兩張比 8 大的高牌。對上這些牌，77 和 88 估計都能分到約 39% 底池。',
      '77 推得更多，不能只從被跟注時的權益解釋。你平跟時能留下大盲的 97o、86o 和 K8o。若翻牌是 8❤️5♠️2☘️，88 中暗三條，77 還得擔心對手拿到 8。平跟可以打翻牌，EV 要另外查。',
    ],'小盲推、確定大盲跟注時的估計攤牌權益',
    rows(paired,pairs,called),
    '每種對戰按合法花色和五張公牌抽樣 25 萬次，平分各半。這裡沒有計入大盲棄牌，也沒有模擬翻後下注。','%'),
    step('能不能用這兩張圖直接算出全下的價值？',[
      '試算 17bb 的 99。推回去多放 14.5bb，對方棄牌就贏眼前的 9bb。被跟時按 41.81% 分 35bb，扣掉 14.5bb 還多約 0.13bb。棄牌約 40%、跟注約 60%，合計估計多賺約 3.65bb。',
      '同一手原解推只比棄牌多 2.784bb。兩家估算沒考慮前六家的棄牌，對戰勝率有抽樣誤差，大盲加到 5.5bb 的情境也極少出現。這裡只能確認有落差，無法把差額全部算在其中一項。',
    ],'17bb，小盲推回去比棄牌多賺多少？兩家試算和原解',
    ()=>['77','99','TT','AKs'].flatMap(h=>[
      [h+' 試算',shoveEstimate(paired[0][1],h)],[h+' 原解',gap(lines[0][1],h,'RAI','F')],
    ]),
    '兩家試算對 99 估得較高，對 AKs 卻較低。誤差比 99 跟或推的差額大得多，不能拿來取代原解選打法。'),
    step('最容易一起記的兩手，代價差多少？',[
      '17bb 的四手口袋對都改成只跟，TT 一次少賺 0.084bb，77 少賺 0.066bb，99 只差 0.001bb。若連 AKs 也想先跟再看牌，一次少 0.868bb，損失明顯多了。',
      '20bb 的 TT 接近每次都推，和跟注卻只差 0.012bb。99 以平跟為主，推少賺 0.009bb。這種小差距可能有收斂誤差，實戰先記住 AKs 反推和遇到直接全下要跟的牌。',
    ],'小盲面對 5.5bb 或 6.5bb，反推比跟注多賺多少？',
    rows(lines,pairs,pushEdge),
    '正值表示推比跟好，負值表示平跟更好。這次的比較包括平跟之後的打法。'),
  ],
  transfer:'每人 17bb，你拿 8♠️8🔷 開到 2.5bb。大盲直接推，能不能因為 88 面對 5.5bb 不推，就把這手棄掉？',
  resolution:'大盲直接推，88 跟注比棄牌多賺 7.466bb。你自己要不要推，和你能不能跟他的全下，面對的是兩批不同的牌。',
  rule:'遇到常見的直接全下，先守住跟注有明顯好處的牌。對手只加一點時，再比較平跟和反推差多少，不必硬背 99 的混合比例。',
};

const six={
  id:'blind-rare-six',holding:'Ts6d',focus:'T6o',
  tags:[...tags,'17bb','20bb','25bb','T6o','97o','K8o','KQo','3bet','4bet'],
  nodeIds:['d20-SB-BB-4jam','c20-BB-SB','d20-SB-BB-3','c17-BB-SB','bc17-R2.5-R5.5',
    paired[0][1],'c25-BB-SB','bc25-R3-R8',last[2][1]],
  focusByNode:{'d20-SB-BB-3':'KQo','bc17-R2.5-R5.5':'K8o','bc25-R3-R8':'TT'},
  title:'大盲 T6o 遇到 3bb 幾乎都棄牌，為什麼還偶爾加到 6.5bb？',
  intro:'八人桌，每人 20bb。前六家棄牌，小盲開到 3bb。你在大盲拿 T♠️6🔷 加到 6.5bb，小盲再推。你現在該棄牌，若補 13.5bb 跟注，一次平均少賺約 2bb。',
  question:'既然加到 6.5bb 還得棄，是不是一開始就該棄？如果兩家都加深到 25bb，小盲還是開 3bb 呢？',
  feedback:'先分開兩次棄牌的價值。面對小盲開到 3bb，大盲加到 6.5bb 和棄牌差多少 EV？小盲反推後，再看跟注和棄牌差多少。',
  sections:[
    step('先把小盲的開池從 2.5bb 換成 3bb',[
      '每人 17bb，小盲開到 2.5bb。你補 1.5bb 就能看 6bb 的底池，拿 T6o 約 97% 平跟，其餘加到 5.5bb。每人 20bb，小盲開到 3bb，你得補 2bb 看 7bb 的底池。這次約 97% 棄牌，其餘加到 6.5bb。',
      '再看 25bb。小盲也是開到 3bb，T6o 仍然不平跟，但約 24% 加到 8bb。這裡有位置仍要比較成本，大盲還有加注讓小盲棄牌的機會。',
    ],'大盲拿 T6o，遇到小盲開池後怎麼分配棄牌、跟注和再加注？',
    ()=>spots.flatMap(([name,id,c])=>[['棄','F'],['跟','C'],['加注',c]].map(([label,code])=>
      [name+' '+label,rate(id,code,'T6o')])),
    '再加注只計沒有全下的尺寸。這三桌 T6o 都沒有直接推，前兩桌還一起改了開池尺寸和碼量。','%',spots.flatMap(()=>['fold','call','raise'])),
    step('頻率從 3% 換到 24%，一定要特別記嗎？',[
      '在 20bb 和 25bb 這兩桌，T6o 再加注的 EV 都和棄牌相同。即使拿 T6o 每次都棄牌，按這份解的精度也看不出明顯損失。若改成直接推，分別比棄牌少 0.319bb 和 0.466bb。',
      '17bb 的 T6o 平跟和加注都比棄牌多 0.022bb。遇到一位開得偏緊、又不太肯棄牌的小盲，不需要為了湊足這幾次再加注，就放棄平跟。',
    ],'大盲拿 T6o 面對開池，三種打法各比棄牌多賺多少？',
    ()=>spots.flatMap(([name,id,c])=>[['跟','C'],['加注',c],['全下','RAI']].map(([label,code])=>
      [name+' '+label,gap(id,'T6o',code,'F')])),
    '相同或很接近的數值可能有四捨五入和收斂誤差。三種開池範圍固定用各桌原解，沒有替特定對手重算。','bb',spots.flatMap(()=>startColors)),
    step('哪些手牌真的會拿來再加一次？',[
      '17bb 大盲整體只有約 0.96% 加到 5.5bb，20bb 約 0.52% 加到 6.5bb。25bb 加到 8bb 比較常見，約 4.55%。這些是所有手牌的頻率，和上一張 T6o 的比例不同。',
      '大盲遇到小盲反推，25bb 有 2.88 組 T6o，KQo 卻不到一組。拿 KQo 面對 3bb，約 93% 先跟就好。這時你只知道有幾組牌加到 8bb，還不知道被推後有幾組願意跟。',
      '25bb 的 T6o 遇到小盲推，這 2.88 組全部棄牌。要再補 17bb，跟注平均卻只分回約 14.17bb。和最初要加注幾次相比，跟錯這一次損失的 2.83bb 更值得注意。',
    ],'小盲反推時，三桌大盲先前用非全下 3bet 的組數',
    rows(last,loose,reach),
    '以最後決策公布的組數為準。前次顯示的再加注頻率取到的位數有限，直接乘上十二可能有小幅出入。',' 組','raise'),
    step('都要拿回約三分之一，T6o 還差多少？',[
      '17bb 大盲已放 5.5bb，還要跟 11.5bb 爭 35bb。20bb 已放 6.5bb，跟 13.5bb 爭 41bb。25bb 已放 8bb，跟 17bb 爭 51bb。門檻全在 33% 附近。',
      'T6o 最多只能分回約 28%。換成 97o，三桌都不到三成。能跟的 KQo 在 25bb 分到的比例比在 17bb 低，仍比打平門檻高出一截。',
    ],'大盲面對小盲 4bet 全下，跟注的打平門檻和原解倒推權益',
    prices(last,loose),
    '每組第一列是門檻，其他三列把跟注成本加回跟注 EV，再除以跟注後的底池。只算籌碼。','%'),
    step('看到小盲拿 KJo 推，換一張踢腳差很多',[
      '回到 20bb 這桌。小盲拿 KJo 開到 3bb，遇到 6.5bb 約 44% 推。大盲拿 K8o 或 KQo，都擋掉三種 KJo 的花色搭配。翻牌若是 K☘️7🔷2❤️，你拿 K8o 會被 KJo 壓著，拿 KQo 卻能領先。',
      '遇到 TT，T6o 擋住一半的組合，真碰上時反而只分得到約 9%。KQo 沒有擋到 TT，但兩張都比 T 大，估計有約 43% 權益。',
    ],'20bb，大盲四手牌對上小盲三手全下牌的估計權益',
    matchups(lines[1][1],kings,['TT','KJo','KQo']),
    '每種對戰按合法花色和五張公牌抽樣 25 萬次，平分算一半。這裡只比較已經遇到指定底牌的情況。','%'),
    step('大盲拿著 KQo，對方還有幾組 KQo？',[
      '面對 6.5bb，20bb 的小盲約有 6.48 組 KQo 開池，這批牌全推。你拿 K♠️8🔷，對手的 KQo 剩九種花色搭配，還有約 4.86 組。你換成 K♠️Q🔷，對方 K 和 Q 各剩三張。',
      '三乘三共九種搭配，其中紅心和梅花各一組同花，扣掉後還有七種不同花，6.48 乘上十二分之七是 3.78。對方仍然能拿到 KQo。單挑相同的 KQo，平分算一半，你平均分回一半底池。',
    ],'大盲拿不同底牌，小盲還有幾組 KQo 和 TT 推回 20bb？',
    ()=>['KQo','TT'].flatMap(k=>kings.map(h=>{
      const v=versus(lines[1][1],h,'RAI').kept.find(t=>t.name===k);
      return [h+' 對 '+k,+v.w.toFixed(3)];
    })),
    '先乘上小盲開池和反推的頻率，再扣掉大盲的兩張牌。T6o 擋到 TT，卻完全沒擋到 KQo。',' 組','jam'),
    step('前面幾乎都平跟的 K8o，這次能不能補完？',[
      '20bb 大盲拿 K8o 面對 3bb，97.5% 平跟，其餘加到 6.5bb，兩個選項的 EV 都比棄牌多 0.561bb。但你真的加到 6.5bb 又被推，現在跟注反而比棄牌少 0.723bb。',
      'KQo 面對 3bb 也有 89% 平跟。只有約 0.43 組會先加到 6.5bb，但這些牌遇到反推都跟。從對方最後怎麼打倒推他的第一個動作，很容易把少見的加注想成常態。',
    ],'17bb、20bb，大盲加注後遇到全下，跟注相對棄牌的 EV',
    rows(paired,['K8o',...loose]),
    'K8o、T6o 和 97o 在這兩桌遇到反推都棄牌，KQo 都跟。25bb 的 K8o 一開始就選平跟，沒有再跟注全下的決策。','bb','call'),
  ],
  transfer:'25bb，T♠️6🔷 面對 3bb，原解有約四分之一會加到 8bb。若小盲反推，這些牌該跟幾次？',
  resolution:'全部棄牌。要補 17bb，原解倒推平均只分回約 14.17bb，一次跟錯就少 2.829bb。反而是一開始少加注幾次，幾乎看不到損失。',
  rule:'實戰先處理容易犯大錯的決定。大盲能用弱牌再加注，不代表被反推後也該拿它跟到底。',
};

const rootHundred='br-c100-SB-R4',vsTwelve=rootHundred+'-R12',vsTwentySeven=vsTwelve+'-R27';
const vsFortyThree=vsTwentySeven+'-R43',earlyShove=vsTwelve+'-RAI',lateShove=vsFortyThree+'-RAI';
const premiums=['AKs','AKo','AA'];
const rareHands=['AKs','KQo','ATo','K9o'];

const fortyThree={
  id:'blind-rare-forty-three',holding:'AsKs',focus:'AKs',
  tags:[...tags,'100bb','4bet','5bet','6bet','AKs','AA','KQo','ATo','K9o'],
  nodeIds:[lateShove,vsTwentySeven,vsFortyThree,rootHundred,vsTwelve,earlyShove,vsTwentySeven+'-RAI','c100-SB'],
  title:'100bb 大盲 AKs，最後跟注能多賺 31bb，為什麼幾乎不加到 43bb？',
  intro:'八人桌，每人 100bb，棄牌到小盲開到 4bb。你在大盲拿 A♠️K♠️ 加到 12bb。小盲加到 27bb，你再加到 43bb，他全下。你補 57bb 跟注，比棄牌多賺 30.863bb。',
  question:'回到小盲剛加到 27bb 的時候。要不要為了等他推，把 AKs 都加到 43bb？換成 A♠️K🔷 或 A♠️A🔷 呢？',
  feedback:'碰上全下時，前面放進去的 43bb 已經在底池裡。把時間往前推一步，看你當時還能留住多少籌碼，對方又有幾種回應。',
  sections:[
    step('遇到 27bb，先把 AKs、AKo 和 AA 分開',[
      '小盲開到 4bb，大盲拿這三手都加到 12bb。小盲約一半棄牌、三分之一平跟，約 15% 加到 27bb。再輪到大盲，可以補 15bb 看翻牌、加到 43bb，或再放 88bb 全下。',
      '拿 AKs 約三分之一平跟，其餘幾乎都推。換成 AKo，每次直接推。拿到 AA 卻每次都跟，留下 73bb 後手，在 55bb 的底池裡有位置打翻牌。',
    ],'大盲面對小盲 4bet 到 27bb，三手牌接下來怎麼打？',
    ()=>premiums.flatMap(h=>[['跟','C'],['加到 43','R43'],['推','RAI']].map(([k,c])=>
      [h+' '+k,rate(vsTwentySeven,c,h)])),
    '三手都沒有棄牌。AKs 約 0.50% 加到 43bb，分母只算大盲拿到 AKs 又遇到小盲加到 27bb 的時候。','%',premiums.flatMap(()=>startColors)),
    step('都拿到 AK，改成一律全下會少賺多少？',[
      'AKs 平跟和直接推都比棄牌多 21.726bb，加到 43bb 反而少 0.031bb。AKo 推比跟多 0.228bb。這兩手在這桌簡化成全下，看不出明顯損失。',
      '若連 AA 也一起推，就比跟注少賺 5.059bb。小盲確實會拿 KQo 和 ATo 加到 27bb，遇到全下兩手都棄。平跟能讓這批牌留下來看翻牌。它們翻後會再放多少，單靠這裡的數字分不出來。',
    ],'大盲直接推或加到 43bb，EV 各比跟到 27bb 多多少？',
    ()=>[['推','RAI'],['加到 43','R43']].flatMap(([label,c])=>premiums.map(h=>
      [h+' '+label,gap(vsTwentySeven,h,c,'C')])),
    '只看大盲已經放了 12bb 的決定。AA 推仍比棄牌多賺 60.113bb，但平跟能多賺 65.172bb。'),
    step('大盲偶爾加到 43bb，究竟有幾組牌？',[
      '大盲遇到 27bb，所有牌合計約 18.34% 推，只有 0.0355% 加到 43bb。把每手先前加到 12bb 的組數乘上這次的加注率，AKs 約 0.020 組，另外三手各約 0.012 組，總共約 0.056 組。',
      '這三手平常怎麼打？KQo 和 ATo 超過 99% 平跟，K9o 約 99% 棄牌。K9o 加到 43bb 還比棄牌少 0.325bb。這條路極少用到，可能有收斂誤差，實戰可以省掉這幾次加注。',
      '拿 KQo 面對 27bb，推比棄牌多賺約 0.86bb，加到 43bb 約賺 1.97bb，平跟卻能賺約 2.33bb。可以省掉很少用的 43bb，別連最有價值的平跟也一起省掉。',
    ],'小盲加到 27bb，大盲四手牌再加到 43bb 的組數',
    ()=>byHand(rareHands,h=>{
      const n=nodes[vsTwentySeven];
      return +comboWeight(h,n.hands[h],n.actions.findIndex(a=>a.code==='R43')).toFixed(3);
    }),
    '只算大盲選擇這個尺寸的組數，沒乘上小盲反推的機率。AKs 實際只有四種花色搭配，公布的權重卻合計 4.016 組。這點出入讓我們只能把組數當近似值。',' 組','raise'),
    step('你加到 43bb，小盲有多常推？',[
      '小盲已經加到 27bb。大盲加到 43bb 後，底池有 71bb。小盲可以再放 73bb 全下，也可以補 16bb，留下 57bb 打 87bb 的底池。整體約 39% 推、32% 跟、29% 棄。',
      '小盲也拿 AKs 或 AKo 時，每次都推。換成 AQs，約 47% 推，另外約 53% 平跟，兩個選擇只差 0.007bb。KQo 跟和推都不划算，每次棄牌。K5s 卻會跟，跟注比棄牌多 1.572bb。大盲拿 AKs 加到 43bb，還會碰到這些牌跟你打翻牌。',
    ],'小盲面對大盲的 43bb，跟注或推 100bb 比棄牌多多少？',
    ()=>['AKs','AKo','AQs','KQo','K5s'].flatMap(h=>[
      [h+' 跟',callEV(vsFortyThree,h)],[h+' 推',gap(vsFortyThree,h,'RAI','F')],
    ]),
    '小盲整體的全下率還沒扣掉大盲的 AKs。這個尺寸極少出現，不能看見這次 K5s 跟注，就當成遇到 5bet 都能照做。','bb',Array(5).fill(['call','jam']).flat()),
    step('你拿 A♠️K♠️，小盲的 AKs 只少了一組',[
      '回到大盲。你拿 A♠️K♠️，小盲的 AA 和 KK 都從六種搭配剩三種。小盲自己的 AKs 卻只少黑桃一種。三種搭配乘上先前開到 4bb 的 48%，再考慮到他每次加到 27bb、最後每次推，還有 1.44 組。',
      '你換成 K♠️Q🔷，小盲的 AKs 同樣剩三種，KK 仍只剩三種。這次六種 AA 都在，會推的 AKo 也從約 0.76 組增加到 1.13 組。就算兩手擋到一樣多的 AKs，碰上其他牌的機會也不同。',
    ],'已知大盲拿哪一手，小盲最後用 AA、KK、AKs、AKo 推的組數',
    ()=>rareHands.slice(0,3).flatMap(h=>{
      const {kept}=versus(vsFortyThree,h,'RAI');
      return ['AA','KK','AKs','AKo'].map(k=>[h+' 對 '+k,+kept.find(t=>t.name===k).w.toFixed(3)]);
    }),
    '每組先寫大盲的牌。把 JJ、AQs 等其他手牌都算進去，只看兩家，大盲拿 AKs 時估計小盲有 4.96 組推，除以剩下的 14.86 組，約 33%。換成 KQo 則約 38%。',' 組','jam'),
    step('少補 31bb，AKs 怎麼反而少賺約 4bb？',[
      '換一條比較短的路。你加到 12bb，小盲不經過 27bb 就直接推 100bb，這也只有約 0.85%。你補 88bb 爭 201bb，AKs 跟注多賺 35.102bb，平均分回 123.102bb。',
      '小盲若先加到 27bb，等你加到 43bb 才推，你補 57bb，跟注只多賺 30.863bb。平均分回 87.863bb，少了 35.239bb。小盲面對 12bb 就推的牌只有 AKo、A4s、A5s。等到 43bb 才推，連 AA 和 KK 都在。',
      '現在回到你只放了 12bb 的時候。光是加到 43bb 就要再放 31bb。只算這次遇到全下又跟注，拿 30.863bb 扣掉剛才的 31bb，還差 0.137bb 才打平。要評估這筆加注，還得算進小盲棄牌時你贏的 40bb，以及他跟到翻牌後的結果。',
    ],'小盲在哪一步推？大盲跟注的打平門檻與 AKs 從原解倒推的權益',
    prices([['已放 12',earlyShove],['已放 43',lateShove]],['AKs']),
    '同樣打光 100bb，再加上全桌 1bb 前注。每次只和當下棄牌相比。這一手 AKs 兩次都跟，最後加到 43bb 的其他牌呢？','%'),
    step('大盲的四手牌，最後只有 AKs 願意跟',[
      '回放的手牌表只看得到 AKs，另外三手各只有 0.012 組，低於一般牌表的顯示門檻。把四手的原解一起算，大盲約有 0.020 組 AKs 全跟，0.036 組 KQo、ATo、K9o 每次都棄牌。用 0.020 除以 0.056，整體跟注率就是 35.71%。',
      '三手裡 ATo 最接近。補 57bb 跟，平均只分回 52.090bb，等於約 25.92% 權益，還不到 28.36%。KQo 和 K9o 跟注則分別比棄牌少 11.383bb 和 15.089bb。即使兩手都擋了一張 K，也跟不起。',
      '再用前面扣過底牌的小盲全下範圍試算。只看兩家，ATo 估計有 24.29%，折合跟注少賺 8.175bb。這一次四手跟棄的方向都和原解一樣，實際差額還是以原解為準。',
    ],'大盲最後補 57bb，兩家試算和原解各比棄牌多賺多少？',
    ()=>{
      const {pot,cost}=matchPrice(lateShove);
      // The standard grid retains AKs only. This verified excerpt contains all four hands.
      const {actions,hands}=rare[lateShove];
      const call=actions.findIndex(a=>a.code==='C'),fold=actions.findIndex(a=>a.code==='F');
      return rareHands.flatMap(h=>[
        [h+' 試算',+(pot*versus(vsFortyThree,h,'RAI').eq-cost).toFixed(3)],
        [h+' 原解',+(hands[h].ev[call]-hands[h].ev[fold]).toFixed(3)],
      ]);
    },
    '各種對戰按合法花色和公牌抽樣 25 萬次，平分各半。試算沒有計入前六家棄牌，這條路也極少出現，不能據此認定差額全是棄牌造成的。','bb','call'),
  ],
  transfer:'你在大盲拿 K♠️Q🔷，加到 12bb 後遇到小盲加到 27bb。既然手上也擋了一張 K，要不要改成直接推？',
  resolution:'直接推比棄牌多 0.860bb，平跟卻多 2.332bb。加到 43bb 也只有 1.969bb。少用一次 43bb 可以省事，但拿 KQo 省掉平跟會錯過更好的選項。',
  rule:'先用常見的選擇把牌分好。AK 可以直接推，AA 和 KQo 留下來打翻牌。最後補 57bb 很賺，也不等於先前該加到 43bb。',
};

export const blindRarePrices=[eight,jack,nines,six,...matchedThirty(),fortyThree];
