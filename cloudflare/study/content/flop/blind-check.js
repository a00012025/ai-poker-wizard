import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {showdownRates} from '../../runout.js';
import {planReplay} from '../../replay-motion.js';
import {suitDecision} from '../../suit-decisions.js';
import {portion,rate} from '../core/board-measures.js';
import {gain,mass,pct,range,round} from '../turn/seated-evidence.js';
import {across,fixed} from './hj-priced-study.js';
import {responseCount} from './same-board-study.js';

const [dry,mono,kings,draw,low]=['Ks7d2h','Ks7s2s','KhKdKc','KhTd5h','7d6c5c'].map(b=>'c30-LJ-'+b);
const checked=id=>id+'-X',small=id=>checked(id)+'-vs-R1p15',large=checked(draw)+'-vs-R3p15';
const seven='7h4h',boards=[dry,mono,draw,low],faced=[small(dry),small(mono),large],back=small(dry)+'-vs-R3p8';
const board=id=>boardText(nodes[id].board);

const middle=dealLesson(dry,seven,[mono,draw,low,...boards.map(checked),...faced,back,'c30-LJ','c30-BB-LJ'],{
  id:'blind-check-seven',holding:seven,topic:'blinds_ip',
  focusByNode:Object.fromEntries([...boards.map(checked),back,'c30-LJ'].map(id=>[id,'QJs'])),
  title:'K72 拿中對，為什麼不領打，等對方打了卻想加注？',
  tags:['Chip EV','翻牌','30bb','LJ','BB','SRP','領打','過牌加注','74s'],
  intro:'8 人桌 30bb，LJ 開到 2.1bb，一路棄到大盲。你拿 7❤️4❤️ 補 1.1bb。翻牌 K♠️7🔷2❤️，底池 5.7bb，後手 27.9bb。你中了中對，輪到你先行動。',
  question:'手上的 7 還贏著 QJ。怕他免費看到轉牌，現在先打 1.9bb，還是等他自己下注？',
  feedback:'先估對方會給自己多少次免費看牌的機會。再假設他打 1.15bb，你加到 3.8bb。同樣拿 QJs，他有一個花色幾乎全棄，另外三個花色卻都捨不得走。',
  sections:[
    {title:'先看大盲能不能領打',paragraphs:[
      '翻前最後加注的是 LJ。翻牌大盲搶在他之前下注，叫做領打。這裡可以過牌、打 1.9bb，也可以直接推。先看所有平跟進來的牌，哪些翻牌真的常用到 1.9bb？',
      'K72 彩虹面大約五千次才會遇到一次。把三張牌換成黑桃，或改成 K❤️T🔷5❤️，領打更少。換到 7🔷6☘️5☘️，選項一樣，這一注卻占了將近兩成。',
      '回到你手裡的 7❤️4❤️。這三種 K 高面都先過牌，到了 765 卻有 78% 領打。為什麼差這麼多？先從翻前找起。'
    ],chart:chart('面對 LJ，大盲整個範圍領打 1.9bb 的比例',()=>across(boards,id=>
      round(100*nodes[id].actions.find(a=>a.code==='R1.9').freq,4)),
      '前三列最高也只有約 0.02%。實戰先把這三種翻牌當成全過，別花時間背小數點後的差異。','raise')},
    {title:'翻前平跟，少帶了哪些大牌進來？',paragraphs:[
      '你拿 74s 會平跟，AK 和 KK 卻全都拿去 3bet 了。LJ 開池還有這兩手。翻到 K72 彩虹面，頂對最大踢腳和最大暗三條都在他那邊。',
      '把雙方的底牌依照翻前打法配在一起，扣掉不能同時發出的組合。K72 彩虹面上，LJ 約四分之一的牌，對大盲剩下的範圍有至少八成攤牌權益。換成大盲對 LJ，只有約二十分之一的牌做得到。',
      '兩張紅心加上 K 和 T，看起來聽牌很多，這個落差卻比 K72 彩虹面還大。到了 765，雙方才一起落在 4% 左右。這條八成的線是拿來比較強牌多寡，沒有規定過線才能下注。'
    ],chart:chart('哪些牌對上另一家，有至少 80% 攤牌權益？',()=>boards.flatMap(id=>
      ['BB','LJ'].map(p=>[board(id)+' · '+p,portion(id,p,r=>r.equity>=.8)])),
      '每排各以該位置在這張翻牌上的全部手牌為分母。這裡還沒指定大盲拿哪兩張牌。')},
    {title:'你先過牌，他有多常 check back？',paragraphs:[
      'K72 彩虹面上，大盲一過，LJ 幾乎每手都打。光是 1.15bb 就占了約 77%。你想讓 QJ 投入籌碼，很多時候只要先過牌，他就自己把這一注放進來了。像 Q❤️J❤️ 就有約 81% 打 1.15bb。',
      '三張黑桃時，LJ 約六次有一次會過牌。KT5 又回到約 98% 會打，但最常見的尺寸換成 3.15bb，和 1.15bb、1.9bb 各占三成左右。',
      '765 上你若過牌，反而有超過一半的機會雙方都不下注。這時拿 7❤️4❤️ 先打，能向還沒成對的大牌施壓，自己又有一對加雙頭順。'
    ],chart:chart('大盲過牌以後，LJ 的延續下注頻率',()=>across(boards,id=>rate(checked(id),'bet')),
      '四次都從大盲真的過牌開始。尤其 765，要先拿掉大盲已經領打的那部分牌。','raise')},
    {title:'先過牌，還有機會讓他棄牌',paragraphs:[
      '回到 K♠️7🔷2❤️，LJ 打 1.15bb。你這手 7❤️4❤️ 約 69% 跟注，29% 加到 3.8bb，還有約 2% 加到 5.55bb。再看 K♠️7♠️2♠️，面對同樣的小注，你連一張黑桃都沒有，加注卻接近四成。',
      '三張黑桃時，這手牌對小注的權益只剩約 46%，比彩虹面少了約 11%。給對方看轉牌的代價也變了。他只要有一張黑桃，再來一張黑桃就能成花。加注若能讓他棄牌，你就省下了這個麻煩。',
      'KT5 則是你在聽紅心。面對 3.15bb，約 87% 只跟。這裡連價格也換了，別把差距全歸給手上的同花聽牌。'
    ],chart:chart('7❤️4❤️ 過牌以後，面對這一注有多常加注？',()=>faced.map(id=>
      [board(id)+' · '+(id===large?'3.15':'1.15')+'bb',rate(id,'bet',seven)]),
      '把各種加注尺寸都加進來。三次都沒有棄牌，其餘都是跟注。','raise')},
    {title:'同一手 QJs，有沒有後門同花差多少？',paragraphs:[
      '只看彩虹面。你加到 3.8bb，他要補 2.65bb。Q☘️J☘️ 約 98% 棄牌，Q❤️J❤️ 卻約 97% 跟注。桌上有一張紅心，連發兩張紅心就能成花。梅花連發兩張也只有四張。',
      '已知你拿 7❤️4❤️，LJ 約 27% 棄牌。被你打掉的這批牌，如果能免費攤牌，平均還能分到約 22% 的底池。他跟注的時候，你也還有約 51% 權益。',
      '你可以打掉有機會反超的兩張高牌，同時讓 66、55 這些較小的對子跟注。對上又加回來的範圍，你的權益掉到約 45%。所以選擇加注以前，得先有遇到再加注的準備。',
      '再看黑桃。桌上的 K♠️ 讓 Q♠️J♠️ 也有後門花，LJ 面對 3.8bb 約 99% 會跟。想用中對加注打掉兩張高牌，先分清楚哪些花色真的會棄牌。'
    ],chart:chart('彩虹面加到 3.8bb，7❤️4❤️ 對每一批牌的攤牌權益',()=>{
      const r=replyEquity(back,seven);
      return [['對棄牌',pct(r.fold.equity)],['對跟注',pct(r.call.equity)],['對再加注',pct(r.raise.equity)]];
    },'第一列假設棄掉的牌也能看完轉牌和河牌。實戰他一棄，你就贏下整個底池。')},
    {title:'最常領打的地方，漏打一次有多傷？',paragraphs:[
      '765 上雖然領打到 78%，打 1.9bb 和過牌的 EV 只差約 0.002bb。差距小到可能含有收斂誤差。反倒是 K72 彩虹面，如果怕兩張高牌反超，硬要搶先打這一注，原解估計會少約 0.12bb。',
      '實戰先留意對手有沒有常拿兩張高牌打小注。若他常打，遇到加注連沒有後門同花的 QJ 都很少棄，加注就少了一部分保護作用。接著看他多跟了哪些更差的牌，再決定這手中對還能不能靠加注拿價值。',
      '765 也有另一個提醒。手上有 4，發 3 或 8 都能成順。轉牌若來 8，對方只要有一張 9 就比你的順子大。領打被跟之後，別把每一張補順的牌都當成可以放心打光的好牌。'
    ],chart:chart('7❤️4❤️ 領打 1.9bb，比先過牌多賺多少？',()=>across(boards,id=>gain(id,seven,'R1.9','X',4)),
      '正數表示領打的 EV 較高。只換這一手當下的選擇，對方仍照原來的打法回應。',null,'bb')},
  ],
  rule:'怕被高牌反超，先問對方在你過牌後會不會自己下注。再看你加注能打掉哪些高牌，還有哪些小對子願意跟。',
  transfer:'K72 彩虹面，LJ 拿 Q♠️J♠️ 打了 1.15bb。大盲加到 3.8bb，這組 QJ 比較像梅花還是紅心？',
  resolution:'比較像紅心。K♠️ 給了它後門同花，原解約 99% 跟注。大盲想靠加注保護中對，不能指望打掉所有 QJs。',
});

const aa='AsAd',opener=[dry,mono,kings,draw].map(checked),bb=[small(dry),small(mono),small(kings),large];
const defenders=['KsQs','7h7c','QsJs'];
const full=dealLesson(checked(kings),aa,[opener[0],opener[1],opener[3],...bb,kings,'c30-LJ','c30-BB-LJ'],{
  id:'blind-check-aces',holding:aa,topic:'ip_blinds',
  focusByNode:Object.fromEntries([...bb,kings,'c30-BB-LJ'].map(id=>[id,'QJs'])),
  title:'三張 K 上拿 AA，打小注還有比你弱的牌會加注嗎？',
  tags:['Chip EV','翻牌','30bb','LJ','BB','SRP','AA','葫蘆','四條'],
  intro:'8 人桌 30bb，你在 LJ 拿 A♠️A🔷 開到 2.1bb，只有大盲跟。翻牌 K❤️K🔷K☘️，大盲過牌。底池 5.7bb，你有三張 K 帶一對 A 的葫蘆。',
  question:'對手手裡的 K 全都贏你。你打 1.15bb，被加到 3.8bb，能找到哪些真會這樣打的弱牌？',
  feedback:'先看大盲有沒有拿小葫蘆加注。再把他的底牌換成兩張沒成對的大牌，看看這筆小注讓哪幾手牌有機會打回來。',
  sections:[
    {title:'拿著最大的葫蘆，還能反超四條嗎？',paragraphs:[
      '先把最後一張 K♠️ 發給大盲，配一張 Q♠️。你只剩一種贏法。轉牌跟河牌要把 A❤️ 和 A☘️ 都發出來，用四條 A 贏四條 K。扣掉雙方底牌，剩下 45 張牌任選兩張，990 種裡只中一種。',
      '換成他拿 7❤️7☘️。他也有葫蘆，但要連發兩張 7 才能贏你。若他拿 Q♠️J♠️，連這個機會都沒有。只有桌上再補一張 K 和一張 A，兩家共用四條 K 配 A，才分得到一半。',
      '反而是 A❤️2☘️ 和你平分的機會比較多。只要 K♠️ 發出來，兩家手上的 A 都能當踢腳。你若想讓較差的牌現在就投入籌碼，得先想清楚這些牌還有什麼理由留下。'
    ],chart:chart('桌上三張 K，A♠️A🔷 對這四手各有多少權益？',()=>[...defenders,'Ah2c'].map(h=>
      [boardText(h),fixed(checked(kings),aa,h)]),
      '圖中從翻牌算起，平分各拿一半。下方固定轉牌 A❤️。對上 K♠️Q♠️，哪張河牌能贏四條？換成 Q♠️J♠️，又是哪張河牌讓兩家平分？'),
    riverStudy:{board:'KhKdKcAh',seats:['LJ','BB'],hands:[[aa],['KsQs','QsJs']],initial:'Ac'}},
    {title:'小葫蘆和兩張高牌，誰更常加注？',paragraphs:[
      '大盲過牌，LJ 約 67% 打 1.15bb，約 32% 打 1.9bb，整個範圍幾乎都在下注。拿 AA 當然想被跟，但打同一筆小注的還有很多沒中對子也沒拿 K 的牌。',
      '大盲面對 1.15bb，K♠️Q♠️ 有約 95% 加注。拿小葫蘆 7❤️7☘️，約 64% 加注。換成 Q♠️J♠️，竟然也有約 65% 加注。單看加到 3.8bb，這手 QJ 約 62%，那手 77 約 61%。',
      '把同樣三手牌移到 K❤️T🔷5❤️。這次你打 3.15bb，大盲的 Q♠️J♠️ 有雙頭順聽牌，全部跟注。7❤️7☘️ 已經落到 T 的下面，全部棄牌。牌面和注額一起改變，原先會加注的兩手走向完全不同的結果。'
    ],chart:chart('大盲過牌後，這三手各有多常加注？',()=>[small(kings),large].flatMap(id=>
      defenders.map(h=>[(id===large?'KT5':'KKK')+' · '+boardText(h),rate(id,'bet',h)])),
      '分別面對 1.15bb 和 3.15bb。大盲看不到你的 AA，他要應付的是你所有會這樣下注的牌。','raise')},
    {title:'換一張 K 高面，AA 想打多少？',paragraphs:[
      '回到 LJ 的 A♠️A🔷。三張 K 那一手，約 77% 打 1.15bb，連 1% 都不到會打 3.15bb。K72 彩虹面雖然只有超對，同樣偏好 1.15bb。',
      'K72 變成三張黑桃，現在你有 A♠️，除了超對還在聽最大同花。這組 AA 約 65% 改打 3.15bb。若把 A♠️ 換成 A❤️，攤牌權益從約 89% 降到 72%，打 3.15bb 也減到約 45%。',
      'KT5 有兩張紅心，你的 A♠️A🔷 沒擋住紅心聽牌，這次約 74% 打 3.15bb。剛才願意跟注的 Q♠️J♠️，遇到你手上的兩張 A，還有四張 9 和兩張 A 能在轉牌成順。你給它看兩張牌，它約能分走 24% 的底池。'
    ],chart:chart('A♠️A🔷 打 1.15bb 和 3.15bb 的頻率',()=>opener.flatMap(id=>['R1.15','R3.15'].map(code=>
      [board(id)+' · '+code.slice(1)+'bb',rate(id,code,aa)])),
      '每張翻牌只列兩個尺寸。三張 K 沒列出的那一部分，主要是 1.9bb。','raise')},
    {title:'加注裡雖然有四條，AA 還是領先',paragraphs:[
      '你確定自己拿 A♠️A🔷，三張 K 上打 1.15bb。先從大盲的範圍扣掉用到這兩張 A 的組合。大盲約 74% 棄牌，12% 跟注，14% 加注。',
      '對跟注，你約有 84% 權益。對加到 3.8bb 的牌，還有 67.29%。把其他加注也算進去，變成 67.26%。他拿到 K 幾乎穩贏，但小葫蘆、QJ 也會加注。你若再加一次，這些較弱的牌未必還會留下來。',
      '再看 KT5，這次你選了常打的 3.15bb。大盲直接棄牌的比例降到約 55%，加注那一批讓你剩下約 65% 權益。你手裡一邊是最大的葫蘆，一邊只有超對，遇到加注以後能分到的底池卻很接近。'
    ],chart:chart('A♠️A🔷 下注，對跟注和加注各剩多少攤牌權益？',()=>bb.flatMap(id=>{
      const {call,raise}=replyEquity(id,aa);
      return [[board(id)+' · 被跟',pct(call.equity)],[board(id)+' · 被加注',pct(raise.equity)]];
    }),'前三張翻牌都選 1.15bb，KT5 選 3.15bb。每列固定對手的回應，再假設雙方不繼續下注。')},
    {title:'只想先練一個尺寸，怕選錯哪一個？',paragraphs:[
      '三張 K 上，A♠️A🔷 若改打 3.15bb，比 1.15bb 少約 0.04bb。KT5 剛好相反，打 3.15bb 比打小注多約 0.006bb。光看這兩個尺寸的使用頻率，容易高估非得選對的壓力。',
      'K72 彩虹面上，這組 AA 很常打小注，3.15bb 的 EV 卻略高。頻率和 EV 的次序不一定一致，微小差距要留意收斂誤差。這裡也沒有算過整個範圍只用一個尺寸會怎麼變。',
      '實戰碰到特別被動的大盲，先問他拿 QJ 會不會加注，再問 77 是否也只跟。這兩類都不加注，你就比較常在加注裡碰到四條。此時不能直接拿原來的 67% 替自己決定要打多大的底池。'
    ],chart:chart('A♠️A🔷 改打 3.15bb，相較 1.15bb 的 EV 差',()=>across(opener,id=>gain(id,aa,'R3.15','R1.15',4)),
      '正數表示 3.15bb 的 EV 較高。只比較這兩個選項，還有其他下注尺寸。',null,'bb')},
  ],
  rule:'在三張 K 上拿 AA，先找出對手會拿來加注的小葫蘆和高牌。對手若只肯用四條加注，原本的優勢就消失了。',
  transfer:'轉牌 A❤️，對手亮出 K♠️Q♠️。你已經有三張 A 帶兩張 K 的葫蘆，河牌還剩幾張能贏？',
  resolution:'只剩 A☘️。四條 K 仍然贏過葫蘆，發出第四張 A 才翻得過去。',
});

const ten='c30-BB3-Th8d7c-X',raise=ten+'-vs-R4p5',nuts='Js9s',jacks='JsJc';
const hands=[nuts,'TsTc',jacks,'JsTs'];
// Hold the observed BB check and shove weights fixed. Removing all shoves
// except QQ+ is a sensitivity check, not a second solved strategy.
function narrow(){
  const hero=nodes[ten],i=nodes[raise].actions.findIndex(a=>a.code==='RAI');
  const rows=range(ten,jacks).filter(r=>['AA','KK','QQ'].includes(r.key))
    .map(r=>({...r,reach:r.reach*suitDecision(raise,r.combo).freq[i]}));
  const scores=showdownRates(hero.board,jacks,rows.map(r=>r.combo));
  return pct(rows.reduce((total,r,j)=>total+r.reach*scores[j],0)/mass(rows));
}

const straight=dealLesson(ten,nuts,[nodes[ten].parent,raise,'c30-BTN-BB3','c30-BB-BTN','c30-BTN'],{
  id:'blind-check-straight',holding:nuts,topic:'three_ip',
  focusByNode:{[nodes[ten].parent]:'AQs',[raise]:'AQs','c30-BB-BTN':'AQs'},
  title:'T87 翻到最大順，你會 check back 嗎？',
  tags:['Chip EV','翻牌','30bb','BTN','BB','3bet','J9s','JJ','順子','跟注全下'],
  intro:'8 人桌 30bb，你在 BTN 拿 J♠️9♠️ 開到 2.1bb，小盲棄牌，大盲 3bet 到 8.2bb，你跟注。翻牌 T❤️8🔷7☘️，底池 17.9bb，兩人各剩 21.8bb。大盲過牌，你已經有 7 到 J 的最大順。',
  question:'對方可能拿兩張高牌，也可能拿 AA。你會先打 4.5bb，還是也過牌？如果只把 9♠️ 換成 J☘️ 呢？',
  feedback:'等到轉牌再打，損失的不只是眼前這次拿價值的機會。你得知道兩張高牌拿到免費轉牌，究竟能拿走多少底池。',
  sections:[
    {title:'最大順和最大暗三條，先打哪一手？',paragraphs:[
      '翻前大盲面對你的開池，拿 J9s 一律平跟。你在 BTN 拿到 J9s 面對 8.2bb，也全都跟進來。結果這個 3bet 底池裡，四組同花 J9 都在你的範圍，對方一組都沒有。',
      '大盲在這張牌面約 62% 過牌。輪到你時，整個範圍約 39% check back，打 1.8bb 和打 4.5bb 各約三成。先別把最大順放進較大的那一注。J♠️9♠️ 約 98% 過牌，剩下約 2% 打 1.8bb。',
      'T♠️T☘️ 拿最大暗三條，卻約 72% 打 1.8bb。再換成 J♠️J☘️，連一次過牌都沒有。這手 JJ 翻前有一部分直接推，這裡只看當時選擇跟注的那一部分。',
      '最大順雖然能慢打，讓對手免費看牌仍有代價。雙方過牌，轉牌 Q❤️，對手拿 Q♠️Q🔷 補到暗三條。你拿 J♠️9♠️ 還得躲最後一張 Q 和三張 T、三張 8、三張 7。每一張都會讓對手做成四條或葫蘆。'
    ],chart:chart('大盲過牌，BTN 拿這四手各有多常過牌？',()=>hands.map(h=>[boardText(h),rate(ten,'X',h)]),
      '最後一手 J♠️T♠️ 只有頂對，和 JJ 一樣，發 9 就能用手上的 J 成順。','call')},
    {title:'給同一手 AK 免費看牌，會差多少？',paragraphs:[
      '指定大盲拿 A♠️K🔷，過牌之後你也過牌，先假設能直接發到河牌。你拿 J♠️9♠️，約有 98% 權益。他即使轉牌中 A 或 K，還是輸你。你拿 J♠️J☘️，卻只剩約 77% 權益。',
      '再改成他拿 Q♠️Q🔷。你拿 JJ 已經落後，只有約 24% 權益。你若拿 J9，仍然有約 96%。同樣是對方拿比你大的兩張牌，讓他多看一張牌的風險差很多。',
      '下面把轉牌固定在 Q❤️。你若拿 JJ，對手拿 AA，兩張 J 和四張 9 都能救你。若他拿 QQ，來 J 只會讓你做出更小的暗三條。還能贏的只剩四張 9。'
    ],chart:chart('從翻牌發到河牌，BTN 能分到多少底池？',()=>['AsKd','QsQd'].flatMap(v=>
      [nuts,jacks].map(h=>[boardText(h)+' 對 '+boardText(v),fixed(ten,h,v)])),
      '這是兩張底牌都指定好的攤牌比較。下方改看轉牌 Q❤️，先讓大盲拿 AA，再換成 QQ。'),
    riverStudy:{board:'Th8d7cQh',seats:['BTN','BB'],hands:[[nuts,jacks],['AsAd','QsQd']],initial:'Jd'}},
    {title:'等一街，後手還打得完嗎？',paragraphs:[
      '翻牌雙方過牌，轉牌底池還是 17.9bb，後手 21.8bb。假設轉牌你打 8.95bb 被跟，河牌底池 35.8bb，各剩 12.85bb。河牌推不到四成底池，就能把後手打完。',
      '現在的最大順很少在下一張就被反超。要找例外，可以讓大盲拿 8♠️7♠️，轉牌來 8 或 7 就成了葫蘆。相對於過牌，J♠️9♠️ 現在打 4.5bb 的 EV 低約 0.41bb。這組牌原解沒有選這筆下注，不能沿用另一手的被跟注權益來估它。',
      'JJ 則反過來，打 4.5bb 比過牌多約 0.32bb。至於 4.5bb 和 1.8bb，兩者的 EV 只差約 0.005bb，可能含有收斂誤差。想練這手超對，先練打完以後遇到加注怎麼辦。'
    ],chart:chart('BTN 打 4.5bb 比 check back 多賺多少？',()=>hands.map(h=>[boardText(h),gain(ten,h,'R4.5','X',4)]),
      '用同一組底牌比較兩個動作。正數表示下注較好，負數表示過牌較好。',null,'bb')},
    {title:'拿 JJ 下注，最怕大盲怎麼回應？',paragraphs:[
      '你拿 J♠️J☘️ 打 4.5bb。扣掉這兩張 J，大盲約 35% 棄牌，41% 跟注。他跟注時，你約有 70% 攤牌權益。剛才的 A♠️K🔷 約 77% 會跟這一注，兩張高牌也願意繼續玩。',
      '剩下的加注分兩種。大約 5.5% 加到 13.4bb，另外 18.5% 直接推到 21.8bb。前者你補 8.9bb 就能跟，雙方還留 8.4bb。後者你得決定要不要把 17.3bb 全放進去。',
      '對那批推牌，JJ 約有 50% 權益。先別急著說對方太鬆。大盲過牌的時候，AA、KK、QQ 合計約占 15.5%。等他過牌再推，這三手合計已經接近一半。'
    ],chart:chart('BTN 拿 J♠️J☘️，對大盲各種回應的攤牌權益',()=>{
      const r=replyEquity(raise,jacks);
      return r.actions.map(({equity},i)=>[['對棄牌','對跟注','對加到 13.4bb','對全下'][i],pct(equity)]);
    },'第一列假設棄掉的牌也看到河牌。最後兩列分開算，因為只有最後一列已經沒有後續下注。')},
    {title:'大盲過牌再推，除了大對子還有什麼？',paragraphs:[
      '把大盲翻前加到 8.2bb、翻牌先過牌、再對 4.5bb 推回來的比例一路乘進去。扣掉你手上的牌，約有 9.22 組。光是 AA、KK、QQ 就占了約 4.56 組。',
      '另外兩手值得看。T9s 約 0.84 組，有頂對加雙頭順。AQs 約 1.28 組，兩張高牌還沒中對，轉牌來 A 或 Q 都能反超 JJ。其中 A❤️Q❤️ 還有後門花，面對這筆下注約 44% 推。',
      'JJ 對 Q♠️Q🔷 只有約 24% 權益，對 A❤️Q❤️ 卻約有 73%。你拿走兩張 J，對方要靠 9 和 J 補成 8 到 Q 的順子，也少了兩張能用的 J。'
    ],chart:chart('大盲過牌再全下，各手牌留下幾組？',()=>['AA','KK','QQ','AQs','T9s'].map(key=>
      [key,responseCount(raise,jacks,r=>r.key===key,code=>code==='RAI')]),
      '列出組數最多的五手。只算直接推到 21.8bb，沒有把加到 13.4bb 算進去。','jam',' 組')},
    {title:'如果他真的只會拿更大的對子推呢？',paragraphs:[
      '你已經打的 4.5bb 在池裡了。再補 17.3bb 跟注全下，最後底池是 17.9 加上兩份 21.8，一共 61.5bb。17.3 除以 61.5，需要約 28.1% 權益。對原本的全下範圍，這手 JJ 足夠跟注。',
      '現在做一個實戰假設。只留下他原本會推的 AA、KK 和 QQ，保留各組花色推牌的比例。JJ 的權益只剩約 24.2%，已經低於跟注所需的 28.1%。',
      '如果你只看過他拿 AA 推一次，還不能斷定他漏掉了所有 AQs、T9s。下次看到他拿聽牌過牌加注，特別留意他選的是 13.4bb，還是直接推。這兩種加注會影響你不同的決定。'
    ],chart:chart('J♠️J☘️ 面對全下，兩種對手要不要跟？',()=>{
      const n=nodes[raise],{seats}=planReplay(n).steps.at(-1);
      const behind=p=>seats.find(s=>s.name===p).behind;
      const jam=replyEquity(raise,jacks).actions.find(a=>a.code==='RAI');
      return [['對原解全下',pct(jam.equity)],['跟注所需',pct(behind('BTN')/(n.pot+behind('BB')+behind('BTN')))],
        ['對方只推 QQ 以上',narrow()]];
    },'最後一列只留下指定手牌重新計算攤牌權益，沒有重新求解其他手牌的打法。')},
  ],
  rule:'過牌之前，看看下一張牌會讓誰反超，剩下兩條街能不能把價值拿完。遇到過牌加注，再分開看對手拿什麼牌加到 13.4bb，哪些牌直接推到 21.8bb。',
  transfer:'T❤️8🔷7☘️，雙方過牌，轉牌 Q❤️。你拿 J♠️9♠️，對方拿 Q♠️Q🔷。河牌有多少張能讓他反超？',
  resolution:'十張。最後一張 Q 讓他做四條，三張 T、三張 8、三張 7 各能讓他做葫蘆。其他 34 張你都贏。',
});

export const blindChecks=[middle,full,straight];
