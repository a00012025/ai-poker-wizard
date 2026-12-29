import {chart} from '../../lesson-chart.js';
import {handClass} from '../../hand-classes.js';
import {replyEquity} from '../../reply-equity.js';
import {showdownRates} from '../../runout.js';
import {pct} from '../../frequency.js';
import nodes from '../../data.js';
import {dealEquity,percent,rate,scene} from './board-measures.js';
import {answers} from '../turn/turn-responses.js';
import {group} from '../flop/short-report-study.js';

// A single decision with both hero cards fixed. Keep the actual response
// weights (including rare hands), then vary only which rows go to showdown.
function subsetEquity(id,hero,action,keep){
  const {actions,board}=nodes[id];
  const index=actions.findIndex(a=>a.code===action);
  const rows=answers(id,hero).filter(row=>row.freq[index]&&keep(handClass(row.combo)));
  const equities=showdownRates(board,hero,rows.map(r=>r.combo));
  let total=0,points=0;
  for(const [i,row] of rows.entries()){
    const mass=row.reach*row.freq[index];
    total+=mass;
    points+=mass*equities[i];
  }
  return percent(points/total);
}

const six='6s6d',ace='srp80-utg-btn-As7d2c',king='srp80-utg-btn-Ks7d2h';
const third=id=>id+'-vs-R2p35';
const acesExceptTopTwo=h=>h[0]==='A'&&!['A','K','7','2'].includes(h[1]);
const utg={depth:80,pot:'SRP',opener:'UTG',defender:'BTN',role:'oop',family:'aceDry'};
const onBoth=read=>[['A72',ace],['K72',king]].map(([label,id])=>read(label,id));

const sixes=scene('oop_field','sixes',ace,six,[third(ace),king,third(king)],{
  title:'UTG 拿 66，為什麼在較容易讓對手棄牌的 A72 反而常過牌？',
  aim:'分清 66 能讓哪些牌棄牌，哪些較弱的牌會跟注，找出一張高牌怎麼改變兩種好處',
  tags:['80bb','50bb','SRP','UTG','BTN','單 A 彩虹','單 K / Q','口袋對'],
  matchup:utg,replyStudy:{id:third(ace),combo:six},
  focusByNode:{[third(ace)]:'AJs',[third(king)]:'AJs'},
  holding:'6s6d',
  intro:'80bb，UTG 拿 6♠️6🔷 開到 2.3bb，BTN 平跟，兩個盲位都棄牌。底池 7.1bb。翻牌是 A♠️7🔷2☘️，輪到你先動。假設把這張翻牌換成 K♠️7🔷2❤️，還是兩張比 6 大的牌，還是彩虹面。你比較想在哪一張下注？',
  question:'在 A72 上打三分之一底池，對手拿 KQo 棄牌，66 就不怕轉牌發 K 或 Q 了。光看能讓多少牌棄牌，夠不夠決定要在哪一張多打？',
  feedback:'先把 66 蓋住。整個 UTG 範圍在 A72 約有 57% 權益，K72 約 56%。翻開自己的牌，就會發現整體多出來的那一點優勢，很難直接拿來替 66 做決定。',
  sections:[
    {title:'先看 UTG 有多少牌想主動下注',paragraphs:[
      '先看 UTG 整個開池範圍。把它和 BTN 的平跟範圍逐組配對，扣掉撞牌的組合，再按雙方拿各種牌走到翻牌的頻率加權。如果都發到攤牌，UTG 在 A72 平均分到 57.2% 的底池，在 K72 則是 55.7%。A72 的權益稍高，UTG 也會更常下注嗎？',
      'A72 上，UTG 約一半的牌下注。到 K72，變成大約四手有三手下注。固定 6♠️6🔷 再看一次，差距又拉大了。',
      '這裡把所有尺寸都算進去。接下來固定兩張牌面都有用的 2.35bb，6♠️6🔷 在 A72 約 37% 會選這個尺寸，K72 約 72%。研究工具把 66 的六種花色搭配放在同一格，點開花色才能對到這手牌。'
    ],chart:chart('UTG 先下注的頻率',()=>[
      ...onBoth((label,id)=>['全範圍 · '+label,rate(id,'bet')]),
      ...onBoth((label,id)=>['66 · '+label,rate(id,'bet',six)])
    ],'這手 66 在 K72 上的下注頻率，大約是 A72 的兩倍。','raise')},
    {title:'BTN 翻前平跟，有哪些 A 高牌跟著進來？',paragraphs:[
      '假設你坐 BTN，面對最前位開池，拿 AQs 想加注還是跟注？加注可以讓兩個盲位少進來，但 UTG 再加一次，很多原本被 AQ 壓住的 AJ、AT 可能已經棄牌了。',
      '平跟有位置，也保留對手的弱 A。代價是兩個盲位都還沒行動，可能補進來或再加注。這組解裡，連 AKo 都有一半以上平跟。AKs 則全部加注。',
      '所以 A high 牌面雖然對 UTG 有利，BTN 平跟範圍裡還有 AQ、AJ。換到 K high 牌面，AK 依然是頂對，AQ、AJ 卻一起變成沒中對的兩張高牌。'
    ],chart:chart('80bb，BTN 拿到這手牌，面對 UTG 平跟的頻率',()=>['AKs','AKo','AQs','AJs','KQs'].map(h=>
      [h,pct('d80-UTG-BTN-2',a=>a.code==='C',h)]),
      '看 AQ 和 AJ 就好。它們有機會在兩張翻牌都繼續，對 66 的意義卻完全不同。','call')},
    {title:'先算讓兩張高牌棄牌有多少好處',paragraphs:[
      '現在把 6♠️6🔷 拿回來，先從 BTN 的範圍移掉這兩張牌。UTG 打 2.35bb，A72 上大約能讓 31% 的牌棄牌，K72 上只讓 20% 棄牌。回頭找 KQo，A72 上它約 99% 棄牌。K72 上它已經有頂對，每次都繼續。',
      '還得看對方放棄了多少贏牌的機會。把這些棄牌的牌撿回來，假設轉牌、河牌免費發完。A72 上它們對 66 約有 26% 權益，K72 上約 24%。',
      '每一百次下注，把棄牌率乘上這些棄牌原本的權益，兩邊大約是 8.1 和 4.7 份底池。只算讓對手放棄的權益，A72 反而比較多。這只是其中一項好處，還沒把被跟、被加注和過牌之後的打法算進來。'
    ],chart:chart('固定 6♠️6🔷 打 2.35bb，先只看 BTN 棄牌的部分',()=>[
      ...onBoth((label,id)=>[label+' 棄牌率',percent(replyEquity(third(id),six).fold.share)]),
      ...onBoth((label,id)=>[label+' 棄牌範圍的 equity',percent(1-replyEquity(third(id),six).fold.equity)])
    ],'下面兩列的分母只剩會棄牌的組合，權益從 BTN 的角度看。','fold')},
    {title:'跟下來的 AJs，在兩張翻牌分別贏誰？',paragraphs:[
      '想像 BTN 拿 AJs。A72 中了頂對，面對 33% 底池當然可以跟。換成 K72，沒中對也有機會贏 UTG 的 QJ、QT，還可能補到 A 或 J。實際上兩張牌面，這手牌都有九成左右只跟。',
      '把 AJs 的道理擴大一點。從 BTN 的跟注裡挑出帶一張 A 的手牌，先拿掉踢腳是 K、7、2 的組合，這些牌在 K72 已經有對。留下 AQ、AJ、AT、A5 等，剛好是從頂對變成 A 高的那批牌。',
      '在 K72，66 打完被這批牌跟，發到攤牌還有約 74%。換到 A72，對上同一批點數只剩約 8%。這裡每個組合都照實際跟注比重計算，包含各自可以做成的後門牌。',
      'K72 上，66 打 2.35bb 被跟還有約 45% equity，另外約 12% 會被加注。只看跟注的部分，66 已經拿不到一半。小注能讓一些還有機會反超的牌棄掉，也能向較弱的對子收費。把所有回應算回來，打 2.35bb 跟過牌的 EV 只差不到 0.02bb。'
    ],chart:chart('66 被跟以後，假設剩下兩張公共牌免費發完',()=>[
      ...onBoth((label,id)=>[label+' 全部跟注',percent(replyEquity(third(id),six).call.equity)]),
      ...onBoth((label,id)=>[label+' 這批 Ax',subsetEquity(third(id),six,'C',acesExceptTopTwo)])
    ],'在 K72 就算沒打掉兩張高牌，也可能是對方拿 2.35bb 跟注、追你。','call')},
    {title:'試著把這批 Ax 拿掉，差距還在嗎？',paragraphs:[
      '如果主要差別真的來自這批 Ax，先在兩邊的跟注組合裡都刪掉它們。保留其他手牌原本的比重，重新分一次，看看 66 各能贏多少。',
      'A72 少掉一批領先 66 的頂對，66 的權益從 33% 升到 44%。K72 少掉一批落後 66 的高牌，反而從 45% 降到 37%。連高低都交換了。',
      '這個做法可以檢查哪一群牌撐起了跟注後的差距。真的遇到對手翻前把這些 Ax 拿去加注，兩邊的策略都會一起變，不能把刪掉以後的數字當成新的均衡打法。'
    ],chart:chart('同樣只看被跟以後，移除前後 66 的權益',()=>[
      ...onBoth((label,id)=>[label+' 原本',percent(replyEquity(third(id),six).call.equity)]),
      ...onBoth((label,id)=>[label+' 移除後',subsetEquity(third(id),six,'C',h=>!acesExceptTopTwo(h))])
    ],'A72 刪去約 36 組加權跟注，K72 約 30 組。比較的是牌力組成，沒有重算下注頻率。')},
    {title:'看到一張 K，就照 K72 的方式打嗎？',paragraphs:[
      '先把有效籌碼換成 50bb，兩邊翻前還是 2.3bb。單看這手 66，A72 約 55% 下注、K72 約 67% 下注。方向一樣，差距縮小。這時還多了 1.4bb 小注可以選，不能把差別全算在後手變淺。',
      '接著放大到單 A 彩虹和單 K / Q 兩組翻牌。80bb 的兩組平均下注頻率幾乎一樣，50bb 甚至是單 A 彩虹比較常打。後一組還包含 Q high 面，組內的第二、第三張牌和花色也會改變小對子要面對的跟注。',
      '回到牌桌，看到 K72 拿 66，先想對方會不會用 AQ、AJ 跟注這個小注。如果他總把這些牌拿去加注或棄牌，剛才「讓兩張高牌跟注」的理由就弱了。還要另算讓其他牌棄牌的收益，才知道整體要怎麼調整。'
    ],chart:chart('UTG 對 BTN，全範圍在兩組翻牌的平均下注頻率',()=>[50,80].flatMap(depth=>[
      [depth+'bb 單 A 彩虹',group(utg,depth).bet],
      [depth+'bb 單 K / Q',group({...utg,family:'king'},depth).bet]
    ]),'這些是整組牌面的平均，不能拿來預測每一張 A high 或 K high 牌面。','raise')}
  ],
  rule:'小對子想下注保護，先問能讓哪些牌棄牌。再看打不掉的那兩張高牌，現在到底是對方在追你，還是你在追他。',
  transfer:'在 K72 上，這手 66 打 2.35bb，被跟還有約 45% 權益，這樣就能確定下注有價值嗎？',
  resolution:'只看跟注就不到一半，對方還有約 12% 會加注。下注的好處同時來自讓一部分有權益的牌棄牌，以及讓較弱的牌跟注。要比較整條路的 EV，還得看過牌能拿到什麼。這手牌打 2.35bb 和過牌的解算差距不到 0.02bb，可能受收斂誤差影響。'
});

const j97='hj-Jh9d7c',t87='hj-Th8d7c',stab=j97+'-X',answer=stab+'-vs-R2p2';
const kq='KdQd',aq='AdQd';
const byHand=read=>[['KQ',kq],['AQ',aq]].map(([label,h])=>read(label,h));
const missedAce=h=>h[0]==='A'&&!['A','J','9','7'].includes(h[1]);

const kingQueen=scene('ip_field','king-queen',stab,kq,[answer,t87+'-X',j97,t87],{
  title:'兩手牌都有 43% 權益，BTN 為什麼常打 KQ，卻把 AQ check back？',
  aim:'從對手會棄牌的 A 高牌，判斷哪兩張高牌需要靠下注來贏',
  tags:['30bb','20bb','50bb','80bb','SRP','HJ','BTN','雙缺口','單缺口','卡順'],
  matchup:{depth:30,pot:'SRP',opener:'HJ',defender:'BTN',role:'ip',family:'gap2'},
  replyStudy:{id:answer,combo:kq},focusByNode:{[answer]:'A5s'},
  holding:'KdQd',
  intro:'30bb，HJ 開到 2.1bb，你在 BTN 平跟，兩個盲位棄牌。翻牌 J❤️9🔷7☘️，底池 6.7bb，HJ 過牌。你拿 K🔷Q🔷，兩張高牌、一個卡順，還有後門花。把 K 換成 A，變成 A🔷Q🔷，少一個卡順，多了 A 高的攤牌價值。',
  question:'這兩手牌都可以免費看轉牌。如果兩張都發完，分到的底池又差不多，該拿哪一手先打？',
  feedback:'先挑一手真的會因為下注而棄牌的牌。你打 33% 底池，對手拿 A☘️5☘️ 棄牌。這手 A5 棄牌的時候，KQ 和 AQ 到底誰比較開心？',
  sections:[
    {title:'同樣是兩張高牌，先把過牌的機會算進來',paragraphs:[
      'HJ 的開池範圍有 KQ、AQ，BTN 的平跟範圍也有。BTN 面對這個開池尺寸，KQs 全部平跟，AQs 約七成平跟。兩手都能走到這張翻牌。',
      '等到 HJ 過牌，才輪到 BTN。此時拿 K🔷Q🔷，對上 HJ 過牌的牌有約 43.4% 權益。換成 A🔷Q🔷，也有約 43%。但前者約八成下注，後者只有一成多。',
      'KQ 在這裡需要一張 T，就能用 9、T、J、Q、K 做成最大順。AQ 在轉牌還做不出順子。那麼，AQ 的 43% 又是哪裡來的？'
    ],chart:chart('HJ 過牌以後，BTN 的攤牌權益和實際下注頻率',()=>[
      ...byHand((label,h)=>[label+' 權益',percent(dealEquity(stab,h))]),
      ...byHand((label,h)=>[label+' 下注',rate(stab,'bet',h)])
    ],'兩手都是方塊。先保留相同的後門花機會，比較點數的影響。')},
    {title:'都打 2.2bb，有一手比較常讓對方棄牌嗎？',paragraphs:[
      '先把兩手的下注尺寸固定。K🔷Q🔷 在這裡約 54% 打 2.2bb，A🔷Q🔷 約 10%。其他尺寸先放在一旁，現在只看 HJ 怎麼回這注。',
      '扣掉 BTN 拿到的兩張牌，HJ 棄牌率都在三成附近。光從這裡看，很難解釋為什麼兩手牌的下注頻率差這麼多。',
      '換個算法。這些會棄牌的組合如果有機會免費攤牌，BTN 的 AQ 能分到約 60%，KQ 只有約 51%。兩手都讓對手放棄底池，但 AQ 原本比較有機會直接贏下來。'
    ],chart:chart('對手棄牌的機會，以及 BTN 對棄牌的權益',()=>[
      ...byHand((label,h)=>[label+' 讓 HJ 棄牌',percent(replyEquity(answer,h).fold.share)]),
      ...byHand((label,h)=>[label+' 對棄牌',percent(replyEquity(answer,h).fold.equity)])
    ],'下兩列只取 HJ 原本會棄的牌，假設雙方都過牌到攤牌，看 BTN 能分到多少底池。')},
    {title:'同樣是 A 高牌，A5 和 AT 都會棄牌嗎？',paragraphs:[
      'HJ 拿 A☘️5☘️，在 J❤️9🔷7☘️ 上有後門花。先過牌再遇到 2.2bb，他有 99.7% 會棄牌。把 5☘️ 換成 T☘️，一樣有後門花，這次卻有約 96% 跟注。',
      '差別在於一張 8。AT 轉牌就能湊出 7、8、9、T、J，A5 還得連來 6 和 8 才行。想用 KQ 讓 A high 棄牌，這手 AT 不能算進去。',
      '如果轉牌來 T，AT 拿到一對，KQ 剛好做成最大順。所以 HJ 拿 AT 跟注，還有可能在中對的同時，輸給你剛做成的順子。'
    ],chart:chart('HJ 已經過牌，遇到 BTN 打 2.2bb 的回應',()=>[
      ['A☘️5☘️ 棄牌',rate(answer,'F','Ac5c')],['A☘️T☘️ 棄牌',rate(answer,'F','AcTc')],
      ['A☘️5☘️ 跟注',rate(answer,'C','Ac5c')],['A☘️T☘️ 跟注',rate(answer,'C','AcTc')]
    ],'兩手剩下的部分選擇加注。先挑出真的會棄牌的 A 高牌，再看讓它棄牌有多少好處。',['fold','fold','call','call'])},
    {title:'從棄牌裡挑出沒中對的 Ax',paragraphs:[
      '回到 A☘️5☘️。假設兩家都過到底，後面依序發 2♠️、3❤️。KQ 會輸給 A5，AQ 卻能用較大的踢腳贏下來。',
      '所以讓 A5 棄牌，KQ 能提前拿下一個原本可能輸掉的底池。AQ 的好處主要是不用擔心對方補到一對 5 或後門花。',
      '把同樣的問題問遍所有棄牌裡沒中對的 Ax。排除 AA、AJ、A9、A7，依照 HJ 翻前開池、翻牌過牌再棄牌的比例來加總。BTN 拿 KQ，還有約 29 組這種牌可以讓對手棄掉。拿 AQ，自己先擋掉一張 A，只剩約 23 組。'
    ],chart:chart('HJ 用原本會棄的 A 高牌攤牌，BTN 能分多少？',()=>byHand((label,h)=>
      [label,subsetEquity(answer,h,'F',missedAce)]),
      'KQ 對這批牌只有 37% 左右，AQ 卻有約 67%。讓較強的牌棄牌和讓較弱的牌棄牌，價值差在這裡。',null,'%',2)},
    {title:'被跟和被加注，KQ 都還有辦法改善',paragraphs:[
      '到這裡可能會擔心，KQ 讓 A 高牌棄牌，卻讓更強的牌留下來，會不會太吃虧？看一下 HJ 願意跟和願意加注的兩批牌。',
      'HJ 跟注時，KQ 約有 41% 權益，比 AQ 多約 5%。HJ 加注時，KQ 還有約 38%。這裡的卡順有個特別的好處，對手即使已經拿 T8 做成順子，再發一張 T，KQ 還是能超過他。',
      '如果對方提高過牌加注的頻率，先看他多拿哪些牌加。即使知道對上所有加注約有 38%，碰上某個尺寸能不能跟，還要分開看那個尺寸的牌和價格。'
    ],chart:chart('BTN 打 2.2bb，面對兩種回應的攤牌權益',()=>[
      ...byHand((label,h)=>[label+' 被跟',percent(replyEquity(answer,h).call.equity)]),
      ...byHand((label,h)=>[label+' 被加注',percent(replyEquity(answer,h).raise.equity)])
    ],'這裡把加注尺寸合在一起，只用來看對手留下的牌有多強。')},
    {title:'換成 T❤️8🔷7☘️，哪一邊還會打 KQ？',paragraphs:[
      '同樣三張不同花色，牌面也已經容許順子。拿 K🔷Q🔷，這次轉牌只發一張 J 還不夠，接下來還得再來 A 或 9。少掉直接做成最大順的機會，HJ 過牌後，BTN 只剩 14% 下注。',
      '有趣的是，整個 BTN 範圍在這兩張牌面的下注頻率，分別約 52% 和 54%，幾乎沒變。少打的 KQ，可以換成拿到頂對加順子聽牌的 T9，這手原本在 J97 只有中對加一個卡順。',
      '把同一手 K🔷Q🔷 發給 HJ，翻牌第一個行動，在 T87 反而超過八成下注。HJ 過牌後要面對 BTN 的下注，BTN 過牌卻能直接拿到轉牌。兩家連過牌的價值都不同。'
    ],chart:chart('同一手 K🔷Q🔷，輪到自己時的下注頻率',()=>[
      ['BTN · J97',rate(stab,'bet',kq)],['BTN · T87',rate(t87+'-X','bet',kq)],
      ['HJ · J97',rate(j97,'bet',kq)],['HJ · T87',rate(t87,'bet',kq)]
    ],'上面兩列已經看到 HJ 過牌，下面兩列還沒有人行動。分開比較兩張翻牌。','raise')},
    {title:'20bb 時，BTN 還有這手牌可以打嗎？',paragraphs:[
      '回到翻前。20bb HJ 開 2bb，BTN 拿 KQs 在這組解裡全部直接推。如果兩個盲位和 HJ 都棄牌，現在就能拿到盲注、前注和開池籌碼。被跟的時候，KQs 也保留兩張高牌與同花、順子的機會。',
      '30bb 推進去多冒了 10bb 的風險，HJ 只多投入 0.1bb。這時 KQs 改成平跟，才有上面的翻牌決定。到了 80bb，KQs 又有約四分之一改成非全下 3bet，翻前平跟和加注的 EV 只差約 0.001bb。',
      '實戰複習一手平跟後的牌，可以先檢查自己的翻前策略。如果你跟這組 20bb 解一樣，KQs 都拿去推了，練翻後時就要從真的會平跟的牌裡找其他候選。'
    ],chart:chart('面對 HJ 開池，BTN 拿 KQs 翻前只跟的頻率',()=>[20,30,50,80].map(depth=>
      [depth+'bb',pct('d'+depth+'-HJ-BTN-2',a=>a.code==='C','KQs')]),
      '翻前只跟的比例決定這手牌能多常走到翻牌。混合策略之間很小的 EV 差可能來自解算收斂誤差。','call')}
  ],
  rule:'兩張高牌想在有位置時下注，先找一手會因你的下注而棄牌、攤牌又常贏你的牌。再問對方跟下來，你能靠哪張轉牌反超。',
  transfer:'如果 HJ 在 J97 過牌後，連 A5、A4 這些小踢腳的 A 高牌都常跟注，打 KQ 的好處會怎麼變？',
  resolution:'KQ 少了一批能立刻讓較強牌棄牌的機會，AQ 反而有機會讓踢腳較小的 A 高牌跟注。接著要看轉牌哪些牌還能打第二槍。這個調整方向只針對多跟的組合，沒有假設對手其他回應也跟著改變。'
});

export function openerButtonLessons(){
  return [sixes,kingQueen];
}
