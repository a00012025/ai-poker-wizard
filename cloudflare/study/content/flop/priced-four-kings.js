import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../core/board-measures.js';
import {gain,pct} from '../turn/seated-evidence.js';
import {chips,mass,share} from './ring-four-table.js';
import {fraction,left} from './ring-four-spot.js';
import {before,eq,priced} from './priced-four-study.js';

const kingBtn='f80-co-btn-KhKdKc-vs-R11p1',kingCo='f80-co-btn-KhKdKc-X-vs-R4p45';
const one='AsAc',quads=r=>r.combo.includes('Ks');
const fromLate=(name,read)=>[kingBtn,kingCo].map(id=>[nodes[id].actor+' '+name,read(id)]);

const oneKing=priced('one-king',one,[kingBtn,kingCo],{
  title:'桌上三張 K，你有 AA。遇到的四條少了，怎麼更容易輸？',
  tags:['KKK','AA','四條','葫蘆','疊牌面'],
  focusByNode:{[before(kingBtn)]:'KQo',[before(kingCo)]:'KQo'},
  intro:'80bb，CO 開到 2.3bb，你在 BTN 拿 A♠️A☘️ 加到 8bb。CO 加到 21bb，你跟注。翻牌 K❤️K🔷K☘️，底池 44.5bb，還有 59bb。CO 打 11.1bb。你已經有三張 K 帶兩張 A，只有黑桃 K 在前面。',
  question:'交換座位。這次你在 CO 拿同一手 AA，照剛才的尺寸加到 21bb。BTN 跟注。翻牌你過牌，他打 4.45bb。哪一桌更常遇到四條？',
  feedback:'第二桌。BTN 拿黑桃 K 打小注的牌合計不到一組，卻占這一注將近兩成。CO 打 11.1bb 有將近三組四條，只占一成左右。算完組數要記得除以對方所有會這樣打的牌。',
  transfer:'你在 BTN 拿 A♠️A☘️，對方拿 Q♠️Q☘️。轉牌 Q❤️，對方已經有三張 Q。你的葫蘆還領先嗎？河牌 Q🔷 呢？',
  resolution:'轉牌對方仍要用三張 K 配兩張 Q，輸給你的三張 K 配兩張 A。河牌再來 Q，他就有四條 Q。桌上還是三張 K，只有拿了最後一張 K 才能湊到四條 K。',
  rule:'先固定你正在面對哪一注，扣掉手牌，算出比你大的牌在這一注裡占多少。再看落後時還能怎麼追，以及領先時有哪些牌會反超。',
  sections:[
    {title:'先找出兩桌各自少見的動作',paragraphs:[
      '第一桌，BTN 拿 AA 跟完翻前的 21bb，六組都在。CO 打 11.1bb 很常見，約占全部手牌的 81%。',
      '第二桌的關鍵在你先過牌。CO 整體過牌率只有 1.08%，拿 AA 過牌約 1.28%。你拿六組 AA 加到 21bb，翻牌過牌後只剩 0.077 組。',
      'BTN 看到你過牌，約 84% check back，13.83% 打 4.45bb。我們要研究的是這個少見的場景。回到翻牌第一次行動，你拿 AA 更常自己打 11.1bb。'
    ],chart:chart('CO 拿 AA 是先打，還是等 BTN 下注？',()=>[
      ['整體先打 11.1',rate(before(kingBtn),'R11.1')],['AA 先打 11.1',rate(before(kingBtn),'R11.1','AA')],
      ['整體過牌',rate(before(kingBtn),'X')],['AA 過牌',rate(before(kingBtn),'X','AA')]],
      '每列都從 CO 剛看見三張 K 的時候算起。最後一列選了過牌，才輪到 BTN 考慮打小注。',['raise','raise','call','call'])},
    {title:'最後一張黑桃 K 可以配什麼？',paragraphs:[
      '你在 BTN 拿黑色 AA。CO 拿黑桃 K 可以配 A🔷 或 A❤️，這兩手合起來就有約 1.03 組打 11.1bb。再算所有其他 Kx，總共 2.74 組四條。',
      '換你坐 CO，黑桃 A 還在自己手上。BTN 翻前跟進來的 AK 只有同花，唯一能配黑桃 K 的黑桃 A 已經被你拿走。他還能用 KQ、KJ、KT 和一些更小的同花 Kx 下注，四條合計只剩 0.91 組。',
      '再看圖中最後兩列。第一桌的 2.74 要除以 26.64，約 10.29%。第二桌的 0.91 要除以 4.71，約 19.29%。拿 AA 遇到小注這次，反而更常落後。'
    ],chart:mass('你在哪個位置，對方的下注裡有幾組四條？',()=>[
      ...fromLate('遇到四條',id=>left(id,one,quads)),...fromLate('全部下注',id=>left(id,one))],
      '最後兩列包含前兩列。兩個分母都已扣掉你自己的黑桃 A 和梅花 A。')},
    {title:'真有四條，還要分他拿的是 AK 還是 KQ',paragraphs:[
      '回到第一桌。讓 CO 拿 K♠️Q☘️，轉牌 A❤️。你有三張 A 配兩張 K，對方還是四條 K。河牌 A🔷 一來，你有四條 A，這才反超。',
      '翻牌時只剩兩張 A，必須剛好一起發出來。990 種轉河裡只有一種會贏。如果 CO 改拿 A🔷K♠️，轉牌同樣是 A❤️，最後一張 A 已經在對手手上，河牌沒有贏法。',
      '兩手對你來說幾乎都贏不了。值得留意的是，第一桌的 AK 有超過一組，第二桌你把它整個擋掉了。光憑這一點，還是猜不出四條在對手下注裡的占比。'
    ],chart:chart('對上 CO 的四條 K，AA 還能分到多少？',()=>['','Ah'].flatMap(t=>
      ['KsQc','AdKs'].map((v,i)=>[(t?'轉牌 ':'翻牌 ')+(i?'遇到 AK':'遇到 KQ'),share(nodes[kingBtn].board+t,one,v)])),
      '下方把對手的梅花 Q 換成方塊 A。留意原本能讓你贏的河牌還能不能發出來。'),
      riverStudy:{board:'KhKdKcAh',seats:['BTN','CO'],hands:[[one],['KsQc','AdKs']],initial:'Ad'}},
    {title:'更常碰到四條，還能不能加注？',paragraphs:[
      '把四條之外的牌都加回來。你在 BTN 面對 11.1bb 有 87.39% 權益，拿這組 AA 約 96.5% 跟注。你在 CO 面對 4.45bb 有 77.46% 權益，約 55% 會加到 22.05bb。',
      '第一桌你在後面，跟注之後可以等 CO 在轉牌繼續下注。第二桌你在前面，光跟這筆小注，轉牌再過牌時，BTN 可以直接看河牌。現在加注是另一種讓底池變大的機會。',
      '這只能說明兩桌的選項不同。第二桌加注比跟注只多約 0.10bb，還是條很少走到的路，得留意收斂誤差。不要把這個加注率當成對手比較少拿四條的證據。'
    ],chart:chart('固定黑色 AA，你遇到四條的機率和選擇跟注的頻率',()=>[
      ...fromLate('遇到四條',id=>pct(fraction(id,one,quads))),...fromLate('跟注',id=>rate(id,'C',one))],
      '前兩列是對手下注裡的牌力分布，後兩列是你的決策。兩桌的下注尺寸和先後順序也一起變了。',[null,null,'call','call'])},
  ],
});

const kingSb='f80-lj-sb-KhKdKc-X-vs-R4p6',kingLj='f80-lj-sb-KhKdKc-vs-R4p6';
const aceQueen=['AsQd','AdQs'];
const spadeRows=read=>[kingSb,kingLj].flatMap(id=>aceQueen.map((h,i)=>[
  nodes[id].actor+(i?' 黑桃 Q':' 黑桃 A'),read(id,h)]));
const aceOrQueen=priced('ace-or-queen',aceQueen[0],[kingSb,kingLj],{
  title:'只剩黑桃 K，拿 AQ 想有黑桃 A 還是黑桃 Q？',
  tags:['AQo','四條','阻擋','過牌加注','KKK'],
  focusByNode:{[before(kingSb)]:'AKs',[before(kingLj)]:'KQs'},
  intro:'80bb，LJ 開到 2.3bb。你在小盲拿 A♠️Q🔷 加到 10.3bb，LJ 加到 22bb，你跟。翻牌 K❤️K🔷K☘️，底池 46bb，還有 58bb。你過牌，LJ 打 4.6bb。你拿桌上的三條 K 配 A、Q。',
  question:'把 A♠️Q🔷 換成 A🔷Q♠️，牌力和踢腳都沒變。你想擋住 A♠️K♠️ 還是 K♠️Q♠️？如果你坐在 LJ，這次小盲主動打 4.6bb 呢？',
  feedback:'在小盲想拿黑桃 A，到了 LJ 想拿黑桃 Q。先查兩家各用哪一種 AK 和 KQ 打到翻牌，答案就出來了一大半。',
  transfer:'你在小盲拿 A♠️Q🔷，LJ 拿 A🔷K♠️。轉牌和河牌連續兩張 A，你有機會反超嗎？',
  resolution:'兩張 A 發完，你只有三張 A 和三張 K，最好五張是三張 A 配一對 K。LJ 手上有最後一張 K，四條仍然贏。拿一張 A 只能減少他配到四條的機會，碰上四條還是輸。',
  rule:'同樣是想擋掉對手的 Kx，先問他是 4bet 的人，還是跟 4bet 的人。會加注的同花 AK，未必也會平跟。再核對哪幾組會用這個尺寸下注。',
  sections:[
    {title:'先看 4bet 的人怎麼拿到黑桃 K',paragraphs:[
      '桌上的三張 K 已經用了紅心、方塊、梅花。要拿同花 AK，只剩 A♠️K♠️。這組牌到了 LJ 手裡，能先加到 22bb，看到你過牌再打出 4.6bb，折合約 0.32 組。',
      '反而 K♠️Q♠️ 沒有走到 LJ 這一注。LJ 打小注的 KQ 全都是不同花。你拿黑桃 Q，這批牌一手也擋不到。拿方塊 Q，剛好少一手 K♠️Q🔷。',
      '現在把自己移到 LJ。小盲先打 4.6bb 的牌裡，A♠️K♠️ 消失了，K♠️Q♠️ 卻有約 0.43 組。你想拿哪張黑桃，就跟著對調了。'
    ],chart:mass('對手打 4.6bb 時，你的 AQ 擋掉黑桃 AK，還是黑桃 KQ？',()=>spadeRows((id,h)=>
      left(id,h,r=>r.combo===(id===kingSb?'AsKs':'KsQs'))),
      '前兩列只看 LJ 的黑桃 AK。後兩列只看小盲的黑桃 KQ。零組的地方，是你拿走了對手需要的那張黑桃。')},
    {title:'還有那些不同花的 AK',paragraphs:[
      '你在小盲拿黑桃 A，對手還有三種不同花 AK 能打這一注。但三種合起來也只有約 0.024 組。你拿方塊 A，雖然擋到其中一種，卻把整組同花 AK 放了回去。',
      '你在 LJ 拿黑桃 Q，小盲不只有同花 KQ 被擋掉。你手上的方塊 A 同時擋住 A🔷K♠️，這一組就值約 0.12 組。手裡兩張牌都在幫忙。',
      '把對手所有可能的四條加起來，除以這一注還剩的總組數。兩桌都一樣，拿到能擋住四條的黑桃，碰到四條的機會就會降低。'
    ],chart:chart('你的位置和花色，讓對方的四條占這一注多少？',()=>spadeRows((id,h)=>pct(fraction(id,h,quads))),
      '分母已經扣掉你的兩張底牌。前兩列是小盲過牌後遇到下注，後兩列是 LJ 遇到小盲直接領打。')},
    {title:'三張 K 配上 AQ，哪些牌還贏得了？',paragraphs:[
      '翻牌 KKK，對手只要拿一手口袋對，就已經有葫蘆。轉牌發 A，AQ 反而用三張 K 配兩張 A 領先 TT。河牌就算再發 T，對方也贏不了。只有河牌發最後一張 K，兩家才能用桌上的四條 K 和 A 踢腳平分。',
      '若轉牌發最後一張 K，兩家都用桌上四條。你用 A 當踢腳，對方的 TT 只能用一張 T。遇到另一手 AQ 則兩家都用 A 平分。',
      '發完所有轉河，你在小盲拿黑桃 A 有 38.64% 權益，拿黑桃 Q 只有 34.04%。當你坐在 LJ，順序倒過來。這還包含你擋掉的 AA、QQ 和其他手牌，不能只從四條比例直接相減。'
    ],chart:chart('假設不再下注，兩種 AQ 各能分到多少底池？',()=>spadeRows(eq),
      '每列都只對已經打出 4.6bb 的牌。只換自己手裡的花色，不更動對手原來用哪些牌下注的策略。')},
    {title:'面對一樣的 4.6bb，兩手都跟得下去',paragraphs:[
      '你在小盲，兩手 AQ 跟注的 EV 都高於棄牌。拿黑桃 A，光跟就多約 6.93bb。換成黑桃 Q，只多約 2.06bb。來到 LJ，改成拿黑桃 Q 跟注比較值錢。',
      '如果想加到 22.8bb，還要另跟平跟的 EV 比。小盲拿黑桃 A 有約 52% 會這樣加，和跟注卻只差約 0.10bb。這點差額要留意收斂誤差。',
      '所以翻前到翻牌都照這條線走，換花色並沒有把跟注變成虧損。真正容易低估的，是明明自己拿不同花 AQ 不可能成花，拿哪一張黑桃還是能差到好幾 bb。'
    ],chart:chips('面對 4.6bb，兩種 AQ 跟注比棄牌多多少？',()=>spadeRows((id,h)=>gain(id,h,'C','F',3)),
      '四列都從輪到你回應時開始比較。前後兩家遇到的下注者不同，所以一次先比較同位置的兩列。','call')},
  ],
});

const rainbow='f80-lj-sb-Ks7d2h-vs-R4p6',club='f80-co-btn-Ks7s2s-X-vs-R4p45',blind='f80-lj-sb-Ks7s2s-X-vs-R11p5';
const queens=['QsQc','QhQc'];
const byQueen=(id,read)=>queens.map((h,i)=>[nodes[id].actor+(i?' 紅心 Q':' 黑桃 Q'),read(id,h)]);
const flush=r=>r.combo[1]==='s'&&r.combo[3]==='s';
const spadeQueen=priced('spade-queen',queens[0],[blind,club,rainbow],{
  title:'K72 三張黑桃，拿黑桃 Q，還有幾手同花能追過去？',
  tags:['QQ','同花面','四條','葫蘆'],
  focusByNode:{[before(blind)]:'A4s',[before(club)]:'98s',[before(rainbow)]:'KQs'},
  intro:'80bb，LJ 開到 2.3bb。你在小盲拿 Q♠️Q☘️ 加到 10.3bb，LJ 加到 22bb，你跟。翻牌 K♠️7♠️2♠️，底池 46bb，你還有 58bb。你過牌，LJ 打 11.5bb。再來一張黑桃，你就有同花。',
  question:'如果他已經有同花，你想等哪張牌？換到 CO，你拿同一手 QQ 過牌後遇到 BTN 打一成底池，還想等同一張嗎？',
  feedback:'面對 LJ 這一注，如果他已經有同花，每一組都拿著 A♠️。再來黑桃也追不過。換成 BTN 這一注，他的成花裡約七成沒有 A♠️。黑桃 Q 這次真的能讓你追過去。',
  transfer:'你在 CO 拿 Q♠️Q☘️，BTN 拿 9♠️8♠️。轉牌 Q🔷，河牌 A♠️。兩家都能用桌面上的 A♠️ 和 K♠️，接下來比哪一張？',
  resolution:'你的第三張是 Q♠️，BTN 最大的一張底牌是 9♠️。你用 A、K、Q、7、2，贏過他的 A、K、9、8、7。',
  rule:'同花面拿第二大的黑桃，先數對手已經成花的牌裡有幾手帶 A♠️。還沒成花的單張 A♠️ 也要另外找出來，別把剩下的黑桃全部當成勝張。',
  sections:[
    {title:'先到彩虹面看一次黑桃 Q',paragraphs:[
      '保留 LJ 和小盲的翻前行動，這次你坐在 LJ。翻牌 K♠️7🔷2❤️，小盲先打 4.6bb。這一注只占他全部手牌的 1.57%。你拿黑色 QQ，約 98% 會跟。',
      '即使拿 Q♠️，梅花 Q 也幫不上忙。桌上只有一張黑桃，再連發兩張，你手裡加桌面一共才四張。把 Q♠️ 換成 Q❤️，對這一注的權益還高了一點。',
      '回到自己在小盲，翻出三張黑桃，過牌遇到 LJ 打 11.5bb。拿 Q♠️Q☘️ 有約 51% 權益，Q❤️Q☘️ 只剩約 31%。先留意同一桌兩列的差距，兩桌之間還換了座位和下注尺寸。'
    ],chart:chart('同樣是 QQ，換進黑桃 Q 對攤牌權益有什麼影響？',()=>[rainbow,blind].flatMap(id=>byQueen(id,eq)),
      '前兩列是 LJ 對小盲的 4.6bb。後兩列是小盲對 LJ 的 11.5bb。每桌都固定梅花 Q。')},
    {title:'黑桃 Q 能不能壓過已經成花的牌？',paragraphs:[
      '固定你拿黑色 QQ。翻牌 K♠️7♠️2♠️，LJ 拿兩張黑桃打 11.5bb 的牌，合計只有約 0.042 組。當中有 A♠️4♠️ 和 A♠️8♠️。最大的黑桃全在他手上。',
      '換一桌，CO 開到 2.3bb，BTN 加到 8bb。你在 CO 加到 21bb，他跟。翻牌相同，底池 44.5bb。你過牌，BTN 打 4.45bb，後手還有 59bb。',
      '這次對方已經成花的牌有 1.05 組。除了 A♠️ 配另一張黑桃，也有 9♠️8♠️、J♠️T♠️ 等較小的同花。每一組都贏你，但翻出第四張黑桃，形勢就會改變。'
    ],chart:mass('你拿黑色 QQ，對方打出的同花各有幾組？',()=>[blind,club].flatMap(id=>[true,false].map(big=>
      [nodes[before(id)].actor+(big?' 有黑桃 A':' 沒黑桃 A'),left(id,queens[0],r=>flush(r)&&r.combo.includes('As')===big)])),
      '只算對手有兩張黑桃的牌。沒有 A♠️ 時，K♠️ 在桌上、Q♠️ 在你手裡，對手最大的黑桃最多是 J。')},
    {title:'轉牌 Q🔷，先把十張能贏的河牌列出來',paragraphs:[
      '你還在 CO，BTN 拿 A♠️4♠️。轉牌 Q🔷，你變成暗三條。三張 K、三張 7 和三張 2 都能讓你湊成葫蘆，最後一張 Q 讓你湊成四條。合計十張。',
      '現在只換對方的牌，改成 9♠️8♠️。十張都還在。六張已知黑桃以外，剩下七張黑桃都能讓你反超。因為 K、7、2 的黑桃都在桌上，Q♠️ 也已經在你手上，兩批贏法不重複。',
      '把手裡的 Q♠️ 放回去，換上 Q❤️。你仍有暗三條，卻少了剛才七張黑桃。對方一樣拿 9♠️8♠️，你又回到只能贏十張河牌。'
    ],chart:chart('固定轉牌 Q🔷，你的暗三條對兩種同花各有多少權益？',()=>['As4s','9s8s'].flatMap((v,i)=>
      queens.map((h,j)=>[(j?'紅心 Q':'黑桃 Q')+(i?' 對 98':' 對 A4'),share(nodes[club].board+'Qd',h,v)])),
      '十張占 44 張河牌的 22.73%，十七張占 38.64%。先選黑桃 Q，再換兩種對手試試河牌 T♠️。'),
      riverStudy:{board:'Ks7s2sQd',seats:['CO','BTN'],hands:[queens,['As4s','9s8s']],initial:'Ts'}},
    {title:'退回翻牌，別忘了還有一張黑桃的牌',paragraphs:[
      '你拿黑色 QQ。只對 LJ 已經成花的牌，權益只剩 2.83%，還得靠轉河連發兩張追成葫蘆或四條。只對 BTN 已經成花的牌，靠著那些較小的同花，平均能分到 22.83%。',
      '兩家都還有很多手牌沒有成花。遇到單張 A♠️，現在有機會是 QQ 領先，黑桃一來反而是你落後。若對方只拿一對 K 沒黑桃，輪到你等下一張黑桃反超。',
      '算進所有下注，小盲拿黑色 QQ 跟注比棄牌多 16.83bb，換了紅心 Q，差額接近零。CO 面對小注，兩種 QQ 跟注都比棄牌好。這時連對手拿什麼牌都還不知道，不適合拿對上成花的 2.83% 決定要不要跟。'
    ],chart:chips('回到 K♠️7♠️2♠️，跟注比棄牌多多少？',()=>[blind,club].flatMap(id=>
      byQueen(id,(k,h)=>gain(k,h,'C','F',3))),
      '小盲拿黑色 QQ 還有約五成會全下。跟注和全下只差約 0.02bb，要留意收斂誤差。','call')},
  ],
});

const sbTen='f80-lj-sb-KhTd5h-X-vs-R11p5',btnTen='f80-co-btn-KhTd5h-vs-R11p1',coTen='f80-co-btn-KhTd5h-X-vs-R11p1';
const atTen=[sbTen,btnTen,coTen];
const queenBetween=priced('queen-between',queens[0],atTen,{
  title:'KT5 上拿 QQ，面對四分之一底池，哪個位置可以棄？',
  tags:['QQ','中間對','後門花','過牌'],
  focusByNode:{[before(sbTen)]:'AKs',[before(btnTen)]:'AKo',[before(coTen)]:'KQo'},
  intro:'80bb，LJ 開到 2.3bb。你在小盲拿 Q♠️Q☘️ 加到 10.3bb，LJ 加到 22bb，你跟。翻牌 K❤️T🔷5❤️，底池 46bb，還有 58bb。你過牌，他打 11.5bb。兩張 Q 都比 T 大，卻壓不過一張 K。',
  question:'小盲這手牌每次都棄。要是換成 CO 和 BTN 在打 4bet 底池，拿同樣的 QQ，誰會跟注？',
  feedback:'兩邊都跟。BTN 可以在 CO 打出四分之一底池時跟注。CO 先過牌，遇到 BTN 下注四分之一底池也會跟。不過第二種情況很少走到。',
  transfer:'你拿黑色 QQ，對方是 A❤️K♠️，桌上 K❤️T🔷5❤️7❤️。河牌 Q❤️，你用三張 Q 贏過他的一對 K 了嗎？',
  resolution:'他可以把黑桃 K 放到一邊，用紅心 A 配上四張公共牌成花。這一次只有 Q🔷 會讓你的三條贏。算補暗三條的張數，別漏了對方會用同一張牌成花。',
  rule:'比較兩個看似一樣的跟注，先交代下注前有沒有人過牌，再看較大的對子、頂對和聽牌各占多少。能追的牌還得按對手的花色重算。',
  sections:[
    {title:'CO 和 BTN 也有兩條不同的路',paragraphs:[
      '另一桌是 CO 開到 2.3bb，BTN 加到 8bb，CO 加到 21bb，BTN 跟。兩家各剩 59bb。還是 K❤️T🔷5❤️，底池 44.5bb。第一種走法是 CO 先打 11.1bb，約占 52%。你在 BTN，輪到你決定。',
      '第二種走法，CO 先過牌。這一步只有約 0.77%。BTN 看到過牌，再打 11.1bb 的機率約 21%。兩個條件都發生，才輪到在 CO 的你決定。',
      '所以拿 QQ 比較，先把走到面對下注這一步的牌數清楚。CO 原本就很少過牌，留下的六種 QQ 合起來只有 0.046 組。單獨看 Q♠️Q☘️，更只有 0.008 組。'
    ],chart:mass('面對約四分之一底池，各位置還剩幾組 QQ？',()=>atTen.map(id=>[nodes[id].actor,nodes[id].hands.QQ.reach]),
      '小盲等 LJ 下注，BTN 遇到 CO 直接下注，CO 要過牌後等 BTN 下注。組數只按自己之前的行動折算。')},
    {title:'面對誰的下注，手裡的 QQ 最不值錢？',paragraphs:[
      '小盲拿黑色 QQ。LJ 打 11.5bb 的牌約有 5.07 組，光 AA 就有 1.15 組。再加上所有帶 K 的牌約 2.04 組，這兩批合起來就超過六成。',
      '換到 BTN。CO 打 11.1bb 的牌約有 26.38 組，AA 約 2.53 組，帶 K 的約 8.77 組。看起來強牌更多，合計卻只占約 43%。你對全部下注能分到 48.40%，比在小盲多了 14% 以上。',
      'CO 過牌再遇到下注時，黑色 QQ 還有 41.50%。這個位置不能等同小盲。即使兩次都先過牌，BTN 拿到四分之一底池的下注機會，會帶進不同的牌。'
    ],chart:chart('固定 Q♠️Q☘️，對全部下注的攤牌權益',()=>atTen.map(id=>[nodes[id].actor,eq(id,queens[0])]),
      '百分比都從對手已經下注時起算。前面那張圖的組數很少，影響的是多常遇到這手，兩件事分開看。')},
    {title:'轉牌 7❤️，碰上同一對 K 也有兩種算法',paragraphs:[
      '回到小盲。假設你先跟了，LJ 拿 A♠️K♠️。轉牌 7❤️，你拿兩張黑色 Q，河牌還有最後兩張 Q 可贏。對手拿的黑桃跟桌面上的紅心配不起來。',
      '把他手上的 A 換成紅心。Q❤️ 雖然能讓你補暗三條，對手卻有同花。這手不同花 AK 在 LJ 的下注中只有約 0.006 組，不常遇到。在另一桌 CO 直接打 11.1bb 的牌裡，這組 A❤️K♠️ 卻有約 0.54 組。',
      '現在換自己拿 Q❤️Q☘️。對黑桃 AK，九張紅心和兩張 Q 各自都能贏。對 A❤️K♠️，拼同花的路整條都沒了，剩下的兩張 Q 才是你要等的牌。'
    ],chart:chart('轉牌 7❤️，QQ 對上兩種 AK 還有多少權益？',()=>['AsKs','AhKs'].flatMap((v,i)=>
      queens.map((h,j)=>[(j?'紅心 Q':'黑色 QQ')+(i?' 對紅心 A':' 對黑桃 A'),share(nodes[sbTen].board+'7h',h,v)])),
      '每列假設兩人都走到這張轉牌，只算攤牌結果。下方先保留河牌 Q❤️，交換對手手上的 A。'),
      riverStudy:{board:'KhTd5h7h',seats:['SB','LJ'],hands:[queens,['AsKs','AhKs']],initial:'Qh'}},
    {title:'回到翻牌，紅心 Q 能讓誰改變主意？',paragraphs:[
      '在小盲，黑色 QQ 跟注比棄牌少約 2.02bb，紅心 Q 配梅花 Q 跟注多約 0.18bb。後者在原解有 46.1% 會跟，差額靠近零，要留意收斂誤差。',
      '在 BTN，兩組 QQ 都跟，紅心 Q 讓跟注 EV 多約 4.53bb。到了 CO，有紅心的這組還會拿來加注。不過跟注、加到 33.1bb 和全下之間只差不到 0.03bb。',
      '三個位置都能用到紅心 Q。只有小盲那手黑色 QQ，原本就已經落在跟注划不來的一邊，讓我們看見換一個花色連要不要棄牌都會變。'
    ],chart:chips('三個位置各自比較，跟注比棄牌多多少 EV？',()=>atTen.flatMap(id=>
      byQueen(id,(k,h)=>gain(k,h,'C','F',3))),
      '前兩列是 11.5bb，中間兩列和最後兩列都是 11.1bb。最後兩列的 CO 已經過牌，不能和 BTN 直接面對下注混在一起。','call')},
  ],
});

const redAce=['AhQc','AcQh'];
const redRows=read=>[sbTen,btnTen].flatMap(id=>redAce.map((h,i)=>[
  nodes[id].actor+(i?' 紅心 Q':' 紅心 A'),read(id,h)]));
const heartOrClub=priced('heart-or-club',redAce[0],[sbTen,btnTen],{
  title:'KT5 聽卡順，小盲拿紅心 Q 會推，拿紅心 A 卻幾乎都跟？',
  tags:['AQo','阻擋','卡順','後門花','全下'],
  focusByNode:{[before(sbTen)]:'AKs',[before(btnTen)]:'AKo'},
  intro:'80bb，LJ 開到 2.3bb。你在小盲拿 A❤️Q☘️ 加到 10.3bb，遇到 22bb 之後跟注。翻牌 K❤️T🔷5❤️，底池 46bb。你過牌，LJ 打 11.5bb。你還有 58bb，來 J 能成順，連來兩張紅心也有機會成花。',
  question:'把紅心放到 Q 上，改拿 A☘️Q❤️。你少了追最大同花的機會，卻更常推。對方有哪手頂對，正好被你拿走了？',
  feedback:'A☘️K☘️。LJ 常拿同花 AK 走到這裡，手上有梅花 A 就能少碰到他。想讓同花 AK 用上紅心 A 卻很難，因為紅心 K 已經在桌上。',
  transfer:'對手拿 A🔷K🔷，轉牌 J❤️，河牌 Q❤️。你拿 A❤️Q☘️。雙方都能湊到 A 到 T 的順子，為什麼你可以獨贏？',
  resolution:'你拿 A❤️ 配桌上四張紅心，湊成 A high 同花。桌上 T 是方塊，所以沒有皇家同花順。河牌換成 Q♠️，同花不見了，雙方才平分。',
  rule:'用 AK 當你想擋的頂對，要拆成同花和不同花。桌上 K 的花色決定了哪些同花 AK 還在，翻前的選牌決定了擋住不同花 AK 值多少。',
  sections:[
    {title:'先把手上的紅心放在不同的位置',paragraphs:[
      '小盲拿 A❤️Q☘️，約 98% 跟 11.5bb。換成 A☘️Q❤️，約 65% 推，其餘幾乎都加到 34.25bb。前者只跟，後者把底池加大。兩手都很少棄牌。',
      '換一桌。CO 開到 2.3bb，你在 BTN 加到 8bb，遇到 21bb 跟注。翻牌一樣是 K❤️T🔷5❤️，底池 44.5bb。CO 打 11.1bb，你還有 59bb。',
      '這一桌改成紅心 A 約六成推，紅心 Q 約四成推。要弄清楚哪裡變了，先把對手會怎麼用 AK 打到這裡列出來。'
    ],chart:chart('都是四分之一底池，兩種 AQ 直接推的頻率',()=>redRows((id,h)=>rate(id,'RAI',h)),
      '小盲已經過牌，等 LJ 下注。BTN 則直接遇到 CO 下注。圖裡只數全下，另有非全下加注。','jam')},
    {title:'手上的 A 擋住了哪一種頂對？',paragraphs:[
      '小盲拿 A❤️Q☘️。對方的三組同花 AK，黑桃、方塊、梅花都還在。你雖然擋住紅心 A 配其他三種 K，可是這三手合計只有約 0.018 組會走到 LJ 這一注。',
      '換成 A☘️Q❤️。剛才三手都回來了，卻擋住約 0.44 組 A☘️K☘️。連同其他不同花 AK 算進去，對方剩下的 AK 從 1.36 組降到約 0.92 組。',
      '換你在 BTN。CO 用 A❤️ 配其他三種 K 下注合計約 1.59 組，光 A☘️K☘️ 卻只值 0.34 組。這次少遇到 AK 的反而是有紅心 A 的你。'
    ],chart:mass('你手裡的紅心決定對手剩下多少 AK 下注',()=>redRows((id,h)=>left(id,h,r=>r.key.startsWith('AK'))),
      '扣完底牌，按對手翻前和這次下注的頻率加權。這裡只算已經下注的 AK，還沒看對手會不會跟注全下。')},
    {title:'紅心 A 擋住的也有同花聽牌',paragraphs:[
      '回到小盲。你拿紅心 Q，LJ 剩下的同花聽牌全都帶紅心 A，其中有 A❤️4❤️ 和 A❤️8❤️。這些牌合起來只有 0.057 組。你自己拿紅心 A，連這些都沒了。',
      '在 BTN 拿紅心 A，對面還有 T❤️9❤️ 和 J❤️9❤️ 這類聽牌。你再把 A 換成梅花，CO 光用紅心 A 配另一張紅心下注的牌就多了約 0.69 組。',
      '對手會拿哪些頂對或同花聽牌跟注全下？又會放掉哪些？這張圖只算到他下注那一步，看不出他會拿哪些牌繼續，所以還要對照原解各個行動的 EV。'
    ],chart:mass('拿兩種 AQ，對手還能用幾組同花聽牌下注？',()=>redRows((id,h)=>
      left(id,h,r=>r.combo[1]==='h'&&r.combo[3]==='h')),
      '你手上只有一張紅心，還得連來兩張才能成花。對手拿兩張紅心，只差一張。')},
    {title:'兩手權益只差 0.07%，選擇卻很不同',paragraphs:[
      '面對 LJ，兩種 AQ 跑完轉河的權益分別是 37.30% 和 37.23%。你拿紅心 A，全下比跟注少約 0.63bb。拿紅心 Q，全下比跟注多約 0.66bb。兩次比較的方向剛好對調。',
      '面對 CO，紅心 A 和紅心 Q 的全下頻率也不同，但兩手的全下和跟注 EV 都只差不到 0.1bb。這裡有收斂誤差，沒必要硬記哪一手該推到六成。',
      '最後把對手固定成 A🔷K🔷，轉牌發 J❤️。你已經成順。讓河牌在 Q❤️ 和 Q♠️ 之間切換，看看什麼時候能多拿半個底池。'
    ],chart:chips('全下比跟注多多少 EV？',()=>redRows((id,h)=>gain(id,h,'RAI','C',3)),
      '小盲拿紅心 Q，加到 34.25bb 也只比全下多約 0.05bb。下方的河牌練習只比較攤牌，不假設對手一定跟注全下。','jam'),
      riverStudy:{board:'KhTd5hJh',seats:['SB','LJ'],hands:[redAce,['AdKd']],initial:'Qh'}},
  ],
});

export const pricedFourKings=[oneKing,aceOrQueen,spadeQueen,queenBetween,heartOrClub];
