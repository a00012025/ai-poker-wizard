import {chart} from '../../lesson-chart.js';
import {rankDraws} from '../../postcombo.js';
import {showdown} from './deep-family.js';
import {middleLesson,versusBlind} from './middle-short-study.js';
import {boards} from './small-depth-study.js';
import {count,equity,firstBets,opening,portion,range} from './short-report-study.js';

const [early,button]=['UTG+1','BTN'].map(seat=>versusBlind(35,seat,'gap1'));
const both=(m,label,read)=>boards(m).map(r=>[label+' '+r.label,read(r)]);
const hero='5s4s',straight='6s3s';
const aceHigh=x=>x.category===0&&x.hand[0]==='A';
const equityOfPair=(m,label,keep)=>both(m,label,r=>equity(m,m.opener,r.board,hero,keep));
const threeOnTurn=board=>({board:board+'3h',seats:['BB','UTG+1'],hands:[[hero,straight],['AsKc']],initial:'2d'});

export const middleFours=middleLesson('fours',early,'54s',{
  series:'middle-deep',also:[button],tags:['低張','兩對','順子','領打','A high','單缺口'],
  focusByNode:{[opening(early)]:'AKo',[opening(button)]:'AKo'},
  title:'從最小兩對換成頂兩對，54 反而少贏一點？',
  intro:'35bb，UTG+1 開到 2.2bb，你在大盲用 5♠️4♠️ 跟。翻出 7❤️5🔷4☘️，中最小兩對。換成 5🔷4☘️2❤️，一樣的兩張底牌，現在是頂兩對。',
  question:'兩張都是彩虹面，也都有可能被人翻到順子。哪一次大盲更常領打？哪一次你的 54 對開池範圍有比較高的權益？',
  feedback:'兩個答案都是 754。領打的差距有 30% 以上，54 本身卻只差 1%。先看看大盲有哪些順子，再回頭找開池方最常拿到的散牌。',
  sections:[
    {title:'開池方還在等你過牌',paragraphs:[
      '754 上，大盲有 36.56% 自己先打，也就是領打。大盲過牌的時候，UTG+1 有約 48% 下注。兩個數字不能直接比較，因為並非每一局都輪得到 UTG+1 決定要不要下第一注。',
      '把同一張翻牌發一百次。大約三十七次大盲先打，只有剩下的六十三次能讓 UTG+1 主動下注。六十三次乘上 48%，最後約三十一次由開池方先打。',
      '542 上，大盲只剩約四次領打。即使過牌後 UTG+1 的下注頻率還是差不多，有機會輪到他的次數多了，結果變成約四十五次由他下第一注。'
    ],chart:chart('每一百次發出這張翻牌，第一注是誰下的？',()=>firstBets(early),
    '雙方過牌的次數也從約三十三次變成五十二次。這裡看整段範圍，還沒單獨挑出 54。','raise',' 次',2)},
    {title:'大盲明明多了順子，怎麼反而很少打？',paragraphs:[
      '先把你的 54 蓋回去。754 上，86 是最大順。翻前大盲有四組同花和約 10.44 組不同花的 86 平跟，另外還有四組 63s 可以湊成小一號的順子。合起來 18.44 組。',
      '換到 542，63 變成最大順，大盲卻只跟了同花那四組。剩下是 A3 做成的五高順，約 15.68 組。總順子多了一點，最大順卻少掉十組多。',
      '對手還剛好多了四組 A3s。大盲拿 A3 打大底池，如果對手也拿 A3，兩邊都沒補成同花時，只能各分一半。前一張翻牌上，UTG+1 連 86、63 都沒有開，兩種順子都在大盲手上。'
    ],chart:chart('只看大盲翻前平跟的牌，翻出幾組順子？',()=>[
      ...both(early,'所有順子',r=>count(range(early,'BB',r.board),x=>x.category===4)),
      ...both(early,'最大順',r=>count(range(early,'BB',r.board),x=>x.hand.startsWith(r.label==='754'?'86':'63')))
    ],'用平跟頻率換算組合數，先移除公共牌。最大順是所有順子的一部分。',null,' 組')},
    {title:'還有八十幾組 A high，沒中對也有機會追',paragraphs:[
      '先把兩家最強的順子放一邊。754 上，UTG+1 有八十幾組還沒成對、也沒有成順的 A high。A8s 來一張 6 能成順，A6s 來 3 或 8 都行。這一群還包括 A3s 和 A2s。',
      '換成 542，先把已經成順的 A3s 拿掉，A high 還是八十幾組。這時候從最普通的 AK、AQ 到較小的 A8，轉牌只要來一張 3，通通可以湊出 A2345。',
      '回到大盲拿 54。很值得想一下，現在小注想讓對手棄牌的那批兩張高牌，還有多少完全沒有補順的機會？'
    ],chart:chart('UTG+1 有多少組 A high？其中幾組下一張就有機會成順？',()=>[
      ...both(early,'A high',r=>count(range(early,'UTG+1',r.board),aceHigh)),
      ...both(early,'能補順',r=>count(range(early,'UTG+1',r.board),
        x=>aceHigh(x)&&rankDraws(r.board,x.hand).next.length))
    ],'還沒指定大盲的底牌。一手有兩個點數可以補順，也只占一組。',null,' 組')},
    {title:'轉牌固定 3❤️，把 AK 翻開',paragraphs:[
      'UTG+1 先拿 A♠️K☘️。754 上，大盲的 5♠️4♠️ 仍然領先。河牌四張 2 讓對手成順，四張 6 則把順子排在公共牌上，兩家平分。剩下三十六張都由大盲拿走。',
      '換成 542，大盲剛才歡迎的兩張高牌，這次轉牌已經超車。四十四張河牌裡，你只剩兩張 5 和兩張 4 能補成葫蘆獨贏。來 A 或 6，還能分一半。',
      '如果大盲拿的是 6♠️3♠️，會有相同的麻煩嗎？先把兩手在翻牌的攤牌權益排在一起看，再試試看下面的轉牌。'
    ],chart:chart('還沒發 3❤️ 以前，大盲這兩手對 A♠️K☘️ 能分到多少？',()=>[
      ...both(early,'54',r=>showdown(r.board,hero,'AsKc')),
      ...both(early,'63',r=>showdown(r.board,straight,'AsKc'))
    ],'先看 754 再來 3❤️。按一下河牌 2🔷，比較大盲拿 54 和拿 63 的結果。',null,'%',2),riverStudy:threeOnTurn('7h5d4c')},
    {title:'把那些 A high 暫時拿掉，結果倒過來了',paragraphs:[
      '回到 542 再來 3❤️。大盲拿 63，手上還有一張 6，排得出六高順，對手的五高順贏不了。和剛才的 754 一樣，只要河牌沒再發一張 6，就可以獨贏。',
      '這次固定 5♠️4♠️，把 UTG+1 翻前開池的牌全部放回來。每組對手底牌都算完 990 種轉河牌，平手各取一半，再按翻前組合數加權。最小兩對有 83.44%，頂兩對反而只有 82.35%。',
      '要確認 A high 有多重要，可以只移掉仍是散牌的 A high。保留 A3 成順、A5 中對，以及其餘手牌原本的比重。這次 542 的頂兩對反過來多贏 2%。'
    ],chart:chart('5♠️4♠️ 對開池範圍的攤牌權益',()=>[
      ...equityOfPair(early,'完整'),...equityOfPair(early,'移掉 A high',x=>!aceHigh(x))
    ],'這個比較只改掉對手的一部分底牌，沒有重算雙方策略。下方回到 542 再來 3❤️，試試看 6☘️。',null,'%',2),riverStudy:threeOnTurn('5d4c2h')},
    {title:'如果是 BTN 開池，頂兩對又贏回來了',paragraphs:[
      '現在把開池位置換到 BTN。籌碼仍然 35bb，也開到 2.2bb。大盲還是拿同一組 5♠️4♠️。542 上，對方會有更多 A high 嗎？',
      '看組數會。BTN 拿到 AK、AQ 之外，還能拿很多不同花的小 A 開池。但他也開了更多不帶 A 的牌。扣掉 54 和公共牌，還沒中對或成順的 A high 占比，從 UTG+1 的約 31% 下降到 BTN 的 21%。',
      '754 也有變化。開池方現在多了四組 86s，可以直接拿到最大順。兩張翻牌也隨開池位置改變，54 對上 BTN，換成頂兩對反而多贏了一點。'
    ],chart:chart('同樣拿 5♠️4♠️，換一個開池位置再發到底',()=>[
      ...equityOfPair(early,'UTG+1'),...equityOfPair(button,'BTN')
    ],'先按每個位置自己的翻前開池頻率加權，再移除不能同時出現的牌。沒有只挑會在翻牌繼續打的對手。',null,'%',2)},
    {title:'那領打方向也會互換嗎？',paragraphs:[
      '對 BTN 也是 754 領打更多。甚至這次對手有最大順，大盲在 754 的領打率還略高於面對 UTG+1。單看誰有最大順，也沒有辦法把這四個數字排對。',
      '實戰先找兩家能拿什麼牌把底池造大。再往下看一層，有哪些兩對、頂對和聽牌現在值得下注，向較弱牌拿價值？對手如果 check back，哪些看似無害的高張，下一張就能讓你不敢再下注拿價值？',
      '754 和 542 讓你分開練這兩個判斷。兩組的領打方向相同，54 的權益卻會因對手位置而反轉。要看一手牌會不會跟著整體策略走，下一桌讓 LJ 開池。先在 754 比較 6♠️6☘️ 和 8♠️8☘️，再拿回這手 54。'
    ],chart:chart('同一組翻牌換開池位置，大盲多常領打？',()=>[early,button].flatMap(m=>
      both(m,'對 '+m.opener,r=>r.bet)),
    '前兩列由 UTG+1 開池，後兩列由 BTN 開池，看的都是大盲整段範圍。接著換 LJ 和 HJ 開池，同樣是 35bb，逐手看大盲怎麼打。','raise')}
  ],
  transfer:'754 上拿 63，真的要像拿第二大順子一樣擔心對方有 86 嗎？',
  resolution:'先看對手。這組 UTG+1 沒有開 86，63 當下已經領先他所有底牌。BTN 翻前有開四組 86s，拿 63 又會擋到其中一組，剩下三組可以同時出現。',
  rule:'數完誰有最大順，再找出對手最常拿到的散牌。它們能靠哪張轉牌反超，經常決定你願不願意等。'
});

const [lj,hj]=['LJ','HJ'].map(seat=>versusBlind(40,seat,'run'));
const suited=m=>boards({...m,family:'mono'})[0];
const straightFlops=m=>[boards(m)[1],suited(m)];
const hands=[['紅心 54','5h4h'],['紅心 95','9h5h'],['黑桃 95','9s5s']];
const eight={board:'8d7h6h8h',seats:['BB','LJ'],hands:[hands.map(([,h])=>h),['AhTh']],initial:'9h'};
const five={...eight,board:'8h7h6h5h',hands:[['9s5s'],['AhTh']],initial:'4h'};
const againstAce=r=>hands.map(([label,h])=>[label,showdown(r.board,h,'AhTh')]);

export const middleSixes=middleLesson('sixes',lj,'95s',{
  series:'middle-deep',also:[hj],tags:['三連','領打','同花面','同花順','阻擋'],
  focusByNode:{[opening(lj)]:'T9s',[opening(hj)]:'T9o'},
  title:'大盲領打 34% 的 876，為什麼換成 HJ 開池就只剩 14%？',
  intro:'40bb，LJ 開到 2.3bb，大盲拿 9♠️5♠️ 跟。翻出 9❤️8🔷7❤️，頂對，還差一張 6 可以補順。假設把 9❤️ 換成 6❤️，你已經有九高順了。',
  question:'換成 HJ 開到同樣大小，大盲也拿著同一手順子。領打的理由會跟剛才一樣嗎？',
  feedback:'先從兩家各自有多少順子看起。換成 HJ 開池，大盲保留的順子差了不到一組，對手的順子卻多了一倍。再換一次花色，看看哪一手能把比自己大的同花順也擋掉。',
  sections:[
    {title:'同樣兩張紅心，先把 9 換成 6',paragraphs:[
      '翻牌 9❤️8🔷7❤️，無論是 LJ 還是 HJ 開池，大盲在報表裡都看不到領打。過牌以後，兩家開池方都約有七成下注。',
      '換到 8🔷7❤️6❤️，現在輪到大盲先打。對 LJ，每一百次有三十四次。對 HJ，只有十四次。兩個開池位置只隔一格，底池一樣是 6.1bb，怎麼會差上二十次？'
    ],chart:chart('40bb，面對兩個開池位置，大盲各有多常領打？',()=>[lj,hj].flatMap(m=>
      both(m,'對 '+m.opener,r=>r.bet)),
    '兩張翻牌都來自同一組三連張報表。先看整個大盲跟注範圍，還沒有指定誰拿 95。','raise')},
    {title:'先數大盲的順子，再把對手也算進來',paragraphs:[
      '對 LJ，987 上大盲有約三十三組順子。換成 876，有三十五組左右。多這兩組，應該很難解釋領打怎麼多了 30% 以上。',
      '換個方向。987 上，LJ 開了全部十六組 JT，還有兩組多的 65s。換成 876，最大順要拿 T9。LJ 開了四組 T9s，T9o 卻一組都沒有開。95 和 54 也沒有。',
      '各自除以自己翻前走到這裡、又沒有跟公共牌衝突的總組數。987 上，大盲雖然有更多組順子，但開池方每一百手裡反而有比較多順子。到了 876，大盲的順子才明顯占優。'
    ],chart:chart('還沒指定兩家底牌，順子占各自範圍多少？',()=>boards(lj).flatMap(r=>['BB','LJ'].map(s=>
      [r.label+' '+s,portion(range(lj,s,r.board),x=>x.category===4)])),
    '只用翻前的開池、平跟頻率估計組數。牌組多和占比高，有時候是兩個不同的位置。',null,'%',2)},
    {title:'開池位置後移，誰多拿到最大順？',paragraphs:[
      '固定在 876。對手從 LJ 換到 HJ，大盲平跟進來的順子從 34.86 組變成 33.90 組。這次變化比較大的仍然是開池方。',
      'HJ 除了四組 T9s，還開了 2.88 組 T9o 和 1.56 組 54s。加起來 8.44 組。現在把 9♠️5♠️ 發給大盲，這兩批新來的對手，對你有一樣的影響嗎？',
      '一手是你打不贏的 T high 順，另一手是你正在領先的八高順。手上的 9♠️ 擋掉一組 T9s，還拿掉四分之一的 T9o。最後會輸的順子，從 LJ 的三組變成 HJ 的 5.16 組。5♠️ 也把你正想向較弱牌拿價值的 54s 從 1.56 組扣成 1.17 組。'
    ],chart:chart('開池方翻到 876，前後兩次計數差在哪裡？',()=>[
      ...[lj,hj].map(m=>[m.opener+' 所有順',count(range(m,m.opener,boards(m)[1].board),x=>x.category===4)]),
      ...[lj,hj].map(m=>[m.opener+' 剩下 T9',count(range(m,m.opener,boards(m)[1].board,'9s5s'),x=>x.hand.startsWith('T9'))])
    ],'前兩列只扣公共牌。後兩列已經知道大盲是 9♠️5♠️，也只數能贏它的順子。',null,' 組',2)},
    {title:'大盲真的拿 95，對手換座位影響有多大？',paragraphs:[
      '除了順子，HJ 還會用更多頂對、聽牌和沒中的高牌開池。把他們全部放回來，按翻前開池頻率加權，再把兩手底牌都翻開，逐一算完 990 種轉河牌。',
      '從 987 換到 876，9♠️5♠️ 從一對變順子，權益多了 30% 以上。但如果都在 876，對手換到 HJ，這手順子的權益只少了 0.3%。',
      '這就是看範圍報表時容易碰到的誤會。面對 HJ，整段範圍領打少了 20%。大盲這一組 95 遇到多一些更大的順子，對手也同時多了其他會輸的牌。單看 95 的權益，猜不到整體頻率會怎麼變。'
    ],chart:chart('大盲拿 9♠️5♠️，對開池範圍的攤牌權益',()=>[lj,hj].flatMap(m=>
      both(m,'對 '+m.opener,r=>equity(m,m.opener,r.board,'9s5s'))),
    '987 上的 9❤️ 在桌上，所以這兩張翻牌只比黑桃。接下來固定 876，才把紅心 9 發到手上。')},
    {title:'轉牌發 8❤️，兩手同花順還有差嗎？',paragraphs:[
      '在 8🔷7❤️6❤️ 上，讓 LJ 拿 A❤️T❤️。你在大盲拿 5❤️4❤️，是八高順。換成 9❤️5❤️，是九高順。現在轉牌來 8❤️，兩手都變成同花順。',
      '拿 5❤️4❤️ 的時候，還有一張 9❤️ 能讓對手湊成 6❤️ 到 T❤️ 的同花順。換成 9❤️5❤️，那張牌已經在你自己手裡。對面拿著 A high 同花，河牌四十四張卻沒有一張能贏。',
      '再把紅心 95 換成黑桃 95。轉牌同樣來 8❤️，這一次打到河牌連平分都沒有。'
    ],chart:chart('8🔷7❤️6❤️ 還沒發轉牌，三手順子對 A❤️T❤️ 有多少權益？',()=>againstAce(boards(lj)[1]),
    '圖裡算的是翻牌。下方固定轉牌 8❤️，切換大盲的底牌，看看 9❤️ 這一格怎麼變。',null,'%',2),riverStudy:eight},
    {title:'讓 8❤️ 一開始就在翻牌，黑桃 95 還能分到 0.05%？',paragraphs:[
      '現在把翻牌直接改成 8❤️7❤️6❤️。黑桃 95 已經輸給 A❤️T❤️ 的同花了。手上兩張都沒有紅心，怎麼攤牌權益還不是零？',
      '把 5❤️ 和 4❤️ 放到轉牌、河牌。桌上五張牌剛好排出八高同花順，對手只有 T❤️，中間少了 9❤️，接不上去。只有這一種轉河牌能平分。半池除以 990，正好是約 0.05%。',
      '如果桌上來的改成 9❤️ 和 5❤️，一樣有公共牌同花順。這次對手可以用 T❤️ 接上去，大盲又輸了。'
    ],chart:chart('只把 8🔷 換成 8❤️，對手還是 A❤️T❤️',()=>againstAce(suited(lj)),
    '大盲拿紅心 95 可以鎖住整個底池。黑桃 95 只能等公共牌幫忙，下方先發了 5❤️，找找看哪一張河牌能平分。',null,'%',2),riverStudy:five},
    {title:'能翻到更強的牌，領打怎麼又變少了？',paragraphs:[
      '大盲原本的三十幾組順子，遇到三張紅心，只有三組一起變成同花順。對 LJ，還有約三十二組是普通順子。LJ 翻前一路開進來的牌，卻已經有十九組普通同花和一組同花順。',
      '回到最初那個問題。兩張紅心的 876，對 LJ 可以找到明顯比較多的順子，對 HJ 優勢小一些。三張紅心出現，兩家的順子都得再往上看一層。',
      '下一次拿 95 想先打，先問對手還能用哪些較差的牌跟注，自己拿掉哪一組 T9，又會不會順手擋住較小的 54。整體領打的多寡只告訴你從哪裡開始找，不能替這手牌選好尺寸。'
    ],chart:chart('876 上只換 8 的花色，大盲領打率怎麼變？',()=>[lj,hj].flatMap(m=>
      straightFlops(m).map((r,i)=>['對 '+m.opener+(i?' 三紅心':' 兩紅心'),r.bet])),
    '都是大盲還沒有行動，分母沒有再扣過牌或下注。','raise')}
  ],
  transfer:'9❤️5❤️ 在 8❤️7❤️6❤️ 是九高同花順，對手有沒有機會靠兩張牌做得更大？',
  resolution:'沒有。要用公共牌上的 8❤️、7❤️ 或 6❤️ 接出更大的同花順，一定會用到 9❤️。就算轉河再發兩張紅心，對手加上自己的底牌也只有四張，仍得用到至少一張原本的翻牌。',
  rule:'先看兩家各有多少牌能做到最強，再扣掉你手上的牌。當聽牌能補成更大的牌時，還要數清楚哪些組合真的有機會贏到河牌。'
});
