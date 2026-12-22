import {chart} from '../../lesson-chart.js';
import {rankDraws} from '../../postcombo.js';
import {showdown} from './deep-family.js';
import {middleLesson,versusBlind} from './middle-short-study.js';
import {boards} from './small-depth-study.js';
import {count,equity,firstBets,opening,range} from './short-report-study.js';

const [early,button]=['UTG+1','BTN'].map(seat=>versusBlind(35,seat,'gap1'));
const both=(m,label,read)=>boards(m).map(r=>[label+' '+r.label,read(r)]);
const hero='5s4s',straight='6s3s';
const aceHigh=x=>x.category===0&&x.hand[0]==='A';
const equityOfPair=(m,label,keep)=>both(m,label,r=>equity(m,m.opener,r.board,hero,keep));
const threeOnTurn=board=>({board:board+'3h',seats:['BB','UTG+1'],hands:[[hero,straight],['AsKc']],initial:'2d'});

export const middleFours=middleLesson('fours',early,'54s',{
  series:'middle-deep',also:[button],tags:['低張','兩對','順子','領打','A 高','單缺口'],
  focusByNode:{[opening(early)]:'AKo',[opening(button)]:'AKo'},
  title:'從最小兩對換成頂兩對，54 反而少贏一點？',
  intro:'35bb，UTG+1 開到 2.2bb，你在大盲用 5♠️4♠️ 跟。翻出 7❤️5🔷4☘️，中最小兩對。換成 5🔷4☘️2❤️，一樣的兩張底牌，現在是頂兩對。',
  question:'兩張都是彩虹面，也都有可能被人翻到順子。哪一次大盲更常領打？哪一次你的 54 對開池範圍有比較高的權益？',
  feedback:'兩個答案都是 754。領打的差距有三十多個百分點，54 本身卻只差一個百分點。先看看大盲有哪些順子，再回頭找開池者最常拿到的散牌。',
  sections:[
    {title:'開池者還在等你過牌',paragraphs:[
      '754 上，大盲有 36.56% 自己先打，也就是領打。大盲過牌的時候，UTG+1 有約 48% 下注。兩個數字不能直接比較，因為並非每一局都輪得到 UTG+1 決定要不要下第一注。',
      '把同一張翻牌發一百次。大約三十七次大盲先打，只有剩下的六十三次能讓 UTG+1 主動下注。六十三次乘上 48%，最後約三十一次由開池者先打。',
      '542 上，大盲只剩約四次領打。即使過牌後 UTG+1 的下注率還是差不多，有機會輪到他的次數多了，結果變成約四十五次由他下第一注。'
    ],chart:chart('每一百次發出這張翻牌，第一注是誰下的？',()=>firstBets(early),
    '兩家都過牌的次數也從約三十三次變成五十二次。這裡看整段範圍，還沒單獨挑出 54。','raise',' 次',2)},
    {title:'大盲明明多了順子，怎麼反而很少打？',paragraphs:[
      '先把你的 54 蓋回去。754 上，86 是最大順。翻前大盲有四組同花和約 10.44 組不同花的 86 平跟，另外還有四組 63s 可以湊成小一號的順子。合起來 18.44 組。',
      '換到 542，63 變成最大順，大盲卻只跟了同花那四組。剩下是 A3 做成的五高順，約 15.68 組。總順子多了一點，最大順卻少掉十組多。',
      '對手還剛好多了四組 A3s。大盲拿 A3 打大底池，如果對手也拿 A3，兩邊都沒補成同花時，只能各分一半。前一張翻牌上，UTG+1 連 86、63 都沒有開，兩種順子都在大盲手上。'
    ],chart:chart('只看大盲翻前平跟的牌，翻出幾組順子？',()=>[
      ...both(early,'所有順子',r=>count(range(early,'BB',r.board),x=>x.category===4)),
      ...both(early,'最大順',r=>count(range(early,'BB',r.board),x=>x.hand.startsWith(r.label==='754'?'86':'63')))
    ],'用平跟頻率換算組合數，先移除公牌。最大順是所有順子的一部分。',null,' 組')},
    {title:'還有八十幾組 A 高，沒中對也有機會追',paragraphs:[
      '先把兩家最強的順子放一邊。754 上，UTG+1 有八十幾組還沒成對、也沒有成順的 A 高。A8s 來一張 6 能成順，A6s 來 3 或 8 都行。這一群還包括 A3s 和 A2s。',
      '換成 542，先把已經成順的 A3s 拿掉，A 高還是八十幾組。這時候從最普通的 AK、AQ 到較小的 A8，轉牌只要來一張 3，通通可以湊出 A2345。',
      '回到大盲拿 54。很值得想一下，現在小注想打掉的那批兩張高牌，還有多少完全沒有補順的機會？'
    ],chart:chart('UTG+1 有多少組 A 高？其中幾組下一張就有機會成順？',()=>[
      ...both(early,'A 高',r=>count(range(early,'UTG+1',r.board),aceHigh)),
      ...both(early,'能補順',r=>count(range(early,'UTG+1',r.board),
        x=>aceHigh(x)&&rankDraws(r.board,x.hand).next.length))
    ],'還沒指定大盲的底牌。一手有兩個點數可以補順，也只占一組。',null,' 組')},
    {title:'轉牌固定 3❤️，把 AK 翻開',paragraphs:[
      'UTG+1 先拿 A♠️K☘️。754 上，大盲的 5♠️4♠️ 仍然領先。河牌四張 2 讓對手成順，四張 6 則把順子排在公牌上，兩家平分。剩下三十六張都由大盲拿走。',
      '換成 542，大盲剛才歡迎的兩張高牌，這次轉牌已經超車。四十四張河牌裡，你只剩兩張 5 和兩張 4 能補成葫蘆獨贏。來 A 或 6，還能分一半。',
      '如果大盲拿的是 6♠️3♠️，會有相同的麻煩嗎？先把兩手在翻牌的攤牌權益排在一起看，再試試看下面的轉牌。'
    ],chart:chart('還沒發 3❤️ 以前，大盲這兩手對 A♠️K☘️ 能分到多少？',()=>[
      ...both(early,'54',r=>showdown(r.board,hero,'AsKc')),
      ...both(early,'63',r=>showdown(r.board,straight,'AsKc'))
    ],'先看 754 再來 3❤️。按一下河牌 2🔷，比較大盲拿 54 和拿 63 的結果。',null,'%',2),riverStudy:threeOnTurn('7h5d4c')},
    {title:'把那些 A 高暫時拿掉，結果倒過來了',paragraphs:[
      '回到 542 再來 3❤️。大盲拿 63，手上還有一張 6，排得出六高順，對手的五高順贏不了。和剛才的 754 一樣，只要河牌沒再發一張 6，就可以獨贏。',
      '這次固定 5♠️4♠️，把 UTG+1 翻前開池的牌全部放回來。每組對手底牌都算完 990 種轉河牌，平手各取一半，再按翻前組合數加權。最小兩對有 83.44%，頂兩對反而只有 82.35%。',
      '要確認 A 高有多重要，可以只移掉仍是散牌的 A 高。保留 A3 成順、A5 中對，以及其餘手牌原本的比重。這次 542 的頂兩對反過來多贏兩個百分點。'
    ],chart:chart('5♠️4♠️ 對開池範圍的攤牌權益',()=>[
      ...equityOfPair(early,'完整'),...equityOfPair(early,'移掉 A 高',x=>!aceHigh(x))
    ],'這個比較只改掉對手的一部分底牌，沒有重算雙方策略。下方回到 542 再來 3❤️，試試看 6☘️。',null,'%',2),riverStudy:threeOnTurn('5d4c2h')},
    {title:'如果是按鈕開池，頂兩對又贏回來了',paragraphs:[
      '現在把開池位置換到 BTN。籌碼仍然 35bb，也開到 2.2bb。大盲還是拿同一組 5♠️4♠️。542 上，對方會有更多 A 高嗎？',
      '看組數會。BTN 拿到 AK、AQ 之外，還能拿很多不同花的小 A 開池。但他也開了更多不帶 A 的牌。扣掉 54 和公牌，還沒中對或成順的 A 高占比，從 UTG+1 的約 31% 下降到 BTN 的 21%。',
      '754 也跟著變了。開池者現在多了四組 86s，可以直接拿到最大順。兩張翻牌同時跟著位置調整，54 對上 BTN，換成頂兩對反而多贏了一點。'
    ],chart:chart('同樣拿 5♠️4♠️，換一個開池位置再發到底',()=>[
      ...equityOfPair(early,'UTG+1'),...equityOfPair(button,'BTN')
    ],'先按每個位置自己的翻前開池頻率加權，再移除不能同時出現的牌。沒有只挑會在翻牌繼續打的對手。',null,'%',2)},
    {title:'那領打的方向也跟著換了嗎？',paragraphs:[
      '對 BTN 也是 754 領打更多。甚至這次對手有最大順，大盲在 754 的領打率還略高於面對 UTG+1。單看誰有最大順，也沒有辦法把這四個數字排對。',
      '實戰先找兩家能拿什麼牌把底池做大。再往下看一層，有哪些兩對、頂對和聽牌現在已經值得收一注？對手如果跟著過牌，哪些看似無害的高張，下一張就能讓你不想收錢了？',
      '754 和 542 讓你分開練這兩個判斷。兩組的領打方向相同，54 的權益卻會跟著對手位置反轉。報表只列整體策略，還不能直接得出 54 本身的領打率。'
    ],chart:chart('同一組翻牌換開池位置，大盲多常領打？',()=>[early,button].flatMap(m=>
      both(m,'對 '+m.opener,r=>r.bet)),
    '兩桌都拿得到相同花色的翻牌。35bb 的 LJ 和 HJ 對大盲沒有這組翻牌解，未列入比較。','raise')}
  ],
  transfer:'754 上拿 63，真的要像拿第二大順子一樣擔心對方有 86 嗎？',
  resolution:'先看對手。這組 UTG+1 沒有開 86，63 當下已經領先他所有底牌。BTN 翻前有開四組 86s，拿 63 又會擋到其中一組，剩下三組可以同時出現。',
  rule:'數完誰有最大順，再找出對手最常拿到的散牌。它們能靠哪張轉牌反超，經常決定你願不願意等。'
});
