import {riverOutcomes} from '../../runout.js';
import {chart} from '../../lesson-chart.js';
import {bbPot} from './bb-reraised-study.js';
import {showdown} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {equity,firstBets,round,sample,shares,topPair} from './short-report-study.js';

const flats=[35,40].map(d=>bbPot(d,'SB','broad'));
const drawFlop='QhTh4d';
const twoDepths=(label,read)=>flats.map(m=>[m.depth+'bb '+label,read(m)]);
function called(m,keep){
  const {rows}=sample(m).arrivals;
  return round(rows.reduce((s,[h,w])=>s+(w&&keep(h)?w:0),0),3);
}

export const blindSuited=reraiseLesson('blind-suited',flats[1],'J9s',{
  seat:'SB',also:[flats[0]],extra:['c35-SB','c40-SB'],tags:['多高張','雙頭順','同花順','3bet 跟注'],
  focusByNode:{'br-c35-SB-R3.5':'AKs','br-c40-SB-R3.5':'AKs'},
  title:'都是六組多的 J9，哪一桌更常同時順子聽牌和同花？',
  lead:{board:'QhTh4d',hero:'SB'},
  intro:'35bb 或 40bb，兩次都棄牌到小盲。小盲開到 3.5bb，大盲加到 9bb，小盲跟。兩次的底池都是 19bb。假設翻牌 Q❤️T❤️4🔷。小盲拿 J9，等一張 K 或 8 就有順子。',
  question:'兩桌的小盲都可能拿 J❤️9❤️。把所有走到這一步的 J9 放在一起，哪一桌的小盲手裡更常是兩張紅心？',
  feedback:'35bb 的小盲跟到 9bb，這些 J9 裡大約十七次才有一次是兩張紅心。換成 40bb，約七次就有一次。這個差距在大盲加注之前就出現了。',
  sections:[
    {title:'拿 180 組牌跟注，兩桌的牌一樣嗎？',paragraphs:[
      '小盲開到 3.5bb。35bb 遇到大盲加到 9bb，有 44.80% 跟。40bb 則有 46.53% 跟。看起來後面那桌比較寬。',
      '先別忘了第一步。35bb 小盲有 30.41% 開到 3.5bb。40bb 則有 29.25%。只有先開池的這一批牌，才有機會面對 9bb。',
      '把小盲拿到每手牌會開池的比例，乘上被加到 9bb 時會跟的比例，再把各手牌的組數加起來。35bb 有 180.75 組，40bb 有 180.53 組。這裡只算小盲自己的牌，還沒有扣掉大盲手上的兩張牌。'
    ],chart:chart('小盲跟到 9bb，分別有幾組？',()=>[
      ...twoDepths('同花',m=>called(m,h=>h.endsWith('s'))),
      ...twoDepths('不同花',m=>called(m,h=>h.endsWith('o'))),
      ...twoDepths('口袋對',m=>called(m,h=>h.length===2))
    ],'同花牌多了十二組，不同花少了約十組，口袋對也少了兩組多。總數差不到一組，裡面的牌換了一批。',null,' 組',2)},
    {title:'J9s 和 J9o 全部跟注，為什麼要分開看？',paragraphs:[
      '再拿 J9 看。只要走到這一步，小盲拿 J9s 和 J9o 都會跟到 9bb。那麼同花四組，不同花十二組，同花的應該只占四分之一？',
      '先看 35bb。J9s 有 39% 開到 3.5bb，J9o 有 43%。真的跟進來，兩者加起來有 6.72 組。裡面 1.56 組是同花，大約 23%，跟直覺差不多。',
      '40bb 就不同了。J9s 有 96% 開池，J9o 只剩 24.5%。兩種到了 9bb 仍舊都跟，合計也有 6.79 組。但其中 3.84 組是同花，已經超過一半。'
    ],chart:chart('兩家打到翻牌，小盲的 J9 有幾組？',()=>['J9s','J9o'].flatMap(h=>
      twoDepths(h,m=>called(m,x=>x===h))),
      '第一步 limp 的牌，後面就算有人加注，也不在這個底池裡。部分開池和 limp 的 EV 相差不到 0.002bb，混合頻率可能受求解精度影響。',null,' 組')},
    {title:'發到哪一張牌，會讓 J9s 的花色派不上用場？',paragraphs:[
      '先看 40bb 報表裡同樣有兩張紅心的兩個例子。J❤️T❤️5🔷，小盲的 J9 都是頂對，可是 J❤️ 已經在桌上。剛才說的 J❤️9❤️ 一組也沒有。',
      '把 J❤️ 換成 A❤️。J❤️9❤️ 回來了，這手有同花聽牌，對大盲翻前的全部牌還有 48.84% 攤牌權益。換成 J♠️9♠️ 只剩 21.13%。',
      '整桌的局勢卻往另一個方向變。JT5 上小盲有比較多頂對。AT5 上大盲的 AK 和 AQ 一起變頂對，只算這兩手就超過二十一組。小盲拿到這兩手，翻前遇到 9bb 全都沒有平跟。',
      '換成 J❤️5❤️2🔷，就算 40bb 這桌能平跟很多 J9s，也沒有一組能同時拿頂對和同花聽牌。把 J 和 2 的花色對調，翻出 J🔷5❤️2❤️，J❤️9❤️ 立刻多了這個機會。'
    ],chart:chart('40bb，兩家來到翻牌的牌有多少是頂對？',()=>shares(flats[1],topPair),
      '每個位置只算剛好一對的頂對。大盲的 KK 在 JT5 是超對，AT 在 AT5 是兩對，都不在圖裡。')},
    {title:'多了一手能同花聽牌的 J9，小盲打得更多嗎？',paragraphs:[
      '回到 JT5。小盲的 J♠️9♠️ 對大盲整個 3bet 範圍有 62.62%。大盲還有 A high、K high，現在都輸給一對 J，又有機會在下一張反超。小盲有不少這樣的頂對可以先下注拿價值。',
      '小盲在 JT5 有 44.75% 領打，光是 40% 底池以內就占了 42.11%。換成 AT5，領打只剩 0.44%。剛才多出來的一組紅心，和整批頂對換了主人，影響差很多。',
      '所以想知道大盲要準備多常面對領打，先把兩家整段範圍攤開。等到真的拿到 J9，再看哪一種花色值得把底池造大。'
    ],chart:chart('各發一百次，兩家分別有幾次打出第一注？',()=>firstBets(flats[1]),
      '大盲的次數先乘上小盲過牌的機會。例如 JT5 小盲有 55.25% 過牌，大盲看到過牌再打約一半，所以每百次只有約二十八次是大盲先打。','raise',' 次')},
    {title:'如果翻出 Q❤️T❤️4🔷，哪一種 J9 會想打大？',paragraphs:[
      '先固定這張翻牌做個練習。小盲拿 J♠️9🔷 有雙頭順。有四張 K、四張 8 可以成順。換成 J❤️9❤️，另外還有九張紅心，扣掉重複的 K❤️ 和 8❤️，加起來十五張。',
      '兩手對上大盲的 A♠️A☘️，從翻牌發到底，沒有紅心的只分到 33.03%，兩張紅心的卻有 55.35%。要是大盲只拿這手超對跟到底，小盲會比較想拿哪一手把底池造大？',
      '35bb，每一種花色的 J9s 都有 39% 開池又跟到 9bb。所以小盲有 6.72 組 J9，只有 0.39 組是兩張紅心。40bb 卻有 0.96 組。同樣有六組多的雙頭順，有機會領先超對的牌，不見得一樣多。'
    ],chart:chart('對 A♠️A☘️，這幾種 J9 從翻牌能拿到多少？',()=>[
      ['J♠️9🔷','Js9d'],['J❤️9❤️','Jh9h']
    ].map(([label,h])=>[label,showdown(drawFlop,h,'AsAc')]),
      '這裡只固定兩手底牌發完轉河，還沒計入對手棄牌後贏下底池的部分，也沒有假定大盲一定跟到底。')},
    {title:'換一手也同花聽牌的大盲，十五張還剩幾張？',paragraphs:[
      '先發一張 2☘️。大盲拿 A♠️A☘️，J❤️9❤️ 剛才數的十五張還能贏。現在把大盲換成 A❤️K❤️。小盲等到一張普通紅心，補成的同花反而比較小。',
      '剩下三張 K 和四張 8 可以成順。點一下 8❤️。這一張剛好能用 8、9、T、J、Q 做成同花順，所以即使大盲有 A❤️，還是會輸。',
      '還漏了三張 9。中一對就能贏大盲的 A high。那三張 J 呢？點一下 J☘️，對手正好用 A 和 K 補成最大順子。所以原來的十五張裡只有七張還能贏，另外多了三張，合計十張。'
    ],chart:chart('固定轉牌 2☘️，還有幾張河牌能單獨贏？',()=>[
      ['A♠️A☘️','AsAc'],['A❤️K❤️','AhKh']
    ].map(([label,h])=>[label,riverOutcomes(drawFlop+'2c','Jh9h',h).filter(x=>x.result===1).length]),
      '只算小盲拿 J❤️9❤️。下方還可以另選沒有紅心的 J♠️9🔷，看看這次 8❤️ 還算不算贏牌。',null,' 張'),
      riverStudy:{board:drawFlop+'2c',seats:['SB','BB'],hands:[['Jh9h','Js9d'],['AsAc','AhKh']],initial:'8h'}},
    {title:'更大的紅心聽牌，實際上有多少？',paragraphs:[
      '35bb，扣掉 Q❤️T❤️4🔷 和 J❤️9❤️，大盲帶到這裡的 91 組牌裡，只有 A❤️K❤️ 這一組兩張紅心。換成 40bb，大盲還多了一點 8❤️3❤️ 和 8❤️2❤️。能用更大紅心壓著我們的，還是那一手。',
      '所以大盲真的拿 A❤️K❤️ 時，小盲從翻牌開始只有 30.81% 的權益。回到 35bb 的完整 3bet 範圍，卻有 61.34%。把那組 A❤️K❤️ 拿掉，也只多約 0.34%。',
      '如果翻牌一加注，大盲只用超對、暗三條和很強的聽牌繼續，這一組牌就占得比較多了。這才是下一步該追問的對手範圍。'
    ],chart:chart('小盲拿 J❤️9❤️，對大盲加到 9bb 的牌有多少權益？',()=>[
      ...twoDepths('全範圍',m=>equity(m,'BB',drawFlop,'Jh9h')),
      ...twoDepths('去 A❤️K❤️',m=>equity(m,'BB',drawFlop,'Jh9h',t=>!(t.hand==='AKs'&&t.combo.includes('Ah'))))
    ],'每一組對手底牌都發完 990 種轉河，按對手翻前的組數加權。這裡還沒有套用任何翻牌下注。')},
  ],
  transfer:'如果翻牌是 J❤️5❤️2🔷，40bb 跟進來那麼多 J9s，這手頂對會不會也比較容易有紅心同花聽牌？',
  resolution:'J❤️ 在桌上。只要手裡有一張 J，最多只能再拿一張紅心。兩家拿 J9 都不會同時有頂對和四張紅心。要是翻成 J🔷5❤️2❤️，J❤️9❤️ 才能同時有頂對和同花聽牌。',
  rule:'聽牌不只和點數有關。先看同花和不同花在翻前各走哪條路，再看桌面剛好用了哪一張同花牌。光看 J9 的總組數，這兩個差別都會漏掉。'
});
