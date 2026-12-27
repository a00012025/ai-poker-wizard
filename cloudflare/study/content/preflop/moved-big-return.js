import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate,comboWeight} from '../../third-weights.js';
import {potLayers} from '../../pot-layers.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {pairedMass} from '../icm/paired-ranges.js';
import {call,deal,labelled,opening,paired,price,rows,subset} from './moved-big-evidence.js';

const early=['UTG+1-F-R2-F-F-F-F','LJ-F-F-R2-F-F-F','HJ-F-F-F-R2-F-F'].map(x=>'response-8026-'+x+'-RAI-RAI');
const late=['response-8026-CO-jam','response-8026-BTN-jam'];
const [plus,lj,hj]=early,[co,btn]=late;
const labels=['UTG+1','LJ','HJ'],ends=['CO','BTN'];
const sb=id=>opening(opening(id));
const bbRange=(id,h)=>versus(opening(id),h,'RAI');
const caller=(id,h)=>versus(id,h,'C');
const calls=n=>Array(n).fill('call');
const lead=positions=>positions.map(p=>'s17636-'+p);

function pools(){
  const capped=nodes[sb(lj)].depth,full=nodes[opening(lj)].depth;
  const {pots}=potLayers(['LJ','SB','BB'].map(seat=>({seat,paid:seat==='SB'?capped:full,folded:false})));
  return {main:pots[0].amount,side:pots[1].amount,cost:price(lj).cost,rest:nodes[lj].depth-full};
}

const king={
  id:'moved-big-return-king',title:'大盲拿 KQs 幾乎不推，換成 LJ 卻要跟到 15bb？',
  ...deal('KsQs',[lj,plus,hj],['UTG+1','LJ','HJ','SB','15bb','冷 4bet','KQs','KQo','77','邊池'],{},early.map(sb)),
  focus:'KQs',
  intro:'八人桌，均碼 30bb，只算籌碼。你在 LJ 有 35bb，拿 K♠️Q♠️ 開到 2bb，後面三家棄牌。小盲推 10bb，大盲再推 15bb。底池裡已經有 28bb，現在輪到你。',
  question:'如果這手牌在大盲，面對 LJ 開池、小盲推，幾乎每次都棄牌。你從 LJ 開到 2bb，看見兩家都推了，還願意再補 13bb 嗎？',
  feedback:'你在 LJ 拿 KQs，原解有 99.95% 會跟。大盲推的時候還有開池者能決定，現在你可以用已經開池的 2bb 換到較低的跟注成本。再算算，主池和邊池各要分到多少。',
  sections:[
    {title:'小盲贏了主池，你還能拿回多少？',paragraphs:[
      '大盲推到 15bb，你只要補 13bb，跟完還有 20bb。三家各出 10bb，連同 1bb 前注，一起爭 31bb 主池。你和大盲多出的各 5bb，另成一個 10bb 邊池。',
      '假設小盲最大，你排第二，大盲最小。你會拿回整個邊池，從決定要不要補這 13bb 開始算，只少了 3bb。對調你和大盲的名次，就要少掉整筆 13bb。',
      '把 13 除以 41，算出來的 31.71% 是兩個底池合起來要分回的比例。光看你能不能同時贏兩家，會漏算拿第二名也能取回的籌碼。'
    ],chart:chart('LJ 跟注以後，哪些籌碼要和小盲一起爭？',()=>{
      const {main,side,cost,rest}=pools();
      return [['現在補',cost],['三人主池',main],['兩人邊池',side],['LJ 身後',rest]];
    },'這桌的 1bb 前注只算在主池，已包含在跟注前的 28bb 裡。',null,'bb')},
    {title:'換位置開池，整體都跟三成左右',paragraphs:[
      '先換到 50bb 的 UTG+1，再換到 25bb 的 HJ。每次都是你開到 2bb，中間沒人跟，小盲推 10bb、大盲再推 15bb。只比籌碼，三次你都能跟滿，身後多出來的籌碼用不到。',
      'UTG+1、LJ、HJ 分別跟約 29%、29%、30%。只看這排數字，你會猜 KQs 三次都一樣打。可是 UTG+1 會把四組都棄掉，從 LJ 起幾乎四組全跟。'
    ],chart:chart('面對兩家全下，開池者整體和拿到 KQs 各有多常跟？',()=>[undefined,'KQs'].flatMap(h=>
      early.map((id,i)=>[labels[i]+(h?' KQs':' 整體'),rate(id,'C',h)])),
    '前三列算已經開到 2bb 的所有牌，後三列只算那四組同花 KQ。',calls(6))},
    {title:'先數能壓住你的 AK 和 AQ',paragraphs:[
      '現在把自己放回開池者的位置，手上 K♠️Q♠️。大盲拿 AK 或 AQ 各剩十二組。你從 UTG+1 開池，或從 HJ 開池，他都會把這二十四組推進去。',
      '你比較想看到的是 AJ 和 AT。對 UTG+1，大盲會推 AJs、ATs 和約六成的 AJo，合計約 15.22 組。到 LJ，AJo 已經全推。到 HJ，多出來的主要是十二組 ATo。',
      '碰到 AK，翻牌只中 K 可能還落後。碰到 AT，你補到 K 或 Q 都有機會反超。壓住你的牌一組沒少，但大盲多推了不少你中 K 或 Q 就有機會反超的牌。'
    ],chart:chart('開池者拿 KQs，大盲推了幾組 AK、AQ 和 AJ、AT？',()=>early.flatMap((id,i)=>{
      const g=bbRange(id,'KQs');
      return [[labels[i]+'，AK 和 AQ',subset(g,h=>/^A[KQ]/.test(h))],[labels[i]+'，AJ 和 AT',subset(g,h=>/^A[JT]/.test(h))]];
    }),'按大盲遇到小盲全下時選擇再推的比例加權，只扣你手上的兩張牌。',Array(6).fill('jam'),' 組')},
    {title:'邊池只有一個對手，能不能先估這一筆？',paragraphs:[
      '把大盲願意推的口袋對子和其他牌也加回來。暫時只發你和大盲兩副底牌，UTG+1 的 KQs 約能分到 38.03%，LJ 約 38.46%，HJ 約 39.86%。',
      '以 LJ 為例，10bb 的邊池可以先估分回 3.85bb。小盲雖然無權分這一池，卻已經拿走兩張牌。假如他常常拿著 A 推，大盲手裡還能有幾組 AK 就會受影響。這一步還沒把那兩張牌算進去。'
    ],chart:chart('只發兩家底牌，KQs 對大盲的全下範圍有多少權益？',
      labelled(early,labels,id=>percent(bbRange(id,'KQs').eq)),
      '按開池位置分列。只估邊池的對手，不拿這個比例乘整個 41bb。')},
    {title:'主池拿不到三成，也可能夠跟',paragraphs:[
      '沿用剛才的估計。LJ 跟 13bb，若從邊池分回 3.85bb，主池還差 9.15bb。拿這筆除以 31bb，約要 29.53% 的主池權益就能打平。',
      '另一種算法更好記。每多從邊池拿回 1bb，主池就能少拿 1bb，相當於少要求約 3.23 個百分點。換到別桌，先看短碼有多短，就能知道單獨和大盲爭的那一筆值不值得細算。'
    ],chart:chart('假設邊池按上一圖分，主池至少要分回幾成？',labelled(early,labels,id=>{
      const {cost,main,side}=pools();
      return percent((cost-side*bbRange(id,'KQs').eq)/main);
    }),'用未取整的邊池估值算出打平門檻。原解沒有在這裡分別列出兩個池的實際攤牌權益。')},
    {title:'跟注的代價，先看花色再看座位',paragraphs:[
      '回到原解，直接比較跟和棄。UTG+1 拿 KQs 跟注少約 0.10bb，LJ 多約 0.10bb，HJ 多約 0.66bb。這些數字已包含兩個底池，也包含小盲拿什麼牌推的影響。',
      '把 Q♠️ 換成 Q🔷。你一樣擋住大盲八組 AK 和 AQ，卻少了兩張底牌一起成花的機會。連 HJ 那一手，KQo 跟了都要少約 0.71bb。三次都該棄。'
    ],chart:chart('開池者補 13bb，比棄牌多贏多少？',paired(early,labels,['KQs','KQo'],call),
      '先看同花，再看不同花。每一列都用該位置原解的跟注 EV 減棄牌 EV。',null,'bb')},
    {title:'跟注率相近，為什麼多出這些牌？',paragraphs:[
      'UTG+1 開到 2bb 的牌約 241 組，HJ 有約 321 組。即使最後都只跟三成，能保留的牌也從約 70 組增到約 95 組。多出來的牌裡有 AJs、77，還有一部分 66 和 KJs。',
      'LJ 的 77 只跟約兩成，跟注比棄少約 0.018bb。HJ 的 KJs 約一半會跟，多約 0.037bb。這兩手很接近打平，混合比例也可能受收斂誤差影響。實戰若大盲很少推不同花的 AT，別把 HJ 那一半 KJs 當成硬規定。'
    ],chart:chart('拿 77 或 KJs 跟到底，哪些位置接近打平？',paired(early,labels,['77','KJs'],call),
      '成本都是再跟 13bb。77 到 HJ 已有明顯優勢，KJs 還在邊緣。',null,'bb')},
  ],
  transfer:'HJ 面對同樣兩家全下，KQs 能跟。現在換成 A♠️J🔷，多了一張 A 擋住 AK 和 AQ，還能跟嗎？',
  resolution:'原解每次都棄。HJ 拿 AJo 跟比棄少約 0.46bb。下一手把這張 A 留在大盲手裡，看開池者真正跟回來的牌。',
  rule:'兩個底池先分開算。能分回多少邊池，會直接改變主池需要的權益。最後對照原解，核對跟注比棄牌多拿或少拿多少。',
};

// Holding BB's exact cards fixed, seat the opener and SB together. A tiny
// residual without a hand row (notably BTN AKo) is not assigned an action.
function withSmallBlind(id,hole){
  const left=nodes[sb(id)],right=nodes[id];
  const push=left.actions.findIndex(a=>a.code==='RAI'),take=right.actions.findIndex(a=>a.code==='C');
  const small=h=>comboWeight(h,left.hands[h],push);
  const called=h=>right.hands[h]?comboWeight(h,right.hands[h],take):0;
  const dealt=h=>right.hands[h]?.reach??0;
  return percent(pairedMass(hole,small,called)/pairedMass(hole,small,dealt));
}
const jacks=['AJo','ATs'];
const jack={
  id:'moved-big-return-jack',title:'UTG+1 連 AQo 都會棄，大盲的 AJo 和 ATs 哪手更怕被跟？',
  ...deal('AsQd',early,['UTG+1','LJ','HJ','SB','15bb','AQo','AJo','ATs','邊池'],
    Object.fromEntries(early.map(id=>[opening(id),'AJo'])),[...early.map(sb),...lead(labels)]),
  focus:'AQo',
  intro:'八人桌，均碼 30bb，只算籌碼。你在 UTG+1 有 50bb，拿 A♠️Q🔷 開到 2bb。四家棄牌，小盲推 10bb，大盲再推 15bb。輪到你，補 13bb 就能看到攤牌。',
  question:'你有幾成會跟？假如換你坐大盲，拿 AJo 跟開池者爭邊池，會比拿 ATs 更有把握嗎？',
  feedback:'你拿 AQo 約七成跟，換成 AJo 就每次都棄。大盲若拿 AJ，原本可能碰上的弱 A 幾乎都走了。只看你留下來的牌，大盲的 ATs 反而比較有機會贏。',
  sections:[
    {title:'十二組不同花 AQ，最後留下幾組？',paragraphs:[
      '回到你開池那一刻，AQo 十二組全都開到 2bb。小盲和大盲先後全下，現在你拿 AQo 有 69.14% 會跟。十二組乘上這個比例，約等於 8.30 組。',
      'AJo 十二組卻一組都不跟。你還會用哪些 A 和對手打到底？同花 AQ、所有 AK 都跟。對子則從 88 開始，77 也放掉。換句話說，大盲手上的 J 踢腳在你跟注以後找不到更小的 Ax 可以壓住。'
    ],chart:chart('UTG+1 開到 2bb 後，哪些牌會跟兩家全下？',
      rows(['AJo','AQo','AKo','AQs','88','99'],h=>rate(plus,'C',h)),
      '每手只算原本開到 2bb 的那一部分，此時還不知道大盲的底牌。',calls(6))},
    {title:'把開池位置往後挪，哪一手還是不能跟？',paragraphs:[
      'UTG+1 的 AQo 跟注比棄牌少約 0.004bb。頻率雖然偏向跟注，兩個選項的差距小到可能受收斂誤差影響。拿到 AJo 就不同了，硬跟少將近 2bb。',
      '換成 LJ 或 HJ 開到 2bb，同樣再跟 13bb，AQo 從打平附近變成明顯獲利。AJo 的損失也變小，卻一直到 HJ 都還沒有跨過零。別把這兩手一起放寬。'
    ],chart:chart('開池者補 13bb，AQo 和 AJo 各比棄牌多贏多少？',paired(early,labels,['AQo','AJo'],call),
      '只比較該座位跟注和棄牌。這裡還沒換成大盲的決定。',null,'bb')},
    {title:'換你坐大盲，對手一跟，兩手的次序就變了',paragraphs:[
      '現在假設 UTG+1 有剛才整段開池範圍。你在大盲拿 A♠️J🔷，只發兩家底牌，約有 52.91% 權益。換成 A♠️T♠️，少了一級踢腳，剩約 51.44%。',
      '你推到 15bb，UTG+1 真的跟了。把他放掉的 AJo、ATo 和其他牌全部移走，同樣只發兩家底牌，AJo 只剩約 31.35%，ATs 卻有約 33.82%。要估邊池能分多少，就該從後兩列開始。'
    ],chart:chart('大盲只對 UTG+1，他開池與跟到底時，兩手各有多少權益？',()=>[
      ...jacks.map(h=>[h+' 對開池',percent(versus(lead(labels)[0],h,'R2').eq)]),
      ...jacks.map(h=>[h+' 對跟注',percent(caller(plus,h).eq)]),
    ],'每次只扣大盲的牌，再按 UTG+1 選擇該行動的組數加權。還沒算小盲會拿走哪些牌。')},
    {title:'擋住三組 JJ，會空出什麼牌？',paragraphs:[
      '大盲拿 A♠️J🔷，UTG+1 還有三組 JJ 和六組 TT。換成 A♠️T♠️，這兩個數字正好顛倒。你拿 AJ 少碰到三組 JJ。這正是你想避開的牌，一旦翻牌出現 J，你中一對，對手卻成了暗三條。六組 TT 則一組不少，翻牌發出 A 或 J 都有機會讓你反超。',
      '可是兩次你都拿走一張 A。UTG+1 的 AK 還有約十二組，AQs 三組，AQo 剩九組乘上 69.14%。合起來約 21.22 組，遠多於 JJ 和 TT 加起來的九組。'
    ],chart:chart('大盲換一張踢腳，UTG+1 的跟注牌剩幾組？',()=>[['JJ'],['TT'],['AKo','AKs','AQs','AQo']].flatMap(list=>
      jacks.map(h=>[h+' 擋牌後，'+(list.length>1?'AK 和 AQ':list[0]),subset(caller(plus,h),k=>list.includes(k))])),
      '已扣大盲兩張牌，未扣小盲的牌。只計入 UTG+1 會跟到 15bb 的組合。',calls(6),' 組')},
    {title:'這二十一組，哪一手比較有機會反超？',paragraphs:[
      '碰到 AKo 或 AQo，AJ 和 AT 都輸踢腳。ATs 可以用手上兩張牌一起成花，平均比不同花 AJ 多約四到五個百分點的權益。遇上同花 AK 和 AQ 也有類似差距。',
      '碰到 TT 就換 AJ 佔優勢。它有兩張高牌，ATs 卻只剩一張比 T 大。這筆優勢要和前面二十一組大 A 放在一起算，才能解釋為什麼只看一對一的總和，最後反而是 ATs 較高。'
    ],chart:chart('只發兩家牌，大盲對同一手跟注牌的權益',()=>['AKo','AQo','TT'].flatMap(k=>jacks.map(h=>
      [h+' 對 '+k,percent(caller(plus,h).kept.find(a=>a.name===k).eq)])),
      '每列都限定在該種牌型。把它們放回整段範圍時，還得乘上各自剩下的加權組數。')},
    {title:'小盲拿走兩張牌，開池者還有多常會跟？',paragraphs:[
      '固定大盲的兩張牌，把小盲推 10bb 的牌和開池者開到 2bb 的牌兩兩配對。兩人不可能都拿著同一張牌，先刪掉衝突，再按開池者跟到 15bb 的比例加權。',
      'UTG+1 開池，估計你拿 AJ 推會被跟約 28.24%，換成 ATs 約 27.64%。移到 HJ，方向還反過來。只看能不能讓對方棄牌，這裡每次差不到一個百分點。'
    ],chart:chart('固定大盲底牌和小盲全下，開池者估計多常跟 15bb？',()=>early.flatMap((id,i)=>[
      [labels[i]+'，大盲 AJo',withSmallBlind(id,'AsJd')],[labels[i]+'，大盲 ATs',withSmallBlind(id,'AsTs')],
    ]),'試算只用三家底牌，不含其餘五家棄牌對剩餘牌張的影響。',calls(6))},
    {title:'把三個座位都換過，優勢還在嗎？',paragraphs:[
      'LJ、HJ 跟注的牌比 UTG+1 多。HJ 甚至會留下一部分 KJs，正是大盲拿 AJ 很想遇到的牌。可是把全部跟注都算進去，三次仍然都是 ATs 對開池者的單挑權益較高。',
      '這能解釋為什麼拿 AJo 隔離，不能只看它對小盲的優勢。要從邊池的權益差算出大盲推回去的 EV，還得算對手棄牌時你單挑小盲的結果，以及他跟注時三人爭的 31bb。'
    ],chart:chart('只對開池者真正會跟的牌，大盲還有多少單挑權益？',()=>early.flatMap((id,i)=>jacks.map(h=>
      [labels[i]+' 跟，'+h,percent(caller(id,h).eq)])),
      '回到只算兩家底牌的比較。這個百分比不能直接乘三人主池。')},
  ],
  rule:'大盲想隔離，先問開池者會把哪些你壓住的牌放掉，再估他跟到底時你能爭多少邊池。',
  transfer:'換成 HJ 開池，大盲拿 A♠️J🔷 推比棄多約 1.02bb，拿 A♠️T♠️ 多約 0.95bb。這和剛才最後一張圖有衝突嗎？',
  resolution:'沒有。HJ 跟注才有邊池。多數時候他會棄牌，大盲單挑小盲，AJo 對小盲那段推牌約有 50.11% 權益，ATs 約 48.61%。',
};

const highPairs=['99','TT','JJ','QQ','KK','AA'];
const fives={
  id:'moved-big-return-fives',title:'CO 能跟 66，BTN 留了幾組能跟兩家全下的對子？',
  ...deal('6s6d',late,['CO','BTN','SB','15bb','66','55','88','99','ATs','QJs'],
    {[btn]:'88',[opening(btn)]:'55',[opening(co)]:'55'},[...late.map(sb),...lead(ends)]),
  focus:'66',
  intro:'八人桌，均碼 30bb，只算籌碼。你在 CO 有 40bb，拿 6♠️6🔷 開到 2bb。BTN 棄牌，小盲推 10bb，大盲再推 15bb。再補 13bb，你就能看完五張牌。',
  question:'你拿 66 要跟嗎？如果當初拿的是 55 呢？換到 20bb 的 BTN，你還有機會做同一個決定嗎？',
  feedback:'CO 拿 66 開到 2bb 以後每次都跟這兩家全下，55 每次都棄。在 BTN，55 和 66 早就直接全下。要比較兩個位置的跟注範圍，得先查哪些牌會開到 2bb。',
  sections:[
    {title:'六組 66，只剩一組多',paragraphs:[
      'CO 身後最大的是 20bb 的 BTN。你拿 66 有約 79% 直接推到 20bb，剩下約 21% 開到 2bb。六組乘上 21.4%，約有 1.28 組會走到剛才那個決定。',
      '換成 BTN，後面最大的是 15bb 的大盲。你拿 55、66、77 都直接推，到了 88 才留約 2.08 組開到 2bb。再往上一級，兩個位置的 99 都六組全開到 2bb。'
    ],chart:chart('輪到開池者面對兩家全下，還有幾組口袋對子？',()=>[
      [co,'55'],[co,'66'],[co,'88'],[btn,'88'],[co,'99'],[btn,'99'],
    ].map(([id,h])=>[nodes[id].actor+' '+h,+nodes[id].hands[h].reach.toFixed(2)]),
      '已按最初開到 2bb 的比例折算，還沒扣任何對手的牌。',null,' 組')},
    {title:'已經開到 2bb，哪些牌還能跟注兩家的全下？',paragraphs:[
      'CO 的 55 再補 13bb，跟注比棄牌少約 0.69bb。換成 66，多約 0.13bb。小盲先推，大盲願意再推的牌裡有 55，卻只推約 0.02% 的 44。你從 55 換到 66，也多了一手能用大對子壓住的牌。',
      '到 88 和 99，兩個位置跟注都明顯獲利。BTN 的 88 約三分之一會開到 2bb，留下來的這些 88 面對兩家全下全都跟，不能把三分之一沿用到這一次。'
    ],chart:chart('同一批對子，補 13bb 比棄牌多贏多少？',()=>[
      ['CO 55',call(co,'55')],['CO 66',call(co,'66')],...paired(late,ends,['88','99'],call)(),
    ],'先看走到這裡的組數，再看每一次跟注的 EV。每手都會爭 31bb 主池和 10bb 邊池。',null,'bb')},
    {title:'換你在大盲拿 55，誰比較容易被隔離？',paragraphs:[
      '先把兩張 5 拿回大盲。CO 或 BTN 開池，小盲推，你再推到 15bb。開池者只要棄牌，最後 5bb 就退回給你，剩你單挑小盲。',
      '原解裡，CO 先開到 2bb，約 31% 會跟到底。換成 BTN，約 38% 會跟。固定你的 5♠️5🔷，把小盲全下的底牌和開池者的底牌一起配對、扣掉撞牌，這六個多百分點的差距還在。'
    ],chart:chart('小盲推 10bb、大盲推 15bb，誰會跟得更勤？',()=>[
      ...late.map((id,i)=>[ends[i]+' 整體',rate(id,'C')]),
      ...late.map((id,i)=>[ends[i]+'，大盲 55',withSmallBlind(id,'5s5d')]),
    ],'前兩列是原解。後兩列只按三家有手牌明細的組合試算，沒估其他棄牌的影響。',calls(4))},
    {title:'跟得勤，卻少了十四組跟注',paragraphs:[
      'CO 牌裡有約 252 組開到 2bb。BTN 先把不少牌分給直接推，只留約 169 組開到 2bb。後者分母小得多，乘回跟注比例，反而是 CO 有更多組會跟。',
      '扣掉大盲兩張 5，直接加總跟注明細，CO 約 78.23 組，BTN 約 63.73 組。再數 99 到 AA，兩邊各有三十六組，一組都沒少。多出來的牌在哪裡？光是 AKo，CO 就留下十二組。',
      'BTN 的 AKo 約 99.57% 一開始就推。偶爾開到 2bb 的部分不到 0.06 組，這次沒有它面對兩家全下的明細。這裡沒把它算進去，也不猜它跟還是棄。'
    ],chart:chart('大盲拿 55，開池者跟到 15bb 的牌還有幾組？',()=>[
      ...late.map((id,i)=>[ends[i]+' 全部跟注',+caller(id,'55').weight.toFixed(2)]),
      ...late.map((id,i)=>[ends[i]+' 99 到 AA',subset(caller(id,'55'),h=>highPairs.includes(h))]),
    ],'只扣大盲兩張牌，這一步沒有固定小盲的底牌。加總已列出回應的牌型，和整體比例反推的結果可能有小差距。',calls(4),' 組')},
    {title:'同樣三十六組，哪一邊更容易拿到？',paragraphs:[
      '把三十六組除以剛才各自的跟注組數。CO 約 46%，BTN 約 56%。你拿 55 想單挑小盲，一旦沒能隔離成功，BTN 拿 99 以上對子的比重就高出約十個百分點。',
      '只發你和開池者兩家底牌，55 對 CO 跟注範圍約有 35% 權益，對 BTN 約 32%。換到 BTN 開池，你更常要打邊池，兩人爭邊池時還更容易被大對子壓住。'
    ],chart:chart('99 到 AA 占跟注牌幾成，大盲的 55 還能分到多少？',()=>[
      ...late.map((id,i)=>[ends[i]+' 跟，99 到 AA',shareOf(caller(id,'55'),highPairs)]),
      ...late.map((id,i)=>[ends[i]+' 跟，55 權益',percent(caller(id,'55').eq)]),
    ],'前兩列是口袋對子占該次跟注的比例，後兩列是單挑試算。沒有把這個比例直接套到三人主池。',['call','call',null,null])},
    {title:'小盲推得更寬，為什麼大盲反而少賺？',paragraphs:[
      '如果只跟小盲比，55 的權益從約 47.38% 提高到約 51.63%。這次即使你單挑的對手變好打，仍然要先過開池者那一關。',
      '原解裡，CO 開池，大盲拿 55 推比棄多約 0.37bb。換成 BTN 開池，只多約 0.20bb。兩次都值得推。能解釋差距的線索有兩個，BTN 較常跟注，而且跟注時更容易有大對子。要精算各自影響多少，還得計入三家底牌和主池的勝負。'
    ],chart:chart('暫時移除開池者，大盲的 55 對小盲全下範圍有多少權益？',
      labelled(late,ends,id=>percent(versus(sb(id),'55','RAI').eq)),
      '每列都只對小盲的推牌計算。即使開池者棄牌，也沒有估他拿走了哪些牌。')},
    {title:'回到開池者，同花 A 一定比較好跟嗎？',paragraphs:[
      'CO 拿 ATs 開到 2bb，遇到兩家全下幾乎全棄，跟注少約 0.42bb。同樣在 CO，QJs 一開始只有約 29% 開到 2bb，留下來的部分卻幾乎都跟，跟比棄多約 0.08bb。',
      '換成 BTN，兩手只要先開到 2bb，這裡都跟。這次反而是 ATs 多賺得多。只換一個座位，兩盲願意推的牌也都變了。'
    ],chart:chart('拿 ATs 或 QJs 面對兩家全下，跟和棄各差多少？',paired(late,ends,['ATs','QJs'],call),
      '這次拿牌的是開池者，從補 13bb 的決定算起。',null,'bb')},
  ],
  transfer:'看到 BTN 跟到 15bb，比 CO 更常拿 99 以上的口袋對子，可以推論他原本更常拿這些牌開到 2bb 嗎？',
  resolution:'兩個位置拿這六種對子都全開到 2bb。差在 BTN 留下來一起跟的其他牌少了，對子的比重才會增加。',
  rule:'看過開池尺寸，再看跟注比例。要判斷被跟時常遇到什麼牌，分母要換成這個尺寸最後跟注的組數。',
};

export const returnBlinds=[king,jack,fives];
