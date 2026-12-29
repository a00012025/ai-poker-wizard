import {comparison} from '../../lesson-comparison.js';
import nodes from '../../data.js';
import {boardText} from '../../notation.js';
import {fixedReply} from '../../content/turn/turn-responses.js';
import {evidence} from './evidence.js';

const unit='core-mixed-flop';
const ace='f80-co-btn-Ad6s2h';
const seven='f80-co-btn-7d6c5c';
const second=ace+'-9c';
const later=ace+'-X-X-9c';
const afterRaise=second+'-B-vs-R26p5';
const aceDeep='f100-co-btn-Ad6s2h';
const secondDeep=aceDeep+'-vs-R4p45-C-9c';
const facingDeep=secondDeep+'-vs-R5p35';
const laterDeep=aceDeep+'-X-X-9c';
const depths=['80bb','100bb'];
const club=seven+'-9c';
const free=seven+'-X-X-9c';
const deepSeven='f100-co-btn-7d6c5c';
const deepWet=deepSeven+'-vs-R11p1';
const deepClub=deepWet+'-C-9c';
const deepFree=deepSeven+'-X-X-9c';
const tens={
  id:'turn-trap',unit,sources:['turn-punt','street-line-four-draw','street-line-four-kings'],
  title:'4bet pot 連打兩次十分之一池，80bb 和 100bb 都用 99 加注、AA 跟注嗎？',
  focus:'AA',holding:'AsAh',
  intro:'80bb，CO 開到 2.3bb，BTN 3bet 到 8bb，CO 4bet 到 21bb，BTN 跟。翻牌 A🔷6♠️2❤️，CO 打 4.45bb，BTN 跟。轉 9☘️，CO 再打 5.35bb 進 53.4bb。BTN 有約四分之一加到 26.5bb。先看哪些暗三條想加注、哪些小對子會拿來詐唬，再讓兩家各多 20bb，看看誰的決定最容易改變。',
  sections:[
    {title:'拿 AA 再慢打一街，還來得及打光嗎？',paragraphs:[
      'BTN 直接跟 5.35bb，河牌底池 64.1bb，兩家各剩 49.2bb。只需要再打約 77% 就能全下。如果現在加到 26.5bb，被跟後底池 106.4bb，剩下 28.05bb，河牌只要打約 26%。',
      '兩種打法都能讓籌碼打光。差別在於 BTN 加注時，CO 得在轉牌就決定願不願意多跟 21.15bb。BTN 拿 A♠️A❤️，桌面還有 A🔷，對手只剩一張 A 可以搭配 K 或 Q。CO 的 AKs 有 68%、AKo 有 65% 在轉牌直接打半池，現在遇到 5.35bb，可以繼續拿頂對跟大加注的組合就更少。',
      '拿 9❤️9🔷 或 6🔷6☘️，三張 A 都留在對方可能的手牌裡。轉牌加到 26.5bb，除了跟注，CO 還會直接推回來。拿 AKs、AKo 只打 5.35bb 的那一部分，現在都有約 95% 會全下。難怪 BTN 的 99 和 66 都約 98% 加注，A♠️A❤️ 卻有約 99% 平跟。',
    ],chart:evidence('turn-trap',3,'BTN 面對 5.35bb，三種暗三條加到 26.5bb 的頻率','暗三條都很強。慢打的好處取決於手上拿走多少可以跟兩次的頂對。',1),
    range:{label:'CO 再打十分之一池，BTN 的 AA、99、66、AKs 和小對子',ids:[second,second+'-B'],labels:['CO 第二槍','BTN 防守'],hand:'AA',index:1,after:2}},
    {title:'55 和 77 都有九成七以上加注，對手卻更常遇到 77',explains:['turn-punt'],paragraphs:[
      '拿到 55，BTN 約 98% 加到 26.5bb。77 也約 97%。不過翻前能用這手牌 3bet 再跟 4bet 的機會不同，還要乘上翻牌跟注的頻率。轉牌加注裡的 55 加總約 0.20 組，77 卻有約 0.82 組。',
      '再看 88。雖然只用約 29% 加注，卻能貢獻約 0.49 組，還是比 55 多。這手牌跟注比加注多賺約 0.34bb，跟它仍有部分加注的結果不完全一致，可能有收斂誤差。不能只看哪個動作有出現，就認為每次都能獲利。',
    ],chart:evidence('turn-punt',1,'同樣加到 26.5bb，三種小對子各有幾組？','同時考慮這手牌在翻前和翻牌的打法，才看得出 CO 最常碰到哪一類詐唬。')},
    {title:'55 能打掉多少口袋對，為什麼 KK 比 JJ 更常棄牌？',paragraphs:[
      'CO 打出 5.35bb 的 KK 有 1.14 組，QQ 有 1.65 組。面對加注，KK 棄牌約 54%，QQ 只棄 28%。乘回去，光是這兩手，55 就能打掉約 0.61 組 KK 和 0.46 組 QQ。',
      '把 JJ 也放進來，這手只棄 25%。對上 55、77 或 88，三手大對子都只怕對方在河牌中暗三條。要分出誰更適合抓詐，可以先看自己擋掉哪些牌。',
      'BTN 加到 26.5bb 的牌裡，AJ 約有 1.95 組，AK 只剩約 0.70 組。CO 拿 J❤️J🔷，AJ 減到 0.93 組。換拿 K❤️K🔷，只能把 AK 從 0.70 組減到 0.45 組。對這次加注，前者有 32.7% 勝率，後者有 31.1%。不過兩手跟注的 EV 都略高於棄牌，頻率也可能受收斂程度影響，不需要照這個差距去調整每一組花色。',
      '最後回到 BTN。拿 5♠️5🔷 加注，CO 有 29.2% 棄牌。換拿 8♠️8🔷，會擋掉更多原本要下注再棄牌的 88，CO 只棄 28.1%。乍看只差一點，但對方一棄牌，我們就拿到 58.75bb。被跟注時，這兩組牌卻都只剩約 3.4% 勝率。',
    ],range:{label:'BTN 加到 26.5bb，CO 的口袋對和頂對怎麼防守？',ids:[afterRaise],labels:['CO 面對加注'],hand:'KK',after:0},
    comparison:comparison('扣掉 BTN 的兩張牌，CO 面對加注有多常繼續？',['BTN','棄牌','跟注','全下'],()=>
      ['AsAh','9h9d','6d6c','5s5d','7s7d','8s8d'].map(h=>{
        const {fold,call,raise}=fixedReply(afterRaise,h);
        return [boardText(h),[fold.share,call.share,raise.share]];
      }),'看前三列就知道 AA 為什麼想慢打。CO 拿到願意跟注或全下的牌少了很多。後三列則能看出，拿 55 詐唬比拿 88 更容易讓對方棄牌。',{after:3,columnColors:['fold','call','jam']})},
    {title:'多給兩家 20bb，AA 還能慢打嗎？',paragraphs:[
      '100bb，前面每一注都一樣。BTN 跟完 5.35bb，河牌還有 69.2bb，略多於底池的 64.1bb。推下去要對手跟一個超池，AA 仍有 99% 只跟。原因可以從反面想。手上拿走兩張 A，現在就加注，也很難多找到願意跟的頂對。',
      '再看 99。加到 26.5bb 的頻率從約 97% 降到 85%，看起來也更想慢打。把另外 15% 加到 40.6bb 算回來，幾乎每次都加注。打到 40.6bb 被跟，河牌只剩 33.95bb，剛好又是底池的四分之一左右。',
      '真正增加跟注的是 77，從不到 3% 變成 21%。55 還是幾乎每次加注。比較碼量時，先把同一手牌所有加注尺寸加起來，才分得清是換了尺寸，還是改打跟注。',
    ],comparison:comparison('BTN 面對 5.35bb，合計所有尺寸有多常加注？',['手牌',...depths],()=>
      ['AA','99','66','55','77','88'].map(h=>[h,[second+'-B',facingDeep].map(id=>{
        const n=nodes[id];
        return n.actions.reduce((sum,a,i)=>sum+(a.code.startsWith('R')?n.hands[h].freq[i]:0),0);
      })]),'換成 100bb，99 和 66 都會加到 40.6bb。只比較 26.5bb 會低估它們的加注率。',{after:1}),
    range:{label:'100bb，換兩邊拿 99，看 CO 打多大、BTN 加多少',ids:[secondDeep,facingDeep],labels:['CO 第二槍','BTN 防守'],hand:'99',index:1,after:2}},
    {title:'BTN 拿 AKs 加注是為了拿價值，換成 CO 拿 AKs 還要推嗎？',paragraphs:[
      '先讓 BTN 拿 AKs。面對翻前 21bb 的 4bet，80bb 約 49% 跟注，100bb 卻幾乎每次都跟。雖然到了翻牌，100bb 更常直接加注，跟完 4.45bb 到轉牌仍有約 1.07 組 AKs，多於 80bb 的 0.71 組。看到第二次小注，兩桌都幾乎每次加注。',
      'BTN 加到 26.5bb，誰願意多跟 21.15bb？CO 拿 AJo、ATo，80bb 約九成跟注，100bb 甚至超過 97%。這兩手就是 BTN 拿 AKs 加注最希望遇到的牌。',
      '換 CO 拿 AKs，打了 5.35bb 又被加到 26.5bb。80bb 的 CO 約 96% 推回去，100bb 只推 42%。如果 CO 推，BTN 要補的金額從 28.05bb 變成 48.05bb，跟注需要的勝率從 17% 升到 24%。CO 想向較弱的 Ax 拿價值，得考慮對手還願不願意一次跟這麼多。',
      '100bb 的 AKs 跟注和全下只差約 0.06bb。實戰不需要硬背比例。先算清楚推完要對手再補多少，才知道跟注、讓對手帶著詐唬看到河牌有多大吸引力。',
    ],comparison:comparison('BTN 加到 26.5bb，CO 拿哪些頂對跟注？',['手牌',...depths],()=>
      ['ATo','AJo','AKs'].map(h=>[h,[afterRaise,facingDeep+'-vs-R26p5'].map(id=>
        nodes[id].hands[h].freq[nodes[id].actions.findIndex(a=>a.code==='C')]),'call']),
      '三手都幾乎不棄牌。AKs 在 80bb 的跟注率很低，因為大多直接全下。',{after:1}),
    range:{label:'固定 BTN 加到 26.5bb，比較 CO 拿 AKs 的跟注和全下',ids:[afterRaise,facingDeep+'-vs-R26p5'],labels:depths,hand:'AKs',after:2}},
    {title:'如果第一注留到轉牌，87 和 TT 有一樣多 equity，跟注價值卻差 11bb',paragraphs:[
      '回到 80bb，翻牌雙過，轉牌 CO 打 4.45bb 進 44.5bb。BTN 拿 8🔷7🔷 和 T♠️T❤️，對這一注都有約 19% equity。跟注比棄牌，87 多賺約 11.81bb，TT 卻只多約 0.90bb。',
      '87 遇到 AK、KK、QQ 都有八張能做順子。TT 遇到這幾手，卻都只剩兩張 T 可以贏。要讓 TT 的平均 equity 也有 19%，必須靠一批它現在就領先的高牌。',
      '跟注後底池 53.4bb，兩家還有 54.55bb。87 一旦補順，有機會向頂對再拿一池。TT 卻常得在河牌判斷對手有沒有足夠的詐唬，未必看得到攤牌。兩種勝率的來源，正好對應到河牌籌碼對自己的幫助有多大。',
      '到了 100bb，兩手仍有約 20% equity，跟注分別多賺 12.97bb 和 0.95bb。兩桌 CO 在翻牌都只有約 1% 到 2% 過牌。這條線很少遇到，值得帶到其他牌局的，是比較兩手牌在河牌靠什麼贏、贏的時候還能不能再拿價值。',
    ],range:{label:'翻牌雙過，CO 打 4.45bb，換到 BTN 對照 87s 和 TT',ids:[later,later+'-vs-R4p45',laterDeep,laterDeep+'-vs-R4p45'],labels:['80bb CO','80bb BTN','100bb CO','100bb BTN'],hand:'87s',handsBySpot:['AKs','87s','AKs','87s'],index:1,after:0}},
    {title:'CO 在轉牌過牌，KK 碰到半池，要看 BTN 手上的 9',paragraphs:[
      '80bb，CO 拿 K♠️K🔷，翻牌打過 4.45bb 被跟，轉牌過牌，遇到 26.7bb。對方有 9 的牌裡，約 92% 是 99。換翻牌雙過，轉牌過牌遇到 22.25bb，帶 9 的牌只剩約 42% 是 99，多出來一大批一對 9。',
      '翻牌打過的那桌，跟注少賺約 0.19bb。雙過那桌，跟注多賺約 0.47bb。但如果把手裡的 K🔷 換成 K❤️，兩桌跟注又都比棄牌好。這裡適合先記住對手哪些 9 能到轉牌，花色造成的小幅差距放在其次。',
    ],range:{label:'CO 轉牌過牌，對照 BTN 的半池與 CO 拿 KK 的防守',ids:[later+'-X',later+'-X-vs-R22p25',second+'-X',second+'-X-vs-R26p7'],labels:['雙過後 BTN','CO 面對 22.25bb','翻牌跟注後 BTN','CO 面對 26.7bb'],hand:'KK',index:1,after:1},
    chart:evidence('street-line-four-kings',1,'CO 固定拿 K♠️K🔷，BTN 打半池的範圍裡還有多少 9？','99 已經算在帶 9 的牌裡。先從帶 9 的比例扣掉 99，才看得出多了多少其他 9x。')},
    {title:'100bb，多了哪些會打半池的一對 9？',paragraphs:[
      '固定 CO 還是 K♠️K🔷。翻牌雙過，轉牌 BTN 打半池，帶 9 的牌裡約 40% 是 99，跟 80bb 很接近。但翻牌跟過一注那桌，這個比例從 92% 降到 46%。',
      '看 BTN 的 98s。翻牌跟注，轉牌輪到它打半池，頻率從不到 3% 升到 42%。這手有一對，下注是要向 88 拿價值嗎？100bb 的 CO 過牌以後，面對半池幾乎每次棄掉 88，卻也棄掉約九成的 TT、四成的 KK。98s 在這裡更像是拿來詐唬的牌。',
      '所以看到半池下注裡多了弱牌，先確認這些牌是怎麼進來的。這裡兩桌的 98s 都會跟到轉牌，差在 100bb 多了不少原本會過牌、現在願意下注的一對。',
    ],range:{label:'100bb，BTN 拿 98s 打半池，換 CO 拿 TT 或 KK 要怎麼防守？',ids:[laterDeep+'-X',laterDeep+'-X-vs-R22p25',secondDeep+'-X',secondDeep+'-X-vs-R26p7'],labels:['雙過後 BTN','CO 面對 22.25bb','跟注後 BTN','CO 面對 26.7bb'],hand:'KK',index:2,after:1}},
  ],
  rule:'4bet pot 連打小注，先算連跟兩次以後，河牌要用多大的下注才能打光。接著找出哪些頂對願意跟加注。AK 能向 AJ、AT 拿價值，AA 卻擋住更多可以跟注的頂對，反而常慢打。反過來面對加注，別把每次都加注的 55 當成六組，先把翻前能進 4bet pot 的比例算進去。',
};

const queens={
  id:'core-mixed-club-ten',unit,
  sources:['four-turn-queens','seated-turn-ace-queen','seated-turn-queen-nine','turn-price-seats-club-rank'],
  title:'CO 對 BTN 的 4bet pot，80bb 和 100bb 的超對在 765 上能打多大？',
  focus:'TT',holding:'ThTd',
  intro:'80bb，CO 開到 2.3bb，BTN 3bet 到 8bb，CO 加到 21bb，BTN 跟。翻牌 7🔷6☘️5☘️，CO 打 11.1bb 進 44.5bb。先看 BTN 有哪些超對想在翻牌直接推。轉 9☘️，拿 QQ 能向哪些牌收費？兩家各多 20bb，四分之一池還是一樣大，遇到全下要補的籌碼就差很多。',
  sections:[
    {title:'99 比 QQ 更常在翻牌推，TT 要看梅花在哪裡',paragraphs:[
      '面對這個四分之一池，BTN 拿 99 約 87% 直接推 59bb，TT 約 55%，JJ 約 7%，QQ 幾乎不推。99 怕 T、J、Q、K、A 這幾張高牌，QQ 卻不怕對方的 JT 中一對。愈容易被免費反超的超對，愈有提早打光的需求。',
      '但還有 88 這個例外。它也是超對，自己卻能用 4 或 9 補成順子，只約 34% 推。除了保護自己現在領先的牌，還要算跟注之後多一張牌對自己有沒有幫助。',
      '比較 T❤️T🔷 和 T❤️T☘️。前者約 19% 推，後者升到 93%。換到 CO，面對 BTN 整個全下範圍，A❤️T🔷 幾乎全棄，A❤️T☘️ 卻幾乎每次跟。回到 BTN，拿走 T🔷 會擋到對方願意棄的牌，拿走 T☘️ 則擋到對方願意跟的牌。整體棄牌率從約 25% 增到 26%，被跟的 equity 也從 42% 升到 44%。',
    ],chart:evidence('core-mixed-club-ten',4,'BTN 面對 11.1bb，同一手口袋對換成一張梅花，直接推多少？','88 到 TT 的反應不完全一樣。TT 有沒有梅花的差距最大。',1),
    range:{label:'翻牌 BTN 回應，先從 88 一路看到 QQ',ids:[seven+'-B'],labels:['翻牌防守'],hand:'TT',after:2}},
    {title:'轉 9☘️，CO 過牌，QQ 能向哪些牌拿價值？',paragraphs:[
      'BTN 拿 Q♠️Q❤️ 和 Q❤️Q☘️，翻牌都跟。轉牌底池 66.7bb，還有 47.9bb。CO 過牌後，沒梅花的 QQ 幾乎每次推，帶 Q☘️ 卻約 99% 打 16.7bb。',
      '固定 BTN 拿 Q♠️Q❤️，CO 過牌的牌裡約 31% 是沒成花的 AK。對 A♠️K❤️，Q♠️Q❤️ 有約 82% equity，對 A♠️K☘️ 卻降到約 65%。多發一張牌，讓沒梅花的 QQ 要躲 A、K，也可能得躲整門梅花。',
      '換成 Q❤️Q☘️，先看打 16.7bb 會有哪些較弱的牌跟。CO 拿 T9s 每次都跟，K9s 也有約 39% 跟注。扣掉這兩張 Q，CO 只有約 20% 會跟，但 QQ 對這批跟注有約 60% equity。四分之一池就能向頂對拿價值。',
      '更常碰到的是 CO 約 43% 過牌全下。BTN 還要補 31.2bb，跟完底池 162.5bb，只要約 19% 勝率。Q❤️Q☘️ 面對全下有約 41% equity。撞到不帶梅花的 AA、KK，還能靠第四張梅花反超。這一注能向一對收費，被推也能跟，打 16.7bb 比過牌多賺約 0.61bb，直接推卻少賺約 0.19bb。',
    ],range:{label:'CO 過牌，先看 BTN 的 QQ，再看 CO 的 T9s、K9s 怎麼防守',ids:[club+'-X',club+'-X-vs-R16p7'],labels:['BTN 下注','CO 面對 16.7bb'],hand:'QQ',after:0},
    chart:evidence('four-turn-queens',3,'兩手 QQ 打 16.7bb 或直接全下，跟過牌比差多少？','先在同一手牌裡比較，才能看出 Q☘️ 讓哪個選擇變得比較有吸引力。',1)},
    {title:'各多 20bb，沒梅花的 QQ 從直接推改成過牌',paragraphs:[
      '把翻前的 2.3bb、8bb、21bb 固定，換成 100bb。CO 翻牌打 11.1bb 的頻率從 39% 降到 7%，最常過牌。只看打了 11.1bb 的情況，BTN 拿 TT 從約 29% 跟注增加到 54%，99 從約 8% 跟注增加到 30%。底池一樣大，翻牌多留了一批超對看轉牌。',
      'CO 轉牌過牌。BTN 剩 67.9bb，幾乎等於整個底池。Q♠️Q❤️ 約 74% 過牌，Q❤️Q☘️ 仍有 94% 打 16.7bb。現在 CO 拿 K9s 約 96% 跟注，TT 約 91% 跟注，T9s 每次都跟。但 KK 的跟注也從約 10% 升到 75%。扣掉 Q❤️Q☘️，CO 跟注的機會增至約 56%，QQ 對這批跟注的 equity 卻降到約 54%。',
      '只要 CO 改成過牌全下，BTN 要補 51.2bb，跟完底池 202.5bb，門檻約 25.3%。拿 Q❤️Q☘️ 對全下還有約 33% equity，換成 Q♠️Q❤️ 只剩約 24%。兩手都能向頂對拿價值，打完這一注能不能跟注全下，卻只差一張梅花。',
    ],range:{label:'100bb 翻牌防守與轉牌下注，換到 CO 比較 K9s、KK 會不會跟 16.7bb',ids:[deepWet,deepClub+'-X',deepClub+'-X-vs-R16p7'],labels:['翻牌 BTN','轉牌 BTN','轉牌 CO 防守'],hand:'QQ',handsBySpot:['TT','QQ','K9s'],index:1,after:1}},
    {title:'翻牌雙過，輪流把 AA 換到兩家手上',paragraphs:[
      '一樣是 9☘️，翻牌雙過後，CO 在 A🔷6♠️2❤️ 約 82% 延遲 c-bet，換成 7🔷6☘️5☘️ 只剩 20%。先看 CO 自己打半池的情況。',
      '拿 A♠️A❤️，CO 有 84% 過牌，換 A♠️A☘️ 則有 39% 打 22.25bb。大梅花能讓自己少碰到一些同花，河牌如果再發一張梅花，也有機會反超順子。',
      '換 BTN 拿 AA 面對 22.25bb，沒梅花的 A♠️A❤️ 卻每次都推，A♠️A☘️ 則有 86% 只跟。現在 CO 已經投入半池，BTN 拿沒梅花的 AA 推回去，能讓只有一張梅花的聽牌多跟 36.75bb 才看得到河牌。',
      '100bb 仍然有人拿 AA 推，但 A♠️A❤️ 只剩約 31% 全下，69% 跟注。現在推回去，CO 還要再補 56.75bb。換 A♠️A☘️，BTN 幾乎每次都跟。兩桌都是沒梅花的 AA 比較願意推，但後手加深，直接推的比例就有很大的差別。',
    ],range:{label:'翻牌雙過，CO 打半池，兩家各多 20bb 會怎麼調整 AA？',ids:[free,free+'-vs-R22p25',deepFree,deepFree+'-vs-R22p25'],labels:['80bb CO','80bb BTN','100bb CO','100bb BTN'],hand:'AA',after:1}},
    {title:'CO 再過牌，沒有梅花的 QQ 還想推嗎？',paragraphs:[
      '這次翻牌雙過，CO 轉牌再過，BTN 還有 59bb，底池才 44.5bb。要像剛才一樣拿超對直接推，這次得打超過一整個底池。',
      'Q♠️Q❤️ 有約 84% 跟著過，Q❤️Q☘️ 則約 86% 打 11.1bb。把兩手都放到 11.1bb 這個尺寸來看，被跟注時前者有 59% equity，後者接近 68%。遇到過牌加注，兩手依序剩下 33% 和 39%。留到河牌還能靠一張梅花反超，拿 QQ 打小注也比較不怕被加注。',
      '現在把 QQ 換到 CO 手裡，面對 BTN 的 11.1bb，Q♠️Q❤️ 約 98% 平跟，Q❤️Q☘️ 約 95% 直接推。輪到 CO 考慮過牌加注時，一樣可以先從有沒有大梅花來區分超對。',
      '100bb 的 CO 拿 Q♠️Q❤️ 也是約 98% 平跟。換成 Q❤️Q☘️ 還是幾乎每次加注，卻只剩 51% 推。另外約 34% 加到 33.1bb，14% 加到 47.8bb。只盯著全下率，很容易以為加深就要打得保守。把所有尺寸加起來，改變的是願意在這一街投入多少。',
    ],range:{label:'翻牌雙過，CO 轉牌再過，輪流把 QQ 放到兩家手上',ids:[free+'-X',free+'-X-vs-R11p1',deepFree+'-X',deepFree+'-X-vs-R11p1'],labels:['80bb BTN','80bb CO','100bb BTN','100bb CO'],hand:'QQ',after:0}},
    {title:'換到 CO，KJ 追同花時真正要比較的是 Q☘️',paragraphs:[
      '回到翻牌 CO 打 11.1bb 被跟、轉牌過牌的那一桌。CO 拿 K☘️J🔷，面對 BTN 的 16.7bb 跟注比棄牌多賺約 1.92bb。拿 K🔷J☘️ 卻少賺 0.47bb。對方常拿帶 Q☘️ 的 QQ 打這一注，Q☘️ 的點數剛好在 K 和 J 之間。',
      '對 Q♠️Q☘️，K☘️J🔷 有八張梅花、三張 K 能贏，另三張非梅花的 8 平分。K🔷J☘️ 補到同花還是輸，連 K☘️ 也不能算，剩下兩張 K 贏、三張 8 平分。前者能分到 12.5 份，後者只剩 3.5 份。',
      '換成對 A♠️A☘️，兩手同花都被壓制。評估高同花聽牌的差距，要先找到對手常常會下注、點數又在我們兩張牌中間的那一張梅花。',
    ],range:{label:'CO 過牌後面對 16.7bb，KJo 在不同花色下有不同選擇',ids:[club+'-X-vs-R16p7'],labels:['CO 防守'],hand:'KJo',after:0}},
    {title:'CO 也能直接推。拿 AQ，阻擋更多同花反而不急著打光',explains:['seated-turn-ace-queen'],paragraphs:[
      '轉牌 CO 約 28% 先推。A❤️Q☘️ 幾乎每次推，換成 A☘️Q❤️，對方已成花的機會從 7.4% 降到 3.3%，對方棄牌率也從 28% 升到 35%。拿 A☘️ 全下，兩個條件都變好。',
      '再把過牌的價值算回來。拿 Q☘️，推比過牌多約 0.02bb，拿 A☘️ 反而少約 0.06bb。最大的同花聽牌過牌也能保留很高的價值。沒有梅花的 A❤️Q🔷 直接推卻比過牌少約 6bb。實戰優先避開最後一種錯誤。',
    ],chart:evidence('seated-turn-ace-queen',4,'CO 拿 AQ，轉牌先推比過牌多賺幾 bb？','第一欄是翻牌雙過。其餘三欄固定翻牌打 11.1bb 被跟，再換不同花色。')},
    {title:'BTN 拿 Q9，跟到打平還差多少？',paragraphs:[
      'CO 推 47.9bb，跟完底池 162.5bb，門檻約 29.48%。BTN 拿 Q🔷9🔷，對全下只有約 29.35%。CO 約 68% 是超對，28% 還沒中對。這手頂對跟注比棄牌少約 0.21bb，頻率可能受收斂程度影響。',
      'K❤️9❤️ 拿走一張 K，CO 全下裡的 KK 變少，沒中對的牌增加到約 33%，跟注多賺 3.19bb。J🔷9🔷 跟注少賺 1.59bb。要記住這一批頂對的邊界，先問手裡的踢腳擋住超對，還是擋到自己想抓的詐唬。',
    ],range:{label:'CO 拿 KK 有多常全下？換到 BTN，Q9s 能不能跟？',ids:[club,club+'-B'],labels:['CO 選尺寸','BTN 回應'],hand:'Q9s',handsBySpot:['KK','Q9s'],index:1,after:1},
    chart:evidence('seated-turn-queen-nine',3,'BTN 拿頂對面對 CO 全下，跟注比棄牌多賺多少？','Q9 兩組都接近打平。K9 和 J9 的差距比較適合拿來記憶。')},
    {title:'100bb，CO 拿 A♠️A☘️ 打半池，還有誰願意多放籌碼？',paragraphs:[
      '回到 CO 翻牌打 11.1bb、BTN 跟注。轉 9☘️，CO 除了約 15% 直接推，另有約 11% 打 33.35bb。A♠️A☘️ 約 39% 打這個半池，沒梅花的 A♠️A❤️ 卻有約 91% 直接推。',
      '打半池，BTN 的 T9s 約 77% 跟，K9s 約 46% 跟。更有意思的是，BTN 拿 Q❤️Q☘️ 約 93% 主動推回來，換成 Q♠️Q❤️ 卻幾乎全棄。剛才說拿 Q☘️ 可以追同花，但對上這手 AA 就算來第四張梅花，還是 A☘️ 贏。',
      '固定 CO 拿 A♠️A☘️，打半池只有約 14% 被跟，卻有約 44% 遇到全下。對跟注有約 68% equity，對全下也還有約 46%。要補 34.55bb 爭 202.5bb，只要約 17% 勝率就能跟。手裡有最大梅花，除了能向頂對收費，還能讓帶 Q☘️ 的超對主動加注。',
    ],range:{label:'100bb，CO 用 AA 打 33.35bb，BTN 拿 QQ 和 T9s 各怎麼回應？',ids:[deepClub,deepClub+'-vs-R33p35'],labels:['CO 第二槍','BTN 對半池'],hand:'QQ',handsBySpot:['AA','QQ'],index:1,after:1}},
    {title:'到 100bb，Q9 的勝率變高，為什麼更常棄牌？',paragraphs:[
      'CO 在同樣 66.7bb 的底池，這次約 15% 推 67.9bb。跟注門檻從 29.48% 升到 33.53%。換回 Q🔷9🔷，對全下的勝率雖然從約 29% 升到 33.1%，仍然比門檻少了一點。跟注少賺 0.89bb，約 99% 棄牌。',
      '拿 K🔷9🔷 有約 33.9%，多賺 0.73bb，約 99% 跟注。這兩手差不到 1% 的勝率，跟注的結果卻差了約 1.62bb，因為打光的底池高達 202.5bb。實戰遇到更大的全下，就算覺得對方會拿更多沒中對的牌推，也要先算多出的勝率能不能補回多付的籌碼。',
    ],range:{label:'100bb 轉牌 CO 先行動，再看 BTN 的 K9s、Q9s 面對全下',ids:[deepClub,deepClub+'-vs-RAI'],labels:['CO 選尺寸','BTN 對全下'],hand:'Q9s',handsBySpot:['QQ','Q9s'],index:1,after:0}},
  ],
  rule:'4bet pot 的超對先看還怕幾張高牌，再看同花聽牌誰大。自己主動打，手上的花色會改變對方能跟的牌。後手愈深，還要多算一步，看看下注後遇到全下要補多少。面對下注時，先找對手常拿來下注的那一張梅花，確認自己補中真的能贏。',
};

export const cutoffFour=[tens,queens];
