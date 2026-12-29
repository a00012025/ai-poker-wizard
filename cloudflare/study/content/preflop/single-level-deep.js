import {openEV,openRate,size} from '../core/rfi-evidence.js';
import {handCombos} from '../../frequency.js';
import {step} from './jam-small-evidence.js';
import {level,single,series,seatRows,stackRows} from './single-level-evidence.js';

const earlyDepths=[25,35,40,45,50,60];
const earlySeats=d=>['UTG+1','LJ','HJ'].map(seat=>single(seat,d));
const compareAces=read=>earlyDepths.flatMap(d=>seatRows(earlySeats(d).slice(0,2),['A9o'],read)
  .map(([label,v])=>[d+'bb '+label,v]));

const nine=level('offsuit-nine','Ad9c',[single('LJ',40),...earlyDepths.flatMap(d=>earlySeats(d).slice(0,2)),...series('HJ',[40,50,60])],['UTG+1','HJ','A8o','ATo','A9s','RFI','25bb','35bb','45bb','50bb','60bb'],{
  title:'40bb，UTG+1 拿 A9o 每次都棄，LJ 怎麼還開 98%？',
  intro:'全桌八人都有 40bb，UTG 和 UTG+1 棄牌。你在 LJ 拿 A🔷9☘️，開到 2bb。下一圈 UTG 棄牌，你在 UTG+1 拿到一樣的牌，這次要棄。只多了一家在後面，兩個動作差很多嗎？',
  question:'如果決定簡化，哪一個錯誤比較嚴重？兩個位置都開，還是都棄？',
  feedback:'兩個位置都開，在 UTG+1 選錯一次少賺約 0.023bb。兩個位置都棄，在 LJ 少賺不到 0.001bb。把相同問題搬到 25bb，方向又會換過來。',
  sections:[
    step('先看這張 9 在哪個位置消失',[
      '六桌對稱碼量走一遍，UTG+1 和 LJ 全都只有一個非全下的開池尺寸，都是 2bb。UTG+1 的 A9o 在 25bb 還開約六成二，35bb 只剩約 8%，40bb 起這四桌都棄。',
      '同一手牌在 LJ 到 40bb 還有約 98% 開池。到 45bb 還開約 78%，50bb 開約六成。再多十個大盲，仍會用約四分之一開池。位置只差一格，想記同一條碼量分界很難。',
    ],'UTG+1 和 LJ 的 A9o 各有多常開到 2bb？',()=>compareAces(openRate),
    '每桌先列 UTG+1，再列 LJ。所有人的碼量一起換。','%','raise'),
    step('先練哪一格？把頻率旁邊的 EV 也翻開',[
      '25bb 在 UTG+1，開一次 A9o 比棄牌多 0.00004bb，約六成的開池可以先不用背得那麼準。到了 LJ 每次多賺約 0.062bb。只記一件事，就記得 LJ 要開。',
      '40bb 時，反倒是 LJ 接近打平，UTG+1 應該先把 A9o 收起來。到 60bb，在 UTG+1 錯開一次要少賺約 0.088bb。45bb 的 LJ 約四次開三次，開和棄的 EV 到小數第五位還一樣。60bb 在 LJ 仍會開超過兩成，開和棄的差距卻連 0.0002bb 都不到，還可能受收斂影響。',
      'A9o 有十二組。如果你每次一拿到都開，60bb 在 UTG+1 這十二組各錯一次，合計超過 1bb。這個量級比調整 LJ 的混合比例值得在意。',
    ],'A9o 開到 2bb 相對棄牌的 EV',()=>compareAces(openEV),
    '同一桌的兩個位置都從棄牌算起。'),
    step('固定 LJ，把 9 上下各換一級',[
      '拿 A8o，40bb 的 LJ 開一次少賺約 0.043bb。到 60bb 少約 0.060bb。換成 ATo，這四桌開一次都還能多賺至少 0.12bb。真正一直貼著打平的是夾在中間的 A9o。',
      '舉一個踢腳會讓你多輸籌碼的例子。你拿 A🔷9☘️，假設大盲用 A❤️T♠️ 跟。翻牌 A♠️7🔷2☘️，你有頂對，遇到下注不容易立刻放掉。後面再發 4❤️ 和 3☘️，兩家都還是一對 A，對手用 T 踢腳贏。',
      '把對手的 T 換成 8，這次可以換你從小踢腳拿價值。這兩局先固定對手願意跟，示範開池後要找哪些牌。大盲是否願意拿這兩手一路跟，要看他的實際策略。',
    ],'40 到 60bb，LJ 的三手不同花 A 開池相對棄牌的 EV',
    ()=>stackRows(series('LJ',[40,45,50,60]),['A8o','A9o','ATo'],openEV),
    '三手各有十二組。六十個大盲時，把 A9o 和 ATo 一起棄，主要損失會在 ATo。'),
    step('A9s 只剩四組，漏開卻更傷',[
      '40bb 的 UTG+1，A9o 開了少賺約 0.023bb。換成 A9s，開一次多賺約 0.312bb。四組都漏開，合計約 1.25bb。十二組 A9o 全開錯，也只少賺約 0.28bb。',
      '拿 A🔷9🔷，假設大盲跟注，翻出 A♠️7🔷2🔷。這次除了頂對還有最大同花聽牌。對手若拿剛才的 A❤️T♠️，就算轉牌和河牌都沒出 9，你還有機會贏。換 A🔷9☘️ 就得連兩張方塊才能成花。',
      '兩手卡住的 AA 都是三組。就算你知道拿 A 可以擋掉大對子，還是要看花色。這裡每桌的 A9s 都每次開池。',
    ],'A9s 從 UTG+1 到 HJ，開池相對棄牌的 EV',
    ()=>[40,60].flatMap(d=>seatRows(earlySeats(d),['A9s'],openEV).map(([p,v])=>[d+'bb '+p,v])),
    '40bb 三家都開到 2bb。60bb 的 HJ 開到 2.1bb。'),
    step('再挪到 HJ，靠近打平的換成 A8o',[
      '40bb 的 HJ，A9o 每次開，多賺約 0.117bb。連 A8o 也每次開，約多賺 0.038bb。到了 50bb，兩手一樣開到 2bb，A8o 雖然還有九成多會開，卻只剩約 0.0006bb 的優勢。',
      '60bb 的 HJ 改開到 2.1bb，A8o 還有約八成開，跟棄牌幾乎打平，A9o 開一次卻仍多賺約 0.067bb。從 50bb 到 60bb，連拿多少籌碼出來開池都變了。想單看碼量，先看前兩桌。',
    ],'輪到 HJ，A8o、A9o 和 ATo 開池相對棄牌的 EV',
    ()=>stackRows(series('HJ',[40,50,60]),['A8o','A9o','ATo'],openEV),
    '三桌 A9o 和 ATo 都全開。'),
    step('最後把三個位置放在同一桌',[
      '60bb 的 UTG+1，ATo 開一次多賺約 0.025bb，A9o 卻少約 0.088bb。來到 LJ，ATo 的好處增加到約 0.121bb，A9o 才剛回到打平附近。在 HJ，兩手都值得打。',
      '這桌若一律把不同花 A 的下限定在 T，UTG+1 的 A9o 會避開，LJ 的 A9o 影響不大，HJ 卻會少開整整十二組 A9o。每組少賺約 0.067bb，合計約 0.798bb。',
    ],'60bb，在三個位置拿 A9o 和 ATo 開池相對棄牌的 EV',
    ()=>seatRows(earlySeats(60),['A9o','ATo'],openEV),
    '前三列與後三列的座位順序相同。LJ 和 HJ 的尺寸不同。'),
  ],
  transfer:'60bb，LJ 拿 KTo 開約六成三。你寧可漏開這一手還是 ATo？',
  resolution:'漏開 KTo 的代價很小，開和棄只差 0.00005bb。漏開 ATo 一次約少賺 0.121bb。兩手都是十二組，優先把 ATo 留好。',
  rule:'同一格要不要開，先看位置和碼量，再看花色。兩邊頻率差得最遠的地方，有時只有一邊選錯代價很大。',
});

const lojack=series('LJ',[55,70,130,160]);
const before=series('UTG+1',[70,130,160]);
const jacks=['JTo','QJo'];
const kings=['K4s','K5s','K6s'];

const jack=level('jack-ten','JsTh',[lojack[2],...lojack,...before],['UTG+1','QJo','KJo','K5s','J9o','55bb','70bb','160bb','RFI'],{
  title:'深碼 LJ 的 JTo 比 QJo 更常開，哪一手開錯比較痛？',
  intro:'8 人桌每人 130bb，UTG 和 UTG+1 都棄牌。你在 LJ 拿 J♠️T❤️。這桌原解有 68.59% 開到 2.2bb。把 T❤️ 換成 Q❤️，頻率反倒降了一點。你會因此把 JTo 排在 QJo 前面嗎？',
  question:'兩手同樣十二組，假如只能挑一手每次開，哪一手有更高的 EV？',
  feedback:'130bb 的 QJo 開到 2.2bb 略好，JTo 開池和棄牌幾乎打平。到了 160bb，兩手的順序又換回來，差額也一樣微小。往下把 T 換成 9，這次就要小心。',
  sections:[
    step('從 QJo 幾乎全開，走到 JTo 反而更常開',[
      '55bb 的 LJ 只開到 2bb。QJo 大約每次都開，JTo 開約一半。70bb 開到 2.1bb，仍然是 QJo 更常開，兩手的開池率相差約 42%。不能拿前兩桌直接推論深度的影響，開池尺寸也跟著變了。',
      '130bb 和 160bb 改成開到 2.2bb。兩桌都是 JTo 更常開，和 QJo 的開池率分別相差約 3% 和 10%。固定 160bb，十二組 JTo 約有 9.59 組開池，十二組 QJo 約有 8.35 組。兩手差約 1.24 組。',
    ],'LJ 拿 JTo 和 QJo，四桌各有多常開池？',()=>stackRows(lojack,jacks,openRate),
    '55bb 開到 2bb，70bb 開到 2.1bb，最後兩桌都開到 2.2bb。','%','raise'),
    step('再往前坐一格，兩手也換了順序',[
      '70bb 輪到 UTG+1，開到 2bb。JTo 只開約 1.08 組，QJo 卻有 5.35 組。130bb 這一桌改開到 2.1bb，JTo 增到約 3.61 組，QJo 剩 2.20 組。',
      '到 160bb，UTG+1 仍開到 2.1bb。JTo 約有五組，QJo 不到三組。雖然一樣是 JTo 比較常開，兩手加起來還不如 LJ 單獨一手 JTo 的組數多。',
      '再看價格。160bb 只有大盲跟，UTG+1 開到 2.1bb，翻牌底池有 5.7bb。LJ 開到 2.2bb，同樣只剩大盲跟，底池變成 5.9bb。兩個位置身後人數和下注金額都不同。',
    ],'UTG+1 的 JTo 與 QJo，各有幾組開池？',
    ()=>stackRows(before,jacks,(id,h)=>handCombos(id,h,size(id))),
    '每種不同花牌各有十二組，乘上在該位置的開池率。',' 組','raise'),
    step('160bb 拿 JTo，有必要開到八成嗎？',[
      '回到 LJ。160bb 的 JTo 開約八成，但開一次只比棄牌多 0.00018bb，QJo 多 0.00012bb。130bb 的 JTo 雖然也比較常開，開比棄甚至少 0.00003bb。這種差距可能受收斂誤差影響。',
      '把 Q 換成 K，KJo 在兩桌都全開。160bb 漏開一次約少賺 0.040bb。十二組各錯一次，合計約 0.478bb。這一格比你把 JTo 和 QJo 的開池比例記反更值得先練。',
    ],'LJ 同樣開到 2.2bb，三手不同花 J 開池相對棄牌的 EV',
    ()=>stackRows(lojack.slice(2),['JTo','QJo','KJo'],openEV),
    '130bb 和 160bb 都把 KJo 留好。另外兩手即使都簡化，依這張表估計影響也很小。'),
    step('同樣是兩張會連起來的牌，還得看能補哪種順子',[
      '假設翻出 9🔷8♠️7☘️。拿 J♠️T❤️，兩張底牌一起用，當場就是 J 高順，這張翻牌上沒有更大的順子。換成 J♠️Q❤️，要再來一張 T 才能做出順子。',
      '把五張連號列出來，J 和 T 一起用，從 7 到 J、8 到 Q、9 到 K、T 到 A 都行。Q 和 J 一起用，少了第一種。這個差別給了 JTo 一張特別好的翻牌，沒辦法單靠它解釋完整的開池 EV。',
      '換成 J♠️9❤️，自己也能用到 9 和 J 做順子，160bb 開到 2.2bb 卻少賺約 0.194bb。QTo 也隔了一個點數，但只少約 0.00084bb。別把兩手都叫隔張就用同一個決定。',
    ],'固定 LJ，J9o、JTo 和 QTo 開池相對棄牌的 EV',
    ()=>stackRows(lojack.slice(2),['J9o','JTo','QTo'],openEV),'J9o 在這兩桌都全部棄牌。'),
    step('換成同花 K，130bb 的 UTG+1 要先加哪一手？',[
      '你拿 K♠️5♠️，UTG+1 的原解約 59% 開到 2.1bb。換成 K♠️6♠️，反而只開約 47%。看 EV，前者約多賺 0.00020bb，後者約少賺 0.00021bb。這兩手仍然貼著打平。',
      '160bb 的 K6s 又比 K5s 開得多。K4s 在兩個碼量都棄，錯開一次各少賺約 0.04bb。三手做成 K 高同花的條件都在，練習的第一件事卻是先避開踢腳最小的一手。',
    ],'UTG+1 都開到 2.1bb，三手同花 K 開池相對棄牌的 EV',
    ()=>stackRows(before.slice(1),kings,openEV),'每手同花牌都只有四組。'),
    step('同樣三手移到 LJ，哪些該開池？',[
      '回到 130bb 的 LJ。開到 2.2bb，K5s 多賺約 0.040bb，K6s 約 0.042bb。兩手都每次開。K4s 開池卻少約 0.006bb，原解只開千分之一。',
      '160bb 時 K4s 開約 19%，和棄牌只差約 0.0004bb。這裡才適合像前面的 JTo 和 QJo 一樣處理，先把代價較大的錯誤排除，再看要不要追這不到一組的開池。',
    ],'LJ 都開到 2.2bb，三手同花 K 開池相對棄牌的 EV',
    ()=>stackRows(lojack.slice(2),kings,openEV),'從 UTG+1 換到 LJ，後面少一個人，這兩桌開池又都多放了 0.1bb。'),
  ],
  transfer:'160bb，在 LJ 把開頭的 J♠️T❤️ 換成 J♠️T♠️，也可以偶爾省略不開嗎？',
  resolution:'同花的 JTs 每組都開，漏開一次約少賺 0.468bb。QJs 也是每次開，約多賺 0.505bb。剛才接近打平的兩手都是不同花。',
  rule:'先分清哪幾手雖然比例差得遠，實際上都在打平附近。再拿相鄰的牌比較，錯開或漏開一次會少賺多少。',
});

export const deepLevels=[nine,jack];
