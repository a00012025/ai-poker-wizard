import {chart} from '../../lesson-chart.js';
import {share} from './squeeze-big-evidence.js';
import {spots,fieldLesson,frequency,gain} from './squeeze-deep-field-evidence.js';

const sixties=spots(['br-d60-UTG-UTG+1-2-C','br-d60-UTG-UTG+1-2-C-F','br-d60-UTG-UTG+1-2-C-F-F','br-d60-UTG-LJ-2-C','br-d60-UTG-LJ-2-C-F','br-d60-UTG-LJ-2-C-F-F']);
const tenRows=(king,ace)=>[sixties[0],sixties[3]].flatMap(t=>[
  [t.flat+' 跟，KTs',king(t)],[t.flat+' 跟，ATs',ace(t)]
]);
const bothTens=hands=>tenRows(t=>share(t,'KsTs',hands),t=>share(t,'AsTs',hands));
const tensUp=['AA','KK','QQ','JJ','TT','AKs','AKo'];

export const kingTen=fieldLesson('king-ten','KsTs',sixties,['UTG','UTG+1','LJ','ATs','99'],{
  title:'60bb 拿 KTs 和 ATs，誰比較能擋住前兩家的大對子？',
  intro:'全桌 60bb，UTG 開到 2.3bb，UTG+1 跟。你在 LJ 拿 K♠️T♠️，後面還有五個人。這桌只讓你棄牌、擠到 8.2bb 或直接推。',
  question:'如果要挑一手加注，你會換成有一張 A 的 A♠️T♠️ 嗎？先別只看 UTG，想想第二家有沒有可能拿 AA 平跟。',
  feedback:'這桌 UTG+1 拿 AA 從不平跟，拿 KK 卻會跟。你的 K 兩邊都擋得到 KK。拿 A 能少碰到開池者的 AA，對已經平跟那一家的 AA 卻毫無影響。',
  sections:[
    {title:'你在 HJ，先跟的是誰？',paragraphs:[
      '先讓 UTG+1 跟，你依序坐 LJ、HJ 或 CO。換位置時，中間的人都棄牌。對 KTs 來說，前兩席幾乎不加，到了 CO 才有 46.6% 擠到 8.2bb。',
      '重新發一次，讓 UTG+1 棄、LJ 跟。你從 HJ 開始看。還是兩筆 2.3bb、兩盲和前注，底池同樣 7.1bb。這次 HJ 的 KTs 有 58% 加注。'
    ],chart:chart('UTG 開池，先平跟的人和你的位置改變，KTs 多常擠到 8.2bb？',()=>frequency(sixties,'KTs'),
      '每列先寫跟注者，最後一個位置是你。比較兩次 HJ，身後都是 CO、BTN 和兩盲，換掉的是前面先跟的人。','raise')},
    {title:'換成 ATs，兩張牌只差一個點數',paragraphs:[
      '先看兩次 CO。你拿 K♠️T♠️ 對 UTG+1 跟注時約有 47% 加，對 LJ 跟注時約 73% 加。換 A♠️T♠️，這兩個數字都往下掉。',
      '每手同花牌本來有四組。CO 遇到 UTG+1 平跟，KTs 有 1.864 組加注，ATs 只有 0.208 組。這是按你拿到這手時的頻率換算，還沒翻開其他人的底牌。'
    ],chart:chart('同樣六個位置組合，換成 ATs 加到 8.2bb 的比例',()=>frequency(sixties,'ATs'),
      '第四列 HJ 拿 ATs 有 35% 加，KTs 則有 58%。六桌都沒有平跟選項，這兩手也都不推，剩下的次數就是棄牌。','raise')},
    {title:'A 和 K 都讓一手大對子少三組，差在哪？',paragraphs:[
      'UTG 會用全部的 AA、KK 開池。你拿 K，剩六組 AA、三組 KK。你拿 A，剩三組 AA、六組 KK。只看這個人，兩手都是九組。',
      '輪到 UTG+1，他拿 AA 不跟，拿 KK 有 23.6% 跟。你拿 K 時，三組 KK 乘 23.6%，只有 0.708 組先跟。改拿 A 就沒擋到 KK，平跟的 KK 增加到 1.416 組。LJ 拿 KK 也有 18.4% 跟，AA 同樣不跟。',
      '要算機會，還要把兩家的每一組牌配在一起。比如 UTG 拿 A❤️K🔷，UTG+1 就不能拿 K🔷K☘️。按開池和平跟頻率加權，把你的底牌和兩家彼此相撞的牌都排除。'
    ],chart:chart('固定 UTG 開池，前兩家至少一家拿 AA 或 KK 的機會',()=>bothTens(['AA','KK']),
      '你拿 KTs，兩桌都比較少碰到這兩種大對子。這裡只看開池和平跟，沒用旁人的棄牌資訊，也沒假設誰會跟你的擠壓。')},
    {title:'把 TT 到 QQ 和 AK 也放回來',paragraphs:[
      '你手上都有一張 T，兩家各自最多剩三組 TT。AK 也都只剩十二組。原本這幾種牌被擋到的數量相同，跟注者的 KK 差別還在。',
      '拿 KTs 對 UTG+1 平跟，開池者約 17.49% 拿 TT 以上或 AK，跟注者約 17.55%。有約 2.96% 兩家都有，得扣掉算了兩次的部分。用未四捨五入的數字算，至少一家有約 32.09%。'
    ],chart:chart('你拿 KTs 或 ATs，UTG 和先跟的人至少一家拿 TT 以上或 AK 的機會',()=>bothTens(tensUp),
      '先跟者換 LJ，拿 KTs 時這個比例降到約 29.72%。這一批牌用來檢查阻擋效果，實際會拿哪些牌再加注，還要另外看。')},
    {title:'你中了頂對，哪一手比較常輸踢腳？',paragraphs:[
      '先把前兩家的範圍停在一開一跟。假設翻牌 K❤️7🔷2☘️，你拿 K♠️T♠️。現在若有 K🔷Q🔷，你輸踢腳。對方的 K❤️Q❤️ 已經發不出來，K♠️Q♠️ 也一樣。',
      '只把 K 換成 A。你拿 A♠️T♠️，翻牌 A❤️7🔷2☘️。把會贏你踢腳的 AJ、AQ、AK 都算進來。算組合數時，先扣掉你的兩張底牌和三張公共牌。'
    ],chart:chart('假設各自翻到頂對，前兩家至少一家拿更好踢腳的頂對有幾成？',()=>
      tenRows(t=>share(t,'KsTsKh7d2c',['AKo','AKs','KQs','KQo','KJo','KJs']),
        t=>share(t,'AsTsAh7d2c',['AKo','AKs','AQs','AQo','AJo','AJs'])),
      '拿 ATs 兩次都更常輸踢腳。指定翻牌後的這個比較沒算兩對或暗三條，也還沒把對手篩成會跟 8.2bb 的牌。')},
    {title:'知道 KTs 擋得好，該多加多少？',paragraphs:[
      '回到 HJ，UTG+1 先跟那桌，你拿 KTs 擠到 8.2bb 比棄牌少約 0.004bb。LJ 跟那桌多約 0.003bb。相差 58% 的加注率，背後只有約 0.007bb 的收益差。',
      '若你改成直接推，這兩桌分別比棄牌少約 2.86bb 和 2.58bb。你可以擋住部分強牌，並不表示值得冒 60bb 風險，去搶眼前的 7.1bb。'
    ],chart:chart('UTG 開、前面一家平跟，KTs 擠到 8.2bb 比棄牌多賺多少？',()=>gain(sixties,'KTs'),
      '六個結果都在打平附近，這麼小的正負值會受四捨五入與收斂影響。先排除直接推這個明顯更差的選項。','raise','bb')},
    {title:'再找一手真的會因平跟者改變而多賺的牌',paragraphs:[
      '換成 9♠️9🔷，沒有 A 或 K 可擋。UTG+1 跟，CO 的 99 有 93.8% 加到 8.2bb，加注比棄牌只多約 0.002bb。',
      '若換 LJ 跟，CO 的 99 每次加，比例只再增加 6.2%，收益卻變成約 0.177bb。拿 99，前兩家至少一家有更大對子的機會從約 25.87% 降到 23.98%。這只能解釋你在意哪些牌，算不出後續所有收益。'
    ],chart:chart('換成 99，以現在棄牌為準，加到 8.2bb 的 EV',()=>gain(sixties,'99'),
      '後三列都每次加，坐 BTN 時比 HJ 還多賺約 0.11bb。要排練習順序，先找收益真的拉開的牌。','raise','bb')}
  ],
  transfer:'你在 BTN 拿 T♠️T🔷，UTG 開到 2.3bb，LJ 跟。直接推 60bb 比棄牌多賺約 0.45bb，就可以推嗎？',
  resolution:'還能擠到 8.2bb，多賺約 1.09bb。選推反而少賺約 0.64bb。這桌沒有平跟，兩種大小也都勝過棄牌，更要把它們互相比。',
  rule:'先問已經平跟的那一家，哪些強牌還會出現在他手上。然後把擠壓跟你手上真正有的其他選項比較，別拿加注比例代替 EV。'
});

const eighties=spots(['br-d80-UTG-LJ-2-C','br-d80-UTG-LJ-2-C-F','br-d80-UTG-LJ-2-C-F-F','br-d80-UTG+1-LJ-2-C','br-d80-UTG+1-LJ-2-C-F','br-d80-UTG+1-LJ-2-C-F-F']);
const compareAces=read=>[eighties[0],eighties[3]].flatMap(t=>read(t).map(([h,v])=>[t.open+' 開，'+h,v]));

export const lowAce=fieldLesson('low-ace','As5s',eighties,['UTG','UTG+1','LJ','A4s','ATs'],{
  title:'80bb 的 A5s，從 HJ 換到 BTN，怎麼反而少了半數擠壓？',
  intro:'每人 80bb，UTG 開到 2.3bb，UTG+1 棄牌，LJ 跟。你在 HJ 拿 A♠️5♠️，輪到你決定要不要擠到 9.2bb。',
  question:'現在讓 HJ 和 CO 都棄牌，你坐到 BTN。後面只剩兩盲，A5s 應該更常擠壓吧？若換成 A♠️T♠️ 呢？',
  feedback:'第一桌 HJ 拿 A5s 有 42% 加，BTN 只剩 21%。換成 ATs，卻從 9% 增到 55%。兩手有同一張 A，不能因此把它們放在一起調。',
  sections:[
    {title:'先把前兩家的行動固定',paragraphs:[
      '前三列都由 UTG 開池、LJ 平跟。你在 HJ 還有四家沒行動，換到 CO 還有三家，到了 BTN 只剩兩盲。三個位置的 A5s 都有一部分加到 9.2bb，用得最多的反而是 HJ。',
      '後三列改成 UTG 棄、UTG+1 開到 2.3bb，仍是 LJ 平跟。這次三個位置只差 0.2%。六桌都沒有平跟可以選，A5s 也沒有直接推。'
    ],chart:chart('LJ 固定先跟，換開池者和你的位置，A5s 多常加到 9.2bb？',()=>frequency(eighties,'A5s'),
      '前兩家不動時，拿 A5s 往後換位置，只能確定身後少了人。原解不一定會因此多加注。','raise')},
    {title:'想知道 BTN 加了哪些牌，換 T 看看',paragraphs:[
      '回到 UTG 開池那桌，四組 A5s 從 HJ 的 1.68 組加注，降到 BTN 的 0.84 組。少掉 0.84 組。ATs 卻從 0.36 組增到 2.20 組，多了 1.84 組。',
      '整個範圍呢？HJ 加到 9.2bb 約 6.71%，BTN 約 7.32%。只看這兩手牌的淨變化，剛好多一組，其餘的變化要去別的牌找。'
    ],chart:chart('把 A♠️5♠️ 換成 A♠️T♠️，原來六桌的加注比例',()=>frequency(eighties,'ATs'),
      '最後一列是 UTG+1 開、LJ 跟、你在 BTN。ATs 有 98.4% 加，A5s 僅 15.8%。','raise')},
    {title:'只看擋住的大牌，哪一手比較好？',paragraphs:[
      'A♠️ 在你手裡，對方各自最多有三組 AA、十二組 AK。再拿一張 T，原本能發的六組 TT 也只剩三組。你拿 5，減少的則是 55。',
      '以 UTG 開池為例，LJ 拿 TT 有 58.5% 先跟，拿 55 有 54% 先跟。你若只關心 TT 以上和 AK，ATs 擋到的牌就比較多。'
    ],chart:chart('固定 LJ 跟注，開池者或 LJ 至少一家有 TT 以上的對子或 AK 的機會',()=>compareAces(t=>[
      ['A5s',share(t,'As5s',tensUp)],['ATs',share(t,'AsTs',tensUp)]]),
      '扣除你和前兩家彼此衝突的底牌，按當初開池、跟注比例加權。沒算前面棄牌的影響，所以你坐 HJ 或 BTN 都得到同一個估計。')},
    {title:'擋住這些牌，能解釋 A5s 從 42% 變成 21% 嗎？',paragraphs:[
      '不能。剛才只數到 LJ 跟注為止。換位置後，身後誰還能再加注、跟進去後誰有位置，都會影響擠壓收益。光看 UTG、LJ 的底牌，漏了後面的決定。',
      '更重要的是，前三桌拿 A5s 加到 9.2bb，都跟棄牌只差約 0.004bb 以內。這樣的差距可能受四捨五入與收斂影響，不用刻意照著 42%、27%、21% 去調整。'
    ],chart:chart('六桌 A5s 擠到 9.2bb，和現在棄牌相比的 EV',()=>gain(eighties,'A5s'),
      '用得最多的 HJ，加注沒有比 BTN 多賺。最後一桌即使把 A5s 全部棄掉，在這個決定也幾乎不損失 EV。','raise','bb')},
    {title:'怕小順子撞大順，換 A4s 比較好嗎？',paragraphs:[
      '做一個只看牌力的對照。保留最初一開一跟的牌，假設翻牌 4❤️3🔷2☘️。你有 A♠️5♠️，已經是五高順。如果 LJ 手上是 6❤️5❤️，卻已經有六高順。',
      '拿 A♠️4♠️，翻牌改成 5❤️3🔷2☘️。你也是五高順，這次要輸給 64。兩桌一開始開池和平跟的牌裡都沒有 64。反過來，UTG 開的那桌，LJ 拿 65s 有 30% 先跟。',
      '這只比較兩張特定的翻牌。沒假設 65s 一定跟到 9.2bb，也沒把這些機會乘上翻牌出現的機率。'
    ],chart:chart('LJ 先跟，假設各自翻出五高順，原來兩家至少一家已有六高順的機會',()=>compareAces(t=>[
      ['A5s',share(t,'As5s4h3d2c',['65s','65o'])],['A4s',share(t,'As4s5h3d2c',['64s','64o'])]]),
      '換成 UTG+1 開，他自己已經沒有 65s，但 LJ 還會拿這手平跟 17.6%。你拿 A5s 仍可能撞到六高順。')},
    {title:'少了這個風險，A4s 卻一次也沒加',paragraphs:[
      '回到翻前。A4s 和 A5s 都能做最大同花，也都能靠兩張底牌做五高順。A4s 剛才甚至避開了一種很難脫身的牌局，六桌卻全部棄牌。',
      'UTG 開、LJ 跟，你在 HJ 拿 A4s 加注，約少 0.043bb。換成 UTG+1 開、你在 BTN，約少 0.097bb。在這裡把所有小同花 A 當同一手打，這個錯誤比沒拿捏準 A5s 的頻率嚴重。'
    ],chart:chart('換成 A4s，同樣加到 9.2bb 比棄牌多賺多少？',()=>gain(eighties,'A4s'),
      '六列都比同位置的 A5s 差。翻出順子時的單一反例，不能代替其他牌面和對手所有回應的平均。','raise','bb')}
  ],
  transfer:'最後一桌換成 K♠️T♠️。你不擋 AA，還值得擠到 9.2bb 嗎？',
  resolution:'值得。KTs 每次擠，比棄牌多約 0.034bb。ATs 有 98.4% 擠，卻只多約 0.004bb。即使兩手加得一樣勤，改成棄牌損失的收益仍可能不同。',
  rule:'同是拿一張 A，另一張牌會改變你擋到哪些組合，也改變翻後的處境。挑一個常見的誤判去驗算，再回到整手的 EV 決定。'
});
