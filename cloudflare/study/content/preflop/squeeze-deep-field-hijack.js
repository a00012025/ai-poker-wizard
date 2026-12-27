import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {share} from './squeeze-big-evidence.js';
import {spots,fieldLesson,frequency,gain,byTable} from './squeeze-deep-field-evidence.js';

const twoSeats=spots(['br-d60-UTG-HJ-2-C','br-d60-UTG-HJ-2-C-F','br-d80-UTG-HJ-2-C','br-d80-UTG-HJ-2-C-F','br-d100-UTG-HJ-2-C','br-d100-UTG-HJ-2-C-F']);
const buttons=twoSeats.filter(t=>t.third==='BTN');

export const twoNines=fieldLesson('two-nines','Qs9s',twoSeats,['UTG','HJ','CO','BTN','J9s','K9s'],{
  title:'拿 Q9s 坐 BTN，只有 80bb 會擠到一半以上，為什麼？',
  intro:'UTG 開到 2.3bb，HJ 平跟。你在 CO 拿 Q♠️9♠️，身後還有 BTN 和兩盲。先從每人 60bb 開始，再換成 80bb 和 100bb。',
  question:'同樣兩張底牌，三種深度放在 CO 都全棄。若 CO 也棄，你坐到 BTN，哪一桌最常拿來擠？哪一桌加了反而少賺最多？',
  feedback:'80bb 加到 9.2bb 有 52.21%。到 100bb，只要加到 8.5bb，卻沒有一次擠。先看不加的時候怎麼處理，再比較每種做法差多少。',
  sections:[
    {title:'先比同桌兩個位置，別被加注金額騙了',paragraphs:[
      '三桌開到 2.3bb，先跟的都是 HJ。現在底池 7.1bb，你可以跟，可以推，也可以在 60bb 加到 8.2bb、80bb 加到 9.2bb、100bb 加到 8.5bb。',
      '最深的那桌不必加最多。只看 BTN，Q9s 卻正好在要加最多的那一桌最常擠壓。你若只比較要投入多少，會猜錯方向。'
    ],chart:chart('UTG 開、HJ 跟，CO 和 BTN 拿 Q9s 用較小的尺寸擠壓的比例',()=>frequency(twoSeats,'Q9s'),
      '這六桌拿 Q9s 都不直接推。看見 CO 三列都是零，還要接著查平跟，才能分辨這手有沒有進底池。','raise')},
    {title:'剩下的牌，哪些跟進去？',paragraphs:[
      '60bb 在 BTN，加注 3.61%，還有 3.01% 平跟。合計只玩約 6.62%。80bb 換成 52.21% 加、17.07% 跟，合計接近七成。',
      '輪到 100bb，BTN 雖沒有擠壓，還有 41% 平跟。反而是 CO，三種深度一律棄牌。若你坐 CO 跟注，BTN 可以再加注，也能只跟，讓你翻後失去最後行動的優勢。'
    ],chart:chart('改看 Q9s 跟 2.3bb 的比例',()=>frequency(twoSeats,'Q9s','C'),
      '第三家只跟，兩盲和身後其他人都棄，底池 9.4bb。若 CO 跟了，BTN 也跟，兩盲棄，則有四家爭 11.7bb。','call')},
    {title:'錯把 100bb 當成 80bb，要少賺多少？',paragraphs:[
      '80bb 在 BTN 拿 Q9s 擠到 9.2bb，比棄牌多約 0.003bb。只跟則多約 0.002bb。兩個動作都貼著打平，原解也保留約三成棄牌。',
      '100bb 在 BTN，跟和棄還是只差約 0.001bb。若照搬上桌的擠壓，改加到 8.5bb，卻比棄牌少約 0.062bb。更需要避免的是在 CO 硬擠，會少約 0.145bb。'
    ],chart:chart('Q9s 加到各桌較小的尺寸，比棄牌多賺多少？',()=>gain(twoSeats,'Q9s'),
      '加注率從 3.61% 上升到 52.21%，BTN 的收益只多約 0.006bb。這種小差距會受四捨五入與求解收斂影響。','raise','bb')},
    {title:'把 Q 換成 J，CO 還要每次都棄嗎？',paragraphs:[
      '你拿 J♠️9♠️，同樣是同花 9。60bb 在 CO，這手有 61.6% 加到 8.2bb，另有 38.4% 跟。原來一組都不玩的 Q9s，換小一級反而整手都玩。',
      '換到 100bb 那桌，CO 的 J9s 加到 8.5bb 仍有 18.09%，另有 74.37% 跟。若坐 BTN，J9s 則從 60bb 的 57.8% 擠降到 100bb 的 17.5%。'
    ],chart:chart('固定 UTG 開池與 HJ 平跟，J9s 有多常擠壓？',()=>frequency(twoSeats,'J9s'),
      '回到 80bb BTN，J9s 反而只擠 41%，低於 Q9s 的 52.21%。想知道哪一手真的比較想進底池，還要看平跟。','raise')},
    {title:'翻牌 K❤️T🔷8☘️，哪張轉牌能讓你做出最大順？',paragraphs:[
      '假設你在 BTN 只跟，兩盲棄。你拿 Q♠️9♠️，轉牌要一張 J 才能成順。若 UTG 手上是 A☘️Q☘️，你拿 K 高順，他拿 A 高順。',
      '換 J♠️9♠️，轉牌 Q 或 7 都能成順。來 Q，拿 AJ 的對手有 A 高順。若來 7，你卻能靠 7、8、9、T、J 做成當下最大的順子。',
      '你拿走一張 J，還可能碰到多少 AJ？把前兩家的開池和平跟組合配好，扣掉你的底牌、三張翻牌與兩家共用的牌，不用其他人的棄牌資訊。'
    ],chart:chart('拿 J♠️9♠️，翻牌 K❤️T🔷8☘️，原來兩家至少一家拿 AJ 的機會',()=>
      buttons.map(t=>[t.depth+'bb',share(t,'Js9sKhTd8c',['AJs','AJo'])]),
      '還沒發轉牌，也沒估誰會繼續下注。這是一個轉牌前就能想到的風險，不是你補到順子還輸的總機率。')},
    {title:'能看翻牌這件事，對 J9s 有多少價值？',paragraphs:[
      '80bb 在 BTN，J9s 加到 9.2bb 多賺約 0.086bb，平跟多約 0.088bb。Q9s 的兩個數字都只有約 0.003bb。少擠的那一手，拿去跟反而更賺。',
      '到了 CO，J9s 平跟的收益只剩約 0.007bb。還是能中同樣的順子，身後卻多了一位能進來的 BTN。把兩個位置分開練，才不會只記住加注率。'
    ],chart:chart('J9s 平跟 2.3bb，和直接棄牌相比的收益',()=>gain(twoSeats,'J9s','F','C'),
      '三組對照都是 BTN 平跟更賺。哪個位置想跟和哪個位置想加，得各自跟棄牌比過一次。','call','bb')}
  ],
  transfer:'100bb 在 BTN，把 J♠️ 換成 K♠️。K9s 有 43.5% 擠壓，比 J9s 多了 26 個百分點，擠壓本身也更賺嗎？',
  resolution:'沒有。K9s 擠到 8.5bb 只多約 0.002bb，J9s 多約 0.071bb。K9s 還有 56.5% 平跟，收益也只有約 0.002bb。',
  rule:'位置和深度改變時，先把同一手牌的跟、加、棄放在一起看。加注率升高，可能只是原本好幾個接近打平的動作重新分配。'
});

const middle=spots(['br-d60-UTG+1-HJ-2-C','br-d60-UTG+1-HJ-2-C-F','br-d60-LJ-HJ-2-C','br-d60-LJ-HJ-2-C-F']);
const overpair=tables=>tables.filter(t=>t.third==='CO').flatMap(t=>[
  [t.open+' 開，QQ',share(t,'QsQd',['AA','KK'])],
  [t.open+' 開，JJ',share(t,'JsJd',['AA','KK','QQ'])]
]);

export const twoPairs=fieldLesson('two-pairs','QsQd',middle,['UTG+1','LJ','HJ','CO','BTN','JJ','AKo'],{
  title:'HJ 跟了，60bb 拿 QQ 從 CO 移到 BTN 少推兩成，JJ 怎麼多推兩成？',
  intro:'全桌 60bb。UTG+1 開到 2.3bb，LJ 棄牌，HJ 跟。你在 CO 拿 Q♠️Q🔷，後面還有 BTN 和兩盲。你可以跟、擠到 8.2bb、推或棄。',
  question:'如果你改坐 BTN，前面仍然一開一跟，CO 已經棄牌。現在少一家能用大牌跟你，兩張 Q 是不是更適合全下？',
  feedback:'QQ 從推 27.5% 降到 6%，JJ 則從 5% 升到 25.5%。你若把兩手放在一起算，會錯過這兩次調整幾乎剛好互相抵消。',
  sections:[
    {title:'先數出 QQ 真的推了幾組',paragraphs:[
      'UTG+1 開、HJ 跟，CO 拿 QQ 推 27.5%，六組裡約 1.65 組。到了 BTN 剩下 6%，只有 0.36 組。其餘的 QQ 全部加到 8.2bb，沒有平跟。',
      '後兩列把開池者換成 LJ，HJ 照樣平跟。你在 CO 或 BTN 拿到 QQ，這次都直接加到 8.2bb，沒有一組推。'
    ],chart:chart('固定 HJ 平跟，輪到 CO 或 BTN，QQ 多常直接推 60bb？',()=>frequency(middle,'QQ','RAI'),
      '兩個位置都能把 60bb 一次推進去。第一次換座位，QQ 的全下組數少了 1.29 組。','jam')},
    {title:'把 JJ 也加進來，兩個位置其實很接近',paragraphs:[
      '同樣 UTG+1 開，CO 的 JJ 有 0.30 組推，另有 10.5% 平跟。到了 BTN，JJ 沒有平跟，反而有 1.53 組推。換位置後，光 JJ 就多推了 1.23 組。',
      '兩種對子合計，CO 推 1.95 組，BTN 推 1.89 組，只差 0.06 組。可是 BB 若拿 J♠️J🔷 來考慮跟注，能碰到的 JJ 只剩 J❤️J☘️，QQ 還有六組。原來互相抵消的變化就保不住了。'
    ],chart:chart('同樣四桌換成 JJ，直接推 60bb 的比例',()=>frequency(middle,'JJ','RAI'),
      '大盲手上有 JJ，CO 仍可能推 1.65 組 QQ，BTN 卻只有 0.36 組。對手拿什麼牌跟注，會影響他實際看到的組成。','jam')},
    {title:'換 LJ 開池，平跟者手上的大對子也變了',paragraphs:[
      'HJ 在這兩桌拿 AA、KK 都不平跟，遇到 UTG+1 開池，QQ 有 36% 先跟。換 LJ 開，QQ 只剩 19.5% 跟。如果你拿 JJ，單看 HJ 的 QQ 就從 2.16 組降到 1.17 組。',
      '你若拿 QQ，就不用擔心被另一手 QQ 壓住。只看 UTG+1 和 HJ 的入池牌，至少一家拿 AA 或 KK 約 5.06%。換 LJ 和 HJ，降到約 4.22%。'
    ],chart:chart('HJ 先跟，你拿 QQ 或 JJ，前兩家至少一家已有更大口袋對的機會',()=>overpair(middle),
      '依兩家的行動配對，排除和你或彼此重複的牌，不依其他人棄牌調整。這裡尚未要求對方跟全下，也沒算盲位。')},
    {title:'比較少撞上 AA 和 KK，QQ 卻更不想推',paragraphs:[
      'UTG+1 開，CO 的 QQ 擠到 8.2bb 比棄牌多約 8.88bb，直接推只再多約 0.001bb。到 BTN，直接推比擠壓少約 0.011bb。這兩次差距很小，可能受收斂影響。',
      '換 LJ 開，BTN 拿 QQ 推多賺約 9.77bb，光看這個數字還比面對 UTG+1 開池高。可是擠到 8.2bb 能多約 10.62bb，放棄這個選項反而更可惜。',
      '假設兩盲棄、LJ 棄，HJ 補 5.9bb。翻牌底池 21.2bb，兩家還有 51.8bb。若 HJ 有 J❤️J☘️，翻牌 T❤️7🔷2☘️，兩家都是超對，你還有機會拿價值。這是假設他再跟，沒有說他一定這樣打。'
    ],chart:chart('你拿 QQ，直接推比加到 8.2bb 多賺多少？',()=>byTable(middle,t=>gap(t.id,'QQ','RAI',t.raise)),
      '相同位置拿 QQ，後兩列才值得特別避免直接推，約少賺 0.55bb 和 0.84bb。','jam','bb')},
    {title:'拿 JJ，錯選大小會不會一樣嚴重？',paragraphs:[
      '還是 LJ 開、HJ 跟，你在 BTN。JJ 加到 8.2bb 多賺約 6.234bb，推則多約 6.236bb。若選擇平跟，只多約 5.548bb。',
      '這裡比較值得注意的是只跟會少賺將近 0.69bb。兩種加注的收益卻只差 0.002bb，不能因為原解加到 8.2bb 比推多，就認定推會少賺很多。'
    ],chart:chart('改拿 JJ，推和擠到 8.2bb 的 EV 差距',()=>byTable(middle,t=>gap(t.id,'JJ','RAI',t.raise)),
      '四次都在 0.02bb 以內。JJ 不需要照著 QQ 的全下比例一起動。','jam','bb')},
    {title:'只看兩種對子，漏掉了全下裡最大的一部分',paragraphs:[
      '回到 UTG+1 開、HJ 跟、BTN 推。這一桌還有一手 AKo。拿到這手時約 44.78% 推，保留約 5.35 組，比 JJ 和 QQ 合計還多。',
      '換成後面兩桌，AKo 也都能推。若你只打算用 JJ、QQ、KK、AA 估對手的全下牌，會高估大對子出現的機會，也算不到較小對子遇到兩張高牌的份額。'
    ],chart:chart('UTG+1 或 LJ 開、HJ 跟，CO 和 BTN 拿 AKo 推滿 60bb 的比例',()=>frequency(middle,'AKo','RAI'),
      '第二列是 BTN 自己拿到 AKo 才有 44.78% 推。所有牌一起算，BTN 在這裡只約 0.55% 推，別把兩個分母弄反。','jam')}
  ],
  transfer:'只看 UTG+1 開、HJ 跟、BTN 推的 JJ 和 QQ。若你在 BB 拿 J♠️J🔷，對面這兩種對子還有多少組推？',
  resolution:'JJ 剩一組，乘 25.5% 是 0.255 組。QQ 六組乘 6% 是 0.36 組，合計 0.615 組。你還沒擋到約 5.35 組 AKo，所以實際決定不能停在 0.615 組。',
  rule:'兩手加起來的全下比例很接近，先拆開看看是哪手增加、哪手減少。拿到自己的牌，再重新數一次。'
});
