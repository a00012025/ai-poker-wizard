import {firstBets,range,count,round,equity,sizes} from './short-report-study.js';
import {raiseNow} from './ring-single-raise.js';
import {spot,lesson,step,river,lastBet} from './ring-single-study.js';
import {secondShot} from './ring-single-barrel.js';
import {rankDraws} from '../../postcombo.js';
import {madeCategory} from '../../runout.js';

const lowCards=spot(40,'LJ','CO','small','ip','matched');
const lowBoards=['9d8h2h','8h3d2h'];
const aceKing='AsKd';
const hearts=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const continueLow=(r,b)=>r.category>=1||hearts(r)||rankDraws(b,r.hand).next.length>0;
const betLow=b=>lastBet(lowCards,'LJ',b,aceKing,2.3,continueLow);
const lowName=i=>i?'832 ':'982 ';

// After two flop checks, a pair on the board alone does not qualify.
// Each board starts unpaired, so the turn can make at most one board pair.
const probe=(b,wider)=>secondShot(lowCards,'LJ',b,aceKing,0,()=>true,5,(r,t)=>{
  if(hearts(r)||wider&&/^(KQ|KJ|QJ)/.test(r.hand))return true;
  const boardPair=b.includes(t[6]);
  return madeCategory(t,r.combo)>(boardPair?1:0);
});

export const freeRiver=lesson('free-river',lowCards,'AKo','JTo',['兩張高牌','check back','轉牌下注'],{
  lead:{board:lowBoards[0]},holding:aceKing,
  title:'AK 打小注少賺 0.045bb，為什麼還要打？',
  intro:'40bb，前兩家棄牌，LJ 開到 2.3bb，HJ 棄。你在 CO 拿 A♠️K🔷 平跟，後面都棄。底池 7.1bb，翻出 9🔷8❤️2❤️，LJ 過牌。',
  question:'你打 2.3bb，很多比你差的高牌會棄。既然現在手上還有攤牌價值，為什麼不 check back？',
  feedback:'先說清楚過牌能換來什麼。你能免費看轉牌。至於能不能免費看河牌，還要等 LJ 再做一次決定。',
  sections:[
    step('翻牌各發一百次，CO 先下注的次數怎麼差了約二十次？',[
      '這一類低張翻牌，LJ 過牌後你平均打約 60%。9🔷8❤️2❤️ 約 54%，換成 8❤️3🔷2❤️ 約 62%。小注各占全部機會約 50% 和 60%。',
      '你得先等到 LJ 過牌。982 他約 55% 過牌，乘上你拿到機會後的 54%，每一百次翻牌約有 30 次是你先下注。832 他卻有約 82% 過牌，乘以 62%，你能先打約 51 次。',
      '現在只看你拿 AKo 的情況。翻前約 41% 平跟，另外約 59% 加到 6.9bb。先保留平跟的部分，接著看翻牌打小注能讓誰棄牌。'
    ],'翻牌各發一百次，LJ 和 CO 誰有機會打出第一注？',()=>firstBets(lowCards),
    '兩張牌面各從一百次翻牌算起，CO 在 982 先打約 30 次，832 約 51 次。兩家都過牌的次數沒有畫出來。',' 次','raise'),
    step('QJ、QT 和 JT，碰上 982 都還能跟',[
      '做個練習，讓 LJ 拿每手牌過牌的比例相同，先保留原來的開池範圍。假設你打 2.3bb，他有一對、聽順或聽花就跟，其餘全棄，跟完就攤牌。',
      '982 上 QJ 等 T，QT 等 J，JT 等 Q 或 7。到了 832，這三手都沒辦法靠一張牌成順。除了雙紅心，練習裡全要棄。'
    ],'扣掉你的 AK，LJ 還有多少沒中對、只聽順的牌？一共棄多少組？',
    ()=>lowBoards.flatMap((b,i)=>{
      const rows=range(lowCards,'LJ',b,aceKing);
      return [[lowName(i)+'只聽順',count(rows,r=>!r.category&&!hearts(r)&&continueLow(r,b))],
        [lowName(i)+'全部棄牌',count(rows,r=>!continueLow(r,b))]];
    }),
    '光是 JTo，LJ 十二組全開。翻牌只換掉一張 9，這十二組就全從跟注改成棄牌。',' 組'),
    step('先假設能免費看到河牌，小注在 982 比過牌差一點',[
      '兩次他打算棄掉的牌，發完轉河都還能分到約 21%。但 982 他只棄約 34%，832 能棄約 57%。你能阻止他拿走的部分，相差約 0.35bb。',
      '982 被跟時你還有約 32% 權益，832 只有約 28%。後一次被跟比較慘，卻少遇到很多次。'
    ],'跟兩家直接過到攤牌比，兩種回應分別讓小注多賺或少賺多少？',
    ()=>lowBoards.flatMap((b,i)=>{
      const x=betLow(b);
      return ['被跟','對方棄牌','合計'].map((label,j)=>[lowName(i)+label,[x.value,x.protection,x.gain][j]]);
    }),
    '如果現在兩人都能選擇直接攤牌，982 你會省下這一注。但實戰上，你能選的是過牌。','bb'),
    step('把轉牌交還 LJ，過牌的好處還剩多少？',[
      '改一個條件。你 check back，轉牌 LJ 只要有一對以上或手上兩張紅心，就打 5bb。只有公對不算。你可以跟或棄，沒有下一注。LJ 如果又過牌，兩人也直接攤牌。',
      '982 你得等到 A 或 K 才能跟。讓對手有這次下注機會，你從原本的約 3.41bb 只拿回約 3.11bb。翻牌先打 2.3bb，被跟也能看完轉河的話，反而能留下約 3.37bb。'
    ],'從翻牌輪到 CO 算起的 EV。末列再讓 LJ 拿所有 KQ、KJ 和 QJ 打轉牌',
    ()=>lowBoards.flatMap((b,i)=>{
      const x=probe(b,false);
      return [round(x.once+betLow(b).gain,3),x.once,x.twice,probe(b,true).twice].map((v,j)=>[
        lowName(i)+['先打','直接攤牌','他會打','加三手'][j],v
      ]);
    }),
    '這次練習把小注被跟以後的壓力拿掉了。若 LJ 跟了小注也會再打，你得把那條路的損失一併算進去。','bb'),
    step('過牌後，哪一張 7 能讓你用 A 高跟注？',[
      '用最後那個會多打 KQ、KJ 和 QJ 的對手來試。你面對 5bb，跟完總共 17.1bb，要約 29.24%。982 轉 3☘️，AK 跟注有利。改轉 7☘️，就差了一點。',
      '這張 7 讓 LJ 的十六組 JT 全成順，還有 65s 翻前開約 52%，又多 2.06 組。832 轉同一張牌，LJ 連一組順子也沒有。'
    ],'LJ 在轉牌多打三手高牌，AK 對這一注有多少權益？',
    ()=>lowBoards.flatMap((b,i)=>{
      const x=probe(b,true);
      return ['3c','7c','7h'].map((card,j)=>[lowName(i)+['轉 3☘️','轉 7☘️','轉 7❤️'][j],x.cards.find(r=>r.card===card).equity]);
    }),
    '832 轉 7☘️ 能跟，換成 7❤️ 又不行。這次雖然還沒有順子，拿雙紅心的二十一組多卻全做成了同花。'),
    river(['CO','LJ'],'9d8h2h7c',aceKing,['QdJc','KsQs','JsTc','AhQh','6s5s'],'Ts',
      'QJ 跟 KQ 都還沒中，哪一手能反超你十次？',[
        '對上 Q🔷J☘️，要躲三張 Q、三張 J 和四張 T。K♠️Q♠️ 看起來牌更大，卻只剩三張 Q。發 K，兩人都中頂對，你的 A 踢腳還在。',
        '再試 J♠️T☘️。他在 982 會跟小注，轉 7☘️ 已經成順，你連一張能平分的河牌都沒有。'
      ],'把三種高牌都算成轉牌多出來的下注，仍要逐手看清楚，哪些已經成牌，哪些真能讓 AK 抓到詐唬。')
  ],
  rule:'拿高牌想免費攤牌，先找出對手會打哪些轉牌，再算你能跟哪些。若只能免費看一張，翻牌小注就算比直接攤牌少賺，也可能比 check back 好。',
  transfer:'982 轉 7☘️，碰到 A❤️Q❤️。河牌除了紅心，他還有幾張能贏你？',
  resolution:'還有三張 Q。九張紅心都讓他成花，另外三張 Q 讓他中對。四十四張河牌裡，他贏十二張，你贏三十二張。'
});

const jackHigh=spot(60,'LJ','CO','jack','oop','matched');
const jackBoards=['Jd5h4h','Jd9h4h'];
const tens=['ThTs','TsTc'];
const jackName=i=>i?'J94 ':'J54 ';
const tenName=i=>i?'雙黑':'紅黑';
const fire=(r,b)=>r.category>=2||r.hand.includes('J')||r.hand==='QQ'||hearts(r)||rankDraws(b,r.hand).next.length>0;
const repeat=(r,t)=>madeCategory(t,r.combo)>=2||hearts(r);
const callTen=(b,h)=>secondShot(jackHigh,'CO',b,h,5,r=>fire(r,b),12,repeat);

export const jackAgain=lesson('jack-again',jackHigh,'KQo','TT',['抓詐','阻擋效應','跟第二槍'],{
  lead:{board:jackBoards[1]},holding:tens[0],
  title:'紅心 T 讓你跟了翻牌，也讓你在第二張 J 出來時棄牌',
  intro:'60bb，你在 LJ 拿 T❤️T♠️ 開到 2.3bb。HJ 棄，CO 平跟，其他人都棄。翻出 J🔷9❤️4❤️，底池 7.1bb。你過牌，CO 打 5bb。',
  question:'如果轉牌是 J♠️，你又過牌，對方再打 12bb，你會跟嗎？換成兩張黑 T，你會在哪一街改變決定？',
  feedback:'先把過程倒過來看。桌上只剩一張河牌時，手上那張紅心能不能幫你成花？對手有哪些聽花正好要用到它？',
  sections:[
    step('9 換成 5，CO 反而能多打十幾次',[
      '這一類 J 或 T 最高的翻牌，LJ 平均約 46% 下注。J🔷9❤️4❤️ 約 47%，換成 J🔷5❤️4❤️ 只約 28%。CO 等到你過牌，前者打約 43%，後者約 51%。',
      '每次都要先等 LJ 過牌，才輪到 CO。J94 上，LJ 過牌的 52.95% 乘上 CO 遇到過牌後下注的 43.162%，估計 CO 有 22.85% 打出第一注。J54 上，71.8% 乘上 50.767%，約有 36.45%。兩張翻牌各發一百次，後者約多十四次。'
    ],'從翻牌發出來算，一百次裡誰會先下注？',()=>firstBets(jackHigh),
    '這是兩個位置的整體數字。你真的拿著 TT 面對 5bb，要先判斷他會不會拿沒中對的牌打。',' 次','raise'),
    step('J94 讓 KQ 一次多了十幾種能聽順的花色',[
      '練習先約好，CO 拿頂對以上、聽順或聽花就打 5bb。QQ 也算，這桌他約 12% 平跟，KK 和 AA 則翻前全加注。',
      '你拿 T❤️T♠️，擋了他的 QT、KT 和 T8，卻沒有擋到 KQ。J94 上 KQ 等一張 T 就成順。KQo 十二組約 69% 平跟，有 8.22 組。再加上三種沒聽花的 KQs，合計 10.785 組。'
    ],'CO 打 5bb 的牌裡，有幾組沒中對、沒聽花、只聽順？',
    ()=>jackBoards.map((b,i)=>[jackName(i).trim(),count(range(jackHigh,'CO',b,tens[0]),
      r=>!r.category&&!hearts(r)&&fire(r,b))]),
    '換成 J54，整批 KQ 都沒聽順。只剩雙紅心會打。光是 KQ 這一手的差距，就比圖上兩列相差的組數還多一點。',' 組'),
    step('在 J54，兩手 TT 剛好分居跟注門檻兩邊',[
      '只跟一注就能攤牌的話，要拿到 5 除以 17.1，約 29.24%。J94 兩手都夠。J54 有紅心的約 29.37%，沒有的只約 28.65%。',
      '碰上 A☘️J♠️，J54 拿兩張黑 T 只有約 9%。改成 T❤️T♠️，除了再中 T，還有機會連發兩張紅心，權益多到約 13%。'
    ],'逐手扣掉 TT，重算 CO 的下注範圍和你的權益',
    ()=>jackBoards.flatMap((b,i)=>tens.map((h,j)=>[jackName(i)+tenName(j),equity(jackHigh,'CO',b,h,r=>fire(r,b))])),
    '你拿走 T❤️ 也會讓他少一些紅心聽牌。兩個效果一起算，J54 這次還是有紅心的 TT 略好。'),
    step('轉牌再打 12bb，哪些牌還能跟？',[
      '現在你翻牌跟了，轉牌一律先過牌。CO 拿兩對以上或原本兩張紅心的牌再打 12bb。你可以跟或棄，其餘都過到攤牌。轉牌若出公對，一手 J 或 QQ 就有兩對以上。',
      'J54 本來勉強能跟的 T❤️T♠️，現在跟了會少賺約 1.92bb。J94 能留下約 0.31bb，可是兩張黑 T 跟了反而虧約 0.28bb。'
    ],'回到翻牌面對 5bb，跟比棄多賺多少？',
    ()=>jackBoards.flatMap((b,i)=>tens.flatMap((h,j)=>{
      const x=callTen(b,h),label=jackName(i)+tenName(j);
      return [[label+'一注',x.once],[label+'兩街',x.twice]];
    })),
    '這裡是假設每張轉牌都會重新決定跟或棄。接下來挑出一張，兩手 TT 的先後次序正好相反。','bb'),
    step('J94 轉 J♠️，你的紅心 T 已經做不成同花',[
      '轉牌跟完底池 41.1bb，要約 29.20%。兩張黑 T 的權益約 31%，能跟。有紅心的只約 26%，要棄。',
      '若翻出來的是 5❤️，就算有紅心的 TT 還能追花，兩手也都跟不起。'
    ],'J94 轉 J♠️ 或 5❤️，兩種 TT 對第二槍的權益',
    ()=>['Js','5h'].flatMap((card,i)=>tens.map((h,j)=>[
      (i?'轉 5❤️ ':'轉 J♠️ ')+tenName(j),callTen(jackBoards[1],h).cards.find(x=>x.card===card).equity
    ])),
    'J♠️ 讓你原本的後門花消失，T❤️ 擋掉的聽牌卻還在影響你。'),
    step('把兩手 TT 都會遇到的牌先放到一旁',[
      'J♠️ 出來後，有 28.445 組牌兩次都會打。兩手 TT 對它們的權益同樣約 27%。剩下的差別只在 CO 手上能不能有梅花 T 或紅心 T。',
      '你拿 T❤️，CO 可以多打 J☘️T☘️，你一張也贏不了。你改拿 T☘️，CO 就能多打紅心的 AT、KT、QT、JT 和 T8，對這五手合計你有約 56% 權益。'
    ],'J94 轉 J♠️，LJ 的 T♠️ 固定不動，CO 能打第二注的組數',
    ()=>{
      const b=jackBoards[1],t=b+'Js';
      const rows=tens.map(h=>range(jackHigh,'CO',b,h).filter(r=>!r.combo.includes('Js')&&fire(r,b)&&repeat(r,t)));
      return [['兩次都有',count(rows[0],r=>!r.combo.includes('Tc'))],
        ['多梅花 T',count(rows[0],r=>r.combo.includes('Tc'))],
        ['多紅心 T',count(rows[1],r=>r.combo.includes('Th'))]];
    },
    '留給他一批可能沒中的紅心，才讓兩張黑 T 有辦法跟這一注。',' 組'),
    river(['LJ','CO'],'Jd9h4hJs',tens[1],['AhTh','QhTh','Th8h','AcJc','Jc9c','9c9s'],'Jh',
      '你拿兩張黑 T，河牌來紅心，對方一定補成同花贏你嗎？',[
        '先看 A❤️T❤️。河牌發 J❤️，對方成花，你卻補成 J 滿 T。九張紅心裡他贏八張，再加三張 A，共贏十一張。',
        '換成 Q❤️T❤️，多了三張不同花色的 K 和三張不同花色的 8 能成順。這兩手都在聽花，但你分別能贏三十三張和二十七張。'
      ],'這是在你已經跟完翻牌的前提下練轉牌。如果早知道對手會這樣打兩街，兩張黑 T 在翻牌就不該跟。')
  ],
  rule:'拿紅心抓詐，兩街要分開評估。後門花還在，能幫你多贏幾次。等它消失後，少掉幾手可能再打的聽牌，反而會讓你更難跟。',
  transfer:'J94 轉 J♠️，你拿兩張黑 T，CO 是 9☘️9♠️。除了兩張 T，另外哪兩張能贏？',
  resolution:'J❤️ 和 J☘️。桌上變成三張 J，你拿 TT 配成 J 滿 T，贏他的 J 滿 9。若他是 J☘️9☘️，發 J 他有四條，發 T 他仍是 J 滿 9，贏你的 T 滿 J。'
});

const sixHigh=spot(100,'LJ','CO','gap2','ip','matched');
const diamondWheel='Ad5d';
const sixBoards=['6h3d2c','6h4d2c'];
const sixName=i=>i?'642 ':'632 ';
const sixRaise=(r,b)=>r.category===3||rankDraws(b,r.hand).next.length>0;
const sixReply=(r,b,extra=0)=>{
  if(r.category===3)return 'jam';
  if(r.hand==='55'||r.hand==='65s')return 'call';
  const p=b===sixBoards[0]?'4':'3';
  if(extra&&r.hand===p+p&&r.combo.includes(p+'s')&&
    (r.combo.includes(p+'h')||extra===2&&r.combo.includes(p+'c')))return 'call';
  return 'fold';
};
const raiseWheel=(b,n)=>raiseNow(sixHigh,'LJ',b,diamondWheel,12,27,r=>sixReply(r,b,n),r=>sixRaise(r,b));

export const oneMorePair=lesson('one-more-pair',sixHigh,'A5s','33',['再加注','半詐唬','暗三條'],{
  lead:{board:sixBoards[1]},holding:diamondWheel,
  title:'642 兩家各有 8.115 組暗三條，A5 再加注卻得先看 33',
  intro:'100bb，LJ 開到 2.3bb，HJ 棄，你在 CO 拿 A🔷5🔷 平跟。其他人都棄。6❤️4🔷2☘️，底池 7.1bb，LJ 過牌，你打 2.3bb，他加到 12bb。',
  question:'你有卡順和後門同花。面對過牌加注，補 9.7bb 和再加到 27bb，你想選哪一個？',
  feedback:'你可能先想到他有多少暗三條。接著看他有幾手中了一對又聽順的牌，願意拿哪些跟你再加注。試著只改一組 33。',
  sections:[
    step('6 最高的這兩張翻牌，CO 都常先打',[
      '三張公牌中間一共缺兩張的家族，LJ 過牌後，CO 平均約 47% 下注。換成 6❤️4🔷2☘️ 約 65%，6❤️3🔷2☘️ 更接近 87%。',
      '這兩張翻牌，LJ 都有超過 98% 先過牌。過到你這裡，兩次都是小注占大多數。'
    ],'輪到 CO，分別有多少打四成底池以內或更大？',()=>sizes(sixHigh,'632','642'),
    '642 雙方都沒有 53。632 卻讓 CO 獨有順子。LJ 的 54s 全棄，CO 面對開池時，54s 有 3.98 組能做決定，約 61% 平跟，留下 2.44 組。','%','raise'),
    step('兩手牌都還沒看到，642 的暗三條剛好一樣多',[
      'LJ 拿 66 和 44 全開，22 約 71% 開。扣掉公牌，每手各剩三種花色，三加三再加 2.115，共 8.115 組。',
      'CO 的 22 全跟，44 約 91% 跟，66 約 80% 跟。照原來的比例折算，三加 2.73 再加 2.385，居然也是 8.115 組。'
    ],'只扣公牌，兩家能有多少組暗三條或順子？',
    ()=>sixBoards.flatMap((b,i)=>['LJ','CO'].map(p=>[sixName(i)+p,count(range(sixHigh,p,b),r=>r.category>=3)])),
    '但 LJ 在 642 有約 277 組，CO 只有約 142 組。這些暗三條占你這邊約 5.7%，占 LJ 那邊卻不到 3%。',' 組'),
    step('輪到對手加注，先把他會棄給你的牌找出來',[
      '回到你拿 A🔷5🔷、CO 已經打了小注的時候。假設 LJ 只拿暗三條和所有聽順過牌加到 12bb。你再加到 27bb，他拿暗三條推，55 和 65s 跟，其他都棄。只要有人跟就發完轉河。',
      '65s 看起來有四種花色，桌上的 6❤️ 和你的 5🔷 各去掉一種。LJ 的 65s 翻前約 35% 開，剩 0.7 組。55 則還有三組。'
    ],'LJ 已加到 12bb，再遇到 27bb，依練習分成哪三批？',
    ()=>sixBoards.flatMap((b,i)=>{
      const x=range(sixHigh,'LJ',b,diamondWheel).filter(r=>sixRaise(r,b));
      return ['jam','call','fold'].map((action,j)=>[sixName(i)+['推','跟','棄'][j],count(x,r=>sixReply(r,b)===action)]);
    }),
    '642 會棄的 12.9 組裡，有 4.44 組 33。632 會棄的十二組裡，整整六組是 44。這兩手也都有一對兼卡順。',' 組'),
    step('把已經打出去的 2.3bb 留在底池',[
      '只跟要再補 9.7bb，最後一共 31.1bb。再加到 27bb 要多放 24.7bb。對手棄，你贏下當前底池的 21.4bb。他跟，你有約四分之一的權益去分 61.1bb。',
      '若他推完 97.7bb，你還要跟 70.7bb，約需 34.91%。你對暗三條只有約 15% 到 17%，兩次都棄。'
    ],'以現在棄牌為零，只跟和再加注各值多少？',
    ()=>sixBoards.flatMap((b,i)=>{
      const x=raiseWheel(b);
      return [[sixName(i)+'只跟',round(x.flat+2.3,3)],[sixName(i)+'加到 27',round(x.raise+2.3,3)]];
    }),
    '這組假設下，兩次都想再加。只是 642 本來就能跟，再加只多約 0.29bb。','bb'),
    step('要動搖這 0.29bb，一組 33 就夠',[
      '讓 642 上的 3❤️3♠️ 改跟。它在翻前有約 74% 開池，相當於原本的 4.44 組有六分之一不肯走。這時再加只剩約 0.69bb，低於只跟的約 1.33bb。',
      '632 上換成 4❤️4♠️ 跟，還能多賺約 0.25bb。再加上 4♠️4☘️ 也跟，再加和只跟都虧，翻牌就可以直接棄給 12bb 了。'
    ],'642 多跟 33、632 多跟 44，各增加零、一或兩種花色後，再加到 27bb 值多少？',
    ()=>sixBoards.flatMap((b,i)=>[0,1,2].map(n=>[sixName(i)+'多 '+n+' 種',round(raiseWheel(b,n).raise+2.3,3)])),
    '這裡指定花色，方便算出改動一組牌會差多少。實戰真正要估的是，他拿這些小對子，會加注後再棄多少次。','bb'),
    river(['CO','LJ'],'6h4d2c3d',diamondWheel,['6c5c','5c5h','3h3s'],'2d',
      '轉 3🔷，你補成順子，也讓剛跟進來的 33 中暗三條',[
        '碰到 55 或 65，兩人都能用 5 做成 6 高順。九張方塊讓你獨贏，其餘三十五張平分。',
        '換成 3❤️3♠️，他希望河牌讓公牌配對。偏偏 2🔷 會讓你做出 A 到 5 的同花順，連他的葫蘆也贏不了你。'
      ],'另外三張 5 上桌，兩人會平分。對同一手 33，這些平分也要算進你的權益。')
  ],
  rule:'考慮再加注半詐唬，先把原本就能跟注的收益算進去。然後挑一手對方可能跟也可能棄的牌，重算一次。只要他多跟一組就會改變決定，估計棄牌率時就要特別小心。',
  transfer:'642 轉 3🔷，遇到 3❤️3♠️。河牌有十張能讓公牌配對，又有三張 5 可以平分，你最後能分多少？',
  resolution:'十張中扣掉 2🔷，只有九張會輸。三張 5 平分，另外三十二張贏。三十二加一點五，除以四十四，約 76.14%。'
});
