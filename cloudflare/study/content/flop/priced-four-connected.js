import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gain,pct} from '../turn/seated-evidence.js';
import {chips,mass,share} from './ring-four-table.js';
import {against,fraction,left} from './ring-four-spot.js';
import {before,eq,priced} from './priced-four-study.js';

const coQueens='f80-co-btn-QhQd6h-X-vs-R4p45',ljQueens='f80-lj-sb-QhQd6h-vs-R4p6';
const queens=[coQueens,ljQueens],aq='AsQc';
const sixPairs=priced('six-pairs',aq,queens,{
  title:'QQ6 上三條 Q，桌面再來一張 6 就安全嗎？',
  tags:['AQo','66','三條','葫蘆','四條','踢腳'],
  extra:[before(before(coQueens))],focusByNode:{[before(coQueens)]:'66',[before(ljQueens)]:'KQs'},
  intro:'80bb，你在 CO 拿 A♠️Q☘️ 開到 2.3bb。BTN 加到 8bb，你加到 21bb，他跟。翻牌 Q❤️Q🔷6❤️，底池 44.5bb，後手 59bb。你這手通常打 11.1bb。這次你過牌，BTN 打 4.45bb。',
  question:'假設他拿 6🔷6☘️，轉牌 2♠️。河牌來 6♠️ 你有葫蘆，來 2🔷 也有葫蘆。哪一張才是你要的？',
  feedback:'你想要 2。三張 Q 配一對 2，會贏他的三張 6 配一對 Q。發 6 你雖然有更大的葫蘆，對方也湊成了四條。',
  transfer:'換成 BTN 拿 K♠️Q♠️。桌上還是 Q❤️Q🔷6❤️2♠️。這次河牌來 2🔷、6♠️ 或 K🔷，哪一張會讓你輸？',
  resolution:'來 K，他能用三張 Q 配一對 K，你只有三條。來 2 或 6，兩家都用三張 Q 和公共牌的一對，踢腳派不上用場，兩次都是平分。',
  rule:'三條補成葫蘆，先排出對手最好的五張。牌面成對也可能讓對手追平，甚至湊出四條。面對小注時，再查每種對手在這一注各占多少。',
  sections:[
    {title:'攤牌都能分到快九成，還需要找 66 嗎？',paragraphs:[
      'CO 拿這組 AQ，翻牌先過牌只有 1.2%，其餘大多打 11.1bb。既然這次過了，面對 BTN 打一成底池，你還有 87.73% 攤牌權益。',
      '再看另一桌。你在 LJ 開到 2.3bb，小盲加到 10.3bb，你加到 22bb，他跟注。底池 46bb，後手 58bb。翻牌小盲主動打 4.6bb，這種打法也只占他整體的 3.83%。',
      '換到 LJ，這手 AQ 有 87.68% 權益，幾乎和 CO 一樣。可是在對手這一注裡找口袋 6，只有 BTN 那桌找得到。'
    ],chart:chart('固定 A♠️Q☘️，面對一成底池',()=>queens.map(id=>[nodes[id].actor,eq(id,aq)]),
      '第一桌 CO 先過牌，第二桌 LJ 還沒動過。兩桌都用對手已經下注的牌一路算到河牌。')},
    {title:'一副牌剩三張 6，兩桌各有幾組葫蘆？',paragraphs:[
      '桌上的 6❤️ 用掉一張，另外三張 6 任取兩張，可以組成三種 66。BTN 三種都打得到這裡，每種約剩 0.1 組。加起來 0.29 組，占他下注的 1.90%。',
      '再找最後一張 Q。Q❤️、Q🔷 在桌上，Q☘️ 在你手裡，對方只能拿 Q♠️。BTN 可以配 A、K、T 或 9，包括 K♠️Q♠️。這些至少有三條的牌，合計占 8.66%。',
      '小盲這一注有 AQo、KQs，合計 10.72%，沒有 66。兩桌最常遇到的仍然是連 Q 都沒有、也沒有葫蘆的牌。比如小盲光是 TT、99、88 就超過一半。'
    ],chart:chart('扣掉黑桃 A 和梅花 Q，對手這一注各有多少？',()=>queens.flatMap((id,i)=>{
      const seat=i?'小盲':'BTN';
      return [[seat+' 66',pct(fraction(id,aq,r=>r.key==='66'))],[seat+' 帶 Q',pct(fraction(id,aq,r=>r.key.includes('Q')))]];
    }),'每一桌都只看當下的下注。零代表在這一注看不到這種牌，不能從這裡推斷他在別的翻牌會不會下注。')},
    {title:'先對葫蘆追七張，再換成要守住踢腳',paragraphs:[
      '固定轉牌 2♠️。BTN 拿 6🔷6☘️，你還有三張 A、三張 2 可以湊到比較大的葫蘆，另外一張 Q♠️ 讓你變四條。七張除以 44，只剩 15.91%。',
      '換成 K♠️Q♠️，最後一張 Q 也沒了，但這次你現在就領先。他剩三張 K 能反超，六張 6 或 2 能平分。其餘 35 張都是你的。',
      '剛才對 66 要追的三張 2，現在每張都會讓原本獨贏的牌變平分。把對手換來換去，留意同一張河牌會讓他多用到哪一張底牌。'
    ],chart:chart('一手三條，對上兩種下注，轉牌 2♠️ 前後能分多少？',()=>['6d6c','KsQs'].flatMap((h,i)=>
      ['','2s'].map(t=>[(i?'對 KQ':'對 66')+(t?' 轉牌':' 翻牌'),share('QhQd6h'+t,aq,h)])),
      '下方在 6♠️、2🔷、K🔷 之間切換河牌。保持河牌不動，再換 BTN 的底牌。'),
      riverStudy:{board:'QhQd6h2s',seats:['CO','BTN'],hands:[[aq],['6d6c','KsQs']],initial:'6s'}},
    {title:'加注比較好，是否代表第一步就該過牌？',paragraphs:[
      '回到翻牌。CO 過牌後遇到 BTN 打 4.45bb，原解這組 AQ 全部加到 22.05bb，比跟注多 0.223bb。前面看到的 66，雖然讓你只剩約 23% 攤牌權益，卻只占這一注不到 2%。',
      'LJ 遇到小盲領打 4.6bb，這組 AQ 有約 80% 加到 22.8bb，比跟注多 0.264bb。後手還有 35.2bb。這兩次都留了一筆給對手再加注，和你自己直接全下仍是兩個選項。',
      '要決定 CO 第一步，還得回到 BTN 沒下注之前。BTN 在 CO 過牌後有 47.31% 也過牌，這時根本輪不到你加注。原解這組 AQ 自己打 11.1bb 比過牌多約 0.05bb，差距很可能在收斂誤差內。'
    ],chart:chips('已經遇到一成底池，加到約半池比跟注多多少 EV？',()=>queens.map((id,i)=>
      [i?'LJ 加到 22.8':'CO 加到 22.05',gain(id,aq,i?'R22.8':'R22.05','C',3)]),
      '兩列的差額都從對手下注後算起。第一桌只限 CO 已過牌的情況。','raise')},
  ],
});

const ljRun='f80-lj-btn-9h8d7h-X-vs-R4p45',hjHigh='f80-hj-co-Qh8d7h-X-vs-R4p6';
const black=['TsTc','JsJc'];
const pairRows=(ids,read)=>ids.flatMap(id=>black.map((h,i)=>[nodes[id].actor+(i?' JJ':' TT'),read(id,h)]));
const theSix=priced('the-six',black[0],[ljRun,hjHigh],{
  title:'987 上 TT 比 JJ 強，輪到你加注，換哪手？',
  tags:['TT','JJ','超對','雙頭順','卡順'],
  extra:[before(before(ljRun)),before(before(hjHigh))],
  focusByNode:{[before(ljRun)]:'AA',[before(hjHigh)]:'AA'},
  intro:'80bb，你在 LJ 拿 T♠️T☘️ 開到 2.3bb，BTN 加到 8bb，你加到 21bb，他跟。翻牌 9❤️8🔷7❤️，底池 44.5bb，剩 59bb。你過牌，BTN 打 4.45bb。你有超對，來 6 或 J 又能成順。',
  question:'換成 J♠️J☘️，超對比較大，補順卻只剩四張 T。這裡哪手更常加注？',
  feedback:'原解 TT 約 99% 跟注，JJ 卻全部加注。TT 對這一注的攤牌權益的確比較高。要知道它為什麼比較強，先讓對手拿一手比你兩個超對都大的 AA。',
  transfer:'你拿 J♠️J☘️，BTN 拿 A❤️A🔷。轉牌 6♠️，河牌 5☘️ 會平分。換成 T☘️，桌面一樣有順子，為什麼你能獨贏？',
  resolution:'桌上連成 6 到 T，你能把 6 換成手上的 J，改用 7 到 J 的順子。河牌是 5 時，桌上只有 5 到 9，缺了 T，你手上的 J 接不上去。',
  rule:'拿超對時，把補順的牌逐張放上桌，留意哪些會讓公共牌也出現順子。比較跟注和加注，則要回到對手下注的全範圍，保留後續的決策。',
  sections:[
    {title:'轉牌發 6，就只剩兩張河牌拿不到整個底池',paragraphs:[
      'BTN 打一成底池的牌裡，確實有 A❤️A🔷。先讓他固定拿這一手。轉牌 6♠️，你拿黑色 TT，已經連成 6 到 T 的順子。',
      '他有 A❤️，但桌上只有兩張紅心，最多再來一張也不夠。河牌就算來 A，他也只有三條。只有發出剩下兩張 T 的其中一張，桌上的順子才會追上你。',
      '換成 JJ，現在還落後。河牌兩張 J 讓你補三條，四張 T 讓你連到 J，四張 5 讓你們平分。44 張河牌裡，你只能獨贏六張。'
    ],chart:chart('9❤️8🔷7❤️，固定對手拿紅心 A 和方塊 A',()=>['','6s'].flatMap(t=>
      black.map((h,i)=>[(i?'JJ':'TT')+(t?' 轉牌':' 翻牌'),share('9h8d7h'+t,h,'AhAd')])),
      '轉牌後，TT 贏 42 張，平分 2 張。JJ 贏 6 張，平分 4 張。下方各試一張紅心 T 和梅花 5。'),
      riverStudy:{board:'9h8d7h6s',seats:['LJ','BTN'],hands:[black,['AhAd']],initial:'Th'}},
    {title:'只改一張翻牌，6 就幫不上那麼多忙了',paragraphs:[
      '保持兩家底牌和轉牌不動。把翻牌的 9❤️ 換成 Q❤️。這次桌上是 Q❤️8🔷7❤️6♠️，兩張紅心還在，但是 8 和 T 中間有個空位。',
      '拿 TT，河牌四張 9 可以補順，另有兩張 T 可以補三條，六張都贏。拿 JJ 就算發 9 還是缺 T，只能靠兩張 J。',
      '再固定 AA，把所有轉牌放回來。從翻牌看，TT 對 AA 的優勢比 JJ 多多少？在 987 上多約 13%，換到 Q87 就只多約 1.5%。'
    ],chart:chart('同一手 AA，換成 Q❤️8🔷7❤️ 還能分多少？',()=>['','6s'].flatMap(t=>
      black.map((h,i)=>[(i?'JJ':'TT')+(t?' 轉牌':' 翻牌'),share('Qh8d7h'+t,h,'AhAd')])),
      '這一步只換公共牌，保持同一對手。兩張翻牌都能遇到這組 AA。')},
    {title:'回到 Q87 上的一成底池，這次要算頂對',paragraphs:[
      'Q87 這桌是 HJ 開到 2.3bb，CO 加到 8bb，HJ 加到 21.8bb，CO 跟。底池 46.1bb，後手 58.2bb。你在 HJ 過牌，CO 打 4.6bb。',
      '你拿黑色 TT，CO 在這一注帶 Q 的牌約 2.60 組，占 16.29%。碰到它們，你只分得到約 11%。但 CO 也有約 1.09 組 99，還有較少的 TT、JJ。',
      '你改拿黑色 JJ，原本只剩一種花色的 TT 又變成六種。CO 這一注裡的 TT 從約 0.20 組增加到 0.84 組，而且全都落後你。算進所有下注，JJ 這次反而比 TT 高出 2% 以上。'
    ],chart:chart('過牌遇一成底池，這兩組黑色口袋對有多少權益？',()=>pairRows([ljRun,hjHigh],eq),
      'LJ 在 987 面對 BTN，HJ 在 Q87 面對 CO。這裡連位置和翻前加注也變了，只有上一張圖單獨比較換掉 9 的效果。')},
    {title:'TT 對這一注較強，直接推卻比跟注少 0.67bb',paragraphs:[
      '回到 LJ。987 上你拿黑色 TT，原解有 98.7% 跟注。你可以跟 4.45bb 看轉牌，還留著 54.55bb。直接推 59bb，比跟注少約 0.67bb。',
      '拿 JJ，直接推比跟多約 0.16bb。加到 22.05bb、33.8bb 或直接全下，三種加注彼此差不到 0.01bb，得留意收斂誤差。實戰最重要的是看出這手牌值得加注。三個尺寸各占多少，可以留到最後再比較。',
      '換回 Q87，兩手幾乎都跟注。TT 直接推少約 1.13bb，JJ 推少約 0.84bb。剛才同樣對著 AA 算河牌，能看出 TT 怎麼追上他。少了後面的下注，卻看不出要不要推。'
    ],chart:chips('直接全下和跟注相比，差多少 EV？',()=>pairRows([ljRun,hjHigh],(id,h)=>gain(id,h,'RAI','C',3)),
      'LJ 全下是 59bb，HJ 全下是 58.2bb。都從翻牌對方已經打出約一成底池後開始比較。','jam')},
  ],
});

const btnThree='f80-co-btn-9h7h3d-vs-R11p1',coThree='f80-co-btn-9h7h3d-X-vs-R11p1';
const ljThree='f80-lj-sb-9h7h3d-vs-R11p5',sbThree='f80-lj-sb-9h7h3d-X-vs-R4p6';
const nines=[btnThree,coThree,ljThree,sbThree];
const blackTens=priced('black-tens',black[0],nines,{
  title:'973 上 11.1bb 從哪一邊打來，會讓 TT 多想推？',
  tags:['超對','TT','JJ','阻擋','同花順'],
  focusByNode:{[before(btnThree)]:'QQ',[before(ljThree)]:'TT'},
  intro:'80bb，CO 開到 2.3bb，你在 BTN 拿 T♠️T☘️ 加到 8bb，他加到 21bb，你跟。翻牌 9❤️7❤️3🔷，底池 44.5bb，後手 59bb。CO 打 11.1bb，你拿到最小的超對。',
  question:'另一局換你在 CO 拿這組 TT，翻前加到 21bb。翻牌你過牌，BTN 打 11.1bb。兩次都能推 59bb，哪一次只跟比較吃虧？',
  feedback:'在 CO 過牌後只跟，比推少約 1.69bb。坐 BTN 卻是跟注略多約 0.02bb。光是把下注裡的 AA、KK、QQ 數一次，就知道這兩次的超對面對的牌差很多。',
  transfer:'換你拿 J♠️J☘️，對手拿 T❤️T🔷，翻牌 9❤️7❤️3🔷，轉牌 8❤️。河牌 J❤️ 你有三條，他最好能湊到什麼？',
  resolution:'他拿 T❤️ 串起 7 到 J 的同花順。即使河牌是 J🔷，他還是能用 T 串起普通順子，贏你的三條。',
  rule:'比較兩手相鄰的超對，要把對方能有的那一手也算回去。拿 TT 擋掉了五種 TT，換成 JJ，這五種重新出現，還成了你領先的牌。',
  sections:[
    {title:'先把三種大對子放在一起',paragraphs:[
      '你拿黑色 TT 坐 BTN。CO 打 11.1bb，扣掉你的牌以後，約有 24.26 組下注。其中 AA、KK、QQ 就有約 9.55 組，占 39.35%。',
      '你拿同一手牌坐 CO，翻牌這組 TT 有 15.5% 過牌。過牌後遇到 BTN 打 11.1bb，他約有 17.85 組。這次三種大對子合計只有 2.83 組，占 15.83%。',
      '再數暗三條。CO 先打約有 0.65 組，BTN 後打約有 0.22 組。這兩次都打四分之一底池，你已經落後的大牌，前一次多出不少。',
      '如果你推 59bb，兩家拿 88 或只有一對 9 的牌都會跟。問題是，扣掉黑色 TT，CO 只有 0.86 組這樣的跟注，BTN 卻有 3.88 組。你坐 BTN，被 CO 跟注後約有 35% equity。你坐 CO 過牌全下，被 BTN 跟注後還有約 53%。'
    ],chart:mass('扣掉你的黑色 TT，下注裡有幾組大對子和暗三條？',()=>[btnThree,coThree].flatMap((id,i)=>{
      const actor=i?'BTN':'CO';
      return [[actor+' 大對子',left(id,black[0],r=>['AA','KK','QQ'].includes(r.key))],
        [actor+' 暗三條',left(id,black[0],r=>['99','77','33'].includes(r.key))]];
    }),'兩次都只數打 11.1bb 的牌。JJ、兩對或聽牌都沒有放進這兩欄。')},
    {title:'拿 J 換掉 T，哪一桌最有感？',paragraphs:[
      '第一桌你坐 BTN，換成黑色 JJ，攤牌權益只多 1.62%。第二桌你坐 CO 過牌後，換成 JJ 會多 3.97%。',
      '再開一桌。你在 LJ 開到 2.3bb，小盲加到 10.3bb，你加到 22bb，他跟。底池 46bb，還有 58bb。小盲翻牌領打 11.5bb。拿 TT 和 JJ 的差距忽然拉到 10% 以上。',
      '這次你拿黑色 JJ，小盲光是 TT 就約 1.85 組，占他這一注的 17.57%。你拿 TT，他手裡就只剩紅色那一組 TT，而且你們現在打平。'
    ],chart:chart('兩手超對對這一注的攤牌權益',()=>pairRows(nines.slice(0,3),eq),
      '前三桌都面對四分之一底池。你坐 BTN 遇 CO 先打，坐 CO 遇 BTN 後打，坐 LJ 遇小盲先打。')},
    {title:'追著 JJ 跑的 TT，紅心差在哪裡？',paragraphs:[
      '讓小盲拿 T❤️T🔷，你拿黑色 JJ。轉牌發 8❤️。你現在還贏，河牌補一張 T，你還能用手上的 J 湊成 7 到 J 的順子，贏他的三條。',
      '換成河牌補 J，倒是他湊到順子。小盲還能往下補 6。扣掉你手上兩張 J，四張 6 加兩張 J，先有六張。',
      '對方的 T❤️ 還能靠九張紅心補花，其中 6❤️ 和 J❤️ 已經數過。這兩張剛好都是同花順。去掉重複，多出七張贏法。小盲換成黑色 TT，就沒有這七張了。'
    ],chart:chart('轉牌 8❤️ 前後，你拿黑色 JJ 對兩種 TT 能分多少？',()=>['','8h'].flatMap(t=>
      ['TsTc','ThTd'].map((h,i)=>[(i?'紅色 TT':'黑色 TT')+(t?' 轉牌':' 翻牌'),share('9h7h3d'+t,black[1],h)])),
      '轉牌後，對黑色 TT 贏 38 張，對紅色 TT 贏 31 張。拿 2❤️、6❤️ 和 J🔷 依序測試。'),
      riverStudy:{board:'9h7h3d8h',seats:['LJ','SB'],hands:[[black[1]],['TsTc','ThTd']],initial:'2h'}},
    {title:'換成 TT，直接推會少多少？',paragraphs:[
      '回到翻牌，LJ 拿黑色 JJ，對小盲所有 TT 有約 88% 攤牌權益。面對整筆 11.5bb，跟注和全下只差約 0.03bb。拿黑色 TT 就得小心，直接推比跟注少了 1.49bb。',
      '再換你坐小盲。你先過牌，LJ 打 4.6bb，這回只要跟一成底池。拿黑色 JJ，對手的 TT 只占約 1.08%，你有約 92% 跟注。黑色 TT 也有 88% 跟注。',
      '四個情境裡，最該避免的是把 CO 過牌後的全下搬到 LJ 對小盲領打的牌局。前者黑色 TT 和 JJ 都偏好推。後者的 TT 最好跟注，JJ 推或跟則要留意收斂誤差。'
    ],chart:chips('四次遇到下注，全下比跟注多多少 EV？',()=>pairRows(nines,(id,h)=>gain(id,h,'RAI','C',3)),
      'BTN 和 CO 都面對 11.1bb，LJ 面對 11.5bb，小盲面對 4.6bb。比較的是每一列自己的全下與跟注。','jam')},
  ],
});

const btnMid='f80-co-btn-7d6c5c-vs-R22p25',btnPush='f80-co-btn-7d6c5c-vs-RAI';
const offsuit=['AsQc','KsQc'],weakAce=r=>['ATo','AJo'].includes(r.key);
const bothPrices=read=>[btnMid,btnPush].flatMap((id,b)=>offsuit.map((h,i)=>[(b?'全下':'半池')+(i?' KQ':' AQ'),read(id,h)]));
const queenClubs=priced('queen-clubs',offsuit[0],[btnPush,btnMid],{
  title:'765 只拿 A high，怎麼敢跟 59bb 全下？',
  tags:['AQo','KQo','AJo','ATo','全下','底池賠率'],
  focusByNode:{[before(btnMid)]:'AJo'},
  intro:'80bb，CO 開到 2.3bb，你在 BTN 拿 A♠️Q☘️ 加到 8bb，他加到 21bb，你跟。翻牌 7🔷6☘️5☘️，底池 44.5bb，CO 直接推 59bb。你沒有對子，沒有一張就能補到的順子，連同花都得連發兩張梅花。',
  question:'拿這手 AQ 跟到底，算下來多約 1.13bb。把黑桃 A 換成黑桃 K，跟注卻少約 17.45bb。這張 A 的價值，是贏過對手哪幾種牌？',
  feedback:'先看對手的 AJo 和 ATo。拿 AQ，有超過八成權益。拿 KQ，連三成都不到。把這兩種牌從全下的牌裡抽走，再比一次，兩手都只剩約四分之一。',
  transfer:'CO 拿 A☘️J❤️，轉牌 8☘️。河牌 4☘️ 讓桌上連成順子。你拿 A♠️Q☘️，這次可以平分嗎？',
  resolution:'桌上雖然有 4 到 8 的順子，卻也有四張梅花。你用 Q☘️ 成花，他用 A☘️ 成更大的花。桌面沒有 7☘️，兩家都組不成同花順。',
  rule:'拿兩張高牌遇到全下，找出你現在就領先的幾種牌。先算它們占全下的多少，再把它們抽掉驗算一次，就能看出跟注有多依賴對手推這幾手。',
  sections:[
    {title:'59bb 全下占了多少範圍？',paragraphs:[
      'CO 這張翻牌直接全下占 6.01%，另有 14.95% 打半池。先只考慮他已經全下的這一次。桌上 103.5bb，你跟完會有 162.5bb。需要 59 除以 162.5，約 36.31% 才打平。',
      '拿 AQ，算進對手全下的牌，有 37.00% 攤牌權益，高約 0.69%。拿 KQ，只有 25.57%。兩手都拿著梅花 Q，差距卻超過 11%。',
      '換成遇到半池，打平門檻乍看降到 25%。KQ 也有 26.05%，不過這一次跟完還剩 36.75bb。後面還能下注，先把這個問題留到最後。'
    ],chart:chart('同一張翻牌，碰到半池或全下，兩手各能分多少？',()=>bothPrices(eq),
      '面對全下就能用攤牌權益算跟注 EV。面對半池，這裡先假設跟完後不再下注。')},
    {title:'兩種 A high，讓跟注變成正 EV',paragraphs:[
      '你拿 A♠️Q☘️，CO 直接推的牌約有 3.96 組。JJ 和 QQ 合計超過六成。你落後這些超對，對上 AKo 也得追 Q 或等其他幫忙。',
      '另外兩手 A high 剛好相反。ATo 約 0.48 組，AJo 約 0.34 組。加起來占 20.63%。你們都只有一張 A，但你用 Q 當踢腳，現在就領先。',
      '拿 K♠️Q☘️，黑桃 A 放回牌堆，ATo、AJo 反而增加到約 0.98 組，占 23.19%。多看到這兩種牌卻沒幫助，因為你連這兩種 A high 都還沒贏。'
    ],chart:chart('CO 全下，先把 ATo 和 AJo 分開算',()=>offsuit.flatMap((h,i)=>{
      const name=i?'KQ':'AQ';
      return [[name+' 對這兩手',against(btnPush,h,weakAce)],[name+' 對其餘',against(btnPush,h,r=>!weakAce(r))]];
    }),'只改對手範圍，留下的組合各自保持原來的相對分量。兩組權益要按它們在全下裡的占比加權。')},
    {title:'同樣落後你的 AJ，梅花放在 A 或 J 也有差',paragraphs:[
      '挑一組 A☘️J❤️。翻牌你有約 81% 權益。轉牌 8☘️，看起來你的 Q☘️ 可以等同花，其實他有 A☘️。兩家都能成花的河牌全是他贏。',
      '把對手換成 A❤️J☘️。現在你有較大的梅花。還是剩八張梅花，這次全是你贏。但剛才的 J❤️ 也回到牌堆了。對方原有兩張非梅花的 J 能反超，現在變三張。',
      '兩種情況都剩 44 張，非梅花的 4 和 9 都是平分。八張梅花扣掉多輸的一張 J，剛好多贏七張，從 70.45% 升到 86.36%。自己試發 4☘️ 和 4🔷。兩張都讓桌上成順，只有一張要分。'
    ],chart:chart('A♠️Q☘️ 對兩組 AJ，轉牌 8☘️ 前後的攤牌權益',()=>['','8c'].flatMap(t=>
      ['AcJh','AhJc'].map((h,i)=>[(i?'梅花 J':'梅花 A')+(t?' 轉牌':' 翻牌'),share('7d6c5c'+t,offsuit[0],h)])),
      '上面兩種 AJ 都會出現在這一注。先切換對手的梅花，再看同一張河牌能不能贏。'),
      riverStudy:{board:'7d6c5c8c',seats:['BTN','CO'],hands:[[offsuit[0]],['AcJh','AhJc']],initial:'4c'}},
    {title:'剛才超過 25% 的 KQ，最後能不能跟半池？',paragraphs:[
      'CO 打 22.25bb，KQ 有 26.05%。如果兩家都不再下注，跟注約能多拿 0.94bb。把轉河可能的下注放回去，原解跟注比棄牌少 1.625bb，這組 KQ 都棄牌。',
      'AQ 面對半池有 38.43% 權益，原解跟注多約 2.76bb，直接推多約 2.72bb。雖然有約八成會推，兩種繼續的方式只差約 0.05bb，還要留意收斂誤差。',
      '回到 59bb 的全下。這一次 37.00% 乘上 162.5bb，扣掉 59bb，確實還有約 1.13bb。你需要對手拿 AJo 和 ATo 推得夠多。若對方把這兩手全放到別的打法，其他全下都不變，AQ 只剩 25.26%，就跟不起了。'
    ],chart:chips('BTN 只比較跟注與棄牌，跟下去多多少 EV？',()=>bothPrices((id,h)=>gain(id,h,'C','F',3)),
      '左邊標的是 CO 的下注額。AQ 和 KQ 都固定黑桃高牌配梅花 Q。','call')},
  ],
});

const ljJam='f80-lj-sb-7d6c5c-B-vs-RAI',ljLead='f80-lj-sb-7d6c5c-vs-R11p5',coStab='f80-co-btn-7d6c5c-X-vs-R4p45';
const ak=['AsKs','AcKc'],clubs=r=>r.combo[1]==='c'&&r.combo[3]==='c';
const akPrices=[ljJam,ljLead,coStab];
const byAK=read=>akPrices.flatMap((id,i)=>ak.map((h,j)=>[['補 53.4','跟 11.5','跟 4.45'][i]+(j?' 梅花':' 黑桃'),read(id,h)]));
const fiftyThree=priced('fifty-three',ak[0],akPrices,{
  title:'你打過 4.6bb，小盲全下，AK 還要跟多少？',
  tags:['AKs','AQo','JJ','底池賠率','同花聽牌','過牌加注'],
  focusByNode:Object.fromEntries(akPrices.map(id=>[before(id),'JJ'])),
  extra:[before(before(ljJam)),before(before(coStab))],
  intro:'80bb，你在 LJ 拿 A♠️K♠️ 開到 2.3bb，小盲加到 10.3bb，你加到 22bb，他跟。翻牌 7🔷6☘️5☘️，底池 46bb，還有 58bb。他過牌，你打 4.6bb，他推 58bb。',
  question:'對小盲這次全下，你有 32.96% 攤牌權益。拿 58 除以最後的 162，連 35% 都不到就該棄牌。這樣算錯在哪裡？',
  feedback:'你已經打過 4.6bb，只要再補 53.4bb。打平只需要 32.96%。這組黑桃 AK 剛好在跟或棄都差不多的位置，拿梅花 AK 就好決定得多。',
  transfer:'同一桌，翻牌小盲改為直接領打 11.5bb。你還沒出過錢，跟注後的底池和剩餘籌碼各有多少？能不能直接套用全下的算法？',
  resolution:'跟完底池是 69bb，後手都剩 46.5bb。假如後面都過牌，拿到六分之一就能打平。但兩家都還能下注，算這一次跟注要保留後面的打法。',
  rule:'遇到全下，先看自己從這一刻還要跟多少。桌上已有的下注放進底池，不能又算進跟注成本。有後手時，直接攤牌只能拿來對照。',
  sections:[
    {title:'再跟 53.4bb，AK 和 AQ 都很接近打平',paragraphs:[
      '你打 4.6bb，小盲全下，桌上共 46 加 4.6 加 58，合計 108.6bb。再補 53.4bb，兩家翻牌各放了 58bb，總共 162bb。53.4 除以 162，打平要 32.963%。',
      '拿 A♠️K♠️，對小盲的全下有約 32.965%。換成 A♠️Q☘️，約 32.957%。兩個數字顯示到小數第二位都是 32.96%，算成跟注比棄牌多多少，分別是 0.003bb 和負的 0.010bb。',
      '原解前一手約 61% 跟，後一手約 43% 跟。這點差距得留意收斂誤差。換成 A☘️K☘️，你有 52.24%，才是少跟一次會吃大虧的牌。'
    ],chart:chart('小盲過牌再全下，三手牌的攤牌權益',()=>[ak[0],aq,ak[1]].map((h,i)=>
      [['黑桃 AK','黑桃 A 梅花 Q','梅花 AK'][i],eq(ljJam,h)]),
      '三手都已經打過 4.6bb。用未取整的權益乘上 162bb 再扣 53.4bb，就能驗算跟注 EV。')},
    {title:'自己多拿兩張梅花，對手的同花聽牌反而都不見了',paragraphs:[
      '你拿黑桃 AK。小盲推的牌加權後約 2.46 組。從裡面挑出兩張梅花，合計約 0.81 組，占 32.85%。其中有 A☘️Q☘️、A☘️J☘️、A☘️T☘️ 和 K☘️Q☘️。',
      '自己改拿梅花 AK，兩張牌剛好把小盲這一注所有兩張梅花的組合都擋掉。對手剩約 1.65 組，包括很多帶一張梅花的口袋對。你雖然不再遇到剛才還領先的那幾手，自己卻能拿最大同花聽牌追他的超對。',
      '把情境改成小盲先打 11.5bb。即使你拿梅花 AK，他還有 8☘️7☘️、9☘️8☘️、T☘️9☘️。碰上 9☘️8☘️，他甚至已經有順子，還聽著同花順。'
    ],chart:mass('小盲全下或先打 11.5bb，剩幾組兩張梅花？',()=>akPrices.slice(0,2).flatMap((id,i)=>
      ak.map((h,j)=>[(i?'領打':'全下')+(j?' 對梅花 AK':' 對黑桃 AK'),left(id,h,clubs)])),
      '全下前小盲先過牌，再遇到 LJ 打 4.6bb。領打則是小盲第一次行動。')},
    {title:'轉牌 4☘️，桌上四張相連，還有幾張能贏？',paragraphs:[
      '先固定小盲拿 J❤️J☘️。你拿黑桃 AK。桌上現在有三張梅花，河牌如果補到 A☘️ 或 K☘️，你雖然中一對，他的 J☘️ 卻能湊成同花。真正能反超的只有紅心和方塊的 A、K。',
      '再找能平分的牌。來 3 或 8，桌上就是順子。但 3☘️ 和 8☘️ 仍然會讓小盲成花。最後是四張獨贏，六張平分，只分到 44 份裡的七份。',
      '改拿梅花 AK。你已經成花，小盲的 J☘️ 離 4、5、6 太遠，只發一張河牌也摸不到同花順。就算河牌來 J 或 7，他也湊不出葫蘆。44 張全贏。'
    ],chart:chart('兩手 AK 對同一組 JJ，轉牌 4☘️ 改變了什麼？',()=>['','4c'].flatMap(t=>
      ak.map((h,i)=>[(i?'梅花':'黑桃')+(t?' 轉牌':' 翻牌'),share('7d6c5c'+t,h,'JhJc')])),
      '下方換 3☘️、3🔷 和 A❤️ 各看一次。這手 JJ 會出現在小盲兩種打法裡。'),
      riverStudy:{board:'7d6c5c4c',seats:['LJ','SB'],hands:[ak,['JhJc']],initial:'3c'}},
    {title:'改成對手先打，便宜多少才有意義？',paragraphs:[
      '回到小盲直接領打 11.5bb。你拿黑桃 AK，有 36.15% 權益。假設跟完就攤牌，乘上 69bb 再扣 11.5bb，還能多約 13.45bb。保留轉河的下注，原解跟注卻只比棄牌多約 0.39bb。',
      '最後一桌你在 CO 開到 2.3bb，BTN 加到 8bb，你加到 21bb，他跟。底池 44.5bb。這次你先過牌，BTN 打 4.45bb。你有 44.02% 權益，跟注多約 5.94bb。這次要跟的金額較小，但對手和位置也換了。',
      '拿梅花 AK，三次跟注都比棄牌多超過 30bb。這裡最容易犯的錯，是把每一手 AK 當成同一手兩張高牌。先看自己手上的花色，再分清楚還會不會有下一次下注。'
    ],chart:chips('同一張 765，面對三種下注尺寸，跟注比棄牌多多少 EV？',()=>byAK((id,h)=>gain(id,h,'C','F',3)),
      '前兩列 LJ 已經下注，跟完就攤牌。中間兩列 LJ 面對領打。最後兩列 CO 過牌後遇到 BTN 下注。','call')},
  ],
});

export const pricedFourConnected=[sixPairs,theSix,blackTens,queenClubs,fiftyThree];
