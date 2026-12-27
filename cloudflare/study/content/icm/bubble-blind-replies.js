import nodes from '../../data.js';
import study from './blind-reraise-folds.json' with {type:'json'};
import {callFigure} from '../../fold-model.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {opposition} from '../../opposition.js';
import {combos,ev,points,versus} from '../final/seat-evidence.js';

const open='t11618-SB',limp='bub-11618-SB-BB-C',iso='br-t11618-SB-C-R3';
const tags=['ICM','千人賽','15.2%','泡沫前','盲戰','SB','BB','14bb','16bb'];
const pressurePreset={id:'t11618',hero:6,villain:7,pressureMetric:'rp'};
const each=(hands,read)=>hands.map(h=>[h,read(h)]);
const connects=['87o','87s','T5s','54s','43s'];
function againstHand(id,hero,code,hand,key='eq'){
  const group=opposition(nodes[id],hero).find(a=>a.code===code);
  const row=group.kept.find(r=>r.name===hand);
  return +(key==='eq'?100*row.eq:row.w).toFixed(2);
}

const eightSeven={
  id:'bubble-blind-eight-seven',title:'明知道大盲會拿 72o 加到 3bb，小盲為什麼還要棄掉 87o？',
  tags:[...tags,'補盲','隔離加注','87o','87s','72o','54s'],pressurePreset,
  focus:'87o',holding:'8h7c',nodeIds:[iso,limp,open],focusByNode:{[limp]:'72o',[open]:'87s'},
  intro:'千人賽剩 152 人，前面六家棄牌。你在小盲有 14bb，拿 8❤️7☘️ 補盲。16bb 的大盲加到 3bb。前面坐在大盲時，你已經看過他會拿 7♠️2🔷 加注。現在被加注的人換成你。',
  question:'你對 72o 有七成多勝率。再跟 2bb 就能打 7bb 的底池，為什麼原解拿 87o 每次都棄牌？',
  feedback:'如果他只拿 72o 加注，你當然很想跟。先算這些 72o 在他的加注裡占多少，再換個角度想。拿 87o 就算有將近一半的攤牌勝率，跟了以後能保證看到河牌嗎？',
  transfer:'小盲換成 6❤️5❤️ 或 7❤️6❤️。大盲一樣加到 3bb，還能繼續嗎？',
  resolution:'這兩手走到這裡都幾乎每次跟注。要留意的是它們在前一步就已經分開。65s 補盲約 75%，76s 只補約 63%。想估計自己會多常用它們跟注，還得先看哪一手有補盲。',
  rule:'看到對手會拿一手很弱的牌加注，先看這手在他的加注裡占多少。回到自己的底牌，再比較跟注後哪些翻牌能繼續，哪些會讓你很難打到攤牌。',
  sections:[
    {title:'先數補到 1bb 的 87 還有幾組',paragraphs:[
      '87o 有十二組，約 84% 補盲，合計約 10.12 組。換成 87s，原本只有四組，其中約 83% 直接推到 14bb，只剩約 0.70 組補盲。',
      '所以如果你坐在大盲，看到小盲補盲，後來才知道他的點數是 8 和 7，先猜不同花就很有道理。等到你加到 3bb，他又跟注，猜法就得完全反過來。'
    ],chart:chart('面對大盲加注以前，小盲拿這四手牌各有幾組補盲？',()=>
      each(connects.slice(0,4),h=>handCombos(open,h,'C')),
      '只算小盲自己的選擇，還沒扣掉大盲的牌。四組 87s 加起來，補盲的分量不到一組。','call',combos)},
    {title:'拿著 87o，對手的 72o 還有多少？',paragraphs:[
      '你手上有 7☘️，大盲的 72o 從十二組減到九組。每一組約 75% 加到 3bb，合起來約 6.72 組。大盲拿 AKo 或 AA 卻每次都加到 3bb，分別有十二組和六組。',
      '把其他手牌也算進來，大盲加到 3bb 約有 386 組。72o 只占約 1.74%。就算他拿 72o 很常加注，你看到他加注，也不常撞到這手牌。',
      '這裡依原解的加注頻率加權，只扣掉小盲手上的兩張牌，沒有推算前六家棄掉的牌。'
    ],chart:chart('假設知道大盲的底牌，小盲拿 87o 有多少攤牌勝率？',()=>
      each(['72o','J6o','AKo','AA'],h=>againstHand(limp,'87o','R3',h)),
      '每列固定大盲一手牌，抽樣不同的合法花色與公共牌，平手算一半。即使大盲拿的是 J6o，87o 也已經不到五成。')},
    {title:'就算對整段加注還有 46%，也不一定能跟',paragraphs:[
      '先忽略前六家棄掉哪些牌，87o 對大盲整段加到 3bb 的範圍，估計有 46.24% 的攤牌勝率。底池現在有 5bb，你再跟 2bb。假如跟完就能直接攤牌，只算籌碼需要約 28.57%。',
      '假設你拿 87o 也跟到 3bb。你還有 11bb，大盲還有 13bb，翻牌是你先行動。假設翻牌來 K❤️5❤️2🔷。手裡的 8❤️7☘️ 沒中對，要連來兩張紅心才有同花。換成 8❤️7❤️，就多了一手同花聽牌，面對下注更有機會繼續。',
      '這個例子只能指出兩手牌打到河牌的難度不同。前六家棄牌會改變剩下的牌，原解還把泡沫前的獎金壓力算進去了。光靠 46.24% 和 28.57% 這兩個數字，沒辦法知道每個因素各影響多少。'
    ],chart:chart('先假設兩家都不再下注，小盲對大盲加到 3bb 的牌有多少勝率？',()=>
      each(connects,h=>versus(limp,h,'R3','eq')),
      '87s 只比 87o 高約 2.9 個百分點。再看 T5s 和 54s，單靠這個排序也猜不出哪手會跟。')},
    {title:'54s 估計只有約 42%，反而會跟',paragraphs:[
      'T5s 的估計勝率接近 48%，面對 3bb 卻每次都棄牌。54s 約 99.99% 跟注。兩手都能用兩張底牌成花，T 和 5 卻沒辦法同時放進同一條順子。',
      '假設拿 5❤️4❤️，翻牌來 8🔷6♠️3☘️。來 2 或 7 都成順。換成 T❤️5❤️，只來 2 或 7 還成不了順子。這類差別會影響你拿什麼聽牌繼續。',
      '但 4❤️3❤️ 也是同花連張，這手又每次都棄牌。要找這桌的跟注界線，還得回來看同一個決定的 EV。'
    ],chart:chart('小盲補盲後面對 3bb，跟注比棄牌多多少獎金 EV？',()=>
      each(connects,h=>gap(iso,h,'C','F')),
      '87o 和 T5s 都是棄牌略好。87s 跟注多約 0.130，54s 則多約 0.028。',null,ev)},
    {title:'再坐回大盲，這次確實打掉了 87o',paragraphs:[
      '你拿 7♠️2🔷 加到 3bb，現在知道小盲真的會棄掉 87o。把所有會棄牌的組合放在一起，對上這一批牌，你的 72o 估計只有約 34% 的攤牌勝率。',
      '如果你改拿 99，假設也加到 3bb，照小盲原本的回應來看，被你打走的牌原本只分得到約四分之一的底池。這就是兩手牌讓對手棄牌的差別。',
      '99 在大盲遇到補盲時每次都過牌。這裡只試算如果改成加注，原本會讓小盲棄掉什麼，沒有假定你改了打法以後，對方永遠不會調整。'
    ],chart:chart('只留下小盲遇到 3bb 會棄的牌，大盲對它們有多少攤牌勝率？',()=>
      each(['72o','99'],h=>versus(iso,h,'F','eq')),
      '各自扣掉大盲的兩張牌後，再用小盲先補盲、遇到 3bb 又棄牌的組合數加權。')},
  ],
};

const afterLimp='br-t11618-SB-C-R14',facingJam='bub-11618-SB-BB-R14';
const seats=[['小盲',afterLimp,limp],['大盲',facingJam,open]];
const bySeat=read=>()=>['55','66'].flatMap(h=>seats.map(([name,id,other])=>[name+' '+h,read(id,h,other)]));

// Each shove range is conditioned on the caller holding 55. Treat every
// pocket pair separately from two high cards with different ranks.
function rankMix(){
  const turns=seats.map(([name,,other])=>{
    const {kept,weight}=opposition(nodes[other],'55').find(a=>a.code==='R14');
    const mass=[0,0,0,0];
    for(const {name:h,w} of kept){
      const high=rank=>Number('6789TJQKA'.includes(rank));
      mass[h.length===2?3:high(h[0])+high(h[1])]+=w;
    }
    return (label,i)=>[name+' 遇 '+label,+(100*mass[i]/weight).toFixed(2)];
  });
  return [['兩張高牌',2],['一張高牌',1],['口袋對',3]].flatMap(([label,i])=>turns.map(read=>read(label,i)));
}

const fives={
  id:'bubble-blind-fives',title:'同樣拿 55 跟 13bb，小盲會跟，大盲卻每次都棄牌？',
  tags:[...tags,'補盲','全下','跟注全下','55','66','Q2o','高牌'],pressurePreset,
  focus:'55',holding:'5s5d',nodeIds:[afterLimp,limp,open,facingJam],
  focusByNode:{[limp]:'Q2o'},
  intro:'千人賽剩 152 人，前面六家棄牌。你在小盲有 14bb，拿 5♠️5🔷 補到 1bb。16bb 的大盲推到 14bb。你若跟注輸了就出局，那位在 CO 棄牌的 4bb 還好好坐著。',
  question:'前一篇在大盲拿 55，輸了還能剩 2bb 都不跟。換到小盲有出局風險，這次反而能跟嗎？',
  feedback:'小盲約 77% 跟注。兩次輪到你，底池都是 16bb，你都得再跟 13bb。找出誰推得比較多，還要看看那一批牌有幾張能超過你的 5。',
  transfer:'如果大盲拿的是 A2o，補盲的 55 和 66 哪一手需要怕兩張高牌？',
  resolution:'兩手都只怕他的一張 A 能直接中更大的對子。把他的牌換成 A6o，才是 55 對兩張高牌，66 只對一張。不過這桌大盲拿 A6o 面對補盲只會過牌或加到 3bb。你得等換到大盲面對小盲直接推，才會遇到 A6o。',
  rule:'拿口袋對面對全下，先分開數更大的對子、兩張高牌和只有一張高牌的組合。將兩次跟注的價格對齊以後，再看輸掉還能不能繼續比賽。',
  sections:[
    {title:'兩次都是 13bb，棄牌卻留下不同的籌碼',paragraphs:[
      '先坐在小盲。你補過盲，手上還有 13bb。大盲推到 14bb，連同你前面的 1bb 和全桌的 ante，底池有 16bb。跟完兩家打 29bb。',
      '換到大盲。這次是小盲一開始就推到 14bb。你已經放了 1bb，所以底池和跟注金額完全相同。兩次棄牌，小盲會留下 13bb，大盲卻有 15bb。兩次跟注輸了，小盲出局，大盲還有 2bb。',
      '如果只算籌碼，兩次都要分到約 44.83% 的底池。可是回到這桌的原解，55 在兩邊的跟注頻率差了七十多個百分點。'
    ],chart:chart('同樣拿口袋對面對全下，兩個位置各有多常跟？',bySeat((id,h)=>rate(id,'C',h)),
      '小盲已經補到 1bb 再面對大盲全下。大盲則是面對小盲直接推。兩次都跟到 14bb。','call')},
    {title:'你有多常在小盲碰到這個決定？',paragraphs:[
      '小盲一開始拿 55，六組裡約 61% 已經直接推。剩下約 2.34 組才補盲，所以碰到大盲全下能跟的 55 約有 1.81 組。不能把原本六組全拿來乘 77%。',
      '換成 66，面對全下約 99% 跟。可是第一步就推了約 82%，只剩約 1.09 組補盲。即使後面幾乎都跟，你在這條路上還是會找到更多 55。'
    ],chart:chart('只看小盲自己，有幾組先補盲？其中幾組會再跟注全下？',()=>
      ['55','66'].flatMap(h=>[[h+' · 補盲',handCombos(open,h,'C')],[h+' · 補盲後跟',handCombos(afterLimp,h,'C')]]),
      '第二步已經假設大盲推了。要估算從開局到兩家打光的機會，還要計入大盲這次推的頻率。','call',combos)},
    {title:'大盲會用什麼牌推你？',paragraphs:[
      '大盲看到補盲，整體只有約 6% 會推。可是 TT、JJ、QQ、KK、AA 一組都沒放進來。大盲用來直接推的，反而有 A9o、A2o 和 Q2o。',
      '你拿 55，對 A9o 只有約 55% 的攤牌勝率。翻牌只要出現一張 A 或 9，對方就有機會用更大的對子超前。對 A2o，來一張 2 他還是落後。換成 Q2o 也是一樣，只有一張比 5 大。',
      '這也是為什麼只知道大盲很少推，還不能直接說他推的牌都很強。'
    ],chart:chart('小盲拿 55，對上大盲三手全下各有多少攤牌勝率？',()=>
      each(['A9o','A2o','Q2o'],h=>againstHand(limp,'55','R14',h)),
      '這三手都真的會在大盲推到 14bb。大盲拿 A9o 幾乎都推，A2o 約 88%，Q2o 約 74%。')},
    {title:'同一副 55，換邊後會遇到多少兩張高牌？',paragraphs:[
      '你在小盲時，先扣掉兩張 5，把大盲拿來推的牌依頻率加權，約剩 79.42 組。其中約 29.01 組有兩張不同點數而且都比 5 大，約占 37%。',
      '換你拿 55 坐大盲，小盲直接推約 31%。這次扣完兩張 5，他的全下範圍約有 398 組，光兩張高牌就有約 284 組。你會碰到 KQo、AJo、ATo 這些每次都推的牌。',
      '小盲也會推你很想碰到的 22、33、44。三手合計十八組，卻只占他全下範圍的約 4.5%。這裡和下面的估計都沒有推算前六家棄了哪些牌。'
    ],chart:chart('固定跟注的人拿 55，對手全下的牌各占多少？',rankMix,
      '所有口袋對單獨算。另有極少數 54s 沒有高過 5 的牌，兩邊都不到 0.001%，保留在分母裡。')},
    {title:'兩張高牌少了，55 多了多少勝率？',paragraphs:[
      '只看兩家，坐小盲拿 55，對大盲全下估計有 64.19% 的攤牌勝率。坐大盲拿 55，面對小盲全下只剩 56.66%。雖然小盲輸了會出局，他這次面對的牌也比較好打。',
      '再換成 66。你在小盲時，估計勝率只比拿 55 高約 0.7 個百分點。坐到大盲，差距卻有約 2.3 個百分點。對手直接推的範圍裡，有多少張 6、多少更小的對子，都會改變這個差距。'
    ],chart:chart('拿同一手牌，在兩個位置面對全下的估計攤牌勝率',bySeat((id,h,other)=>versus(other,h,'R14','eq')),
      '各自對上另一家推到 14bb 的範圍，沒推算前六家棄掉的牌，也還沒把出局或只剩 2bb 換成獎金。')},
    {title:'跟了七成多，代表棄牌很虧嗎？',paragraphs:[
      '沒有。小盲拿 55，原解雖然約 77% 跟注，跟注的獎金 EV 還比棄牌低了 0.00255。兩個選擇非常接近，頻率容易受求解精度影響。',
      '換到大盲拿 55，這次是每次棄牌，跟注少約 0.218。再換成 66，兩邊跟注都更好。所以複盤時看到自己用 55 跟了 13bb，先把前面的動作補齊，確認究竟是哪一家先推。'
    ],chart:chart('用各自的棄牌當基準，跟注多多少獎金 EV？',bySeat((id,h)=>gap(id,h,'C','F')),
      '小盲的 55 最接近打平。比較時先看各列正負，再留意小差距的精度。',null,ev)},
  ],
};

const raised='bub-11618-SB-BB-R2p5',min='br-t11618-SB-R2p5-R5';
const overFive='br-t11618-SB-R2p5-R5-R14';
const candidates=['T4s','87o','54s'];
const alternate=['call','jam','call','jam','call','jam'];

function partial(h,code,hands){
  const group=opposition(nodes[raised],h).find(a=>a.code===code);
  const selected=group.kept.filter(r=>hands.includes(r.name));
  const mass=selected.reduce((sum,r)=>sum+r.w,0);
  const won=selected.reduce((sum,r)=>sum+r.w*r.eq,0);
  return +(100*won/mass).toFixed(2);
}

function fiveEquities(){
  return candidates.flatMap(h=>[
    [h+' · 全部',versus(raised,h,'R5','eq')],
    [h+' · AA、QQ、AK',partial(h,'R5',['AA','QQ','AKs','AKo'])],
    [h+' · 被跟注',versus(overFive,h,'C','eq')],
  ]);
}

const five={
  id:'bubble-blind-five',title:'小盲加到 2.5bb，遇到 5bb，為什麼 T4s 棄牌，54s 卻推了？',
  tags:[...tags,'3bet','4bet jam','54s','87o','T4s','Q5o'],pressurePreset,
  focus:'54s',holding:'5h4h',nodeIds:[min,raised,open,iso,overFive],
  focusByNode:{[raised]:'Q5o',[open]:'T4s',[iso]:'87o',[overFive]:'Q5o'},
  intro:'千人賽剩 152 人，前面都棄牌。你在小盲有 14bb，拿 5❤️4❤️ 加到 2.5bb。16bb 的大盲再加到 5bb。你記得這手牌本來常補盲，但這次已經加注了，還能跟 2.5bb 看翻牌嗎？',
  question:'換成 T❤️4❤️，多一張高牌，對上大盲整段再加注範圍的勝率也差不多。兩手都能跟嗎？',
  feedback:'54s 大多直接推到 14bb，T4s 每次棄牌。其實你拿 54s 只跟也比棄牌好。要看懂這個決定，先把大盲的 5bb 拆開，比較哪幾手牌最有可能讓你在全下後吃虧。',
  transfer:'回到補盲那條路。大盲加到 3bb，54s 還會直接推嗎？',
  resolution:'幾乎每次只跟。這次跟完底池有 7bb，你還有 11bb。先加到 2.5bb 再跟到 5bb，底池卻有 11bb，你只剩 9bb。兩次大盲加注的牌也不一樣，不能只記得 54s 遇到加注就推。',
  rule:'想把一手弱牌再推回去，先分開看對方加注的牌和可能跟到底的牌。最後確認，如果對方不肯棄牌，你靠什麼牌面還能贏。',
  sections:[
    {title:'有多少 54s 真的開到 2.5bb？',paragraphs:[
      '54s 一開始約 79% 補盲，只用約 21% 加到 2.5bb。四組乘起來，剩 0.82 組走到這個尺寸。假如你平常拿這手牌補盲，漏掉的只是其中一條路。',
      'T4s 卻有約 71% 會加到 2.5bb。就算這次碰上再加注，決定棄牌，也不能倒推前面加錯了。你拿 T4s 加到 2.5bb，先扣掉手上的兩張牌，大盲加到 5bb 的機會估計只有約 7%。'
    ],chart:chart('還沒指定大盲的牌，小盲拿這三手牌各有幾組開到 2.5bb？',()=>
      each(candidates,h=>handCombos(open,h,'R2.5')),
      '87o 的加注率只有約 15%，卻有十二種花色搭配。剩下約 1.81 組，比 54s 多。','raise',combos)},
    {title:'大盲拿 Q5o 加到 5bb 的組合比 AA 還多',paragraphs:[
      '先把兩張底牌都蓋起來。大盲拿 AA 每次加到 5bb，六組全在。Q5o 只用約 65% 再加到 5bb，十二組乘起來卻有 7.76 組。連 J6o、K2o 也各有六組多。',
      '現在看回你的 5❤️4❤️。這張 5 擋掉三組不同花的 Q5，原本的 7.76 組變成約 5.82 組。換成 T❤️4❤️，這一批 Q5o 都還在。兩手卻都沒擋到 AA、QQ 和 AK。'
    ],chart:chart('大盲面對 2.5bb，這六手牌各有幾組加到 5bb？',()=>
      each(['AKo','Q5o','J6o','K2o','AA','QQ'],h=>handCombos(raised,h,'R5')),
      '先只計大盲自己的選擇。QQ 約 99.92% 加到 5bb，加權後約 5.995 組，圖上四捨五入成六組。','raise',combos)},
    {title:'如果把最強的幾手單獨拿出來',paragraphs:[
      '小盲這三手對大盲所有加到 5bb 的牌，估計都有約 38% 的攤牌勝率。現在只留下 AA、QQ、AKs 和 AKo。大盲拿這些牌加到 5bb 的分量合起來約 28 組。他拿 KK 只有約 3% 加到 5bb，先不放進來。',
      '這時候 54s 比 T4s 多了接近五個百分點。假設對方拿 A♠️K☘️，公共牌是 8☘️7🔷6♠️Q♠️2❤️。5❤️4❤️ 用兩張底牌做成順子。T❤️4❤️ 沒有 9 或 5 幫忙，連一對也沒有。',
      '再翻到大盲面對全下的跟注表。除了這四手，還有少量 JJ、AJs 和 KK，合計約 30.37 組。只看兩家的牌，54s 被跟時約有 32% 的勝率。假如 T4s 也推，被跟就只剩約 27%。'
    ],chart:chart('從大盲加到 5bb 的全部手牌，縮到四手強牌，再對照實際跟注範圍',fiveEquities,
      '各列都是小盲的估計攤牌勝率，已扣掉手上的牌，沒推算前六家棄掉的牌。T4s 原解每次都棄，被跟注的數字只試算改推的結果。')},
    {title:'直接推，能不能讓壓著你的一手牌棄掉？',paragraphs:[
      '現在底池有 8.5bb。你再放 11.5bb 推到 14bb，對手還要跟 9bb。大盲原解拿 Q5o 每次都棄。你打走了一手原本壓著你的牌，因為只來一張 5，兩家都中一對，對手還有一張 Q。',
      '看原解，54s 約 98% 推。再換成 87o，對手加到 3bb 那篇是你先補盲，當時 87o 每次棄牌。這次你先開到 2.5bb，87o 卻有約 68% 再推到 14bb。',
      '兩條路的差異很大。不過要不要真的常拿 87o 推，還得再看一次 EV。'
    ],chart:chart('小盲已經開到 2.5bb，面對 5bb 有多常全下？',()=>
      each(candidates,h=>rate(min,'R14',h)),
      '把第一張圖的分量乘回去，這裡 87o 推的約有 1.24 組，54s 約 0.80 組。已經假設大盲會加到 5bb。','jam')},
    {title:'看起來很常推的 87o，跟注或全下都比棄牌少',paragraphs:[
      '87o 若平跟，獎金 EV 比棄牌少約 0.024。全下也少約 0.020。這手有約 31% 棄牌、不到 1% 跟注，剩下的都推。最常走的選項，得出的 EV 反而比棄牌低。',
      '這種混合結果可能受求解精度影響。碰到同樣的 87o，別急著照抄七成全下。比較清楚的是 T4s，直接推比棄牌少約 0.131。換成 54s，跟注和全下卻都比棄牌好，兩者只差約 0.009。'
    ],chart:chart('面對 5bb，用棄牌為基準，小盲跟注或全下多多少獎金 EV？',()=>
      candidates.flatMap(h=>[[h+' · 跟注',gap(min,h,'C','F')],[h+' · 全下',gap(min,h,'R14','F')]]),
      '每手各比兩次。先看兩個選項有沒有高過棄牌，再比它們彼此有多接近。',alternate,ev)},
  ],
};

const pushed='br-t11618-SB-R2p5-R14';
const aces=['A6o','A8s','ATs'];

const aceEight={
  id:'bubble-blind-ace-eight',title:'小盲拿 A8s 能跟 14bb 的全下，為什麼跟注表裡找不到 A9s？',
  tags:[...tags,'A8s','A9s','A6o','ATs','AKo','跟注全下'],pressurePreset,
  focus:'A8s',holding:'Ah8h',nodeIds:[pushed,raised,open,min],
  focusByNode:{[raised]:'A7o',[open]:'A9s',[min]:'A6o'},
  intro:'千人賽剩 152 人，前面六家棄牌。你在小盲有 14bb，拿 A❤️8❤️ 開到 2.5bb。16bb 的大盲推到 14bb，原解建議跟注。你往上一格找 A9s，這手牌去哪了？',
  question:'如果連 AKo 也查不到這一步的跟注頻率，兩手牌的原因都一樣嗎？',
  feedback:'小盲拿 A9s 一開始只補盲或直接推。AKo 卻有極少數會先加到 2.5bb。要知道兩手牌能不能走到這裡，得回到小盲還沒加注的時候查。',
  transfer:'你上一手看到小盲拿 A6o 遇到大盲加到 5bb 會推回去。這次大盲直接推，拿 A6o 能跟嗎？',
  resolution:'不能。A6o 面對 5bb 時約 85% 直接推，還能讓大盲棄牌。大盲先推到 14bb，這次再跟 11.5bb 只能等攤牌。對手用來推的牌也跟加到 5bb 的牌不一樣，原解每次都棄掉 A6o。',
  rule:'想找最弱的一手跟注，先查這個尺寸實際會拿到哪些牌。沒有選過這個尺寸、選過但沒列出後續、明確建議棄牌，三種結果得分開看。',
  sections:[
    {title:'把還沒開池的四組 A9s 找回來',paragraphs:[
      '先暫時忘記大盲推了。小盲拿 A9s，約 96% 直接推，另外約 4% 補盲。四組牌已經分完了，沒有一組會先開到 2.5bb。',
      'A8s 卻有約 9% 走這條路，四組乘起來約 0.37 組。再往上找 ATs，約 86% 開到 2.5bb，這次有約 3.44 組。更強的 AJs 又只剩約 0.23 組，因為它大多補盲。',
      '再看 AKo。十二組乘上 0.09%，只有 0.0108 組走到 2.5bb。這一步看得到極低的頻率，下一步面對全下卻沒有這手的跟注資料。光靠這張表，不能斷言大盲推了以後 AKo 會怎麼打。'
    ],chart:chart('小盲拿到不同的 A，有多常先加到 2.5bb？',()=>
      each(['A8s','A9s','ATs','AJs','AKo'],h=>rate(open,'R2.5',h)),
      'A9s 是零。AKo 雖然不到千分之一，仍有選擇這個尺寸。','raise')},
    {title:'已經加到 2.5bb，現在跟注要多少？',paragraphs:[
      '大盲推到 14bb，跟小盲的 2.5bb 及 1bb 的 ante 合起來，底池有 17.5bb。你棄牌能留 11.5bb。跟完要打 29bb，假如只算籌碼，需要約 39.66% 的底池份額。',
      'A8s 一旦開到這個尺寸，面對全下幾乎每次都跟。A6o 也有約 0.21 組會走到這裡，這次卻真的每次都棄牌。跟剛才的 A9s 不同，這裡有一個可以比較的決定。'
    ],chart:chart('面對大盲推到 14bb，已經開到 2.5bb 的小盲有多常跟注？',()=>
      each([...aces,'AJs'],h=>rate(pushed,'C',h)),
      'A8s 跟 99.99%，ATs、AJs 每次都跟。只看跟注頻率，看不出 ATs 比 AJs 多來了三組以上。','call')},
    {title:'大盲的 A7o，對哪一手最麻煩？',paragraphs:[
      '大盲看到你開到 2.5bb，拿 A7o 約八成推。假設他手上是 A♠️7🔷，公共牌是 A☘️K🔷9♠️4☘️2❤️。你拿 A❤️8❤️，兩家都用一對 A 和 K、9，最後一張踢腳是你的 8 贏他的 7。',
      '把你的牌換成 A❤️6♠️。這次翻牌也中 A，到了河牌就換成對手用 7 贏你。再把大盲的 A6o、A5o 一起放進來看。A8s 三手都能靠踢腳領先，A6o 只領先其中一手。'
    ],chart:chart('只看大盲拿 A5o、A6o、A7o 推，小盲估計有多少攤牌勝率？',()=>
      each(aces,h=>partial(h,'R14',['A5o','A6o','A7o'])),
      '各手先扣掉小盲的底牌，再照大盲的全下頻率加權。這一小段只用來找踢腳的差別。')},
    {title:'遇到大盲拿 AQ，A8s 也會被壓制',paragraphs:[
      '大盲的 AJo、AQo 每次都推。你拿 A❤️8❤️，這兩手各有九組。再加上幾乎都推的 ATo，光這三手就有約 27 組，超過上一張圖裡 A5o 到 A7o 合計的約 22 組。',
      '但是大盲也會拿 A2o、A3o、A4o 推，這三手合起來又有約 26 組。把口袋對和其他沒拿 A 的牌也算進去，大盲約有 163 組牌會全下。A8s 對這批牌的估計勝率約 57%。'
    ],chart:chart('小盲的三手牌對上大盲全部推到 14bb 的牌',()=>
      each(aces,h=>versus(raised,h,'R14','eq')),
      '這裡算攤牌勝率，平分只計一半，沒有推算前六家棄了哪些牌。小盲已經開到 2.5bb，大盲是對這個尺寸推。')},
    {title:'ATs 和 A8s 都跟，棄掉的代價一樣嗎？',paragraphs:[
      '這桌跟注一輸就出局，不能直接拿 39.66% 當成獎金 EV 的分界。只看兩家時 A6o 估計有約 49% 的勝率，原解跟注卻比棄牌少約 0.907。單憑這個估計，看不出前六家棄牌和獎金壓力各影響多少。',
      'A8s 跟注多約 0.280，ATs 多約 1.270。兩手都幾乎每次跟，但 ATs 更常走到這裡，棄錯一次的損失也大得多。複盤時間有限，可以先查那些把 ATs 當成偷盲失敗就棄掉的牌局。'
    ],chart:chart('小盲已經開到 2.5bb，跟注全下比棄牌多多少獎金 EV？',()=>
      each(aces,h=>gap(pushed,h,'C','F')),
      '每一列只比較大盲推回來以後的兩個選擇。不能從這張圖反推，一開始都應該開到 2.5bb。',null,ev)},
  ],
};

const six='br-t11618-SB-C-R3-R6',overSix='br-t11618-SB-C-R3-R6-R14';
const blindPressure={...pressurePreset,hero:7,villain:6};
const pairs=['TT','JJ','QQ','KK','AA'];
const percent=value=>+(100*value).toFixed(2);
const afterFolds=(line,h)=>line.hands[h].steps.at(-1);
const foldContrast=(h,lines)=>()=>lines.flatMap(([label,line])=>[
  [label+' · 只看兩家',percent(line.hands[h].base)],
  [label+' · 六家棄牌',percent(afterFolds(line,h).equity)],
]);

const queens={
  id:'bubble-blind-six',title:'小盲補盲後再加到 6bb，大盲拿 QQ 每次都推，為什麼 KK 只跟？',
  tags:[...tags,'補盲','隔離加注','QQ','KK','K8o','4bet jam'],pressurePreset:blindPressure,
  focus:'QQ',holding:'QsQh',nodeIds:[six,limp,iso,open,overSix,...study.folds],foldedCards:true,
  focusByNode:{[limp]:'72o',[iso]:'K8o',[open]:'KK',[overSix]:'K8o'},
  intro:'千人賽剩 152 人，前面六家棄牌。14bb 的小盲補盲，你在大盲有 16bb，拿 Q♠️Q❤️ 加到 3bb。小盲又加到 6bb。這次你每次都推到 14bb。換成 K♠️K❤️，原解卻有 99.99% 只跟。',
  question:'先只看兩家。你拿 QQ 推，被跟時估計只有約 31% 的攤牌勝率。換成 KK 推，被跟卻有約 67%。為什麼更想推的反而是前一手？',
  feedback:'小盲用來加到 6bb 的牌裡，光是 KK 就有五組多。你拿著兩張 K，會同時擋掉他的強牌和弱牌。那些被你打走的牌，原本有多少機會反超你？',
  transfer:'如果只看 QQ 被跟時的勝率，可能會低估全下。反過來，拿著 7♠️2🔷，只看對手加到 6bb 時的勝率，又會高估哪個選擇？',
  resolution:'容易高估跟注。把前六家棄牌算進去，就算後面都過牌，估計也分不回要跟的 3bb。實際打到翻牌，小盲還能下注，讓你放棄一些原本能靠轉牌或河牌反超的牌。原解拿 72o 每次都棄。',
  rule:'拿強牌考慮要不要推，挑一手可能被打走的牌。假如你只跟，對上這手最怕翻出哪一張？再扣掉自己的兩張牌，看看對手還能拿到幾組。',
  sections:[
    {title:'從 TT 一路排到 AA，先猜哪手推最多',paragraphs:[
      '你已經放了 3bb，小盲放了 6bb，加上 1bb 的 ante，底池有 10bb。再跟 3bb 就能看翻牌。你也可以再放 11bb 推到 14bb，讓小盲決定最後 8bb 要不要跟。',
      '從 TT、JJ 到 QQ，推的頻率一路往上。到了 KK，幾乎全部改成跟注，AA 也只推約一成。這五手裡，只有 TT 在上一步常常過牌。JJ 到 AA 面對補盲，每一組都會加到 3bb。'
    ],chart:chart('已經加到 3bb 的大盲，遇到 6bb 有多常推到 14bb？',()=>
      each(pairs,h=>rate(six,'R14',h)),
      '只看走到這一步的口袋對。TT 約有一半會先過牌，這裡只剩約 3.07 組。','jam')},
    {title:'小盲的 AA 怎麼不見了？',paragraphs:[
      '把你的手牌先蓋起來。小盲一開始拿到 AA，每次都開到 2.5bb，沒有一組補盲。KK 卻有約 85% 補盲。大盲加到 3bb 後，這些 KK 每次都再加到 6bb。',
      '小盲拿 K8o 也會走這條路。十二組先乘約 37% 補盲，再乘約 48% 加到 6bb，還有約 2.17 組，比 AKs 都多。小盲拿 QQ 補盲後遇到 3bb，約 72% 推回去，留在 6bb 的不到一組。'
    ],chart:chart('從小盲還沒補盲算起，各有幾組走到 6bb？',()=>
      each(['KK','K8o','AKs','K5o','QQ'],h=>handCombos(iso,h,'R6')),
      '每列都假設大盲會加到 3bb。五手以外還有其他牌，全部加起來約 17.92 組。','raise',combos)},
    {title:'你拿著兩張 K，對手還能拿到一對 K',paragraphs:[
      '你拿 Q♠️Q❤️，對手的六種 KK 都還在，加權後約 5.10 組。換成 K♠️K❤️，他只能拿 K🔷K☘️，原本的六種只剩一種，乘上補盲頻率只剩約 0.85 組。',
      'K8o 同時從十二種剩六種，加權後從 2.17 組減到約 1.08 組。K5o、K6o 也都少掉一半。把所有手牌都算進去，你拿 KK，小盲加到 6bb 的牌就少了一半以上。'
    ],chart:chart('已知大盲的口袋對，小盲加到 6bb 的牌還剩幾組？',()=>
      each(pairs.slice(2),h=>versus(iso,h,'R6','weight')),
      '依照小盲補盲後再加注的頻率加權，扣掉大盲手上的兩張牌，沒有推算前六家棄掉的底牌。',null,combos)},
    {title:'推到 14bb，哪一批牌被打走了？',paragraphs:[
      '你拿 QQ 推，扣掉兩張 Q，小盲約有 9.16 組會棄牌、7.79 組會跟。跟注的牌裡光是 KK 就有約 5.10 組。難怪真的被跟，你估計只分得到約 31% 的底池。',
      '再看那 9.16 組。除了少量 Q7o，其他都是 K3o 到 K9o。例如小盲拿 K☘️8❤️，翻牌來 K，就有機會超過你的 QQ。你推到 14bb，小盲拿這 9.16 組都會棄牌，放棄平均約 28% 的攤牌權益。',
      '拿 KK 推，對上會棄的牌你原本就有約 93% 的勝率。就算翻牌來 K，對方中頂對時你也中了三條。把這群牌留在底池裡，有機會再多贏他們一筆。'
    ],chart:chart('假設大盲推到 14bb，對小盲棄掉和跟注的牌各有多少攤牌勝率？',()=>
      pairs.slice(2).flatMap(h=>[[h+' 對棄牌',versus(overSix,h,'F','eq')],[h+' 被跟注',versus(overSix,h,'C','eq')]]),
      '只看兩家，假設把小盲棄掉的牌也發到河牌。小盲面對全下有十三種牌能查到明細，TT 和 K2o 約有 0.006 組沒列出，這裡都略過。')},
    {title:'同樣都很少推，AA 和 KK 哪手推錯比較虧？',paragraphs:[
      '拿 AA，全下比跟注少約 0.013 獎金 EV。拿 KK 則少約 0.175。兩手在圖上看來都很少推，你更值得花時間回頭查的是拿 KK 直接推掉的那幾局。',
      '再看 JJ。原解雖然推得比跟得多，兩者只差約 0.0035，這種小差距很容易受求解精度影響。前面用 K8o 找出一個可能讓你想跟注的理由，實際決定仍然要對照整個範圍。'
    ],chart:chart('同一手口袋對，推到 14bb 比只跟到 6bb 多多少獎金 EV？',()=>
      each(pairs,h=>gap(six,h,'R14','C')),
      '正數是全下較好，負數是跟注較好。這裡直接比較兩種繼續的方法。',null,ev)},
    {title:'換成 72o，只要再跟 3bb，能跟嗎？',paragraphs:[
      '假設你拿 7♠️2🔷 加到 3bb，小盲再加到 6bb，現在你要跟 3bb 去爭 13bb。假如後面都過牌，只算籌碼需要約 23.08% 的攤牌勝率。',
      '每次固定兩家底牌，逐一算完公共牌，再按小盲補盲後加到 6bb 的頻率加權。只看兩家，72o 有約 25.66% 的勝率。計入 UTG 到 HJ 的四家棄牌，降到約 23.45%。再算進 CO 和 BTN，剩約 22.67%，已經低於 23.08%。',
      '這三個數字都假設直接發到河牌。真跟完小盲還有 8bb 能下注，你還有 10bb。原解裡，72o 跟注比棄牌少約 0.214 獎金 EV。'
    ],chart:chart('大盲拿 72o 跟到 6bb，假設後面一路過牌，攤牌勝率有多少？',
      foldContrast('72o',[['72o',study.seven]]),
      '六家棄牌那一列按各家棄牌頻率抽樣加權，估計勝率的抽樣誤差約 ±0.007%。小盲補盲後，約有 0.044 組缺少對 3bb 的回應明細，未列入。')},
  ],
};

const overThree='br-t11618-SB-C-R3-R14';
const twoPrices=[['直接推',open,facingJam],['補盲再推',iso,overThree]];
const byPrice=(hands,read)=>()=>hands.flatMap(h=>twoPrices.map(([label,id,reply])=>[h+' · '+label,read(h,id,reply)]));

function mixAfterEight(classes){
  return ()=>classes.flatMap(([label,match])=>twoPrices.map(([line,id])=>{
    const {kept,weight}=opposition(nodes[id],'A8o').find(a=>a.code==='R14');
    const part=kept.filter(r=>match.test(r.name)).reduce((s,r)=>s+r.w,0);
    return [label+' · '+line,+(100*part/weight).toFixed(2)];
  }));
}

const acePrice={
  id:'bubble-blind-ace-price',title:'大盲拿 A8o，為什麼願意跟 13bb，換成只差 11bb 卻棄牌？',
  tags:[...tags,'補盲','3bet jam','A8o','A9s','ATo','跟注全下'],pressurePreset:blindPressure,
  focus:'A8o',holding:'As8d',nodeIds:[overThree,limp,iso,open,facingJam,...study.folds],foldedCards:true,
  focusByNode:{[limp]:'A8o',[iso]:'AJs',[open]:'K7o',[facingJam]:'A8o'},
  intro:'千人賽剩 152 人，前面六家棄牌。你在大盲有 16bb，拿 A♠️8🔷。14bb 的小盲先補盲，你加到 3bb，他推回來。這手你該棄牌。可你記得小盲直接推 14bb 的時候，這手牌明明就能跟。',
  question:'兩次跟完都爭 29bb。明明已經多放了 2bb，怎麼反而跟不了？',
  feedback:'小盲直接拿 A7o 推，你的 8 贏他的 7。這次小盲補過盲，還會有多少 A7o？要是他有 AJs，哪次比較可能遇到？',
  transfer:'你想找到 A8o 和 ATo 中間的那一手。大盲拿 A9o，加到 3bb 後能跟嗎？',
  resolution:'這裡查不到 A9o 的跟注答案。它在大盲遇到補盲時有 99.86% 直接推，只有約 0.13% 加到 3bb，十二組乘完只剩約 0.016 組。A9s 約有 2.92 組走到 3bb，遇到全下每次都跟。別把同花的答案填到不同花那一格。',
  rule:'兩次跟完爭一樣大的底池，先算這次少花多少，再找對手全下的牌裡少了哪些你本來打得贏的牌。',
  sections:[
    {title:'先把已經放進去的 3bb 扣掉',paragraphs:[
      '如果小盲直接推 14bb，加上你的大盲和 1bb 的 ante，底池有 16bb。你還要跟 13bb。只算籌碼，跟完要分到 29bb 的 44.83% 才打平。',
      '這次小盲先補盲，你加到 3bb 才遇到全下。底池已經有 18bb，再跟 11bb 只需要約 37.93%。單看價格，第二次確實便宜得多。'
    ],chart:chart('大盲面對小盲兩種推法，A8o 和 ATo 各有多常跟注？',
      byPrice(['A8o','ATo'],(h,id,reply)=>rate(reply,'C',h)),
      '每列都假設小盲已經推到 14bb。小盲先補盲那兩列，還限定大盲有加到 3bb。','call')},
    {title:'你拿 A8o，大多時候根本不會碰到第二題',paragraphs:[
      '大盲看到補盲，拿 A8o 有約 53% 自己先推，另外約 27% 過牌。原本十二組 A8o，只有約 2.44 組會加到 3bb，給小盲再推回來的機會。',
      '你加到 3bb 之後，小盲還能棄牌、跟注或加到 6bb。扣掉你的兩張牌，光看他先補盲的那些牌，估計只有約 8.63% 會推。接下來只看這一小部分。'
    ],chart:chart('小盲補到 1bb，大盲的 A8o 原本怎麼選？',()=>
      [['過牌','X'],['加到 3bb','R3'],['推到 14bb','R14']].map(([label,code])=>[label,rate(limp,code,'A8o')]),
      '這是還沒加到 3bb 的決定。三個選擇的獎金 EV 相差不到 0.006，比例只適合當參考。',['call','raise','jam'])},
    {title:'小盲的 A7o 消失了，換成 AJs',paragraphs:[
      '小盲一開始拿 A7o，每次都推。扣掉你的 A♠️，直接推的牌裡還有九組 A7o。只要他先補盲，你就一組也遇不到了。',
      '換成 AJs 剛好相反。小盲不會直接推，卻有約 94% 補盲。你加到 3bb，這批 AJs 每次都推回來，三組合法的 AJs 乘完還有約 2.83 組。',
      '把其他帶 A 的牌放回來。直接推時，踢腳比 8 小的比大的多。先補盲再推，這個順序倒過來了。'
    ],chart:chart('大盲拿著 A8o，小盲全下的牌裡有多少 A 比你小、多少比你大？',
      mixAfterEight([['A2 到 A7',/^A[234567]/],['A9 到 AK',/^A[9TJQK]/]]),
      '分母分別是小盲直接推的約 356 組、補盲再推的約 30 組。包含同花和不同花，沒有推算前六家棄掉的牌。')},
    {title:'還少了一大批 K7o 這樣的牌',paragraphs:[
      '小盲拿 K7o 約 94% 直接推。你拿 A♠️8🔷，即使對手中了一對 7，你還能靠 A 或 8 反超。換成他拿 KQs，假如他中了 Q，你只中一對 8 就不夠了。',
      '把 9 到 K 配一張 2 到 7 的牌放在一起。這類牌本來占了將近 27%，補盲再推只剩不到 6%。口袋對卻從不到一成增到將近三成，其中光是 QQ 就有約 2.50 組。'
    ],chart:chart('小盲全下的牌裡，一大一小的兩張牌和口袋對各占多少？',
      mixAfterEight([['9 到 K 配 2 到 7',/^[9TJQK][234567]/],['口袋對',/^(.)\1$/]]),
      '這兩類另外計算，分母仍然是各自全部的全下組合。大盲的底牌都固定為 A8o。')},
    {title:'跟注便宜了，勝率掉得更多',paragraphs:[
      '省下 2bb，打平籌碼需要的勝率從 44.83% 降到 37.93%，少了約 6.9 個百分點。只看兩家，A8o 的估計攤牌勝率卻從 56.06% 降到 45.68%，少了約 10.4 個百分點。價格變好，補不回勝率的落差。',
      '換成 A9s 和 ATo，面對小盲直接推，兩手都還有六成左右。小盲補盲再推，A9s 降到約 49%，ATo 降到約 48%。'
    ],chart:chart('大盲拿三種 A，對上小盲兩種全下各有多少攤牌勝率？',
      byPrice(['A8o','A9s','ATo'],(h,id)=>versus(id,h,'R14','eq')),
      '各列都扣掉大盲的兩張牌，按合法花色與公共牌抽樣。平分只算一半，還沒計入前六家棄牌。')},
    {title:'把前六家棄牌的資訊算進來，兩次還差這麼多嗎？',paragraphs:[
      '先只拿 A♠️8🔷 來算。這次逐一算完兩家底牌固定時的所有公共牌，當作比較起點。小盲直接推，你有約 56.08%。他先補盲再推，你有約 45.73%。和上一張圖抽樣的結果很接近。',
      '再按 UTG 到 BTN 的棄牌頻率，估計他們可能拿走哪些牌。這次兩個數字變成約 56.28% 和 46.27%。拿最後 29bb 乘上各自的勝率，再扣掉要跟的籌碼，第一次多約 3.32bb，第二次只多約 2.42bb。',
      '兩次都比各自只算籌碼的打平門檻高。那為什麼第二次原解仍讓你棄牌？還有一件事沒算進來。'
    ],chart:chart('大盲拿 A8o，兩次跟注各自受前六家棄牌影響多少？',
      foldContrast('A8o',[['直接推',study.a8vsOpen],['補盲再推',study.a8vsLimp]]),
      '保留這桌泡沫前的打法，沒有按 Chip EV 重新調整策略。小盲補盲後約有 0.044 組缺少對 3bb 的回應明細，未列入。')},
    {title:'這次棄牌還有 13bb，跟輸卻只剩 2bb',paragraphs:[
      '你比小盲多 2bb，輸掉這手也不會出局。但 CO 還有 4bb。原本你棄牌後有 13bb，跟輸就變成全桌最短。坐在泡沫前，這兩種結果的價值差很多。',
      '查原解，A8o 面對小盲直接推，跟注比棄牌多約 0.251 獎金 EV。這次改成先補盲再推，跟注少約 0.294。複盤時如果只記下兩家最後都放了 14bb，回去查錯一條路，整手就會判反。'
    ],chart:chart('分別跟 13bb 和 11bb，大盲跟注比當下棄牌多多少獎金 EV？',
      byPrice(['A8o','A9s','ATo'],(h,id,reply)=>gap(reply,h,'C','F')),
      'A9s 和 ATo 的優勢都縮小，仍然是正數。兩條路各自跟棄牌比，棄牌時能保留的籌碼也不同。',null,ev)},
  ],
};

const versusFive=['54s','87o','AA','QQ'];
const facingFourBet=['Q5o','J6o','K2o','AJs','JJ','QQ'];
const queenFive={
  id:'bubble-blind-queen-five',title:'大盲拿 Q5o 加到 5bb，小盲會拿 54s 推回來，能跟嗎？',
  tags:[...tags,'3bet','4bet jam','Q5o','54s','底池賠率','棄牌效應'],pressurePreset:blindPressure,
  focus:'Q5o',holding:'Qs5d',nodeIds:[overFive,raised,min,open,...study.folds],foldedCards:true,
  focusByNode:{[raised]:'Q5o',[min]:'54s',[open]:'54s'},
  intro:'千人賽剩 152 人，前面六家棄牌。你在大盲有 16bb，拿 Q♠️5🔷。14bb 的小盲開到 2.5bb，你再加到 5bb，他全下。你剛看過小盲拿 5❤️4❤️ 會怎麼打。這手你只要再跟 9bb，該跟嗎？',
  question:'小盲遇到 5bb，拿 54s 約有 98% 會推。反過來，你看到他推，有多常真的撞上 54s？',
  feedback:'假如你能看見他的底牌真是 54s，你有將近三分之二的攤牌勝率。但看到他推到 14bb，更有可能遇到的是 AA。先算兩者各有幾組。',
  transfer:'想跟的理由是「大盲既然能拿 Q5o 加到 5bb，總得有些牌跟得了全下」。換成 A❤️J❤️，答案會變嗎？',
  resolution:'會。AJs 面對 2.5bb 約兩成加到 5bb，走到這裡每次都跟。你拿著 A 讓小盲的 AA 少一半，對上他拿來推的 ATs 又能靠 J 贏踢腳。原解跟注比棄牌多約 1.47 獎金 EV。',
  rule:'知道對手會拿一手弱牌推，先算它在全部全下裡占多少。對整個範圍算完，若只比打平門檻高一點，還得檢查前面幾家棄牌會不會讓結果反過來。',
  sections:[
    {title:'大盲有 5，誰比較怕翻出一張 5？',paragraphs:[
      '假如對手拿 5❤️4❤️，公共牌是 5♠️K🔷8☘️3♠️2🔷，你們各有一對 5。你的踢腳是 K、Q、8，他的是 K、8、4，這一局你贏。',
      '現在小盲換成 Q❤️Q☘️，還是這副公共牌。你中了一對 5，卻輸給一對 Q。你手裡那張 Q 已經幫不上忙，就算河牌的 2 換成 Q🔷，你的兩對也會輸給三條 Q。'
    ],chart:chart('假設知道小盲是哪一手，大盲拿 Q5o 有多少攤牌勝率？',()=>
      each(versusFive,h=>againstHand(min,'Q5o','R14',h)),
      '回到翻前，每種對戰抽樣 25 萬次合法花色與公共牌，平手算一半。Q5o 對 QQ 的勝率甚至比對 AA 低。')},
    {title:'扣掉一張 5，還有多少 54s 可以推？',paragraphs:[
      '你拿走 5🔷，只剩三組 54s。小盲拿這手牌約 21% 開到 2.5bb，遇到 5bb 約 98% 推。兩步乘完，只剩約 0.60 組。',
      'AA 的六組全都能開到 2.5bb，遇到 5bb 約 98% 推，合起來有約 5.89 組。兩手在最後一步推得幾乎一樣多，實際遇到 AA 的機會卻接近 54s 的十倍。',
      '再加上其他會推的牌，扣掉你的 Q♠️5🔷，小盲全下約有 33.85 組。你最想遇到的 54s 只占約 1.78%。'
    ],chart:chart('已知大盲拿 Q5o，這四手各有幾組從 2.5bb 再推到 14bb？',()=>
      each(versusFive,h=>againstHand(min,'Q5o','R14',h,'w')),
      '小盲的 QQ 原本有六組，扣掉大盲的一張 Q 剩三組，再照開池和全下頻率加權。沒有推算前六家棄掉的牌。','jam',combos)},
    {title:'先忽略前面六家棄牌，跟 9bb 看起來有利',paragraphs:[
      '你已經放了 5bb，加上小盲的 14bb 和 1bb 的 ante，底池有 20bb。再跟 9bb，打平需要 9 除以 29，約 31.03%。',
      '先只看兩家。對上小盲推回來的牌，Q5o 估計有 32.68% 的攤牌勝率。把 29bb 乘上這個比例，平均能分回約 9.48bb，超過要跟的 9bb。連 J6o 和 K2o 也都略高於打平需要的勝率。'
    ],chart:chart('換成大盲加到 5bb 的其他牌，對上小盲全下估計能分多少底池？',()=>
      each(facingFourBet,h=>versus(min,h,'R14','eq')),
      '每列都重新扣掉大盲手裡的兩張牌，照小盲全下的頻率加權。這裡還沒考慮前面六家棄了什麼牌，暫時別急著跟。')},
    {title:'同一手 Q5o，怎麼從多約半個大盲變成虧損？',paragraphs:[
      '先把剛才的抽樣換成逐一計算。每次固定你和小盲各自的兩張底牌，從剩下的四十八張牌發完所有可能的五張公共牌。再按小盲加到 2.5bb、遇到 5bb 又推的頻率加權，Q5o 有約 32.71%，跟注多約 0.49bb。',
      '現在按每個位置的棄牌頻率，估計他們可能拿走哪些牌。只算 UTG、UTG+1、LJ、HJ 四家棄牌，勝率變成約 30.79%。再算進 CO 和 BTN 棄牌，只剩約 29.75%。乘上 29bb，平均分回約 8.63bb，連要跟的 9bb 都不夠。',
      '換成 J6o 和 K2o，六家棄牌後各剩約 28.89% 和 30.56%，也都低於 31.03%。尤其是 K2o，只算到 HJ 還多約 0.14bb，加進最後兩家就變成少約 0.14bb。'
    ],chart:callFigure(study,['Q5o','J6o','K2o'],'大盲跟 9bb 爭 29bb，前面六家棄牌怎麼影響跟注盈虧？',
      '切換到只看兩家，再把前四家和全部六家依序算進來。每次都保留泡沫前的打法，只把攤牌結果換算成籌碼。','BB','SB')},
    {title:'是小盲拿到的牌變了，還是公共牌變了？',paragraphs:[
      '先只改小盲各組底牌出現的機會。你已拿走 5🔷，假如六家有人又棄掉 5❤️，能留給小盲的 54s 就從三組減到兩組。這一步仍假設公共牌可以從原本四十八張裡任選，單獨看小盲底牌分布的影響。',
      '再把前六家拿走的十二張排除，只從剩下的三十六張發公共牌。以 Q5o 來說，小盲更常拿到哪些牌，讓你少了約 2.40 個百分點的勝率。公共牌的分布再讓你少約 0.56 個百分點。這手牌受小盲底牌的影響更大。',
      '每手牌各抽樣 1,024 萬次，把六家棄牌算進去以後，估計勝率的抽樣誤差約 ±0.009%。小盲開到 2.5bb 的牌裡，有約 0.036 組缺少面對 5bb 的明細，沒把它們當成棄牌或全下。抽樣誤差也沒涵蓋這部分。'
    ],chart:chart('六家棄牌分別透過小盲底牌和公共牌，讓大盲的勝率改變多少？',()=>
      ['Q5o','J6o','K2o'].flatMap(h=>[[h+' · 小盲底牌',percent(afterFolds(study,h).composition)],
        [h+' · 公共牌',percent(afterFolds(study,h).runout)]]),
      '各手兩列相加，是計入六家棄牌前後的勝率差。這是本站按原解頻率做的試算，不能據此確認原解怎麼計算其他玩家的暗牌。',null,points)},
    {title:'棄掉還有 11bb，輸了只剩 2bb',paragraphs:[
      'CO 只剩 4bb，這一手已經棄牌。你棄掉 Q5o 還有 11bb。跟輸只剩 2bb，平分有 16.5bb，獨贏則有底池的 29bb 加上身後 2bb。到了泡沫前，不能只比平均剩幾個大盲。',
      '原解裡，Q5o、J6o、K2o 這三手都每次棄牌。拿 Q5o 跟注，獎金 EV 少了約 1.59。若想檢討前面加到 5bb 的決定，再加注比直接棄牌只少約 0.006。兩次決定的差距很不一樣。'
    ],chart:chart('大盲已經加到 5bb，跟注小盲全下比棄牌多多少獎金 EV？',()=>
      each(facingFourBet,h=>gap(overFive,h,'C','F')),
      '圖上只比較最後這次跟注和棄牌。前面的 5bb 都已經進了底池。',null,ev)},
    {title:'大盲願意跟的牌裡，AKo 一手就占了將近四成',paragraphs:[
      '把小盲的底牌蓋回去。大盲有三十八種牌能查到回應，其中七種會跟注，合計約 30.37 組。AKo 本來就有十二組，面對 2.5bb 每次都加到 5bb，遇到全下每次都跟。',
      'KK 明明更強，最後只有約 0.17 組。它遇到 2.5bb 有約 97% 只跟，留給這條路的本來就很少。現在換到小盲拿 5❤️4❤️ 推，這七種手牌你一組都沒擋到。回到只看兩家的算法，被跟時你的攤牌勝率約 32%。'
    ],chart:chart('從面對 2.5bb 開始算，大盲最後拿哪些牌跟注全下？',()=>
      each(['AKo','AA','QQ','AKs','JJ','AJs','KK'],h=>handCombos(overFive,h,'C')),
      '只算大盲自己的選擇。加到 5bb 的 KK、JJ、AJs 分量各不相同，到了最後卻都每次跟注。','call',combos)},
  ],
};

const threeKings=['K9o','K8o','K7o'];

const kingNine={
  id:'bubble-blind-king-nine',title:'小盲拿 K9o 加到 6bb，遇到跟注或全下，怎麼都有約 42% 勝率？',
  tags:[...tags,'補盲','4bet jam','K9o','K2o','K7o','跟注全下'],pressurePreset,
  focus:'K9o',holding:'Ks9d',nodeIds:[overSix,open,iso,six,...study.folds],foldedCards:true,
  focusByNode:{[open]:'K7o',[iso]:'K9o',[six]:'K2o'},
  intro:'千人賽剩 152 人，前面六家都棄牌。你在小盲有 14bb，拿 K♠️9🔷 補盲。16bb 的大盲加到 3bb，你再加到 6bb，他推了。你知道這個人會拿 K2o 推回來。剩下的 8bb 能跟嗎？',
  question:'如果大盲只跟到 6bb，這批牌跟他推到 14bb 的牌相比，你對哪一批更有機會贏？',
  feedback:'只看兩家一路攤牌，兩次估計都有約 42% 勝率。先看看大盲的 AA 往哪裡走，再查他拿 K2o 跟注多還是全下多。兩批牌湊出來的 42% 很不一樣。',
  transfer:'跟注表裡有 JJ，怎麼沒看到 TT？如果你上一手正好拿 TT 加到 6bb，可以照著 JJ 跟嗎？',
  resolution:'小盲拿 JJ 補盲後遇到 3bb，只有約 1.78% 加到 6bb，約 0.075 組留到最後，這些 JJ 每次都跟。TT 更少，約 4.37 組補盲，只用約 0.11% 加到 6bb，剩不到 0.005 組。最後查不到 TT 的跟注明細，沒辦法從 JJ 直接推定答案。',
  rule:'兩個範圍給你差不多的攤牌勝率，先找出各自留下了哪些強牌和弱牌，再看跟注後還有沒有下一次選擇。',
  sections:[
    {title:'拿 K9o，很少走到這一步',paragraphs:[
      '你一開始有約一半會補盲。大盲加到 3bb，這些 K9o 約 82% 只跟，約 18% 才會再加到 6bb。這手已經選了比較少走的路。',
      '換成 K7o，遇到 3bb 幾乎每次都加到 6bb。讀到這裡，如果你坐在大盲，看到對手再加到 6bb，翻開一張 K，另一張猜 7 還是 9？'
    ],chart:chart('小盲有多常補盲？補了遇到 3bb，又有多常加到 6bb？',()=>
      threeKings.flatMap(h=>[[h+' · 補盲',rate(open,'C',h)],[h+' · 再加到 6bb',rate(iso,'R6',h)]]),
      '每組的第二列只看已經補盲、碰到大盲加到 3bb 的牌。兩步的機會要相乘。',['call','raise','call','raise','call','raise'])},
    {title:'K7o 有九成多早就推了',paragraphs:[
      '小盲拿 K7o，十二組裡只有約 0.70 組會先補盲。就算後面全加到 6bb，還是比不上 K9o 的約 1.10 組。先不指定大盲的底牌，這兩手選一手，猜 9。要是連 8 也能猜，就該改猜 8，因為 K8o 約有 2.17 組。',
      '還有更容易漏算的 K3o。小盲拿這手牌，補盲後碰到 3bb，約 92% 棄牌。可是它原本補盲的量大，算到最後，加到 6bb 的組合還是略多於 K7o。'
    ],chart:chart('先不看大盲拿什麼，小盲各有多少組補盲後再加到 6bb？',()=>
      each([...threeKings,'K3o','Q7o'],h=>handCombos(iso,h,'R6')),
      '這五手都不是口袋對。Q7o 只有約 0.36 組，遇到全下跟前四手一樣都棄牌。','raise',combos)},
    {title:'大盲有三種回應，價錢各不相同',paragraphs:[
      '回到你的 K♠️9🔷。加到 6bb 之後，大盲估計約 58% 棄牌，你拿回桌上的 10bb，其中 6bb 是自己放的。約 12% 他再跟 3bb，你帶著 8bb 去打 13bb 的底池，翻牌先行動。',
      '還有約 30% 他會推到 14bb。現在底池有 21bb，這次你跟 8bb 就得全部放進去。兩家爭 29bb，單看籌碼需要約 27.59% 的底池份額。'
    ],chart:chart('小盲拿 K9o 加到 6bb，大盲會怎麼回應？',()=>
      [['棄牌','F'],['跟注','C'],['全下','R14']].map(([label,code])=>[label,versus(six,'K9o',code,'share')]),
      '依大盲加到 3bb 的手牌和後續打法加權，扣掉小盲手上的 K 和 9，沒有推算前六家棄掉的牌。',['fold','call','jam'])},
    {title:'大盲只跟的牌裡，藏了五組多 AA',paragraphs:[
      '大盲拿 AA 遇到 6bb，約 90% 只跟。你手上沒拿 A，六組全在。約 5.38 組跟注，只剩約 0.62 組推回來。KK 只剩三組，幾乎全部跟注。',
      'K2o 卻有約 94% 推。你拿走一張 K，九組合法的 K2o 還得先扣掉大盲一開始沒加到 3bb 的部分。最後約有 5.40 組推，只有約 0.33 組跟注。',
      '大盲拿 K2o 明明推得多，跟注的獎金 EV 卻比全下高約 0.0019。兩個選擇很接近，混合比例可能受求解精度影響。這裡只照原解估計你會遇到什麼。'
    ],chart:chart('大盲拿這四手牌，各有幾組跟注、幾組推？',()=>
      ['AA','KK','K2o','K3o'].flatMap(h=>[[h+' · 跟注',againstHand(six,'K9o','C',h,'w')],
        [h+' · 全下',againstHand(six,'K9o','R14',h,'w')]]),
      '你手上有 K♠️。大盲的 KK 約有 0.0003 組會推，四捨五入後顯示為零。',[...alternate,'call','jam'],combos)},
    {title:'大盲會拿 K2o 推，也會拿 AKo 推',paragraphs:[
      '大盲拿 K☘️2❤️，假如公共牌是 K🔷8☘️6♠️4🔷3❤️，你跟他都是一對 K，靠 9 贏踢腳。把他的 2❤️ 換成 A❤️，你中了一樣的頂對，卻輸給他的 A。大盲在這裡拿 AKo 有九組，全都推。',
      '把所有手牌放回去，大盲只跟約有 46 組，推到 14bb 約有 114 組。你對上這兩批牌的估計攤牌勝率幾乎相同。差別是大盲只跟的時候，你還有 8bb 能下注，也可能在還沒看到河牌前就棄牌。'
    ],chart:chart('假設一路發到河牌，K9o 對大盲兩種打法的估計攤牌勝率',()=>
      [['對只跟 6bb 的牌',versus(six,'K9o','C','eq')],['對推到 14bb 的牌',versus(six,'K9o','R14','eq')]],
      '這裡是 42.14% 對 42.04%。只跟到 6bb 的情況還有翻後決定，不能直接把 42% 當成你能拿回的底池份額。')},
    {title:'把六家棄牌也算進去，兩邊還接近嗎？',paragraphs:[
      '先用同一種算法重算剛才的兩手。只看兩家時，每次固定雙方底牌，逐一發完五張公共牌。再照前六家各自的棄牌頻率，估計哪些底牌與公共牌更容易留下來。',
      '計入六家棄牌之後，你對大盲跟注範圍約有 40.12% 的攤牌勝率，對全下範圍約有 40.29%。兩次仍然很接近。可是大盲只跟的時候，你可以在翻牌先過牌，遇到下注再棄牌。要是現在跟注全下，你就把最後 8bb 全放進去了。'
    ],chart:chart('小盲拿 K9o，忽略或計入六家棄牌，估計的攤牌勝率有多少？',
      foldContrast('K9o',[['大盲跟注',study.k9vsCall],['大盲全下',study.k9vsJam]]),
      '大盲只跟的兩列都假設翻後一路過牌。大盲推回來的兩列假設你跟注全下。約有 0.138 組大盲加到 3bb 後的牌沒列出對 6bb 的回應，這裡都略過。')},
    {title:'剩下的 8bb 是 CO 的兩倍',paragraphs:[
      '現在大盲已經推了。只算籌碼的打平門檻約 28%，還沒反映泡沫前的獎金壓力。CO 剩 4bb，你現在棄牌還能留他的兩倍。跟注一輸，卻是你先出局。',
      '查這桌的獎金 EV，K9o 跟注比棄牌少約 0.830。回頭看前一步，面對 3bb 加到 6bb 比只跟少約 0.006。前面能偶爾加注，和最後不願跟注，兩件事同時成立。',
      '最後有跟注明細的十三類牌裡，K3o 到 K9o 和 Q7o 都棄牌，JJ、QQ、KK、AKs、AKo 都跟。即使看到對手翻出 K2o，下一次也要記得把他的 AKo 算進去。'
    ],chart:chart('小盲拿這七手跟最後的 8bb，各比棄牌多多少獎金 EV？',()=>
      each(['K9o','K7o','K5o','Q7o','JJ','KK','AKo'],h=>gap(overSix,h,'C','F')),
      '比較的起點是小盲已經加到 6bb，大盲又推回來。JJ 留到這一步的量很少，卻是明確的跟注。',null,ev)},
  ],
};

export {iso,afterLimp,min,pushed};
export const blindReplies=[eightSeven,fives,five,aceEight,queens,acePrice,queenFive,kingNine];
