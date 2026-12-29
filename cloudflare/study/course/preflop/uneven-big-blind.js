import {unit,grid,figure} from './evidence.js';

export const unevenBigBlind=unit('core-chip-bb',[
  {
    id:'core-asym-big-blind-cap',sources:'moved-big-four moved-big-eight moved-big-fourteen',
    title:'大盲只剩 11bb，對手加到 23bb 或推 14bb，價格相同該跟哪些牌？',
    intro:'八人桌打 Chip EV。CO 有 32bb，BTN 有 14bb，小盲有 23bb，你在大盲剩 11bb。CO 加到 23bb，後面兩家棄牌。你拿 2♠️2🔷，幾乎每次都棄。換成棄到 BTN 推 14bb，小盲棄牌，這手 22 卻每次都跟。差別出在對手的碼量，還是位置？',
    focus:'22',holding:'2s2d',
    sections:[
      {title:'先把沒有人能跟的籌碼退回去',paragraphs:[
        'CO 開到 23bb 已經足夠讓後面三家全下。等 BTN 和小盲都棄牌，你跟到底只能放 11bb，CO 多出的 12bb 會退回去。BTN 推 14bb 也一樣，多出的 3bb 會退給他。',
        '兩次最後都是各放 11bb，加上小盲 0.5bb 和前注 1bb，底池 23.5bb。你已經放了 1bb，再補 10bb，打平需要約 42.6% equity。原解卻是對 CO 跟約 22%，對 BTN 跟約 28%。'
      ],range:grid('固定大盲 11bb，切換對手看 22、A2o 和 QTo','22',{'CO 加到 23bb':'ft-7992-CO-BB-R23','BTN 推 14bb':'ft-7992-BTN-BB-RAI'},1)},
      {title:'拿 22，對手少推大對子還不夠',paragraphs:[
        '兩家都傾向把 TT 以上留在最小加注。可是對 22 來說，連 33 都是更大的對子。CO 約 7% 加到 23bb，整段裡比 22 大的口袋對約占 23%。BTN 約 26% 推 14bb，這批對子卻只占約一成。',
        '再看沒有 A、也沒有成對的牌，CO 約占 24%，BTN 約占 39%。22 面對兩張高牌常常還有一半左右的勝率，只要能拿到約 43% 就夠。換成 BTN 推，跟注多賺約 0.86bb。對 CO 則少賺約 0.05bb。',
        '把 22 升到 44，對兩家跟注都多賺約 1.9bb。原本不想遇到的 33，現在變成希望多看到的牌。'
      ],range:grid('同一張桌子，從開池方看誰把小對子拿去推','33',{'CO 有 32bb':'f7992-CO','BTN 有 14bb':'f7992-BTN'}),
        chart:figure('core-asym-big-blind-cap',1,'這裡比較兩家各自全下範圍的組成，還沒扣掉大盲的兩張牌。',1)},
      {title:'換成 QTo，打平門檻要拿來跟哪一段牌比？',explains:['moved-big-eight'],paragraphs:[
        '再看兩桌各有一個 8bb 短碼。第一桌 UTG+1 推，大盲有 11bb。第二桌 HJ 推，大盲有 26bb。其他人都棄牌，跟注都是補 7bb 爭 17.5bb，剛好需要 40% equity。',
        '你拿 QTo，兩家都有將近 45 組 ATo、KTo、AQo、KQo、QJo 會推，這些都可能跟你中同一對，靠踢腳贏你。反過來，九組 JTo 和三組 Q8s 幾乎只會在 HJ 那桌遇到。',
        'QTo 對 UTG+1 約 39%，對 HJ 約 41%，一下一上剛好跨過門檻。換成 QTs，兩家都能跟。再往下的 Q9o，兩家都該棄。'
      ],chart:figure('moved-big-eight',3,'位置和其他七家的碼量會一起改變。這裡固定的是 8bb 有效籌碼和大盲的價格。',1)},
      {title:'加深到 14bb，拿 A8o 也能這樣找邊界',explains:['moved-big-fourteen'],paragraphs:[
        '同樣有兩家各推 14bb，打平要約 44.1% equity。UTG+1 的推牌裡，扣掉你手上的 A 和 8，A9 到 AK 約 25 組，HJ 卻有約 39 組。光看被壓制的組數，好像應該更怕 HJ。',
        '但 UTG+1 總共約 69 組，踢腳比你弱的 A 不到一組。HJ 有約 132 組，較弱的 A 就有約 15 組。完整解裡，A8o 跟 UTG+1 少賺約 0.75bb，跟 HJ 多賺約 0.41bb。換成 A8s 兩桌都能跟。'
      ],chart:figure('moved-big-fourteen',2,'前兩家分別推 14bb。另列的 LJ 推 16bb，整段約 42 組，連一組 A2 到 A7 都沒有。',1)},
      {title:'剩 4bb，面對 2bb 還可以先看翻牌',explains:['moved-big-four'],paragraphs:[
        '換一桌，大盲剩 4bb，HJ 有 24bb，開到 2bb。72o 補 1bb 就能看翻牌，跟注多賺約 0.03bb。遇到 K❤️Q☘️8♠️ 可以保留後面 2bb，翻出 7❤️7☘️Q♠️ 又有機會向 Qx 拿價值。現在推到底卻少賺約 0.46bb。',
        'HJ 改成加到 16bb，你最多只跟到 4bb。再補 3bb 爭 9.5bb，打平需要約 31.6% equity。只拿 72o 對 HJ 加到 16bb 的牌單挑試算，約有 29.5%。用八人桌原解的跟注 EV −0.334bb 反推，平均只能分回約 28.1% 的底池。兩種算法都不夠跟。便宜看翻牌有利可圖，直接跟完最後的籌碼就不划算了。'
      ],chart:figure('moved-big-four',1,'只看另一桌的最小加注。大盲的 72o 對兩家都可以平跟，直接推都有明顯代價。')},
    ],
    rule:'遇到非對稱碼量，先把對方超過你能跟的部分扣掉。價格相同，口袋對找比自己大的對子占幾成，高牌找有多少更小的踢腳。還沒全下就多一步，估跟完剩下的籌碼有多少選擇。'
  },
  {
    id:'moved-big-rare',sources:'moved-big-king-jack moved-big-threes moved-big-ten-nine',
    title:'短碼的 open jam 可以直接照表跟嗎？先分辨對手多常選這個尺寸',
    intro:'全桌均碼 20bb，你在大盲有 16bb，拿 A♠️T🔷。UTG+1 推 18bb，其他人都棄。原解跟注約 45%，棄牌約 55%。這種接近各一半的決定，實戰值得花多少時間記？先換到 UTG+1，看他到底多常推。',
    focus:'ATo',holding:'AsTd',
    sections:[
      {title:'三家推到不同碼量，你跟注的成本卻一樣',paragraphs:[
        '這桌 UTG+1 有 18bb，LJ 有 22bb，HJ 有 50bb。到了 HJ，身後最深的就是大盲 16bb，所以 HJ 加到 16bb 已經足夠讓後面每個人全下。',
        '任何一家推到這裡，其他人都棄，你只要再補 15bb 爭 33.5bb，打平需要約 44.8% equity。這不是三個不同的跟注價格。真正差得多的是三家拿來推的範圍。',
        'UTG+1 和 LJ 開到 2bb 各約 19% 和 21%，直接推卻都不到 0.01%。HJ 約 10.7% 推到 16bb。想用一次練習學到比較常遇到的決定，先看 HJ。'
      ],range:grid('同桌三個位置第一次決定，先看 AQo 和 KQo 用哪個尺寸','AQo',{'UTG+1 有 18bb':'f7965-UTG+1','LJ 有 22bb':'f7965-LJ','HJ 有 50bb':'f7965-HJ'},1),
        chart:figure('moved-big-rare',1,'把三個頻率換到同一個分母。這是依原解估計的次數，並非實戰樣本。',2)},
      {title:'一手 AQo 不到一組，怎麼還能占三成？',paragraphs:[
        '你拿走一張 A，UTG+1 的 AQo 最多剩九組。乘上他拿 AQo 推的頻率，只有約 0.014 組。但所有能和你同時出現的推牌也只有約 0.039 組。AQo 一手就占了三成多。',
        'HJ 卻把九組 AQo 全推。放進他約 118 組的全下範圍，反而不到一成。他還推十二組 KQo，你拿 ATo 對它有 A 高的優勢。跟 HJ 比棄牌多賺約 2.69bb，對 UTG+1 只多賺約 0.06bb。',
        '像 UTG+1 這種極少走到的情境，部分牌只要改一點點頻率，占比就會差很多。顯示精度和收斂誤差都值得留意。如果桌上的對手經常從這個位置直接推，不宜照抄原解大盲的混合比例。'
      ],chart:figure('moved-big-rare',2,'三次都要補 15bb。籌碼和位置影響開池者的選牌，再影響你的跟注。',1)},
      {title:'換成常見的後位全下，用 KJo 看價格和範圍怎麼一起變',paragraphs:[
        '第一桌大盲 18bb，BTN 有 26bb，開到 18bb。第二桌大盲 26bb，BTN 有 23bb，直接推。第一桌補 17bb 爭 37.5bb，第二桌補 22bb 爭 47.5bb。打平門檻從約 45.3% 升到 46.3%。',
        '第一桌 BTN 會推約 17%。你拿 KJo，還能碰到約 7.55 組 JTo 和 3.66 組 QJo。第二桌只推約 6.2%，JTo 只剩約一組。跟注要多補 5bb，會被 KJo 壓制的 JTo 卻更少了。',
        '從跟注 EV 反推，KJo 對第一桌 BTN 有約 46.6% equity，跟注多賺約 0.49bb。第二桌只剩 44.4%，連第一桌的門檻都不到，跟注少賺約 0.89bb。'
      ],range:grid('兩桌都先棄到 BTN，換到大盲看 KJo 和 KTo','KJo',{'有效 18bb':'ft-8012-BTN-BB-R18','有效 23bb':'ft-8003-BTN-BB-RAI'},1),
        chart:figure('moved-big-king-jack',3,'看 BTN 的兩列。26bb 和 23bb 是 BTN 自己的碼量，能和大盲打光的分別只有 18bb 和 23bb。',2)},
      {title:'拿 T9s，為什麼補 14bb 要棄，補 16bb 卻能跟？',paragraphs:[
        '大盲固定 17bb。第一桌 CO 推 15bb，只要補 14bb，打平需要 44.4%。第二桌 BTN 推 23bb，多出的 6bb 會退回，補 16bb 要約 45.1%。',
        '扣掉手上的 T9s，CO 推的牌裡還有約 36 組踢腳更大的 Tx、9x，對 BTN 卻只有約六組。底牌中一對時，輸踢腳的機會差很多。T9s 對 CO 約有 41.7% equity，還不夠跟。對 BTN 約有 46.1%，反而可以跟。換成 T8s，兩桌都要棄。'
      ],range:grid('換兩桌比較 T9s，大盲都是 17bb','T9s',{'CO 推 15bb':'s17687-BB-CO-jam','BTN 推 23bb':'ft-8129-BTN-BB-RAI'})},
      {title:'拿 33，看見 CO 會推 22，還要再確認哪一段？',explains:['moved-big-threes'],paragraphs:[
        '換兩桌都推 15bb，其他人都棄，大盲跟注需要約 44.4% equity。HJ 不推 22，CO 六組都推。你拿 33 對 22 有約八成 equity，這六組當然有幫助。',
        '接著把 44 到 77 一起數進來。HJ 約十三組，CO 約二十組。但扣掉你手上的 33，兩家整段全下範圍分別約 69 組和 155 組。你不想遇到的這批對子，占比從約 19% 降到 13%。',
        '完整解裡，33 跟 HJ 少賺約 0.16bb，跟 CO 多賺約 0.92bb。換成 A3s、JTs，也都是對 HJ 棄、對 CO 能跟。這次改變的不只一手 22。'
      ],chart:figure('moved-big-threes',1,'同樣 15bb，UTG 在另一桌極少推。先比較有明顯全下範圍的 HJ 和 CO。',1)},
    ],
    rule:'先確認對手有多常直接推，再看這個尺寸留下了哪些牌。跟高牌要找被自己主導的踢腳，跟小對子要把更大對子的組數除以整段範圍。極少出現的全下，優先記住它為什麼少見。'
  },
  {
    id:'moved-big-nine-six',sources:'moved-big-small-blind moved-big-seven moved-big-eights moved-big-ace-eight',
    replayFrom:'ft-8012-CO-BB-R2',
    title:'對手位置更後，大盲卻棄得更多？先把最小加注和 open jam 分開',
    intro:'八人桌，大盲 18bb 拿 9♠️6🔷。22bb 的 CO 開到 2bb，其他人都棄，平跟比棄牌多賺約 0.10bb。換成 26bb 的 BTN 開到 2bb，跟注反而少賺約 0.02bb。BTN 明明會從更寬的範圍開始打。為什麼大盲沒有跟著放寬？',
    focus:'96o',holding:'9s6d',
    sections:[
      {title:'BTN 多打的牌，有多少直接推了？',paragraphs:[
        'CO 約 27.5% 開到 2bb，只有約 2% 直接推。BTN 約 17% 直接推到身後最深的 18bb，留給 2bb 的只剩約 22%。你現在面對的這個尺寸，BTN 反而用得比較少。',
        '大盲面對 CO 的 2bb 約棄 14.5%，對 BTN 卻棄約 20.5%。96o 剛好跟著這個變化移到棄牌那邊。換成 96s，對 BTN 平跟仍多賺約 0.43bb。先把最靠近邊界的不同花牌挑出來調整。'
      ],range:grid('先切換開池者，看看兩家是用什麼尺寸入池','K9o',{'CO 有 22bb':'f8012-CO','BTN 有 26bb':'f8012-BTN'}),
        chart:figure('moved-big-nine-six',0,'兩種尺寸加起來 BTN 確實入池更多，但你只有面對 2bb 才能再補 1bb 看翻牌。',1)},
      {title:'96o 中一對 9，要擔心哪幾手？',paragraphs:[
        '翻前扣掉你手上的 9，K9o、Q9o、J9o 和 T9o 各剩九組。CO 合計只用約六組開到 2bb，BTN 卻放進將近 36 組。假如翻牌是 9❤️5☘️2♠️，再扣掉桌面那張 9，這四手各自最多剩六組。你中頂對，對這四手卻都輸踢腳。',
        '再換一桌，大盲 26bb，BTN 23bb。BTN 同樣用這 36 組開到 2bb，整段最小加注的範圍卻從約 267 組增到 405 組。這四手約從 13% 降到 9%。再看 96o，這次跟注多賺約 0.07bb。',
        '兩桌雖然都能碰到同樣多的 K9o，遇到它的機會可不一樣。其他一起進到 2bb 的手牌也會影響你的翻後處境。'
      ],range:grid('大盲拿 96o，對兩桌的 BTN 都只要補 1bb','96o',{'大盲 18bb':'ft-8012-BTN-BB-R2','大盲 26bb':'ft-8003-BTN-BB-R2'},1),
        chart:figure('moved-big-nine-six',3,'第一桌是 CO 22bb、BTN 26bb。第二桌是 CO 17bb、BTN 23bb。',2)},
      {title:'小盲已經棄牌，他原本的碼量還有影響嗎？',explains:['moved-big-small-blind'],paragraphs:[
        '另外三桌都是 BTN 25bb、大盲 45bb。小盲 10bb 那桌，BTN 約 5.2% 推、34.8% 最小加注。小盲 20bb 那桌，BTN 只剩約 0.5% 推、42.2% 最小加注。拿 55 來看，第一桌約一半推，後一桌每次都開到 2bb。',
        '輪到大盲時，小盲雖然已棄，BTN 卻是在小盲還能行動時決定怎麼開池。95o 對這兩桌的 2bb，跟注從少賺約 0.01bb 變成多賺約 0.02bb，都在邊界。其他座位的碼量也跟著換，不能把差距都歸給小盲。'
      ],chart:figure('moved-big-small-blind',0,'真正能用在牌桌上的線索，是 BTN 有多常把牌分去直接推。')},
      {title:'拿 A7s，對方留下比較弱的 A，平跟的價值就變了',paragraphs:[
        '換成大盲 16bb。LJ 有 22bb，HJ 有 50bb。兩家都能開到 2bb，但 HJ 會直接推到 16bb 的 ATo、AJo 和 AQo，LJ 幾乎都留在最小加注。HJ 的 2bb 裡反而有九組 A5o 和接近九組 A6o，這是扣掉你手上的 A 以後的數量。',
        '翻出一對 A，A7s 對 HJ 有更多機會向較弱的 Ax 收費。對 LJ 直接推比平跟多賺約 0.04bb，對 HJ 推雖然仍比棄牌多賺約 0.96bb，平跟卻能多賺約 1.10bb。'
      ],range:grid('大盲 A7s 面對兩家的最小加注，哪一桌願意只跟？','A7s',{'LJ':'ft-7965-LJ-BB-R2','HJ':'ft-7965-HJ-BB-R2'}),
        chart:figure('moved-big-seven',3,'這裡只比較推和平跟。對 HJ 留著小踢腳的 Ax 一起看翻牌更有價值。',1)},
      {title:'把 A7s 換成 A8s，這個判斷還能用嗎？',paragraphs:[
        '大盲 17bb，拿 A8s。UTG 15bb 和 HJ 20bb 都開到 2bb。扣掉手上的 A，UTG 用 A2 到 A7 開到 2bb 的牌有約十二組，HJ 約二十四組。大盲對 UTG 推比跟多賺約 0.05bb，對 HJ 推反而少賺約 0.05bb。',
        '同一桌改拿 22，對 HJ 推卻比平跟多賺約 0.20bb。剛才想留下來的 A7、A6，對 22 變成了兩張高牌。對手多開弱 A 的時候，值得多留一些同樣中 A 卻能贏踢腳的牌平跟，小對子就未必。'
      ],range:grid('同桌看 A8s 和 22 對兩種開池範圍怎麼打','A8s',{'UTG 15bb':'ft-8129-UTG-BB-R2','HJ 20bb':'ft-8129-HJ-BB-R2'})},
      {title:'兩桌開池範圍很像，才回頭看自己多冒多少風險',explains:['moved-big-eights'],paragraphs:[
        '最後回到最前面兩桌，兩位 UTG 開到 2bb 都約 16%。大盲拿 88 對兩段範圍的 equity 也都約 51%。這次可以把注意力放在自己的碼量。',
        '18bb 要再放 17bb 去搶 4.5bb，推比平跟多賺約 0.43bb。加深到 26bb，還是搶同一個底池，風險卻多了 8bb，推反而比平跟少賺約 0.08bb。改成加到 7.5bb，和平跟只差不到 0.01bb。'
      ],chart:figure('moved-big-eights',2,'六個動作對棄牌都賺超過 1bb。只比較能不能贏，分不出來哪一桌值得推。')},
    ],
    rule:'要拿開池位置推估大盲能守多寬，先扣掉對手會直接全下的牌。面對最小加注，優先調整容易輸踢腳的邊緣牌。若對方兩桌選牌很像，再看自己全下多冒多少風險。'
  },
  {
    id:'moved-big-sixteen',sources:'moved-big-twenty-two moved-big-two-point-one moved-big-utg-eights moved-big-sevens',
    title:'16 到 45bb 大盲怎麼分配 3bet 和全下？先試著把兩家的碼量對調',
    intro:'大盲拿 A♠️7♠️，看到 UTG 最小加注。你有 22bb，他有 58bb，平跟。如果大盲有 34bb，UTG 只剩 16bb，A7s 幾乎每次都推。直覺上像是有他兩倍籌碼就可以打兇一點。要驗證這個想法，先找兩桌有效籌碼相同、雙方深淺剛好相反的牌局。',
    focus:'A7s',holding:'As7s',
    sections:[
      {title:'兩次都打 22bb，換成對手可能出局，77 會多推嗎？',paragraphs:[
        '第一桌 LJ 有 28bb，大盲 22bb。第二桌 LJ 有 22bb，大盲 34bb。LJ 都開到 2bb，其他人棄牌。你在大盲拿 77，第一桌輸了出局，第二桌輸了還有 12bb。',
        '兩位 LJ 都約 24% 最小加注。大盲兩桌都約 6% 推 22bb，77 也都推，推比加到 7bb 各多賺約 0.08bb。只算 Chip EV，你不會因為能淘汰對手就額外拿到獎勵。兩次都是再放 21bb 去搶 4.5bb。',
        '換成 HJ，兩桌開池都約 28%，但有效籌碼從 22bb 變 28bb。大盲推從約 7.8% 降到 2.4%。77 第二桌約九成加到 7.5bb，不過推和加到 7.5bb 的 EV 只差約 0.015bb，還是要看整段範圍。'
      ],range:grid('大盲對 LJ 和 HJ，固定 77，先比兩次有效 22bb','77',{'LJ 28，大盲 22':'ft-8049-LJ-BB-R2','LJ 22，大盲 34':'ft-8037-LJ-BB-R2','HJ 28，大盲 34':'ft-8037-HJ-BB-R2'},1),
        chart:figure('moved-big-twenty-two',1,'兩桌都把較深的籌碼換到大盲，但只有對 HJ 時兩家能打光的碼量也變了。',2)},
      {title:'再把 LJ 固定在 29bb，自己多 9bb 會怎樣？',paragraphs:[
        'LJ 一樣開到 2bb。大盲拿 77，17bb 那桌對整段開池範圍有約 50.5% equity，26bb 那桌有約 50.8%。可是第一桌直接推比平跟多賺約 0.90bb，第二桌卻少賺約 0.15bb。',
        '兩桌都只要補 1bb 就能看翻牌，推卻要分別再拿出 16 和 25bb。五成左右的勝率算進了對手會棄掉的牌。要多冒 9bb 風險，得看有多少牌能打掉，以及真正跟注的那一段有多少更大的對子。',
        '反過來，把大盲再縮短到 11bb，拿 77 推比平跟多賺約 0.73bb，卻比剛才 17bb 的優勢小。能打的金額減少，對手要補的跟注也跟著變便宜。'
      ],range:grid('看 77，LJ 都有 29bb，但大盲能打的金額不同','77',{'大盲 17bb':'ft-8129-LJ-BB-R2','大盲 26bb':'ft-8003-LJ-BB-R2','大盲 11bb':'ft-7992-LJ-BB-R2'})},
      {title:'回到 A7s，16bb 換到哪一個位置，大盲就對誰推',paragraphs:[
        '第一桌 UTG 有 58bb、UTG+1 有 16bb。第二桌前兩家碼量對調。兩桌大盲都超過 16bb。遇到其中一人開到 2bb，大盲拿 A7s 對兩個 16bb 幾乎都推，對兩個 58bb 卻都不推。',
        '一張 A 不論在哪一桌，都能擋掉一半 AA 和四分之一 AK。但搶同樣的 4.5bb，推到 16bb 要再放 15bb，推到 34bb 要再放 33bb。對兩個 16bb，推比平跟都只多約 0.05bb。對較深的兩家，推分別少賺約 0.12bb 和 0.41bb。',
        '兩桌 UTG 都約 17% 開到 2bb。不過 UTG 有 58bb 時，55 全開、A9o 全棄。只剩 16bb 時，55 全棄，A9o 反而開約 44%。整體比例差不多，對手拿哪些牌開也有變化，不能把 A7s 的差距全部歸因於碼量。'
      ],range:grid('換到開池方，先比兩位 UTG 的 A9o 和 55，再移到 UTG+1','A9o',{'UTG 58bb':'f8049-UTG','UTG 16bb':'f8037-UTG','UTG+1 58bb':'f8037-UTG+1','UTG+1 16bb':'f8049-UTG+1'},2),
        chart:figure('moved-big-sixteen',2,'每列標的是開池者自己的碼量。前兩列大盲 22bb，後兩列大盲 34bb。',1)},
      {title:'對 BTN，加深後不推了，這些牌去哪裡？',paragraphs:[
        'BTN 開到 2.1bb。大盲 22bb 的時候，全下約 18%，加到 6.82bb 約 5%。大盲 34bb 的時候，全下只剩約 7%，加到 8.4bb 卻升到約 12%。只看全下率，會高估大盲收緊多少。',
        'A8o 是一種調整。兩桌對 BTN 開池範圍都有約 54% 到 55% equity，22bb 推比平跟多賺約 0.12bb，34bb 推卻少賺約 0.12bb，主要改成平跟。',
        'JJ 和 KQs 是另一種調整。22bb 直接推，34bb 幾乎都加到 8.4bb。拿 JJ，BTN 開池的 88、99、TT 合計 18 組都還在。如果其中一部分跟到 8.4bb，翻牌底池有 18.3bb，有效後手 25.6bb。翻出 7☘️4❤️2♠️，這些牌也都是超對，JJ 就有機會繼續拿價值。這次 JJ 推比加到 8.4bb 少賺約 0.39bb。'
      ],range:grid('BTN 開到 2.1bb，追蹤 A8o、JJ、KQs 改去哪裡','A8o',{'大盲 22bb':'ft-8049-BTN-BB-R2p1','大盲 34bb':'ft-8037-BTN-BB-R2p1'}),
        chart:figure('moved-big-two-point-one',4,'負數表示用另一個 3bet 尺寸比推好。34bb 最值得留下後手的是 JJ。',2)},
      {title:'為什麼 22 和 33 到了 34bb 還在推？',explains:['moved-big-utg-eights'],paragraphs:[
        '同一個 BTN 的 T9s 和 87s，對 22 都是兩張高牌，對 JJ 卻都是兩張小牌。讓這些牌繼續看翻牌，兩手承擔的風險不同。22、33 在這桌幾乎都推，22 改加到 8.4bb 就少賺約 0.35bb。',
        '不過 22 推比平跟也只多賺約 0.02bb。換到另一端，45bb 的大盲拿 88，對 15bb 的 UTG 推比平跟多賺約 0.79bb。對 100bb 的 UTG，推到 45bb 卻比平跟少賺約 2bb。兩桌對手開池都在 16% 到 18% 之間，能打光的碼量差了三倍。',
        '改拿 AA，對 15bb 的 UTG 約 99% 只跟，對 100bb 的 UTG 卻每次加注。兩家有效 45bb，若加到 8.5bb 被跟，翻牌底池已經有 18.5bb。先把底池做大，才更容易向較弱的牌拿到剩下的 36.5bb。'
      ],chart:figure('moved-big-utg-eights',2,'固定大盲 45bb。標示 100bb 的 UTG 最多只能跟到 45bb。',1)},
    ],
    rule:'非對稱碼量先看兩家能打光多少。有效籌碼變深，邊緣 Ax 常改成平跟，大對子則更想加注後保留籌碼，向較弱的牌拿價值。全下減少以後，分清這兩種去向，比只背推多少更有用。'
  },
  {
    id:'moved-big-jack-eight',sources:'moved-big-cover moved-big-suited-queen moved-big-cutoff-queen',
    title:'大盲是全桌最大碼，哪些牌要留在平跟，哪些值得把底池打大？',
    intro:'你在大盲有 52bb，八人桌最大碼。HJ 有 46bb，開到 2bb。你拿 J♠️8♠️ 約 62% 加到 9bb，換成 A♠️J♠️ 卻只跟。兩手都能做同花，中一對 J 時 AJs 還更容易拿價值。為什麼會想用踢腳差的那一手加注？',
    focus:'J8s',holding:'Js8s',
    sections:[
      {title:'先把一對 J 打到攤牌，看看平跟留下了什麼',paragraphs:[
        'HJ 拿 KJo、QJo、JTo 開池。你拿 J8s 對這三手都只有約三成 equity。換成 AJs，每一手都有七成以上。翻出 J❤️6🔷2☘️，同樣中頂對，前面那三手都贏 J8s，卻都輸給 AJs。',
        '你平跟，這三種牌都能留下來。只要 HJ 面對 3bet 會棄掉其中一部分，J8s 就有機會打掉比自己好的牌，AJs 卻少了一些能收費的對象。這裡能確定的是兩手平跟的價值不同，不能只看開池範圍就指定哪一手一定會棄。',
        '看完整解。J8s 加到 9bb 比平跟只多賺約 0.005bb。你把它留在平跟，代價很小。AJs 改成加注就少賺約 0.19bb。拿來當詐唬的牌，先從平跟收益沒有那麼好的地方選。'
      ],range:grid('大盲面對 HJ 的 2bb，從 AJs 沿著同花 Jx 看到 J8s','J8s',{'有效 46bb':'ft-7802-HJ-BB-R2'}),
        chart:figure('moved-big-jack-eight',2,'加注比平跟多賺多少？J8s 和 J9s 雖然頻率差很多，兩手都在打平附近。',1)},
      {title:'換成 BTN 開池，AJs 為什麼改成每次 3bet？',paragraphs:[
        '同一桌，CO 有 49bb，約 36% 開到 2.1bb。BTN 有 34bb，約 48% 開到 2bb。大盲拿 AJs 對前者的開池範圍有約 61% equity，對後者有約 63%。兩邊都很強，但對 CO 平跟比加注多賺約 0.15bb，對 BTN 則是加到 8bb 多賺 0.27bb。',
        '除了 BTN 起手更寬，剩下能打的碼量也不同。對 CO 加注被跟，還有約 39.55bb 有效後手。對 BTN 加到 8bb 被跟，底池 17.5bb，只剩 26bb 有效後手。遇到較弱的 Ax 跟進來，再中頂對，就有機會把更多籌碼打進去。',
        '從 HJ、CO 看到 BTN。K8o 和 Q8o 前兩家都棄，到了 BTN 卻每次開池。大盲拿 AJs 每次 3bet，確實能對到更寬的開池範圍。這裡只看到哪些牌會開，還不能斷定這兩手都會跟到 8bb。'
      ],range:grid('三家率先入池，大盲要面對的 Jx 和較弱的高牌有多少？','K8o',{'HJ 46bb':'f7802-HJ','CO 49bb':'f7802-CO','BTN 34bb':'f7802-BTN'},2),
        chart:figure('moved-big-jack-eight',4,'從前位到 CO，這手 AJs 都更願意平跟。直到面對 34bb 的 BTN，3bet 才有明顯優勢。')},
      {title:'換成 AQs，把有效籌碼固定在 35bb 再比一次',paragraphs:[
        '另外三桌大盲都 45bb，開池者各有 35bb。UTG+1、LJ、HJ 都開到 2bb。扣掉你拿的一張 A 和一張 Q，三家的 AA、KK、QQ、AK 幾乎都還有 24 組。你擋掉的強牌數量差不多。',
        '改看 A8o 到 AJo，UTG+1 只有約二十組，LJ 有 27 組，HJ 有完整 36 組。大盲用 AQs 加到 8bb，對 UTG+1 比平跟少賺約 0.16bb，對 LJ 打平，對 HJ 多賺約 0.02bb。',
        'HJ 這桌 AQs 雖然約 98% 加注，收益差距卻很小。實戰先記面對較緊的前位可以留在平跟。往後一位，多出的是原本有機會被你主導的牌，才逐漸有理由把底池打大。'
      ],range:grid('都能打 35bb，AQs 從哪裡開始拿來 3bet？','AQs',{'UTG+1':'ft-7949-UTG+1-BB-R2','LJ':'ft-7941-LJ-BB-R2','HJ':'ft-8051-HJ-BB-R2'},1),
        chart:figure('moved-big-suited-queen',2,'三家都是開到 2bb、大盲可以加到 8bb。其他座位碼量不同，這裡比較的是三桌實際策略。',2)},
      {title:'AQo 和 88 想加注，也未必要推到底',explains:['moved-big-cutoff-queen','moved-big-cover'],
        paragraphs:[
        '先固定 CO 開池，三桌用 2bb 的比例都約 32% 到 33%。大盲拿 AQo 對這些牌約有六成 equity。有效 30bb 時，直接推和加到 7.5bb 幾乎打平。加深到 40bb，推比加到 8.5bb 少賺約 0.06bb。到有效 45bb，差距擴大到約 0.24bb。',
        '再回到最大碼 52bb 那桌。大盲拿 88，對 LJ 31bb 不推，對 BTN 34bb 卻會推。LJ 約 24% 開池，BTN 約 48%。88 對兩段開池範圍的 equity 差了約 6%。這次多冒 3bb 風險，卻有機會打掉更多 BTN 會開池的牌。',
        '對 BTN，88 推比平跟多賺約 0.77bb，卻只比加到 8bb 多賺 0.07bb。最該調整的是別還在平跟，至於加到哪裡，兩種都比原本好。'
      ],chart:figure('moved-big-cover',3,'同桌 CO 有 49bb，對他推反而比一般 3bet 少賺約 0.37bb。',1)},
    ],
    rule:'大碼在大盲，先看平跟能留下多少會輸你踢腳的牌，再看加注被跟剩幾倍底池。對方開得越寬，值得加注的牌可以增加。要選全下還是留後手，記得把有效籌碼放回來一起看。'
  },
  {
    id:'moved-big-button-nine',sources:'moved-big-cheaper-nine moved-big-seventh-kicker moved-big-split-ace',
    title:'大盲把你推回去，開池的 K9s 和 A7o 到底要怎麼記？',
    intro:'八人桌，CO 有 15bb，BTN 有 20bb，小盲 26bb，大盲 17bb。先打 Chip EV。你在 BTN 開到 2bb，小盲棄牌，大盲推。K♠️9♠️ 幾乎每次跟，K♠️T🔷 幾乎每次都棄。這兩手差得有看起來這麼多嗎？',
    focus:'K9s',holding:'Ks9s',
    sections:[
      {title:'先把四種 Kx 排在一起，找出不能混淆的兩端',paragraphs:[
        '大盲推 17bb，你補 15bb 爭 35.5bb，需要約 42.25% equity。拿 K9s，從原解跟注 EV 反推，能分到約 42.31%。KTo 約 41.88%。兩手只差不到 0.5%，剛好在門檻兩邊。',
        '再往兩側看。K9o 跟注少賺約 1.15bb，KTs 跟注多賺約 0.95bb。K9s 偶爾漏跟一次，卻只少賺約 0.02bb。先記住 KTs 和 K9o 不要打反，剩下兩手再看對手推哪些牌。',
        '例如遇到 KQo，兩手踢腳都輸，K9s 多了同花的機會，約有 30% equity，KTo 只有約 26%。但遇到 A9o，K9s 剩約 30%，KTo 卻有約 42%。一張 9 會不會和對手重複，比單純比較 9 和 T 哪張大更有用。'
      ],range:grid('BTN 面對大盲的 17bb，沿著同花和不同花兩邊比較','K9s',{'BTN 跟注範圍':'s17687-BTN-BB3-jam'}),
        chart:figure('moved-big-button-nine',1,'四手起初都開到 2bb。現在只比較遇到全下時跟注和棄牌的差距。',1)},
      {title:'同桌換到 CO，只補 13bb，K9s 怎麼反而要棄？',explains:['moved-big-cheaper-nine'],paragraphs:[
        'CO 只剩 15bb，開到 2bb，大盲推到 15bb。這次補 13bb 爭 31.5bb，只需要 41.27% equity。可是 K9s 能分到的部分也降到約 41.02%，跟注少賺約 0.08bb。',
        '大盲面對 CO 的最小加注，A9s、QQ 幾乎都推，AKo 也推。扣掉你的 K 和 9，合計約 17.9 組。換成 BTN 開池，這三手全下只剩約 4.9 組，而整個全下範圍還比對 CO 時寬。',
        '更值得記的是，CO 的 K9s 最初約 97% 直接推，只有約 0.11 組開到 2bb。換成 BTN 四組都開到 2bb。兩次跟注 EV 都在邊界，但你更常需要做決定的是 BTN。'
      ],range:grid('大盲對 CO 和 BTN，點 A9s、QQ 和 AKo 看全下的部分','A9s',{'CO 開池':'s17687-BB-CO','BTN 開池':'s17687-BB-BTN'},1),
        chart:figure('moved-big-cheaper-nine',0,'另列的一桌是 BTN 開池、面對 15bb。價格和 CO 相同，K9s 卻有約 42% equity。',2)},
      {title:'A7o 只跟約 17%，大盲怎麼會更常遇到它？',paragraphs:[
        '回到 CO，開到 2bb 遇到大盲推 15bb。A7o 約 17% 跟，A8o 每次都跟。只看這一步，好像全下被跟的時候應該比較常遇到 A8o。',
        '但是 A7o 有約 6.39 組先開到 2bb，A8o 只有約 0.67 組，其他都自己先推了。乘回跟注頻率，A7o 最後約 1.07 組，A8o 還是只有約 0.67 組。這是還沒指定大盲底牌時的比較。',
        '再看 A9o 和 A9s。前者每次直接推，完全走不到這裡。後者四組都開到 2bb，遇到大盲推再每次跟。把這兩步一起記，才知道自己的跟注範圍裡為什麼會有一整排同花 A。'
      ],range:grid('CO 第一次開池和第二次跟注，分開看 A7o、A8o','A7o',{'CO 第一次決定':'s17687-CO','大盲推到 15bb':'contrast-s17687-BB-CO-R15'}),
        chart:figure('moved-big-seventh-kicker',2,'A7o 比 A8o 留下更多組。原本沒走最小加注的牌，不用再分配一次跟注頻率。',1)},
      {title:'同樣的籌碼換成決賽桌，連第一步都要重看',explains:['moved-big-split-ace'],paragraphs:[
        '現在換成千人賽最後八人。只算籌碼時，CO 的 ATo 十二組都直接推。到了決賽桌，這十二組都開到 2bb。碰到大盲推，ATo 約 79% 跟，A9s 卻只有約 6% 跟。',
        '只拿大盲會推的範圍估單挑，兩手都約 49.3% equity。把另外六家的棄牌資訊也算進去，已經被棄掉的牌會影響對手的底牌和接下來的公共牌。估計 A9s 約 49.94%，ATo 約 50.43%，兩手相差不到 0.5%。',
        '原解裡 CO 的 A9s 跟注少約 0.019 獎金 EV，ATo 多約 0.022。換到 BTN，這兩手都每次跟。CO 輸了出局，BTN 輸了還有 3bb，卻會掉到全桌最短。兩家對大盲的風險溢價其實都接近 9%，還得看實際價格和大盲對哪一家推。'
      ],chart:figure('moved-big-split-ace',9,'圖裡的單位是決賽桌的獎金 EV，前面則是 bb。比較兩桌時先看各自哪個動作較好。',1)},
    ],
    rule:'先追蹤一手牌有多少組開到 2bb，才決定遇到全下要跟多少。記邊界時兩邊各多看一手。KTs 和 K9o 打反的代價，遠大於漏掉一次剛好能跟的 K9s。'
  },
  {
    id:'moved-big-isolate-king',sources:'moved-big-return-king moved-big-isolate-jack moved-big-return-jack',
    title:'小盲推 10bb，大盲用 15bb 隔離，主池和邊池要怎麼分開算？',
    intro:'八人桌打 Chip EV，LJ 有 35bb，開到 2bb。其他人棄到小盲，他推 10bb。你在大盲有 15bb，拿 K♠️Q♠️。只看小盲的全下範圍，你估計有約 42% equity，已經超過單挑打平需要的 39%。為什麼大盲還是幾乎每次棄牌？',
    focus:'KQs',holding:'KsQs',
    sections:[
      {title:'大盲推 15bb，有時只要再放 9bb',paragraphs:[
        '這組解的大盲只能推或棄。你推到 15bb，LJ 棄牌，多出的 5bb 會退回來。兩家各放 10bb，底池裡還有 LJ 的 2bb 和前注 1bb。你補 9bb 爭 23bb，打平需要約 39.1% equity。',
        'LJ 跟注，你才真的要再放 14bb。三個人各出 10bb，加上前注，主池 31bb。你和 LJ 又各放 5bb，這 10bb 的邊池只有你們兩個能拿。',
        '想像最後小盲最大，你第二，LJ 最小。你輸掉主池，卻能拿回 10bb 邊池。跟現在棄牌比，這次推少了 4bb。只問自己能不能同時贏過兩家，很容易低估這種結果。'
      ],chart:figure('moved-big-isolate-king',0,'大盲還要放多少，和最後能贏多少，取決於 LJ 願不願意補那 13bb。',1)},
      {title:'從 LJ 開池換到 HJ，小盲多推了哪些 Kx？',paragraphs:[
        'LJ 開池，小盲約 13.4% 推。扣掉你手上的 K 和 Q，小盲推的 AK、AQ 加起來還有 24 組，KJs 卻只有約 0.59 組。換成 HJ 開池，AK 和 AQ 一樣多，KJs 的三組卻都推，還多了約 3.83 組 KJo。QJ 呢？對這兩個位置都不推。所以對手多推的這幾組，都是雙方中 K 時，你能靠 Q 踢腳贏的牌。',
        '只對小盲，KQs 的估計 equity 從約 41.7% 升到 43.1%。把開池者也能跟的情況算進去，完整解從推比棄牌少賺約 0.07bb，變成多賺約 0.37bb。換成 BTN 開池，小盲連不同花的 KJ 和 QJ 都推，KQs 推可以多賺約 1.16bb。'
      ],range:grid('小盲推 10bb，大盲哪些牌願意再推到 15bb？','KQs',{'LJ 開池':'fu-8026-LJ-BB','HJ 開池':'fu-8026-HJ-BB','BTN 開池':'cold-8026-BTN-BB'}),
        chart:figure('moved-big-isolate-king',2,'小盲多推的牌裡，KQs 最想遇到的是和自己共用一張高牌、踢腳卻更小的對手。',1)},
      {title:'換你坐 LJ，拿同一手 KQs，反而剛好可以跟',paragraphs:[
        '你已經開到 2bb，現在要補 13bb。先只比大盲的推牌，KQs 估計有 38.5% equity。把它當成邊池的粗估，10bb 裡約能拿回 3.85bb。剩下還要從 31bb 主池拿回 9.15bb，約占 29.5%。',
        '這一步還沒算小盲已經拿走哪些牌。如果小盲拿很多 Ax 推，大盲能拿到 AK 的機會也會受影響。實際決定用完整解，LJ 拿 KQs 跟注多賺約 0.10bb，換成 KQo 少賺約 1.27bb。',
        '大盲拿 KQs 不太推，卻不妨礙 LJ 拿 KQs 跟。兩家付的錢不同，要對付的範圍也不同。'
      ],range:grid('兩盲都推了，開池者補 13bb 的跟注範圍','KQs',{'UTG+1':'response-8026-UTG+1-F-R2-F-F-F-F-RAI-RAI','LJ':'response-8026-LJ-F-F-R2-F-F-F-RAI-RAI','HJ':'response-8026-HJ-F-F-F-R2-F-F-RAI-RAI'},1),
        chart:figure('moved-big-return-king',5,'三家都能跟到底，但手中的 KQs 只有到 LJ 才跨過打平門檻。',2)},
      {title:'拿 AJo 和 ATs，為什麼同花反而比踢腳重要？',explains:['moved-big-isolate-jack','moved-big-return-jack'],
        paragraphs:[
        '這次 UTG+1 開到 2bb。大盲 AJo 對小盲的全下牌約有 46% equity，ATs 約 45%。只對 UTG+1 開池範圍比，AJo 也領先。但推到 15bb 的頻率，AJo 約六成，ATs 卻幾乎每次推。',
        '要估邊池，得改看 UTG+1 真正會跟到底的牌。他連 AQo 都只跟約七成，AJo 完全不跟。原本你拿 AJo 很想遇到的 ATs、ATo、A9s 也都棄牌。對上 AKo 和 AQo，ATs 反而都比 AJo 多約 4% 到 5% 的 equity。',
        '所以被 UTG+1 跟注時，單看兩家，AJo 約有 31.4% equity，ATs 卻有約 33.8%。回到完整解，推 AJo 多賺約 0.015bb，ATs 多賺約 0.09bb。差距很小，卻能看清楚該拿哪一段範圍來比。'
      ],chart:figure('moved-big-return-jack',2,'同一位 UTG+1，從開池範圍換成跟注兩家全下的範圍，兩手的 equity 排序就反過來了。',1)},
    ],
    rule:'隔離短碼，先算另一家棄牌時能退回多少。對方跟，就把主池和邊池分開。主池得贏過兩家，邊池只對付開池者願意跟到底的牌。換一張踢腳，兩個底池的收益不一定往同一邊走。'
  },
  {
    id:'moved-big-isolate-fives',sources:'moved-big-return-fives',
    title:'大盲拿 55 想隔離小盲，為什麼 CO 開池比 BTN 開池更有利？',
    intro:'八人桌，小盲剩 10bb，你在大盲有 15bb。CO 或 BTN 開到 2bb，小盲推。你拿 5♠️5🔷，最希望小盲有一堆 22、33、44。BTN 開池時，小盲確實多推了大約九組這樣的牌，結果大盲自己再推 15bb，卻比 CO 開池那桌少賺約 0.17bb。',
    focus:'55',holding:'5s5d',
    sections:[
      {title:'小盲的全下範圍，的確是對 BTN 時比較好打',explains:['moved-big-isolate-fives'],paragraphs:[
        'CO 開池，小盲推的 22 到 44 合計約六組。換成 BTN 開池，增加到約十五組。TT 到 AA 對兩家都幾乎每次推，約三十組。扣掉大盲的 55，小盲整段全下範圍從約 243 組增加到 359 組，所以這三十組大對子的占比從約 12% 降到 8%。',
        '大盲拿 55，只和小盲比，估計 equity 從約 47% 升到 52%。只要開池者棄牌，補 9bb 就能爭 23bb，門檻約 39%。能單挑的時候兩桌都很賺。'
      ],range:grid('小盲剩 10bb，面對 CO 和 BTN 的 2bb，拿 22 到 44 會推嗎？','33',{'CO 開池':'cold-8026-CO-SB','BTN 開池':'cold-8026-BTN-SB'}),
        chart:figure('moved-big-isolate-fives',1,'固定大盲拿 55。兩桌小盲會推的 66 以上對子一樣多，增加的是比 55 小的對子。',1)},
      {title:'先看 BTN 有多少牌會直接全下',paragraphs:[
        'CO 有 40bb，身後最深是 BTN 20bb。CO 約 19% 開到 2bb，約 11% 直接加到 20bb。BTN 有 20bb，後面最深是大盲 15bb。BTN 約 25% 直接推到 15bb，留在 2bb 的只剩約 13%。',
        '看 AKo 特別清楚。CO 十二組都開到 2bb，BTN 卻幾乎全推。AA 和 99 在兩個位置則都是每次開到 2bb。拿 55 當然更希望碰到 AKo，現在你在 BTN 的最小加注裡卻很難再遇到它。',
        '所以小盲和開池者有兩個相反的變化。小盲的 TT 以上從約 12% 降到 8%，開池者的 TT 以上在 2bb 裡卻從約 12% 升到 18%。'
      ],range:grid('開池方換一個位置，哪些牌會留在最小加注？','AKo',{'CO 40bb':'s17636-CO','BTN 20bb':'s17636-BTN'},1),
        chart:figure('moved-big-isolate-fives',4,'開池者這兩列只算開到 2bb 的牌。見到兩家全下以後願意跟多少，接著還要再算一次。',2)},
      {title:'隔離沒成功，大盲要多爭一個 10bb 邊池',paragraphs:[
        '大盲一推，CO 約 31% 跟，BTN 約 38% 跟。兩家只要跟注，三人一起爭 31bb 主池。大盲和開池者還各多放 5bb，單獨爭另外的 10bb。',
        '扣掉大盲的 55，從有跟注明細的組合來看，CO 有約 78 組會跟，BTN 約 64 組。99 到 AA 都是完整 36 組，占比分別約 46% 和 56%。BTN 會跟的總組數反而少，因為最初留在 2bb 的牌就少。',
        '對兩段跟注範圍單挑，55 的估計 equity 從約 35% 降到 32%。跟 BTN 打的時候，你更常要爭這個邊池，對面還更常是大對子。之前只看小盲的好處，沒有全部留下來。'
      ],chart:figure('moved-big-return-fives',4,'後兩列只用大盲和開池者的牌估算。主池還有小盲，最後的全下 EV 要看完整解。',1)},
      {title:'換到開池者，先確認自己還有哪些對子能跟',paragraphs:[
        'CO 拿 66 約八成直接加到 20bb，還有約 1.28 組開到 2bb。遇到兩盲全下，這些 66 再補 13bb 跟，多賺約 0.13bb。換成 55，跟注少賺約 0.69bb。',
        'BTN 拿 55、66、77 都已經先推了，88 才留下約 2.08 組最小加注。這些 88 遇到兩家全下，跟注多賺約 3.16bb。範圍圖上沒看到 66，先回去看它第一次做了什麼。'
      ],range:grid('兩盲都推，換開池方決定。點 88，再往下找留下的對子','88',{'CO 補 13bb':'response-8026-CO-jam','BTN 補 13bb':'response-8026-BTN-jam'},1)},
      {title:'拿 99 和 A5s，剛才的規律還在嗎？',paragraphs:[
        '回到大盲。拿 55，對 CO 開池推多賺約 0.37bb，對 BTN 多賺約 0.20bb。換成 99，兩桌各多賺 2.74bb 和 1.81bb，差距反而更大。',
        '換 A5s，對 CO 開池推少賺約 0.68bb，對 BTN 卻多賺約 0.29bb。這次你能擋到一半 AA，卻也不再有一對領先小盲的 22 到 44。結論跟著你要對付的牌一起變。'
      ],range:grid('大盲 15bb，面對小盲全下，先看 55 和 99，再換 A5s','55',{'CO 開，SB 推':'cold-8026-CO-BB','BTN 開，SB 推':'cold-8026-BTN-BB'}),
        chart:figure('moved-big-isolate-fives',5,'55、88、99 在兩桌都能推，A5s 才是要換打法的那一手。',1)},
    ],
    rule:'小盲推得更寬，先確認大盲能不能真的把他隔離出來。把開池者留在 2bb 的牌挑出來，再比較他有多常跟，以及跟注裡哪些牌會讓你的邊池特別難贏。'
  },
  {
    id:'moved-big-cold-king',sources:'moved-big-cold-aces moved-big-last-king moved-big-last-kicker',
    title:'大盲 34bb 冷 4b，為什麼加到 14bb 可以留這麼多 AA 和 KQs？',
    intro:'八人桌，UTG 有 22bb，開到 2bb。小盲有 36bb，加到 7bb。你在大盲有 34bb，拿 K♠️Q♠️。原解約一半加到 14bb，一半直接推。開池者只剩 20bb，兩個尺寸都能給他很大壓力。真正要多考慮的是小盲還能怎麼打。',
    focus:'KQs',holding:'KsQs',
    sections:[
      {title:'同樣推 34bb，誰跟注會決定你要冒多少風險',paragraphs:[
        '只有 UTG 跟，超過他 22bb 的 12bb 會退回來。你再投入 21bb，爭兩人各 22bb、小盲留下的 7bb 和前注，合計 52bb。',
        '只有小盲跟，你要再放足 33bb 爭 71bb。兩家都跟，主池三人各 22bb 加前注，有 67bb。你和小盲另外各放 12bb，還要單獨爭 24bb 邊池。這桌能讓你出局的只有小盲。'
      ],chart:figure('moved-big-cold-king',1,'先把各種跟注分開。只有 UTG 跟的時候，你不需要把後面十二個大盲一起冒險。',1,'大盲推 34bb，最後能爭多少籌碼？')},
      {title:'KQo 擋掉的強牌和 KQs 一樣多，也能加嗎？',paragraphs:[
        '小盲對 UTG 拿 KK、QQ 都加到 7bb。你拿 KQs，原本十二組 KK 和 QQ 合計只剩六組。AK、AQ 按加注比例算，也從沒有阻擋時的約十九組減到十四組。換成 KQo，這四手減少的組數完全一樣。',
        '可是 KQs 加到 14bb 多賺約 0.64bb，推多賺約 0.65bb。KQo 加到 14bb 少賺約 0.13bb，推更少賺約 0.74bb。即使擋到同樣的強牌，被跟注以後能不能靠同花反超、加到 14bb 又遇到全下能不能跟，仍然會影響第一步。'
      ],range:grid('大盲面對小盲 3bet，從 KQs 和 KQo 回頭看 AA、KK','KQs',{'UTG 開，小盲 7bb':'cold-8011-UTG-BB','HJ 開，小盲 7.5bb':'fu-8011-HJ-BB'}),
        chart:figure('moved-big-cold-king',3,'把 98s 當作沒有擋到這四手的參考。同花和不同花的 KQ 擋掉的組數一樣。',1)},
      {title:'看到加到 14bb，為什麼還要先想到 AA？',explains:['moved-big-cold-aces'],paragraphs:[
        'UTG 開、小盲加到 7bb，整桌還沒指定底牌。大盲用 14bb 的約十七組裡，AA 就有六組，另有約兩組 KK、三組 AQo、兩組 KQs。QQ 反而全部直接推。',
        '開池者換成 38bb 的 HJ，小盲加到 7.5bb。大盲拿 AA 只剩約 4% 加到 15bb。可是看到大盲這麼加，他有 AA 的機會仍然超過三成。原因是加到 15bb 的所有牌只剩約 0.69 組，光 AA 就約 0.25 組。',
        '你拿到 AA 會不會選這個尺寸，和你看到這個尺寸有多常碰到 AA，是兩道不同的問題。這裡的比例還沒扣掉你自己的牌。'
      ],chart:figure('moved-big-cold-aces',1,'看 HJ 那兩列要把 0.25 除以 0.69。這個尺寸非常少見，精確比例要留意收斂和顯示誤差。',1)},
      {title:'大盲從 14bb 改成推，UTG 幾乎沒有多棄牌',paragraphs:[
        '換回 UTG 22bb 開到 2bb。大盲加到 14bb，UTG 約 83.38% 棄牌。大盲直接推 34bb，他約 83.39% 棄牌。拿 JJ 面對 14bb，UTG 自己推到 22bb 多賺約 0.51bb。遇到大盲直接推，跟注卻能多賺約 3.09bb。大盲把 AA 留在較小的尺寸，五組多 TT 卻直接推了。',
        'UTG 一棄，小盲面對 14bb 可以再補 7bb 看翻牌，也能推回來。面對 34bb 就只能跟或棄。固定大盲拿 KQs，估計加到 14bb 約 48% 能讓兩家都棄，直接推約 52%。多拿到幾次底池，也要多承擔被小盲跟到底的風險。'
      ],range:grid('UTG 棄牌以後，小盲的 99 和 AQs 怎麼回應？','99',{'大盲加到 14bb':'response-8011-SB-R2-F-F-F-F-F-R7-R14-F','大盲推 34bb':'response-8011-SB-R2-F-F-F-F-F-R7-RAI-F'},1),
        chart:figure('moved-big-last-king',1,'UTG 拿 JJ 和 AKo，兩個尺寸最多都只打到 22bb，但對面願意放進去的牌不同。')},
      {title:'小盲再推，KQs 和 KJs 只差一張踢腳',explains:['moved-big-last-kicker'],paragraphs:[
        '大盲已加到 14bb，UTG 棄牌，小盲推。你再補 20bb 爭 71bb，只需要約 28.2% equity。KQs 擋到一半 QQ，卻還留下接近六組 JJ。KJs 擋到一半 JJ，反而留下六組 QQ。',
        '對上 JJ，KQs 有兩張高牌，約有 46% equity。KJs 少了一張能反超的高牌，只有約 36%。只用這兩手牌對小盲的全下範圍試算，KQs 有約 30.1%，KJs 只有約 28.1%。',
        '用原解的跟注 EV 反推，兩手平均分回的底池比例約為 29.9% 和 28.0%。兩種算法都顯示 KJs 非常接近跟注門檻。KQs 跟注多賺約 1.25bb，KJs 跟注卻少賺約 0.14bb。'
      ],chart:figure('moved-big-last-kicker',5,'單看大盲已經加到 14bb 的牌。A5s 也有約 31% equity，這時候一樣夠跟。',1)},
    ],
    rule:'開池者比兩盲短，先算面對哪一家才真的要打光。較小的冷 4b 已經能讓短碼棄掉不少牌，接著要看深碼再推時，你能留下幾組有利的對局。擋住 QQ 和擋住 JJ，對同花 Kx 有很不同的價值。'
  },
  {
    id:'moved-big-cold-jack',sources:'moved-big-cold-nines moved-big-cold-eights moved-big-last-tens moved-big-last-jack',
    title:'底池同樣有 10.5bb，BTN 是開池還是 3bet，會讓大盲的 AJo 從全下變棄牌',
    intro:'CO 有 24bb、BTN 有 32bb、小盲 36bb，你在大盲有 34bb。第一手 BTN 開到 2bb，小盲加到 6.5bb。第二手 CO 開到 2bb，BTN 加到 6bb，小盲棄牌。輪到你，桌上都有 10.5bb。A♠️J🔷 第一手幾乎每次推，第二手卻全部棄牌。',
    focus:'AJo',holding:'AsJd',
    sections:[
      {title:'第一手冒的風險還更大，為什麼反而能推？',paragraphs:[
        '第一手小盲能跟到 34bb，你要再放 33bb。第二手小盲已經棄牌，最多只能推到 BTN 的 32bb，你再放 31bb。搶一樣的底池，第一手要多冒兩個大盲的風險。要找出它值得推的地方，得往前看兩家怎麼入池。',
        '第一手 BTN 約一半開到 2bb，小盲約 11.5% 加到 6.5bb。第二手 CO 約 35% 開到 2bb，BTN 卻只有約 4.3% 加到 6bb。前面兩家都更緊。',
        '固定大盲拿 AJo，小盲加注的 KJo 和 QJo 約 11.4 組，換成 BTN 加注只剩約 3.9 組。再看比較麻煩的 JJ 以上、AK 和 AQ。小盲約 31 組，占他的 3bet 約四分之一。BTN 雖然只有約 17 組，卻已占約 37%。'
      ],range:grid('底池一樣大，先換大盲的對手，再把 AJo 換成 AJs','AJo',{'BTN 開，小盲加':'cold-8011-BTN-BB','CO 開，BTN 加':'cold-8011-cold-BB'},1),
        chart:figure('moved-big-cold-jack',6,'對第二手，AJo 推比棄牌少賺約 0.59bb，AJs 還能多賺約 0.74bb。',2)},
      {title:'大盲推以後，兩家願意跟的頻率其實很接近',paragraphs:[
        '第一個開池的人，兩次都約 11% 會跟。等這家棄牌，第一手的小盲約 49% 跟，第二手的 BTN 約 52% 跟。只看有多常被跟，大概想不到 AJo 推的收益會差兩個大盲。',
        '再扣掉你拿的 A 和 J。小盲約六十組跟到底，其中 JJ 以上、AK 和 AQ 約占 52%。BTN 約 23 組跟到底，同一批強牌卻占約 73%。只和這兩段跟注範圍比，AJo 估計 equity 從約 38% 降到 31%。',
        '回頭看第一手，小盲還有部分 AT、A9、A8 會跟。你中一對 A，對方還可能輸踢腳。第二手的 BTN 跟注裡沒有這三手。被跟注的機會差不多，被跟注以後能贏多少就差很多。'
      ],range:grid('開池者棄牌後，先做 3bet 的那家怎麼跟？','99',{'小盲對 34bb':'response-8011-SB-F-F-F-F-F-R2-R6p5-RAI-F','BTN 對 32bb':'response-8011-BTN-F-F-F-F-R2-R6-F-R32-F'},1),
        chart:figure('moved-big-last-jack',5,'每一手都只看最後跟進來的牌。這是單挑估計，完整決策還要算原開池者也能跟。',2)},
      {title:'換成 99，手上兩張 9 真的能擋掉五組嗎？',explains:['moved-big-cold-nines'],paragraphs:[
        '還是第一手。小盲對 BTN 拿 99 約 96% 加到 6.5bb。大盲拿 88，小盲有約 5.76 組 99。你拿 99，只剩兩張 9 能配一組，乘上加注頻率，剩約 0.96 組。',
        '現在改由 CO 開池，小盲同樣加到 6.5bb。但小盲的 99 這桌每次直接推，看到 6.5bb 就可以把它排除。大盲手上兩張 9 根本擋不到這個尺寸裡的 99。要討論阻擋效應，先確認對手有沒有把那手牌放在這一步。'
      ],chart:figure('moved-big-cold-nines',1,'這兩桌固定是小盲做 3bet，分別對 CO 和 BTN 開池。TT 也跟著位置換了尺寸。')},
      {title:'換成小盲先冷推，大盲還有兩家沒過',explains:['moved-big-last-tens'],paragraphs:[
        '回到 CO 開、BTN 3bet，這次小盲推到 34bb。大盲拿 TT，先只對小盲的推牌算，估計有約 46% equity。CO 和 BTN 都棄牌，補 33bb 爭 77bb，只需要約 43%，看起來可以跟。',
        '可是兩家都還能跟進來。最複雜的情況，四家都打光有效籌碼，主池四人各 24bb 加前注有 97bb。BTN 和兩盲再各放 8bb 爭 24bb。最後兩盲還有各 2bb，另外爭 4bb。能贏最多的那一池也最難贏。',
        '完整解裡 TT 跟注少賺約 0.54bb，JJ 多賺約 4.64bb。反過來，小盲如果棄牌，你在大盲拿 88 主動推 32bb 卻已經接近打平。這兩種全下有不同的對手和價格。'
      ],chart:figure('moved-big-cold-eights',4,'固定 CO 開、BTN 3bet。這裡看兩盲先推的收益。88 在小盲推少賺 0.17bb，大盲推多賺 0.05bb。',2)},
      {title:'最後坐回 BTN，為什麼這次 AJo 反而能跟？',explains:['moved-big-last-jack'],paragraphs:[
        '你已經加到 6bb，大盲推到 32bb，CO 棄牌。現在補 26bb 爭 67.5bb，打平需要約 38.5% equity。你面對的是大盲願意推的整段範圍，還有 KJs 和 QJs，跟你剛才坐大盲遇到的跟注範圍不同。',
        'BTN 最初約有 2.74 組 AJo 加到 6bb，碰到全下約一半跟。跟和棄只差約 0.002bb，可能受收斂誤差影響。能找到這手為什麼在邊界，就比記住跟注頻率更實用。'
      ],chart:figure('moved-big-last-jack',6,'兩次都等到開池者棄牌，輪到先做 3bet 的玩家最後決定。',1)},
    ],
    rule:'兩家已經入池，不要只看底池大小。先找出誰開池、誰加注，再比較被跟時能領先哪些牌。換成自己已經 3bet，要換回對手全下的範圍，重新算還要補多少。'
  },
]);
