import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {count as combos,showdown} from './deep-family.js';
import {boards,flat,lesson,spot,straightMass} from './opener-btn-study.js';
import {caller,count,equity,portion,range,shares,sizes} from './short-report-study.js';

const utg=(depth,family)=>spot(depth,'UTG',family);
const royalFlop=utg(20,'gap1'),red=utg(20,'mono');
const aceKing='AsKs',deeper=[30,100].map(d=>utg(d,'gap1'));
const akVersus=(label,keep)=>boards(royalFlop).map(r=>[
  r.label+' '+label,equity(royalFlop,'BTN',r.board,aceKing,keep)
]);

const royal=lesson('royal',[[royalFlop,'AJo','AKs'],...deeper.map(m=>[m,'AQo','AKs'])],{
  title:'UTG 都有二十組順子，為什麼 KJT 幾乎全打，KQT 只打四成？',
  tags:['順子','兩同花','單色','頂對','翻前全下'],
  intro:'20bb，UTG 拿 A♠️K♠️ 開到 2bb，BTN 平跟，兩盲棄牌。底池 6.5bb，還有 18bb。翻牌 K❤️J🔷T❤️。現在把 J🔷 換成 Q🔷，變成 K❤️Q🔷T❤️。',
  question:'兩次都拿頂對頂踢腳，都有一張卡順。多大一部分的差別，在 BTN 翻前決定要不要推的時候就已經出現了？',
  feedback:'先保留 UTG 的開池範圍。把 BTN 拿 AQ 和 AJ 的行動分開看，會發現兩張翻牌雖然只換了一個點數，能遇到的最大順子卻差了十幾組。',
  sections:[
    {title:'先看 UTG 有沒有理由打大',paragraphs:[
      'KJT 上，UTG 下注約 99%。其中有將近四分之一的開池範圍會選超過四成池的尺寸。這樣打，BTN 拿一對 K 或一對 J，後面還有兩條街要打，跟一注就得考慮會不會再被推。',
      '換成 KQT，UTG 的平均權益只從約 59% 掉到 56%。更明顯的差別在下注。超過四成池的部分已經看不到，小注也從約 76% 掉到 40%。',
      '兩張翻牌都很容易讓頂對被反超。想知道為什麼 UTG 還能在第一張打這麼多，可以先找一手對 BTN 來說很適合跟到底的牌。'
    ],chart:chart('UTG 先行，兩種尺寸各占多少？',()=>sizes(royalFlop,'KJT','KQT'),
      '這裡看整個開池範圍。單看 A♠️K♠️ 要用哪個尺寸，還需要這一手的單牌解。')},
    {title:'退回翻前，把 AQ 和 AJ 放在一起看',paragraphs:[
      'KJT 上最大的順子是 AQ。面對 UTG 開池，BTN 拿 AQo 推 20bb 的期望值約 1.37bb，平跟約 1.29bb。十二組 AQo 全推。留下來的 AQ，只剩平跟六成多的 AQs。',
      '再往下一階。拿 AJo 直接推，碰到 AQ 或 AK 都被壓著打。平跟可以留下 UTG 開池的弱 A，還有機會在位置上打到攤牌。這手平跟約賺 0.32bb，直接推只剩 0.20bb。',
      '於是 AJo 幾乎全都跟，AJs 也全跟。換到 KQT，能拿來做最大順子的 AJ，光是不同花就有將近十二組。'
    ],chart:chart('BTN 在翻前平跟 UTG 的比例',()=>['AQo','AQs','AJo','AJs'].map(h=>[h,flat(royalFlop,h)]),
      'AQs 平跟、加到 5bb 和推的期望值只差約 0.002bb，混合比例可能受求解收斂影響。','call')},
    {title:'兩家都有小順子，差在上面那一段',paragraphs:[
      'KJT 除了 AQ，還有 Q9 能做順子。UTG 開四組 Q9s 和十六組 AQ，合計二十組。BTN 也有四組 Q9s，加上四組 AQs 各跟約六成，合計六組半。',
      '換成 KQT，UTG 的 AJ 和 J9s 加起來還是二十組。BTN 也有四組 J9s，這次加的是接近完整的十六組 AJ。兩家幾乎一樣多。',
      '再除以各自帶到翻牌的組合數。UTG 的順子兩次都約占 11%，BTN 卻從約 5% 增加到 15%。同樣拿兩對或暗三條想打大，KQT 上要顧慮的強牌多了很多。'
    ],chart:chart('先扣公牌，兩家分別剩幾組順子？',()=>straightMass(royalFlop),
      '照翻前的開池和平跟比例加權。此處還沒指定誰手上有 A。',null,' 組')},
    {title:'拿著 AK，最希望對方跟進來的 A 會換邊',paragraphs:[
      '現在固定 UTG 拿 A♠️K♠️，BTN 拿 A☘️J☘️。KJT 上一邊頂對、一邊中對。來 A，AK 仍然領先。來 Q，兩個人一起做成最大順子。AJ 想單獨贏下來，最直接的方式是再來一張 J。',
      '換到 KQT，A☘️J☘️ 已經是最大順子。AK 只剩三張 J 可以追順子，等到 J 通常也只能分池。把這三張都當成能贏下整個底池的補牌，會把能拿回來的錢估得太高。',
      '再把對手換成 A☘️Q☘️，兩張翻牌上的權益正好反過來。如果 AQ 和 AJ 都跟進來一樣多，這兩種情況就能互相抵消一部分。'
    ],chart:chart('固定 UTG 拿 A♠️K♠️，對上指定底牌的攤牌權益',()=>['AcJc','AcQc'].flatMap(h=>boards(royalFlop).map(r=>[
      r.label+' 對 '+boardText(h),showdown(r.board,aceKing,h)
    ])),'雙方底牌固定，算完 990 種轉河牌，平分各拿一半。')},
    {title:'那就試著只拿掉不同花 AJ',paragraphs:[
      '把 BTN 所有平跟的牌放回來，並扣掉 UTG 手上的 A♠️ 和 K♠️。A♠️K♠️ 對整段範圍的權益，在兩張翻牌相差約七個百分點。',
      '其他牌全部不動，只拿掉 BTN 的 AJo。KJT 上，AK 少碰到一批能壓著打的中對，權益稍微下降。KQT 上卻少碰到將近九組最大順子，權益提高約五個百分點。',
      '最後兩張翻牌差距縮到一個百分點左右。光是這一手翻前幾乎全跟的牌，就能解釋 AK 大部分的權益落差。至於 UTG 會少打多少，得讓兩家重新求解才能知道。'
    ],chart:chart('A♠️K♠️ 對 BTN 翻前平跟範圍的攤牌權益',()=>[
      ...akVersus('全部'),...akVersus('拿掉 AJo',r=>r.hand!=='AJo')
    ],'扣掉手牌跟公牌後，先假設雙方直接看到河牌。這裡還沒用下注或跟注篩過範圍。')},
    {title:'換成三張紅心，順子已經沒有那麼大了',paragraphs:[
      '把兩張翻牌改成 K❤️J❤️T❤️ 和 K❤️Q❤️T❤️。只要對手拿兩張紅心，AJ 或 AQ 就有可能一開始已經落後。',
      '結果 UTG 在第一張還是打約 98%，第二張只剩 18%。這兩張 BTN 能做成同花的比例都在 6% 多，光數同花很難看出差異。',
      '接著往下數比同花小的順子。先把同花順扣掉，BTN 在 KJT 剩不到五組順子，KQT 卻還有接近十八組。比較誰能拿更多強牌時，就算已經看完最大牌，還是值得再往下看一層。'
    ],chart:chart('三張紅心，UTG 的下注率和 BTN 的同花比例',()=>[
      ...boards(red).map(r=>[r.label+' 下注',r.bet]),
      ...boards(red).map(r=>[r.label+' 同花',portion(range(red,'BTN',r.board),x=>x.category===5||x.category===8)])
    ],'後兩列只看 BTN，已經包含同花順。KJT 上 UTG 超過四成池的下注也降到約 3%。')},
    {title:'到 30bb，先前那個差距就快消失了',paragraphs:[
      'UTG 開到 2.1bb，BTN 拿 AQo 已經有約 78% 跟注，AJo 則約 71%。跟 20bb 最大的差別，是那些原本翻前推走的 AQo 也會進到翻牌。',
      '到 100bb，UTG 開到 2.3bb，平跟進來的 AQ 甚至比 AJ 多一點。再遇到 KJT，原先 BTN 很少有最大順子這個前提就不成立了。',
      '實戰上還可以倒過來用。如果 20bb 的對手拿 AQo 也習慣平跟，先把這些組合補回 KJT，再評估有多少兩對和暗三條想一路打大。這點比記得哪一張牌可以打 99% 更好用。'
    ],chart:chart('翻前 BTN 平跟了幾組 AQ 和 AJ？',()=>deeper.flatMap(m=>['AQ','AJ'].map(h=>[
      m.depth+'bb '+h,combos(caller(m),'C',h+'s',h+'o')
    ])),'同花和不同花加在一起，還沒扣任何公牌。這裡只比較翻前留下的牌。','call',' 組')}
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
  tags:['疊對','葫蘆','阻擋效應','後門同花','三條'],
  intro:'35bb，UTG 拿 A♠️9♠️ 開到 2.2bb，BTN 平跟，兩盲棄牌。翻出 K❤️9🔷9☘️。換一種情況，手裡拿 A❤️9❤️。兩手現在都是三條配 A 踢腳，紅心還多了一個後門同花。',
  question:'如果只想比有機會打大底池的那一段，會更喜歡紅心還是黑桃？把 K❤️ 換成 2❤️，答案還一樣嗎？',
  feedback:'先看 K❤️ 留下了哪一張 9 能配成 K9s，再看 2❤️ 留給小口袋對什麼機會。這兩種葫蘆，A9 能擋的程度完全不同。',
  sections:[
    {title:'兩張翻牌都能打大，小注卻差了五成多',paragraphs:[
      'K❤️9🔷9☘️ 上，UTG 打約 97%。換成 9🔷9☘️2❤️，整體只打約 54%。如果因此覺得三條在 992 上也得少打大注，還得多看一步。',
      '只挑超過四成池的下注，992 上反而從約 21% 升到 32%。最明顯的差別是小注。K99 上有四分之三的開池範圍打小，992 只剩兩成多。',
      'K99 多了一批抓到 K 的牌，像 AK、KQ，可以往較弱的 K 和口袋對收錢。換到 992，這些牌只剩公牌那一對。接著再看最大的牌，兩家誰比較有把握把底池做大？'
    ],chart:chart('35bb，UTG 兩種尺寸的下注比例',()=>sizes(nines,'K99','992'),
      '整體打大注的比例看得出來。至於 A9 本身怎麼分配，還需要對應的單手策略。')},
    {title:'翻前先找兩手口袋對',paragraphs:[
      'UTG 拿 KK 一定開。BTN 拿 KK 面對 2.2bb，大多加到 6.6bb，只有 5.5% 平跟。所以 K99 上 UTG 有三組 KK 做成葫蘆，BTN 的三組各算 5.5%，加起來連四分之一組都不到。',
      '再看 22。35bb 的 UTG 翻前就棄了，BTN 卻全部平跟。到了 992，這三組葫蘆全部在 BTN 那一邊。',
      '還有一手兩邊都有的 99。公牌上用掉兩張 9，剩下一組四條。只要自己手上也有一張 9，這一組就可以直接拿掉。'
    ],chart:chart('35bb，BTN 面對 UTG 的平跟率',()=>['KK','K9s','99','97s','22'].map(h=>[h,flat(nines,h)]),
      '97s 也是兩邊不對稱的牌。BTN 四組都平跟，UTG 沒有開。','call')},
    {title:'還沒看自己底牌，哪一邊葫蘆更多？',paragraphs:[
      'K99 上，UTG 有三組 KK、一組 K♠️9♠️ 和一組 99。BTN 也能有這三種牌，但翻前會把部分強牌拿去再加注，留下來的只相當於約 1.7 組。',
      '到 992，兩家都沒帶 92 進來。UTG 只剩一組四條，BTN 還有三組 22 和約 0.84 組 99。現在是 BTN 的葫蘆以上多得多。',
      '碰到很強的反擊，兩張牌都可以先問自己有沒有 9。接著才是下一個問題。這張 9 除了擋四條，還能不能再擋一組葫蘆？'
    ],chart:chart('葫蘆以上占兩家各自範圍的比例',()=>shares(nines,r=>r.category>=6),
      '先扣掉三張公牌。K99 上 UTG 約是 BTN 的兩倍半，992 上 BTN 反過來接近 UTG 的五倍。')},
    {title:'K❤️ 在桌上，K❤️9❤️ 就不會在對手手裡',paragraphs:[
      '桌上有 9🔷 和 9☘️，對手還能有 9♠️ 和 9❤️。平跟範圍裡沒有不同花 K9。紅心 K 用在公牌上，唯一能做成葫蘆的同花 K9 就是 K♠️9♠️。',
      '自己拿 A♠️9♠️，這一組消失。對手連 99 也拿不到，葫蘆以上只剩翻前偶爾平跟的 KK。換成 A❤️9❤️，K♠️9♠️ 就回來了。',
      '992 的三組 22 則完全不受影響。就算能把對手手裡那張 9 猜得很準，也少不了這三組葫蘆。'
    ],chart:chart('扣掉 UTG 手裡的 A9，BTN 還有幾組葫蘆以上？',()=>bothNines((b,h)=>
      count(range(nines,'BTN',b,h),r=>r.category>=6)),
      'K♠️9♠️ 翻前有 68% 跟注，所以前兩列相差 0.68 組。',null,' 組')},
    {title:'這次只讓三條以上的牌來比',paragraphs:[
      '先把 BTN 的一對和兩對放到旁邊。只跟三條以上比攤牌權益，K99 上 A♠️9♠️ 有將近七成，A❤️9❤️ 反而只剩約 66%。擋掉 K♠️9♠️ 的好處比多一個後門同花更明顯。',
      '到了 992，兩手擋掉的葫蘆一樣多，紅心就領先了。舉例來說，兩家剛好拿到這兩手 A9，轉河發 5❤️ 和 3❤️，紅心拿走整池。沒有這種後門，多數時候都是平分。',
      '這樣挑三條以上來比，是想先看踢腳和花色在強牌碰強牌時差多少。真正面對加注，還得看對方會拿多少更弱的牌來打。'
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
      '把兩張翻牌放回去。K99 上 UTG 還是打較多小注，992 上超過四成池的下注仍然比較多。小注的差距從約 54 個百分點縮到 36 個。',
      '尺寸、籌碼和其他牌的跟注率也一起變了。實戰比較容易抓的是方向。先判斷中間有哪些一對 K 願意下注，再看最上面的葫蘆和四條各在哪一家。'
    ],chart:chart('40bb，同樣兩張翻牌，UTG 的尺寸分配',()=>sizes(nextNines,'K99','992'),
      'UTG 開池後還有 37.7bb。BTN 拿 22 面對這個尺寸仍然全部跟。')}
  ],
  rule:'疊對面拿三條，先數同點數的四條，再看另一張公牌能跟哪些底牌配成葫蘆。最後把自己手上的花色扣掉，才知道真正怕哪幾組牌。',
  transfer:'35bb，K❤️9🔷9☘️，UTG 改拿 9♠️8♠️。也擋掉了 K♠️9♠️，跟 A♠️9♠️ 的差距還大嗎？',
  resolution:'很大。只對 BTN 的三條以上，9♠️8♠️ 約有 37% 權益。A9、Q9、J9、T9 都還在，97 才是自己踢腳下面的三條。擋掉一組葫蘆，沒有改變三條之間誰壓著誰。'
});

export const openerButtonFirst=[royal,nineKicker];
