import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {comboWeight,rate} from '../../third-weights.js';
import {combos,ev,versus} from '../final/seat-evidence.js';
import {afterLimp,iso,min,pushed} from './bubble-blind-replies.js';

const open='t11618-SB',chip='f7965-SB';
const four='br-ai20-BTN-F',chipFour='br-as20-BTN-F';
const tags=['ICM','千人賽','15.2%','泡沫前','SB','BB','14bb','16bb','盲戰','補盲'];
const pressurePreset={id:'t11618',hero:6,villain:7,pressureMetric:'rp'};

function limpCount(id,suffix){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code==='C');
  let count=0;
  for(const [hand,row] of Object.entries(n.hands)){
    if(hand[2]===suffix)count+=comboWeight(hand,row,i);
  }
  return +count.toFixed(2);
}

const swap={
  id:'bubble-blind-swap',title:'小盲有 14bb，拿 T4o 該棄牌，換成 T4s 卻可以加到 2.5bb？',
  tags:[...tags,'4bb','Chip EV','T4o','T4s','T5s','T6s'],pressurePreset,
  focus:'T4o',holding:'Ts4d',nodeIds:[open,chip,four,chipFour],
  intro:'千人賽剩 152 人。你在小盲有 14bb，手上是 T♠️4🔷。桌上最短的 CO 有 4bb，已經跟著前面四家棄牌。BTN 也棄了，剩你跟 16bb 的大盲。底池已經有 2.5bb，值得再放半個盲注嗎？',
  question:'假如你記得大盲只有 4bb 時這手能推，現在把全下改成補盲，會不會比較划算？',
  feedback:'這次 T4o 全部棄牌。你可以先看看，光是拿掉獎金壓力，同一桌的 T4o 會怎麼打。再把 4🔷 換成 4♠️，看看這半個盲注還省不省得下來。',
  transfer:'如果改拿 KQ，同花的也會比不同花的更常加注嗎？',
  resolution:'這次反過來了。面對 16bb 的大盲，泡沫前小盲拿 KQo 每次直接推，KQs 卻有 99.66% 補盲。換成同花以後，原本就能玩的牌，可能更願意讓大盲留下來一起看翻牌。',
  rule:'拿弱牌想補盲，先看身後的大盲能加到多大。再固定兩張牌的點數，比較同花和不同花。換了花色，有時會決定要不要入池，有時只影響入池的打法。',
  sections:[
    {title:'先看 T4o 在兩桌各要冒多大的風險',paragraphs:[
      '如果大盲只有 4bb，你推到 4bb 被跟注，輸了還有 10bb。這一桌只算 Chip EV，T4o 每次都推。泡沫前的原解只讓小盲選全下或棄牌，連最弱的牌也都推。這裡看不出如果可以補盲，T4o 會怎麼選。',
      '回到大盲有 16bb 的這桌。你輸光就出局，那位已經棄牌的 CO 還有 4bb。兩桌的 UTG 和 HJ 也對調了 50bb 和 24bb，別桌的籌碼分布又有些不同。要看獎金壓力怎麼改變打法，先固定這桌的八個位置。',
      '只看籌碼，T4o 約 87% 補盲。把獎金算進去，連這半個盲注都不放了。這次兩份策略都可以選擇補盲。'
    ],chart:chart('小盲拿 T4o，對 4bb 看全下，對 16bb 看棄牌',()=>[
      ['籌碼 · 推到 4bb',rate(chipFour,'R4','T4o')],['泡沫前 · 推到 4bb',rate(four,'R4','T4o')],
      ['籌碼 · 對 16bb 棄牌',rate(chip,'F','T4o')],['泡沫前 · 對 16bb 棄牌',rate(open,'F','T4o')]],
      '前兩列看大盲只有 4bb 的桌子。後兩列都由 16bb 的大盲最後行動。',['jam','jam','fold','fold'])},
    {title:'少補盲，會不會每一手都像 T4o 一樣棄掉？',paragraphs:[
      '固定大盲 16bb。如果你補盲，他過牌，你就能拿著 13bb 的後手打 3bb 的底池。問題是他還能加注，甚至讓你為剩下的 13bb 做決定。',
      '泡沫前，補盲從約 47% 降到 28%，加到 2.5bb 的牌也少了一點。棄牌從約 17% 增到 34%，卻還沒補足這兩項減少的數量。再看全下，反而多了五個多百分點。',
      '大盲能淘汰你，自己也有顧慮。他如果跟注全下輸了，只剩 2bb，比 CO 的 4bb 還少。先推的人有機會讓對手放棄底池，跟注的人沒有。'
    ],chart:chart('大盲 16bb，小盲拿到任意兩張牌時的四種選擇',()=>[
      ['棄牌','F'],['補盲','C'],['加到 2.5bb','R2.5'],['推到 14bb','R14']
    ].flatMap(([label,code])=>[['籌碼 · '+label,rate(chip,code==='R14'?'RAI':code)],['泡沫前 · '+label,rate(open,code)]]),
      '每一種打法各看兩次。只算籌碼和計入獎金，各自的四個比例合起來都約是 100%。',['fold','fold','call','call','raise','raise','jam','jam'])},
    {title:'少了約 260 組補盲的牌，主要少在哪裡？',paragraphs:[
      'T4o 有十二組，T4s 只有四組。假如兩手牌都從每次補盲改成棄牌，前者對整體補盲率的影響是後者的三倍。把每一手的組合數乘上它補盲的頻率，再加起來看。',
      '小盲拿不同花的兩張牌補盲，從約 389 組減到 162 組。光這一類就少了約 227 組。同花牌少了約 35 組，口袋對反而多了一點。',
      '這是每一類增減相抵的結果。例如你拿 88，補盲從約 56% 減到約 12%。拿 99 卻從約 70% 增到幾乎每次都補。只看口袋對合計，會漏掉這兩手。'
    ],chart:chart('把小盲 1,326 組起手牌分開算，各有幾組補盲？',()=>[
      ['不同花','o'],['同花','s'],['口袋對',undefined]
    ].flatMap(([label,suffix])=>[['籌碼 · '+label,limpCount(chip,suffix)],['泡沫前 · '+label,limpCount(open,suffix)]]),
      '不同花一共有 936 組，同花 312 組，口袋對 78 組。每一列只算其中選擇補盲的部分。','call',combos)},
    {title:'把手上的 4🔷 換成 4♠️',paragraphs:[
      '先假設你把原解會棄的 T♠️4🔷 也加到 2.5bb，大盲跟注。翻牌 K♠️8♠️2❤️，你得連來兩張黑桃才有同花。換成 T♠️4♠️，現在已經有同花聽牌，接下來有更多機會繼續打。',
      '回到翻前，T4s 已經沒有棄牌，約七成加到 2.5bb。再把 4♠️ 換成 5♠️，卻有八成多只補盲。換成 6♠️，幾乎每次都推。想拿這幾手當練習，先分出每一手最常做什麼，再看做了第二選擇會差多少。'
    ],chart:chart('小盲對 16bb 的大盲，四手牌最常走哪一步？',()=>[
      ['T4o · 棄牌',rate(open,'F','T4o')],['T4s · 加到 2.5bb',rate(open,'R2.5','T4s')],
      ['T5s · 補盲',rate(open,'C','T5s')],['T6s · 推到 14bb',rate(open,'R14','T6s')]],
      '每列各看一手牌。只有 T4o 直接放棄底池。',['fold','raise','call','jam'])},
    {title:'如果把這四手牌都改成補盲',paragraphs:[
      'T4o 補盲比棄牌少約 0.019 的獎金 EV。T4s 加到 2.5bb 比補盲只多 0.00026。換成 T5s，補盲最常見，可是補盲的 EV 還比加到 2.5bb 低了 0.00008。',
      '這麼小的差額，求解再精細一點就可能改變順序。即使是幾乎都推的 T6s，補盲少掉的 EV 也比 T4o 小。複盤時如果四手都補了盲，先檢查那十二組 T4o，再來調整同花牌用什麼頻率加注。'
    ],chart:chart('小盲在同一桌，左邊的打法比右邊多多少獎金 EV？',()=>[
      ['T4o · 補盲減棄牌',gap(open,'T4o','C','F')],['T4s · 加注減補盲',gap(open,'T4s','R2.5','C')],
      ['T5s · 補盲減加注',gap(open,'T5s','C','R2.5')],['T6s · 全下減補盲',gap(open,'T6s','R14','C')]],
      '加注都指加到 2.5bb。負數表示左邊的打法少賺，沿用原解的獎金 EV 單位。',null,ev)},
  ],
};

const limp='bub-11618-SB-BB-C';
const blindPressure={...pressurePreset,hero:7,villain:6};
const raiseHands=['72o','72s','99','TT','JJ','AA'];
const range=(hero,code)=>opposition(nodes[open],hero).find(g=>g.code===code).kept;
function duel(hero,other,code='C'){
  const group=range(hero,code);
  const hand=group.find(h=>h.name===other);
  return [hero+' 對 '+other,+(100*hand.eq).toFixed(2)];
}

const seven={
  id:'bubble-blind-seven',title:'小盲補盲，大盲拿 72o 常加到 3bb，拿 99 卻每次都過牌？',
  tags:[...tags,'72o','72s','87o','99','JJ','隔離加注'],pressurePreset:blindPressure,
  focus:'72o',holding:'7s2d',nodeIds:[limp,open,iso],focusByNode:{[open]:'87o',[iso]:'87o'},
  intro:'千人賽剩 152 人，你在大盲有 16bb，拿 7♠️2🔷。前面六家棄牌，14bb 的小盲補到 1bb。現在可以免費看翻牌，原解卻有將近四分之三會加到 3bb。',
  question:'小盲如果常拿弱牌補盲，你拿 99 是不是更該加到 3bb？',
  feedback:'99 每次都過牌。先假設小盲剛好拿 87o。你拿 72o 和 99，哪一手比較希望他現在就棄牌？',
  transfer:'大盲拿 AA 一樣很希望小盲留下來，也該每次過牌嗎？',
  resolution:'AA 每次都加到 3bb。小盲拿 KK 補盲時，你拿 99 很怕他再加注，拿 AA 卻正希望他這樣打。AA 加到 3bb 比過牌多約 0.319 的獎金 EV，直接推到 14bb 反而比過牌少約 0.107。',
  rule:'大盲有機會免費看翻牌，先想過牌能留下哪些你很想打的牌，再想加注遇到反擊時，手上的牌夠不夠強。',
  sections:[
    {title:'加到 3bb，要比現在多放 2bb',paragraphs:[
      '兩家各放了 1bb，還有全桌 1bb 的 ante。你若加到 3bb，小盲棄牌就能贏走原本的 3bb。他若跟注，你們要打 7bb 的底池，他還有 11bb。小盲也可以再加注，把決定丟回給你。',
      '這裡大盲整體約 63% 過牌，31% 加到 3bb，6% 直接推到小盲全下。先看中間這個尺寸。從 22 到 99，一手都找不到。反而是 72o 跟 AA 都常加到 3bb。',
      '拿 72o，你能靠小盲棄牌立即贏下底池。拿 AA，若他多放 2bb 進來，甚至想打光，你還有機會贏得更多。'
    ],chart:chart('小盲補盲，大盲這六手牌有多常加到 3bb？',()=>
      raiseHands.map(h=>[h,rate(limp,'R3',h)]),
      '72o 約四分之三加到 3bb，換成 72s 卻全部過牌。口袋對要到 TT 才開始加注。','raise')},
    {title:'免費看翻牌，兩張同花差在哪裡？',paragraphs:[
      '拿 7♠️2🔷，小盲的 77 從六組減到三組，87o 從十二組減到九組。換成 7♠️2♠️，這兩手剩下的組合數一樣多。如果只看擋掉幾張 7，分不出 72o 和 72s。',
      '假設翻牌發出 K♠️9♠️4☘️。兩手都沒中對，7♠️2♠️ 卻多了同花聽牌。對照小盲整段補盲範圍，假如不再下注就發完五張牌，72s 的勝率比 72o 高約 3.6 個百分點。',
      '這樣算只扣掉你手上的兩張牌，按小盲各手補盲的組合數加權，沒有推算前面六家棄了哪些牌。實際過牌後還要打翻後，拿到的底池份額會隨雙方下注和棄牌改變。'
    ],chart:chart('大盲對上小盲補盲的牌，估計有多少攤牌勝率？',()=>
      ['72o','72s','99','JJ'].map(h=>[h,versus(open,h,'C','eq')]),
      '這裡只看兩家，沒計入前六家棄牌。小盲所有補盲的牌都在裡面，不能當成加到 3bb 被跟注後的勝率。')},
    {title:'如果小盲剛好拿 87o',paragraphs:[
      '小盲拿 87o 約 84% 補盲。假如他拿 8❤️7☘️，你拿 7♠️2🔷，翻牌來 7🔷5☘️3❤️。兩個人都中頂對，他還有 8 當踢腳。翻前若加到 3bb，小盲拿補盲的 87o 每次都棄牌，你就省了中對還輸踢腳的麻煩。',
      '把你的底牌換成 9♠️9🔷。一樣的翻牌，現在你拿超對。回到翻前，按合法花色和公共牌抽樣，99 對 87o 約有 86% 的攤牌勝率。這時加到 3bb，逼走的反而是你很有機會贏的牌。',
      '再把小盲換成 TT。這次大盲拿 99 和 JJ 就差很多了。'
    ],chart:chart('小盲的底牌固定，換大盲的牌比較攤牌勝率',()=>[
      duel('72o','87o'),duel('99','87o'),duel('99','TT'),duel('JJ','TT')],
      '每列是翻前單挑的估計勝率。回頭查小盲的決定，補盲的 87o 遇到 3bb 確實每次都棄牌。')},
    {title:'補盲的牌裡有多少 TT 以上的對子？',paragraphs:[
      '六組 TT 約 73% 補盲，乘起來約 4.37 組。再把 JJ、QQ、KK 加進去，小盲一共會拿約 17.13 組比 99 大的對子補盲。AA 每次都加到 2.5bb，這裡就不會碰到。',
      '換你拿 JJ。原本那 4.37 組 TT，現在是你領先。另外六組 JJ 只剩一組，再乘上約七成補盲，剩約 0.70 組。比你更大的對子只剩 QQ 跟 KK，合計約 8.56 組。',
      '即使小盲的策略完全沒變，換一對牌，你願意跟他打大底池的程度也會改變。'
    ],chart:chart('大盲拿 99，小盲補盲的範圍裡有幾組更大的對子？',()=>
      ['TT','JJ','QQ','KK','AA'].map(h=>[h,handCombos(open,h,'C')]),
      '手上的兩張 9 沒有擋到這五種對子。各列四捨五入前加總，約 17.13 組。','call',combos)},
    {title:'實戰漏掉一次 72o 的加注，損失大嗎？',paragraphs:[
      '把加到 3bb 的 EV 減掉過牌。72o 雖然約 75% 會加，差距只有 0.00163。TT 約一半會加，加注的 EV 還比過牌少了 0.00127。這些混合頻率很容易受求解精度影響。',
      '如果你看到對手補盲，就習慣拿中口袋對加注，比較值得回頭看的是 99。這手加到 3bb 比過牌少約 0.048。等到 JJ，加注反過來多約 0.055。這兩手才適合拿來檢查你用哪些對子加注。'
    ],chart:chart('大盲加到 3bb，比過牌多多少獎金 EV？',()=>
      raiseHands.map(h=>[h,gap(limp,h,'R3','X')]),
      '正數表示加到 3bb 較好，負數表示過牌較好。這裡用小盲補盲後，大盲做決定時的原解。',null,ev)},
  ],
};

const raised='bub-11618-SB-BB-R2p5';
const bigPairs=['QQ','KK','AA'];
function remaining(hero,pattern,code='R2.5',equity=false){
  const hands=range(hero,code).filter(h=>pattern.test(h.name));
  const weight=hands.reduce((sum,h)=>sum+h.w,0);
  if(!equity)return +weight.toFixed(2);
  const wins=hands.reduce((sum,h)=>sum+h.w*h.eq,0);
  return +(100*wins/weight).toFixed(2);
}

const kings={
  id:'bubble-blind-kings',title:'小盲開到 2.5bb，大盲拿 QQ、AA 都再加注，KK 怎麼只跟？',
  tags:[...tags,'3bet','KK','QQ','AA','K8o','阻擋效應'],pressurePreset:blindPressure,
  focus:'KK',holding:'KsKd',nodeIds:[raised,open,min],focusByNode:{[open]:'K8o',[min]:'K8o'},
  intro:'千人賽剩 152 人，前面六家棄牌。小盲有 14bb，這次加到 2.5bb。你在大盲有 16bb，拿 K♠️K🔷。如果想讓小盲拿一張 K 配小踢腳的牌跟你打，現在他還有多少這樣的牌？',
  question:'拿大對子再加到 5bb，從 QQ 開始，三手都一樣嗎？',
  feedback:'QQ、AA 幾乎每次都會加到 5bb。偏偏兩張 K 拿在手裡，原解約 97% 平跟。先挑小盲真的會開到 2.5bb 的一手 K8o，看看讓他看翻牌有什麼風險。',
  transfer:'大盲改拿 AKs，既擋到 AA 又擋到那些 K 高的牌，會怎麼打？',
  resolution:'AKs 和 AKo 都加到 5bb。你只拿走一張 K，原本十二組 K8o 還剩九組。小盲拿 K8o 和 KK 打，需要想辦法贏過一對 K。換成跟 AK 打，光中一張 8 就有機會超前。',
  rule:'遇到對手用弱牌加注，先數自己擋掉多少組，再看讓那些牌看翻牌會冒什麼風險。兩張 K 既擋掉一半的 K8o，又特別不怕它中 K。',
  sections:[
    {title:'只跟和加到 5bb，差在下一步誰能做什麼',paragraphs:[
      '底池現在有 4.5bb。你跟 1.5bb，兩家就看翻牌，底池 6bb，小盲還有 11.5bb，翻後由他先行動。',
      '如果加到 5bb，你還要放 4bb。小盲多放 2.5bb 跟注，底池就變成 11bb，他只剩 9bb。他也能棄牌或再加注。最後還有一個選擇，直接推到 14bb，讓小盲決定要不要打光。'
    ],chart:chart('大盲拿口袋對，面對 2.5bb 有多常再加到 5bb？',()=>
      ['JJ',...bigPairs].map(h=>[h,rate(raised,'R5',h)]),
      '這四手牌都不會直接推到 14bb，也不棄牌。加到 5bb 以外，剩下的都是平跟。','raise')},
    {title:'小盲拿 K8o 會來到這裡幾次？',paragraphs:[
      'K8o 在小盲約 37% 補盲、44% 開到 2.5bb，另外約 18% 直接推。你手上如果是 QQ，他的 K8o 有十二組，乘上加到 2.5bb 的 44.39%，約 5.33 組。',
      '換回 K♠️K🔷，小盲只能拿 K❤️ 或 K☘️。每張 K 能配三張不同花的 8。六組再乘上同一個頻率，約 2.66 組。K9o、KJo 也各少了一半。',
      '這裡按小盲每手牌開到 2.5bb 的頻率加權，只扣掉你手上的牌，沒有推算前面六家棄了哪些牌。'
    ],chart:chart('大盲拿到這三手牌，小盲開到 2.5bb 還有幾組 K 高的牌？',()=>
      bigPairs.map(h=>['大盲拿 '+h,remaining(h,/^K.[so]$/)]),
      '從 K2 到 KQ 各照小盲實際開到 2.5bb 的頻率計算。AK 是 A 高，KK 是口袋對，兩手都另外算。','raise',combos)},
    {title:'翻牌發出一張 K，誰該擔心？',paragraphs:[
      '假設小盲拿 K❤️8☘️。你拿 Q♠️Q🔷，發出 K☘️7❤️3🔷，他已經用頂對超前。換成 K♠️K🔷，小盲一樣中頂對，你卻拿到三條。這時他還有機會拿那對 K 跟你的下注。',
      '回到翻前，只看兩家，按合法花色和公共牌抽樣，KK 對 K8o 的攤牌勝率甚至比 AA 高。KK 已經拿走兩張 K，小盲拿一張，牌堆只剩一張 K。這張 K 出現時，你也跟著改善。',
      '查小盲開到 2.5bb 又碰到 5bb 的回應，K8o 約 92% 棄牌。拿 QQ 讓他棄掉 K8o，可以少冒一些被反超的風險。拿 KK 卻把一手很難贏你、中了頂對還有機會繼續的牌趕走。'
    ],chart:chart('固定小盲拿 K8o，估計大盲各有多少攤牌勝率？',()=>
      bigPairs.map(h=>duel(h,'K8o','R2.5')),
      '這是翻前單挑的比較。翻牌 K☘️7❤️3🔷 只用來說明兩邊都中牌的一種情況。')},
    {title:'換成 AA，自己最不想遇到的牌也少了',paragraphs:[
      '小盲拿 AA 每次加到 2.5bb。你拿 QQ、KK 都沒擋到這六組。拿 AA 時只剩一組，遇到也只是兩家都拿 AA。這時不必擔心再加注碰上更大的口袋對。',
      '再數 AKs。小盲約 54% 開到 2.5bb。你拿 QQ 還有四組可以算，約 2.16 組會這樣開。拿 KK 或 AA 都只剩兩組，約 1.08 組進來。'
    ],chart:chart('小盲開到 2.5bb，AA 和 AKs 還有幾組？',()=>
      bigPairs.flatMap(h=>[[h+' 遇 AA',remaining(h,/^AA$/)],[h+' 遇 AKs',remaining(h,/^AKs$/)]]),
      '大盲拿 KK 或 AA，兩手都能擋掉一半的 AKs，卻只有 AA 能把小盲的 AA 從六組減到一組。','raise',combos)},
    {title:'KK 平跟約 97%，跟加到 5bb 差很遠嗎？',paragraphs:[
      '直接把三手牌各自平跟的 EV 當基準。KK 加到 5bb 少約 0.015 的獎金 EV。若你更怕被 A 反超，乾脆直接推，反而少了約 0.462。',
      'K8o 能幫你看懂 QQ 和 KK 各自在怕什麼。要決定加多少，還得看小盲的其他手牌會怎麼回應。即使拿 AA，這裡也寧願給對手一個只要再跟 2.5bb 就能看翻牌的選擇。'
    ],chart:chart('以平跟為基準，再加到 5bb 或直接推多多少獎金 EV？',()=>
      bigPairs.flatMap(h=>[[h+' · 5bb',gap(raised,h,'R5','C')],[h+' · 14bb',gap(raised,h,'R14','C')]]),
      '每一手都用自己的平跟當基準。三手直接推的 EV 都比平跟低。',['raise','jam','raise','jam','raise','jam'],ev)},
  ],
};

const jam='bub-11618-SB-BB-R14';
const calls=['A5o','KQo','55','66'];
const aces=/^A.[so]$/;
const smaller=/^(K[^Q]|Q.)[so]$/;
const low=/^[^AKQ].[so]$/;

const kingQueen={
  id:'bubble-blind-king-queen',title:'小盲推 14bb，大盲拿 KQo 跟，拿 A5o 卻棄牌？',
  tags:[...tags,'跟注全下','KQo','K7o','A5o','55','66','阻擋效應'],pressurePreset:blindPressure,
  focus:'KQo',holding:'KsQd',nodeIds:[jam,open],focusByNode:{[open]:'K7o'},
  intro:'千人賽剩 152 人，前面六家棄牌。14bb 的小盲直接推，你在大盲有 16bb，拿 K♠️Q🔷。如果跟注輸掉，你就只剩 2bb，比剛才在 CO 棄牌的 4bb 還短。',
  question:'要跟這個全下，你想拿 K♠️Q🔷，還是有一張 A 可以擋住小盲不少強牌的 A♠️5🔷？',
  feedback:'原解讓 KQo 幾乎每次跟注，A5o 每次棄牌。拿 A5o，的確比較少碰到對手拿 A。那麼，碰上小盲拿 K7o 或 Q9o 的時候呢？',
  transfer:'如果把 Q🔷 換成 J🔷，還能跟嗎？',
  resolution:'KJo 每次棄牌。拿 KQo，遇到小盲的 KQo 大多平分。換成 KJo，就得面對對方比你大的踢腳。這時再把 J🔷 換成 J♠️，KJs 又每次都跟。',
  rule:'決定要不要跟注全下，先看擋掉哪些強牌，再看對手還有多少弱牌被你壓制。即使弱牌變少，只要你對它們的勝率高得夠多，依然可能值得跟。',
  sections:[
    {title:'跟注再放 13bb，輸了還有 2bb',paragraphs:[
      '小盲的 14bb，加上你已經放的大盲和全桌的 ante，底池現在有 16bb。再放 13bb 就結束行動，最後兩家打 29bb。若只看籌碼，需要分到約 44.83% 的底池。',
      '棄牌能留 15bb。跟注輸了雖然還有 2bb，下一手能做的選擇可就少多了。泡沫前這桌，小盲約 31% 直接推，大盲只會拿約 13% 的起手牌跟注。'
    ],chart:chart('大盲面對小盲全下，哪些牌可以跟？',()=>
      ['A5o','KQo','KQs','KJo','KJs'].map(h=>[h,rate(jam,'C',h)]),
      'KQo 跟注約 99.91%，KJo 則每次棄牌。只看兩手都有一張 K，還分不出來。','call')},
    {title:'拿 A5o 真的比較少遇到 AK 嗎？',paragraphs:[
      '小盲的 AKs 只會補盲或開到 2.5bb。這次他直接推，要擔心的是 AKo。假設你拿 A♠️5🔷，他能拿的 A 剩三張，每一張都可以配三張不同花的 K。換成 K♠️Q🔷，他剩三張 K，一樣能湊出九組 AKo。',
      '九組乘上小盲拿 AKo 全下的 94.42%，兩次都是約 8.50 組。真正有差的反而是 A7o 這類牌。小盲拿 A7o 每次推，你拿 A5o 時剩九組，拿 KQo 則有十二組。',
      '把所有 Ax 加起來，A5o 確實少遇到約 34 組。下面的組合數和勝率都只扣掉大盲的兩張牌，用小盲每手全下的頻率加權，沒有推算前六家棄掉的牌。'
    ],chart:chart('小盲推到 14bb 的牌裡，有多少 Ax？',()=>[
      ['A5o 遇 Ax',remaining('A5o',aces,'R14')],['KQo 遇 Ax',remaining('KQo',aces,'R14')],
      ['A5o 遇 AKo',remaining('A5o',/^AKo$/,'R14')],['KQo 遇 AKo',remaining('KQo',/^AKo$/,'R14')]],
      '前兩列已經包含 AKo，後兩列把它單獨列出。小盲拿 AA 不會直接推。','jam',combos)},
    {title:'遇到 K7o，你希望自己是用哪一手跟注的？',paragraphs:[
      '小盲的 K7o 約 94% 推，Q9o 約 96% 推。假設他亮出 K❤️7☘️，翻牌是 K🔷8☘️3♠️。你拿 A♠️5🔷 已經落後。換成 K♠️Q🔷，現在兩家都中頂對，你的 Q 還壓著他的 7。',
      '再換成小盲拿 Q❤️9☘️。若牌面改成 Q♠️8☘️3🔷，你的 K 也壓著他的 9。KQo 的好處是兩張牌都可能和小盲一起中對，還能靠踢腳贏。'
    ],chart:chart('大盲面對小盲這兩手牌，翻前各有多少攤牌勝率？',()=>
      ['K7o','Q9o'].flatMap(h=>[duel('A5o',h,'R14'),duel('KQo',h,'R14')]),
      '每種對戰都按合法花色與公共牌抽樣，平手算一半。小盲拿這兩手時，KQo 的勝率都比 A5o 高出十個百分點以上。')},
    {title:'KQo 也擋掉不少自己想遇到的牌',paragraphs:[
      '先把小盲的 K2 到 KJ、Q2 到 QJ 放在一起看。你拿 A5o，這批牌約有 112 組。換成 KQo，只剩約 86 組，即使遇到的機會變少，你對它們的勝率卻從約 61% 升到 73%。',
      '再看小盲拿 T8o、98o 這些牌。用 A5o 跟注，對手的兩張牌都比你的 5 大。換成 KQo，兩張都比他的牌大。假如他中了 8，你多了一張 Q 有機會反超。'
    ],chart:chart('把小盲的全下範圍拆開，大盲對哪一類牌多了勝率？',()=>[
      ['Ax',aces],['較弱 K、Q',smaller],['J 高以下',low]
    ].flatMap(([label,pattern])=>['A5o','KQo'].map(h=>[h+' 對 '+label,remaining(h,pattern,'R14',true)])),
      '這張圖先看三類沒成對的牌。KQ 和口袋對另外放回下一張圖。')},
    {title:'把 KQ 和所有口袋對放回去',paragraphs:[
      '別把剛才每一列的勝率直接平均。你拿 A5o，對手全下的牌約有 368 組。拿 KQo，對手約有 373 組。每一手牌都得照自己那一份組合數重算。',
      '算出來 KQo 比 A5o 多約 3.7 個百分點的攤牌勝率。拿去跟原解核對，這兩手的確是 KQo 更適合跟注。現在再放兩手口袋對進來，看看這個算法能不能直接拿來決定跟棄。'
    ],chart:chart('大盲對小盲整段全下範圍的估計攤牌勝率',()=>
      calls.map(h=>[h,versus(open,h,'R14','eq')]),
      '先忽略前六家棄掉哪些牌，55 的勝率甚至比 KQo 還高。四手的初步估計都超過只算籌碼的 44.83%。')},
    {title:'為什麼還要回去查 55？',paragraphs:[
      '原解拿 55 每次棄牌。若跟注，比棄牌少約 0.218 的獎金 EV。到了 66 才有將近 99% 會跟。假如照上一張圖由高往低選牌，想跟到 KQo，就會把 55 也跟進去。',
      '單挑勝率把平分算成拿到一半底池。對這桌的大盲，平分能留 16.5bb，輸了卻只剩 2bb，這兩個結果對獎金的影響不能光用平均籌碼表示。再加上前面六家的棄牌也會影響剩下的牌，這份估計還不足以拆出每個因素各占多少。',
      '實戰複盤，先用分組找出 A5o 容易輸在哪裡。要記跟注的邊界，就回到同一桌查 KQo、KJo，再查 55 和 66。'
    ],chart:chart('回到原解，大盲跟注比棄牌多多少獎金 EV？',()=>
      calls.map(h=>[h,gap(jam,h,'C','F')]),
      'KQo 和 66 跟注都略好。A5o 和 55 雖然也有過半的估計勝率，跟注的獎金 EV 卻更低。',null,ev)},
  ],
};

const weakQueens=['Q2o','Q2s'];
const entries=[['補盲','C',limp],['2.5bb','R2.5',raised]];
const queenRows=read=>()=>entries.flatMap(([label,code,id])=>
  weakQueens.map(hand=>[label+' · '+hand,read(hand,code,id)]));
const queenReplies=key=>queenRows((h,code)=>versus(code==='C'?afterLimp:pushed,h,'C',key));

const deuce={
  id:'bubble-blind-deuce',title:'大盲的 Q2o 和 Q2s，怎麼輪流推到 14bb？',
  tags:[...tags,'Q2o','Q2s','Q3s','Q4s','全下','阻擋效應'],pressurePreset:blindPressure,
  focus:'Q2o',holding:'Qs2d',nodeIds:[limp,raised,open,jam,afterLimp,pushed],
  focusByNode:{[raised]:'Q2s',[open]:'Q2s',[jam]:'Q2s',[afterLimp]:'99',[pushed]:'AA'},
  intro:'千人賽剩 152 人，前面六家棄牌。小盲有 14bb，補到 1bb。你在大盲有 16bb，拿 Q♠️2🔷，可以過牌，也可以加到 3bb。原解最常選的卻是直接推到 14bb。',
  question:'你把 2🔷 換成 2♠️，反而幾乎每次都過牌。假如小盲一開始就加到 2.5bb，這兩手還有哪一手能推？',
  feedback:'對上補盲，Q2o 約 74% 推。對上 2.5bb，換成 Q2s 約 73% 推。兩手都有一張 Q 和一張 2，能擋掉的強牌有差那麼多嗎？',
  transfer:'換成小盲一開始就推到 14bb，大盲拿 Q2s 呢？',
  resolution:'兩手都棄牌。小盲已經全下，沒辦法再讓他棄牌。Q2s 願意對 2.5bb 推到 14bb，不代表它願意跟到 14bb。',
  rule:'想拿弱牌推到對手全下，先找出除了推以外還能怎麼打。能免費看翻牌和必須再跟 1.5bb，值得拿來推的牌就可能不同。',
  sections:[
    {title:'兩次都多放 13bb，能贏的底池不一樣',paragraphs:[
      '你已經放了 1bb 的大盲，推到 14bb 再放 13bb。小盲如果只補盲，他一棄牌，你就贏下原本的 3bb。換成他先加到 2.5bb，你能直接贏走的底池變成 4.5bb。',
      '如果他跟注，兩次的底池都是 29bb。只是小盲第一次還要跟 13bb，第二次只要跟 11.5bb，而且他一開始選擇補盲和加注的牌本來就不同。',
      '所以要分成兩次決定。先固定小盲補盲，看大盲拿哪一手推。再固定小盲加到 2.5bb，重新比一次。'
    ],chart:chart('小盲先行動，大盲拿 Q2 有多常推到 14bb？',queenRows((hand,code,id)=>rate(id,'R14',hand)),
      '每兩列固定一種小盲的打法。大盲兩次都有 16bb，最多只會跟小盲打 14bb。','jam')},
    {title:'兩手同樣擋掉三組 QQ',paragraphs:[
      '你拿走 Q♠️，小盲的 QQ 從六組變成三組，AQs 從四組變成三組。另一張 2 是方塊還是黑桃，都不影響這個結果。連小盲的 Q6o 也一樣只剩九組。',
      '真的會受花色影響的是對手自己的 Q2。你拿 Q♠️2🔷，他只剩紅心和梅花兩組 Q2s。你拿 Q♠️2♠️，方塊那一組也還在。',
      '小盲的 Q2o 每次棄牌，Q2s 約 28% 補盲，只有 0.01% 開到 2.5bb。多出一組 Q2s，補盲的牌只多約 0.28 組，開到 2.5bb 的牌幾乎沒變。'
    ],chart:chart('扣掉大盲的底牌，小盲還有幾組牌補盲或加到 2.5bb？',queenRows((h,c)=>versus(open,h,c,'weight')),
      '每手都乘上小盲實際選這個動作的頻率，沒有推算前六家棄了哪些牌。加到 2.5bb 的兩列只差約 0.0001 組。',['call','call','raise','raise'],combos)},
    {title:'過牌能把同花的好處留下來',paragraphs:[
      '小盲補盲時，你拿 Q2s 過牌，可以免費看翻牌。譬如翻牌是 9♠️6♠️3❤️，兩手都沒有對子，Q♠️2♠️ 已經有同花聽牌。Q♠️2🔷 還要連來兩張黑桃才有同花。',
      '把小盲所有補盲的牌放在一起算，Q2s 約有 46% 的攤牌勝率，Q2o 約 43%。在可以直接看翻牌的情況下，原解讓 Q2s 約 98% 過牌，Q2o 卻只過牌約 5%。',
      '換成小盲加到 2.5bb，大盲要再跟 1.5bb 才能看翻牌。你拿 Q2s 仍然比 Q2o 多了三個多百分點的勝率，只是這一次不能直接過牌了。'
    ],chart:chart('對上小盲當下的整段範圍，大盲估計有多少攤牌勝率？',queenRows((h,c)=>versus(open,h,c,'eq')),
      '兩手都是對小盲已經補盲或加到 2.5bb 的牌。假如大盲推到 14bb，小盲只會拿其中一部分跟注。')},
    {title:'你推到 14bb，小盲有多常跟？',paragraphs:[
      '小盲先補盲，扣掉你手上的 Q2 以後，會跟注全下的牌約有 47.67 組。你拿 Q2o 和 Q2s，算出來幾乎都是 14%。連 99 都有近六組在這裡跟注。',
      '小盲先開到 2.5bb，會跟的牌只剩約 19.94 組。這次沒有 99，卻有完整六組 AA。跟注組數比較少，開到 2.5bb 的牌卻從一開始就只有約 89 組，算起來反而有約 22% 會跟。'
    ],chart:chart('固定大盲的 Q2，推到 14bb 後小盲的估計跟注率',queenReplies('share'),
      '各自用小盲先補盲或先加到 2.5bb 的牌當分母。回應表少了極低頻的牌，扣掉大盲底牌後，跟前面約差 0.04 組。','call')},
    {title:'換成同花的好處，主要在被跟注以後',paragraphs:[
      '剛才換 2 的花色，對手跟注的機會幾乎沒變。真有人跟到 14bb，Q2s 卻比 Q2o 多了接近四個百分點的攤牌勝率。',
      '例如小盲拿 9❤️9🔷 補盲再跟注，公共牌來 K♠️8♠️7☘️5🔷3♠️。Q♠️2♠️ 用兩張底牌成花，Q♠️2🔷 只有四張黑桃，還輸給一對 9。小盲先開到 2.5bb 的話，拿 A❤️A🔷 跟注也會有同樣的結果。',
      'Q2s 被跟注比較好，卻不代表它一定要比 Q2o 常推。小盲補盲時，Q2s 過牌也能保留做成同花的機會。'
    ],chart:chart('小盲跟到 14bb 以後，大盲的 Q2 估計有多少攤牌勝率？',queenReplies('eq'),
      '只看兩家，沒推算前六家棄掉哪些牌。Q2s 對補盲後跟注約 30%，對先開到 2.5bb 再跟注約 25%。')},
    {title:'對手加到 2.5bb，你手裡還有什麼選擇？',paragraphs:[
      'Q2o 平跟的 EV 比棄牌低約 0.025。實際打法約 68% 棄牌、32% 再加到 5bb。即使想讓對手棄牌，也還能選小一點的尺寸，幾乎用不到直接推。',
      'Q2s 平跟比棄牌多約 0.115 的獎金 EV，推到 14bb 也多約 0.113。這時候如果你只問全下能不能賺，會漏掉另一個幾乎一樣好的選擇。'
    ],chart:chart('大盲推到 14bb，跟其他打法比多多少獎金 EV？',()=>[
      ['補盲 · Q2o 對過牌',gap(limp,'Q2o','R14','X')],['補盲 · Q2s 對過牌',gap(limp,'Q2s','R14','X')],
      ['2.5bb · Q2o 對棄牌',gap(raised,'Q2o','R14','F')],['2.5bb · Q2s 對跟注',gap(raised,'Q2s','R14','C')]],
      '前兩列用過牌當基準。後兩列分別選 Q2o 常用的棄牌、Q2s 除了推以外會用的跟注。',null,ev)},
    {title:'再換一個踢腳，哪一手更值得推？',paragraphs:[
      '固定小盲開到 2.5bb。Q2s 推的頻率高，EV 卻略低於平跟，差約 0.002。這麼小的差距，很容易受到求解精度影響。把推的頻率記成七成，對複盤的幫助有限。',
      '換成 Q3s，約 93% 推，推比平跟多約 0.015。再換成 Q4s，一半推、一半平跟，反而是平跟多約 0.011。光從踢腳大小，推不出這三手各該用多少頻率。'
    ],chart:chart('大盲面對 2.5bb，直接推比平跟多多少獎金 EV？',()=>
      ['Q2s','Q3s','Q4s'].map(h=>[h,gap(raised,h,'R14','C')]),
      '三手都會混合跟注和全下。小差距用來比較兩個選項有多近，別解讀成一定要照著正負號選。',null,ev)},
  ],
};

export const bubbleBlindSwap=[swap,seven,kings,deuce,kingQueen];
