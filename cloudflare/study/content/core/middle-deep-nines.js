import {chart} from '../../lesson-chart.js';
import {rankDraws} from '../../postcombo.js';
import {showdown} from '../flop/deep-family.js';
import {middleLesson,versusBlind} from '../flop/middle-short-study.js';
import {boards} from '../flop/small-depth-study.js';
import {caller,count,equity,larger,opening,portion,range,round} from '../flop/short-report-study.js';

const [early,utg]=['UTG+1','UTG'].map(seat=>versusBlind(35,seat,'small','ip'));
const high='AsKs';
const compare=(label,read,m=early)=>boards(m).map(r=>[label+' '+r.label,read(r)]);
const bothWays=board=>row=>row.category===0&&rankDraws(board,row.hand).next.length===2;
const turn={board:'9d8h2hTd',seats:['UTG+1','BB'],hands:[['AsAc','TsTc'],['7h6h']],initial:'9h'};

export const middleNines=middleLesson('nines',early,'AKs',{
  series:'middle-deep',topic:'ip_blinds',also:[utg],replayFrom:opening(early),
  focusByNode:{[caller(early)]:'76s',[caller(utg)]:'76s'},
  tags:['低張散面','下注尺寸','兩頭順','超對','聽花'],
  title:'942 換成 982，下注變少，怎麼反而九成都打大？',
  aim:'先用相同的分母看尺寸，再找出換掉一張牌以後，大盲多了哪些能付錢的手牌',
  intro:'35bb，你在 UTG+1 拿 A♠️K♠️ 開到 2.2bb，只有大盲跟。翻出 9🔷4❤️2❤️，大盲過牌。兩張高牌都沒中，也沒有紅心。這次底池有 5.9bb。',
  question:'如果把 4❤️ 換成 8❤️，最高的牌和同花聽牌都沒變。打個小注，還有一樣多的手牌會為難嗎？',
  feedback:'先把 AK 放回開池範圍。看整體多常下注，再看已經決定要打的那群牌，願意下多少。這兩件事的變化方向剛好相反。',
  sections:[
    {title:'把兩張翻牌各發一百次',paragraphs:[
      '兩張翻牌大盲幾乎都過牌。先看 9🔷4❤️2❤️。假設一百次都輪到 UTG+1 決定，約九次過牌，七十二次打四成池以內的小注，十八次打得更大。報表把各個尺寸合在一起，這裡先用四成池分兩組。',
      '換到 9🔷8❤️2❤️，一百次裡有四十次過牌，只剩五次打小注，五十四次打大。從小注消失的那批牌，整體來看，一部分變成過牌，另一部分換到更大的尺寸。',
      '現在只看已經下注的牌。942 上，十八次大注除以九十一次下注，約兩成。982 上，五十四次大注除以六十次下注，約九成。講「九成都打大」之前，要先說清楚這個分母。'
    ],chart:chart('每一百次輪到 UTG+1，總共打幾次？其中有幾次超過四成池？',()=>[
      ...compare('總下注',r=>r.bet),...compare('超過四成',larger)
    ],'後兩列是前兩列的一部分。982 打小注的比例是 59.55% 減掉 54.12%，剩下 5.43%。','raise',' 次')},
    {title:'多出兩對，誰獲益比較多？',paragraphs:[
      '大盲有平跟 98o，卻不會平跟 94o。看到這裡，很容易把前面少打的三十幾次歸因於大盲多了很多兩對。先把兩家的組合都算一次。',
      'UTG+1 開池有六組 88，44 只有約 2.34 組，22 沒有開。公牌出現一張 8 或一張 4，相應的口袋對各剩一半。再加上三組 99 和能湊成兩對的牌，942 上一共 4.17 組，982 上反而有八組。',
      '大盲從約十五組變成二十一組。可是大盲跟得寬，要分別除以兩家看完公牌後各自剩下的總組數。這麼算，982 上兩家至少兩對的比例都在 3% 左右。只看大盲多出來的 98，漏掉了開池者自己的變化。'
    ],chart:chart('剛發出翻牌，兩家各自有多少比例至少兩對？',()=>['UTG+1','BB'].flatMap(seat=>
      compare(seat,r=>portion(range(early,seat,r.board),x=>x.category>=2))),
    '按翻前開池或跟注的頻率加權，扣掉公牌。還沒有指定誰拿 AK，也沒有用翻牌的行動篩選範圍。',null,'%',2)},
    {title:'在大盲的散牌裡，挑出兩個點數都能補順的牌',paragraphs:[
      '現在固定你拿 A♠️K♠️，從大盲的牌再拿走這兩張。942 上，53 等一張 A 或一張 6。大盲翻前有平跟一部分 53o，加上 53s，一共約 5.5 組。',
      '換成 982。JT 等 7 或 Q，T7 等 6 或 J，76 等 5 或 T。光是 76，大盲翻前同花和不同花就能帶滿十六組進來。三種加起來接近三十五組。',
      '這些牌到現在還輸給你的 A 高。跟剛才多出來的六組兩對、暗三條相比，這裡光是多了兩頭順的散牌，就差了將近三十組。'
    ],chart:chart('大盲還沒有一對，已經能靠兩個不同點數補順的組數',()=>
      compare('BB',r=>count(range(early,'BB',r.board,high),bothWays(r.board))),
    '982 的 JT 約 13.66 組、T7 約 5.32 組、76 有 16 組。一手牌同時聽花，這裡仍然只算一次。',null,' 組')},
    {title:'你想靠小注打掉哪一手？',paragraphs:[
      '讓大盲拿 J🔷T☘️。在 942 上，它現在輸，來一張 J 或 T 有機會反超。假設雙方一路過牌，A♠️K♠️ 平均能分到約 74%。',
      '換成 982，中 J、中 T 以外，還多了八張能直接成順的牌。即使你拿的還是最高的 A 高，攤牌權益已經掉到五成左右。大盲再換成 J❤️T❤️，現在反而輪到他有接近七成權益。',
      '假設打三分之一池，大盲只要付一份去爭最後的五份。就算不再打後面兩街，這兩組 JT 都很容易達到兩成的跟注門檻。真正決定能不能打掉它，還要看後續壓力和整段下注範圍。'
    ],chart:chart('A♠️K♠️ 對上兩種 JT，發完轉河牌有多少權益？',()=>[
      ...compare('對雜色 JT',r=>showdown(r.board,high,'JdTc')),
      ...compare('對紅心 JT',r=>showdown(r.board,high,'JhTh'))
    ],'固定兩家底牌後，各算 990 種轉河牌，平分各拿一半。這個練習只拿來量追牌的機會。')},
    {title:'同一格 AKs，換成紅心再看一次',paragraphs:[
      '大盲的兩張紅心讓你這麼難受，你自己拿著 A❤️K❤️ 又會怎樣？首先，對方拿不到 A❤️ 或 K❤️ 帶頭的同花聽牌了。再來，同時補成一般同花，你拿到最大同花。',
      '把大盲整段翻前跟注範圍放回來。982 上，兩張黑桃的 AK 只剩約 48% 權益，兩張紅心有將近七成。即使 J❤️T❤️ 也能聽順，這次單挑它，A❤️K❤️ 仍有約 65% 權益。',
      '所以在考慮少打哪些牌時，可以先把沒有紅心的兩張高牌和強聽牌分開。兩者都可能逼對手蓋掉一對小牌，被跟以後能繼續下注的轉牌卻差很多。'
    ],chart:chart('固定 UTG+1 的底牌，對大盲翻前平跟範圍的攤牌權益',()=>[
      ...compare('黑桃 AK',r=>equity(early,'BB',r.board,high)),
      ...compare('紅心 AK',r=>equity(early,'BB',r.board,'AhKh'))
    ],'每次都先扣掉兩張底牌和三張公牌，對每組能同時拿到的對手底牌算到河牌，再依翻前頻率加權。')},
    {title:'有一組聽牌，拿 TT 反而比 AA 好打',paragraphs:[
      '回到 982。大盲拿 7❤️6❤️，聽花也聽順。你拿 A♠️A☘️，並沒有擋到任何一張 5 或 T。換成 T♠️T☘️，立刻少了兩張能讓他補順的牌。',
      '假設轉牌來 T🔷。大盲成順，AA 已經沒有能贏的河牌。TT 雖然也落後，卻還有一張 T 能補四條，另外三張 9、三張 8、三張 2 都會讓你成葫蘆。',
      '所以在 982 上，對手固定拿 7❤️6❤️，TT 能拿走約 52%，AA 反而只有 44%。把大盲所有平跟都放回來，AA 還是有約 80% 權益，高於 TT 的 77%。這個例外只適用於特定對手。'
    ],chart:chart('大盲固定拿 7❤️6❤️，兩手超對各有多少權益？',()=>[
      ...compare('AA',r=>showdown(r.board,'AsAc','7h6h')),
      ...compare('TT',r=>showdown(r.board,'TsTc','7h6h'))
    ],'點開河牌 9❤️。大盲也補成了同花，TT 靠著公牌成對還能贏。',null,'%',2),riverStudy:turn},
    {title:'如果對手再早一個位置開池呢？',paragraphs:[
      '同樣 35bb、開到 2.2bb，現在換 UTG。還是這兩張翻牌，從 942 換成 982，下注裡面超過四成池的比例也會從約兩成變成九成。這個現象在兩桌都成立。',
      '下次遇到類似的九高面，先看看中間那張牌讓大盲的 JT、T7、76 多了哪些機會。接著把手上的高張依照有沒有聽花分開。最後再問想拿哪些超對收較貴的一注，對方有哪些較差的牌願意跟。',
      '這裡可以確認的是兩個位置的範圍策略。35bb 的 LJ 和 HJ 對大盲缺少翻牌解，單手 AK 或 TT 真正用哪個尺寸，也不能從整體下注率讀出來。'
    ],chart:chart('已經決定下注，超過四成底池的比例是多少？',()=>[utg,early].flatMap(m=>
      compare(m.opener,r=>round(100*larger(r)/r.bet),m)),
    '和第一張圖的分母不同。這次只算有下注的部分，過牌已經拿掉。','raise')}
  ],
  transfer:'如果實戰對手很少用 T7o 平跟，982 上這個調整會完全消失嗎？',
  resolution:'先拿掉那部分 T7 重算。光是 JT 和 76 就有將近三十組，942 卻只有約五組半的 53。兩頭順的差距還在，究竟能多打幾次小注，則要看他拿哪些牌補進來。',
  rule:'把下注頻率和下注尺寸分開。看到公牌有變化，除了數最強的牌，也要數原本想打掉、現在變得有本錢繼續的那群牌。'
});
