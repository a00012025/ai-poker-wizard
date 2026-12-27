import simulation from './blind-overcall-equity.json' with {type:'json'};
import {percent} from '../core/defence-ranges.js';
import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';

const field=[['9572',250],['9524',180],['11588',160],['11601',152]].map(([id,left])=>({
  id,left,btn:'t'+id+'-BTN',sb:'fu-'+id+'-BTN-R15-SB',
  alone:'t'+id+'-BB-BTN-jam',over:'response-'+id+'-R15-over',
}));
const close=field.slice(-2),last=close.at(-1);
const tags=['翻前','ICM','非對稱','泡沫','BTN','SB','BB','10bb','15bb','TT','AQs','AKo','主池','邊池'];
const pressurePreset={track:'far',remaining:152,hero:7,villain:5};
const ev=' GTOW EV';
const edge=(k,h)=>gap(k,h,'C','F');
const afterSB=(spots,read)=>spots.flatMap(t=>[
  [t.left+' 人・棄',read(t.alone)],[t.left+' 人・跟',read(t.over)],
]);
function pots(){
  const blind=nodes[last.over],price=blind.depth-1;
  const total=blind.pot+price,extra=2*(blind.depth-nodes[last.sb].depth);
  return [['小盲棄牌',nodes[last.alone].pot+price],['小盲跟注',total],['三家主池',total-extra],['兩家邊池',extra]];
}

const over={
  id:'blind-four-over',title:'大盲拿 AQs，怎麼小盲一跟就要棄牌？',
  focus:'AQs',holding:'AsQs',tags,pressurePreset,
  nodeIds:[last.over,...field.flatMap(t=>[t.btn,t.sb,t.alone,...(t===last?[]:[t.over])])],
  intro:'千人賽剩 152 人。BTN 有 20bb，前面都棄牌，他直接開到 15bb。你在大盲有 15bb，拿到 A♠️Q♠️。如果 10bb 的小盲棄牌，這手很容易跟。現在他跟了，輪到你。',
  question:'你一樣只要再補 14bb，底池卻多了 9.5bb。多一個人來跟，對 AQs 到底是好事還是壞事？',
  feedback:'小盲一跟，AQs 就要棄牌。換成 AKo 或 TT，兩手都還能跟。更有趣的是，回到剩 160 人的時候，這三手都能跟，而且當時 AQs 跟 TT 的跟注 EV 幾乎一樣。',
  sections:[
    {title:'先想一下，這 41bb 要怎麼分？',paragraphs:[
      '小盲棄牌，大盲跟注，兩家爭 31.5bb。小盲也跟注，三家各放 10bb，加上 1bb 的 ante，主池有 31bb。BTN 和大盲各多放的 5bb，另外形成 10bb 的邊池。',
      '假設小盲拿 AA，大盲拿 A♠️Q♠️，BTN 拿 K🔷Q❤️。公牌發出 9🔷7☘️4❤️3♠️2🔷。AA 贏主池，大盲靠 A high 還能贏下邊池，留下 10bb。只要把河牌換成 K♠️，大盲就兩個池都拿不到。',
    ],chart:chart('大盲跟注後的底池。後兩列把三人底池拆開看',pots,
      '小盲多放的籌碼全在主池裡。你有可能只拿到 10bb，也有可能拿走 41bb。這兩種結果對比賽的影響差很多。',null,'bb')},
    {title:'越接近泡沫，大盲一定越少跟嗎？',paragraphs:[
      '固定八個位置的碼量。每個階段都看 BTN 加到 15bb，分別算小盲棄牌和小盲跟注後，大盲還有多少牌願意跟。剩 180 人時另有開到 14.9bb 的選擇，以下都不算進來。',
      '先看剩 160 人到剩 152 人。小盲棄牌，大盲反而多跟了一點。小盲一旦跟注，大盲就從跟約 5% 縮到只剩 3.47%。',
    ],chart:chart('小盲棄牌或跟注，大盲分別有多常跟注 BTN？',()=>afterSB(field,k=>rate(k,'C')),
      '每兩列是同一張桌子。剩 152 人，能跟 BTN 單挑的範圍，約是小盲也跟注時的三倍。','call')},
    {title:'拿口袋對子找邊界',paragraphs:[
      '先固定小盲已經跟注。剩 250 人，88 和 TT 都能跟。剩 180 人，88 只剩偶爾跟注。再靠近泡沫，88 全部棄牌。',
      'TT 從頭跟到尾。如果只看顏色，可能會覺得這手完全沒受影響。先記得這一點，等一下再看 TT 跟注相對於棄牌的 EV。',
    ],chart:chart('小盲已跟注，大盲拿到 88 和 TT 的跟注頻率',()=>field.flatMap(t=>['88','TT'].map(h=>[t.left+' 人・'+h,rate(t.over,'C',h)])),
      '剩 180 人，88 跟注和棄牌的 EV 相差不到 0.006。邊界上的混合頻率容易受收斂誤差影響。','call')},
    {title:'BTN 開這麼大，會有多少大對子？',paragraphs:[
      '回到剩 152 人。BTN 有 AA、KK、QQ，會想讓較弱的牌跟進來，開到 2bb 還有機會遇到盲位 3bet。這幾手幾乎不會出現在 15bb 的範圍裡。',
      '更值得注意的是 AK 和 AQ。假設你拿 AQs，最不想碰到的 AK 也幾乎都去開 2bb 了。反而像 KQo 和 KTs，BTN 很常選 15bb。',
    ],chart:chart('剩 152 人，BTN 拿這些牌會多常直接開到 15bb？',
      ()=>['AA','KK','QQ','TT','AKo','AQs','KQo','KTs'].map(h=>[h,rate(last.btn,'R15',h)]),
      '大盲拿 AQs 很想跟這個範圍打。現在問題來了，另一家的牌有沒有經過相同的篩選？','raise')},
    {title:'小盲這次跟注，保留了哪些牌？',paragraphs:[
      '小盲只有 10bb，沒辦法再加注。拿到 AA 或 AK，當然也只有跟注。BTN 加到 15bb 很少有的強牌，在小盲跟注範圍裡都找得到。',
      '從剩 160 人到剩 152 人，KJs 跟 KQo 幾乎整個消失，88 仍然大多會跟，AKo 也都跟。這對 AQs 很有影響。原本你拿高張就領先的兩手牌少了，會主導你的 AKo 卻沒少。',
    ],chart:chart('BTN 開到 15bb，小盲的跟注頻率怎麼變？',
      ()=>['88','KJs','KQo','AKo'].flatMap(h=>close.map(t=>[h+'・'+t.left+' 人',rate(t.sb,'C',h)])),
      'TT 也不希望少了較弱的牌。差別在於，碰到 AK 時，TT 還是領先的一對，AQs 卻常常連中了 A 都贏不了。','call')},
    {title:'TT 幾乎每次都跟，跟注的優勢有多大？',paragraphs:[
      '每一手都拿跟注的 EV 減掉棄牌的 EV。小盲棄牌時，99、TT 到剩 152 人都還有明顯優勢。小盲跟注，99 從剩 160 人就已經該棄牌了。',
      'TT 在最後兩個階段都跟，跟注的優勢卻從約 0.49 掉到 0.04。如果實戰上小盲比這裡再緊一些，這就是值得回去驗算的一手。',
    ],chart:chart('小盲棄牌或跟注後，大盲跟注相對於棄牌的 EV',
      ()=>['99','TT'].flatMap(h=>afterSB(close,k=>edge(k,h)).map(([label,v])=>[h+'・'+label,v])),
      '正值表示跟注較好。這裡用的是原解的獎金 EV 單位，沒有換算成 bb。',null,ev)},
    {title:'把 AQs 放回來看',paragraphs:[
      '剩 160 人，小盲跟注後，大盲拿 TT 和 AQs 的跟注優勢都約 0.486。剩 152 人，TT 只剩一點優勢，AQs 已經變成負的。這時候如果把 Q 換成 K 呢？',
      'AKo 雖然少了同花的可能性，卻不用再擔心碰到 AK 時被主導，還能主導小盲跟注的 AQ、AJ。兩個階段 AKo 都還能跟。',
    ],chart:chart('小盲跟注後，三手牌跟注相對於棄牌的 EV',
      ()=>close.flatMap(t=>['TT','AQs','AKo'].map(h=>[t.left+' 人・'+h,edge(t.over,h)])),
      '兩個階段同時改變了獎金壓力和對手的範圍。剛才看到的 Kx 只是其中一個原因，無法單獨解釋全部的 EV 變化。',null,ev)},
    {title:'如果小盲棄牌，還是先跟 AKo 嗎？',paragraphs:[
      '最後把人數固定在 152。只對 BTN，AQs 的跟注優勢甚至比 AKo 高。兩手都能主導不少牌，AQs 還多了同花的機會。多一個小盲跟注，兩手的順序就反過來了。',
      '所以在牌桌上看到前面直接全下，還有人跟注，先分別想兩家還有哪些強牌。尤其留意有沒有一個人可以選擇開池尺寸，另一個人卻只剩跟注或棄牌。',
    ],chart:chart('剩 152 人，大盲跟注相對於棄牌的 EV',
      ()=>['AQs','AKo'].flatMap(h=>[[h+'・小盲棄牌',edge(last.alone,h)],[h+'・小盲跟注',edge(last.over,h)]]),
      '只看小盲多放的 9.5bb，會漏掉最重要的訊息。他願意放進這 9.5bb，代表手上還有哪些牌？',null,ev)},
  ],
  rule:'先把主池和邊池分開，再看兩家各自還有哪些強牌。當開池方把強牌留在另一個尺寸，跟注方卻所有強牌都在，單挑時很好跟的手牌，到了三家可能正好碰到最不想遇到的範圍。',
  transfer:'同樣剩 152 人，小盲跟注之後，大盲拿 TT 幾乎每次都跟，能不能因此推論 99 也離跟注不遠？',
  resolution:'TT 的跟注優勢只有 0.044，換成 99 已經落後棄牌 0.55。兩手都只差一個點數，先比較它們各自對上小盲的 88、99、TT 時，有幾組牌是自己領先的。對方拿 99 的時候，TT 領先六組，自己拿 99 就只剩一組同點數的對子。',
};

const hands=['TT','AQs','AKo'];
const first=field[0],ends=[first,last];
const finals=t=>[t.over,t.btn,t.sb,...simulation.lines[t.id].folds];
const equity=(t,h,model='folded')=>simulation.lines[t.id].hands[h][model];
const byTrial=read=>hands.map(h=>[h,read(equity(last,h),h)]);
const byField=read=>field.map(t=>[t.left+' 人',read(equity(t,'88'),t)]);
const main=s=>simulation.mainPot*s.main,side=s=>simulation.sidePot*s.side;
const bb=n=>+n.toFixed(3);
const gain=s=>bb(main(s)+side(s)-14);
const payout=(label,s)=>[[label+'・主池',bb(main(s))],[label+'・邊池',bb(side(s))]];
const twoPots={
  id:'blind-four-two-pots',title:'TT 和 AQs 跟注都能多賺 5bb，泡沫前要選哪一手？',
  focus:'TT',holding:'TsTd',tags,pressurePreset,nodeIds:finals(last),
  intro:'千人賽剩 152 人。BTN 有 20bb，前面都棄牌，他開到 15bb，身後還有 5bb。小盲跟了全部的 10bb。你在大盲有 15bb，拿 T♠️T🔷，還要再補 14bb。原解拿 TT 幾乎每次都跟，拿 AQs 卻每次都棄牌。',
  question:'上一篇看到小盲跟了不少 AK，很容易想到 AQs 被主導。照這個邏輯，TT 的三人 equity 應該比 AQs 高吧？',
  feedback:'算完剛好相反。AQs 從主池分到的籌碼比較多，就連加上邊池之後，跟注平均能多賺的籌碼都還略高於 TT。先把兩個池分開算，再看看這些籌碼是怎麼贏來的。',
  sections:[
    {title:'先只算三家各放 10bb 的主池',paragraphs:[
      '保留 BTN 加到 15bb 的範圍和小盲的跟注範圍。固定大盲拿 TT，按前面五家各自的棄牌頻率抽出底牌，拿掉重複用到同一張牌的情況，再發完五張公牌。換成 AQs 跟 AKo，各試算四百萬手。',
      '主池加上 ante 有 31bb。獨贏主池就拿到這 31bb，和一個人平手拿一半，三家平分拿三分之一。把這些情況加權，AQs 會拿回約四成，比 TT 多約 1.8 個百分點。',
    ],chart:chart('兩個盲位都跟注全下，大盲平均能分到主池的幾成？',()=>byTrial(s=>percent(s.main)),
      '這裡的比例是試算值。各手主池 equity 的抽樣誤差約在正負 0.05 個百分點內，採 95% 信賴區間。','call')},
    {title:'那 TT 到底強在哪裡？',paragraphs:[
      '現在只看多放進去的 5bb。小盲就算拿到 AA 也贏不了這個邊池。只要你贏過 BTN，10bb 就都是你的。',
      'BTN 把 99 以上的對子全部留在 2bb。像 44、55、66 卻都會開到 15bb。TT 對上這些小對子有很大的優勢，AQs 遇到它們就還要想辦法超車。',
    ],chart:chart('同一批公牌，只看大盲和 BTN 之間的邊池 equity',()=>byTrial(s=>percent(s.side)),
      'TT 從主池的最後一名變成邊池第一名。這裡仍有小盲的跟注資訊，不能直接套用小盲棄牌時的單挑 equity。','call')},
    {title:'邊池多贏的部分，補得回主池的差距嗎？',paragraphs:[
      '拿大盲的 TT 算一次。主池有 31bb，平均分到約 38.5%，拿回 11.93bb。邊池有 10bb，平均分到約 71.4%，再拿回 7.14bb。',
      '跟 AQs 比，TT 在邊池多拿約 0.48bb，在主池卻少拿約 0.56bb。原因很單純，主池是邊池的三倍多，少一個百分點就要靠邊池多三個百分點以上才能補回來。',
    ],chart:chart('跟注以後，大盲平均能從兩個池各拿回多少籌碼？',()=>hands.flatMap(h=>payout(h,equity(last,h))),
      '兩個池的單位都換成 bb 之後，才可以直接相加。',null,'bb')},
    {title:'如果只算籌碼，三手都能跟',paragraphs:[
      '現在大盲還有 14bb。棄牌就把這 14bb 留下來。跟注拿回 19.07bb，和棄牌相比，平均多賺 5.07bb。已經放進去的 1bb 大盲不用再扣一次。',
      '同樣算完另外兩手，AQs 多賺約 5.15bb，AKo 多賺約 5.94bb。AQs 跟 TT 相差不到 0.1bb，先把它們當成兩手非常接近的牌。',
    ],chart:chart('沿用這桌 ICM 範圍，平均拿回的籌碼減掉跟注的 14bb',()=>byTrial(gain),
      '這是對手照這桌策略打時的籌碼收益。換到 ChipEV 解，BTN 的開池範圍和小盲的跟注範圍都可能改變。',null,'bb')},
    {title:'平均拿回 19bb，實際上會拿到多少？',paragraphs:[
      '先用 TT 看。你可能把兩個池全拿走，變成 41bb。也可能主池輸給小盲，贏 BTN，剩 10bb。這種情況雖然贏到邊池，跟棄牌保留 14bb 相比，還是少了 4bb。',
      '如果只和 BTN 平分邊池，會剩 5bb。若在主池平手，還得看跟誰平分，才知道邊池怎麼算。最後一種情況是兩個池都沒拿到，直接出局。',
    ],chart:chart('TT 跟注後，五種互斥的結果各有多常發生？',()=>{
      const s=equity(last,'TT');
      return [['全拿',s.win],['平分主池',s.split],['只贏邊池',s.sideOnly],['只分邊池',s.sideSplitOnly],['出局',s.zero]].map(([h,x])=>[h,percent(x)]);
    },'TT 約有三成二的機會只贏下邊池。牌桌上會看到籌碼推回你面前，但你的碼量還是變少了。')},
    {title:'AQs 的主池 equity 較高，怎麼獨贏的機率反而低？',paragraphs:[
      '把主池打平的情況先拿掉。TT 約有 38% 的機會贏下 41bb，AQs 只有約 36%。再看平分主池，AQs 有 8.41%，TT 卻只有 1.12%。差別就在這裡。',
      '比方說你跟小盲都拿 AQ，兩個人一起贏 BTN，主池平分，邊池卻是你一個人拿。這一手就能留下 25.5bb。平手對 AQs 當然有價值，只是不能把這種結果跟獨贏算成同一件事。',
    ],chart:chart('大盲獨贏 41bb 和只贏 10bb 的機率',()=>[['全拿','win'],['只贏邊池','sideOnly']].flatMap(([label,k])=>
      hands.map(h=>[h+'・'+label,percent(equity(last,h)[k])])),'TT 拿走兩池的機會高一些，只贏邊池的機會也比 AQs 多了約十個百分點。')},
    {title:'接近泡沫，哪一手最容易留下籌碼？',paragraphs:[
      '大盲只要被 BTN 贏過，就兩個池都拿不到。即使你的牌有贏小盲，結果也一樣。拿 TT 約有 28% 的機會出局，AQs 接近 33%。',
      '把 AKo 一起放進來就會發現，三手裡最容易出局的竟然是 AKo。可是 AKo 也最有機會贏下兩池，主池分到的比例最高，平均能賺到的籌碼比另外兩手都多。',
    ],chart:chart('大盲跟注後，兩個池都分不到的機率',()=>byTrial(s=>percent(s.zero)),
      '如果小盲也一起出局，名次還要看賽事規則和其他桌的結果。這裡只計算大盲的籌碼會不會歸零。','fold')},
    {title:'再來看原解怎麼選',paragraphs:[
      '跟注之後有機會剩下 5bb、10bb、25.5bb 或 41bb，這些結果的獎金價值不會跟籌碼成正比。棄牌保留 14bb，還能讓小盲先跟 BTN 打一次。同樣平均拿回 19bb，結果怎麼分布就很重要。',
      'TT 比 AQs 少出局四個多百分點，是理解這兩手 EV 順序的一個線索。換成 AKo，雖然更常出局，原解的跟注優勢卻最高。這也是為什麼不能只靠出局率決定要跟哪幾手。',
    ],chart:chart('原解的大盲跟注 EV 減掉棄牌 EV',()=>byTrial((_,h)=>edge(last.over,h)),
      '獎金 EV 直接取自原解。前面的試算能拆解三種手牌的結果，沒有用出局率倒推這三個數字。',null,ev)},
    {title:'把 TT 往上和往下各換一個點數',paragraphs:[
      '如果你在牌桌上只記得 TT 很能贏邊池，99 呢？這兩手都領先 BTN 的小對子，碰到兩張高牌的情況就有差別了。像 BTN 拿 KTo，對 99 有兩張高牌，對 TT 卻只有一張。',
      '再把 JJ 放進來。對上 BTN 的 KJo，光看能配成更大一對的高張，TT 得躲 K 和 J，JJ 只需要躲 K。翻出 J，反而是你中了三條。這些差異累積起來，從 99 到 TT 再到 JJ，每多一個點數，出局的機率都降了約三個百分點。',
    ],chart:chart('小盲跟注後，大盲三手口袋對子的出局機率',()=>['99','TT','JJ'].map(h=>[h,percent(equity(last,h).zero)]),
      '同樣是多一個點數，能不能讓對手少一張高牌，要回去看這個尺寸究竟有哪些牌。','fold')},
  ],
  rule:'有邊池的時候，先找誰能讓你出局，再分開算主池和邊池各能拿回多少。兩手平均賺到的籌碼接近，還要比獨贏、平分、只贏邊池和出局各佔多少。',
  transfer:'如果主池輸給小盲，只贏到 10bb 的邊池，和棄牌比，到底賺還是虧？',
  resolution:'這一次少了 4bb。贏邊池能讓你留在比賽裡，卻不保證跟注比棄牌好。要決定能不能跟，還要一起算拿下主池、平分和出局的機會。',
};

const changing=(seat,code,examples)=>examples.flatMap(h=>ends.map(t=>[h+'・'+t.left+' 人',rate(t[seat],code,h)]));
const eight={
  id:'blind-four-eight',title:'88 更不容易出局了，怎麼反而從跟注變成棄牌？',
  focus:'88',holding:'8h8c',tags:[...tags,'88','棄牌效應'],
  pressurePreset:{...pressurePreset,remaining:250},
  nodeIds:field.flatMap(finals),
  intro:'同一個千人賽，先從剩 250 人開始看。BTN 有 20bb，直接加到 15bb，小盲跟了全部的 10bb。你在大盲有 15bb，拿到 8❤️8☘️，這時候每次都跟。剩 152 人遇到一樣的局面，卻每次都棄牌。',
  question:'前一篇比較 TT 和 AQs，TT 有個優勢是比較不容易出局。照這個方向猜，剩 152 人的時候，88 如果硬跟，會比剩 250 人更容易出局嗎？',
  feedback:'其實還更不容易出局。但有些原本能贏下 41bb 的情況，現在只能拿回 10bb。這跟 BTN 和小盲各自拿什麼牌走到這裡有關。',
  sections:[
    {title:'怎麼比較一手原解已經棄掉的牌？',paragraphs:[
      '固定你在大盲拿 88，BTN 和小盲各用當時的範圍，前面五家也照各自的棄牌頻率移除底牌。四個階段都假設你跟注，再各發四百萬手。問題很單純，有多少次你會連 1bb 都沒拿回來？',
      '剩 180 人時，歸零的機率比剩 250 人稍高。再往後卻連續下降。剩 152 人，跟注出局的機率比剩 250 人低了三個多百分點。',
    ],chart:chart('大盲拿 88 跟注，兩個池都沒分到的機率',()=>byField(s=>percent(s.zero)),
      '這裡每一列都假設跟注。原解已經棄牌的階段也保留，才有辦法看出這個變化。','fold')},
    {title:'想一下，誰有辦法讓 88 出局？',paragraphs:[
      '小盲只有 10bb。假設他拿 AA，只要大盲的 88 贏過 BTN，還是可以拿走 10bb 的邊池。反過來，如果 88 輸給 BTN，無論有沒有贏小盲，兩個池都拿不到。',
      '所以，出局機率變低，先往 BTN 的範圍找。主池卻得同時贏過兩家，結果很可能不一樣。',
    ],chart:chart('把平手算進去，大盲分別能拿到主池和邊池的多少比例？',()=>field.flatMap(t=>{
      const s=equity(t,'88');
      return [[t.left+' 人・主池',percent(s.main)],[t.left+' 人・邊池',percent(s.side)]];
    }),'從剩 250 人看到 152 人，邊池 equity 多了約三個百分點。主池卻一路往下，總共少了七個多百分點。','call')},
    {title:'小盲少跟了哪些牌？',paragraphs:[
      '先把 88 最希望對方拿到的幾手牌放在一起。小盲拿 55、77 或 A7s，剩 250 人的時候全部跟注，剩 152 人的時候全部棄牌。至於 99，兩個階段都跟。',
      '你手上拿了兩張 8，小盲的 88 就只剩一組。剩 152 人時，小盲拿 22 到 77 都棄牌，拿 99 到 AA 卻每次都跟。光是碰到一對的時候，88 的處境就差很多了。',
    ],chart:chart('BTN 開到 15bb，小盲面對這個尺寸的跟注頻率',
      ()=>changing('sb','C',['55','77','A7s','99']),
      '55、77 都被 88 壓著打，A7s 也只有一張高過 8 的底牌。這些都是大盲最希望小盲拿來跟注的牌。','call')},
    {title:'同樣的 A7s，換到 BTN 看',paragraphs:[
      '剩 250 人，BTN 拿 A7s 大約三成開到 15bb。剩 152 人，幾乎每次都開這個尺寸。旁邊的 A6s 更明顯，原本只有不到 4%，後來每次都加到 15bb。',
      'AQo 和 AKo 卻往另一個方向走。原本 88 要躲兩張高牌，現在這些牌大多去開 2bb。這是理解邊池 equity 為什麼提高的一個線索。',
    ],chart:chart('前面都棄牌，BTN 開到 15bb 的頻率',
      ()=>changing('btn','R15',['A6s','A7s','AQo','AKo']),
      '同一手 A7s，BTN 更常拿來推，小盲卻不再拿來跟。要分開看這兩個人，才知道哪個池對你比較有利。','raise')},
    {title:'結果多出來的，是哪一種贏法？',paragraphs:[
      '剩 250 人，大盲贏下兩池的機會比只贏邊池高了將近十六個百分點。剩 152 人的時候，反而比較常只贏邊池。',
      '想像小盲拿 77，BTN 拿 A6s，公牌都沒改善三家的牌力。88 一個人贏 41bb。讓小盲改拿 99，一樣的公牌，88 就只拿回 10bb。兩次都能繼續打比賽，卻差了 31bb。',
    ],chart:chart('大盲拿 88，獨贏 41bb 和只拿到 10bb 的機率',()=>field.flatMap(t=>{
      const s=equity(t,'88');
      return [[t.left+' 人・全拿',percent(s.win)],[t.left+' 人・只贏邊池',percent(s.sideOnly)]];
    }),'這兩種贏法都不含平手。下一張圖把平分拿回來的部分一起算進去。')},
    {title:'多贏邊池，補得回來多少？',paragraphs:[
      '主池 31bb 乘上 88 能分到的比例。剩 250 人平均拿回 12.03bb，剩 152 人只剩 9.76bb。這裡就少了約 2.27bb。',
      '邊池只有 10bb，從拿回約 6.17bb 增加到 6.50bb。兩邊合起來，平均少拿回將近 2bb。',
    ],chart:chart('剩 250 人和 152 人，88 平均從兩個池各拿回多少？',
      ()=>ends.flatMap(t=>payout(t.left+' 人',equity(t,'88'))),
      '邊池雖然能讓你留在場上，但最多只拿得回 10bb。現在棄牌，手上還有 14bb。',null,'bb')},
    {title:'四個階段，跟注都能賺籌碼',paragraphs:[
      '把前面拿回的籌碼相加，扣掉大盲要跟的 14bb。就算只看最接近泡沫的階段，跟注還能多賺約 2.26bb。',
      '這時候如果你只想著「我跟了還有六成多的機會活下來，而且平均能賺兩個多 bb」，會漏掉一件事。你現在還有 14bb，可以讓只有 10bb 的小盲先跟 BTN 打光。',
    ],chart:chart('沿用各階段的對手範圍，88 跟注比棄牌平均多賺多少籌碼？',()=>byField(gain),
      '從 4.20bb 到 2.26bb，跟注能賺的籌碼少了快一半。這些數字還沒有計入獎金價值。',null,'bb')},
    {title:'什麼時候開始不想跟？',paragraphs:[
      '回到原解。剩 180 人，88 的跟注和棄牌已經非常接近。剩 160 人，跟注 EV 明顯比較低。剩 152 人，差距又再拉大。',
      '前面的跟注試算能回答「如果不考慮獎金，這些範圍會讓我少賺多少籌碼」。原解還考慮棄牌後的比賽處境，跟注和棄牌兩邊的價值都會變。',
    ],chart:chart('大盲拿 88 跟注相對於棄牌的獎金 EV',()=>byField((_,t)=>edge(t.over,'88')),
      '不能用兩張圖的數字直接相減，一張算 bb，一張算獎金。剩 180 人的微小負值，也不必拿來解讀精確的混合頻率。',null,ev)},
    {title:'自己用勝率計算機驗，還有哪裡會不同？',paragraphs:[
      '先把 BTN 和小盲的範圍都填好，只固定三家的底牌，再從剩下的牌隨機發公牌。接著多做一次，連前面五家的棄牌都一起抽。兩種方式都會排除重複用到同一張牌的情況。',
      '少算前五家的棄牌，兩個階段都會高估 88，分別高估約 0.83bb 和 0.95bb。好在這一手的大方向沒有變，離泡沫越近，跟注平均賺到的籌碼越少。',
    ],chart:chart('只算三家和納入前面五家棄牌後，88 跟注的籌碼收益',
      ()=>ends.flatMap(t=>[[t.left+' 人・只算三家',gain(equity(t,'88','base'))],[t.left+' 人・含棄牌',gain(equity(t,'88'))]]),
      '如果算出來的數字不一樣，先對照是否選到 15bb 的開池、是否扣掉已經放的大盲，再確認有沒有考慮前面棄掉的牌。',null,'bb')},
  ],
  rule:'有短碼跟注的時候，先找出誰能讓你出局，再看會不會有很多牌只能贏邊池。比較不容易出局，跟平均能多賺多少籌碼，可能往兩個不同方向變化。',
  transfer:'如果只看到小盲拿 A7s 從全部跟注變成全部棄牌，能不能推論大盲拿 88 更容易出局？',
  resolution:'不能。少了小盲拿 A7s 跟注，88 少了一種有利的主池對局。但即使輸給小盲，大盲只要贏過 BTN 或跟 BTN 平手，仍能分到邊池。這桌 BTN 反而更常拿 A7s 加到 15bb。把三家的牌一起算，大盲最後更不容易出局。',
};

export const blindOvercall=[over,twoPots,eight];
