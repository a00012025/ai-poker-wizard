import {sizes,range,count,round,equity,firstBets,portion} from './short-report-study.js';
import {spot,lesson,step,river,shovePrice,shoveCall,lastBet,delayedBet} from './ring-single-study.js';
import {rankDraws} from '../../postcombo.js';
import {madeCategory} from '../../runout.js';
import {raiseNow} from './ring-single-raise.js';

const queenHigh=spot(35,'BTN','SB','king','ip','matched');
const queenBoards=['Qh6d3c','Qh9c6d'];
const pairs=['8d8h','7d7h'];
const openEnded=(b,r)=>rankDraws(b,r.hand).next.length>=2;
const jamDraws=(h,t)=>shoveCall(queenHigh,'SB',queenBoards[1],h,4.5,
  r=>r.category>=2?1:openEnded(queenBoards[1],r)?t:0);

export const eightOrSeven=lesson('eight-or-seven',queenHigh,'JTo','88',['雙肚洞','過牌全下','阻擋牌'],{
  lead:{board:queenBoards[1]},holding:pairs[0],
  title:'Q96 被過牌全下，88 擋住更多半詐唬，怎麼還比 77 想跟？',
  intro:'35bb，棄牌到 BTN，你拿 8🔷8❤️ 開到 2.2bb，小盲平跟，大盲棄牌。底池 6.4bb，翻出 Q❤️9☘️6🔷。小盲過牌，你打 4.5bb，他推完 32.8bb。',
  question:'如果他會拿 JT、T8 和 87 推，拿兩張 8 會同時擋到後兩手。換成 7🔷7❤️，留下所有 T8，跟注會不會好一點？',
  feedback:'先別把聽順的牌全當成你穩贏的詐唬。那手你完全沒擋到的 JT，對上哪一副口袋對還是領先的？',
  sections:[
    step('把 9☘️ 換成 3☘️，先看你會怎麼打',[
      '小盲過牌之後，只有一張 K 或 Q 的這一家族，BTN 平均約 54% 下注。Q❤️6🔷3☘️ 約 86%，多半打小注。換成 Q❤️9☘️6🔷，只有約 42% 打，超過四成底池的比例卻高了許多。',
      'Q96 還要等小盲先過牌。他自己約 12% 先打，從翻牌發出來算，BTN 真正打出第一注的機會只有約 37%。'
    ],'小盲過牌後，BTN 有多少牌會打到題目的大注這一欄？',()=>sizes(queenHigh,'Q63','Q96'),
    '這些是整段範圍的選擇。接下來把你已經打出的 4.5bb 留在底池裡，只問面對全下該怎麼辦。','%','raise'),
    step('小盲拿 JTs 在翻前就推了，JTo 卻有近一半平跟',[
      'Q63 上，能靠兩個不同點數直接成順的只有 54。BTN 有四組同花的 54，小盲一組都沒有。Q96 上則換成三手。JT 等 K 或 8，87 等 T 或 5，T8 靠 7 和 J 兩個肚洞。',
      '小盲拿 T8s 和 87s 都平跟。十二組不同花 JT 各跟 47%，又有 5.64 組。那四組 JTs 翻前都已全下，一組都不能再加。'
    ],'還不扣底牌，兩家有幾組兩對以上、幾組能靠兩個點數成順？',
    ()=>queenBoards.flatMap((b,i)=>[r=>r.category>=2,r=>openEnded(b,r)].flatMap((keep,j)=>
      ['BTN','SB'].map(s=>[(i?'Q96 ':'Q63 ')+s+(j?' 聽順':' 兩對以上'),count(range(queenHigh,s,b),keep)]))),
    '小盲的 QQ、99 和 66 翻前不是加注就是全下。Q96 上他的兩對以上只剩 Q9s 和 Q6s。',' 組'),
    step('兩手都沒有擋到那 2.97 組兩對',[
      '練習讓小盲全部過牌，拿兩對都推，三種聽順各推一半，其他牌都不推。先看哪幾組牌能走到翻牌，再把聽順乘上一半。',
      '你拿 88，T8s 和 87s 各剩兩組。他能推的聽順有 4.82 組。改拿 77，T8s 多回來兩組，能推的聽順就有 5.82 組。'
    ],'Q96 先把你手裡的牌扣掉，還沒決定要推幾成之前，小盲每一類有幾組？',
    ()=>pairs.flatMap((h,i)=>{
      const rows=range(queenHigh,'SB',queenBoards[1],h);
      return ['兩對','JTo','T8s','87s'].map((k,j)=>[(i?'77 ':'88 ')+k,count(rows,r=>j?r.hand===k:r.category===2)]);
    }),
    '到這裡確實是 77 留下比較多半詐唬。接著把轉河也發完，看看留下來的每一組值多少。',' 組'),
    step('拿 77，你連不同花的 JT 都打不過',[
      '他手裡有 JT，轉牌發 J、T 都能超過你的口袋對。再算成順的牌，對 77 有四張 K、四張 8。換成 88，K 還有四張，8 卻只剩兩張，而且兩張都讓你同時中暗三條。',
      '算進所有轉河，你拿 88 對 JT 約 56%，拿 77 只剩約 47%。即使他推的牌只有那三種聽順，77 也只能分到約 51%。'
    ],'對手只有 JT、只有三種聽順，或照題目連兩對都推，兩手各有多少權益？',
    ()=>[...pairs.flatMap((h,i)=>[
      ['對 JT',equity(queenHigh,'SB',queenBoards[1],h,r=>r.hand==='JTo')],
      ['對所有聽順',equity(queenHigh,'SB',queenBoards[1],h,r=>openEnded(queenBoards[1],r))],
      ['合併後',round(100*jamDraws(h,.5).equity)]
    ].map(([s,x])=>[(i?'77 ':'88 ')+s,x])),['跟注門檻',shovePrice(queenHigh,4.5)]],
    '補 28.3bb，最後共 72bb，得有約 39.31%。你拿 88 有約 41%，改拿 77 卻不到 38%。'),
    step('如果他每次聽順都推，77 還要棄嗎？',[
      '剛才聽順各推一半，88 跟一次多賺約 1.26bb，77 跟一次少賺約 1.20bb。把聽順全推進來，77 跟注還能多賺約 2.68bb。',
      '反過來，若他只有兩對才推，連 88 跟注都要少賺約 19bb。這也解釋了為什麼不能光憑桌上的牌連得起來，就認定他一定有足夠的半詐唬。'
    ],'小盲拿三種聽順推多少，跟注比棄牌多賺多少？',
    ()=>pairs.flatMap((h,i)=>[0,.5,1].map((t,j)=>[(i?'77 ':'88 ')+['都不推','推一半','都推'][j],
      round(jamDraws(h,t).gain,3)])),
    '這裡只改小盲拿聽順全下的比例。若他會先領打某幾手，還要從過牌的牌裡扣掉。','bb'),
    river(['BTN','SB'],'Qh9c6d8c',pairs[0],['JsTc','Ts8s','8s7s','Qs9s','Qc6c'],'9d',
      '轉 8☘️，碰到 J♠️T☘️，你有幾張河牌能贏？',[
        '他已經有 Q 高順，你的暗三條還能靠三張 Q、三張 9、三張 6 做葫蘆。再加最後的 8♠️ 做四條，四十四張裡有十張。',
        '若他拿 T♠️8♠️，這張 8☘️ 只讓他中一對。他還得等四張 7 或四張 J，其他三十六張都是你贏。'
      ],'你擋到的兩張 8 能讓對方少兩張成順的牌。沒擋住的那兩張，還給你一次追葫蘆或四條的機會。')
  ],
  rule:'抓半詐唬時，先扣掉你擋住的組合，再分別算剩下的聽牌能贏你幾次。碰到兩張高牌兼聽順，還要數手裡的口袋對擋住幾張能讓他成順的牌。',
  transfer:'同樣轉 8☘️，他拿 Q☘️6☘️ 只有兩對。河牌出 6，他能贏嗎？四十四張裡他到底贏幾張？',
  resolution:'出 6 是你的 8 滿 6 贏他的 6 滿 Q。他要靠兩張 Q 做更大葫蘆，或九張梅花做同花，合計十一張。'
});

const broadRun=spot(40,'BTN','SB','run','oop','matched');
const bigCards=['KdQhJh','QhJhTd'];
const spadePair='QsJs';
const isQJ=r=>r.hand.startsWith('QJ');
const otherPairs=r=>r.category===2&&!isQJ(r);
function facingTen(h){
  const base=r=>r.category>=3||isQJ(r);
  const choices=[base,r=>base(r)||r.hand.startsWith('QT'),r=>base(r)||r.hand.startsWith('JT'),r=>r.category>=2];
  return [...choices.map((keep,i)=>[['都不加','加 QT','加 JT','兩手都加'][i],equity(broadRun,'BTN',bigCards[1],h,keep)]),
    ['跟注門檻',round(100*(10-2)/(6.6+2*10))]];
}

export const lowerTwo=lesson('lower-two',broadRun,'QJs','JTo',['領打','兩對','後門花'],{
  lead:{board:bigCards[0]},holding:spadePair,
  title:'小盲拿 QJ 領打，KQJ 和 QJT 哪一桌更怕被加注？',
  intro:'40bb，前面都棄到 BTN，他開到 2.3bb。你在小盲拿 Q♠️J♠️ 平跟，大盲棄牌。底池 6.6bb，翻出 K🔷Q❤️J❤️。你先打 2bb，BTN 加到 10bb。',
  question:'把 K🔷 換成 T🔷，他又多了十六組順子。現在同樣補 8bb，你反而可能願意跟。哪十二組牌能幫得上忙？',
  feedback:'先數兩邊的順子，再把 BTN 能拿來加注、又和你不同的兩對挑出來。KQJ 上它們都贏你，換成 QJT，這十二組全都落後。',
  sections:[
    step('小盲在 KQJ 常領打，在 QJT 卻很少先打',[
      '三張連在一起的翻牌，小盲平均約 14% 領打。K🔷Q❤️J❤️ 有一半先打，Q❤️J❤️T🔷 卻只剩約 4%。這兩張翻牌，領打的錢都不超過四成底池。',
      '如果你過牌，BTN 在兩張牌面的下注率約 44% 和 48%。從剛翻牌算，因為你在 KQJ 常搶先打，他實際打出第一注的次數只剩另一桌的一半左右。'
    ],'各發一百次翻牌，小盲和 BTN 分別先打幾次？',()=>firstBets(broadRun),
    '這裡先看整段範圍。要不要拿兩對繼續放錢，得先知道對方加注的牌裡，你能贏哪幾手。',' 次','raise'),
    step('KQJ 上能平跟進來的 A 高順，換到 QJT 就沒了',[
      'KQJ 的最大順是 AT。小盲拿同花 AT 都在翻前加注，不同花 AT 卻有 73% 平跟，留下 8.76 組。再加 3.38 組同花 T9，小盲有 12.14 組順子。',
      'QJT 的最大順換成 AK，小盲一組都不平跟。剩下的 K9 和 98 各有四組同花。BTN 開池卻連不同花的 98 也開，所以手裡的順子從三十二組多到四十八組。'
    ],'先不扣你的底牌，順子各占翻牌範圍多少？',
    ()=>bigCards.flatMap((b,i)=>['BTN','SB'].map(s=>[(i?'QJT ':'KQJ ')+s,
      portion(range(broadRun,s,b),r=>r.category===4)])),
    '小盲有順子的比例從約 8.47% 降到 5.56%，BTN 剛好往另一邊走。你拿的 QJ 沒擋到其中任何一組。'),
    step('現在扣掉黑桃 QJ，只剩十二組和你不一樣的兩對',[
      'KQJ 上，三張 K 配兩張 Q，是六組 KQ。同理還有六組 KJ。都比你大。換到 QJT，這十二組變成 QT 和 JT，都是你贏。',
      '對手還能拿四組 QJ 和你同樣大，以及五組暗三條。讓他把所有兩對以上都加到 10bb，跟注後一路過牌到攤牌。'
    ],'Q♠️J♠️ 遇到 BTN 各類加注的權益，最後一欄把所有兩對以上一起算',
    ()=>bigCards.flatMap((b,i)=>[r=>r.category>=3,isQJ,otherPairs,r=>r.category>=2].map((f,j)=>[
      (i?'QJT ':'KQJ ')+['暗三條以上','對 QJ','其他兩對','全部'][j],equity(broadRun,'BTN',b,spadePair,f)
    ])),
    '對這十二組兩對，KQJ 只分得到約 10%，QJT 卻有約 88%。合起來看，順子更多的 QJT，你反而有約 32%。'),
    step('少了 QT 或少了 JT，黑桃 QJ 都得棄',[
      '你已經打了 2bb，現在補 8bb，跟完共 26.6bb，約需 30.08%。KQJ 對兩對以上只有約 17%，連門檻都碰不到。QJT 則可以跟。',
      '試著讓對手只拿頂兩對 QJ 和更好的牌加注。QJT 上你的權益掉到約 20%。把 QT 加回來，還不到 27%。換成只加回 JT 也一樣。'
    ],'QJT 固定 QJ、暗三條和順子都加注，QT 與 JT 要留下幾種，黑桃 QJ 才能跟？',
    ()=>facingTen(spadePair),
    '題目沒放半詐唬。即使對手完全不詐唬，光看他拿兩對加注到多小，你也可能改變決定。'),
    step('如果拿的是 Q🔷J🔷，對方只多加 QT 就夠了',[
      '桌上有 T🔷，連續兩張方塊能讓你成花。對手也拿 QJ 時，原本只有他可能拿兩張方塊。改拿兩張方塊，四種 QJ 都沒有後門花，換你有。',
      '把這個差別帶回整個加注範圍。只多加 QT，你有約 30.22%。只多加 JT，約 30.29%。兩次的權益都只略高於跟注門檻。'
    ],'QJT 只換你手裡的花色，再算一次方塊 QJ 能分多少',
    ()=>facingTen('QdJd'),
    '假如跟完還要面對轉牌下注，後門花未必能看完兩張。這裡算出來的小優勢，不代表下一注也跟得起。'),
    river(['SB','BTN'],'QhJhTdJd',spadePair,['AhKh','QcTc','JcTc','QcJc','ThTc','QcQd'],'Ts',
      '拿回黑桃 QJ，轉 J🔷 做成葫蘆，最大順還能贏你嗎？',[
        '對 A❤️K❤️，河牌只有 T❤️ 能做出 A 高同花順。對 Q☘️Q🔷 卻恰好倒過來，他已經有 Q 滿 J，你只能靠最後一張 J 做四條。',
        '換成 J☘️T☘️，他也有葫蘆，卻一張都救不回來。就算又發 T，他還是以三張 J 為主，比另外一對時，你的 Q 大過他的 T。'
      ],'翻牌願不願意拿 JT 加注，能決定你有沒有機會跟到這張轉牌。轉出 J 後，這手 JT 已經輸定了。')
  ],
  rule:'同一手兩對遇到加注，先列出更小的兩對，再問對手肯不肯拿它們加注。只差一兩組就會改選時，花色有沒有後門花也得重算。',
  transfer:'同樣 QJT 轉 J🔷，他拿 Q☘️T☘️，圖上你有 98.86%。少的那一點是他能贏一張嗎？',
  resolution:'他沒有一張能贏。最後一張 Q 上桌，你們都能做出 Q 滿 J，平分一次。其餘四十三張都是你贏，所以能分到四十三份半。'
});

const kings=spot(100,'BTN','SB','pairHigh','ip','matched');
const kingBoards=['AhKdKc','KdKc7h'];
const kingName=i=>i?'KK7 ':'AKK ';
const quads='KsKh';
const pocket=r=>r.hand[0]===r.hand[1];
const betQuads=b=>lastBet(kings,'SB',b,quads,5,r=>r.category>=2);
const waitQuads=(b,foldPairs=[])=>delayedBet(kings,'SB',b,quads,5,(r,t)=>{
  const category=madeCategory(t,r.combo);
  if(category>=3)return true;
  // Both remaining kings are in BTN's hand. A second board pair closes
  // the action for all holdings below trips, including pocket pairs.
  return category===2&&!b.includes(t[6])&&!foldPairs.includes(r.hand);
});

export const quadsWait=lesson('quads-wait',kings,'33','KK',['四條','check back','價值下注'],{
  lead:{board:kingBoards[0]},holding:quads,
  title:'拿四條 K 要等一張嗎？小盲的 22 和 33 就能讓你改變主意',
  intro:'100bb，棄牌到 BTN，你拿 K♠️K❤️ 開到 2.3bb，小盲平跟，大盲棄牌。底池 6.6bb，翻出 A❤️K🔷K☘️。小盲過牌。',
  question:'如果你只能打一次 5bb，現在打，還是等轉牌再打？把 A❤️ 換成 7❤️，還是四條 K，你會選同一街嗎？',
  feedback:'你已經把 K 拿光了。多給他一張牌，確實有機會讓原本沒中的牌多跟一注。也有些牌現在肯跟，等一張就不跟了。',
  sections:[
    step('AKK 和 KK7，BTN 下小注的比例差了 30%',[
      '公對是高牌時，小盲過牌之後，BTN 平均約 49% 下注。A❤️K🔷K☘️ 只有約 29%，K🔷K☘️7❤️ 卻約 65%。兩張翻牌小盲自己先打的比例都不到 1%。',
      '如果這手你想打 5bb，已經超過四成底池。這一欄的差距就小多了，只差約 5%。'
    ],'小盲過牌後，BTN 的小注和較大下注各占多少？',()=>sizes(kings,'AKK','KK7'),
    '四條在這兩張翻牌都只剩一種花色。想知道這一組怎麼多賺一注，先把小盲有三條 K 的可能全部拿掉。','%','raise'),
    step('小盲有三十多組口袋對，翻出 A 之後你還能找誰跟？',[
      '小盲拿 AA 全部在翻前加注。拿 22 到 55 都平跟，光這四手已有二十四組。77 則約 35% 平跟，AKK 有 2.1 組，KK7 還有 1.05 組葫蘆。',
      '讓小盲所有牌都過牌，拿兩對以上跟 5bb，從不加注。除了口袋對，AKK 可以找有 A 的牌跟，KK7 則只能找有 7 的牌。'
    ],'扣掉你手裡的兩張 K，小盲翻牌有幾組願意跟？',
    ()=>kingBoards.flatMap((b,i)=>{
      const rows=range(kings,'SB',b,quads);
      return [[kingName(i)+'口袋對',count(rows,pocket)],
        [kingName(i)+(i?'單張 7':'單張 A'),count(rows,r=>!pocket(r)&&r.category>=2)]];
    }),
    '只有一張 A 的牌比只有一張 7 多了二十四組以上。你現在就打，兩桌被跟的機會已經差很多。',' 組'),
    step('先發 A 再發 7，和先發 7 再發 A',[
      '換你 check back，小盲轉牌還過牌。如果桌上只有一對 K，他仍拿兩對以上跟 5bb。若公共牌有兩對，就得湊到三條以上才跟，手裡還是小對子就全部棄牌。',
      'AKK 轉 7❤️ 或 KK7 轉 A❤️，現在都是同樣四張牌。小盲從翻牌到轉牌都沒有棄過任何牌，兩次都剩 144.03 組，當中 85.29 組會跟。'
    ],'現在就打和等到指定轉牌再打，小盲會跟幾成？',
    ()=>kingBoards.flatMap((b,i)=>{
      const x=waitQuads(b);
      return [[kingName(i)+'翻牌',betQuads(b).frequency],...[i?'7s':'As',i?'Ah':'7h','Qs'].map((c,j)=>[
        kingName(i)+'轉 '+[(i?'7♠️':'A♠️'),(i?'A❤️':'7❤️'),'Q♠️'][j],x.cards.find(y=>y.card===c).frequency
      ])];
    }),
    '同樣等到約 59% 的跟注，AKK 原本就有約 51%，KK7 原本卻只有約 32%。要是轉牌又配到桌上的單張，兩次都少了許多跟注。','%','call'),
    step('等一張平均能多賺多少？',[
      '不只看剛才三張。每一組小盲底牌都有四十五張轉牌可發。按每組牌能走到這裡的比重，逐張算打 5bb 和過牌的差距。跟了就發完，不再下注。',
      '兩張翻牌都是每一張轉牌都值得打。AKK 若留下這一注，平均比現在打多賺約 0.32bb。KK7 也能多賺約 0.38bb。'
    ],'跟一路過牌到攤牌比，在翻牌或轉牌打唯一的一注，各能多賺多少？',
    ()=>kingBoards.flatMap((b,i)=>[[kingName(i)+'翻牌',betQuads(b).gain],[kingName(i)+'轉牌',waitQuads(b).gain]]),
    '這個估算的前提是小盲轉牌仍然願意用 22 跟注。要是他看著桌上多出一張高牌，開始捨不得跟呢？','bb'),
    step('如果 22 和 33 不跟轉牌，AKK 適合先打，KK7 還能慢打',[
      '假設拿 22，翻牌願跟。等到轉牌，如果他還只有兩對就不跟，中了葫蘆照跟。再讓 33 也這樣打。現在 AKK 等一張只多賺約 2.49bb，低過先打的約 2.53bb。',
      'KK7 等一張仍有約 1.63bb，略高於先打的約 1.60bb。要到連 44 也這樣棄，兩桌才都想提早打。'
    ],'改變小盲拿小對子的跟注條件，等到轉牌才打還能比直接攤牌多賺多少？',
    ()=>kingBoards.flatMap((b,i)=>[['22'],['22','33'],['22','33','44']].map((r,j)=>[
      kingName(i)+['棄 22','棄到 33','棄到 44'][j],waitQuads(b,r).gain
    ])),
    '小盲棄到 33，兩桌選擇提早或延後的差距都不到 0.04bb。真能打兩街或小盲自己會下注時，要連多打的那一注一起算。','bb'),
    river(['BTN','SB'],'AhKdKcQd',quads,['AdTd','Ac9c','JdTd','QhJs','7c7d'],'9d',
      '回到 AKK，轉 Q🔷，對手拿哪一手有兩張牌能贏四條？',[
        'J🔷T🔷 翻牌只有公對，過牌白看了一張，現在有 A 高順，也有四張連著的方塊。河牌來 A🔷 或 9🔷 都能做同花順。',
        'A🔷T🔷 原本就肯跟，現在也有四張方塊，但只剩 J🔷 能做同花順。河牌再來一張 A，他只有 A 滿 K，仍然贏不了你。'
      ],'小盲拿 JTs 只有 7% 平跟。留他到這張轉牌，光 J🔷T🔷 就多 0.07 組願意跟的順子，也得偶爾讓他發到能贏你的那兩張牌。')
  ],
  rule:'拿很難被反超的牌，先數現在肯跟的口袋對，再挑幾張能讓高牌跟進來的轉牌。若等一張只能多賺一點，試著拿掉最小的兩副口袋對，看看還值不值得等。',
  transfer:'在 A❤️K🔷K☘️ 上，A🔷T🔷 原本也能靠兩張 A 贏。為什麼到了圖裡的轉牌，這條路就沒了？',
  resolution:'翻牌還能連發 A♠️、A☘️，做出四條 A。Q🔷 已經占去其中一街，河牌只剩一張，這手就只能靠同花順反超。'
});

const rareFlat=spot(14,'BTN','SB','run','oop','matched');
const aceOrJack=['AhKdQc','KdQcJh'];
const jackTen=['JsTc','JdTc','JsTh'];
const jtFlop=aceOrJack[1];
const betsTwo=r=>r.category>=1||r.hand.includes('T');
const jtName=['兩對以上','再加 K','再加 AA','再加 Q'];
function pushJackTen(h,i){
  return raiseNow(rareFlat,'BTN',jtFlop,h,2,12,r=>{
    if(r.category>=2||i>=1&&r.hand.includes('K')||i>=2&&r.hand==='AA'||i>=3&&r.hand.includes('Q'))return 'call';
    return 'fold';
  },betsTwo);
}

export const rareJackTen=lesson('rare-jack-ten',rareFlat,'JTo','T9o',['過牌全下','雙頭順','翻前範圍'],{
  lead:{board:jtFlop},holding:jackTen[0],
  title:'14bb 小盲拿不同花 JT 平跟，KQJ 上要推完 12bb 嗎？',
  intro:'14bb，棄牌到 BTN，他開到 2bb，你在小盲拿 J♠️T☘️ 平跟，大盲棄牌。底池 6bb，翻出 K🔷Q☘️J❤️。你過牌，BTN 打 2bb。',
  question:'你有一對和雙頭順，還擋到兩種已經成順的牌。如果你推，他會拿一對 K 跟。再加上 AA，能讓你改成只跟嗎？',
  feedback:'這桌的小盲只有約 0.47% 平跟，拿 JTo 也只有約 2.5% 跟。先弄清楚這麼少見的一次平跟，能帶來哪些 BTN 反而沒有的牌。',
  sections:[
    step('AKQ 常由小盲先打，KQJ 換成 BTN',[
      '三張連在一起的翻牌，小盲平均約 13% 領打。A❤️K🔷Q☘️ 卻有約 71% 先打，全是小注。換成 K🔷Q☘️J❤️，報表顯示小盲領打率為 0%。',
      'AKQ 就算你過牌，BTN 也只約 45% 下注。兩個動作連起來，翻牌發一百次，只有約十三次會等到他打。KQJ 則約六十九次。'
    ],'兩張翻牌各發一百次，小盲和 BTN 各打幾次第一注？',()=>firstBets(rareFlat),
    '先別急著照這個頻率打。你手上這副不同花 JT，正是兩張翻牌差別最大的一手。',' 次','raise'),
    step('AKQ 上，0.30 組就是全桌的順子',[
      'BTN 拿 JT，無論同花或不同花都直接全下，開到 2bb 的範圍裡一組也沒有。小盲十二組不同花 JT 各約 2.5% 平跟，折合 0.30 組。看似很少，AKQ 上小盲總共也只有約 5.01 組。',
      'KQJ 的順子換成 AT 和 T9。小盲這次全沒有。BTN 卻把四組 ATs 都開到 2bb，十二組 T9o 有 76% 也開到 2bb，合計 13.12 組。'
    ],'只扣公牌，走這條翻前路線的兩家各有幾組順子？',
    ()=>aceOrJack.flatMap((b,i)=>['BTN','SB'].map(s=>[(i?'KQJ ':'AKQ ')+s,
      count(range(rareFlat,s,b),r=>r.category===4)])),
    'JTo 在小盲平跟和棄牌的 EV，顯示到小數第三位都是 0bb。這篇只拿已經跟進來的那一次練習。',' 組'),
    step('你拿著 T☘️，對手的順子從 13.12 組減到 9.84 組',[
      'KQJ 上，A☘️T☘️ 沒了。T☘️ 能搭的三種不同花 9 也沒了，各乘 76%，少 2.28 組。剩三組 ATs 和 6.84 組 T9o。',
      '如果還不看他的下注，兩次拿著 J♠️T☘️，AKQ 對整段開池範圍能分約九成，KQJ 只能分一半。只看兩對以上，後一次還不到 21%。'
    ],'你的 JT 對 BTN 開到 2bb 的所有牌，以及其中的兩對以上，各有多少權益？',
    ()=>aceOrJack.flatMap((b,i)=>[null,r=>r.category>=2].map((f,j)=>[
      (i?'KQJ ':'AKQ ')+(j?'兩對以上':'全部'),equity(rareFlat,'BTN',b,jackTen[0],f)
    ])),
    '你雖然聽 A 或 9，碰到原本就有 T 的順子，補中往往也只能平分。'),
    step('讓對手拿一對以上或有 T 的牌打 2bb',[
      '以下都在 KQJ 練習。照這個假設，扣掉你的牌，BTN 有約 115.90 組會打。你跟 2bb 就攤牌，或推完 12bb 讓他選擇。兩人打光，最後共 30bb。',
      '先讓他拿兩對以上才跟。再依次放進一對 K、AA，最後加上一對 Q。每次都保留前面已經願意跟的牌。'
    ],'你推 12bb，BTN 打了 2bb 的牌有幾成會跟？被跟之後你還能分多少？',
    ()=>jtName.flatMap((name,i)=>{
      const x=pushJackTen(jackTen[0],i);
      return [[name+' 跟注',x.call],[name+' 權益',x.callEq]];
    }),
    '他連一對 Q 都跟，你被跟時的權益反而最高。可是原本約八成會棄的牌，現在只剩約四分之一。','%',['call',null,'call',null,'call',null,'call',null]),
    step('加進六組 AA，兩個選項都約 2.524bb',[
      '你只跟，對他打 2bb 的牌有約 45.24% 權益。跟完底池 10bb，乘上權益再扣 2bb，比棄牌多約 2.524bb。',
      '你推，他棄就拿走 8bb。他跟就用 30bb 乘上被跟時的權益，再扣你推的 12bb。他拿一對 K 也跟，你推還比只跟多約 0.57bb。連 AA 也跟，這點好處剛好用完。'
    ],'從小盲面對 2bb 算起，比直接棄牌多賺多少？第一列只跟，後四列都推',
    ()=>[['只跟',pushJackTen(jackTen[0],0).flat],...jtName.map((name,i)=>[name,pushJackTen(jackTen[0],i).raise])],
    'AA 沒有擋到你要的 9，卻拿走兩張 A。你對 AA 只有約 29.8%。他原本打了會棄，現在改跟，影響就很大。','bb'),
    step('把 J♠️ 換成 J🔷，多了哪一組跟注？',[
      '固定他拿兩對以上、一對 K 和 AA 跟。把 J♠️ 換成 J🔷，BTN 多回來一組會跟的 K♠️J♠️，K🔷 卻在桌上，沒有另一組能扣。推比只跟少賺約 0.04bb。',
      '改拿 J♠️T❤️，放回 T☘️。桌上是 Q☘️，T☘️ 能搭三張不同花 Q，T❤️ 只能搭兩張。多出來的那一種 QTo 翻前有 34.5% 開到 2bb，這裡會打了再棄。'
    ],'讓 AA 也跟，三手不同花 JT 各自只跟和過牌全下的 EV',
    ()=>jackTen.flatMap((h,i)=>{
      const x=pushJackTen(h,2),label=['J♠️T☘️','J🔷T☘️','J♠️T❤️'][i];
      return [[label+' 跟',x.flat],[label+' 推',x.raise]];
    }),
    '後一手推又稍好一點。遇到這麼小的差距，先問自己真能確定對手一對 Q 全棄、AA 全跟嗎？','bb'),
    river(['SB','BTN'],'KdQcJh9c',jackTen[0],['AsTs','Td9s','KsQs','AcAh','QdQh','Ks9d'],'Td',
      '轉 9☘️，明明已經成順，為什麼碰到 A♠️T♠️ 只剩 3.41%？',[
        '你是 K 高順，他是 A 高順。河牌只有三張 A 能讓你分一半。三次平分只值一份半，除以四十四，就是約 3.41%。碰到 T🔷9♠️，四十四張都平分。',
        '再試 A☘️A❤️。他拿兩張 A，這時卻沒有一張河牌能做出四條或葫蘆。還剩三張 T 能讓他湊成 A 高順，其餘四十一張你贏。'
      ],'補中 9 之後，AA 能贏你三次。輪到你追最大的順子，同樣只剩三張有用，卻一次都不能獨贏。')
  ],
  rule:'短碼拿一對兼雙頭順過牌全下，先扣掉翻前已經全下的牌。再把會打了棄牌的一對分成幾手，逐手加回跟注範圍。被跟時能多分一點，未必抵得過原本能直接拿下的底池。',
  transfer:'同樣轉 9☘️，碰到 K♠️Q♠️，河牌發 T 怎麼會平分，碰到 AA 又會輸？',
  resolution:'河牌 T 讓桌上五張自己成為 K 高順。KQ 沒有 A，只能跟你用同樣五張。AA 能拿一張 A 替掉桌上的 9，做出 A 高順。'
});
