import {evidence,rates} from './figures.js';
import {comparison} from '../../lesson-comparison.js';

const stages=['剩 750 人','剩 152 人','決賽桌'];
const levels=['k11587','k11969','k17128'];
const small=levels.map(k=>k+'-SB'),big=levels.map(k=>k+'-BB-SB-jam');
const opening=['p25-HJ','p25-CO'],defence=['p25-BB-HJ','p25-BB-CO'];
const buttonVsCO=['od-9765-CO-BTN','response-9370-BTN'];
const smallVsCO=['cold-9765-CO-SB','cold-9370-CO-SB'];
const seats=['UTG','CO','BTN'],short=seats.map(s=>'cold-11969-'+s+'-SB');
const back=seats.map(s=>'cold-11969-'+s+'-back');

export const price={
  nodeIds:['k11587-BB-SB-jam'],focus:'54s',holding:'5s4s',
  id:'core-pko',unit:'core-pko',
  sources:['icm-price','ko-big-blind-calls','ko-bubble-jack'],
  title:'能拿到賞金，跟注全下可以放寬多少？',
  intro:'千人 PKO 剩 750 人。棄牌到 SB，他直接推 10bb。你在 BB 有 15bb，拿 5♠️4♠️。對這段全下範圍，54s 連四成 equity 都不到，卻每次都跟注。同樣八個人的碼量，換到剩 152 人，這手牌還是差不多四成 equity，卻每次都棄牌。兩次到底差在哪裡？',
  sections:[
    {title:'先看贏的時候，你能淘汰誰',paragraphs:[
      '這手你在 BB，獨贏就能淘汰 SB，拿到底池和一筆賞金。換 SB 贏，BB 還有 5bb。SB 雖然能翻倍，這次卻拿不到 BB 的賞金。同樣贏下這個底池，只有 BB 拿得到賞金。',
      '假設每人扣除手續費後買入 100 元，50 元進名次獎金池，50 元掛在自己頭上。這場 PKO 的賞金對半分。開賽第一手淘汰對手，25 元立即入袋，另外 25 元加到自己頭上。若起始碼量是 100bb，先把籌碼視為等值，立即入袋的 25 元就相當於起始碼量的四分之一，約 25bb。',
      '剛才的 25bb 只適用於開賽那個例子。回到 SB 推 10bb、BB 有 15bb 這手牌，把八個位置的碼量固定，依序比較剩 750 人、剩 152 人和決賽桌。第一桌淘汰 SB 的賞金折合 5.951bb，下一步就用這個數字來算。',
      '三桌的 SB 都只有 10bb，淘汰他的賞金卻從將近 6bb 降到約 1.4bb。盲注、還沒發出的獎金和這名對手的賞金都會影響換算結果。實戰也要先確認桌上標的是整筆賞金，還是淘汰對手當下能領的部分。',
    ],chart:evidence('core-pko',0,'同樣推 10bb，淘汰 SB 的賞金約值幾個大盲？','以下試算用 GTO Wizard 的 bb 折算值估計立即入袋的賞金，不再除以二。實際領多少現金要看比賽的賞金設定。',2)},
    {title:'補 9bb，賞金放在算式的哪一邊？',explains:['icm-price'],paragraphs:[
      '全桌前注共 1bb，SB 投入 10bb，BB 已經放了 1bb。你再補 9bb，底池就有 21bb。單看籌碼，打平需要 9 ÷ 21，約 42.9% equity。',
      '剩 750 人時，贏下底池還有折合 5.951bb 的賞金。先忽略平手，暫時把每個大盲視為等值，打平需要的勝率降到 9 ÷（21＋5.951），約 33.4%。如果直接從跟注成本扣掉賞金，就連輸牌時也替自己算了一筆收入。',
      '再把平手加回來。平手可以分到一半底池，但 SB 沒有出局。估算跟注能拿回的價值，要用 21bb 乘上 equity，再加上 5.951bb 乘上獨贏機率。兩項裡只有後者必須贏過對手。',
      '名次獎金會把跟注門檻往另一個方向推。假設三人籌碼相同，只發冠軍 60、亞軍 40，沒有賞金、盲注和平手。按 ICM，現在每人值 33.33。跟另一人打光，贏了值 53.33，輸了歸零，要有 62.5% 勝率才打平。回到八人桌，對手只剩 10bb，輸了你還有籌碼，這個門檻就得重算。',
    ],chart:evidence('core-pko',1,'補 9bb 跟注，先忽略平手與 ICM，打平要多少勝率？','在決賽桌，賞金只能讓這個簡化門檻下降約 2.7%。剩 750 人時，差距接近 9.5%。',1)},
    {title:'54s 和 65o 都過了門檻，為什麼只跟一手？',explains:['core-pko'],paragraphs:[
      '先看 SB。剩 750 人時他有 46.1% 會直接推。AKo、KJo、Q9o 和 22 都在裡面。54s 對兩張高牌可以靠中一對反超，對小對子有機會靠高張、順子或同花獲勝。換成 65o，點數稍大，卻少了很多做成同花的機會。',
      '把 SB 每手牌全下的頻率算進去，扣掉與自己手牌衝突的組合，54s 的估計 equity 約 39.3%，65o 約 36.4%。兩手都超過剛才算的 33.4%。但這個算法漏掉了輸牌後的處境。',
      '棄牌還有 14bb，跟注輸掉只剩 5bb，贏了則有 26bb 和立即入袋的賞金。現在棄牌，SB 贏下底池後有 12bb，下一手你還是有機會淘汰他。跟注輸了，下一手全桌都比你深。籌碼多寡同時改變名次獎金和之後能拿到賞金的機會。',
    ],range:{label:'棄牌到 SB，剩 10bb 怎麼入池？',ids:small,labels:stages,hand:'Q9o',after:0},
    chart:evidence('core-pko',3,'剩 750 人，BB 跟注全下比棄牌多多少獎金 EV？','正值表示跟注較好。54s 高於零，65o 已低於零。這是完整 PKO 解的 EV，不能再加一次賞金，也不能當成 bb。',2)},
    {title:'快進錢圈時，先看哪些牌要從防守範圍拿掉',paragraphs:[
      '剩 750 人，BB 對這次全下能跟 64%。相同籌碼分布的一般賽只能跟 43%。換成千人 PKO 剩 152 人，BB 的跟注率卻只剩 25%。這時 SB 自己也只推約 29%，跟注輸掉又可能讓你錯過近在眼前的最低獎金。',
      '把範圍圖切到剩 152 人。22、54s、76s 和 T9s 都棄牌。33、A4s、A9o 和 JTs 還能跟。邊界同時出現在小對子、同花連張和大牌，只記「多一份賞金就多跟幾手」很難判斷哪些牌應該留下。',
      '54s 在三個階段對上 SB 全下的 equity 都在 39% 到 40% 之間。打到決賽桌，整體跟注率回到約 36%，這手牌還是棄牌。三次都能領賞金，差在賞金占了多少底池，以及輸掉後剩下的籌碼值多少。',
    ],range:{label:'BB 有 15bb，面對 SB 直接推 10bb',ids:big,labels:stages,hand:'54s',after:0},
    chart:evidence('core-pko',5,'54s 對上 SB 實際全下範圍的估計 equity','按各階段的全下範圍加權，沒有重建其他玩家的棄牌。這手牌的 equity 幾乎沒變，跟注的獎金 EV 卻從正變負。',1)},
  ],
  rule:'遇到全下，先算補多少、最多能贏多少，再確認誰會出局。能淘汰對手才把立即入袋的賞金算進贏牌的報酬。簡算剛好能跟的牌，最後檢查平手、輸了剩幾個大盲和獎金級距。54s 在賽事前段能跟，到了泡沫期就要放掉。',
};

export const cover={
  nodeIds:['p25-HJ'],focus:'54s',holding:'5s4s',
  id:'core-pko-open',unit:'core-pko-open',
  sources:['pko-cover','pko-target','ko-cutoff','bounty-lj-width','early-prize-earlier-wheel','late-prize-thirty-eight','endgame-table-late-four'],
  title:'為什麼換到後位，PKO 的開池範圍反而會縮小？',
  intro:'千人 PKO 剩 250 人。棄牌到 HJ，你有 38bb，拿 5♠️4♠️ 開到 2bb。把同一手牌發給 24bb 的 CO，身後少了一個人，54s 卻每次都棄牌。拿什麼牌開池，除了看還有幾個人沒行動，也要看誰有機會拿誰的賞金。',
  sections:[
    {title:'同一桌，先看只算籌碼時兩個位置差多少',explains:['ko-cutoff','pko-target'],paragraphs:[
      '從 UTG 到 BB 依序有 22、26、28、38、24、32、36、34bb。棄牌到 HJ，後面最大的 SB 有 36bb，打光輸掉你還能剩 2bb。換成 CO 只有 24bb，身後每個人都能讓你出局。',
      '固定這八份籌碼。只看 Chip EV，CO 比 HJ 常開，開池率相差約 6%。換到一般賽剩 25%，差距縮到約 2.5%。到了同一階段的 PKO，方向顛倒過來，HJ 能開 35%，CO 只開 28%。',
      'HJ 跟後面任何一家單挑打光，贏了有賞金。CO 單挑贏了拿不到賞金，輸了卻會讓對手拿到自己的賞金。對手多了一個把底池造大的理由，這也會影響你能不能順利偷到盲注。',
      '同桌的 UTG 只剩 22bb，身後七家也都能淘汰他。從一般賽換到 PKO，大盲對 UTG 的平跟從約 46% 增到 64%。UTG 的 A9o 從約 73% 開池變成全部棄牌，A5s 卻還是每次開。同樣能擋到一張 A，常要打翻後時，能不能做成同花也值得考慮。',
    ],comparison:rates('棄牌到 HJ 或 CO，開到 2bb 的頻率',['s17657-HJ','i25a-HJ','p25-HJ'],['Chip EV','一般賽','PKO'],
      [['HJ','R2'],['CO','R2',null,['s17657-CO','i25a-CO','p25-CO']]],'三組解固定 HJ 有 38bb、CO 有 24bb。一般賽和 PKO 同樣剩 250 人。',0)},
    {title:'從 HJ 移到 CO，哪些牌先不開了？',explains:['late-prize-thirty-eight','bounty-lj-width'],paragraphs:[
      '看右上角，Axs 在兩個位置都很完整，K4s、K2s 和 54s 則集中在 HJ。沿著對角線，HJ 從 33 開始，CO 的 33 全棄，44 約七成會開，到了 55 才幾乎每次都開。',
      '再往左下方看。Q9o 在 HJ 有三分之二開池，到 CO 只剩 4%。Q9o 有十二組，光是這一手就少了約七、八組。相比之下，四組 54s 全部拿掉，對整體開池頻率的影響還比較小。',
      '但開錯一次哪一手比較嚴重？CO 拿 K4s 開到 2bb，比棄牌少約 0.0014 個獎金 EV 單位。54s 卻少約 0.027。兩手看起來幾乎都棄牌，實戰更值得先改掉的是習慣性開 54s。',
      '這個順序也不能直接套到 LJ。LJ 有 28bb，從一般賽換到 PKO，整體開得更少，K6s 從全開變全棄，98s 卻從約四分之一開池提高到四分之三。四種花色加起來，98s 反而多開了兩組。想把範圍縮小，不能直接從最小的同花連張開始刪。',
    ],range:{label:'PKO 剩 25%，比較 HJ 和 CO 的開池範圍',ids:opening,labels:['HJ 38bb','CO 24bb'],hand:'54s',after:0},
    chart:evidence('core-pko-open',2,'開到 2bb 相對棄牌的獎金 EV','比較同一決策內的兩個行動。K4s 在 CO 幾乎打平，54s 則已明顯不適合開池。',1)},
    {title:'從大盲的角度看，誰比較容易讓你棄牌？',paragraphs:[
      '前面其他人都棄牌，BB 一樣只要再補 1bb 就能看翻牌。面對 HJ 的 2bb，BB 棄掉 32%。面對開得更緊的 CO，BB 卻只棄掉 20%。除了多平跟，連 3bet jam 也從約 3% 增加到 5%。',
      '拿 BB 的 44 和 JTs 對照。面對 HJ 時，44 每次都平跟，JTs 有九成五平跟。遇到 CO，兩手幾乎全部推 24bb。這次被跟注打輸，BB 還有 10bb，打贏則能淘汰 CO。換成 HJ，打光要投入整整 34bb，贏了對手仍有 4bb。',
      '換到 CO 想一想。假如拿 54s 開池，能用剛才大盲棄牌的 20% 當成偷盲成功率嗎？要走到大盲單獨面對開池這一步，還得先等前面兩家棄牌。',
    ],range:{label:'其他人都棄牌，34bb 大盲面對最小加注',ids:defence,labels:['對 HJ','對 CO'],hand:'44',after:0}},
    {title:'CO 想偷盲，還要先過 BTN 和小盲',paragraphs:[
      '同樣剩 250 人，CO 開到 2bb。從一般賽換成 PKO，BTN 的平跟從 5.3% 增到 7.5%。拿 55，原本只有約 12% 平跟，現在每次都跟。只要 BTN 跟注，就算兩盲都棄牌，CO 也得在沒有位置的情況下打翻後。',
      '如果 BTN 棄牌，小盲的平跟又從 4.5% 增到 11.3%，3bet 卻都在 15% 左右。這些多出來的平跟，原本都會棄牌嗎？',
      '先看小盲拿 98s。一般賽每次都棄，PKO 每次都跟。換 KJo，原本每次都加到 6.5bb，現在也改成平跟。兩手牌都讓平跟變多，只有 98s 讓 CO 更難直接拿下底池。KJo 改成平跟，CO 反而多了便宜看翻牌的機會。',
    ],comparison:rates('CO 開到 2bb，後面兩家各有多常平跟？',buttonVsCO,['一般賽','PKO'],[
      ['BTN','C'],['SB','C',null,smallVsCO],
    ],'輪到小盲時，BTN 已經棄牌。這兩列分母不同，不能直接相加。',1),
    range:{label:'CO 身後的對手，從哪一段範圍多出平跟？',ids:[...buttonVsCO,...smallVsCO],
      labels:['BTN 一般賽','BTN PKO','SB 一般賽','SB PKO'],hand:'55',after:2}},
    {title:'BB 多跟一些弱牌，為什麼 CO 的 54s 還是不能開？',explains:['endgame-table-late-four','early-prize-earlier-wheel'],
      paragraphs:[
      'CO 的 54s 全部棄牌，是因為對上 BB 的平跟範圍更難打嗎？把 54s 分別拿到 HJ 和 CO，假設都開到 2bb，只有 BB 平跟。算到攤牌，CO 的 54s 約有 41.1% equity，反而略高於 HJ 的 40.3%。換成 K4s 也一樣，CO 約有 54.4%，HJ 約有 52.0%。',
      '可是 BB 也會 3bet。開池後其他人都棄牌，輪到 BB 面對 HJ 時，兩種 3bet 合計約 10.7%。面對 CO 就有 14.5%，直接全下的頻率也更高。CO 拿 54s 原本就不開，不能拿剛才的 41.1% 來決定遇到 3bet 怎麼辦。',
      '回到兩手都會開的 HJ。BB 加到 8bb，54s 對這段 3bet 範圍只有約 34.7% equity，K4s 有 37.1%。結果 54s 有 99.6% 跟注，K4s 卻每次都棄牌。換成 BB 直接推 34bb，兩手就都棄牌。',
      'BB 加到 8bb，HJ 再補 6bb，翻後還有 26bb 的有效籌碼。BB 的 AKs 每次都加到 8bb，AKo 也有將近六成。K4s 翻牌中 K，看起來有頂對可以繼續，反而可能在落後 AK 時多跟注一兩次，這就是反向隱含賠率。54s 則有機會靠順子或同花向頂對拿價值，打光贏了還能淘汰 BB。把同一手牌移到 24bb 的 CO，能贏的籌碼更少，還拿不到 BB 的賞金。',
      '所以從 HJ 移到 CO，先保留 suited broadway 和強 Ax，再確認哪些小對子、同花連張及 offsuit broadway 值得繼續開。兩個位置還同時改變深度、身後人數和被淘汰的風險，這一桌相差的 7% 不適合直接挪到其他牌局。',
    ],chart:evidence('core-pko-open',4,'只看 BB 平跟，開池方的估計 equity','按 BB 的平跟範圍加權。還沒把其他玩家入池或再加注、翻後行動和名次獎金算進來。'),
    range:{label:'HJ 開到 2bb，切換 BB 的兩種 3bet，比較 54s 和 K4s',ids:['course-p25-BB-HJ-R8','course-p25-BB-HJ-R34'],labels:['BB 加到 8bb','BB 推 34bb'],hand:'54s',after:2}},
  ],
  rule:'決定要不要多開一手邊緣牌，先從身後碼量最大的對手看起。少一個人要過，卻從可以淘汰每一家，變成誰都能淘汰你，原本的開池順序就可能反過來。驗證時先看對手有沒有少棄牌、哪些牌開始 3bet，再查這手牌開池相對棄牌的 EV。',
};

export const bubble={
  nodeIds:['cold-11969-UTG-back'],focus:'KJo',holding:'KsJd',
  id:'core-pko-bubble',unit:'core-pko-bubble',
  sources:['pko-field-small-six','pko-field-big-six','pko-field-two-jams','third-pko-queen-jack'],
  title:'泡沫期開池後遇到短碼全下，有賞金能拿就該跟嗎？',
  intro:'千人 PKO 剩 152 人，你在 UTG 有 45bb，拿 K♠️J🔷 開到 2bb。一路棄到 SB，他把 10bb 全推進來，BB 棄牌。補 8bb 有機會拿賞金，這手 KJo 還是得棄。換成 CO 或 BTN 開到 2bb，面對同樣的全下卻每次都跟。先看開池位置怎麼影響 SB 願意推的牌。',
  sections:[
    {title:'三個位置都能淘汰 SB，跟注的價格也一樣',paragraphs:[
      'UTG、CO、BTN 分別有 45、40、20bb，輸掉 10bb 都不會出局。前注共 1bb、BB 留下 1bb、SB 投入 10bb。你補完 8bb，兩家各投入 10bb，最終底池是 22bb。已經用來開池的 2bb 不用再算一次。',
      'SB 的賞金折合 1.587bb。只按等值籌碼估算，先忽略平手，打平需要 8 ÷（22＋1.587），約 33.9% 勝率。這個數字連位置都沒用到，顯然還不足以解釋為什麼同一手 KJo 會有兩種打法。',
      '回到開池。UTG 約四分之一會開 2bb。CO 會開到 2bb 的牌超過一半，另有 8% 直接對身後三家推 20bb。BTN 只開 2bb 的牌比 CO 少，卻有超過兩成直接推到兩盲能跟的上限 15bb。',
    ],comparison:rates('還沒有人入池，各位置怎麼分配開池尺寸？',seats.map(s=>'k11969-'+s),seats,
      [['最小加注','R2'],['直接全下','jam'],['棄牌','F']],'只看 2bb 會低估 BTN 的入池率。遇到 SB 再推時，已經直接推的牌不會出現在這條線上。',1)},
    {title:'換到 SB，哪些牌從棄牌變成 3bet jam？',explains:['pko-field-small-six'],paragraphs:[
      '前面只有開池者入池。SB 面對 UTG 只推 8.5%，面對 CO 推 16.2%，對 BTN 增加到 19.2%。SB 贏了都還拿不到開池者的賞金，反而是自己一輸就出局。',
      '從小對子開始比。SB 拿 66 對 UTG 幾乎全部棄牌，對 CO 或 BTN 卻幾乎每次都推。拿 KJs 和 A9o 也是一樣。對 UTG，這些牌既容易遇到大對子或更強的 Ax、Kx，還有一個能淘汰 SB 的大盲沒行動。',
      '換成 BTN 開到 2bb，SB 拿 66 推，可以打掉 K9o、K8o 這種兩張都比 6 大的牌。被 KJo 或 QJo 跟注，66 也還有過半勝算。遇到更大的口袋對就很難贏了，不過現在多了好幾種兩張高牌會跟，這兩種情況出現的比例也跟著改變。',
      '如果還剩 160 人，SB 拿 66 對 UTG 其實有約 64% 會推。但推比棄牌只多 0.00024 獎金 EV。比較下面三個位置就會發現，真正值得記住的是對 CO 和 BTN 主動全下。換到剩 152 人，先改變的是原本就很接近打平的那一手。',
    ],range:{label:'剩 152 人，10bb 的 SB 面對不同位置開到 2bb',ids:short,labels:seats,hand:'66',after:0},
    chart:evidence('pko-field-small-six',4,'剩 160 人，SB 推 10bb 比棄牌多多少獎金 EV？','66 對 CO 與 BTN 推的優勢明顯，JTs 則要等到 BTN 開池，推才比棄牌有利。',3)},
    {title:'同一手 KJo，面對的已經是三段不同的範圍',paragraphs:[
      '拿掉 K♠️ 和 J🔷，再按 SB 各手牌推 10bb 的頻率加權。UTG 拿 KJo，對上這段範圍的估計 equity 約 32.8%。換成 CO 約 37.5%，BTN 則超過 40%。',
      'KJo 三次都怕 KQ。從 UTG 開池，卻更少碰到可以靠兩張高牌反超的 66，也更常遇到 AK、AJ 這類壓制自己的牌。到了 CO，多出來的 66 和 QJs 就會改善 KJo 的處境。尤其對 QJs，兩家都中 J 時，輪到 KJo 佔踢腳優勢。',
      '再看原解。UTG 的 KJo 棄牌，KJs 和 KQo 已經能跟。CO、BTN 連 KTo 和 QJo 也願意跟。單把一手 KJo 記成「遇到 10bb 跟注」會同時漏掉開池位置和 SB 推牌組成的差別。',
    ],range:{label:'SB 推 10bb、BB 棄牌，輪回開池方',ids:back,labels:seats,hand:'KJo',after:1},
    chart:evidence('core-pko-bubble',3,'開池方的 KJo 對 SB 全下範圍有多少 equity？','扣掉 KJo 衝突的組合。這裡只估算單挑的攤牌結果，跟注仍以各自的 PKO 解為準。')},
    {title:'CO 拿 KJo 多開了三組，最後跟注小盲全下的機會也比較多嗎？',paragraphs:[
      '拿到 KJo，CO 有 94.33% 開到 2bb，BTN 只有 69.13%。其餘都直接推。只算自己先開到 2bb、遇到 SB 推 10bb 而 BB 棄牌時願意跟的組合，十二組裡 CO 有約 11.32 組，BTN 有 8.30 組。',
      '如果只看兩盲，CO 開到 2bb 後，遇到 SB 推、BB 棄的機率約 14.66%。乘上開池率，約有 13.83% 會跟到 10bb。這樣算漏了 BTN。光看 66，BTN 就有約兩成平跟、八成直接推。這時小盲前面已經有兩家入池，不能再用剛才那段全下範圍來算。',
      '固定手上的 K♠️J🔷，把剩下的牌依序發給 BTN、SB、BB，每一種發法都按三家的行動頻率加權。CO 開到 2bb，BTN 約有 81.82% 棄牌。BTN 比較常棄掉哪些牌，會影響兩盲還能拿到哪些牌。所以只看 BTN 已經棄牌的情況，接著 SB 推、BB 棄的機率會變成約 14.89%。三步合起來，CO 跟到 10bb 的機率約為 94.33% × 81.82% × 14.89%，也就是 11.49%。',
      '換成 BTN 開到 2bb，下一家就是小盲。SB 推、BB 棄的機率約 17.28%，乘上最初的 69.13%，約有 11.95% 會跟到 10bb。CO 雖然多開了三組 KJo，身後卻多了一家可能平跟或 3bet。把這家算進來，反而是 BTN 略高，兩個位置最後差不到 0.5%。',
      '同樣剩 152 人，改看一般賽，BTN 開到 2bb 的 KJo 只剩約一組，遇到 SB 推 10bb 還會棄牌。這次既沒賞金可領，SB 對 BTN 的 3bet jam 也從 PKO 的 19.2% 變成 15.5%。只改算式裡的賞金，會漏掉對手也換了打法。',
    ],chart:evidence('core-pko-bubble',4,'十二組 KJo 中，哪些會開到 2bb，也願意跟注 SB 全下？','只算開池方兩次的選擇，還沒乘上其他玩家採取各個動作的機率。'),
    // Enumerating three disjoint holdings belongs in the offline course-pko test.
    comparison:comparison('前面棄牌到自己，拿 K♠️J🔷 有多常走到這一步？',['','CO','BTN'],()=>[
      ['開到 2bb',[0.9433,0.6913],'raise'],
      ['只有開池方入池，輪到 SB',[0.77178,0.6913],'raise'],
      ['SB 推、BB 棄，自己跟注',[0.114893,0.11949],'call'],
    ],'每一列都算進前面的行動。這裡從棄牌到自己才開始比較，忽略先前棄掉的牌對剩餘牌組的影響，不能當成從發牌開始算的整桌發生率。',{after:3})},
    {title:'換成 BTN 加注，為什麼 KJo 能跟 4.5bb，卻不能跟 20bb？',paragraphs:[
      '固定 CO 40bb，拿 KJo 開到 2bb。這次 BTN 加到 4.5bb，兩盲都棄牌。CO 補 2.5bb，翻牌底池 11.5bb，BTN 還有 15.5bb。KJo 幾乎每次平跟。即使翻牌沒中，還能看牌面和 BTN 的下注再決定要不要繼續。',
      'BTN 改推 20bb，兩盲一樣棄牌。CO 的 KJo 卻每次都棄。是因為 BTN 推的範圍更強嗎？看 BTN 的 3bet 策略，AA 約八成加到 4.5bb，從不直接推。ATo、AJo 反而每次都推。',
      '扣掉手上的 KJo，對 BTN 加到 4.5bb 的範圍約有 37.4% equity，對全下反而略高，約 38.2%。這裡只按 BTN 各手牌的加注頻率加權，沒還原其他人棄掉的牌。',
      '差別在於現在要補 18bb 爭 42.5bb。就算把 BTN 的賞金折成 3.174bb，先忽略平手和 ICM，打平也要 18 ÷（42.5＋3.174），約 39.4%。回頭看 SB 推 10bb 的那手，CO 只要再補 8bb，打平約需 33.9%。賞金多了一倍，跟注成本卻增加得更多。',
      '原解裡，CO 拿 KJo 跟注 20bb 比棄牌少約 0.232 獎金 EV。改成 KJs，對 BTN 全下範圍的 equity 升到約 41.6%，跟注比棄牌多約 0.213。KQo 也能跟，KTo 和 QJo 則都得棄。實戰記住這個分界。能跟 10bb 的牌，遇到 20bb 要重新算一次，尤其別把 KJo 和 KJs 一起跟。'
    ],range:{label:'CO 開到 2bb，先看 BTN 怎麼加注，再看 CO 的回應',ids:['cold-11969-CO-BTN','cold-11969-cold-CO','course-invite-11969-CO','cold-11969-CO-back'],labels:['BTN 對 CO','CO 對 4.5bb','CO 對 20bb','CO 對 SB 10bb'],hand:'KJo',after:1}},
    {title:'原本平跟的 BTN，遇到小盲推也有同樣的價格嗎？',paragraphs:[
      '仍然剩 152 人，CO 開到 2bb，這次 BTN 拿 QJs 平跟。小盲推 10bb，大盲和 CO 都棄牌。加上 CO 留下的 2bb，BTN 再補 8bb 能爭 24bb。只算籌碼要三分之一的勝率。',
      '對小盲的全下範圍，QJs 在一般賽估計有 37.3% equity，PKO 反而只有 36.2%。兩次都過了籌碼門檻，但這時跟輸會從 18bb 掉到 10bb。PKO 贏了還能領折合約 1.59bb 的賞金。算進獎金後，一般賽每次都棄，PKO 每次都跟。兩份解的獎金結構和別桌籌碼也不同，不能把 EV 差額全歸給賞金。'
    ],range:{label:'固定 BTN 平跟，再看 QJs 遇到小盲推 10bb',ids:['cold-11601-sq-BTN','cold-11969-sq-BTN'],labels:['一般賽','PKO'],hand:'QJs',after:0}},
    {title:'BB 沒棄牌，前面的 33.9% 就不適用了',paragraphs:[
      'BTN 開到 2bb，SB 推 10bb，BB 有約 9% 會再推 15bb。這時 BTN 要補 13bb，三家各 10bb 加前注形成 31bb 主池，BTN 與 BB 再各 5bb 形成 10bb 邊池。',
      'SB 拿走主池，BTN 還是有機會贏過 BB，拿回邊池並領 BB 的賞金。反過來，只有贏過兩家才有機會同時拿兩筆。決定要不要繼續，必須分別看 BTN 對兩家的牌力，以及對 BB 的單挑勝算。',
    ],chart:evidence('core-pko-bubble',2,'SB 推 10bb 之後，BB 有多常再推到 15bb？','這一段的分母是剛看到 SB 全下、輪到 BB 的時候。BB 若棄牌，才回到上面的單挑問題。')},
    {title:'同樣能淘汰小盲，大盲拿 66 為什麼要看誰開池？',paragraphs:[
      '把同一桌往前推到剩 160 人。小盲先推 10bb，大盲 15bb 拿 66。如果是 UTG 開池，只對小盲估計有 40% equity。換成 BTN 開池就有 54%。再算進開池者可能跟注，大盲對 UTG 再推比棄牌少約 0.73 獎金 EV，對 BTN 再推卻多約 0.16。',
      '現在兩盲都推了，換開池者拿 55。UTG、CO、BTN 都要補 13bb，卻只有 CO 能跟。UTG 遇到的是兩段更強的全下範圍。BTN 雖然遇到更多弱牌，跟輸後卻只剩 5bb，CO 輸掉還有 25bb。這次能拿幾筆賞金相同，兩個底池有多難贏、沒贏會剩多少，答案都不一樣。'
    ],range:{label:'剩 160 人，先看大盲拿 66 會不會再推，再看開池者拿 55 會不會跟兩家',ids:['cold-11996-UTG-BB','cold-11996-BTN-BB','ko-back-11996-CO','ko-back-11996-BTN'],labels:['BB 對 UTG','BB 對 BTN','CO 跟兩家','BTN 跟兩家'],hand:'66',after:0}},
  ],
  rule:'面對短碼全下，先看能不能淘汰他，再按自己的開池位置重建他願意推的牌。位置不同，即使跟注價格和賞金一樣，也可能從 KJs、KQo 才能跟，放寬到 KJo、KTo。還有人能再推時，等他行動完，重新計算每一個底池。',
};
