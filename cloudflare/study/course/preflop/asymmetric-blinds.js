import {unit,grid,figure,distribution} from './evidence.js';
import {source} from '../review-tools.js';

const first={ 'BB 4bb':'ft-7972-UTG-SB-R2','BB 16bb':'ft-7965-UTG-SB-R2' };

const shortSmall={
  id:'moved-small-suited-ten',
  sources:'moved-small-sixteen moved-small-jack moved-small-fourteen moved-small-fifteen moved-small-jump',
  nodeIds:[first['BB 4bb']],focus:'ATs',holding:'AsTs',
  title:'小盲 11 到 20bb，開池者和大盲誰會改變你的 3bet？',
  intro:'八人桌，平均 20bb，只算 Chip EV。UTG 開到 2bb，接下來五家都棄牌。你在 SB 拿 A♠️T♠️，有 14bb。第一桌 UTG 有 50bb，BB 只剩 4bb，你每次都跟。第二桌 UTG 只剩 24bb，BB 有 16bb，現在每次都推。兩次對上 UTG，最多都輸 14bb，差在哪裡？',
  sections:[
    {title:'先看整體。ATs 不跟了，小盲卻多跟了 4%',paragraphs:[
      '第一桌 SB 約 7% 平跟、10% 推。第二桌約 11% 平跟、11% 推。新增的防守大多是跟注。ATs 剛好往反方向走，原本棄牌的 A2s、22 卻變成每次跟。',
      '要把這些變化帶到實戰，可以先分清楚兩件事。第一，已經有能力防守的 ATs，平跟還是推比較賺？第二，拿 A2s、22，補 1.5bb 有沒有比棄牌好？這兩個判斷各自要比較的 EV 不一樣。',
      '第一桌 A2s 平跟虧約 0.075bb，22 虧約 0.038bb。第二桌分別能賺約 0.071bb、0.176bb。再看第二桌的 22，推也能賺約 0.134bb。它有足夠的牌力繼續，仍然比較想用跟注的價格看下一步。',
    ],range:grid('固定 SB 14bb，先看 ATs，再找 A2s 和 22','ATs',first)},
    {title:'ATs 推的收益其實也降低了',paragraphs:[
      'UTG 開到 2bb 的頻率從 17.4% 變成 17.0%。兩邊的 AJo 和 AKo 都開，但 KTo 在第一桌開了約一半，第二桌全部棄牌。扣掉手上的 T，第一桌還有約 4.7 組 KTo。一起中 T 的時候，這些牌有機會跟注你的價值下注。',
      'BB 只有 4bb 時，頂多把開池加到 4bb。第二桌的 BB 卻有能力一次讓你面對 14bb 的決定。先跟注後，這兩個對手能施加的壓力不同。這次換了幾個位置的籌碼，不能把全部差距歸給大盲。',
      '看 ATs 的 EV。第一桌推約賺 0.98bb，第二桌降到 0.93bb。平跟卻從約 1.03bb 降到 0.90bb。第二桌之所以推得更多，關鍵是原本很賺的平跟少賺得更多。',
    ],range:grid('同樣 UTG 開到 2bb，哪一桌會開 KTo？','KTo',{'UTG 50bb':'as20-UTG','UTG 24bb':'f7965-UTG'}),
    chart:figure('moved-small-suited-ten',2,'兩桌都拿 ATs。正值是推比較賺，負值是平跟比較賺。',2)},
    {title:'改成 HJ 推到 16bb，先把自己贏不到的籌碼扣掉',paragraphs:[
      '第一桌的 HJ 有 24bb，第二桌有 50bb。兩桌身後最深的人都只剩 16bb。假設 HJ 推到 16bb，CO、BTN 棄牌。你只有 14bb，若 BB 也棄牌，兩次都只需再補 13.5bb 爭 30bb，打平需要 45% 勝率。多的 2bb 都會退給 HJ。',
      '兩桌 HJ 都玩約 25% 的牌，但直接推的頻率從約 2% 增加到接近 11%。拿 44，第二桌多了將近六組你很想遇到的 33。可是 55、66 和 77 也都推得更多。這樣跟注有比較好嗎？',
      '扣掉自己的兩張 4，HJ 推的牌從約 26 組增加到 136 組。55 以上的對子雖然從約三組增加到十六組，占全下範圍的比例卻幾乎沒變，分別是 11.9% 和 11.8%。碰到大對子的機會差不多，現在卻有約 4.4% 會遇到 33。只看單挑，44 的勝率從約 47.4% 提高到 50.1%。',
      '算進 BB 還能跟注，44 從只跟約 9% 變成每次都跟，跟注 EV 也從接近打平提高到約 0.70bb。KJo 則從約一半跟變成每次棄牌。扣掉自己的 K、J，第二桌的 KQo 和 AJo 各有九組會推，第一桌合計才約 1.4 組。這些牌正好會讓 KJo 中一對仍輸。',
    ],range:grid('HJ 的整體入池率接近，哪些牌會直接推？','33',{'第一桌':'as20-HJ','第二桌':'f7965-HJ'}),
    chart:figure('moved-small-sixteen',4,'完整跟注 EV 包含 BB 還能跟進來的情況。單挑的 45% 只是起點。',2)},
    {title:'拿 suited broadway，哪些變化值得記？',explains:['moved-small-jack'],paragraphs:[
      '換兩桌看 QJs。UTG 一樣開到 2bb，SB 有 11bb、BB 有 26bb 時幾乎只跟。SB 有 13bb、BB 有 18bb 時卻有 94% 推。兩次推和平跟的差距都不到 0.014bb。反而是 86s，第一桌跟注略賺，第二桌棄牌，兩桌推都比平跟少賺約 0.4bb。',
      '再把 BB 固定在 45bb，UTG+1 開到 2bb。自己有 15bb 時，ATs 和 KK 都推。自己有 20bb 時，ATs 約四分之三平跟，剩下的加到 5bb。KK 卻每次都加到 5bb。強牌有機會留下更弱的跟注，也還能讓對手再推。',
      '在 20bb 那桌，ATs 推比平跟低約 0.11bb。若只把原本 15bb 時的全下改成平跟，就會一起漏掉 KK 能用的加注。練習時把 suited broadway、弱同花牌和大對子分開比較，會比單記全下率更好用。',
    ],range:grid('BB 45bb，UTG+1 開池，SB 多 5bb 後 ATs 和 KK 怎麼打？','ATs',{'SB 15bb':'ft-7941-UTG+1-SB-R2','SB 20bb':'ft-7949-UTG+1-SB-R2'},1)},
    {title:'最後換成 HJ 只剩 15bb，誰還能棄牌？',explains:['moved-small-fourteen'],paragraphs:[
      '仍然是 SB 20bb、BB 45bb。HJ 開到 2bb，QJs 約 96% 會推。HJ 如果直接推 15bb，QJs 的跟注、再推、棄牌卻幾乎打平。HJ 的 QTo 每次開到 2bb，AJo 和 KQo 卻常常直接推。碰到的是兩段不同的牌，後一段也不可能被你打掉。',
      'HJ 先推，SB 再推 20bb，最後 5bb 只有 BB 能跟。BB 棄牌，這 5bb 退回來。BB 跟注，三家爭的主池有 46bb，另外 10bb 只比較 SB 和 BB。拿 QJs，贏過 BB 即使輸給 HJ，也有機會拿回這 10bb。',
      '同樣的道理，另一桌 13bb 的 SB 拿 A4s，面對 14bb 的 HJ 最小加注，每次都推。HJ 自己先推，SB 跟注卻虧約 0.20bb。先看能讓哪些人棄牌，再看誰還能跟到多少，才知道同一手牌要比較哪幾個選項。',
    ],range:grid('HJ 15bb，固定 SB 20bb，看 QJs、JTs 和 44','QJs',{'HJ 開到 2bb':'ft-7949-HJ-SB-R2','HJ 直接推':'ft-7949-HJ-SB-RAI'}),
    potStudy:source('moved-small-jump').sections[3].potStudy},
  ],
  rule:'面對最小加注，先查平跟能留下哪些弱牌、大盲最多能再加到多少。面對全下，先算自己能贏的主池，再拆開對手全下裡的小對子和大牌。兩桌一樣能打 14bb，這兩段範圍卻可能讓 44 和 KJo 做相反的調整。',
};


const lateHands={
  id:'moved-small-king-ten',
  sources:'moved-small-eight moved-small-connector moved-small-wheel moved-small-queen-ten',
  nodeIds:['ft-8003-CO-SB-R2'],focus:'KTs',holding:'KsTs',
  title:'小盲對後位開池，先把會直接推的牌從 2bb 範圍裡拿掉',
  intro:'CO 開到 2bb，BTN 棄牌，你在小盲拿 K♠️T♠️。第一桌 CO 有 17bb，兩盲 11、26bb。第二桌 CO 有 22bb，兩盲 13、18bb。只拿 KTs 對 CO 這次開池的範圍算，兩次 equity 都是 48.45%。第一桌每次推，第二桌卻幾乎每次平跟。',
  sections:[
    {title:'CO 兩次都玩約 29%，留下來開 2bb 的牌差很多',paragraphs:[
      '第一桌 CO 有 18.7% 開到 2bb、10.6% 全下。第二桌有 27.5% 開到 2bb、2.1% 全下。兩次看到最小加注，分別碰上原本願意入池的約六成四和九成三。',
      '拿 KQo 當例子。第一桌每次直接推，第二桌有約四分之三開到 2bb。KJo 在第一桌只有約一半最小加注，第二桌每次都這樣開。這些牌剛好在 KTs 中一對 K 時有更好的踢腳。',
      '兩桌的 QJo 和 QTo 卻都開到 2bb。KTs 對 QJo 有約 62% 勝率，換成 JTs，兩家一起中 J 就很容易輸踢腳，勝率只剩約 31%。同樣是 suited broadway，KTs 希望留下 QJo，JTs 則更想打掉這手牌。',
    ],range:grid('先比較 CO，從 KQo 往下找 KJo、QJo、QTo','KQo',{'CO 17bb':'f8003-CO','CO 22bb':'f8012-CO'})},
    {title:'同樣 48.45%，為什麼一桌想推，另一桌想跟？',paragraphs:[
      '這個勝率假設 KTs 對上 CO 所有開到 2bb 的牌，一次把五張公共牌發完。真正在 SB 推，CO 可以棄牌，BB 也還能跟。只選擇平跟，就要在沒有位置的情況下打翻後。這些結果都不在剛才的 48.45% 裡。',
      '原解的平跟 EV 倒是很接近，兩次分別賺約 0.69 和 0.70bb。直接推的 EV 從約 0.76bb 降到 0.65bb。第一桌只需多放 10.5bb，第二桌要放 12.5bb。如果 CO 和 BB 都棄牌，兩次贏到的都是原本的 4.5bb。第二次卻多冒了 2bb 的風險。',
      'JTs 剛好相反。第一桌推比跟低約 0.24bb，第二桌推比跟高約 0.024bb。再看 QJs，第二桌主要用平跟，推和平跟卻只差約 0.001bb。先分清楚哪次選錯會真的少賺，再記這一帶怎麼混合。',
    ],range:grid('換兩桌比較 SB 面對 CO 開到 2bb 的全範圍','KTs',{'SB 11bb':'ft-8003-CO-SB-R2','SB 13bb':'ft-8012-CO-SB-R2'}),
    chart:figure('moved-small-king-ten',2,'對 17 和對 22 指 CO 的碼量。兩桌小盲整體都約兩成推，裡面的 KTs 和 JTs 卻互換。',1)},
    {title:'CO 棄牌，BTN 開到 2bb，同花連張的邊界跟著移動',paragraphs:[
      '第一桌 BTN 23bb，開到 2bb 約 33%，直接推約 6%。第二桌 BTN 26bb，卻只有約 22% 最小加注，另有 17% 推到兩盲最多能跟的 18bb。這次看得到的最小加注範圍，反而在第二桌縮小。',
      '第一桌 SB 拿 T9s、98s 都跟。到第二桌，SB 平跟只剩全範圍的約 0.1%。T9s 大多直接推，98s 卻每次棄牌。兩手都能做順子和同花，但遇到對手的 88，T9s 有兩張高牌，98s 只剩 9 比對方的口袋對大。',
      '看第二桌的 EV，98s 平跟比推好，卻仍比棄牌少賺約 0.10bb。T9s 平跟和推卻都能賺約 0.07bb。這一桌先記得 98s 要停手，比硬記 T9s 反推約 99% 更有用。',
    ],range:grid('BTN 最小加注，SB 的 T9s 和 98s','T9s',{'第一桌':'ft-8003-BTN-SB-R2','第二桌':'ft-8012-BTN-SB-R2'}),
    chart:figure('moved-small-connector',2,'第二桌的 SB 13bb。T9s 兩種打法差約 0.002bb，頻率和 EV 的細微出入可能來自收斂誤差。',1)},
    {title:'如果 SB 有 23bb，先確認推到哪裡對手就打光了',paragraphs:[
      '第三桌，SB 有 23bb，BB 11bb。CO 有 32bb，BTN 只有 14bb。CO 開到 2bb，QTs 幾乎每次推到 23bb。換 BTN 開池，最多只要加到 14bb 就能讓兩家都面對全下，QTs 卻約 98% 加到 5bb。',
      '扣掉自己的 QTs，CO 開到 2bb 的牌裡還有約 4.6 組 KQo、九組 QJo 和九組 JTo。BTN 把 KQo 和 QJo 都拿去直接推了，JTo 也只剩約 1.3 組開到 2bb。BTN 雖然玩得更多，最小加注裡會壓制 QTs 的這兩類 Qx 卻不見了。',
      '同一桌往前看。LJ 開池，SB 拿 A3s 很少推、A4s 約 86% 推。換 HJ 開池，變成 A3s 幾乎每次推、A4s 大多跟。四次跟和推的差距都不到 0.013bb。把這幾手當作可以調整的邊界，先判斷對手哪些高張留在 2bb 裡。',
    ],range:grid('SB 23bb，換開池者時，QTs 能加到多少？','QTs',{LJ:'ft-7992-LJ-SB-R2',HJ:'ft-7992-HJ-SB-R2',CO:'ft-7992-CO-SB-R2',BTN:'ft-7992-BTN-SB-R2'}),
    chart:figure('moved-small-queen-ten',2,'只算 CO 和 BTN 的 2bb。原本會全下的組合不能再算一次。',1)},
    {title:'對方直接推 8bb，QJo 剩下哪些優勢？',paragraphs:[
      '回到第一桌，8bb 的 HJ 直接推。第三桌也有 8bb 的玩家，這次坐 UTG+1。HJ 約 31% 推，UTG+1 約 24% 推。兩次 SB 都能跟 8bb，或加到 11bb。',
      '加到 11bb，第一桌是你打光，BB 跟注還剩 15bb。第三桌剛好相反，BB 跟注就打光，你還剩 12bb。兩桌都一樣，BB 跟注，兩盲才會多爭 6bb 的邊池。BB 棄牌，多出的 3bb 就退給你。',
      '固定 SB 拿 QJo。HJ 多推九組 QTo、九組 JTo，剛好都是你很想遇到的牌。面對 HJ，跟或再推都約賺 0.03bb。面對 UTG+1，兩種打法都虧超過 0.36bb。這時對手已經沒有棄牌的選項，自己靠踢腳領先的那幾組就格外重要。',
    ],range:grid('同樣先推 8bb，哪個位置會推 QTo 和 JTo？','QTo',{'第一桌 HJ':'f8003-HJ','第三桌 UTG+1':'f7992-UTG+1'}),
    chart:figure('moved-small-eight',4,'SB 再推到 11bb，多的 3bb 只有 BB 能跟。比較跟注與再推時，先確認這手牌本來就值得跟。',1)},
  ],
  rule:'看到 2bb，先從對手整體入池範圍扣掉會直接推的牌。再看自己的兩張牌中對時，有哪些更弱的踢腳能跟，哪些更強的牌還能被打掉。看到的是全下，就改算自己對這一段牌有多少勝率。',
};


const mediumSmall={
  id:'moved-small-sevens',
  sources:'moved-small-suited-king moved-small-ace-ten moved-small-cutoff moved-small-isolation moved-small-button',
  nodeIds:['ft-8014-UTG-SB-R2'],focus:'77',holding:'7s7d',
  title:'兩盲固定 26bb 和 17bb，換誰開池會讓小盲更常推？',
  intro:'八人桌，你在 SB 拿 7♠️7🔷，有 26bb，BB 有 17bb。UTG 開到 2bb，一路棄牌到你。第一桌 UTG 有 23bb，你每次平跟。第二桌 UTG 有 15bb，你每次推到 17bb。明明兩次都在打前位，推的金額為什麼連一次都沒到 26bb？',
  sections:[
    {title:'先算兩個對手各能跟多少',paragraphs:[
      '第一桌最多有 23bb 能跟 UTG 打光，其中頭 17bb 大盲也能跟。第二桌剛好反過來。你加到 17bb，UTG 最多跟到 15bb。最後 2bb 只有 BB 能跟，BB 棄牌就退給你。',
      '前位開到 2bb 的頻率約 17.2% 和 16.5%，77 對開池範圍的勝率也都在 48% 左右。平跟賺的籌碼幾乎沒變。可是拿 77 推，遇到大對子時，第一桌光是和 UTG 打光就要多冒 8bb 的風險。',
      '看整個範圍也能確認。第一桌 SB 約 14% 平跟、4% 推。第二桌約 10% 平跟、11% 推。第一桌還有一部分牌加到 6bb，第二桌連原本能加到 5bb 的牌也幾乎全改成跟或推。',
    ],range:grid('對 UTG，從 77 往上看 88、99，再往下看 66','77',{'UTG 23bb':'ft-8014-UTG-SB-R2','UTG 15bb':'ft-8129-UTG-SB-R2'},1),
    chart:figure('moved-small-sevens',2,'第一桌推比平跟少賺約 0.31bb，第二桌反而多賺約 0.37bb。')},
    {title:'UTG+1 或 LJ 都能跟滿 26bb，為什麼 KTs 比 KQs 常推？',paragraphs:[
      '第一桌 UTG 棄牌，換 29bb 的 UTG+1 開到 2bb。SB 拿 KQs 對開池範圍約有 50% 勝率，KTs 約 44%。KQs 約九成跟，KTs 卻有約 98% 推。',
      '拿對手確實會開的 KJo 來看。平跟留下 KJo，KQs 對它約有 75% 勝率，KTs 只有約 31%。兩手自己都有一張 K，都能擋到部分 AK 和 KK。但只要能讓 KJo 這類牌棄牌，KTs 就有機會直接打掉原本領先自己的牌。KQs 卻很希望它中 K 繼續跟注。',
      '對 UTG+1，兩手在跟和推之間都只差約 0.01bb 以內。換成 LJ 開池，兩桌 KTs 推都多賺約 0.08 到 0.10bb，KQs 仍差不到 0.01bb。要記哪一手更需要推，可以先從 KTs 開始。',
    ],range:grid('開池者都比小盲深，固定 26bb 比較 KTs、KQs','KTs',{'UTG+1 29bb':'ft-8014-UTG+1-SB-R2','LJ 75bb':'ft-8014-LJ-SB-R2','UTG+1 35bb':'ft-8129-UTG+1-SB-R2','LJ 29bb':'ft-8129-LJ-SB-R2'}),
    chart:figure('moved-small-suited-king',2,'對 AKo 兩手都落後，勝率很接近。碰到 KJo 才看得出 Q 和 T 的差別。',1)},
    {title:'HJ 變短，ATo 和 66 想推，44 仍然想跟',paragraphs:[
      '第一桌的 HJ 有 35bb，第二桌只有 20bb。兩次開到 2bb，ATo 對整段開池範圍都有約 54% 勝率。自己打光從 26bb 降到 20bb，拿 T 踢腳直接推的代價也小了。ATo 從每次平跟變成幾乎每次推。',
      'KJs 卻從七成推變成幾乎每次平跟。第一桌兩種打法只差約 0.001bb，第二桌平跟也只多賺約 0.02bb。再看更重要的差別。第二桌 66 推比跟多賺約 0.27bb，44 卻少賺約 0.05bb。對手拿 55 時，這兩手遇到的是完全相反的局面。',
    ],range:grid('同一個位置開池，哪些牌真的值得改成推？','66',{'HJ 35bb':'ft-8014-HJ-SB-R2','HJ 20bb':'ft-8129-HJ-SB-R2'}),
    chart:figure('moved-small-ace-ten',3,'ATo 在第一桌推會犧牲約 0.31bb。第二桌改推只比跟多賺約 0.04bb。',1)},
    {title:'CO 只有 15bb，先看他用哪些牌直接全下',paragraphs:[
      '第一桌 CO 有 15bb，約 18% 開到 2bb，另有約 12% 直接推。另一桌 CO 有 75bb，約 32% 都開到 2bb。拿 A9s，第一桌只看 2bb 裡的 A8o，扣掉自己手上的 A，只剩約半組。第二桌卻有完整九組，是中 A 時很想遇到的牌。',
      '難怪 A9s 對前一桌的 2bb 直接推到 17bb，第二桌反而平跟。JTs 沒有 A 踢腳的優勢，兩桌都常推。兩家都棄牌一樣贏 4.5bb，哪些牌願意用平跟留下對手，會隨著開池範圍一起變。',
      '第一桌 CO 如果先推，22、44 都在，77 也有約六成，88 卻留在 2bb。SB 拿 88，對這段全下有約 63% 勝率。跟到 15bb 和再推到 17bb 都賺約 4.42bb。多放的 2bb 只有 BB 能跟。他棄牌，這 2bb 就退給你。他跟注，兩盲另外爭 4bb，即使 CO 贏了主池也拿不到這部分。',
    ],range:grid('CO 的 A8o、77 和 88 各有多常直接全下？','A8o',{'CO 15bb':'s17687-CO','CO 75bb':'f8129-CO'}),
    potStudy:source('moved-small-isolation').sections[3].potStudy},
    {title:'BTN 直接推 20bb 能跟 A7o，多 3bb 就得棄牌',paragraphs:[
      '最後把對手換成 BTN。兩桌他都玩約 41%，但直接推從 8.5% 減到 4.8%。拿 A7o，第一桌還有約 14 組 A5o、A6o 推，第二桌完全沒有。比你大的 A8o 卻都還有將近九組。',
      '假設 BB 一定會棄牌，第二桌補 22.5bb 爭 48bb，打平需要約 46.9% 勝率。只拿 A7o 對 BTN 的全下範圍試算，約有 47.3%，看起來勉強能跟。',
      '但大盲還能跟到 17bb，前面五家棄了哪些牌也會影響剩下的牌。回到八人桌的解，A7o 跟注從第一桌賺約 0.97bb，變成第二桌虧約 0.37bb。實戰算出來只勉強夠跟，先確認跟注後還有誰能進來爭主池。',
    ],range:grid('從 BTN 的全下範圍找出不再推的弱 Ax','A6o',{'BTN 20bb':'s17687-BTN','BTN 23bb':'f8129-BTN'}),
    chart:figure('moved-small-button',5,'換成 A6o，連第一桌都不能照 A7o 的方式跟。',1)},
  ],
  rule:'小盲有 26bb，只能告訴你最多輸多少。先把開池者和大盲各能跟多少算清楚，再找哪些弱踢腳和小對子還留在這次行動裡。推能打掉更好的牌，跟能留下更弱的牌，兩種收益要分開看。',
};


const tenSmall={
  id:'third-short-connectors',
  sources:'moved-small-threes moved-small-ten third-short-four third-short-queen third-short-calls',
  nodeIds:['cold-8026-CO-SB'],focus:'JTs',holding:'JsTs',
  title:'小盲 10bb 對 CO 和 BTN，什麼時候平跟，什麼時候推？',
  intro:'CO 有 40bb，BTN 有 20bb，兩盲剩 10bb 和 15bb。CO 開到 2bb，BTN 棄牌。你在小盲拿 J♠️T♠️，先不考慮獎金，JTs 和 T9s 都每次平跟。換 BTN 開池，JTs 變成每次都推，T9s 卻幾乎每次都棄。先看兩家各用哪些牌開到 2bb，再看推回去能打掉哪些牌。',
  sections:[
    {title:'BTN 入池比較多，遇到他開到 2bb 的次數卻比較少',explains:['moved-small-ten'],paragraphs:[
      'CO 約 19% 開到 2bb，另有約 11% 直接推到 20bb。BTN 開到 2bb 的只剩約 13%，另有約 25% 推到 15bb。後面兩盲都比 BTN 短，推 15bb 已經足夠。',
      '現在換桌。CO 同樣 40bb，SB 同樣 10bb，BB 變成 45bb，BTN 有 25bb。CO 想讓所有人打光就得推 40bb，結果約 32% 全開到 2bb。第一桌會直接推的 33 和 KQo，第二桌都留了下來。',
      '拿 Q9o，第二桌多碰到六組 33，也多了九組 KQo。前者你有兩張高牌，後者中 Q 卻輸踢腳。合起來看，面對 CO 開到 2bb，SB 平跟從約 11% 增到 18%。Q9o 平跟從虧約 0.13bb 變成賺約 0.02bb。換的不只大盲深度，CO 用哪些牌開池也跟著變了。',
    ],range:grid('先選 CO 看 33 和 KQo，再看原桌 BTN 的 2bb','33',{'CO 對 BB 15bb':'s17636-CO','CO 對 BB 45bb':'f8051-CO','BTN 對 BB 15bb':'s17636-BTN'})},
    {title:'回到原桌，JTs 推 10bb，哪一家更常棄牌？',explains:['third-short-connectors'],paragraphs:[
      '看大盲。CO 開池，SB 推到 10bb，BB 約 10% 再推。BTN 開池，BB 約 14% 再推。真正讓你更容易直接拿下底池的，是開池者。只看 BB 棄牌之後，CO 原本開到 2bb 的牌約九成跟，BTN 只跟 76%。',
      '翻到 K9o 這格。CO 用它開池後，遇到推會棄牌。BTN 卻每次跟。JTs 對 K9o 還有約 47% 勝率，T9s 中 9 就常輸踢腳，只剩約 33%。算進整個 BTN 跟注範圍，JTs 有約 42%，T9s 約 37%。',
      'JTs 對 CO 推比平跟少賺約 0.54bb，對 BTN 卻多賺約 0.15bb。T9s 對 BTN 連平跟都只在打平附近，直接推還比跟低約 0.32bb。',
      '看 BTN 的回應時，記得區分棄牌和空格。Q9o 有開到 2bb，遇到全下每次都棄。QJo 每次直接推，沒有一組走到這裡。AKo 也空著，卻是因為只有 0.43% 開到 2bb，低於這張表列出逐手明細的門檻。不能把後兩手算成 JTs 推 10bb 打掉的牌。',
    ],range:grid('小盲推、大盲棄牌，CO 和 BTN 拿哪些牌補 8bb？','K9o',{CO:'cold-8026-CO-back',BTN:'cold-8026-BTN-back'}),
    chart:figure('third-short-connectors',0,'固定小盲 10bb。兩手都能打掉一部分開池，差別也來自被跟注的時候。',1)},
    {title:'從 BTN 看回去，T9o 竟然比 Q9o 更想跟',explains:['third-short-calls'],paragraphs:[
      '原桌只算籌碼，BTN 已經開到 2bb，現在要補 8bb 爭最後的 22bb。這裡 K9o 跟，Q9o、J9o 都棄，T9o 又能跟。為什麼踢腳更小，反而夠用？',
      '看 SB 推的 A2 到 A8，同花和不同花合計 112 組。這四手都沒擋到。T9o 兩張一起用上能做四種順子，K9o 只剩 9 到 K 一種。對這批小 A，T9o 約 44%，K9o 只有約 41%。但遇到同樣會推的 QJo，K9o 光靠 K 高就領先，勝率約 58%，T9o 只剩約 34%。',
      '把其他牌也加回來，K9o 跟注賺約 0.38bb，T9o 只賺約 0.025bb。這個結論還有個前提。T9o 原本只有約 36% 開到 2bb，發到這手的時候，多數已經棄牌了。',
    ],range:grid('對 BTN 看小盲哪些牌直接推，換成 CO 對照','JTs',{BTN:'cold-8026-BTN-SB',CO:'cold-8026-CO-SB'}),
    chart:figure('third-short-calls',1,'補同樣的 8bb，J9o 和 T9o 已經分到打平線兩邊。',1)},
    {title:'來到泡沫前，先看 CO 有多敢開，再看 SB 有多敢跟',paragraphs:[
      '同一桌放進千人一般賽。CO 後面三家都比他短。剩 160 人時，CO 約一半入池，剩 152 人時已經約三分之二。Q4o 從全部棄牌到每次開 2bb。若 SB 推回來、BB 棄牌，CO 拿 Q4o 仍然得棄牌，連 A6o 都棄，A7o 才跟。',
      '剩 152 人，假設只和 CO 兩家各打 10bb，不計死錢，SB 輸了會出局，風險溢價約 19.7%。CO 輸了還有 30bb，對 SB 的風險溢價才約 1.3%。面對 2bb 開池，平跟後還要繼續打，不能把這兩個數字直接加到底池賠率上。',
      '此時 SB 對 CO 和 BTN 都幾乎不平跟，T9s 兩邊都棄。JTs 對 CO 約七成推，對 BTN 幾乎每次推。BB 棄牌後，兩家各只用約 31% 和 27% 的開池跟注。小盲更常能直接拿到 4.5bb，但一旦輸光就沒機會進錢圈，JTs 對 CO 推仍然只比棄牌略好。',
    ],range:grid('同樣的 10bb，切換賽段，看 JTs、T9s 和 AA','JTs',{'籌碼 CO':'cold-8026-CO-SB','泡沫 CO':'cold-11601-CO-SB','籌碼 BTN':'cold-8026-BTN-SB','泡沫 BTN':'cold-11601-BTN-SB'},1),
    chart:figure('third-short-connectors',5,'固定小盲拿 J♠️T♠️。估算兩家都棄牌時，扣掉手牌和彼此重複的牌張。',2)},
    {title:'小盲加到 4bb，真的每次都是 AA 嗎？',explains:['moved-small-threes'],paragraphs:[
      '泡沫前，CO 開到 2bb，SB 的 AA 幾乎每次只加到 4bb。直接推會打掉很多牌，留下 6bb 還能讓 CO 繼續跟或再推。可是從 CO 看過來，約 18 組加到 4bb 的牌，只有六組 AA，另外光是 A2o 到 A6o 就約有 6.2 組。',
      '若 CO 自己拿 AKo，SB 的 AA 剩三組，其他 Ax 和 KK 也一起變少。扣掉 A、K 後還有約 12.2 組加到 4bb，AA 約占四分之一。拿到 AA 時怎麼打，以及看到某種打法時有多常碰到 AA，分母不一樣。',
      '回去看前位也一樣。只算 Chip EV，UTG 在兩桌分別有 45bb 和 15bb，開到 2bb，SB 的 33 從約 1% 推到幾乎全推，55 卻從約 98% 推降到約 11%。四次跟和推差距都不到 0.014bb。這種頻率的反轉，遠不如面對 CO 時誤拿 T9s 直接全下來得嚴重。',
    ],range:grid('泡沫前 CO 最小加注，小盲拿 AA 和弱 Ax 加多大？','AA',{'CO 開池':'cold-11601-CO-SB','BTN 開池':'cold-11601-BTN-SB'}),
    chart:figure('third-short-four',3,'只扣掉 CO 亮出的兩張牌。沒有把其他幾家棄牌的影響算進來。',1)},
  ],
  rule:'自己只有 10bb，先問對手是把弱牌留在最小加注裡，還是已經拿去直接全下。接著看推回去能打掉哪些牌，被跟時又有幾張活牌。到了泡沫前，還要把自己的出局風險和對手的分開算。',
};


const deepSmall={
  id:'moved-small-refund',
  sources:'moved-small-deep moved-small-middle moved-small-late moved-small-king-queen',
  nodeIds:['ft-8037-UTG-SB-R2'],focus:'AQo',holding:'AsQd',
  title:'小盲有 28 到 52bb，3bet 要讓哪一家打光？',
  intro:'UTG 只有 16bb，開到 2bb，其他人都棄到你。你在 SB 拿 A♠️Q🔷，有 52bb，BB 有 34bb。這桌可以加到 7bb，或直接推到 34bb。為什麼願意跟前位打光，卻幾乎每次都選 7bb？',
  sections:[
    {title:'打光的金額，和你願意對誰打光，是兩件事',paragraphs:[
      '假設你推到 34bb，BB 棄牌，UTG 跟。你收回 18bb，最後兩人爭 34bb。若 BB 跟到 34bb、UTG 也跟，主池三家各放 16bb，加上前注共 49bb。兩盲還要各押 18bb，另外爭 36bb。',
      '加到 7bb 可以先讓 BB 做決定。若 BB 棄牌，UTG 再推，你多補 9bb 就能打光。若 BB 推到 34bb，後面才需要決定要不要再放 27bb。直接推則把這兩個決定一起做完了。',
      '實際看 AQo，加到 7bb 賺約 2.02bb，推賺約 2.00bb，兩者很接近。反而是直接平跟，只賺約 1.50bb。這一桌最值得記得的是要加注。',
    ],range:grid('第一桌小盲拿 AQo，哪些手牌願意跟兩家都打光？','AQo',{'對 16bb UTG':'ft-8037-UTG-SB-R2','對 58bb UTG+1':'ft-8037-UTG+1-SB-R2'},1),
    potStudy:source('moved-small-refund').sections[3].potStudy},
    {title:'第二桌只要推到 22bb，前位有比較便宜嗎？',paragraphs:[
      '現在換成 16bb 的 UTG+1 開池。你有 46bb，大盲只有 22bb。這桌 AQo 幾乎每次推到 22bb。若 BB 棄牌，你收回 6bb。前位仍然要補 14bb 爭 34bb，打平需要的勝率一樣是 41.2%。',
      '如果 BB 也跟，邊池才有差別。這次兩盲只各押 6bb，另爭 12bb。換句話說，第一桌多冒的 12bb 風險，全是對著大盲。',
      '也要比較前位究竟開了哪些牌。扣掉自己的 AQo，兩桌 AKo 和 AJo 都各有九組開到 2bb。A9o 卻從約四組變成九組。位置不同，跟對方打光的收益也不一定相同。第二桌加到 6bb 和推只差約 0.02bb，沒必要把這個差距都算在大盲頭上。',
    ],range:grid('同樣 16bb，往下看 AJo、ATo 和 A9o','A9o',{'第一桌 UTG':'f8037-UTG','第二桌 UTG+1':'f8049-UTG+1'},1),
    potStudy:source('moved-small-refund').sections[4].potStudy},
    {title:'前位有 58bb，JTs 和 AA 都加到 7.5bb，理由差在哪裡？',paragraphs:[
      '回到第一桌。UTG 棄牌，58bb 的 UTG+1 開到 2bb，SB 拿 JTs 約 99% 加到 7.5bb，AA 也每次加到這裡。BB 棄牌，前位跟注，翻牌底池就有 17bb。若 SB 平跟、BB 棄牌，翻牌只有 6bb。',
      '拿 AA 願意讓更弱的牌多跟 5.5bb，底池大了，翻後也比較好打光。平跟少賺約 2.89bb，但如果直接推到 52bb，又比加到 7.5bb 少賺約 2.44bb。對手得再補 50bb 才能跟注，能繼續的牌自然少了很多。',
      'JTs 被跟還能中順子、同花，但已經領先對手的牌比較少。看它加注比平跟多賺多少，只有約 0.012bb。換到第二桌，58bb 在 UTG，JTs 約六成改跟，AA 平跟卻仍少賺約 2.41bb。',
    ],range:grid('開池者 58bb，SB 的 AA 和 JTs','JTs',{'第一桌 UTG+1':'ft-8037-UTG+1-SB-R2','第二桌 UTG':'ft-8049-UTG-SB-R2'}),
    chart:figure('moved-small-deep',3,'先找 AA，再看旁邊兩手接近打平的牌。圖中比較的是加到 7.5bb 和平跟。',1)},
    {title:'LJ 變深，反而比較適合推 KTs',paragraphs:[
      '第一桌 LJ 只有 22bb，BB 有 34bb。你拿 KTs 幾乎每次加到 7bb。推到 34bb，比加到 7bb 少賺約 0.02bb。第二桌 LJ 有 28bb，BB 卻只有 22bb，你拿 KTs 每次推到 28bb。',
      '兩桌 KTs 對 LJ 開池都有約 47% 勝率。第一桌你要額外跟 BB 爭最多 24bb 的邊池。第二桌短的變成 BB，多出的 6bb 只跟 LJ 打。第二桌推比平跟多賺約 0.07bb。換成 77，推反而少賺約 0.22bb。兩張高牌對上 77 還常有接近一半的勝率，遇到更大的對子，77 卻只剩兩張 7 最容易反超。',
      '到了 BTN，兩桌都有 46bb 可以跟小盲打光。BTN 開到 2.1bb，SB 拿 K9s 加到 7.35bb 的頻率從約 9% 變成 84%。加注和平跟卻只差約 0.002bb 以內。兩桌直接推都少賺約 0.10bb，這點倒是很一致。',
    ],range:grid('兩桌都換開池者，從 KTs 對照 77 和 K9s','KTs',{'LJ 22bb':'ft-8037-LJ-SB-R2','LJ 28bb':'ft-8049-LJ-SB-R2','BTN 46bb':'ft-8037-BTN-SB-R2p1','BTN 52bb':'ft-8049-BTN-SB-R2p1'}),
    chart:figure('moved-small-middle',0,'第一桌只有開池者跟，才會退回部分籌碼。第二桌的 28bb 和 34bb 都能由開池者跟完。',1)},
    {title:'固定兩家都能跟完 28bb，這次只看位置',paragraphs:[
      '另看一桌，SB 有 28bb，BB 有 52bb，六個開池位置全比你深。KQo 對前三個位置都不推，到 HJ 約六成推，CO 和 BTN 則每次推。從 UTG 到 BTN，最小的開池尺寸是 2bb，CO 開到 2.1bb，開池範圍從約 18% 變成 48%。',
      '拿 KQo，每次都擋掉三組 AKo，也擋掉三組比較弱的 KJo。換成 KQs 一樣能擋這些牌，但多了同花的可能，翻後更值得繼續打。對 HJ，KQs 約 96% 加到 6.5bb。對 BTN，KQs 約 78% 加到 6bb，才用其餘的部分推。',
      '看 KQo 真正的邊界。對 HJ 推和平跟只差約 0.002bb。對 BTN 推卻比平跟多賺約 0.29bb。到了這裡，才更值得把 KQo 和 KQs 分開記。',
    ],range:grid('SB 28bb 的 KQo，從 UTG 往後看，再點 KQs','KQo',{UTG:'ft-7802-UTG-SB-R2','UTG+1':'ft-7802-UTG+1-SB-R2',LJ:'ft-7802-LJ-SB-R2',HJ:'ft-7802-HJ-SB-R2',CO:'ft-7802-CO-SB-R2p1',BTN:'ft-7802-BTN-SB-R2'}),
    chart:figure('moved-small-king-queen',1,'同一桌，對六個位置都要推 28bb。開池者越後位，願意入池的牌越多。',1)},
  ],
  rule:'先找出前位和大盲誰能跟完，尤其是開池者很短的時候。接著分兩次比較。先看加注比平跟多賺多少，再看多放剩下的籌碼有沒有好處。拿 AA 和 JTs 都能加到 7.5bb，放棄這次加注的代價卻差得很遠。',
};


const fourBig={
  id:'core-blind-last-three',sources:'moved-blind-deuces single-moved-eight-three',
  nodeIds:['br-as20-BTN-F-R4'],focus:'65o',holding:'6s5d',
  title:'盲戰只打 4bb，65o 為什麼小盲棄牌、大盲卻要跟？',
  intro:'八人桌，平均 20bb，先看 Chip EV。前面六家棄牌，SB 有 14bb，BB 只剩 4bb。拿 6♠️5🔷，坐小盲幾乎不玩，坐大盲看到小盲推到 4bb，卻每次都跟。為什麼沒有機會讓對手棄牌的那一家，反而願意用 65o 打光？',
  sections:[
    {title:'拿同樣的牌，先算自己已經放了多少',paragraphs:[
      '坐大盲，已經放了 1bb，還能拿走的有小盲推的 4bb 和前注 1bb。你只要補 3bb，最後兩人爭 9bb，分回三分之一就打平。小盲身後另外 10bb 跟你沒關係。',
      '換你坐小盲，棄到你只放了 0.5bb。推到 4bb 要再放 3.5bb。若大盲跟，你要分到約 38.9% 才能在這部分打平。你還有機會直接拿走底池，但這桌大盲整體約有 86% 會跟，約七次才棄一次。',
      '所以 SB 約 82% 直接推，65o 卻在外面，推比棄牌少約 0.009bb。坐 BB，拿 65o 跟注全下多賺約 0.083bb。兩個位置一共只差半個盲注，門檻就差了 5.6%，而且面對的範圍也不一樣。',
    ],range:grid('固定 65o，從小盲直接推換到大盲跟注','65o',{'小盲先行動':'br-as20-BTN-F','大盲面對全下':'br-as20-BTN-F-R4'},1)},
    {title:'大盲的邊界落在 65o 和 64o 之間',paragraphs:[
      '從 65o 往旁邊移一格。64o 跟注虧約 0.059bb，改成 54s 卻能賺約 0.35bb。65o 兩張一起用能做 2 到 6、3 到 7、4 到 8、5 到 9 四種順子。64o 兩張一起用少了最後一種。54s 雖然更小，卻多了兩張底牌一起做同花的機會。',
      '回來看 65o。補 3bb 爭 9bb，每多 1% 勝率，跟注 EV 就多 0.09bb。如果把自己的勝率估高了 1%，原本算出來能賺的 0.083bb 就不見了。這也是為什麼需要再確認對手的全下範圍。',
    ],chart:figure('core-blind-last-three',0,'往上換成 98s 和 K5o，能承受的勝率落差就大得多。')},
    {title:'為什麼自己輸入兩家範圍，算出 65o 有將近 37%？',paragraphs:[
      '先扣掉自己的 6、5，按照小盲每手牌推的比例算所有合法對戰和公共牌。只算這兩家，65o 約有 36.99%，跟注應該賺約 0.33bb。和剛才的 0.083bb 差了四分之一個盲注。',
      '還有一個條件。前六家都棄牌，才會看到這場盲戰。CO 拿 AKo 和 72o 棄牌的機會完全不同。前面丟掉的十二張牌裡，小牌通常比隨機抽走十二張更多。這會影響小盲拿到什麼，也會影響接下來發什麼公共牌。這就是 bunching effect。',
      '用同一套翻前策略抽樣，先只考慮前四家棄牌，65o 降到約 35.46%。加上 CO 和 BTN 也棄牌，降到約 34.10%。這手剛好靠近三分之一的門檻，多算兩家就足以讓跟注看起來沒那麼划算。',
    ],range:grid('前面棄掉的十二張牌裡，A 和小牌會一樣多嗎？','AKo',{CO:'as20-CO',BTN:'as20-BTN'},1)},
    {title:'少掉的勝率，主要來自後面的五張公共牌',paragraphs:[
      '把剛才的估算拆開。先根據六家棄牌重新算小盲各手牌的比重，但公共牌暫時照原本的分布抽。65o 只少了約 0.15%。再把六家棄掉的牌從待發牌堆拿走，卻又少了約 2.73%。',
      '換成 K5o，這兩步分別少了約 1.14%、增加約 0.34%。牌堆裡剩下的大牌比較多，手上有 K 也有機會受益。因此不能固定把每一手大盲的勝率都減掉 3%。',
      '用 34.10% 乘 9bb 再扣 3bb，約賺 0.07bb。和原解仍差約 0.014bb，超出這次抽樣的誤差。這組試算能解釋大部分差距，無法據此判定解庫怎麼處理每一家棄牌。',
    ],chart:figure('core-blind-last-three',2,'橫向比較同一手牌。第一步調整小盲的底牌，第二步調整能發出的公共牌。',1,'前六家棄牌後，65o 和 K5o 的勝率各改變多少？')},
    {title:'小盲只開到 2bb，為什麼 22 和 54s 又分開打？',paragraphs:[
      '同樣只剩 3bb，現在能先補 1bb 看翻牌，底池 5bb，後面還有 2bb 能打。54s 幾乎每次平跟。拿 5♠️4♠️ 遇到 A♠️3♠️2🔷 已經有順子，換成 K❤️9🔷8☘️ 卻連一對都沒有。先跟讓你看到這三張牌之後再決定，平跟比推多賺約 0.045bb。',
      '22 約六成半直接推，平跟反而多賺約 0.0035bb。先看這條線有多常出現。每一百萬次棄到小盲，約 82 萬次直接推，只有約 16 次開到 2bb。這麼少見的情況，跟和推的微小差距可能受收斂誤差影響。',
      '回到平常更常遇到的全下。22 和 54s 都每次跟，分別多賺約 1.35bb 和 0.35bb。若你桌上的小盲常常只開到 2bb，這一段牌的組成已經跟原解差很多，優先重新估計他會拿哪些牌這樣開。',
    ],range:grid('比較大盲 22、54s 和 AA 的跟注與再推','22',{'小盲開到 2bb':'br-as20-BTN-F-R2','小盲推 4bb':'br-as20-BTN-F-R4'}),
    chart:figure('moved-blind-deuces',4,'只看小盲開到 2bb。負值表示大盲平跟比較賺。',1)},
    {title:'把 4bb 換到小盲，83s 還能先補半個盲注嗎？',paragraphs:[
      '現在小盲 4bb，大盲 6bb。棄牌到小盲，拿 83s 直接推比棄牌多賺約 0.05bb，limp 也能賺約 0.02bb。另一桌小盲 7bb，大盲 9bb。多冒 3bb 去搶同樣的底池，83s 推要虧 0.07bb，limp 卻還能打平。',
      '如果只把不想推的弱牌留下來補盲，大盲拿 K 高就能頻繁加注。看小盲的 AA。4bb 推比 limp 多賺約 0.015bb，7bb 反而是 limp 多賺約 0.11bb。遇到 7bb 的小盲先補盲，不能直接當成他不願意打光。',
    ],range:grid('固定小盲較短，先看 83s，再到左上角看 AA','83s',{'小盲 4bb':'f8084-SB','小盲 7bb':'f8040-SB'})},
  ],
  rule:'盲戰只剩幾個 bb，已經放進去的半個盲注就能改變打平門檻。先算還要補多少、跟完還能不能下注。像 65o 這種只比門檻多不到 1% 的牌，對手少推一些弱牌，跟注就可能不再划算。',
};


const limpSmall={
  id:'core-asym-blind-limp',sources:'moved-blind-four moved-blind-queen',
  nodeIds:['s17636-SB'],focus:'T9s',holding:'Ts9s',
  title:'盲戰從 10bb 到 34bb，先挑出要 limp 的牌，再決定怎麼反擊',
  replayFrom:'as10-limp-iso',
  intro:'棄到小盲，你剩 10bb，大盲有 15bb。拿 T♠️9♠️ 先 limp。大盲如果加到 2.5bb，你幾乎都跟。大盲加到 4bb，你卻幾乎都直接推。面對更大的加注，小盲整體明明棄得更多，為什麼 T9s 反而更積極？',
  sections:[
    {title:'10bb 的 limp 比 17bb 少，裡面卻有更多大對子',paragraphs:[
      '比較三桌，SB 和 BB 分別有 10 對 15、26 對 17、36 對 34bb。先看有效 10bb 的小盲。約一半直接推，只剩約四分之一 limp。22 和 55 都推，88、JJ 和 AA 卻有將近九成或更多選擇 limp。',
      '換到有效 17bb 和 34bb，SB 都有一半以上 limp。AA 在 17bb 約 88% 開到 3bb，34bb 每次加到 3bb。T9s 在 10bb 有約 98% limp，換到後兩桌也幾乎每次加到 3bb。',
      '因此大盲看到 limp，先問有哪些牌已經用別的方式入池。10bb 時小對子都直接全下，自己能輕鬆領先的牌少了一些，最怕遇到的大對子卻還留著。',
    ],range:grid('SB 先入池，從 T9s 看回 22、55、88 和 AA','T9s',{'10bb':'s17636-SB','17bb':'s17687-SB','34bb':'s17657-SB'}),
    chart:figure('core-asym-blind-limp',0,'標示的深度取兩盲比較短的一家。17bb 和 34bb 都有超過一半的牌先 limp。',1,'前六家棄牌，小盲有多常 limp？')},
    {title:'換到大盲，拿 55 先算過牌能賺多少',paragraphs:[
      '有效 10bb，BB 過牌能免費看翻牌，55 約賺 1.58bb。直接推也能賺約 1.43bb，但比過牌少了 0.15bb。加到 2.5bb 和 4bb 也都略遜於過牌。',
      '17bb 剛好相反。小盲補得更寬，多了不少拿兩張高牌看翻牌的機會。BB 拿 55 推能讓對手棄掉一部分有機會反超的牌，比過牌多賺約 0.18bb。',
      '34bb 呢？直接推還是比過牌好約 0.05bb，但加到 3.25bb 多賺約 0.15bb。這裡有第三個更好的選項。面對 limp，先知道免費看牌值多少，再決定要多冒多少風險。',
    ],range:grid('大盲面對 limp，55 從過牌、全下到加到 3.25bb','55',{'10bb':'s17636-BB-limp','17bb':'s17687-BB-limp','34bb':'s17657-BB-limp'}),
    chart:figure('core-asym-blind-limp',1,'最後兩欄都是 34bb。加到 3.25bb 比推多賺約 0.10bb。',1)},
    {title:'兩種加注都約占 18%，遇到的牌卻不一樣',explains:['core-asym-blind-limp'],paragraphs:[
      '回到第一桌。看上圖大盲的 AA，幾乎每次加到 2.5bb。換成 AJo，約 97% 加到 4bb。小盲遇到 2.5bb，只需再補 1.5bb 就能爭 6bb，後面還有 7.5bb 可打。遇到 4bb，要補 3bb 爭 9bb，後面只剩 6bb。',
      '比較 SB 已經 limp 的這段牌。面對 2.5bb 只棄約 18%，面對 4bb 棄到約 54%。直接推的卻從約 17% 增加到 23%。真正縮小的是平跟範圍。',
      '拿 T9s，便宜看翻牌有機會在沒中的時候少輸一些。面對 4bb，跟完只剩不到底池七成，推又有機會直接拿到 6bb。原解在 2.5bb 時跟比推多賺約 0.013bb，4bb 時推比跟多賺約 0.046bb。大盲若直接推，T9s 連補 9bb 爭 21bb 也願意。',
    ],range:grid('小盲先 limp，再看 T9s 面對三種加注','T9s',{'加到 2.5bb':'as10-limp-iso','加到 4bb':'fu-8026-SB-C-R4','推 10bb':'as10-limp-jam'},1),
    chart:figure('core-asym-blind-limp',3,'每個尺寸各自比較跟和推。大盲的加注範圍也跟著變，兩個尺寸的 EV 不能拿來替大盲挑打法。',2)},
    {title:'記憶邊界時，先把兩盲中比較深的部分扣掉',paragraphs:[
      '另看兩桌，SB 11bb 對 BB 26bb，或 SB 23bb 對 BB 11bb。兩次最多打 11bb，小盲都約 43% 推。T4s 在第一桌約 52% 推，在第二桌卻只有約 9%。推和 limp 只差不到 0.002bb。',
      '往兩邊看。T3s 兩桌都不推，T5s 幾乎全推。22 推比 limp 多賺約 0.27bb，AA 推卻少賺約 0.68bb。小對子喜歡讓兩張高牌棄牌，AA 卻很希望大盲有機會加注。這兩個方向比 T4s 要混多少容易帶到別桌。',
      '有效 17bb 也有類似的邊界。固定 SB 26bb、BB 17bb，換前面六家的碼量，Q6s 從約四成推變成九成多，推和 limp 都差不到 0.005bb。後一桌大盲會用 Q9s 跟，Q7s 和 Q8s 都棄牌。對大盲整個跟注範圍，Q6s 約有 38% 勝率，Q6o 卻只剩約 34%。',
    ],range:grid('先比兩桌 T4s，再換到 17bb 看 Q6s 和 Q6o','T4s',{'SB 11bb':'f8003-SB','BB 11bb':'f7992-SB','BB 17bb 第一桌':'f8129-SB','BB 17bb 第二桌':'s17687-SB'}),
    chart:figure('moved-blind-four',4,'有效 11bb，對子從 22 換到 66，再換成 AA，推和 limp 的相對收益一路改變。',1)},
    {title:'34bb 幾乎不直接推，limp 之後仍有一成會推',paragraphs:[
      '回到 SB 36bb 對 BB 34bb。小盲剛拿到牌時，底池只有 2.5bb。先 limp，BB 加到 3.25bb，底池就有 5.25bb。此時還能打光 34bb，對手卻已經選過一次牌。',
      '拿 88，先 limp 再遇到 3.25bb，直接推比加到 9.75bb 多賺約 0.10bb。JJ 卻相反，加到 9.75bb 多賺約 0.33bb。先看大盲一定會加到 3.25bb 的 99 和 TT。對這十二組牌，88 約有 18.2% 勝率，JJ 卻有約 81.8%。小盲直接推，這十二組全跟。',
      '換成 98s，只要補 2.25bb，跟完還有 30.75bb 可以打，推比跟少賺約 0.37bb。',
      '最後檢查這三手有多常到這裡。88 原本約 88% limp，JJ 只有約 18%，98s 約 38%。所以下圖 JJ 每次再加到 9.75bb，只適用於一開始已經 limp 的那小部分。',
    ],range:grid('有效 34bb，先 limp 再遇到 3.25bb','88',{'SB 原本的選擇':'s17657-SB','SB 面對 3.25bb':'fu-8011-SB-C-R3.25'},1)},
    {title:'既然大盲的 99、TT 都肯跟注全下，JJ 為什麼只加到 9.75bb？',paragraphs:[
      '先確認這樣做沒有把對方的大對子打掉。大盲拿 99 約有 98% 跟到 9.75bb，拿 TT 則超過 99% 直接推回去。JJ 用兩個尺寸都能向這些牌拿價值，差別要往更弱的牌找。',
      '看 KJo 和 QJo。小盲推 34bb，大盲兩手都棄牌。小盲加到 9.75bb，大盲幾乎都跟。小盲拿 88，這兩手合計約有 13.35 組跟注，88 對它們約有 53.7% 勝率。三張翻牌只要來一張 K、Q 或 J，就可能被反超。',
      '換成小盲拿 JJ，擋掉一半的 KJo 和 QJo，還有約 6.67 組跟注。對這些牌，JJ 約有 67.4% 勝率。尤其是翻出一張 J，對方可能中頂對，你卻中暗三條。這就是 88 樂意直接讓對方棄牌，JJ 更願意讓他看翻牌的一個原因。'
    ],range:grid('小盲先 limp 再加注，大盲拿 QJo 和 TT 怎麼打？','QJo',{'小盲到 9.75bb':'course-8011-bb-vs-975','小盲推 34bb':'course-8011-bb-vs-34'},1)},
  ],
  rule:'先找哪些強牌留在 limp 裡，再看大盲加到多少、跟完還剩多少。加得更大，小盲可以同時棄掉更多弱牌、把原本一部分平跟改成推。拿 55 坐大盲，也要先把過牌的收益算進去。',
};


const openedSmall={
  id:'core-asym-blind-raise',sources:'moved-blind-king',
  nodeIds:['s17657-SB'],focus:'A2o',holding:'As2d',
  title:'小盲開到 3bb，遇到大盲 3bet，A2o 怎麼會拿來 4bet？',
  replayFrom:'fu-8011-SB-R3-R7.5',
  intro:'八人桌，棄到 SB 36bb 對 BB 34bb。你拿 A♠️2🔷，約 73% 先 limp，約 27% 開到 3bb。這次你選了 3bb。大盲加到 7.5bb，你只要跟 4.5bb 就能看翻牌，原解卻幾乎每次都加到 15bb。先看看這 7.5bb 裡除了 AA 和 AK，還有什麼牌。',
  sections:[
    {title:'有效 34bb，大盲每八次 3bet 只有約一次會直接推',paragraphs:[
      '先把這桌和另外兩桌放一起。有效 10bb 時，SB 開到 2bb 還不到 1%，更多是 limp 或直接推。17bb 和 34bb 時，SB 開到 3bb 的比例分別是約 16% 和 30%。大盲要對付的範圍不一樣。',
      '前兩桌 BB 想再加注，幾乎都是直接推。34bb 時，BB 面對 3bb 有約 11.3% 加到 7.5bb，另有約 1.6% 直接推。從小盲看，十次遇到再加注，接近九次還能決定要不要 4bet。',
      '翻到 AA。10bb 和 17bb 幾乎全跟，34bb 卻有約 96% 加到 7.5bb。若只跟 3bb，翻牌底池 7bb，還有 31bb。先加到 7.5bb，對手一跟就能打 16bb 的底池，後面只剩 26.5bb，更容易在河牌前向較弱的牌拿價值。',
    ],range:grid('大盲面對小盲開池，固定 AA 看三種有效籌碼','AA',{'10bb 對 2bb':'s17636-BB-SB','17bb 對 3bb':'s17687-BB-SB','34bb 對 3bb':'s17657-BB-SB'}),
    comparison:distribution('大盲各用多少牌平跟、3bet 或直接推',{'10bb':'s17636-BB-SB','17bb':'s17687-BB-SB','34bb':'s17657-BB-SB'},{平跟:'call','3bet':'raise','全下':'jam'},'最後兩欄加起來才是所有再加注。每一列剩下的牌棄牌。',1)},
    {title:'7.5bb 裡，K4o 比 A5s 和 99 更常加注',paragraphs:[
      '看大盲。KK 和 AKs 每次加到 7.5bb，K4o 也有約 53%，Q3o、J5o 各有四成多。反而是 A5s、T9s 每次平跟，99 也約九成跟。這就是極化的 3bet 範圍裡很容易漏掉的那一端。',
      '拿 K4o，手上的 K 把小盲可能拿到的 KK 從六組減到三組，AK 從十六組減到十二組。小盲棄牌，現在就拿到 5bb。A5s 和 T9s 卻能用位置和同花潛力獲利，平跟比再加注各多賺約 0.19bb 和 0.14bb。加注後碰到 4bet，還可能得放棄原本很賺的翻後機會。',
      '同一個 BB，拿 KQo 平跟約賺 2.79bb，加到 7.5bb 賺約 2.67bb，推則賺約 1.98bb。即使三種打法都比棄牌好，也值得保留能跟著小盲看翻牌的選項。',
    ],range:grid('從 K4o 換成 T9s、A5s、KQo，對照 KK','K4o',{'BB 面對 3bb':'s17657-BB-SB'})},
    {title:'小盲補 4.5bb 能留下弱牌，為什麼 A2o 還想加？',paragraphs:[
      '看你手上的 A。大盲可能拿到的 AA 從六組剩三組，AK 從十六組剩十二組。按加到 7.5bb 的頻率算，剩下的 AA 約有 2.89 組，AK 則有完整十二組。原本會拿來加注的 K4o、Q3o 和 J5o 卻一組都沒少，合計約 17.16 組。A2o 對它們雖然領先，攤牌勝率也只有約 60.6%。',
      '若平跟，遇到更好的 Ax，中 A 仍然輸踢腳。遇到 K4o，你有時從翻牌一路領先，卻得在沒有位置的情況下判斷 A 高能不能跟注。改成加到 15bb，多放 12bb 就有機會直接拿到 11.5bb。若被跟注，底池變成 31bb，兩家還能再打 19bb。',
      'A2o 平跟虧約 0.016bb，直接推虧約 0.085bb，加到 15bb 卻能賺約 0.066bb。這裡需要的是讓一部分牌棄牌，不一定要冒著再放 31bb 的風險。別忘了只有原本會開到 3bb 的那一部分 A2o 能走到這裡。',
    ],range:grid('固定小盲 A2o，先看開池，再看面對 7.5bb','A2o',{'小盲先入池':'s17657-SB','面對 7.5bb':'fu-8011-SB-R3-R7.5'}),
    chart:figure('core-asym-blind-raise',3,'從已經開到 3bb 的決定重新計算。當下棄牌為零。',1)},
    {title:'加到 15bb，連更好的 A 也能打掉嗎？',paragraphs:[
      '先看剛才的三手弱牌。Q3o、J5o 全棄，K4o 也只跟約 0.19 組。合計 16.97 組棄牌，A2o 可以讓這些牌放棄反超的機會。',
      '再看 A3o 和 A6o。大盲原先約有 4.87 組會加到 7.5bb，扣掉小盲的一張 A，剩約 3.65 組，面對 15bb 都棄牌。對這些牌，小盲中 A 還可能輸踢腳。把它們打掉，比單靠 A 高跟到翻牌更有吸引力。'
    ],range:grid('大盲對 15bb，從 K4o 切到 A3o、A6o 和 AK','K4o',{'大盲對 4bet':'course-8011-bb-vs-15'},1)},
    {title:'如果拿的是 AA，這一串弱牌反而值得留下來',paragraphs:[
      '同樣先開到 3bb，大盲加到 7.5bb。小盲拿 AA，剛才約 17.16 組弱牌一組都沒擋到，但對它們有約 88% 勝率。現在就算 K4o 中 K，多半還是 AA 領先。這時平跟，還能讓對方拿一對 K 繼續下注。小盲拿 AA 幾乎每次只跟。',
      'AKs 幾乎全加到 15bb。55 則有約 82% 推到 34bb。碰到兩張高牌，55 還常有接近一半的勝率，卻不希望讓它們便宜看翻牌。',
      '大盲如果自己先推到 34bb，他的 55、66、77、ATo 和 AJo 都在這段範圍裡。小盲要再補 31bb 爭 69bb，約需 45% 勝率。55 和 ATo 都能跟，A5s 卻虧約 2.32bb，A2o 更虧約 7.44bb。即使仍擋到一張 A，你也不能讓已經全下的 AJo 棄牌。',
    ],range:grid('小盲對兩種 3bet，從 55 往上看 AA，再看 ATo、A5s','55',{'加到 7.5bb':'fu-8011-SB-R3-R7.5','直接推 34bb':'fu-8011-SB-R3-RAI'}),
    chart:figure('core-asym-blind-raise',4,'只比較大盲直接推的情況。這時小盲沒有再加注的選項。',1)},
    {title:'兩個人換過來，小盲自己先推 34bb，又是另一批牌',paragraphs:[
      '原桌小盲直接推 34bb 只有約 0.02%，平均棄到他五千次才一次。拿 KQo 坐大盲，照小盲各手牌推的比例加權，44 和 22 合計占這段範圍約 58%。AA 在這桌每次都開到 3bb，根本不在裡面。',
      '這次大盲才放 1bb，還得補 33bb，打平需要約 47.83%。原解裡 KQo 跟注多約 0.045bb，只相當於 69bb 底池的 0.065%。跟注頻率卻只有約 43%。這條線非常少見，收斂誤差可能影響動作排名，實戰不必刻意跟到 43%。',
      '這裡要分清楚有幾組牌，以及其中有幾組會推。大盲拿 22，小盲只剩一組 22、六組 44。小盲拿 22 只有約 0.9% 會推，44 也只有約 1.63%。照這兩個頻率算，能平分的 22 只剩 0.009 組，領先你的 44 還有約 0.098 組。換成 55，22 和 44 都沒擋到，兩手又都落後你。實戰遇到常常直接推 34bb 的人，先確認他推的是哪些牌。',
    ],range:grid('同樣拿 KQo，對小盲開到 3bb 或直接推的選擇','KQo',{'SB 開到 3bb':'s17657-BB-SB','SB 推 34bb':'br-s17657-SB-R34'}),
    chart:figure('moved-blind-king',4,'這四手都沒有 K 或 Q，差別來自哪幾組小對子還能發給小盲。',1)},
  ],
  rule:'看到 3bet，先分清楚強牌放在哪個尺寸、可以打掉的牌又在哪裡。對方留了後手，A2o 有機會靠阻擋和棄牌率獲利。對方已全下，就回到你要補多少、他的牌裡有哪些是你能打贏的。',
};

export const asymmetricBlinds=[
  ...unit('core-chip-open',[shortSmall,lateHands,mediumSmall,tenSmall,deepSmall]),
  ...unit('core-chip-bvb-preflop',[fourBig,limpSmall,openedSmall]),
];
