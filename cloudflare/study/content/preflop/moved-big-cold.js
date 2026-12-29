import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {potLayers} from '../../pot-layers.js';
import {percent,shareOf,versus} from '../core/defence-ranges.js';
import {deal,labelled,opening,paired,raise,rows,shove,subset} from './moved-big-evidence.js';

const early=['cold-8011-UTG-BB','fu-8011-UTG+1-BB','fu-8011-LJ-BB','fu-8011-HJ-BB'];
const front=['UTG','UTG+1','LJ','HJ'],starters=front.map(p=>'s17657-'+p);
const [utg,plus,lj,hj]=early;
const moves=Array(4).fill(['raise','jam']).flat();
const smaller=id=>+raise(id).slice(1);
const push=(id,h)=>gap(id,h,shove(id),'F');
const small=(id,h)=>gap(id,h,raise(id),'F');
const choices=(id,p,h)=>[[p+' 加 '+smaller(id),rate(id,raise(id),h)],[p+' 推',rate(id,shove(id),h)]];
const edges=(id,p,h)=>[[p+' 加 '+smaller(id),small(id,h)],[p+' 推',push(id,h)]];

function earlyPots(){
  const big=nodes[utg].depth,short=nodes[starters[0]].depth;
  const settle=(first,second)=>potLayers([
    {seat:'UTG',paid:first?short:2,folded:!first},
    {seat:'SB',paid:second?big:7,folded:!second},
    {seat:'BB',paid:big,folded:false},
  ]);
  const {pots}=settle(true,true);
  return [['只有 UTG 跟',settle(true,false).total],['只有小盲跟',settle(false,true).total],
    ['都跟，主池',pots[0].amount],['都跟，邊池',pots[1].amount]];
}

const king={
  id:'moved-big-cold-king',title:'大盲拿 KQs，該加到 14bb 還是直接推 34bb？',
  ...deal('KsQs',early,['UTG','UTG+1','LJ','HJ','SB','34bb','KQs','KJs','KQo','冷 4bet','邊池'],
    {[opening(utg)]:'AKo',[opening(plus)]:'AKo',[opening(lj)]:'AKo',[opening(hj)]:'AKo'},starters),
  focus:'KQs',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 34bb，拿 K♠️Q♠️。22bb 的 UTG 開到 2bb，中間五家全棄。36bb 的小盲加到 7bb，現在底池有 11bb。',
  question:'你還沒自願入池，前面已經有人 3bet。大盲能棄牌、加到 14bb 或推到 34bb，你會拿這手冷 4b 嗎？',
  feedback:'原解拿 KQs 約 52% 加到 14bb，約 48% 直接推，兩種打法都比棄牌多贏約 0.65bb。只看 UTG 的 22bb，容易少算了你還能跟小盲打的 12bb。',
  sections:[
    {title:'整批牌裡，有多少值得加回去？',paragraphs:[
      '底池裡有 UTG 的 2bb、小盲的 7bb、大盲的 1bb 和 1bb 前注。大盲這個解沒有平跟的選項。你一旦想打，就得同時面對兩個還能再行動的人。',
      'UTG 先開時，約 95% 的手牌到這裡會棄。剩下不到 5%，一部分加到 14bb，一部分推到 34bb。光看整體推得比加到 14bb 多，還不能決定手上的 KQs 要分到哪邊。',
      '往後換三個位置開到 2bb。UTG+1 或 LJ 開池，小盲仍然加到 7bb。到了 HJ 開池，小盲改成 7.5bb，大盲的小尺寸也改成 15bb。最後一次連價格都變了。',
    ],chart:chart('哪一席開池，大盲會拿多少牌冷 4b？',()=>early.flatMap((id,i)=>choices(id,front[i])),
    '每兩列都是從大盲的全部底牌起算。推是 34bb，其餘的牌都棄。',moves)},
    {title:'最短的只有 22bb，最深能打到哪裡？',paragraphs:[
      '回到 UTG 開池。你推到 34bb，只有 UTG 跟，對手最多只能跟到 22bb。退回 12bb 後，你比棄牌多投入 21bb，爭 52bb。小盲棄掉的 7bb 也算在裡面。',
      '如果 UTG 棄牌，改成小盲跟。他能跟足 34bb。你要再投入 33bb，兩人各 34bb，加上 UTG 留下的 2bb 和前注，共爭 71bb。這時候對手即使輸掉攤牌，也還留著 2bb。',
      '如果兩家都跟，三人先比 67bb 的主池。超出 UTG 的部分，你和小盲各出 12bb 再爭 24bb。小盲能把你打光，UTG 一個人做不到。',
    ],chart:chart('大盲推到 34bb，誰接下來會影響哪個池？',earlyPots,
    '前兩列只有一人跟，各自就是最後的底池。後兩列是同一個三人攤牌，合計 91bb。',null,'bb')},
    {title:'KQs 加到 14bb，後面還有 20bb',paragraphs:[
      '你加到 14bb，先補 13bb，身後留 20bb。UTG 只要再補 12bb 就能跟注，也能把剩下的籌碼推到 22bb。小盲則還有 29bb 可以動。',
      '只要 UTG 棄牌、小盲跟到 14bb，底池就是 31bb。你留在後面的 20bb 不到一個底池，但還能看完翻牌，再決定這些籌碼怎麼打。直接推的話，反過來是要對手現在就決定。',
      '輪到 26bb 的 UTG+1 開池，KQs 加到 14bb 的比例只剩約四分之一。到 28bb 的 LJ，剩約 3%。最後換成 HJ，你幾乎都直接推。',
    ],chart:chart('大盲拿到 KQs，兩個加注尺寸各用多少？',()=>early.flatMap((id,i)=>choices(id,front[i],'KQs')),
    '這次只看 KQs。前面三人先開，原解最多只棄約 0.16%，第四人開池時不棄。',moves)},
    {title:'KQs 擋掉了哪些小盲會加到 7bb 的牌？',paragraphs:[
      '對 UTG 開池，小盲拿 KK 或 QQ 每次都加到 7bb。如果你的牌是 9♠️8♠️，這兩手各有六組。換成 K♠️Q♠️，兩手各少一半。加起來只剩六組。',
      '再看 AK 和 AQ。小盲也會把這些牌分給其他打法，不能直接算成三十二組都加到 7bb。按每手的加注比例折算，你拿 98s 時約有十九組，KQs 約十四組。',
      '換成 KJs，會把 QQ 的三組放回去，AQ 也多了一些。換成 KQo，擋掉 KK、QQ 和 AK、AQ 的組數卻跟 KQs 一樣。這正好能檢查，光靠擋大牌夠不夠你加回去。',
    ],chart:chart('UTG 開池，小盲加到 7bb 的牌裡還有幾組？',()=>['98s','KQs','KJs','KQo'].flatMap(h=>{
      const g=versus(opening(utg),h,'R7');
      return [[h+' 擋完，KK 和 QQ',subset(g,x=>x==='KK'||x==='QQ')],[h+' 擋完，AK 和 AQ',subset(g,x=>/^A[KQ]/.test(x))]];
    }),'左邊是大盲底牌，數字是小盲加注的加權組數。每次只扣大盲兩張牌，沒有假定對手會跟注全下。',Array(8).fill('raise'),' 組')},
    {title:'推得更常，推比棄的優勢卻先縮小',paragraphs:[
      '只對小盲加到 7bb 的範圍估單挑攤牌權益，KQs 從 UTG 開池時的約 42%，一路升到 LJ 開池時的約 44%。回到原解看推比棄的差距，卻從約 0.65bb 一路降到約 0.24bb。',
      '這幾次小盲沒有先打光，遇到你推還能再選一次。開池者也從 22bb 換成 26bb 和 28bb。如果只有他跟，你實際要再投入 21bb、25bb 或 27bb。不能把先前估的單挑權益直接換成推牌的 EV。',
      '兩種冷 4b 互相比，前三次差距都在 0.04bb 以內。到了 HJ 開池、小盲改加 7.5bb，直接推才比加到 15bb 多約 0.18bb。',
    ],chart:chart('大盲的 KQs 用兩個尺寸，分別比棄牌多贏多少？',()=>early.flatMap((id,i)=>edges(id,front[i],'KQs')),
    '前三個位置面對同價的 3bet。換成 38bb 的 HJ 開池，兩家對手都夠籌碼接住你的 34bb。',null,'bb')},
    {title:'換成 KQo，連小尺寸也划不來',paragraphs:[
      'UTG 開池時，KQo 對小盲加到 7bb 的牌，估計只有約 38.62% 攤牌權益。它跟 KQs 擋到一樣多的 KK 和 QQ，卻少了兩張底牌能一起做成同花的機會。原解把 KQo 全棄。',
      'KJs 仍然同花。對 UTG 開池，拿來加到 14bb 比棄少約 0.03bb，幾乎都棄。換成 UTG+1 開池，兩種冷 4b 反而都略贏棄牌，加到 14bb、直接推和棄牌各用約三分之一。',
      '所以看到 KQs 加回去，先問手上那張 Q 能不能換、花色能不能換。對 UTG 開池，這兩個改動都足以讓你從幾乎不棄變成幾乎全棄。',
    ],chart:chart('位置只換一席，KJs 和 KQo 冷 4b 比棄牌好嗎？',()=>['KJs','KQo'].flatMap(h=>[utg,plus].flatMap((id,i)=>edges(id,front[i]+' '+h,h))),
    '每手都先看 UTG，再看 UTG+1。加到 14bb 和推到 34bb 都以棄牌為基準。',null,'bb')},
  ],
  rule:'先問誰有足夠的籌碼跟到底，再看兩個加注尺寸會把決定留到哪一步。擋掉相同的大牌，也要比較自己真的攤牌時能贏多少。',
  transfer:'你推到 34bb，UTG 和小盲都跟。如果 UTG 最大，你第二，小盲最小，你會輸掉剛才推進去的全部籌碼嗎？',
  resolution:'UTG 拿走 67bb 主池。你贏過小盲，拿回 24bb 邊池。跟棄牌相比，你多投入 33bb 再收回 24bb，這個結果少 9bb。',
};

function smallRange(id){
  const node=nodes[id],i=node.actions.findIndex(a=>a.code===raise(id));
  const total=Object.entries(node.hands).reduce((sum,[h,d])=>sum+comboWeight(h,d,i),0);
  const aces=comboWeight('AA',node.hands.AA,i);
  return {total:+total.toFixed(2),share:percent(aces/total)};
}

const aces={
  id:'moved-big-cold-aces',title:'AA 只有約 4% 加到 15bb，看到這個尺寸卻有三成多是 AA？',
  ...deal('AsAd',[hj,utg,plus,lj],['HJ','UTG','UTG+1','LJ','SB','34bb','AA','KK','QQ','冷 4bet','阻擋牌'],
    {[opening(utg)]:'KQs',[opening(hj)]:'AA'}),
  focus:'AA',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 34bb，拿 A♠️A🔷。前三家棄牌，38bb 的 HJ 開到 2bb，CO 和 BTN 棄牌。36bb 的小盲加到 7.5bb，底池有 11.5bb。',
  question:'原解拿 AA 只有約 4% 加到 15bb，其餘都直接推。如果你換到小盲，看到大盲加到 15bb，是不是很少會撞到 AA？',
  feedback:'先不扣小盲的底牌，大盲加到 15bb 的所有組合裡，AA 仍占約 37%。關鍵在於大盲的其他牌也幾乎都不用這個尺寸。',
  sections:[
    {title:'先固定自己在大盲拿到 AA',paragraphs:[
      '同桌換四個位置開到 2bb。前三次小盲加到 7bb，你能加到 14bb 或推 34bb。最後一次，他對 HJ 加到 7.5bb，你才改成加到 15bb 或直接推。',
      'UTG 或 UTG+1 開池，AA 幾乎總是加到 14bb。換成 LJ 就一半左右。到了 HJ，AA 只有 4.23% 加到 15bb。這四個數字都回答同一個問題，你已經知道自己的底牌，想知道該用哪個尺寸。',
      '拿到 AA 只有六種花色搭配。六組乘以 4.23%，得到約 0.25 組。這個數字看起來很小，接下來要找的，是哪些手牌會跟這約四分之一組 AA 一起加到 15bb。',
    ],chart:chart('大盲已經拿到 AA，有多少次會選較小的冷 4b？',labelled(early,front,id=>rate(id,raise(id),'AA')),
    '前三列加到 14bb，最後一列加到 15bb。AA 剩下的部分都推到 34bb。',Array(4).fill('raise'))},
    {title:'先看每手牌怎麼分，再把用同一個尺寸的都加起來',paragraphs:[
      '換到旁觀者的位置。每手對子有六組，同花牌四組，不同花十二組。把每手的組數乘上它用這個尺寸的頻率，再全部加起來。這一次先不指定其他人的底牌。',
      'UTG 開池那次，大盲全部加到 14bb 的牌約有 17.05 組。換成 HJ，連 AA 在內，加到 15bb 的牌全部只有約 0.69 組，平均約兩千次遇到這個局面才看到一次。',
      '大盲拿到 KJs，約 3.12% 加到 15bb，四組乘起來就只有約 0.12 組。AKs 約 0.11 組，88 約 0.07 組。不需要真的湊到一個完整花色，才算這手有在用。',
    ],chart:chart('大盲選較小的冷 4b，AA 有幾組、全部又有幾組？',()=>early.flatMap((id,i)=>[
      [front[i]+' 開，AA',handCombos(id,'AA',raise(id))],[front[i]+' 開，全部',smallRange(id).total],
    ]),'第二列的全部已經包含第一列的 AA。圖中按組數四捨五入，比例用未取整的數字算。',Array(8).fill('raise'),' 組')},
    {title:'現在才問，看到這個尺寸有多少是 AA？',paragraphs:[
      'UTG 開池時，大盲加到 14bb 的 17.05 組裡，AA 約有六組，占 35%。HJ 開池那次，分子降到約 0.25 組，分母也降到約 0.69 組。用四捨五入前的數字相除，約有 37%。',
      '四個位置都在三分之一附近。這裡有兩個不一樣的分母。拿到 AA 想選尺寸，分母是六組 AA。看到尺寸想猜底牌，分母就要換成大盲用這個尺寸的全部組合。',
      '最後一列很少出現。少一點 KJs、多一點 88，就可能讓這個比例明顯改變。實戰更值得記住的是怎麼換分母。',
    ],chart:chart('已經看到大盲加到 14bb 或 15bb，AA 占這個尺寸的幾成？',labelled(early,front,id=>smallRange(id).share),
    '每列只看大盲加到 14bb 或 15bb 的牌，還沒扣除對手的底牌。',Array(4).fill('raise'))},
    {title:'回到 UTG 開池，哪幾手陪 AA 一起加到 14bb？',paragraphs:[
      '這次比較容易遇到。UTG 有 22bb，小盲 36bb。大盲加到 14bb 的牌裡，六組 AA 以外，還有約兩組 KK。QQ 六組卻全部直接推。',
      '如果你只準備應付這些大對子，會漏掉約 2.90 組 AQo、2.08 組 KQs。加到 14bb 的時候，這兩手合起來的組數已經比 KK 多一倍以上。',
      '看到這些牌會冷 4b，也別直接把它們當成小盲再推就會棄的牌。加到 14bb 後大盲還有 20bb。要判斷他會不會跟注全下，得先知道 UTG 和小盲接下來做了什麼。',
    ],chart:chart('UTG 開池、小盲加到 7bb，大盲用哪幾手加到 14bb？',rows(['AA','KK','AQo','KQs'],h=>handCombos(utg,h,raise(utg))),
    '只挑四手看。大盲在這個尺寸合計約 17.05 組，另有 99、66 等牌。',Array(4).fill('raise'),' 組')},
    {title:'真正坐到小盲，還要扣自己手上的兩張牌',paragraphs:[
      '同樣是 UTG 開池，小盲已經加到 7bb。假設你在小盲拿 KQs，大盲的 AA 六組一組都沒少，KK、AQo、KQs 卻都有一部分拿不到了。加到 14bb 的牌只剩約 14.71 組，AA 的比重反而升到約 41%。',
      '改拿 AQo，對手的 AA 剩三組。在大盲約 12.05 組冷 4b 到 14bb 的牌裡，AA 只占約 25%。你拿 AA 時，對方甚至只剩一種 AA 的花色搭配。',
      '這一步只改小盲的底牌，保留大盲各手的策略。UTG 拿哪些牌先開，以及中間五家會棄掉哪些牌，都還會影響實際碰上的機率。',
      '小盲拿 A♠️K🔷，六組 AA 只剩三組，其他牌也一起減少。大盲加到 14bb 的牌剩約 11.49 組，AA 還占約 26%。少了一半 AA，碰到 AA 的機會卻沒有減半。',
    ],chart:chart('小盲手牌換掉，大盲加到 14bb 的牌裡還有多少是 AA？',rows(['KQs','AQo','AKo','AA'],h=>shareOf(versus(utg,h,raise(utg)),['AA'])),
    '左邊是小盲手牌。圖中是扣掉這兩張牌後，AA 占大盲加到 14bb 的範圍多少。',Array(4).fill('raise'))},
    {title:'輪到大盲選尺寸，看錯一次代價有多大？',paragraphs:[
      'UTG 開池、小盲加到 7bb，你拿 AA 加到 14bb，比直接推多約 0.12bb。換成 KK 只多約 0.005bb。換成 QQ，反倒是直接推多約 0.035bb。',
      'HJ 開池、小盲加到 7.5bb，你拿 AA 直接推的比例雖然接近 96%，比加到 15bb 卻只多約 0.017bb。兩個尺寸的頻率差很大，選錯一次的代價卻不大。',
      '你要簡化打法，可以先留意哪種局面連 AA 都會直接推。換到對面看見那個極少出現的加注，先想還有哪幾手也會這麼打，再用自己的兩張牌重算。',
    ],chart:chart('大盲加到 14bb 或 15bb，比推到 34bb 多賺多少？',()=>[utg,hj].flatMap((id,i)=>['AA','KK','QQ'].map(h=>[
      (i?'HJ':'UTG')+' 開，'+h,gap(id,h,raise(id),shove(id)),
    ])),'正值代表加到 14bb 或 15bb 更賺，負值代表直接推更賺。這次用全下作基準。',null,'bb')},
  ],
  rule:'拿到 AA 後選尺寸，從 AA 六組算。看到尺寸後想猜 AA，先數這個尺寸還有哪些牌，再扣手上兩張。',
  transfer:'UTG 開池，你在小盲拿 A♠️K🔷 加到 7bb。大盲加到 14bb。你擋掉一半的 AA，能不能也把剛才的 35% 除以二？',
  resolution:'不能。你也擋掉了其他會加到 14bb 的組合。扣完約剩 11.49 組，其中 AA 約三組，約占 26%。',
};

const back=['cold-8011-CO-BB','cold-8011-BTN-BB','cold-8011-cold-BB'];
const [cutoff,button,reraised]=back;
const labels=['CO 開，小盲加','BTN 開，小盲加','CO 開，BTN 加'];
const lateOpens=['s17657-CO','s17657-BTN'];
const lateRaises=['as30-SB','cold-8011-BTN-SB','as30-BTN'];
const lateCode=i=>i===2?'R6':'R6.5';
const pressure=(i,h)=>versus(lateRaises[i],h,lateCode(i));
const strong=['AA','KK','QQ','JJ','AKs','AKo','AQs','AQo'];
const laterMoves=Array(3).fill(['raise','jam']).flat();

function onlyRaiser(i,inSmall=false){
  const hero=nodes[inSmall?opening(back[i]):back[i]],opponent=nodes[lateRaises[i]];
  const paid=Math.min(hero.depth,opponent.depth),posted=inSmall?0.5:1;
  const {total}=potLayers([
    {seat:hero.actor,paid,folded:false},
    {seat:opponent.actor,paid,folded:false},
    {seat:i===1?'BTN':'CO',paid:2,folded:true},
    ...(i===2?[{seat:inSmall?'BB':'SB',paid:1.5-posted,folded:true}]:[]),
  ]);
  return {cost:paid-posted,total};
}

const jack={
  id:'moved-big-cold-jack',title:'都是 10.5bb 的底池，AJo 怎麼從幾乎全推變成全棄？',
  ...deal('AsJd',[button,cutoff,reraised],['BTN','CO','SB','34bb','AJo','AJs','AQo','冷 4bet','全下有效籌碼'],
    Object.fromEntries(lateRaises.map(id=>[id,'KJo'])),[...lateOpens,lateRaises[2]]),
  focus:'AJo',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 34bb，拿 A♠️J🔷。前面五家棄牌，32bb 的 BTN 開到 2bb，36bb 的小盲加到 6.5bb。底池 10.5bb。',
  question:'你會拿 AJo 推回去嗎？同桌改成 24bb 的 CO 開到 2bb，BTN 加到 6bb，小盲棄牌。底池一樣，你還會推嗎？',
  feedback:'BTN 開池、小盲加注，你約 98% 推到 34bb。改成 CO 開池、BTN 加注，推到有效的 32bb 反而比棄牌少約 0.59bb，AJo 每次都棄。',
  sections:[
    {title:'先多找一個同樣是 10.5bb 的底池',paragraphs:[
      '再插入第三個例子。CO 開到 2bb，BTN 棄牌，小盲加到 6.5bb。這次跟第一手一樣，都是開池的 2bb、小盲的 6.5bb、大盲的 1bb 和前注 1bb。',
      '前兩個例子的 3bet 都來自小盲。CO 先開，AJo 約八成三棄牌，其餘幾乎全加到 13bb。只換成 BTN 先開，你就幾乎每次推到 34bb。',
      '最後回到 CO 開池，但改由 BTN 加到 6bb。少了半個大盲，卻有小盲棄掉的 0.5bb，所以輪到你還是 10.5bb。你連加到 12bb 都不選，直接棄牌。這三次都沒有平跟的選項。',
    ],chart:chart('大盲拿 AJo，遇到哪一次 3bet 最常推？',()=>back.flatMap((id,i)=>choices(id,labels[i],'AJo')),
    '前兩次推到 34bb，最後一次推到 32bb。每兩列從大盲拿到 AJo 算，沒加注的部分都棄。',laterMoves)},
    {title:'如果只有 3bet 的人跟，你實際要再投入多少？',paragraphs:[
      '假設你推，開池者棄牌，只有剛才 3bet 的玩家跟。小盲有 36bb，足夠跟到你的 34bb。你全下要再投入 33bb，最後爭 71bb。以籌碼算，攤牌約要分回 46.48% 才打平。',
      '換成 BTN 加到 6bb。你有 34bb，兩個對手是 24bb 的 CO 和 32bb 的 BTN。你最多推到 32bb，手裡還留 2bb。若 CO 棄牌、BTN 跟滿，你實際再投入 31bb，最後爭 67.5bb，打平約需 45.93%。',
      '第二個門檻還略低一點。你會棄掉 AJo，光看這個數字就說不通。兩個門檻都只適用於指定的攤牌結果，也都沒把兩家全棄的好處算進去。',
    ],chart:chart('大盲推，開池者棄，只有 3bet 的人跟到底',()=>labels.flatMap((p,i)=>{
      const {cost,total}=onlyRaiser(i);
      return [[p+'，再投入',cost],[p+'，底池',total]];
    }),
    '這次要投入的籌碼已扣掉大盲注。最後一組的底池還有小盲留下的 0.5bb。',null,'bb')},
    {title:'同一個 BTN，先開和再加是兩批不同的牌',paragraphs:[
      '前面都棄到 BTN，他接近一半的牌會開到 2bb。CO 先開的時候，他拿到任意兩張牌，只有約 4.34% 會加到 6bb。其餘還有平跟、直接推和棄牌。',
      '再看小盲。CO 先開、BTN 已經棄牌，他約 7.77% 加到 6.5bb。換成 BTN 先開，小盲約 11.54% 用這個尺寸。小盲兩次都還會推到 34bb，直接推的牌要另外算。',
      '所以你看到 BTN 這個位置，要先看他做的是哪個動作。讓 AJo 很想推的那一手，BTN 用了接近一半的牌開池，小盲也用三次裡最寬的範圍做一般 3bet。',
    ],chart:chart('CO 和 BTN 開到 2bb，後面的人各有多少加到 6bb 或 6.5bb？',()=>[
      ['CO 開 2',rate(lateOpens[0],'R2')],['BTN 開 2',rate(lateOpens[1],'R2')],
      ...lateRaises.map((id,i)=>[labels[i],rate(id,lateCode(i))]),
    ],'前兩列算開池者的選擇，後三列只算一般 3bet。每列的分母都是輪到該位置時的全部手牌。',Array(5).fill('raise'))},
    {title:'你拿著 J，最想遇到哪一些 J？',paragraphs:[
      '你有 A♠️J🔷，對手拿 KJo 或 QJo，各還有九組。BTN 開池時，小盲拿 KJo 約四分之三加到 6.5bb，QJo 約一半也會加。合起來約有 11.39 組。兩家都中一對 J，你有 A 踢腳。',
      '換成 CO 開池、BTN 加到 6bb，這兩手合起來只剩約 3.89 組。打到這裡，你比剛才少看到七組多踢腳輸你的 J。',
      '可是你不想碰的 JJ 到 AA、AK 和 AQ，第二次組數也少了。不能只看少了多少組強牌，就說這次更好推。下一步要看他總共拿了多少牌加注。',
    ],chart:chart('固定大盲 AJo，3bet 那一家有幾組強牌、幾組 KJo 和 QJo？',()=>labels.flatMap((p,i)=>{
      const g=pressure(i,'AJo');
      return [[p+'，強牌',subset(g,h=>strong.includes(h))],[p+'，KJo 和 QJo',subset(g,h=>h==='KJo'||h==='QJo')]];
    }),'這裡的強牌只數 JJ 到 AA、AK 和 AQ。按該家用這個尺寸的比例加權，只扣大盲底牌。',Array(6).fill('raise'),' 組')},
    {title:'BTN 的 3bet 只有約四十六組',paragraphs:[
      'BTN 先開、小盲加到 6.5bb，扣掉你手上的 A 和 J，小盲加注的牌約有 124 組。其中剛才選的強牌約 31 組，占四分之一。',
      'CO 先開、BTN 加到 6bb，BTN 加注的牌約有 46 組。強牌雖然只有約 17 組，卻占了約 37%。你遇到的強牌組數比較少，比重反而高出約 12%。',
      '這還沒有算上先開池又可能跟回來的人。比如 CO 開池時，你不能假定他一定會放掉 2bb，讓你單挑 BTN。這次數組合只是在辨認眼前的 3bet。',
    ],chart:chart('JJ 到 AA、AK 和 AQ 占每次一般 3bet 的多少？',()=>labels.map((p,i)=>[p,shareOf(pressure(i,'AJo'),strong)]),
    '每列都改用該次 3bet 的全部組合當分母。這些牌面對大盲全下時還能再選。',Array(3).fill('raise'))},
    {title:'不想推，能不能只加到 12bb？',paragraphs:[
      'CO 先開、BTN 加注，你推到 32bb，原解比棄牌少約 0.59bb。把尺寸縮到 12bb，還是少約 0.50bb。這一次最該做的是棄牌。',
      'CO 先開、換小盲加注，加到 13bb 比棄少約 0.027bb，差距小得多。這一手有一些混合加注。等到 BTN 開池、小盲加注，兩種冷 4b 都比棄多約 1.42bb。',
      '如果你只想把一個選擇簡化，最後這一手用哪個加注尺寸，差不到 0.003bb。把這次的全下搬到 BTN 自己做 3bet 的那一局，代價就大了。',
    ],chart:chart('大盲拿 AJo，小尺寸和全下各比棄牌多贏多少？',()=>back.flatMap((id,i)=>edges(id,labels[i],'AJo')),
    '每兩列先看加到 12bb 或 13bb，再看直接推。兩個動作都用大盲棄牌當基準。',null,'bb')},
    {title:'把 J 換成同花，還要全棄嗎？',paragraphs:[
      '保留 A♠️，換成 J♠️。現在對 CO 開池、BTN 加到 6bb，推比棄多約 0.74bb。原解約八成推、兩成加到 12bb。拿 AJs 和 AJo，對方的 AA 和 JJ 都只剩各三組，但你自己多了用兩張底牌一起成花的機會。',
      '再換成 A♠️Q🔷，連踢腳也大了一級。對 BTN 的 3bet 直接推比棄多約 0.82bb。遇到這個底池，你需要放掉的是不同花的 AJ，不能一路把更強的 A 也丟掉。',
    ],chart:chart('大盲推比棄多贏多少，會因為 BTN 是開池還是 3bet 改變嗎？',()=>['AJo','AJs','AQo'].flatMap(h=>[
      [h+'，BTN 開',push(button,h)],[h+'，BTN 加',push(reraised,h)],
    ]),'每手第一列面對小盲的 6.5bb，第二列面對 BTN 的 6bb。',null,'bb')},
  ],
  rule:'兩次輪到你時底池一樣大，先認出哪一家在開、哪一家又加，再看你的全下誰能跟足。',
  transfer:'CO 開池、BTN 加到 6bb、小盲棄，你推到 32bb。現在 BTN 一定能爭到你全部 34bb 嗎？',
  resolution:'不能。BTN 最多跟到 32bb，你還有 2bb。若只有 24bb 的 CO 跟，另有 8bb 退回給你，這次你實際只打到 24bb。',
};

const blinds=['cold-8011-cold-SB',reraised];
const blindLabels=['小盲','大盲'];

const eights={
  id:'moved-big-cold-eights',title:'CO 開池、BTN 加注，88 換到大盲才推？',
  ...deal('8s8d',[reraised],['CO','BTN','SB','34bb','88','77','99','冷 4bet','全下有效籌碼'],
    {[lateRaises[2]]:'TT'},[lateRaises[2],lateOpens[0]]),
  focus:'88',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 34bb，拿 8♠️8🔷。前面四家棄牌，24bb 的 CO 開到 2bb，32bb 的 BTN 加到 6bb。36bb 的小盲棄牌，底池 10.5bb。',
  question:'你要把 88 推到 32bb 嗎？回到小盲剛要行動時，改成你坐在小盲拿這手，還會推嗎？',
  feedback:'原解在大盲約 94% 推，小盲卻約 99% 棄牌。兩次面前都是 10.5bb，已投入的盲注不同，小盲還有一個沒表態的對手。',
  sections:[
    {title:'兩個盲位都能加到 12bb，為什麼全下金額不同？',paragraphs:[
      '先回到小盲還沒行動的時候。CO 的 2bb 和 BTN 的 6bb，加兩個盲注和前注，剛好 10.5bb。小盲有 36bb，能棄牌、加到 12bb 或推到 34bb。',
      '那多出來的 2bb 呢？整桌還沒棄的人裡，只有大盲有 34bb，已經是小盲能打到最深的對手。小盲推到 34bb，就叫所有人都得打光才能跟。',
      '現在小盲棄牌，底池沒變。輪到大盲，還在場的 CO 和 BTN 最多只能跟到 24bb 和 32bb。你可以加到 12bb，也能推到有效的 32bb。兩個盲位在這個解都沒有平跟。',
    ],chart:chart('同一手 88，兩個盲位怎麼回應 BTN 的 3bet？',()=>blinds.flatMap((id,i)=>[
      [blindLabels[i]+' 棄',rate(id,'F','88')],...choices(id,blindLabels[i],'88'),
    ]),'小盲還沒看到大盲怎麼打。大盲這三列限定在小盲已經棄牌以後。',['fold','raise','jam','fold','raise','jam'])},
    {title:'小盲多推出去的 2.5bb，有多少能退回來？',paragraphs:[
      '小盲先放了 0.5bb，推到 34bb 要再放 33.5bb。換到大盲，你已經放了 1bb，推到 32bb 只用再放 31bb。兩個數字相差 2.5bb。',
      '但小盲推到 34bb 以後，如果大盲棄、CO 棄、只有 BTN 跟，超出 BTN 的 2bb 都要退給小盲。小盲最後實際再投入 31.5bb。換大盲推，CO 棄、BTN 跟，你實際再投入 31bb。',
      '所以小盲面對 BTN 單獨跟注，真正比大盲多冒的風險只有 0.5bb。要讓小盲最後的 2bb 也留在池裡，得有能跟足 34bb 的人，那個人就是大盲。',
      '換成大盲推到 32bb，只有 CO 24bb 跟，還會退回 8bb。加上手裡原本留下的 2bb，大盲至少還有 10bb。兩家各出 24bb，加上 BTN 的 6bb、小盲和前注，爭的是 55.5bb。',
    ],chart:chart('兩個盲位各推到多少？只有 BTN 跟時，實際各要再投入多少？',()=>[
      ['小盲先推',+shove(blinds[0]).slice(1)-.5],['大盲先推',+shove(blinds[1]).slice(1)-1],
      ['小盲實付',onlyRaiser(2,true).cost],['大盲實付',onlyRaiser(2).cost],
    ],'只列決定當下要再拿出的籌碼。前兩列還沒退，後兩列扣掉超過 BTN 的部分。',null,'bb')},
    {title:'都只跟 BTN 攤牌，還是差半個盲注',paragraphs:[
      '小盲推完只有 BTN 跟，兩家各出 32bb，加上 CO 的 2bb、大盲棄掉的 1bb 和前注 1bb，共有 68bb。小盲靠這次投入打平，需要分到約 46.32%。',
      '大盲推完只有 BTN 跟，兩家還是各出 32bb。這次棄牌的是小盲，留下的只有半個盲注，底池共 67.5bb。你再投入 31bb，需要約 45.93% 權益才能打平。',
      '這個差距不到 0.5%。它只是一種攤牌情況。小盲推完，如果是大盲跟、另兩家棄，兩家各出 34bb，加上留下的 2bb、6bb 和前注，會爭到 77bb。你坐大盲時，沒有這種結果。',
    ],chart:chart('指定只有 BTN 跟，兩個盲位各需要多少攤牌權益？',()=>blindLabels.map((p,i)=>{
      const {cost,total}=onlyRaiser(2,i===0);
      return [p,percent(cost/total)];
    }),'這裡只算打平價格。沒有假定 BTN 會拿原本加到 6bb 的所有牌跟到底。')},
    {title:'把對手的選擇都算回來，88 推的優勢有多大？',paragraphs:[
      '小盲剛要行動時，88 加到 12bb 比棄少約 0.13bb，推到 34bb 少約 0.17bb。兩個加注選項都不划算，原解拿 88 幾乎全棄。',
      '換成大盲。加到 12bb 仍略輸棄牌，推到 32bb 卻多約 0.048bb。原解有 93.73% 推，數字很高，推跟棄的差距卻不到 0.05bb。',
      '注意這裡同時改了三件事。大盲比小盲多投入半個大盲的盲注，少一家能跟，還看見了小盲棄牌。不能把兩次推牌 EV 相差的約 0.22bb，全當成身後多一家的代價。',
    ],chart:chart('兩個盲位拿 88 加注，分別比棄牌多贏多少？',()=>blinds.flatMap((id,i)=>edges(id,blindLabels[i],'88')),
    '小盲推到 34bb，大盲推到 32bb。較小的冷 4b 都是 12bb。',null,'bb')},
    {title:'把 88 上下各挪一級，再看 TT',paragraphs:[
      '換成 77。坐小盲依然幾乎全棄，坐大盲則約四分之一推，推比棄少約 0.02bb。差距很小，混合比例也可能受求解精度影響。你不會因為移到大盲，就把所有中小對子都拿去推。',
      '換 99，兩個盲位推都比棄好，原解各有九成以上推。再看 TT，兩個位置都每次推，分別比棄牌多約 2.22bb 和 2.54bb。',
      '要知道自己最需要花時間判斷哪一手，可以把順序倒過來。先找一手兩邊都捨不得棄的 TT，再一路看回 99、88 和 77，哪一次換位置會影響你最常做的決定？',
    ],chart:chart('小盲和大盲各自推到底，比棄牌多贏多少？',paired(blinds,blindLabels,['77','88','99','TT'],push),
    '以同一條 CO 開到 2bb、BTN 加到 6bb 的行動線比較。大盲決定前小盲已棄。',null,'bb')},
    {title:'碰到 offsuit broadway，也用位置當第一個判斷嗎？',paragraphs:[
      'AJo 在大盲推，雖然比在小盲推少虧了約 0.47bb，還是輸給棄牌。換成 AQo，兩個位置都常推，在大盲推比棄更是多了約 0.82bb。',
      '再換成 KJs。兩個位置推都比棄多出半個大盲以上。這些例子裡，換一張底牌跟換位置都可能讓 EV 移動。先找出原本就在棄牌附近的那手，才知道什麼時候該改。',
    ],chart:chart('同樣換盲位，AJo、AQo 和 KJs 推比棄差多少？',paired(blinds,blindLabels,['AJo','AQo','KJs'],push),
    '每手先放小盲，再放大盲。負數代表推比棄牌差。',null,'bb')},
  ],
  rule:'比較兩個盲位先扣掉已下的盲注，再點名還能跟的人。推的金額不同，指定同一人跟注後，兩家實際要再投入的籌碼可能只差半個盲注。',
  transfer:'大盲推到 32bb，只有 CO 跟。你最後還留多少？攤牌要爭的底池多少？',
  resolution:'CO 最多跟到 24bb，你退回 8bb，加上手裡原本留下的 2bb，共留 10bb。兩人各出 24bb，加上 BTN 的 6bb、小盲的 0.5bb 和前注，共爭 55.5bb。',
};

const fromSmall=[cutoff,button],lateSeats=['CO','BTN'];
const pairs=['88','99','TT'];

const nines={
  id:'moved-big-cold-nines',title:'你拿 99 能擋掉小盲五組 99，為什麼有時一組也沒擋到？',
  ...deal('9s9d',[button,cutoff],['CO','BTN','SB','34bb','55','66','88','99','TT','冷 4bet','阻擋牌'],{},lateOpens),
  focus:'99',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 34bb，拿 9♠️9🔷。前面五家棄牌，32bb 的 BTN 開到 2bb，36bb 的小盲加到 6.5bb，底池 10.5bb。',
  question:'你想推到 34bb。若換 24bb 的 CO 開到 2bb，BTN 棄牌，小盲照樣加到 6.5bb，你也同樣想推嗎？',
  feedback:'原解兩次都幾乎全推。不過 BTN 開池，99 推比棄多約 1.90bb，CO 開池卻只多約 0.23bb。要看出差別，可以先找小盲自己的 99 跑到哪個尺寸去了。',
  sections:[
    {title:'先把大盲的 88、99、TT 放在一起',paragraphs:[
      '兩次你都面對同一個 6.5bb，加到 13bb、全下或棄牌三選一。原解拿 99 和 TT 幾乎每次都推，換成 88 才看出頻率的差別。',
      'CO 開池，88 約有四分之一加到 13bb，其餘推。換成 BTN 開池，88 幾乎每次推。兩次都是小盲的 36bb 能讓你打光，開池者自己卻都比你短。',
      '光看這張圖，很容易把 99 和 TT 當成差不多的牌。接著先換到小盲的位置，把他做 3bet 的牌按尺寸分開。',
    ],chart:chart('大盲面對小盲的 6.5bb，拿三手對子會多常推到 34bb？',paired(fromSmall,lateSeats,pairs,(id,h)=>rate(id,shove(id),h)),
    '每手先看 CO 開池，接著看 BTN 開池。大盲這三手都沒有棄牌。',Array(6).fill('jam'))},
    {title:'小盲拿 99，兩次都加注，卻挑了不同的尺寸',paragraphs:[
      'CO 開池、BTN 棄牌，小盲拿 99 每次都推到 34bb。小盲有 36bb，但身後只剩 34bb 的大盲，先開池的 CO 又只有 24bb，沒人能接住第 35 個大盲。',
      'BTN 開池，小盲的 99 還是每次都 3bet，這回約 96% 加到 6.5bb，只有約 4% 推。你剛剛看到他加到 6.5bb，99 突然成為很值得數的一手。',
      'TT 也有相似變化。對 CO 開池，小盲只有約 37% 加到 6.5bb。換成 BTN 開池，六組 TT 全部都走 6.5bb。',
    ],chart:chart('輪到小盲，99 與 TT 會用哪個尺寸 3bet？',()=>['99','TT'].flatMap(h=>lateSeats.flatMap((p,i)=>choices(lateRaises[i],p+' 開，'+h,h))),
    '這次只看小盲自己拿到這手牌的時候，還沒指定大盲底牌。兩次都是加到 6.5bb 或推到 34bb。',moves)},
    {title:'有六種花色搭配，不表示每次都能擋掉五組',paragraphs:[
      '你拿 9♠️9🔷，只剩 9❤️9☘️ 可以發給對手。從全部六種花色搭配算，你確實擋掉了五種。',
      '可是輪到你之前，小盲已經加到 6.5bb。CO 開池那次，就算你拿的是 88，小盲也不會拿 99 加到 6.5bb。原本就是零組，改拿 99，仍然是零組。',
      'BTN 開池那次，六組乘上約 96% 是約 5.76 組。你拿 99，只剩一組乘上約 96%，約 0.96 組，少了約 4.80 組。換成 TT，用同樣的方法算一次，這次才剛好少了五組。',
      '換成 CO 開池，小盲的 TT 只有約 36.9% 加到 6.5bb。大盲拿 TT，少掉的五組乘上這個比例，實際只擋到約 1.85 組會用 6.5bb 的 TT。',
    ],chart:chart('小盲加到 6.5bb 的牌裡，實際還有幾組 99 或 TT？',()=>['99','TT'].flatMap(h=>lateSeats.flatMap((p,i)=>
      ['88',h].map(hero=>[p+'，拿 '+hero+' 數 '+h,subset(pressure(i,hero),x=>x===h)]))),
    '左邊先標開池者，再標大盲拿什麼、小盲數哪手牌。每列只扣大盲的底牌。',Array(8).fill('raise'),' 組')},
    {title:'換成 99，還多了贏過 88 的機會嗎？',paragraphs:[
      '你拿 88，最怕小盲有 99。你換成 99，能把他的 99 擋掉不少。那他會不會也有很多 88 可以讓你領先？',
      '看小盲手上的 88。對 CO 開池，他每次直接推。對 BTN 開池，約 99.99% 也是直接推。你看到他加到 6.5bb，想靠對方的 88 拿價值，兩次都幾乎找不到。',
      '只按小盲加到 6.5bb 的全部組合加權，估大盲攤牌能分多少。CO 開池，88 換成 99，約從 49.19% 增到 50.31%。BTN 開池，約從 49.26% 增到 52%。兩次提升的幅度不同。',
    ],chart:chart('只對小盲拿來加到 6.5bb 的牌，大盲有多少攤牌權益？',()=>pairs.flatMap(h=>lateSeats.map((p,i)=>[p+' 開，'+h,percent(pressure(i,h).eq)])),
    '每次只放兩家底牌，還沒考慮開池者，也還沒讓小盲決定哪些牌會跟到 34bb。')},
    {title:'哪一次多一級對子，推比棄的優勢增加最多？',paragraphs:[
      '回到原解。CO 先開，從 88 換成 99，推比棄的優勢只多約 0.02bb。BTN 先開，這一步卻多約 1.35bb。再從 99 換成 TT，對 BTN 開池的那一次，優勢又多約 2.31bb。',
      '換成 TT，除了把小盲六組 TT 壓到一組，剛才讓你的 88 頭痛的那批 99，現在全成了較小的對子。這些都能在小盲的 3bet 裡找到。',
      '至於你推完，小盲願意拿幾組 99 跟注全下，還要看開池者先怎麼回應。剛才的試算能幫你找差異，不足以把整段 EV 的變化都歸給這一手。',
    ],chart:chart('兩個位置都開到 2bb，大盲推比棄多贏幾個大盲？',paired(fromSmall,lateSeats,pairs,push),
    '看同一個開池位置時，隔一列再讀下一手。每一列都是用該手棄牌的 EV 當基準。',null,'bb')},
    {title:'回頭檢查 55 和 66，不要把對子一路往下推',paragraphs:[
      'CO 開池，55 每次棄，66 卻約 94% 推。小盲拿到 55 約 54% 加到 6.5bb。你拿 66 時，能遇到約 3.27 組這樣的 55。換成自己拿 55，對方同一手只剩約 0.54 組，連牌力也跟你一樣。',
      'BTN 開池，大盲拿 55 約六成推，但推比棄少約 0.004bb。這一手很接近，混合比例容易受求解精度影響。別把六成推就解讀成拿它推很賺。',
      '看另一個反例。CO 開池時，拿 66 推比棄多約 0.09bb，拿 77 卻只多約 0.02bb。要判斷有沒有跨過棄牌的邊界，最好連上下相鄰的對子都一起看。',
    ],chart:chart('同樣是小盲 3bet，大盲拿 55 到 77 推比棄多多少？',paired(fromSmall,lateSeats,['55','66','77'],push),
    '小差距按原解列出，不把混合打法排成固定的強弱順序。',null,'bb')},
  ],
  rule:'算阻擋牌時，先確定對手會拿這手走到眼前的尺寸，再用剩餘的花色搭配乘上他這麼打的比例。',
  transfer:'CO 先開，你拿 TT。小盲的 TT 約 36.90% 加到 6.5bb。跟你拿 88 比，少了幾組會用這個尺寸的 TT？',
  resolution:'從六組變一組，差五組。五乘上 36.90%，少約 1.85 組。其餘直接推到 34bb 的 TT 原本就不在這個尺寸裡。',
};

export const coldBlinds=[king,aces,jack,eights,nines];
