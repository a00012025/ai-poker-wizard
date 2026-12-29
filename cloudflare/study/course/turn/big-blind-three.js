import {evidence,sizeTable} from './evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {jointDeal} from '../../deal-mass.js';

const unit='core-mixed-flop';
const ace='c30-BB3-Ad6s2h';
const aceBack=ace+'-X-X-9c';
const aceBet=ace+'-B-C-9c';
const aceCall=ace+'9c';
const seven='c30-BB3-7d6c5c';
const back=seven+'-X-X-9c';
const bet=seven+'-B-C-9c';
const call=seven+'9c';
const labels=['BB 打 4.5bb','BTN 打 4.5bb'];
const deeper='three50-btn-bb-7d6c5c';
const deepBet=deeper+'-vs-R5p3-C-9c';
const deepCall=deeper+'-X-vs-R5p3-C-9c';
const deepBack=deeper+'-X-X-9c';
// Holding ThTd fixes the caller's two cards. We need the unblocked
// bettor's reach, not the joint distribution over every possible caller.
function facingShove(){
  const cards=['Th','Td'];
  const rows=[bet,deepBet].map(k=>jointDeal(k+'-vs-RAI')
    .find(p=>p.pos==='BB').rows.filter(r=>!cards.includes(r.combo.slice(0,2))&&!cards.includes(r.combo.slice(2))));
  const mass=list=>list.reduce((s,r)=>s+r.reach,0);
  const group=(label,keys)=>[label,rows.map(list=>mass(list.filter(r=>keys.includes(r.key)))/mass(list))];
  return [group('JJ 以上',['AA','KK','QQ','JJ']),group('96s、76s',['96s','76s']),group('AJo、AQo、QJo',['AJo','AQo','QJo'])];
}

const overpair={
  id:'core-turn-barrel-three',unit,
  sources:['blind-turn-jacks','turn-price-reraised-shoves','turn-price-reraised-kickers','seven-path-balance'],
  title:'765 轉 9☘️，3bet pot 剩六成池或一個底池，超對能打多大？',
  focus:'AA',holding:'AsAc',
  intro:'30bb，BTN 開到 2.1bb，大盲 3bet 到 8.2bb，BTN 跟。翻牌 7🔷6☘️5☘️，大盲打 4.5bb 被跟。轉 9☘️，底池 26.9bb，各剩 17.3bb。這看起來是一張最不適合超對繼續打的牌，大盲仍有約兩成直接推。先看哪些超對能向頂對拿價值，再換到 BTN，算跟注全下時各有幾張河牌能贏。最後把碼量加到 50bb，看看哪些牌又願意跟更大的第二槍。',
  sections:[
    {title:'先確認是誰打過翻牌。大盲同一手 AA，全下率可以從八成掉到零',paragraphs:[
      '大盲先打 4.5bb 被跟，BTN 到轉牌約 18% 的牌帶 8。換個順序，大盲過牌，BTN 打 4.5bb，大盲跟。這次 BTN 約 31% 帶 8。像 88 這手超對加雙頭順，輪到 BTN 自己下注時很常選 4.5bb。',
      '轉牌大盲拿沒有梅花的 AA。翻牌先打被跟，轉牌約八成全下。翻牌先過牌跟注，轉牌幾乎全部過。底池大小相同，碰到順子的機率卻差了一大截。',
      '再看大盲翻牌先打的那桌。J♠️J☘️ 在轉牌約 99% 全下，A♠️A☘️ 卻約 76% 打 6.7bb，剩下大多過。為什麼大盲更願意拿 JJ 打光？',
    ],comparison:sizeTable('翻牌誰打了 4.5bb，大盲在 9☘️ 怎麼行動？',[bet,call],labels,['過牌','總下注','全下'],['X','bet','RAI'],'全下包含在總下注裡。翻牌由 BTN 打，被跟後大盲幾乎都先過牌。'),
    range:{label:'看 AA、JJ 兩手超對，換翻牌下注者',ids:[bet,call],labels,hand:'AA',after:1}},
    {title:'JJ 推 17.3bb，哪些較弱的牌會跟，哪些更強的牌會棄？',paragraphs:[
      '先看 BTN。面對全下，T9s、K9s 幾乎每次都跟。BB 拿 J♠️J☘️，可以向這些頂對拿價值。再看比 JJ 大的 QQ，卻有約 46% 棄牌。剩下願意跟的 QQ、KK、AA，加上順子和同花，讓 JJ 對整段跟注範圍只剩約 37% equity。',
      '再看還沒成對的 KQo。沒帶梅花的組合翻牌就棄了，能跟到這裡的都有一張梅花。拿 K♠️Q☘️ 對 J♠️J☘️，剩下八張梅花都能贏，還有五張非梅花的 K 或 Q 能反超。再加上三張非梅花的 8 平分底池，一共約 33% equity。BB 推 17.3bb，這手牌每次都棄，對 JJ 很有利。',
      '把 JJ 換成 A♠️A☘️ 呢？K♠️Q☘️ 中一對還是輸，補到同花也輸，只剩三張 8 能平分，equity 掉到 3.4%。BB 打 6.7bb，K♠️Q☘️ 還會跟約 27%。如果梅花在 K 上，像 K☘️Q❤️，甚至有 97% 直接推回來，A♠️A☘️ 每次都跟。',
      'J☘️ 也把對方已經有同花以上的機會從約 11% 降到 8%。向頂對收費、讓部分 QQ 棄牌、保護自己的超對，幾個好處加在一起，J♠️J☘️ 全下比過牌多賺 0.25bb，A♠️A☘️ 卻少賺 0.26bb。',
      '但先別把全下想成一大堆 JJ。把翻前、翻牌的頻率都乘回去，轉牌推的 JJ 加起來只有約 0.32 組，KK 約 1.84 組、AA 約 1.30 組。BTN 要面對的超對，還是以 AA、KK 為主。',
    ],range:{label:'兩張高牌帶一張梅花，BTN 面對第二槍怎麼打？',ids:[bet+'-vs-R6p7',bet+'-vs-RAI'],labels:['BB 打 6.7bb','BB 推 17.3bb'],hand:'KQo',after:2},
    chart:evidence('blind-turn-jacks',3,'大盲推 17.3bb，三種超對各有幾組？','還沒扣掉 BTN 的手牌。單一組合常常推，整體仍可能很少。',4)},
    {title:'拿 T9、Q9 和 TT，對同一手 AA 數河牌',paragraphs:[
      'BTN 要跟 17.3bb，最後底池 61.5bb，需要約 28.1% equity。對方拿 A♠️A🔷，T♠️9♠️ 有兩張 9、三張 T 和四張 8，一共九張贏。Q♠️9♠️ 也有兩張 9 和三張 Q，但四張 8 都只平分，只相當於七張。',
      'T❤️T🔷 能用四張 8 獨贏，另外卻只有兩張 T。河牌配 9，兩家都多了一對 9，TT 還是輸給 AA。換成 K♠️9♠️，雖然 8 也只能平分，手裡的 K 卻把大盲全下裡的 KK 從約 38% 壓到 17%。',
      '對整批全下，T9 跟注多賺約 2.14bb，K9 多賺 1.76bb。Q9 少賺 0.25bb，TT 少賺 1.01bb。T9 在更多河牌能獨贏，K9 則少碰到很難反超的 KK。兩手都能跟，理由不同。',
    ],chart:evidence('turn-price-reraised-kickers',4,'BTN 要跟 17.3bb，四手牌跟注比棄牌多賺多少？','這裡固定三手黑桃的 9x，另拿沒有梅花的 TT 對照。',1),
    range:{label:'BTN 面對大盲的第二槍，切換尺寸看 T9s、Q9s 和 TT',ids:[bet+'-vs-R2p7',bet+'-vs-R6p7',bet+'-vs-RAI'],labels:['2.7bb','6.7bb','全下 17.3bb'],hand:'T9s',index:2,after:2}},
    {title:'大盲先打小注再被推，不能沿用 28% 的門檻',paragraphs:[
      '大盲拿 A☘️K♠️，先打 2.7bb 遇到 BTN 推，還要補 14.6bb，門檻是 23.7%。先打 6.7bb 遇到推，只要補 10.6bb，門檻降到 17.2%。',
      '在上面的圖裡換成 BTN 的 Q🔷9🔷，面對 2.7bb 約 37% 推，面對 6.7bb 約 99% 推。同樣是頂對，T♠️9♠️ 碰到這兩個尺寸卻有九成以上平跟。帶 T 還能等一張 8 反超，不急著把對手的詐唬打掉。大盲的 AK 對 Q9 有 A、K 和大梅花可以反超，對 5❤️5🔷 卻不能只靠中一對贏。就算是梅花，發 7☘️ 還會讓 55 補成葫蘆。兩種尺寸的跟注 EV 分別比棄牌多 7.40 和 9.06bb，價格和對方的牌都變了。',
    ],range:{label:'大盲先打，再遇到 BTN 全下，兩個尺寸各自怎麼跟？',ids:[bet+'-vs-R2p7-vs-RAI',bet+'-vs-R6p7-vs-RAI'],labels:['先打 2.7bb','先打 6.7bb'],hand:'AKo',after:0}},
    {title:'50bb 的第二槍，四分之一池換成半池',paragraphs:[
      '同樣 BTN 開池、BB 3bet。加深到 50bb，翻前改成 2.3bb 和 9.8bb。翻牌 BB 打 5.3bb 進 21.1bb，BTN 跟。轉 9☘️，剩 34.9bb 打進 31.7bb。BB 打第二槍的比例從約 41% 降到 33%，直接推從 21% 降到 13%，主要尺寸卻加大了。',
      '先看 A♠️A☘️。30bb 約 76% 打四分之一池，50bb 每次都打半池。BTN 拿 T9s、TT 每次跟，KTo 也有約 95% 跟。像 K☘️T❤️ 既能等一張梅花又能等一張 8，碰上這手 AA 卻只剩三張非梅花的 8 能贏。BB 若直接推，KTo 則只剩約 15% 跟。',
      '這就是 A☘️ 在這裡很有用的地方。扣掉 A♠️A☘️，打 15.85bb 有約 45% 被跟注，對這批牌還有約 64% equity。換成直接推，對跟注範圍只剩約 50%。打半池能向較弱的聽牌拿價值，碰上 BTN 全下也能跟。BB 要補 19.05bb，最後底池 101.5bb，門檻約 19%，這手 AA 卻接近 50%。',
    ],comparison:sizeTable('翻牌先打四分之一池，轉牌 BB 怎麼分配第二槍？',[bet,deepBet],['30bb','50bb'],['總下注','主要尺寸','全下'],['bet',['R6.7','R15.85'],'RAI'],'中間一欄是最常用的非全下尺寸。30bb 打 6.7bb，50bb 打 15.85bb。總下注包含全下。',0),
    range:{label:'50bb 看大盲的 AA，再看 BTN 的 KTo 面對半池或全下，最後回到大盲面對加注',ids:[deepBet,deepBet+'-vs-R15p85',deepBet+'-vs-RAI',deepBet+'-vs-R15p85-vs-RAI'],labels:['BB 第二槍','BTN 對半池','BTN 對全下','BB 對全下'],hand:'AA',handsBySpot:['AA','KTo','KTo','AA'],after:1}},
    {title:'還是同一手 TT，這次面對超池全下反而能跟注',paragraphs:[
      '回頭看 T❤️T🔷。30bb 面對 17.3bb 跟注少賺約 1.01bb。50bb 面對 34.9bb，門檻升到約 34.4%，這手 TT 有約 35.3% equity，跟注反而多賺 0.95bb。為什麼對手推得更大，這手 TT 卻有足夠的勝率跟注？',
      '固定 BTN 拿 T❤️T🔷，大盲的全下裡 JJ 以上從約 75% 降到 44%。多出來的牌裡，96s、76s 就占了約 19%。它們現在也贏 TT，但輸給哪一種牌差很多。',
      '對 A♠️A🔷，只有兩張 T 和四張 8 能贏。對 9♠️6♠️，河牌出 7 或 5，兩家都多了一對，TT 的兩對卻比較大。六張變成十二張。再算進大盲會拿來推的 AJo、AQo、QJo，TT 才能跨過這次的跟注門檻。',
      '這還是有條件的。50bb 的 BB 拿 J♠️J☘️，翻牌約 97% 直接打半池，只有 1.7% 打剛才的 5.3bb。這手 JJ 雖然走到轉牌還有 85% 會推，真正進入全下範圍卻不到 0.02 組。要估對方的超對有幾組，一定得先確認翻牌他打的是哪個尺寸。',
      '這裡有個數據細節。BTN 拿 8☘️7☘️ 已經是同花順，原解的勝率卻略高於 100%。圖裡逐組算過 44 張河牌，頻率和 EV 仍用原解。用這個勝率驗算跟注的 EV，圖上 228 組手牌的差距都小於 0.002bb，跟注或棄牌的結論也都相同。',
    ],comparison:comparison('固定 BTN 拿 T❤️T🔷，大盲推的牌由哪些組合構成？',['手牌','30bb','50bb'],facingShove,
      '只挑三組有明顯變化的牌。各欄以大盲整段全下範圍為分母，先扣掉 BTN 的兩張 T。',{after:1}),
    range:{label:'兩桌都由大盲先打，換到 BTN 的 TT，面對這兩個全下怎麼選？',ids:[bet+'-vs-RAI',deepBet+'-vs-RAI'],labels:['30bb 對 17.3bb','50bb 對 34.9bb'],hand:'TT',after:0}},
    {title:'換成 HJ 跟 BTN 的 3bet，怎麼連 AA 的勝率都少掉一半？',explains:['turn-price-reraised-shoves'],paragraphs:[
      '30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 BTN 打 3.8bb 被跟，轉 9☘️，HJ 推 19.9bb 進 22.7bb。BTN 仍拿 A♠️A🔷，對前一桌大盲的全下約有 82% equity，對這一桌 HJ 只剩約 36%。',
      '大盲拿 KK 會 3bet，HJ 拿 KK 卻在翻前直接推了。大盲拿 66 翻前推，HJ 拿 66 反而會平跟。扣掉 AA，大盲的全下約 58% 是 KK。HJ 這次一手 KK 也沒有，約 38% 卻帶 8。兩個都是 3bet pot，對方翻前是加注還是跟注，決定了誰的超對還能拿來推。',
      'A♠️A🔷 兩桌都能跟，但能贏的籌碼差很多。面對 HJ 要跟 19.9bb 爭 62.5bb，約需 31.8% equity，這組 AA 有 35.5%，跟注多賺 2.32bb。面對大盲卻多賺 33.34bb。遇到很少拿 KK 推的大盲，少掉的是整批 AA 最想遇到的牌。',
    ],range:{label:'固定 BTN 拿 AA，比較翻前跟注 3bet 和自己 3bet 後面對的全下',ids:['c30-BB3-7d6c5c-B-C-9c-vs-RAI','hj3-7d6c5c-X-vs-R3p8-C-9c-vs-RAI'],labels:['BB 推 17.3bb','HJ 推 19.9bb'],hand:'AA',after:0},
    chart:evidence('turn-price-reraised-shoves',1,'BTN 拿 A♠️A🔷，兩家的全下各有多少 KK 和帶 8 的牌？','HJ 那桌翻前和翻牌尺寸也有變。值得對照的是前一街哪些手牌已經離開範圍。',1)},
  ],
  rule:'先看翻牌誰的下注留下更多 8。超對都能向頂對拿價值，差別在於對方的聽牌還有幾張能贏。JJ 希望打掉 K♠️Q☘️，AA 帶 A☘️ 卻希望它繼續跟注。輪到你跟注，先把對手可能拿來推的超對列出來，分清楚自己補順是獨贏還是平分，最後才把其他詐唬放回去。',
};

const high={
  id:'seven-path-tenth',unit,sources:['turn-redraw','turn-price-reraised-diamonds','seven-path-trap','seven-path-eights'],
  title:'3bet pot 打十分之一池，765 轉 9☘️，Q high 可以跟，K high 何時能詐唬？',
  intro:'30bb，BTN 開到 2.1bb，大盲加到 8.2bb，BTN 跟。翻牌 7🔷6☘️5☘️，轉 9☘️。先看兩家翻牌都過，大盲打十分之一池。再看翻牌有人打過 4.5bb，被跟以後輪到 BTN 打十分之一池。這兩次的小注，想要打掉的牌和能拿價值的牌各是哪一些？',
  sections:[
    {title:'翻牌雙過，面對 1.8bb，只有 Q high 要怎麼贏？',paragraphs:[
      '底池 17.9bb，大盲打 1.8bb。BTN 拿 Q❤️T❤️，跟完底池 21.5bb，門檻約 8.4%。大盲這一注裡約一半是高牌，拿 A🔷K❤️ 就有約三成會打。',
      '對 AK，有三張 Q、三張 T 和四張 8 能獨贏。8 讓五張公牌排成 5 到 9，BTN 用手上的 T 做出更大的順子。遇到 9🔷8🔷，河牌中一對沒有用，卻還有三張 8 能反超。Q❤️T❤️ 跟注比棄牌多賺 1.16bb。',
      '改拿 Q☘️T❤️，對 AK 能贏的河牌變成十七張，對 98 也有十一張。跟注比棄牌多賺 5.91bb，直接推卻只多 4.48bb。價格這麼好，有機會補成強牌，跟注也能留下大盲尚未中對的牌。',
    ],range:{label:'翻牌雙過，BTN 面對 1.8bb，先找 QTs、JTs 和 QJo',ids:[back+'-vs-R1p8'],labels:['BTN 防守'],hand:'QTs',after:1},
    chart:evidence('seven-path-tenth',3,'BTN 拿 QT，跟注、加注和推各比棄牌多賺多少？','沒梅花的 QT 可以加到 8.9bb，直接推卻開始虧損。有梅花也不急著推。',2)},
    {title:'大盲改過牌，拿 A☘️ 的超對可以加到 13.4bb',paragraphs:[
      '翻牌同樣雙過，轉牌大盲再過。BTN 拿 K☘️T❤️ 約 61% 打 4.5bb，拿已經成順的 Q❤️8❤️ 約 91% 打這個尺寸。大盲的 A♠️A❤️ 約八成平跟。換 A❤️A☘️，約 99% 加到 13.4bb。先看對方可能半詐唬的 K☘️T❤️。沒梅花的 AA 在 44 張河牌裡贏 32 張，帶 A☘️ 的 AA 能贏 41 張。',
      '遇到 Q❤️8❤️ 已經是順子，A♠️A❤️ 只剩三張 8 可以平分。A❤️A☘️ 能在九張梅花獨贏，還有兩張非梅花的 8 可以平分。把平分算半張，等於贏十張。拿 A☘️ 加注比跟注多約 0.51bb。沒有梅花，兩個決定幾乎一樣。',
    ],range:{label:'翻牌雙過，轉牌大盲過牌，BTN 拿什麼打 4.5bb？大盲的 AA 怎麼回應？',ids:[back+'-X',back+'-X-vs-R4p5'],labels:['BTN 下注','BB 防守'],index:1,hand:'AA',after:0},
    chart:evidence('seven-path-trap',3,'大盲的 AA，面對 4.5bb 加到 13.4bb 或全下，比跟注多賺多少？','先把翻牌雙過這個條件固定。翻牌有人下注被跟，底池和剩餘籌碼就都不同了。',1)},
    {title:'50bb 的大盲拿 AA，對方打四分之一池還會加注嗎？',paragraphs:[
      '加深到 50bb，BTN 開到 2.3bb，大盲 3bet 到 9.8bb，BTN 跟。翻牌雙過後，轉牌大盲有約 75% 過牌。這時候，BTN 拿 K☘️T❤️ 幾乎每次打 5.3bb，Q❤️8❤️ 約 88% 打這個尺寸。剛才兩種 AA 面對的聽牌和順子都還在。',
      '大盲拿 A♠️A❤️ 每次跟，拿 A❤️A☘️ 約 48% 加到 15.75bb，41% 加到 22.75bb。後一種加注被跟，還剩 17.45bb 打進 66.6bb，河牌只要四分之一池多一點就能打光。把加注尺寸分開看，有了 A☘️ 以後才更有機會分兩次拿價值。',
    ],range:{label:'50bb 翻牌雙過，大盲再過，BTN 拿 Q8s 下注後大盲的 AA 怎麼回應？',ids:[deepBack+'-X',deepBack+'-X-vs-R5p3'],labels:['BTN 下注','BB 防守'],hand:'AA',handsBySpot:['Q8s','AA'],index:1,after:0}},
    {title:'翻牌大盲打過 4.5bb，現在 KJ 打 2.7bb 能打掉 AK 嗎？',paragraphs:[
      'BTN 拿 K🔷J🔷，翻牌有後門同花，面對 4.5bb 約 76% 會跟。轉 9☘️，大盲過牌，底池 26.9bb。這手 K high 沒補到同花聽牌，仍然有約 95% 打 2.7bb。',
      '大盲拿 A♠️K♠️ 約 81% 棄牌，A❤️Q❤️ 約 91% 棄牌。固定 BTN 拿 K🔷J🔷，打 2.7bb 整體能讓大盲棄牌約 38%。被推回來時只剩約 12% equity，要補 14.6bb 卻需要 24%，這時候就能棄。下注比過牌多賺約 1.45bb。',
      '換成翻牌大盲過牌跟注 4.5bb，一樣轉牌過牌，面對同樣的 2.7bb。這次 A♠️K♠️ 只棄 2%，A❤️Q❤️ 幾乎完全不棄。K🔷J🔷 的下注反而比過牌少約 0.06bb。要拿 K high 詐唬，先確認對手在翻牌有沒有拿 A high 主動打。',
      '回到大盲翻牌下注那桌。範圍圖顯示 AKs 約 71% 棄牌，怎麼比剛才少了？A☘️K☘️ 在轉牌已經是同花，當然不會棄。想知道這一注能不能打掉 A high，記得先把成花的組合分開。',
    ],chart:evidence('turn-price-reraised-diamonds',1,'BTN 轉牌都打十分之一池，翻牌下注者不同，大盲還棄多少 AK、AQ？','圖中只比較 A♠️K♠️ 和 A❤️Q❤️。兩手都沒有梅花，翻牌由誰下注卻影響了大盲在轉牌的防守。',1),
    range:{label:'BTN 拿 KJs 打 2.7bb。換到大盲，翻牌自己下注或跟注，AKs 怎麼回應？',ids:[bet+'-X',bet+'-X-vs-R2p7',call+'-X-vs-R2p7'],labels:['BTN 選尺寸','BB 翻牌先打','BB 翻牌跟注'],index:1,hand:'AKs',handsBySpot:['KJs','AKs','AKs'],after:2}},
    {title:'50bb，KJ 想讓 AK 棄牌，還能只打十分之一池嗎？',paragraphs:[
      'BTN 開到 2.3bb，BB 加到 9.8bb，BTN 跟。BB 翻牌打 5.3bb 被跟，轉牌過牌，底池 31.7bb。現在 BTN 拿同一手 K🔷J🔷，約 85% 打 7.9bb，剩下打 3.15bb。',
      '看 BB 的 A♠️K♠️ 就知道改大有什麼好處。面對 3.15bb 約 14% 棄牌，打到 7.9bb 就有 77% 棄牌。扣掉 K🔷J🔷 看整個範圍，BB 的棄牌率也從約 12% 升到 26%。能多打掉一批領先自己的 A high，但詐唬失敗時要多投入 4.75bb。兩個尺寸的 EV 最後只差約 0.03bb。',
      '翻牌改成 BB 過牌跟注 5.3bb。轉牌再過，拿 A♠️K♠️ 面對 BTN 打 3.15bb 幾乎不棄，對 7.9bb 也只棄約 48%。拿 A❤️Q❤️ 面對同樣的 7.9bb 卻棄掉約 97%。兩手的跟注 EV 都離零不到 0.01bb，遇到對手稍微少詐唬一點，不必勉強按比例跟注。',
    ],range:{label:'50bb 翻牌 BB 先打，轉牌 BTN 拿 KJs 下注，BB 的 AKs 對兩種尺寸怎麼選？',ids:[deepBet+'-X',deepBet+'-X-vs-R3p15',deepBet+'-X-vs-R7p9'],labels:['BTN 出手','BB 對 3.15bb','BB 對 7.9bb'],hand:'KJs',handsBySpot:['KJs','AKs','AKs'],after:0}},
    {title:'翻牌 BTN 打過，9☘️ 上拿 88 怎麼留住更弱的牌？',paragraphs:[
      'BTN 拿 88，翻牌約 98% 打 4.5bb。拿 AA 卻約七成過。走到轉牌大盲再過，BTN 還有約 5.85 組 88，AA 卻只剩約 1.1 組。這時 AA 雖然有八成推，換算下來連一組都不到。',
      '8❤️8♠️ 剛好拿走兩張 8，三組還有機會出現的 98s 只剩 9🔷8🔷。打 2.7bb 被跟約有 78% equity，遇到大盲推還有 72%。這手順子可以先打小，引來一批比自己差的牌加注。直接推比過牌少賺約 0.27bb。',
      '如果 BTN 改打全下，大盲拿 T♠️9♠️ 還會跟約 76%，但跟完只比棄牌多賺 0.02bb。拿 9🔷8🔷 則每次都跟。把同一手 88 直接推進去，對方拿順子很容易跟，能向頂對多拿幾次價值才是問題。',
      '大盲很少直接領打 4.05bb。真遇到這一注，8❤️8☘️ 碰上 K☘️Q☘️ 還有一張 7☘️ 能做成同花順。8♠️8❤️ 卻一張都沒有。即使帶 8☘️，直接推也比跟注少賺 0.36bb。還有機會補到最大牌，不代表需要把所有籌碼都放進去。',
    ],range:{label:'翻牌 BTN 打 4.5bb 被跟。轉牌 88 打多大？全下能讓大盲用 T9s 跟嗎？',ids:[call+'-X',call+'-X-vs-RAI',call+'-vs-R4p05'],labels:['BTN 選尺寸','BB 面對全下','BTN 對領打 4.05bb'],hand:'88',handsBySpot:['88','T9s','88'],after:0}},
    {title:'把翻牌那一注換成 5.3bb，看看 88 還能向誰收費',paragraphs:[
      '50bb，BB 翻牌過牌、BTN 打 5.3bb、BB 跟。到轉牌 9☘️，BTN 的 88 只剩約 0.96 組。大部分都在翻牌改打半池，這時候不能再拿 30bb 留下的 5.85 組來估。',
      'BB 再過的時候，BTN 拿 8❤️8♠️ 約 69% 打 7.9bb，31% 打 3.15bb。打 7.9bb，BB 的 A♠️A☘️ 約 98% 平跟，66 幾乎每次推回來。扣掉兩張 8，大盲約 54% 跟注，這手順子對這些牌有約 75% equity。就算碰到全下，仍有 67% 左右。後手加深，四分之一池就能讓超對繼續跟，還能讓暗三條把籌碼打光。',
    ],range:{label:'翻牌 BB 過牌跟注，先看 BTN 的 88，再換到 BB 比較 AA、66 面對兩種第二槍',ids:[deepCall+'-X',deepCall+'-X-vs-R3p15',deepCall+'-X-vs-R7p9'],labels:['BTN 第二槍','BB 對 3.15bb','BB 對 7.9bb'],hand:'88',handsBySpot:['88','AA','AA'],after:0}},
    {title:'大盲也可以在轉牌先打，哪一手 AA 願意這樣做？',paragraphs:[
      '同樣 50bb 翻牌過牌跟注，轉牌 BB 有 94% 過牌，另有約 5.5% 打 12.7bb。拿 A☘️K☘️ 每次都過牌，拿 A♠️A☘️ 卻有約 15% 先下注。為什麼超對會比 A 高同花更想主動下注？',
      '面對 12.7bb，BTN 拿 TT、Q9s 幾乎每次跟。固定 BB 拿 A♠️A☘️，約 62% 被跟，對這批牌約有 58% equity。雖然 88 也會跟，遇到這手順子，河牌還有可能靠一張梅花反超。換成 A☘️K☘️ 對剛才的 8❤️8♠️，四十四張河牌全贏。就算 BTN 拿的是 8♠️8☘️，也只有一張 7☘️ 能讓它反超成同花順。過牌還有機會讓 BTN 自己拿這些順子下注。',
      '這一路要先有 BB 翻牌過牌，但 50bb 這一桌，BB 只有約 3.4% 會過牌。A♠️A☘️ 領打和過牌的 EV 也只差不到 0.01bb。實戰先掌握大盲過牌後，哪些超對可以跟注、加注，再考慮把哪些牌放進少量的領打裡。',
    ],range:{label:'BB 在翻牌過牌跟注後領打 12.7bb，BTN 的頂對、超對與順子如何回應？',ids:[deepCall,deepCall+'-vs-R12p7'],labels:['BB 領打','BTN 對 12.7bb'],hand:'AA',handsBySpot:['AA','Q9s'],after:1}},
  ],
  rule:'打十分之一池能不能打掉 A high，取決於翻牌是哪一群 A high 留下來。大盲已經願意過牌跟注，BTN 再拿 K high 詐唬就要小心。換成自己面對小注，尤其有 T 或大梅花時，先數有多少張能從落後或平分變成獨贏。',
};

const queens={
  id:'turn-price-reraised-queens',unit,
  sources:['turn-pair-draw','street-line-button-jacks','street-line-check-king','street-line-lead-jacks','street-line-half-pot-draw'],
  title:'3bet pot 的 A62，轉 9 拿 QQ 打小注，被推時為什麼要回想翻牌誰下注？',
  focus:'QQ',holding:'QsQc',
  intro:'30bb，BTN 拿 Q♠️Q☘️ 開到 2.1bb，大盲 3bet 到 8.2bb，BTN 跟。翻牌 A🔷6♠️2❤️，一家打了 4.5bb，另一家跟注。轉 9☘️，大盲過牌，BTN 打 2.7bb 進 26.9bb，大盲推到 17.3bb。兩桌跟注的價格相同，固定 BTN 拿 Q♠️Q☘️，大盲推回來的頻率分別為 12.3% 和 12.9%，跟注的 EV 卻差了將近 30bb。',
  sections:[
    {title:'翻牌大盲打過，轉牌放慢的是 KK 還是 JJ？',paragraphs:[
      '先看最常發生的一桌。大盲翻牌約 78% 打 4.5bb，BTN 拿 QQ 跟。轉 9☘️，大盲還有約三分之二打 6.7bb，其中 K♠️K☘️ 很少過牌。J🔷J☘️ 卻有約 57% 過牌。等到 BTN 看到對方過牌，KK 只剩約 0.22 組，JJ 卻有約 0.69 組。',
      'BTN 打 2.7bb。大盲拿 9❤️8❤️ 會跟，A♠️A☘️ 的暗三條也幾乎都跟。J🔷J☘️ 卻幾乎每次推。它打得贏 BTN 拿來打小注的一部分口袋對，也能打掉兩張高牌。這手 JJ 的跟注和全下只差約 0.01bb，別把這個頻率當成一定要推。',
      '固定 BTN 的兩張 Q，這時大盲推回來的牌有約 39% 是 JJ，只有 10% 是 KK。BTN 的 QQ 雖然輸給頂對，跟注全下卻有機會贏這些較小的口袋對。',
    ],range:{label:'換翻牌下注的人，比較大盲轉牌的 KK 和 JJ，過牌後遇到 2.7bb 又怎麼回應？',ids:[aceBet,aceBet+'-X-vs-R2p7',aceCall,aceCall+'-X-vs-R2p7'],labels:['BB 打過','打過再對小注','BB 跟過','跟過再對小注'],hand:'KK',after:1}},
    {title:'換大盲翻牌過牌跟注，QQ 就很少遇到 JJ',paragraphs:[
      '翻牌改成大盲過牌，BTN 打 4.5bb，大盲跟。大盲本來只有約 1% 過牌。Q♠️Q☘️ 在 BTN 也只約一成走到這裡。這一條線值得跟上一桌對照，實戰還是先熟悉大盲主動下注的情況。',
      '翻牌跟過以後，大盲轉牌約八成再過。面對 BTN 打 2.7bb，KK 約 29% 會推，低於上一桌的 72%。但 JJ 在翻牌有超過 99% 會直接下注，現在很少能看到它過牌跟注以後再推。把 QQ 從可用牌裡扣掉，大盲推回來的牌只有約 0.5% 是 JJ，約 31% 變成 KK。兩桌的全下率接近，組成卻剛好讓 QQ 從領先變成落後。',
      '要補 14.6bb，最後底池 61.5bb，門檻約 23.7%。翻牌大盲打過，QQ 對全下有約 70.5% equity，跟注比棄牌多賺 28.75bb。換 BTN 打過，QQ 只剩 22.4%，跟注少賺 0.8bb。碰上很少拿 JJ 推的對手，第一桌最重要的價值來源就會縮小。',
    ],chart:evidence('turn-price-reraised-queens',3,'固定 BTN 拿 Q♠️Q☘️，大盲全下裡是哪一批口袋對？','橫跨兩桌比較，先看哪一家打過翻牌，再看大盲的 JJ 和 KK。',1),
    range:{label:'轉牌大盲過牌後，BTN 的 QQ 和 JJ 會用哪個尺寸？',ids:[aceBet+'-X',aceCall+'-X'],labels,hand:'QQ',after:2}},
    {title:'換成 98 和 87，一對 9 比雙頭順更想打',explains:['turn-pair-draw'],paragraphs:[
      '還是 BTN 翻牌打 4.5bb 被跟。轉牌大盲過牌，98s 打 6.7bb 比過牌多賺約 0.73bb，87s 卻少賺約 0.19bb。先從跟注的牌找原因。拿 98 對 44，河牌只怕兩張 4。拿 87 對 44 卻要靠中對或成順才能贏。',
      '遇到頂對，兩手都還有機會。98 對 AK 能靠三張 8、兩張 9 反超，87 對 AK 有八張能成順。但打 6.7bb 被推，還要補 10.6bb，需要約 17.2%。對方從 AK 改成 A5，87 能成順的牌從八張變七張，光看這兩手對打，87 的 equity 就從約 18% 降到 16%。',
      '大盲也有約兩成領打 4.05bb。這時 BTN 拿 J♠️J☘️ 約一半平跟、一半推。換成翻牌大盲打過、現在打 6.7bb，JJ 卻全部只跟。後者有更多 Ax，而且大盲已經先投了 6.7bb，碰上推手裡的聽牌也比較容易跟。',
    ],range:{label:'面對大盲領打或第二槍，BTN 的 JJ 如何防守？',ids:[aceCall+'-vs-R4p05',aceBet+'-vs-R6p7'],labels:['領打 4.05bb','第二槍 6.7bb'],hand:'JJ',after:2},
    chart:evidence('turn-pair-draw',0,'翻牌 BTN 打 4.5bb，轉 9☘️ 打 6.7bb 比過牌多賺多少？','這兩類同花連張在翻牌主要都過牌，圖上只看已經下注被跟的部分。')},
    {title:'翻牌雙過時，BTN 的 JJ 能向什麼牌拿價值？',paragraphs:[
      '第三桌翻牌雙過，轉牌大盲也過。BTN 的 J♠️J☘️ 打 4.5bb 進 17.9bb，大盲的 4🔷4☘️ 約 89% 跟，K❤️Q❤️ 也有約 71% 跟。固定 JJ，被跟還有約 65% equity，下注比過牌多賺約 0.44bb。',
      '大盲跟 4.5bb 需要約 17%。KQ 對 JJ 只有六張可以贏，對 8🔷7🔷 卻在 44 張裡贏三十張。BTN 願意拿 87 這類聽牌下注，KQ 就有機會抓詐。K❤️Q❤️ 跟注只多賺約 0.05bb，對方少拿這種聽牌打，K high 就要先調整。',
    ],range:{label:'翻牌雙過，轉牌大盲再過。BTN 拿 JJ 下注，大盲的 KQs 能跟嗎？',ids:[aceBack+'-X',aceBack+'-X-vs-R4p5'],labels:['BTN 下注','BB 防守'],hand:'KQs',handsBySpot:['JJ','KQs'],index:1,after:0}},
    {title:'大盲是翻前 3bet 的人，什麼牌會延遲打半池？',paragraphs:[
      '翻牌雙過，轉牌大盲約 57% 過牌，30% 打 8.95bb 進 17.9bb。拿 QQ 有 43.5% 打半池，換成 AA 卻只有 2.5%。拿 AA，對手只剩最後一張 A 可以湊成頂對。拿 QQ，還能向會跟注的 JJ、TT 和 9x 拿價值。對手拿 KJo 約四分之三會棄，也就沒機會在河牌中 K 反超。',
      '大盲打半池，BTN 的 8🔷7🔷 有 22.5% equity，約 97% 跟注。換成 J🔷T🔷 只有 16.4%，跟注要虧約 1bb。87 能靠 5 或 T 成順，河牌中一對也還能贏一部分詐唬。跟完底池 35.8bb，還剩 12.85bb，河牌的決定也會影響跟注 EV。',
      '圖中大盲的 87s 是空的。翻牌雙過之後，四種花色加起來不到 0.01 組，沒有一組達到範圍圖的顯示門檻。剛才跟半池的 8🔷7🔷 在 BTN 手上。',
      '這條行動線本來就少見，個別手牌的精確頻率要小心看。J♠️J☘️ 有四分之一棄牌，跟注 EV 卻比棄牌多 1.46bb，可能有明顯收斂誤差。',
    ],range:{label:'大盲拿 QQ 延遲下注半池，BTN 拿 87s 和大對子怎麼打？',ids:[aceBack,aceBack+'-vs-R8p95'],labels:['BB 延遲 c-bet','BTN 回應'],hand:'87s',handsBySpot:['QQ','87s'],index:1,after:0}},
  ],
  rule:'翻前再加注者在 A 高面先打過，轉牌過牌再加注裡可能有比你小的口袋對。先看這些牌有多常過牌，才有辦法估被推時能不能跟。看到近似的全下率，還要確認自己能贏的那一段有沒有跟著換掉。',
};

export const bigBlindThree=[overpair,high,queens];
