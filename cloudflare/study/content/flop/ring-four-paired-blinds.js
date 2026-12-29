import {chart} from '../../lesson-chart.js';
import {round} from './short-report-study.js';
import {has,mass,share} from './ring-four-table.js';
import {blinds} from './ring-four-checks.js';

const low=blinds('pairLow');
const [short,long]=low;
const [fives,eights]=short.examples.map(e=>e.board);
const lastFive='Kc5s';
const trips=r=>r.category===3;

export const littleBoat=long.lesson('little-boat','K5o','KK',{
  lead:{hero:'BB',board:'Kh5h5d'},
  title:'盲戰 40bb，大盲拿 K5，從 K55 的葫蘆換到 K88 的兩對',
  tags:['BvB','35bb','疊牌面','葫蘆','三條'],compare:[short],
  focusByNode:{[short.raise]:'KK',[long.raise]:'KK'},
  holding:'Kc5s',
  intro:'40bb，你在大盲拿 K☘️5♠️。小盲開到 3.5bb，你加到 9bb，他再加到 17bb，你跟注。翻牌 K❤️5❤️5🔷。五張牌剛好湊成葫蘆。你希望他的 K 配哪一張牌？要是他手上有兩張 K，還有機會贏嗎？',
  question:'小盲可能拿 55 加到 17bb。你是不是還要擔心他的四條？',
  feedback:'你手上有一張 5，桌上兩張，牌堆只剩 5☘️。真正能贏你的是最後一組 KK。輪到你落後的時候，你反而最想看到那張 5☘️。',
  transfer:'40bb，換你在小盲拿 A♠️K♠️。公共牌仍然是 K❤️5❤️5🔷。大盲拿 K5o 能湊出幾種葫蘆？如果你拿 A🔷K🔷 呢？',
  resolution:'你拿黑桃 AK，大盲有 K🔷5♠️、K🔷5☘️、K☘️5♠️ 三種。改拿方塊 AK，他只剩 K♠️5☘️ 和 K☘️5♠️。剩下兩張 K 和兩張 5 會有幾種配成同花，取決於你拿走哪一張 K。',
  rule:'疊牌面拿到葫蘆，先從兩張底牌各自擋掉的強牌開始數。換掉桌上的對子後，重新看翻前跟注裡哪些手牌剛好有那個點數。',
  sections:[
    {title:'四條消失了，最大的葫蘆還在',paragraphs:[
      '你在大盲拿 K5o 遇上 17bb，約 66% 跟注。這一步跟注的 EV 比棄牌少 0.013bb，可能受收斂誤差影響。',
      '小盲拿 55 加到 17bb 的權重約 1.06 組。K55 只扣公共牌，六種 55 還剩一種。但你拿 5♠️，最後這種也沒了。',
      '換成 KK。小盲六組都開池，遇到 9bb 有 52.5% 加到 17bb，合計 3.15 組。你手上的 K☘️ 和桌上的 K❤️ 讓他只剩 K♠️K🔷，分到 0.525 組。',
      '對照 35bb，小盲把 4bet 改成 15bb。KK 只有 12.5% 加到這個尺寸，留給同一種花色的權重也變小。兩桌算完，對方能贏你的翻前手牌就只有 KK。',
      '換到小盲，拿 A♠️K♠️ 時，大盲的 K5o 還能用 K🔷5♠️、K🔷5☘️ 或 K☘️5♠️ 湊出葫蘆。拿 A🔷K🔷，對方的 K5o 只剩 K♠️5☘️ 和 K☘️5♠️。都是拿掉一張 K，剩下的兩張 K 和兩張 5 有幾種搭成同花，卻不一樣。'
    ],chart:mass('大盲拿 K☘️5♠️，K55 上小盲的葫蘆和四條',()=>['KK','55'].flatMap(h=>
      low.map(l=>[l.depth+'bb '+h,l.open.n(has(h),fives,lastFive)])),
      '兩桌的小盲拿 K5o 遇到 9bb 都棄牌。翻牌同樣拿 K5o 中葫蘆的只會是大盲。')},
    {title:'碰到 KK，只剩一張能救你',paragraphs:[
      '小盲攤開 K♠️K🔷。你拿三張 5 帶一對 K，對方拿三張 K 帶一對 5。四張 K 都已經用完，兩張公共牌無論怎麼發，都不能讓你換成更大的葫蘆。',
      '唯一的贏法是補到 5☘️ 做成四條。轉河剩下 990 種組合，固定其中一張是 5☘️，另一張有 44 種選擇。你能拿到約 4.44% 的底池。',
      '如果小盲手上只有一張 K，例如 A♠️K♠️，這次你能分到約 97%。你希望他的 K 配一張 A，少一張 K，雙方的位置就完全顛倒。'
    ],chart:chart('K55 上，大盲 K☘️5♠️ 對小盲哪一批牌',()=>[
      ['對 K♠️K🔷',share(fives,lastFive,'KsKd')],['對 A♠️K♠️',share(fives,lastFive,'AsKs')],
      ...low.map(l=>[l.depth+'bb 全部',l.open.vs(lastFive,undefined,fives)])],
      '後兩列對小盲加到 15bb 或 17bb 的全部手牌，還沒有按翻牌的下注或過牌篩選。')},
    {title:'改成 K❤️8❤️8🔷，這次大盲有哪些三條？',paragraphs:[
      '先把你的牌蓋起來，改看大盲整體。35bb 有 1.296 組 J8o 和 1.152 組 T8o 先加到 9bb 再跟 15bb。桌上兩張 8，各剩一半，一起有約 1.22 組三條。',
      '40bb，大盲拿這兩手跟 17bb 的組數反而少了，發出翻牌後只剩 0.60 組三條。要是只追這兩手，你可能以為他這次很少有 8。',
      '再看 Q8o 和 87o。35bb 這兩手只跟 3.5bb。40bb 都會偶爾加到 9bb，遇到 17bb 之後，Q8o 都跟，87o 約 96% 跟。發出 K88 後，這兩手又補回 1.176 組三條。'
    ],chart:mass('K88 上，大盲拿哪些不同花的牌中三條',()=>[has('J8o','T8o'),has('Q8o','87o')].flatMap((keep,i)=>
      low.map(l=>[l.depth+'bb '+(i?'Q8、87':'J8、T8'),l.call.n(r=>trips(r)&&keep(r),eights)])),
      '40bb 的 87o 跟注和棄牌 EV 約差 0.01bb。解裡有這樣的跟注，不需要把 96% 當成精確的實戰目標。')},
    {title:'手上還是 K5，你能靠誰的較小兩對拿價值？',paragraphs:[
      '現在翻回你的 K☘️5♠️。K88 上你有 K 和 8 兩對。小盲拿 AK 也是這兩對，卻有 A 踢腳。你連一張 5 都不能當成直接反超的機會，因為湊出的一對 5 仍然小於桌上的一對 8。',
      '你想留下的是 QQ 和 TT。40bb 扣掉你手上的牌和翻牌，這兩手還有 4.67 組。你對它們有約 89% 權益。35bb 的 QQ 遇到 9bb 都推，TT 很少加到 15bb，兩手只剩約 0.19 組。',
      '只看對方翻前留下的牌，K5 在 K88 的權益從 35bb 的 64.86% 增到 40bb 的 72.50%。你真的遇到過牌，還要另外看這批口袋對有多少過牌，又有多少願意跟你的下注。'
    ],chart:chart('大盲拿同一手 K☘️5♠️，在 K88 上的權益',()=>[has('AKs','AKo'),has('QQ','TT')].flatMap((keep,i)=>
      low.map(l=>[l.depth+'bb '+(i?'對 QQ、TT':'對 AK'),l.open.vs(lastFive,keep,eights)])),
      '面對同一批較小的兩對，兩桌的權益很接近。改變更大的是這批牌在小盲範圍裡的占比。')},
    {title:'大盲更少 check back，兩家都過牌多了幾次？',paragraphs:[
      '從兩桌都有雙方行動的 1,699 類、21,400 種翻牌裡，取出疊 9 以下的 187 類、2,244 種。35bb 雙方過牌約 0.25%，40bb 約 1.41%。K55 和 K88 剛好是變化方向相反的兩端。',
      'K55，小盲過牌從 2.21% 降到 0.32%。大盲遇到過牌都約 76% 過牌。換成 K88，小盲從 1.91% 過牌變成 39.60%，大盲 check back 的頻率從 83.81% 降到 39.56%。',
      '在 K88，大盲既更常等到小盲過牌，也更常趁機下注。40bb 這張翻牌每一百次有約 24 次是大盲先打，仍然有約 16 次兩家都過。三條多了一些，單靠這幾組牌還解釋不了整體變化。'
    ],chart:chart('兩家都過牌，疊 5 和疊 8 的變化方向相反',()=>['K55','K88'].flatMap((b,i)=>
      low.map(l=>[l.depth+'bb '+b,round(l.examples[i].through)])),
      '看牌時先算自己這手 K5 的強度，再分清楚大盲整體是更有機會下注，還是輪到他時更想下注。','call')},
  ],
});

const high=blinds('pairHigh');
const [light,heavy]=high;
const [jacks,kings]=light.examples.map(e=>e.board);
const aces=['AcAd','AhAd'];

export const aceBlocks=light.lesson('ace-blocks','AA','KK',{
  lead:{hero:'BB',board:'KhKdQh'},
  title:'盲戰 35bb，KKQ 上的紅心 A，多一種贏法也多一組 AK',
  tags:['BvB','40bb','疊牌面','四條','同花順'],compare:[heavy],
  focusByNode:{[light.raise]:'KK',[heavy.raise]:'KK'},
  holding:'AcAd',
  intro:'35bb，你在大盲拿 A☘️A🔷。小盲開到 3.5bb，你加到 9bb，再跟他的 15bb。翻牌 K❤️K🔷Q❤️。假設小盲拿最後兩張 K，還有一種轉河能讓你反超。把自己的 A☘️ 換成 A❤️，能多找出一種嗎？',
  question:'對四條多了一種贏法，對小盲全部手牌的權益就一定會提高嗎？',
  feedback:'先想辦法打敗四條，再數小盲的三條。改拿紅心 A，桌上的紅心 K 早就不能給小盲用了。你卻放回了 A☘️，小盲現在多了梅花 AK 可以中三條。',
  transfer:'換成 K❤️J🔷J☘️。你在 A☘️A🔷 和 A❤️A🔷 之間選，這次哪一手能擋掉更多拿 AJ 中三條的牌？',
  resolution:'A❤️A🔷。小盲能用的 AJs 只剩黑桃和紅心，因為梅花 J、方塊 J 都在桌上。你換成紅心 A，剛好擋掉其中一種。',
  rule:'超對遇到疊牌面，先分清楚對方的三條用哪張底牌，再拿自己的花色去扣組合。多了後門花，卻可能讓對手多一組已經領先你的三條。',
  sections:[
    {title:'兩張疊牌面，先看 AA 贏誰',paragraphs:[
      '先發 K❤️J🔷J☘️，你有 A 和 J 兩對。對方拿 AK 是 K 和 J 兩對，你仍領先。小盲拿 AJ 已經有三條，KK 是葫蘆，都贏你。',
      '換成 K❤️K🔷Q❤️，小盲的 AK 變成三條，AJ 卻變成一對 K 和一張 T 就能補成的卡順。KK 現在是四條。兩張都是疊大牌，差別在桌上哪個點數用了兩張。',
      '只看你手上的 A☘️A🔷，35bb 對小盲全部 4bet 的權益在 KKQ 比 KJJ 高約 10%。換到 40bb，小盲改加到 17bb，同樣這手 AA 的權益卻在 KKQ 比 KJJ 低約 16%。'
    ],chart:chart('大盲拿 A☘️A🔷，對上小盲翻前加到 15bb 或 17bb 的牌',()=>high.flatMap(l=>
      [jacks,kings].map((b,i)=>[l.depth+'bb '+(i?'KKQ':'KJJ'),l.open.vs(aces[0],undefined,b)])),
      '都還沒有扣掉小盲翻牌會下注的部分。先檢查翻前有哪些口袋對進了底池。')},
    {title:'一手 QQ，在兩張翻牌完全換邊',paragraphs:[
      '35bb，小盲用 QQ 遇到 9bb 都直接推。40bb 到這裡的 QQ 有 5.16 組，其中約 70% 加到 17bb，留下 3.636 組。加到 17bb 和直接推的 EV 只差 0.003bb，這個混合比例可能受收斂誤差影響。',
      '在 KJJ，沒有一張 Q 被擋住。你拿 A☘️A🔷 對這批 QQ 有 90% 權益。到了 KKQ，桌上一張 Q 把組數減半，可是剩下三種 QQ 都已經有葫蘆，你的權益只剩約 17%。',
      '小盲在 KKQ 還能有約 0.21 組 KQo，三張 K 帶兩張 Q，又比剛才的葫蘆大。這些牌在 35bb 都沒有加到 15bb。只要去看兩桌各自的翻前加注，就能先找到一大批差異。'
    ],chart:mass('小盲翻牌剩多少 QQ，35bb 和 40bb 分開看',()=>[jacks,kings].flatMap((b,i)=>
      high.map(l=>[l.depth+'bb '+(i?'葫蘆':'兩對'),l.open.n(has('QQ'),b,aces[0])])),
      'KJJ 上的 QQ 是 Q 和 J 兩對。KKQ 上的 QQ 是三張 Q 帶兩張 K。')},
    {title:'把梅花 A 放回去，對方多了哪個組合？',paragraphs:[
      '在 40bb 的 KKQ，小盲拿 AKs 加到 17bb 的權重是 3.344 組。紅心 K 和方塊 K 在桌上，只剩黑桃和梅花兩種。你拿 A☘️A🔷，小盲只剩黑桃 AK，約 0.84 組。',
      '現在改拿 A❤️A🔷，小盲又可以有 A☘️K☘️。三條裡的 AKs 變成約 1.67 組。儘管你有後門花，對小盲全部牌的權益還是從 62.66% 降到 61.19%。',
      '換到 KJJ，放回梅花 AK 反而是好事，你能贏它。你還拿掉小盲的 A❤️J❤️，少碰到一手三條。同樣換一張 A，在這裡你的權益從 78.36% 升到 80.12%。'
    ],chart:mass('40bb，大盲換一張 A，小盲的三條少了誰又多了誰',()=>[jacks,kings].flatMap((b,i)=>
      aces.map((h,j)=>[(i?'AKs':'AJs')+(j?' 對紅心 A':' 對梅花 A'),heavy.open.n(has(i?'AKs':'AJs'),b,h)])),
      '方塊 A 固定。前兩列在 KJJ 數 AJs，後兩列在 KKQ 數 AKs，都是小盲已經領先的牌。')},
    {title:'對四條多的那一種贏法，真的用得上嗎？',paragraphs:[
      '把小盲的底牌固定成 K♠️K☘️，回到 K❤️K🔷Q❤️。你拿 A☘️A🔷，需要最後兩張 A 都發出來，才能靠四條 A 贏四條 K。990 種轉河只贏一種。',
      '你拿 A❤️A🔷，兩張 A 都發出來仍然贏。另外還能靠 J❤️ 和 T❤️ 做成最大同花順。所以轉牌看見 J❤️，先別急著把牌蓋起來，河牌還有一張。',
      '多贏一種，對四條的權益只增加約 0.10%。回到開頭的 35bb，讓對手多了梅花 AK 這種配法，約 0.07 組。換成紅心 A 後，對小盲全範圍的權益反而從 73.58% 降到 72.93%。'
    ],chart:chart('小盲有四條 K，大盲的 AA 有多少權益',()=>aces.flatMap((h,i)=>
      [kings,kings+'Jh'].map((b,j)=>[(i?'紅心 A':'梅花 A')+(j?' 轉牌':' 翻牌'),share(b,h,'KsKc')])),
      '下圖先發出 J❤️，點選 T❤️。換掉大盲的紅心 A，看看同一張 T❤️ 還能不能贏。'),
      riverStudy:{board:kings+'Jh',seats:['BB','SB'],hands:[aces,['KsKc']],initial:'Th'}},
    {title:'回到兩家過牌，疊 K 和疊 J 走向不同',paragraphs:[
      '兩桌都有雙方行動的 1,699 類、21,400 種翻牌裡，疊 T 以上占 113 類、1,356 種。整組雙方過牌從約 1.02% 增到 2.54%。',
      '在 KJJ，35bb 小盲過牌 10.42%，大盲有約 78% check back，兩家都過約 8%。40bb 小盲只過牌 0.75%，大盲就算每次都過牌，也不可能再有剛才的 8%。',
      'KKQ 剛好相反。40bb 小盲有 51.81% 過牌，遠多於 35bb 的 0.88%。大盲面對過牌只剩約 44% check back，乘起來雙方都過卻增到 22.54%。你拿 AA 時，更值得研究小盲是用哪些牌過牌，還有多少 QQ、KQ 可能在等你下注。'
    ],chart:chart('疊大牌裡，雙方過牌降最多和升最多的兩張',()=>['KJJ','KKQ'].flatMap((b,i)=>
      high.map(l=>[l.depth+'bb '+b,round(l.examples[i].through)])),
      '每張都先乘兩家在這一張的過牌率。兩張牌面的小盲手牌、牌力和過牌率都在變，無法單獨歸因給 QQ。','call')},
  ],
});
