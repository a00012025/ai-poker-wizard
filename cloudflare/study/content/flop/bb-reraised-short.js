import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {rate} from '../../third-weights.js';
import {handCombos} from '../../frequency.js';
import {showdown} from './deep-family.js';
import {bbPot} from './bb-reraised-study.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {boards} from './small-depth-study.js';
import {caller,equity,firstBets,portion,range,shares,topPair,versus} from './short-report-study.js';

const low=bbPot(20,'BTN','king'),shortCall='br-c17-BB-BTN-R6';
const kickers=['Ks6s','KsJs'];

const smallKicker=reraiseLesson('bb-small-kicker',low,'AA',{
  seat:'BB',extra:[shortCall],tags:['17bb','頂對','踢腳','後門順子','超對'],
  focusByNode:{[caller(low)]:'K6s',[shortCall]:'K6s'},
  title:'K43 翻到頂對，BTN 拿 K6s 怎麼比 KJs 多 2%？',
  lead:{board:'Kh4d3c',hero:'BB'},holding:'AhAc',
  intro:'20bb，BTN 拿 K♠️6♠️ 開到 2bb，小盲棄牌。大盲拿 A❤️A☘️ 加到 6bb，BTN 跟。底池 13.5bb，雙方各剩 14bb。翻牌 K❤️4🔷3☘️。',
  question:'如果 BTN 已經知道對手拿 AA，會想把 6♠️ 換成 J♠️ 嗎？現在把大盲的牌蓋起來，改跟整個 3bet 範圍比，答案又會不會變？',
  feedback:'先找最常靠踢腳贏錢的那幾手 K，看看它們有沒有加到 6bb。再把兩個人手上的牌都翻開，試著發一張 5。',
  sections:[
    {title:'一樣跟到 6bb，從 17bb 換到 20bb',paragraphs:[
      '17bb，BTN 拿 K6s 開到 2bb，面對大盲加到 6bb，四組都跟注。20bb，開池和再加注一樣大，K6s 改成大約四分之三跟注，剩下棄牌。',
      '這裡 K6s 跟注和棄牌的 EV 顯示到小數第三位都是零。KJs 也有七成左右平跟，另外三成卻是再加注全下。光看這兩手都有不少平跟，會漏掉翻前強度的差距。',
      '現在只看兩手都平跟了的情況。翻出 K43 時，J 踢腳要比 6 踢腳值錢，最直接的方式是遇到對手剛好拿 KT、K9、K8 之類的牌。'
    ],chart:chart('BTN 面對大盲加到 6bb，同花 K 平跟多少？',()=>['K6s','KJs'].flatMap(h=>
      [shortCall,caller(low)].map((id,i)=>[(i?20:17)+'bb '+h,rate(id,'C',h)])),
      '兩個深度翻牌底池都會是 13.5bb，身後分別剩 11bb 和 14bb。近乎打平的細微頻率可能受收斂誤差影響。','call')},
    {title:'翻到頂對之前，那些中間的 K 去哪裡了？',paragraphs:[
      '20bb，面對 BTN 開池，大盲拿 KTo、K9o 都平跟，K8o 也只有 1.5% 加到 6bb。KTs、K9s、K8s 三手同花都沒有加到這個尺寸。',
      '再看另一頭。大盲拿 AKo、KQo 直接推，AKs 則幾乎全部加到 6bb。少量拿來加注的 K4o 和 K3o，碰到這張翻牌已經有兩對。',
      '所以拿 KJ，最希望對手帶進來的那些比較小的 K，現在幾乎碰不到。遇到 AK 或兩對，J 踢腳跟 6 踢腳一樣，都還要追。'
    ],chart:chart('20bb，大盲面對 BTN，這一手加到 6bb 的比例',()=>['AKs','KQo','KTo','K8o'].map(h=>[
      h,rate('c20-BB-BTN','R6',h)
    ]),'大盲加到 6bb 和直接全下的範圍要分開看。','raise')},
    {title:'把大盲所有加到 6bb 的牌放回來',paragraphs:[
      '在 K❤️4🔷3☘️ 上，K♠️6♠️ 對大盲有約 68% 攤牌權益。換成 K♠️J♠️，反而掉到約 66%。',
      '把 K❤️ 換成 Q❤️，變成 Q❤️4🔷3☘️。兩手現在都只剩 K high，KJ 又略高一點。剛才那 2%，只出現在兩手都配到頂對的那張翻牌。',
      '想知道這張 6 的好處，先把對手換成最不想碰到的牌。大盲拿 K🔷K☘️，自己拿 K♠️，公共牌又有一張 K❤️，外面一張 K 都沒了。'
    ],chart:chart('BTN 兩種黑桃 K 對大盲完整 3bet 範圍的權益',()=>versus(low,'BB',kickers.map(h=>[boardText(h),h])),
      '扣掉公共牌和 BTN 的底牌，按大盲翻前加到 6bb 的比重計算。還沒發生翻牌下注。')},
    {title:'對上暗三條，從一張順子都沒有開始數',paragraphs:[
      'K♠️J♠️ 碰到頂暗三條，轉河就算連續來兩張 J，自己做成 J 葫蘆，對手也有 K 葫蘆。這張翻牌連一張黑桃都沒有，還湊不成同花。',
      '把踢腳換成 7♠️，轉河有 5 和 6 可以追順子。再往下到 6♠️，可以靠 2 和 5，或 5 和 7。每種點數各四張，兩條路合計 32 種轉河牌。',
      '5♠️ 還多一條路。可以來 A 和 2、2 和 6，或 6 和 7。踢腳一路變小，對這一手 KK 的權益反而從零增加到將近 5%。',
      '換回大盲整個加注範圍，K♠️5♠️ 有約 68.1% equity，K♠️6♠️ 有 68.3%，幾乎一樣。對 KK 的比較能看清楚後門順子的差別，遇到其他牌，兩個踢腳擋掉的組合、能靠哪幾張反超也會跟著變。'
    ],chart:chart('K43 上，大盲固定有 K🔷K☘️，BTN 還能贏多少？',()=>{
      const b=boards(low)[0].board;
      return ['KsJs','Ks8s','Ks7s','Ks6s','Ks5s'].map(h=>[boardText(h),showdown(b,h,'KdKc')]);
    },'已知七張牌，還有 990 種不分先後的轉河牌。K♠️6♠️ 贏其中 32 種。')},
    {title:'回到一開始那手 AA，翻牌先過到轉牌 5❤️',paragraphs:[
      '現在桌上是 K❤️4🔷3☘️5❤️。大盲拿 A❤️A☘️，BTN 拿 K♠️J♠️。剩下兩張 K 和三張 J 可以反超，五張 outs，河牌有 44 種可能。',
      'BTN 改拿 K♠️6♠️。一樣有兩張 K，原本三張 J 換成三張 6。再加四張 2 和四張 7，變成十三張。就算來 2 也不用怕大盲有 A，小順還是輸給 6 高順。',
      '對手換成 A🔷K🔷，兩張 K 就不能再算。雙方會一起做成三條，A 踢腳還是贏。這時 KJ 只能靠三張 J，K6 除了三張 6 還多八張順子 outs。'
    ],chart:chart('轉牌固定 5❤️，BTN 對 AA 和 AK 的攤牌權益',()=>{
      const b=boards(low)[0].board+'5h';
      return ['AhAc','AdKd'].flatMap(h=>kickers.map(k=>[
        'K'+k[2]+' 對 '+h[0]+h[2],showdown(b,k,h)
      ]));
    },'轉牌是指定來做比較的。兩個人如果還有籌碼可以下注，後面的跟注 EV 要另外算。')},
    {title:'從一手頂對回到兩家的範圍',paragraphs:[
      'K43 上大盲先下注約 26%。Q43 上卻打到約 72%。如果認為大盲換到 Q high 面比較容易配到頂對，先把兩家的頂對比例都算出來。',
      'BTN 拿 KQo 平跟的有約 10.56 組，KJo 約 7.32 組，KTo 約 5.64 組。KQo 翻到 K 或 Q 都中，另外兩手改拿 QJo 和 QTo，翻前跟進來的只剩約 4.86 組和 1.62 組。',
      '扣完公共牌，BTN 在 K43 的確有更多頂對。但大盲自己的頂對也從約 8% 掉到 3%。所以還得往上找，換成 Q high 面，到底多了哪些願意跟注的牌？'
    ],chart:chart('只看剛好頂對，超對和兩對都先不算',()=>shares(low,topPair),
      '頂對占各自到達翻牌範圍的比例。這裡還沒有指定誰拿 K♠️6♠️。')},
    {title:'把原本的暗三條換成六組超對',paragraphs:[
      '大盲的 AA 和 KK 都是六組加到 6bb。K43 上，AA 有六組超對，KK 剩三組暗三條。到了 Q43，AA 和 KK 合起來就有十二組超對。',
      '大盲拿 KK，翻成暗三條當然比超對強。不過在 K43 上，自己加上公共牌已經用掉三張 K，對手想拿一對 K 跟注也變得困難。',
      '換成 Q43，大盲拿 KK 不會擋掉 QJs、Q9s、Q8s。對方配到 Q 以後還有機會跟注。連同前面 BTN 頂對減少的情況一起看，才比較容易理解大盲為什麼能在 Q43 打這麼多小注。'
    ],chart:chart('超對占兩家各自範圍多少？',()=>shares(low,(r,b)=>r.hand==='AA'||(r.hand==='KK'&&b[0]==='Q')),
      'BTN 翻前也留了 AA、KK，只是平跟範圍比大盲加到 6bb 的範圍寬得多。')},
    {title:'大盲少打的那部分，換誰收費？',paragraphs:[
      'K43 上，大盲過牌之後，輪到 BTN 時約有 84% 會打。換到 Q43，大盲過牌以後，BTN 也有約 64% 會下注。',
      '還要乘回大盲有多常過牌。一百次 K43，約有 62 次換 BTN 先打。一百次 Q43，只有約 18 次。雙方過牌的比例反而很接近，分別約 12% 和 10%。',
      '所以在 K43 上，大盲雖然較少先打，這一輪還是很常有錢進到底池。至於 BTN 拿 K6s，別因為頂對踢腳小就先把它放到最弱的那一端，先看對方還剩哪些 K，再看哪些轉牌能多給自己一條路。'
    ],chart:chart('每百局翻到這張牌，最先下注的是哪一家？',()=>firstBets(low),
      '使用兩家整個範圍的行動。指定 AA 或 K6s 以後，對方的行動比例還會受阻擋效應影響。')}
  ],
  rule:'頂對的踢腳值多少，先看對手有沒有帶進那些剛好被自己壓住的頂對。如果這些牌很少，再比兩種踢腳落後時各能靠什麼追上。',
  transfer:'K♠️5♠️ 對 KK 的順子機會比 K♠️6♠️ 還多。換成大盲整個加注範圍，還能再多贏一點嗎？',
  resolution:'兩手幾乎一樣。K♠️5♠️ 約 68.14%，K♠️6♠️ 約 68.26%。只看對手剛好有暗三條，能看清楚後門順子的差別。碰到其他牌，順子的 outs 和被自己擋掉的組合都會跟著變。'
});

const early=bbPot(20,'UTG+1','broad'),late=bbPot(20,'BTN','broad');
// The paired examples arrive in different orders and with different suits.
// Preserve each reported board, but always compare AK9 before AT9 here.
const sameRanks=m=>['AK9','AT9'].map(label=>boards(m).find(r=>r.label===label));
const jackTen='JsTs';

const secondPair=reraiseLesson('bb-second-pair',late,'JTs',{
  seat:'BB',also:[early],tags:['UTG+1','多高張','中對','兩對','卡順'],
  focusByNode:{[caller(late)]:'KJo',[caller(early)]:'KQo'},
  title:'從 AK9 換到 AT9，為什麼大盲對前位少打，對 BTN 卻多打？',
  lead:{board:'AdKh9h',hero:'BB'},holding:'JsTs',
  intro:'20bb，BTN 開到 2bb，小盲棄牌。大盲拿 J♠️T♠️ 加到 6bb，BTN 跟。翻牌 A🔷K❤️9❤️。接著把 K❤️ 換成 T❤️，變成 A🔷T❤️9❤️。',
  question:'拿 JT，當然比較喜歡後面這張。可是大盲拿 AA、KK 加注的組合那麼多，整體會不會還是更想打 AK9？',
  feedback:'先用 UTG+1 開池的兩張翻牌當對照。數到兩對以上，兩種位置看起來都比較適合打 AK9。接著往下看中對，再數還剩多少連一對都沒有的牌。',
  sections:[
    {title:'同樣開到 2bb 再跟到 6bb，下注方向反過來了',paragraphs:[
      'UTG+1 開池的例子，翻牌是 A❤️K🔷9❤️ 和 A❤️T🔷9❤️。前一張大盲打七成多，換成 T 以後，只打兩成多。',
      'BTN 開池，大盲在 A🔷K❤️9❤️ 只打四成多。換成 A🔷T❤️9❤️，卻打到八成多。兩個底池都是 13.5bb，身後都還有 14bb。',
      '注意一下花色。前位這組有 A❤️，BTN 這組是 A🔷。可以分別看兩個位置裡換一張 K 或 T 的變化。等一下再固定大盲的一手牌，另外檢查紅心放在哪裡有多少影響。'
    ],chart:chart('大盲先行，在兩個位置各打多少？',()=>[early,late].flatMap(m=>sameRanks(m).map(r=>[
      '對 '+m.opener+' '+r.label,r.bet
    ])),'大盲加到 6bb 的部分占對 UTG+1 的約 2%、對 BTN 的約 3%。大盲翻前直接推的牌不在這裡。')},
    {title:'只看 AK9，大盲兩次都多出約 16% 的強牌',paragraphs:[
      '這張翻牌很容易看出大盲的好處。AA 和 KK 都有機會翻成暗三條，AK 可以做成頂兩對。就算對手拿 K9 跟進來，翻到底兩對也很容易跟注。',
      '對 UTG+1，大盲的兩對以上約 29%，對手約 13%。換成對 BTN，大盲約 25%，對手剩約 8%。連兩家的比例差距都很接近。',
      '可是下注頻率一邊七成多，一邊四成多。接著換個問題。大盲有這些大牌的同時，還要帶著多少中等牌力或什麼都沒中的牌一起打？'
    ],chart:chart('AK9 上，兩對以上占兩家各自範圍多少？',()=>[early,late].flatMap(m=>{
      const [r]=sameRanks(m);
      return ['BB',m.opener].map(p=>[p==='BB'?'BB 對 '+m.opener:p,
        portion(range(m,p,r.board),x=>x.category>=2)]);
    }),'按翻前到達的組合數加權，先不指定大盲手上拿哪一手。')},
    {title:'先找一批會在 AK9 上配到中對的牌',paragraphs:[
      'UTG+1 拿 KQo，開池後遇到大盲 6bb，十二組只有 22.5% 跟注，加起來 2.7 組。拿 KJo 開池，這次一組都不跟。',
      'BTN 卻有約 10.56 組 KQo 和 7.32 組 KJo 跟進來。這裡要先扣掉翻前沒有開到 2bb 的組合。像 KJo，先有約 8.81 組開到 2bb，碰到 6bb 再跟大約 83%，最後才是 7.32 組。',
      '還有前面看過的 K6s。BTN 連這手都有 73% 平跟，K7s 和 K8s 更是全部跟注。輪到大盲，KJo、KTo、K9o 面對 BTN 都只平跟 2bb，反而沒有加到 6bb。'
    ],chart:chart('誰拿 KQo 和 KJo 跟到 6bb？',()=>[early,late].flatMap(m=>['KQo','KJo'].map(h=>[
      m.opener+' '+h,handCombos(caller(m),h,'C')
    ])),'這裡先看翻前，還沒有扣掉公共牌上的 K。','call',' 組')},
    {title:'大盲拿來加注的那些 T 呢？',paragraphs:[
      '遇到 UTG+1，大盲拿 JTs 主要直接推，約 12% 會加到 6bb。換成 BTN 開池，JTs 加到 6bb 的部分提高到 74%。大盲還有些 T5o、T6o，也會拿來加到 6bb。',
      '因此在 AK9 上，BTN 有將近兩成中對，大盲只有不到 2%。換成 AT9，反而是大盲的中對多一些。剛才的 JT、T6、T5 都在這裡。',
      '再回頭看 UTG+1 那組 AK9。這次大盲的 K7o、K6o、K5o 都有少量加到 6bb，合起來大盲有約 13% 中對，跟對手差不多。剛才那個很大的落差只出現在對 BTN 時。'
    ],chart:chart('BTN 跟注的這一組，只數剛好中對',()=>shares(late,(r,b)=>r.category===1&&r.hand.includes(b[2])),
      'AK9 數的是一對 K，AT9 數的是一對 T。兩對、暗三條和口袋對都放在旁邊。')},
    {title:'換成 T，兩邊沒配到對的比例也交換了',paragraphs:[
      'AK9 上，BTN 常常有 K。大盲雖然有更多兩對以上，卻還有約 42% 連一對都沒有。BTN 這一段只有約 16%。',
      'AT9 上，大盲剩約 25% 沒配到對，BTN 卻增加到三成。像 KQ、KJ，原本都是中對，現在手上只剩高張加一張卡順。',
      '這時大盲拿 JT，有些牌可以向它們收費，也有些牌則希望它們現在棄牌。這和自己只有 J high，想讓對手一對 K 棄牌，是兩個很不同的情況。'
    ],chart:chart('同樣對 BTN，兩家的高牌各占多少？',()=>shares(late,r=>r.category===0),
      '高牌裡面還會有順子和同花聽牌，不能把這些組合全部當成對手會棄掉的牌。')},
    {title:'讓 BTN 拿 K♠️Q☘️，會給 JT 多少壓力？',paragraphs:[
      '大盲拿 J♠️T♠️。AK9 上只是一張卡順，還有一張 Q 在 BTN 手上。來一張 J 或 T 都追不過一對 K，直接攤牌只有約 14% 權益。',
      '換到 AT9，大盲現在領先，但對手來 K 或 Q 可以配到更大的一對，來 J 更能做最大順子。自己雖然拿到中對，仍然有理由讓 KQ 為下張牌跟注。',
      '再把對手換成 K♠️6♠️。它在 AK9 上依然領先。到了 AT9，來一張 6 都還不夠，JT 已經有約 88% 權益。這兩手原先都是一對 K，現在繼續打的條件差很多。',
      'K♠️T☘️ 是個例外。AK9 用 K 中第二對，AT9 改用 T 中第二對。BTN 翻前約有 5.64 組 KTo 跟到 6bb，兩張翻牌各拿掉四分之一，還有約 4.23 組。把 K 換成 T，這批 Kx 並沒有跟 KQ 一起掉回高牌。'
    ],chart:chart('大盲拿 J♠️T♠️，對上兩種 K 的攤牌權益',()=>['KsQc','Ks6s'].flatMap(h=>sameRanks(late).map(r=>[
      r.label+' 對 '+boardText(h),showdown(r.board,jackTen,h)
    ])),'各算完 990 種轉河牌。這兩手 BTN 底牌在兩張翻牌都可以出現。')},
    {title:'把紅心從 K 和 T 挪回 A，剛才的差距還在嗎？',paragraphs:[
      '只看大盲的 J♠️T♠️。先跟 BTN 完整的平跟範圍比，AK9 約有 25% 權益，AT9 約有 51%。',
      '把 BTN 的翻前權重固定，改發前面 UTG+1 遇到的 A❤️K🔷9❤️ 和 A❤️T🔷9❤️。兩張牌上，JT 的權益都只改變不到 0.1%。',
      '所以光是這手黑桃 JT，中對的變化在兩種配色都看得到。換成手裡有紅心的牌，或想判斷整個範圍的下注頻率會變多少，還得看對手面對不同尺寸的實際回應。'
    ],chart:chart('保留 BTN 跟注範圍，改用前位那一組公共牌',()=>[late,early].flatMap(m=>sameRanks(m).map(r=>[
      r.label+(m===late?' A🔷':' A❤️'),equity(late,'BTN',r.board,jackTen)
    ])),'後兩列是換公共牌算權益的對照。兩組實際的下注頻率仍然要回到各自的報表看。')},
    {title:'大盲少打的那張，BTN 比較容易拿到機會',paragraphs:[
      '對 BTN 的 AK9，大盲約打 44%。剩下的牌過牌，BTN 輪到時約 67% 會打。換成 AT9，大盲約打 84%，BTN 輪到時約 64% 會打。',
      '看起來 BTN 兩次都常常願意下注。但把大盲的過牌率乘回去，整體有機會看到 BTN 先打的局，從一百局約 37 次降到約 10 次。',
      '回到一開始那個問題。兩張牌面要比較誰更適合下注，可以先數最強的牌。碰到兩對以上的優勢很像，卻走出不同方向時，再往下問，誰拿著一大批中對，誰還要帶著沒配到對的牌打？'
    ],chart:chart('對 BTN，每一百次翻牌，誰先下注？',()=>firstBets(late),
      '圖上都是整個範圍，沒有指定 J♠️T♠️ 本身要下注幾次。')}
  ],
  rule:'先看兩家各有多少強牌，再把中對和高牌拆開。換掉公共牌中間那張時，想一下哪幾手翻前跟得最多的牌剛好一起降級。',
  transfer:'BTN 拿 K♠️T☘️ 跟到 6bb。跟前面那手 KQ 一樣，從 AK9 換到 AT9 就只剩高牌了嗎？',
  resolution:'KTo 在這裡很特別。AK9 用 K 配到中對，AT9 卻能改用 T 配到中對。BTN 翻前約跟 5.64 組 KTo，兩張翻牌都會擋掉其中四分之一，留下約 4.23 組。'
});

export const bbShort=[smallKicker,secondPair];
