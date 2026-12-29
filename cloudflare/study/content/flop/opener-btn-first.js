import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {count as combos,showdown} from './deep-family.js';
import {boards,flat,lesson,spot,straightMass} from './opener-btn-study.js';
import {caller,count,equity,flow,portion,range,round,shares,sizes} from './short-report-study.js';

const utg=(depth,family)=>spot(depth,'UTG',family);
const royalFlop=utg(20,'gap1'),red=utg(20,'mono');
const aceKing='AsKs',deeper=[30,100].map(d=>utg(d,'gap1'));
const akVersus=(label,keep)=>boards(royalFlop).map(r=>[
  r.label+' '+label,equity(royalFlop,'BTN',r.board,aceKing,keep)
]);

const royal=lesson('royal',[[royalFlop,'AJo','AKs'],...deeper.map(m=>[m,'AQo','AKs'])],{
  title:'UTG 都有二十組順子，為什麼 KJT 幾乎全打，KQT 只打四成？',
  tags:['順子','聽花面','同花面','頂對','翻前全下'],
  lead:{board:'KhJdTh',hero:'UTG'},holding:'AsKs',
  intro:'20bb，UTG 拿 A♠️K♠️ 開到 2bb，BTN 平跟，兩盲棄牌。底池 6.5bb，還有 18bb。翻牌 K❤️J🔷T❤️。現在把 J🔷 換成 Q🔷，變成 K❤️Q🔷T❤️。',
  question:'兩次都拿頂對頂踢腳，都有一張卡順。多大一部分的差別，在 BTN 翻前決定要不要推的時候就已經出現了？',
  feedback:'先保留 UTG 的開池範圍。把 BTN 拿 AQ 和 AJ 的行動分開看，會發現兩張翻牌雖然只換了一個點數，能遇到的最大順子卻差了十幾組。',
  sections:[
    {title:'先看 UTG 有沒有理由打大',paragraphs:[
      'KJT 上，UTG 下注約 99%。其中有將近四分之一的開池範圍會選超過 40% 底池的尺寸。這樣打，BTN 拿一對 K 或一對 J，後面還有兩條街要打，跟一注就得考慮會不會再被推。',
      '換成 KQT，UTG 的平均權益只從約 59% 掉到 56%。更明顯的差別在下注。超過 40% 底池的部分已經看不到，小注也從約 76% 掉到 40%。',
      '兩張翻牌都很容易讓頂對被反超。想知道為什麼 UTG 還能在第一張打這麼多，可以先找一手對 BTN 來說願意一路跟注的牌。'
    ],chart:chart('UTG 先行，兩種尺寸各占多少？',()=>sizes(royalFlop,'KJT','KQT'),
      '這裡看整個開池範圍。單看 A♠️K♠️ 要用哪個尺寸，還需要這一手的單牌解。')},
    {title:'退回翻前，把 AQ 和 AJ 放在一起看',paragraphs:[
      'KJT 上最大的順子是 AQ。面對 UTG 開池，BTN 拿 AQo 推 20bb 的 EV 約 1.37bb，平跟約 1.29bb。十二組 AQo 全部直接推。留下來的 AQ，只剩平跟六成多的 AQs。',
      '再往下一階。拿 AJo 直接推，碰到 AQ 或 AK 都被壓著打。平跟可以留下 UTG 開池的弱 A，還有機會在位置上打到攤牌。這手平跟約賺 0.32bb，直接推只剩 0.20bb。',
      '於是 AJo 幾乎全都跟，AJs 也全部跟注。換到 KQT，能拿來做最大順子的 AJ，光是不同花就有將近十二組。'
    ],chart:chart('BTN 在翻前平跟 UTG 的比例',()=>['AQo','AQs','AJo','AJs'].map(h=>[h,flat(royalFlop,h)]),
      'AQs 平跟、加到 5bb 和推的 EV 只差約 0.002bb，混合比例可能受求解收斂影響。','call')},
    {title:'兩家都有小順子，差在上面那一段',paragraphs:[
      'KJT 除了 AQ，還有 Q9 能做順子。UTG 開四組 Q9s 和十六組 AQ，合計二十組。BTN 也有四組 Q9s，加上四組 AQs 各跟約六成，合計六組半。',
      '換成 KQT，UTG 的 AJ 和 J9s 加起來還是二十組。BTN 也有四組 J9s，這次加的是接近完整的十六組 AJ。兩家幾乎一樣多。',
      '再除以各自帶到翻牌的組合數。UTG 的順子兩次都約占 11%，BTN 卻從約 5% 增加到 15%。同樣拿兩對或暗三條想打大，KQT 上要顧慮的強牌多了很多。',
      '以上先算兩家的整體分布。回到 BTN，手上已經拿著 A♠️J☘️，K❤️Q🔷T❤️ 上的 UTG 只剩三張 A 配三張 J，共九組最大順。J☘️ 同時拿掉 J☘️9☘️，原本四組更小的順子也只剩三組。'
    ],chart:chart('先扣公共牌，兩家分別剩幾組順子？',()=>straightMass(royalFlop),
      '照翻前的開池和平跟比例加權。此處還沒指定誰手上有 A。',null,' 組')},
    {title:'拿著 AK，最希望對方跟進來的 A 會換邊',paragraphs:[
      '現在固定 UTG 拿 A♠️K♠️，BTN 拿 A☘️J☘️。KJT 上一邊頂對、一邊中對。來 A，AK 仍然領先。來 Q，兩個人一起做成最大順子。AJ 想單獨贏下來，最直接的方式是再來一張 J。',
      '換到 KQT，A☘️J☘️ 已經是最大順子。AK 只剩三張 J 可以追順子，等到 J 通常也只能分池。把這三張都當成能贏下整個底池的 outs，會把能拿回來的錢估得太高。',
      '再把對手換成 A☘️Q☘️，兩張翻牌上的權益正好反過來。如果 AQ 和 AJ 都跟進來一樣多，這兩種情況就能互相抵消一部分。'
    ],chart:chart('固定 UTG 拿 A♠️K♠️，對上指定底牌的攤牌權益',()=>['AcJc','AcQc'].flatMap(h=>boards(royalFlop).map(r=>[
      r.label+' 對 '+boardText(h),showdown(r.board,aceKing,h)
    ])),'雙方底牌固定，算完 990 種轉河牌，平分各拿一半。')},
    {title:'那就試著只拿掉不同花 AJ',paragraphs:[
      '把 BTN 所有平跟的牌放回來，並扣掉 UTG 手上的 A♠️ 和 K♠️。A♠️K♠️ 對整段範圍的權益，在兩張翻牌相差約 7%。',
      '其他牌全部不動，只拿掉 BTN 的 AJo。KJT 上，AK 少碰到一批能壓著打的中對，權益稍微下降。KQT 上卻少碰到將近九組最大順子，權益提高約 5%。',
      '最後兩張翻牌差距縮到 1% 左右。光是這一手翻前幾乎全部跟注的牌，就能解釋 AK 大部分的權益落差。至於 UTG 會少打多少，得讓兩家重新求解才能知道。'
    ],chart:chart('A♠️K♠️ 對 BTN 翻前平跟範圍的攤牌權益',()=>[
      ...akVersus('全部'),...akVersus('拿掉 AJo',r=>r.hand!=='AJo')
    ],'扣掉手牌跟公共牌後，先假設雙方直接看到河牌。這裡還沒用下注或跟注篩過範圍。')},
    {title:'換成三張紅心，順子已經沒有那麼大了',paragraphs:[
      '把兩張翻牌改成 K❤️J❤️T❤️ 和 K❤️Q❤️T❤️。只要對手拿兩張紅心，AJ 或 AQ 就有可能一開始已經落後。',
      '結果 UTG 在第一張還是打約 98%，第二張只剩 18%。這兩張 BTN 能做成同花的比例都在 6% 多，光數同花很難看出差異。',
      '接著往下數比同花小的順子。先把同花順扣掉，BTN 在 KJT 剩不到五組順子，KQT 卻還有接近十八組。比較誰能拿更多強牌時，就算已經看完最大牌，還是值得再往下看一層。'
    ],chart:chart('三張紅心，UTG 的下注頻率和 BTN 的同花比例',()=>[
      ...boards(red).map(r=>[r.label+' 下注',r.bet]),
      ...boards(red).map(r=>[r.label+' 同花',portion(range(red,'BTN',r.board),x=>x.category===5||x.category===8)])
    ],'後兩列只看 BTN，已經包含同花順。KJT 上 UTG 超過 40% 底池的下注也降到約 3%。')},
    {title:'到 30bb，先前那個差距就快消失了',paragraphs:[
      'UTG 開到 2.1bb，BTN 拿 AQo 已經有約 78% 跟注，AJo 則約 71%。跟 20bb 最大的差別，是那些原本翻前推走的 AQo 也會進到翻牌。',
      '到 100bb，UTG 開到 2.3bb，平跟進來的 AQ 甚至比 AJ 多一點。再遇到 KJT，原先 BTN 很少有最大順子這個前提就不成立了。',
      '實戰上還可以倒過來用。如果 20bb 的對手拿 AQo 也習慣平跟，先把這些組合補回 KJT，再評估有多少兩對和暗三條想一路打大。這點比記得哪一張牌可以打 99% 更好用。'
    ],chart:chart('翻前 BTN 平跟了幾組 AQ 和 AJ？',()=>deeper.flatMap(m=>['AQ','AJ'].map(h=>[
      m.depth+'bb '+h,combos(caller(m),'C',h+'s',h+'o')
    ])),'同花和不同花加在一起，還沒扣任何公共牌。這裡只比較翻前留下的牌。','call',' 組')}
  ],
  rule:'兩張翻牌看起來都能做大順子，先把成順的兩張底牌找出來。再退回翻前看對方通常拿它平跟、再加注，還是直接推。',
  transfer:'20bb，BTN 實際拿 A♠️J☘️，在 K❤️Q🔷T❤️ 有最大順子。UTG 還有幾組一樣大的順子？',
  resolution:'剩下三張 A 和三張 J，UTG 的同花與不同花 AJ 都會開，合計九組。再往下一層，四組 J9s 只剩三組，J☘️ 同時擋掉了 J☘️9☘️。'
});

const nines=utg(35,'pairLow'),nextNines=utg(40,'pairLow');
const aces=['As9s','Ah9h'];
const bothNines=measure=>boards(nines).flatMap(({label,board})=>aces.map(h=>[
  label+' '+boardText(h),measure(board,h)
]));
const againstTrips=(board,h,except)=>equity(nines,'BTN',board,h,r=>r.category>=3&&r.hand!==except);

const nineKicker=lesson('nine-kicker',[[nines,'22','A9s'],[nextNines,'KK','A9s']],{
  title:'A9 翻到三條，同花有用，還是擋掉對手的葫蘆更有用？',
  tags:['疊牌面','葫蘆','阻擋效應','後門花','三條'],
  lead:{board:'Kh9d9c',hero:'UTG'},holding:'As9s',
  intro:'35bb，UTG 拿 A♠️9♠️ 開到 2.2bb，BTN 平跟，兩盲棄牌。翻出 K❤️9🔷9☘️。換一種情況，手裡拿 A❤️9❤️。兩手現在都是三條配 A 踢腳，紅心還多了一個後門花。',
  question:'如果只想比有機會把底池造大的那一段，會更喜歡紅心還是黑桃？把 K❤️ 換成 2❤️，答案還一樣嗎？',
  feedback:'先看 K❤️ 留下了哪一張 9 能配成 K9s，再看 2❤️ 留給小對子什麼機會。這兩種葫蘆，A9 能擋的程度完全不同。',
  sections:[
    {title:'兩張翻牌都能打大，小注卻差了五成多',paragraphs:[
      'K❤️9🔷9☘️ 上，UTG 打約 97%。換成 9🔷9☘️2❤️，整體只打約 54%。如果因此覺得三條在 992 上也得少打大注，還得多看一步。',
      '只挑超過 40% 底池的下注，992 上反而從約 21% 升到 32%。最明顯的差別是小注。K99 上有四分之三的開池範圍打小，992 只剩兩成多。',
      'K99 多了一批抓到 K 的牌，像 AK、KQ，可以向踢腳較小的 K 和口袋對拿價值。換到 992，這些牌只剩公共牌那一對。接著再看最大的牌，兩家誰比較有把握把底池造大？'
    ],chart:chart('35bb，UTG 兩種尺寸的下注比例',()=>sizes(nines,'K99','992'),
      '整體打大注的比例看得出來。至於 A9 本身怎麼分配，還需要對應的單手策略。')},
    {title:'翻前先找兩手口袋對',paragraphs:[
      'UTG 拿 KK 一定開。BTN 拿 KK 面對 2.2bb，大多加到 6.6bb，只有 5.5% 平跟。所以 K99 上 UTG 有三組 KK 做成葫蘆，BTN 的三組各算 5.5%，加起來連四分之一組都不到。',
      '再看 22。35bb 的 UTG 翻前就棄了，BTN 卻全部平跟。到了 992，這三組葫蘆全部在 BTN 那一邊。',
      '還有一手兩邊都有的 99。公共牌上用掉兩張 9，剩下一組四條。只要自己手上也有一張 9，這一組就可以直接拿掉。'
    ],chart:chart('35bb，BTN 面對 UTG 的平跟率',()=>['KK','K9s','99','97s','22'].map(h=>[h,flat(nines,h)]),
      '97s 也是兩邊不對稱的牌。BTN 四組都平跟，UTG 沒有開。','call')},
    {title:'還沒看自己底牌，哪一邊葫蘆更多？',paragraphs:[
      'K99 上，UTG 有三組 KK、一組 K♠️9♠️ 和一組 99。BTN 也能有這三種牌，但翻前會把部分強牌拿去再加注，留下來的只相當於約 1.7 組。',
      '到 992，兩家都沒帶 92 進來。UTG 只剩一組四條，BTN 還有三組 22 和約 0.84 組 99。現在是 BTN 的葫蘆以上多得多。',
      '碰到很強的反擊，兩張牌都可以先問自己有沒有 9。接著才是下一個問題。這張 9 除了擋四條，還能不能再擋一組葫蘆？'
    ],chart:chart('葫蘆以上占兩家各自範圍的比例',()=>shares(nines,r=>r.category>=6),
      '先扣掉三張公共牌。K99 上 UTG 約是 BTN 的兩倍半，992 上 BTN 反過來接近 UTG 的五倍。')},
    {title:'K❤️ 在桌上，K❤️9❤️ 就不會在對手手裡',paragraphs:[
      '桌上有 9🔷 和 9☘️，對手還能有 9♠️ 和 9❤️。平跟範圍裡沒有不同花 K9。紅心 K 用在公共牌上，唯一能做成葫蘆的同花 K9 就是 K♠️9♠️。',
      '自己拿 A♠️9♠️，這一組消失。對手連 99 也拿不到，葫蘆以上只剩翻前偶爾平跟的 KK。換成 A❤️9❤️，K♠️9♠️ 就回來了。',
      '992 的三組 22 則完全不受影響。就算能把對手手裡那張 9 猜得很準，也少不了這三組葫蘆。'
    ],chart:chart('扣掉 UTG 手裡的 A9，BTN 還有幾組葫蘆以上？',()=>bothNines((b,h)=>
      count(range(nines,'BTN',b,h),r=>r.category>=6)),
      'K♠️9♠️ 翻前有 68% 跟注，所以前兩列相差 0.68 組。',null,' 組')},
    {title:'這次只讓三條以上的牌來比',paragraphs:[
      '先把 BTN 的一對和兩對放到旁邊。只跟三條以上比攤牌權益，K99 上 A♠️9♠️ 有將近七成，A❤️9❤️ 反而只剩約 66%。擋掉 K♠️9♠️ 的好處比多一個後門花更明顯。',
      '到了 992，兩手擋掉的葫蘆一樣多，紅心就領先了。舉例來說，兩家剛好拿到這兩手 A9，轉河發 5❤️ 和 3❤️，紅心拿走整池。沒有這種後門，多數時候都是平分。',
      '這樣挑三條以上來比，是想先看踢腳和花色在強牌碰強牌時差多少。真正面對加注，還得看對方會拿多少更弱的牌來打。',
      '35bb 固定 K❤️9🔷9☘️，UTG 換拿 9♠️8♠️，同樣擋掉 K♠️9♠️。只看 BTN 的三條以上，這手卻只剩約 37% equity。A9、Q9、J9、T9 都還在，遇到 97 才靠踢腳領先。擋掉一組葫蘆，不能抵銷被這批三條壓制的代價。'
    ],chart:chart('UTG 拿兩種 A9，只對 BTN 的三條以上算權益',()=>bothNines(againstTrips),
      '保留翻前平跟的比重，不假設對方會拿每一手三條加注。')},
    {title:'如果對手翻前根本不跟 22 呢？',paragraphs:[
      'A♠️9♠️ 在 992 上對三條以上只有約 56%。先想像對手覺得後面兩盲很常再加注，22 乾脆在 BTN 就棄掉。',
      '其他手牌暫時維持原樣。K99 上，22 本來就沒有三條，結果不變。992 拿掉三組葫蘆後，A♠️9♠️ 卻能回到約 73%，還略高於 K99。',
      '這就是為什麼拿三條面對強烈反擊時，除了找自己踢腳下面的那些 9，還值得先想一下，對方會不會用最小的口袋對看翻牌。'
    ],chart:chart('A♠️9♠️ 對三條以上，試著拿掉 BTN 的 22',()=>[undefined,'22'].flatMap(h=>boards(nines).map(r=>[
      r.label+(h?' 拿掉 22':' 原範圍'),againstTrips(r.board,aces[0],h)
    ])),'這個試算只改攤牌時會遇到的牌，沒有重算下注策略。')},
    {title:'換到 40bb，兩手口袋對都有些變化',paragraphs:[
      'UTG 開到 2.3bb，22 開始用 7.5% 開池，BTN 的 KK 也有 14.5% 平跟。兩邊都補回來一點原來缺少的葫蘆。',
      '把兩張翻牌放回去。K99 上 UTG 還是打較多小注，992 上超過 40% 底池的下注仍然比較多。小注的差距從約 54% 縮到 36%。',
      '尺寸、籌碼和其他牌的跟注率也一起變了。實戰比較容易抓的是方向。先判斷中間有哪些一對 K 願意下注，再看最上面的葫蘆和四條各在哪一家。'
    ],chart:chart('40bb，同樣兩張翻牌，UTG 的尺寸分配',()=>sizes(nextNines,'K99','992'),
      'UTG 開池後還有 37.7bb。BTN 拿 22 面對這個尺寸仍然全部跟。')}
  ],
  rule:'疊牌面拿三條，先數同點數的四條，再看另一張公共牌能跟哪些底牌配成葫蘆。最後把自己手上的花色扣掉，才知道真正怕哪幾組牌。',
  transfer:'35bb，K❤️9🔷9☘️，UTG 改拿 9♠️8♠️。也擋掉了 K♠️9♠️，跟 A♠️9♠️ 的差距還大嗎？',
  resolution:'很大。只對 BTN 的三條以上，9♠️8♠️ 約有 37% 權益。A9、Q9、J9、T9 都還在，97 才是自己踢腳下面的三條。擋掉一組葫蘆，沒有改變三條之間誰壓著誰。'
});

const single=utg(60,'mono'),two=utg(40,'broad'),rainbow=utg(60,'broad');
const tenNine='Th9h';
const flush=r=>r.category===5||r.category===8;
// On these two boards with Th9h held, a made flush is ahead exactly
// when the button has the queen or jack of hearts. No straight flush exists yet.
const higher=r=>r.combo.includes('Qh')||r.combo.includes('Jh');
const flushEquity=({board},keep)=>equity(single,'BTN',board,tenNine,r=>flush(r)&&keep(r));

const eightHearts=lesson('eight-hearts',[[single,'Q8s','T9s'],[two,'22','99']],{
  title:'T❤️9❤️ 已經成花，8❤️ 留在公共牌上有什麼好處？',
  tags:['同花面','同花','阻擋效應','兩對','同花順'],
  lead:{board:'AhKh8h',hero:'UTG'},holding:'Th9h',
  intro:'60bb，UTG 拿 T❤️9❤️ 開到 2.3bb，BTN 平跟，兩盲棄牌。底池 7.1bb，還有 57.7bb。翻出 A❤️K❤️8❤️。現在把 8❤️ 換成 2❤️，變成 A❤️K❤️2❤️。',
  question:'兩張最大的紅心都在桌上，自己也已經有同花。要是 BTN 願意拿同花把底池造大，會比較喜歡碰到哪一張翻牌？',
  feedback:'先算 UTG 的兩對和暗三條，再看 BTN 的同花。最後拿自己的 T❤️9❤️ 擋掉一部分，剩下的才能分成打得過和打不過的兩群。',
  sections:[
    {title:'一張小紅心，讓小注從一半掉到不到 5%',paragraphs:[
      'AK8 上，UTG 大約有 55% 下注。兩張紅心在手裡當然很有機會打，只有一張 Q❤️ 的牌也能往最大的同花追。',
      '換成 AK2，UTG 的平均權益從約 57% 降到 56%，下注卻只剩約 6%。少掉最多的是原先接近一半的範圍都在用的小注。',
      '兩張都是 A、K 帶一張小牌。先想一下，除了同花以外，UTG 還有哪些牌會希望較弱的一對或一張紅心願意跟注看轉牌？'
    ],chart:chart('UTG 先行，不同尺寸各占多少？',()=>sizes(single,'AK8','AK2'),
      '兩張牌面打超過 40% 底池的比例都很低。這裡看全範圍，還沒指定 T❤️9❤️ 的動作。')},
    {title:'換掉 8❤️，UTG 少了八組多的兩對和暗三條',paragraphs:[
      '兩張翻牌上，UTG 都有三組 AA、三組 KK 和九組 AK。這十五組可以先放在旁邊。',
      'AK8 還有三組 A8s、三組 K8s 和三組 88。因為 A、K、8 都是紅心，其他三個花色的 A8s 跟 K8s 一組都沒擋掉。',
      '換到 AK2，UTG 翻前根本沒開 A2s 和 K2s，22 也只開約兩成。這九組牌只補回不到一組。BTN 的 22 卻全部平跟，A2s 也有九成多跟進來。'
    ],chart:chart('先不算同花，只看兩對和暗三條占各自範圍多少',()=>shares(single,r=>r.category===2||r.category===3),
      'AK8 上 UTG 約多 7%，AK2 上只多四個左右。')},
    {title:'再把同花放回來，優勢在哪一家？',paragraphs:[
      'AK8 上 UTG 有六組同花，分別是 QJ、QT、JT、Q9、J9、T9 的紅心組合。BTN 除了這些牌，還會拿 97s、76s、65s 之類的同花牌進來。',
      '換到 AK2，兩家都能多拿一批有 8❤️ 的同花。結果 UTG 多了不到兩組，BTN 卻多了將近五組。',
      '所以 AK2 上，UTG 拿到兩對以上會繼續跟注的牌變少，往上又更常碰到同花。這兩件事都讓一整段牌想用小注拿價值變得比較困難。'
    ],chart:chart('翻牌已經有同花的比例',()=>shares(single,flush),
      '兩張牌面都先算各家翻前留下的牌，還沒扣對方的底牌。')},
    {title:'現在才看自己手上的 T❤️9❤️',paragraphs:[
      '在 AK8 上，對手想做比自己大的同花，要有 Q❤️ 或 J❤️。QT、Q9、JT、J9 都被手上的兩張紅心擋掉。翻前願意平跟的牌裡，只剩 Q❤️J❤️。',
      '換成 AK2，8❤️ 回到牌堆，Q❤️8❤️、J❤️8❤️ 就都能出現。BTN 拿 Q8s 約一半會跟，J8s 約七成會跟，加起來多了 1.18 組大同花。',
      '同樣一張 8❤️ 還能跟 T❤️ 或 9❤️ 配對。這兩種牌翻前跟得更多，可是兩張都在自己手裡，所以一組也加不回來。',
      'A❤️K❤️2❤️ 上，UTG 改拿 Q❤️J❤️。先前能壓制 T❤️9❤️ 的 Q❤️8❤️、J❤️8❤️ 全被自己擋掉。反過來，BTN 又能拿到 T❤️8❤️ 和 9❤️8❤️，都是較弱的同花。換成最大的同花，反而多了兩手能收費的對象。'
    ],chart:chart('BTN 的同花 8 面對 UTG 開池，平跟多少？',()=>['Q8s','J8s','T8s','98s','87s'].map(h=>[h,flat(single,h)]),
      '這幾手各有四種花色，只有紅心那一組能在 AK2 做成同花。','call')},
    {title:'小同花加得更多，為什麼還會想選 AK8？',paragraphs:[
      '先往下看。BTN 還能多出 8❤️7❤️ 和 8❤️6❤️。前者平跟約八成，後者全部平跟，加起來多 1.79 組，比剛才的 1.18 組還多。',
      '但原來比較大的同花只有約 0.71 組。補進 1.18 組以後，比 T❤️9❤️ 大的比例，從所有同花的約 16% 增加到約 26%。',
      '如果想靠更小的同花跟注，遇到同花的次數和每次遇到時能贏的比例要分開看。特別是碰到很大的加注，再往下問，8❤️6❤️ 會不會跟 Q❤️8❤️ 一樣常用這個尺寸？'
    ],chart:chart('扣掉 T❤️9❤️，BTN 的同花分成兩邊',()=>[true,false].flatMap(ahead=>boards(single).map(r=>[
      r.label+(ahead?' 比自己大':' 比自己小'),count(range(single,'BTN',r.board,tenNine),x=>flush(x)&&higher(x)===ahead)
    ])),'仍按翻前跟進來的比重算。不能把這些組合直接當作翻牌加注的比例。',null,' 組')},
    {title:'把 8❤️ 分兩次拿掉，結果往相反方向走',paragraphs:[
      '只看對手已經成花的牌，T❤️9❤️ 在 AK8 有約 84% 攤牌權益，AK2 只剩約 73%。',
      '把牌面固定在 AK2，從 BTN 的同花裡拿掉所有 8❤️，權益回到約 82%。再換一個試法。保留 8❤️7❤️、8❤️6❤️，只拿掉 Q❤️8❤️ 和 J❤️8❤️，權益可以到約 88%。',
      '兩次都只動帶 8❤️ 的牌。手裡已經有同花，最想知道的是對方多出來的那些同花，有哪些剛好比自己大，又有哪些比較小卻還願意跟注。'
    ],chart:chart('T❤️9❤️ 對 BTN 同花的攤牌權益',()=>{
      const [eight,deuce]=boards(single);
      return [['AK8',flushEquity(eight,()=>true)],['AK2',flushEquity(deuce,()=>true)],
        ['AK2 去掉 8❤️',flushEquity(deuce,r=>!r.combo.includes('8h'))],
        ['只去 Q8、J8',flushEquity(deuce,r=>!r.combo.includes('8h')||!higher(r))]];
    },'最後兩列都在 AK2 上重算，底牌和其他牌的跟注率不動。')},
    {title:'一手小同花，還有一張很特別的 outs',paragraphs:[
      'BTN 拿 5❤️4❤️，兩張翻牌都落後 T❤️9❤️。AK2 上只要一張 3❤️ 就能做成 A 到 5 的同花順。',
      '雙方底牌都攤開，還有四十五張牌。轉河牌至少一張是 3❤️ 的機會是 2 除以 45，約 4.44%。AK8 則要轉河剛好發 2❤️ 和 3❤️，才有辦法靠這條同花順反超。',
      '如果 AK8 轉河發 6❤️ 和 7❤️ 呢？5❤️4❤️ 確實也有同花順，但 T❤️9❤️ 會做成 6 到 T 的更大同花順，連 Q❤️J❤️ 都被反超。'
    ],chart:chart('UTG 拿 T❤️9❤️，直接對上兩手指定的同花',()=>['QhJh','5h4h'].flatMap(h=>boards(single).map(r=>[
      r.label+' 對 '+boardText(h),showdown(r.board,tenNine,h)
    ])),'AK8 對 Q❤️J❤️ 的 0.1%，就來自 990 種轉河牌中唯一的 6❤️ 和 7❤️。')},
    {title:'如果沒有三張紅心，還看得到這個方向嗎？',paragraphs:[
      '60bb，先比較 A❤️K🔷2☘️ 和 A❤️K🔷9☘️。兩家都還做不成同花。UTG 在 AK2 約打六成，AK9 卻接近全打。',
      '再回到 40bb，比較 A❤️K🔷2❤️ 和 A❤️K🔷9❤️。這次有同花聽牌，AK2 約打三成，AK9 也超過六成。',
      '這兩組都用 9 取代 2。就算拿掉現成的同花，UTG 還是有 A9s、K9s 和 99 能補進來。遇到 A、K 帶一張小牌，可以先看這件事，再把花色和手上的阻擋牌加回去。'
    ],chart:chart('兩個深度各自固定花色，UTG 先下注多少？',()=>[two,rainbow].flatMap(m=>
      ['AK2','AK9'].map(label=>[m.depth+'bb '+label,boards(m).find(r=>r.label===label).bet])),
      '分別在同一個深度裡比較。40bb 和 60bb 的花色也不同，兩組之間的落差不能只歸給碼量。')}
  ],
  rule:'手裡拿到中間大小的同花，先扣掉自己擋住的組合。再把對手能多拿的同花分成較大和較小兩群，看比例怎麼變。',
  transfer:'A❤️K❤️2❤️ 上，UTG 的 T❤️9❤️ 換成 Q❤️J❤️。剛才最怕的 Q❤️8❤️ 和 J❤️8❤️ 還剩幾組？',
  resolution:'一組都沒了。BTN 又能拿到剛才被擋掉的 T❤️8❤️、9❤️8❤️。這次多回來的兩手都比自己小，最大的同花反而多了願意跟注的牌。'
});

const sixes=utg(100,'pairLow');
const strongPair=label=>label==='A66'?'AsJs':'JsJc';
const pairsWith=measure=>boards(sixes).map(r=>measure(r,strongPair(r.label)));
const behind=hands=>hands.flatMap(h=>pairsWith(({board,label},pair)=>[
  label+' '+boardText(h),round(100-showdown(board,pair,h))
]));
// Category 1 on these paired boards uses only the public sixes.
// Keep straight draws and single hearts, but set immediate flush draws aside.
const missed=r=>r.category===1&&!(r.combo[1]==='h'&&r.combo[3]==='h');

const freeCard=lesson('free-card',[[sixes,'KQo','AJs']],{
  title:'UTG 在 A66 很少下注，讓對手免費看轉牌，代價有多大？',
  tags:['疊牌面','權益否定','超對','三條','免費看牌的機會'],
  lead:{board:'Ah6h6d',hero:'UTG'},
  intro:'100bb，UTG 開到 2.3bb，BTN 平跟，兩盲棄牌。底池 7.1bb，還有 97.7bb。先看 A❤️6❤️6🔷，再換成 9❤️6❤️6🔷。',
  question:'UTG 有全部的 AA，BTN 的 AA 卻已經在翻前再加注了。照這樣看，A66 應該很適合 UTG 主動打。那為什麼實際下注的比例只有 1.4%？',
  feedback:'先確認誰的葫蘆比較多，再把下面那一大段還沒配到對的牌翻開。用 KQ 想一想，如果雙方都過牌，哪一邊比較希望趕快看到下一張？',
  sections:[
    {title:'UTG 在 A66 的平均權益更高，卻比 966 更常過牌',paragraphs:[
      'A66 上 UTG 的平均權益約 57%，966 上約 55%。兩次都是 UTG 領先，A66 還多一點。',
      '結果 UTG 在 A66 上幾乎全過，到了 966 卻下注約 41%，而且幾乎都用 40% 底池以內的小注。',
      '如果認為平均權益差不多，應該是最大的幾組牌決定誰能多打，那就先把葫蘆和四條挑出來。'
    ],chart:chart('UTG 的平均權益和先下注比例',()=>[
      ...boards(sixes).map(r=>[r.label+' 權益',r.eq]),
      ...boards(sixes).map(r=>[r.label+' 下注',r.bet])
    ],'兩張翻牌花色完全相同。只把 A❤️ 換成 9❤️，對手手上所有的 6 也都還在。')},
    {title:'連最大的牌，UTG 在 A66 也比較多',paragraphs:[
      'A66 上 UTG 有三組 AA、兩組 A6s 和一組 66，總共六組葫蘆以上。BTN 平跟了 A6s 和大部分的 66，AA 卻一組也沒有。',
      '到了 966，UTG 的 AA 退回兩對，換 99 做成葫蘆。兩家翻前都沒把 96 帶進來，BTN 倒是有約七成的 99 會平跟。',
      '把組合數換成各自的比例，UTG 在 A66 的優勢還更大。最強的牌可以一路要價，但要決定整體能不能打到四成，還得看中間那一大批牌。'
    ],chart:chart('先看葫蘆和四條，占各自範圍多少？',()=>shares(sixes,r=>r.category>=6),
      '這裡已經扣掉三張公共牌，還沒扣掉任一家的手牌。')},
    {title:'往下看三條，兩家的差距反過來了',paragraphs:[
      'UTG 開全部的 A6s，還會開約四分之一的 76s 和兩成左右的 65s。A66 上，A6s 已經算到前面的葫蘆，只剩 76s 和 65s 一共不到一組三條。',
      'BTN 有 K6s、86s、76s、65s 和 64s。光是 86s，翻前四組都跟，看到兩張 6 以後還剩兩組，已經比 UTG 單純的三條加起來多。',
      '換成 966，兩家的 A6s 都降回三條。BTN 還是多出不少 6。這下有兩件事要一起考慮。最大的牌在 UTG，比一般兩對更強的三條卻是 BTN 多。'
    ],chart:chart('只算三條，先把葫蘆和四條拿掉',()=>shares(sixes,r=>r.category===3),
      '兩張牌面 BTN 的三條都多約 3.5%，光看這個差距也解釋不了下注頻率。')},
    {title:'同樣能贏不少跟注牌，保護的需求一樣嗎？',paragraphs:[
      '挑兩手常見的牌。A66 上拿 A♠️J♠️，能贏 AT、A9。966 上拿 J♠️J☘️，能贏 T9、88。兩手都已經有兩對，也都怕對手有 6。',
      '分別對 BTN 翻前平跟的整段範圍算權益，AJ 約 79%，JJ 約 74%。到這裡還看不出為什麼需要拿比較多牌在 966 上下注。',
      '換個方式想。打小希望對手拿差一點的牌跟，也會讓另一些牌直接棄掉。假如對手真的棄牌，那些原本有機會反超的牌，就一點機會都沒了。這就是下注能否定掉的權益。'
    ],chart:chart('UTG 的兩手牌，對 BTN 翻前平跟範圍的攤牌權益',()=>pairsWith(({board,label},h)=>[
      label+' '+boardText(h),equity(sixes,'BTN',board,h)
    ]),'選兩手牌來比較保護的需求。整體下注頻率不能告訴我們這兩手各自下注多少。')},
    {title:'同一手 K🔷Q☘️，棄掉的代價差了十幾倍',paragraphs:[
      '讓 BTN 拿 K🔷Q☘️。翻前面對 UTG 開池，這手有 63% 平跟。A66 上就算轉牌來 K 或 Q，一對 A 仍然領先。要直接贏下來，最容易想像的情況是連續來兩張 K 或兩張 Q。',
      '換到 966 對 JJ，三張 K、三張 Q 都有機會在下一張就反超。直接看到河牌，K🔷Q☘️ 的權益從不到 2% 變成約 24%。',
      '再拿 8♠️7♠️ 試一次。A66 上還得連續來兩張合適的牌才能做順子，966 上一張 5 或 T 就夠。這種牌可能很願意跟小注。只要 87s 願意跟，UTG 就能趁還領先時向它拿價值。'
    ],chart:chart('換到 BTN 的角度，直接看到河牌還有多少權益？',()=>behind(['KdQc','8s7s']),
      '對手固定是 A66 上的 AJ 和 966 上的 JJ。這裡沒有假設 KQ 或 87 面對下注一定棄牌。')},
    {title:'把眼光放到整批沒配到對的牌',paragraphs:[
      '只留 BTN 還在用公共牌那對 6、手裡也沒有兩張紅心的牌。這樣既拿掉已經成對的底牌，也先把直接的同花聽牌放到旁邊。',
      'A66 上，這批牌約占 BTN 的 42%，對 AJ 只剩約 4% 權益。到了 966，這批牌增加到約 53%，對 JJ 卻還有約 18% 權益。',
      '因此在 A66 上，有不少手牌就算再看一張也不太容易超過 AJ。UTG 有空間把一部分願意跟注的牌留到後面。換成 966，讓高張和順子聽牌都免費看到下一張，就得考慮是否先下注，避免讓它們免費看到下一張。'
    ],chart:chart('先看這一群占 BTN 多少，再算它們的攤牌權益',()=>[
      ...pairsWith(({board,label},h)=>[label+' 占比',portion(range(sixes,'BTN',board,h),missed)]),
      ...pairsWith(({board,label},h)=>[label+' 權益',round(100-equity(sixes,'BTN',board,h,missed))])
    ],'先扣掉 UTG 這兩手指定的牌，照 BTN 翻前平跟的比重加權。還沒用翻後行動篩選。')},
    {title:'如果兩張都是紅心，前面的結論要修正多少？',paragraphs:[
      '先把 BTN 的 K🔷Q☘️ 換成 K❤️Q❤️。在 A66 上，雖然來 K、Q 都還不夠，直接的紅心聽牌已經讓它對 AJ 有約 34% 權益。',
      '再把 8♠️7♠️ 換成 8❤️7❤️。到了 966，這手能順子聽牌也能同花聽牌，對 JJ 有將近一半權益。',
      '所以說 A66 上很多高張威脅很小，要記得前提。真正有紅心聽牌的那一段，還是很值得注意。看到對手跟注一筆下注以後，也得重新看這些牌在剩下的範圍裡占多少。'
    ],chart:chart('同樣兩手 BTN 底牌，改拿兩張紅心',()=>behind(['KhQh','8h7h']),
      '只換 BTN 的花色。兩張翻牌都還是用剛才那手 UTG 底牌做比較。')},
    {title:'最後才看有多少次真的能免費看轉牌',paragraphs:[
      'UTG 過牌，還有 BTN 可以下注。A66 上，UTG 先過約 99%，BTN 這時大約 22% 會打。兩家都過的機會約是 99% 乘以 78%，接近 77%。',
      '966 上，UTG 只過約 59%，BTN 輪到時大約 43% 會打。整體兩家都過的機會只剩約 34%。',
      '想下注保護自己的牌，先問這一注想打掉哪些牌。對手有幾張轉牌能反超你？他會跟注嗎？你如果過牌，他又有多常 check back？'
    ],chart:chart('每一百次翻到這張牌，多少次 BTN 先下注，多少次雙方都過？',()=>[
      ...boards(sixes).map(r=>[r.label+' BTN 打',flow(sixes,r).second]),
      ...boards(sixes).map(r=>[r.label+' 都過',flow(sixes,r).checked])
    ],'回到兩家的完整策略。這裡每一列都從翻牌開始算，沒有把 BTN 在過牌後的下注頻率直接當作整體比例。')}
  ],
  rule:'有沒有範圍優勢和想不想讓對手的高張棄牌，可以分開判斷。先挑一手會棄牌的牌，換一張轉牌看看它能不能超過自己。',
  transfer:'BTN 這次拿 8☘️6☘️，兩張翻牌上都已經有三條。AJ 和 JJ 的權益差距還大嗎？',
  resolution:'兩手都只剩約 9%。AJ 可以追剩下的兩張 A，JJ 可以追剩下的兩張 J。前面的差距主要出現在給較弱的牌看轉牌時，碰到 6 的代價兩邊都很大。'
});

export const openerButtonFirst=[royal,nineKicker,eightHearts,freeCard];
