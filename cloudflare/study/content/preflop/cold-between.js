import nodes from '../../data.js';
import {handCombos,gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {round,size,byHand} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';
import {quarterReply,fortyReplies,fiftyReplies} from './cold-replies.js';
import {matchPrice,reraiser,seats,thirdSeat} from './cold-field-lines.js';

const earlier='d30-UTG-LJ-2';
const first=['HJ','CO',...seats].map((_,i)=>'br-'+earlier+'-R6.3'+'-F'.repeat(i));
const atSeat=(spots,read)=>spots.map(id=>[nodes[id].actor,read(id)]);
const late=d=>seats.map(s=>thirdSeat(d,s));
const groups=['JJ','QQ','KK','AA','AKs','AKo'];
const tags=['翻前','Chip EV','冷 4b','LJ','CO',...seats];
const against=(id,hero)=>versus(id,hero,size(id));
function count(group,names){
  return round(group.kept.reduce((n,x)=>n+(names.includes(x.name)?x.w:0),0));
}

const sixes={
  id:'cold-early-sixes',focus:'66',tags:[...tags,'UTG','HJ','30bb','66','TT'],
  nodeIds:[...first,earlier,'c30-UTG'],
  title:'30bb，UTG 開、LJ 加到 6.3bb，HJ 拿 66 偶爾推，TT 卻全部棄牌？',
  intro:'8人桌，UTG 開到 2.1bb，UTG+1 棄牌，LJ 加到 6.3bb。你在 HJ 還沒放籌碼，後面有 CO、BTN、SB、BB。假如你拿 66，這次全下要讓幾家棄牌才能直接贏走底池？',
  question:'把自己移到 BB，其他人一路棄牌到你。現在只要 UTG、LJ 兩家棄牌。66 和 TT，哪一手的全下 EV 改善比較多？',
  feedback:'兩個位置都還要過 UTG 跟 LJ 這一關。先找從頭到尾都敢推的牌，再回來看 66 和 TT。',
  sections:[
    {title:'後面少了四家，全下範圍多了幾組？',paragraphs:[
      '先拿四個大對子，JJ 到 AA 各六組。再加上 AKs 四組、AKo 十二組和 AQs 四組。合計四十四組，從 HJ 到 BB，五個位置都會把這些牌全部推進去。',
      'HJ 總共大約推 3.38%。四十四組除以 1,326 已經占 3.32%，剩下不到一組。到了 BB 全下也才 3.72%，換回來大約多了四組半。要是你在 HJ 把六組 TT 都推了，光這一手就比換到大盲增加的牌還多。',
      '這五個位置的原解只比較全下和棄牌。你如果想拿 TT 跟進去利用位置打翻後，這張表沒有算過這個打法的 EV。',
    ],chart:chart('前面都是 UTG 和 LJ 加注，第三家有多常推？',()=>atSeat(first,id=>rate(id,'RAI')),
      '每次只換一個位置，其他還沒入池的人都先棄牌到你。HJ 推出去，算上 UTG、LJ，還要等六家決定。','jam')},
    {title:'先圈出推錯一次會差最多的位置',paragraphs:[
      '底池是兩盲和前注共 2.5bb，再加 2.1bb 和 6.3bb，一共 10.9bb。HJ、CO、BTN 都得再放 30bb，SB 要 29.5bb，BB 要 29bb。',
      'TT 在 HJ 全下會少賺 0.92bb，到了 BTN 還差 0.621bb，輪到大盲只差 0.01bb。這才是 50.5% 全下出現的位置。從 HJ 到大盲，TT 全下的 EV 改善 0.91bb。',
      '再拿 66 比。HJ 推 13%，到了 BB 推 38%，推跟棄牌卻分別只差 0.009bb 和 0.004bb。從 HJ 換到 BB 只改善 0.005bb，兩邊都很接近打平，還有收斂誤差。',
      '大盲拿 AQ 時，花色的差距大得多。AQs 推比棄牌多賺約 0.49bb，AQo 卻少賺約 0.79bb。兩手都能擋住部分 AA 和 QQ，差別還要看對手跟進來以後，自己有多少機會反超。',
    ],chart:chart('TT 推 30bb，和現在棄牌比差多少？',()=>atSeat(first,id=>gap(id,'TT','RAI','F')),
      '已經投入的盲注不會因為棄牌退回來。大盲只要再放 29bb，兩位加注的人仍然都能跟注全下。',null,'bb')},
    {title:'如果 LJ 拿所有加注的牌跟到底呢？',paragraphs:[
      '假設 UTG 和其他人都棄牌，LJ 來不及看你做了什麼，就答應拿整段 3bet 範圍跟到底。扣掉各自的底牌，發完公共牌，TT 比 66 多分到將近 6% 的底池。',
      '想像對面是 KTs。拿 66，翻牌 K♠️8🔷2☘️ 或 T❤️8🔷2☘️ 都會落後。拿 TT，第二個牌面直接中暗三條。讓 KTs 免費看到攤牌，它對 66 大概有 49% 權益，對 TT 只有 36%。',
      '所以如果 LJ 一定跟，TT 的確比 66 好打。實戰你把 30bb 推過去，他拿 KTs 可以棄牌。那些原本讓 TT 贏得比較多的對手，未必還願意和你打光。',
    ],chart:chart('只和 LJ 原本加到 6.3bb 的牌攤牌，能分到多少？',()=>byHand(['66','TT'],h=>percent(against(earlier,h).eq)),
      '逐手按加注組合數加權，平手各半。這是假設 LJ 一組都不棄牌的單挑估算，沒有還原前面棄牌的暗牌。')},
    {title:'TT 擋到的是哪些牌？',paragraphs:[
      '你拿 66，LJ 的 KTs 和 QTs 一共還有約 3.52 組。換成 T♠️T🔷，兩手都只剩紅心和梅花能配同花，各少一半。連對方自己拿 TT 的機會也從六種花色配法減成一種。',
      '換個方向，把 JJ 以上和全部 AK 加起來。拿 66 和 TT 都不會擋到，還是約 31.27 組。可是所有能加到 6.3bb 的牌已經從約 66.28 組降到 61.34 組。這一群大牌的占比就從不到一半變成超過一半。',
      '這個算法可以用來找原因。接下來換到開池和 3bet 的位置，才看得出少掉的幾組是不是你原本能打掉的牌。尤其 UTG 也有大對子，不能只看 LJ 就斷定全桌棄牌的機率。',
    ],chart:chart('扣掉自己的兩張牌，LJ 有幾組加到 6.3bb？',()=>['66','TT'].flatMap(h=>{
      const g=against(earlier,h);
      return [[h+' 對 KTs、QTs',count(g,['KTs','QTs'])],[h+' 對 JJ 以上、AK',count(g,groups)]];
    }),'每列前面是你的底牌。LJ 的 AK 同時計入同花和不同花。','raise',' 組')},
    {title:'夾在中間的 99 也能照著推一半嗎？',paragraphs:[
      '回到 BB。TT 有時推，66 也有時推。如果假設 66 到 TT 中間的對子也都該推一部分，最容易多推的是哪一手？',
      '你會先碰到 99。推一次比棄牌少賺 0.598bb，88 也少 0.28bb。拿 99，LJ 加到 6.3bb 的 TT 還有原本的 2.55 組，99 卻從約 1.95 組少到 0.33 組。大盲推、UTG 棄牌後，LJ 拿 99 都會棄牌，TT 則全部跟注。你擋掉了原本能讓他棄牌的組合，卻沒擋到願意跟注的 TT。',
      '實戰記下這個反例比較有用。有人從很前面開池，第二家也在前位，先保留 JJ 以上、AK 和 AQs。到了大盲才重新算 TT。至於那兩組多的 66，漏推造成的 EV 差遠小於把 99 一律推進去。',
    ],chart:chart('30bb 大盲拿不同口袋對，全下相對棄牌的 EV',()=>byHand(['66','77','88','99','TT'],h=>gap(first.at(-1),h,'RAI','F')),
      '靠近零的 66 和 TT 有混合策略。中間三對在原解都棄牌。',null,'bb')},
  ],
  rule:'看到小對子偶爾推，先把前後幾對的 EV 排出來。要是中間有一手一推就虧半個盲，整段照推的代價比漏掉邊緣牌高得多。',
  transfer:'同樣坐大盲，手上是 AQ。兩張都是黑桃，和一張黑桃一張方塊，能不能一起推？',
  resolution:'AQs 全下多賺 0.487bb，AQo 卻少賺 0.788bb。兩手都擋到 AA 和 QQ，能不能成花影響的是有人願意跟你打光以後還分得到多少。',
};

const quarter=late(25);
const kings={
  id:'cold-quarter-kings',focus:'KQs',tags:[...tags,'25bb','冷跟','KQs','TT'],
  nodeIds:[...quarter,reraiser(25),'c25-LJ',quarterReply.co],
  title:'25bb，CO 加到 6.1bb，BTN 的 KQs 可以冷跟，換到 SB 呢？',
  holding:'KsQs',
  intro:'LJ 開到 2.1bb，HJ 棄牌，CO 加到 6.1bb。你在 BTN 拿 K♠️Q♠️，還沒決定要不要入池，先想一下自己願意花多少籌碼看翻牌。',
  question:'往左坐一格，SB 已經投入 0.5bb，身後還少了一家。跟注比較便宜，會不會更常跟？',
  feedback:'先把價格算出來。再把原本就能跟注的 KQs 拿去推一次，看看哪個位置放棄全下比較可惜。',
  sections:[
    {title:'小盲少放 0.5bb，還少等了一個人',paragraphs:[
      '底池有 10.7bb。BTN 補 6.1bb，後面兩盲都能推。SB 補 5.6bb，只剩大盲還沒表態。到了 BB，拿自己已經放的 1bb 抵掉，還要補 5.1bb。',
      '先假設只剩你和 CO，跟進去兩邊就一路過牌。BTN 得拿回 6.1 ÷ 16.8，約 36.3%。輪到 SB，變成 5.6 ÷ 16.3，約 34.4%。少了將近 2%，代價是翻後每一條街都得先動。',
      '更麻煩的是 LJ 已經開過池。如果他推回來，你在 BTN 雖然已經跟了 6.1bb，卻還得再決定一次。CO 也能繼續，跟注還不保證讓你看到翻牌。',
    ],chart:chart('跟到 CO 的 6.1bb，第三家現在要再放多少？',()=>atSeat(quarter,id=>round(matchPrice(id).cost)),
      '三個位置面對同一筆底池。這次只扣已經投入的盲注，沒有把前注當作能抵跟注的籌碼。','call','bb')},
    {title:'真正跟進去的 KQs，連一組都不到',paragraphs:[
      '你在 BTN 拿 KQs，原解約 74% 推、25% 棄牌，冷跟只占約 1.6%。換成四種花色來看，差不多三組推、一組棄牌，平跟只分到 0.06 組左右。',
      '拿同樣一手牌到了小盲，99% 直接推，平跟剩 0.04 組。大盲跟注最便宜，卻把四組都推了。要是只看有沒有綠色，倒會得到 BTN 能跟、BB 不能跟的印象。',
      '把 KQs 換成 TT 再找一次。三個位置都留了約 0.06 到 0.09 組拿來平跟。這麼少的組數，跟注本身多賺或少賺多少，值得再確認。',
      '再看小盲的 AJs。直接推比棄牌少賺約 0.36bb，冷跟也少賺約 0.06bb，約 98% 棄牌。KQs 能擋掉部分 KK 和 QQ，AJs 擋掉的卻是 AA 和 JJ。即使同樣都是 suited broadway，也不能照用 KQs 的打法。',
    ],chart:chart('前面兩家加注後，有幾組 KQs 和 TT 會冷跟？',()=>quarter.flatMap(id=>['KQs','TT'].map(h=>[nodes[id].actor+' '+h,handCombos(id,h,'C')])),
      '同花牌最多四組，口袋對最多六組。小數表示同一手牌有時會改選別的行動。','call',' 組')},
    {title:'假設兩個位置都決定只跟，誰放棄得比較多？',paragraphs:[
      'BTN 拿 KQs 跟注多賺 0.001bb，全下多賺 0.002bb。小盲跟注多賺 0.013bb，看起來跟注的確改善了。',
      '但小盲全下多賺 0.29bb。現在選跟注，等於少賺 0.277bb，比起在 BTN 把全下改成棄牌，差距大得多。這裡同時有三個選項，拿跟注和棄牌比一次，還沒比完。',
      '大盲又不同。跟注比棄牌好 0.49bb，推比跟好 0.104bb。坐在 BB 如果不確定要跟還是推，至少先保留 KQs。',
    ],chart:chart('同一手 KQs，跟注和全下分別比棄牌多賺多少？',()=>quarter.flatMap(id=>[
      [nodes[id].actor+' 跟',gap(id,'KQs','C','F')],[nodes[id].actor+' 推',gap(id,'KQs','RAI','F')]]),
      '比較同一個位置的兩列，就知道改成跟注會少賺多少。BTN 三個動作只差 0.002bb，可能在收斂誤差內。',['call','jam','call','jam','call','jam'],'bb')},
    {title:'你擋到 KK 和 QQ，也留住 ATo',paragraphs:[
      '先回頭看 CO。這個深度，CO 拿 AKo 和 AQo 都直接推，沒加到 6.1bb。看到他選小的尺寸，還不用擔心十二組 AKo 加十二組 AQo 一起壓著你的 KQs。AKs 約有 3.98 組加到 6.1bb。你拿 K♠️Q♠️，黑桃那一組不可能出現，剩約 2.99 組。',
      '你手上一張 K 一張 Q，讓 CO 原本約 3.63 組 KK 和 3.39 組 QQ 各減半。換成 TT，這兩手都保留了。另一邊，CO 的 ATo 還有 4.38 組，對上 TT 只剩 2.19 組。',
      'ATo 對 KQs 如果發到攤牌，估計還有 56.6% 權益。相反地，K9s 只分得到約 29%，兩家都中 K，你還能靠 Q 踢腳拿價值。你希望 ATo 棄牌，卻很想留住 K9s 和你一起中頂對。真從 BTN 推 25bb，兩盲和 LJ 都棄牌後，CO 這兩手全都棄牌。',
    ],chart:chart('CO 加到 6.1bb，扣掉第三家底牌還有幾組？',()=>['KQs','TT'].flatMap(h=>{
      const g=against(reraiser(25),h);
      return [[h+' 對 KK、QQ',count(g,['KK','QQ'])],[h+' 對 ATo',count(g,['ATo'])]];
    }),'這是 CO 已經加注的組合。指定兩手的單挑權益只是假設發完五張牌，CO 面對推要另外做決定。','raise',' 組')},
    {title:'TT 也要一律推嗎？試著把兩張 T 換成 9',paragraphs:[
      '你在 SB 拿 TT，跟注比棄牌少 0.032bb，推多 0.029bb。這次小盲想推，平跟本身也不太好。換成 99，平跟少 0.159bb，推還是少 0.085bb。',
      '如果一路棄牌到 BB，99 平跟多賺 0.022bb，推約多賺 0.05bb。就差那半個盲、少等一家，兩種入池方式都跨到零的另一邊。手上的牌沒變，面對的 CO 也沒變。',
      '所以你在大盲看過 99 能推，回到小盲別直接照做。先分清楚手上這一對，在更差的位置只剩全下好一點，還是連全下都應該放掉。',
    ],chart:chart('剩兩個盲位，TT 和 99 全下相對棄牌的 EV',()=>quarter.slice(1).flatMap(id=>['TT','99'].map(h=>[nodes[id].actor+' '+h,gap(id,h,'RAI','F')])),
      '小盲先動時大盲仍能跟注。大盲先看到小盲的棄牌，LJ 和 CO 兩家仍然都在。',null,'bb')},
  ],
  rule:'冷跟能賺多少，和把全下改成冷跟會少賺多少，要分開算。小盲的 KQs 正好是跟注有利，卻更值得推的一手。',
  transfer:'換成 AJs，小盲也少推一次，代價會更高嗎？',
  resolution:'AJs 推反而比棄牌少 0.358bb。冷跟也少 0.057bb，原解 98% 棄牌。KQs 能同時擋到 KK 和 QQ，AJs 拿走的是 AA 和 JJ，面對不同的牌還得再比一次。',
};

const thirty=late(30);
const jacks={
  id:'cold-later-jacks',focus:'AJs',tags:[...tags,'30bb','25bb','AJs','AQo','冷跟'],
  nodeIds:[...thirty,quarter[0],reraiser(25),reraiser(30),...first.slice(2),earlier],
  title:'30bb，AJs 面對同樣的 6.3bb，換成 LJ 開、CO 加就能跟了嗎？',
  holding:'AhJh',
  intro:'30bb，LJ 開到 2.1bb，CO 加到 6.3bb。你在 BTN 拿 A❤️J❤️。25bb 的同一個位置，面對 CO 加到 6.1bb，AJs 幾乎每次都棄牌。現在多帶 5bb，跟注只貴 0.2bb，值得跟進去嗎？',
  question:'如果 30bb 真的比較能跟，是因為中同花能多贏一點，還是因為只中一對也有更多機會領先？',
  feedback:'先留在 BTN 比兩個深度，再把開池和 3bet 的位置一起往前移。兩次比較能回答的問題不同。',
  sections:[
    {title:'平跟變成六倍多，實際上多幾組？',paragraphs:[
      '25bb 拿 AJs 在 BTN，四組裡只分出 0.1 組冷跟。30bb 時，跟注頻率從 2.5% 升到 16%，換成組合數也才 0.64 組。看到範圍圖多了一小塊綠色，別急著把同花 AJ 都放進去。',
      '到了 SB 已經少放半個盲，冷跟卻降到 0.32 組。坐大盲要補 5.3bb，冷跟也只有 0.42 組左右。那你在 BTN 多出來的半組，是從全下拿來的嗎？',
      '兩個深度的 BTN 都沒拿 AJs 全下。願意冷跟的部分，全是原本會棄牌的那一段。大盲倒是會再多拿約 1.41 組去推，光看誰跟得多就會排錯順序。',
    ],chart:chart('面對 CO 非全下 3bet，各有幾組 AJs 會平跟？',()=>[quarter[0],...thirty].map(id=>[nodes[id].depth+'bb '+nodes[id].actor,handCombos(id,'AJs','C')]),
      '25bb 面對 6.1bb，30bb 面對 6.3bb。各手先乘到達權重，再乘冷跟頻率。','call',' 組')},
    {title:'翻出一張 J，看看 CO 有幾手小踢腳',paragraphs:[
      '假設兩盲和 LJ 棄牌，翻牌 J♠️7🔷2☘️。你有頂對最大踢腳。對手是 KJo，還是 QQ，直接決定他若下注，你希望底池繼續變大還是變小。',
      '先回到發翻牌以前，扣掉 A❤️J❤️。25bb，CO 加到 6.1bb 的 KJo 只有 0.23 組左右。30bb 加到 6.3bb，KJo 約有 2.12 組。若把翻牌的 J♠️ 也扣掉，兩桌都還得再少三分之一。',
      '翻成 A♠️7🔷2☘️ 呢？翻前原本約 0.15 組 A8s，現在約有 1.51 組。AKo 也從零變成約 3.35 組。再扣掉 A♠️，兩手各留下三分之二。你多了幾手能拿價值的頂對，也多了幾手可能讓自己跟注兩街才發現落後的牌。',
    ],chart:chart('你拿 AJs，CO 加到這個尺寸的牌有多少？',()=>['KJo','A8s','AKo'].flatMap(h=>[25,30].map(d=>[h+' '+d+'bb',count(against(reraiser(d),'AJs'),[h])])),
      '每手都扣掉 BTN 的 A 和 J，尚未發翻牌。25bb 的 AKo 選擇直接全下，沒有進到 6.1bb 這條線。','raise',' 組')},
    {title:'跟進去，後手和底池誰比較大？',paragraphs:[
      '25bb，BTN 跟到 6.1bb，LJ 的 2.1bb 還留在裡面，連盲注、前注合計 16.8bb。你還有 18.9bb，後手約為底池的 1.13 倍。30bb 換成底池 17.2bb、後手 23.7bb，約 1.38 倍。',
      '這兩桌都可能一兩次下注就打光。你有位置，CO 過牌時能帶著一對控制底池。拿同花牌，翻成 9❤️6❤️3♠️，還有機會靠最大同花聽牌繼續。多出來的籌碼有機會用在這裡。',
      '不過原解跟注分別比棄牌少 0.017bb 和 0.006bb。兩桌都在邊緣，還要留意收斂誤差。同樣坐在 BTN，很難把這麼小的落差分給後手和對手換牌兩個因素。',
      '30bb 這桌只把踢腳提高一級，BTN 拿 AQs 冷跟就比棄牌多賺約 0.89bb。這時更應該比較的是冷跟和推。推能多賺約 1.10bb，四組 AQs 都推了。',
    ],chart:chart('BTN 拿 AJs，平跟或推相對棄牌的 EV',()=>[quarter[0],thirty[0]].flatMap(id=>[
      [nodes[id].depth+'bb 跟',gap(id,'AJs','C','F')],[nodes[id].depth+'bb 推',gap(id,'AJs','RAI','F')]]),
      '25bb 和 30bb 都是平跟接近打平，全下比較差。假設能單挑時的後手只用來想像翻後，原解還計入後面的人再加注。',['call','jam','call','jam'],'bb')},
    {title:'這次換成 UTG 開池，LJ 加到 6.3bb',paragraphs:[
      '現在固定 30bb。UTG 開到 2.1bb，LJ 加到 6.3bb，還是輪到 BTN。你對這次 3bet 的單挑權益只有約 42.29%，比面對 CO 少了將近 6%。',
      '剛才希望遇到的 ATo，從約 4.09 組變成 0.36 組。反過來，對方的 AKo 增加到約 5.90 組。加上開池方已經換成 UTG，你如果決定推，還得多想一遍他會拿什麼跟注。',
      'UTG 開、LJ 加注這一桌，原解沒有冷跟選項。要比兩桌，能直接拿來比較的是全下和棄牌的 EV 差。不能把一桌的 16% 跟注，和另一桌沒有跟注選項，解釋成換位置就少跟了 16%。',
    ],chart:chart('30bb 的 BTN 只對加到 6.3bb 的那一家，AJs 有多少權益？',()=>[earlier,reraiser(30)].map(id=>[nodes[id].actor+' 加注',percent(against(id,'AJs').eq)]),
      '扣掉 AJs 再按組合加權，只假設兩家一路攤牌。對手推回來或有人跟進來，不能沿用這個數字。')},
    {title:'如果換到大盲，你願意用哪一手全下？',paragraphs:[
      'BB 對 UTG 和 LJ，AJs 全下比棄牌少 0.387bb，AQo 少 0.788bb。把開池和 3bet 都往後移，兩手推都接近打平。AQo 的改善還比較多。',
      '對 CO 的 AJo，AQo 能靠較大的踢腳領先。自己只有一張 A 會擋到 AJo，對方約剩 3.37 組。換成 AJs，同時拿走一張 J，AJo 約剩 2.24 組，就算遇到也常常平分。',
      '這個差別會反映在對整段 3bet 的權益，至於你推以後能不能留下 AJo，還得回去看 CO 願不願意跟。實戰先把大盲面對前位兩家時的 AQo 棄好，後面兩家的混合頻率可以慢一點再練。',
    ],chart:chart('BB 推 30bb 相對棄牌的 EV，換兩個加注位置再比一次',()=>[first.at(-1),thirty[2]].flatMap((id,i)=>['AJs','AQo'].map(h=>[(i?'LJ、CO ':'UTG、LJ ')+h,gap(id,h,'RAI','F')])),
      '兩次都是先開到 2.1bb，再加到 6.3bb，大盲還要投入 29bb。',null,'bb')},
  ],
  rule:'判斷能不能多冷跟一手，先替它選一張容易中對的翻牌。能從誰手上拿到價值，又有幾手相同頂對會讓自己多跟兩次？',
  transfer:'同樣 30bb 面對 LJ 和 CO，BTN 拿 AQs 也只多跟一點嗎？',
  resolution:'AQs 跟注多賺 0.893bb，全下多賺 1.098bb，四組都推。多一級踢腳後，最需要重新比較的是推和跟。',
};

const forty=late(40);
const button={
  id:'cold-button-ace-jack',focus:'AJs',tags:[...tags,'40bb','冷跟','AJs','99','TT'],
  nodeIds:[...forty,reraiser(40),thirty[0],fortyReplies[0].co,forty[0]+'-C-F-F'],
  title:'40bb，BTN 拿 AJs 每次都冷跟，SB 為什麼只跟 5%？',
  holding:'AsJs',
  intro:'LJ 開到 2.3bb，CO 加到 6.9bb。輪到你在 BTN，A♠️J♠️ 能跟，其他三組同花 AJ 也都能跟。換成 9♠️9🔷，你還願意跟這 6.9bb 嗎？',
  question:'把這兩手牌挪到小盲。你可以少放 0.5bb，卻失去翻後最後做決定的機會。哪一手會因此少跟比較多？',
  feedback:'要先分清楚，原本沒有平跟的牌拿去做了什麼。有的全下，有的直接棄牌。',
  sections:[
    {title:'坐在 BTN 看見的平跟範圍有多大？',paragraphs:[
      'CO 加完以後，桌上有 11.7bb。先假設你在 BTN 跟注，其餘三家都棄牌，底池 18.6bb，手上剩 33.1bb。換成 30bb，在同樣位置跟到 6.3bb，翻牌只剩 23.7bb。40bb 時跟完多了 9.4bb，翻後有位置，能在看過對手的動作後再決定要投入多少。',
      '先看整段範圍。BTN 平跟 1.37%，十幾組牌。SB 平跟 0.06%，連一組都不到。大盲雖然已經確定後面沒有新玩家，冷跟也只有 0.18%。',
      '哪些牌會在有位置時多跟？光是 AJs、KQs 和 AQs，三手加起來就有 8.9 組，占 BTN 冷跟的將近一半。跟完還不能保證看翻牌。假設兩盲棄牌，輪回 LJ，他的開池範圍還有約 14% 全下。',
    ],chart:chart('LJ 開池、CO 加到 6.9bb，第三家的冷跟頻率',()=>atSeat(forty,id=>rate(id,'C')),
      '這三列各以該位置全部手牌為分母。大盲決定之後還有開池的 LJ，LJ 再加，CO 也能繼續。','call')},
    {title:'先找一張希望對手也中的翻牌',paragraphs:[
      '你拿 A♠️J♠️，翻牌 J❤️6🔷2☘️。CO 拿 KJo 時，兩家都中頂對。假設轉牌又是一張 2，你還是能靠 A 踢腳向他的 J 拿價值。',
      '這個對手常出現嗎？回到翻前，扣掉你的 J，CO 還有 2.97 組 KJo 加到 6.9bb。再扣掉翻牌的 J❤️，變成約 1.98 組。反過來，他能拿到的 QQ 和 KK 一組也沒少。',
      '如果翻成 A❤️6🔷2☘️，碰到 ATo、A9s 到 A7s 也能靠踢腳領先。但 A6s 已經是兩對。你拿著 A♠️，又看到 A❤️ 和 6🔷，能發給對手的 A6s 只剩 A☘️6☘️。遇到 AK 則輪到你輸踢腳。利用位置的好處是對手過牌後，你有機會選擇哪一街 check back，讓底池別長得太快。',
    ],chart:chart('翻牌前已知 BTN 拿 AJs，CO 哪些牌加到 6.9bb？',()=>byHand(['KJo','ATo','AKo','QQ','KK'],h=>count(against(reraiser(40),'AJs'),[h])),
      '只扣自己的兩張牌，圖裡沒有預先指定哪張公共牌。這些對手中哪些願意跟注，取決於之後的牌面和下注尺寸。','raise',' 組')},
    {title:'AJs 全下，可能先把想留的牌打掉',paragraphs:[
      'BTN 推 40bb，兩盲和 LJ 都棄牌，CO 拿 KJo 和 ATo 一律棄牌，QQ 卻一律跟。假設你把 AJs 改成全下，對方還是這樣回應，能打掉對你各有約 25% 和 26% 權益的兩手牌，代價是失去兩家中同一對、你又領先的機會。',
      '留在底池裡的 QQ 呢？就算你有同花 A，發到攤牌也只分到三成多。對 CO 所有 3bet，你有約 49.9% 權益。只算 CO 會跟注 BTN 全下的牌，扣掉你的 AJs，單挑估計只剩 30.7%。原解並沒有拿 AJs 推，這裡是假設 CO 不會跟著調整。',
      '看原解，BTN 拿 AJs 推比棄牌少 0.195bb，跟比棄牌多 0.019bb。到了小盲，跟注退到少 0.005bb，只剩下 5% 會跟。從每次都跟到幾乎都棄牌，跟注 EV 本身只掉了 0.024bb，接近零的地方也有收斂誤差。',
    ],chart:chart('AJs 在 BTN 和 SB 跟注或全下，和棄牌差多少？',()=>forty.slice(0,2).flatMap(id=>[
      [nodes[id].actor+' 跟',gap(id,'AJs','C','F')],[nodes[id].actor+' 推',gap(id,'AJs','RAI','F')]]),
      '兩個位置全下都虧得比較多。小盲棄牌 95%，BTN 全部跟注。',['call','jam','call','jam'],'bb')},
    {title:'口袋對只靠翻到暗三條，平跟划算嗎？',paragraphs:[
      '改拿 99。暫時把其他人的牌當作隨機，翻牌三張至少有一張 9 的機率，約是 1 − 48 × 47 × 46 ÷ 50 ÷ 49 ÷ 48，也就是 11.76%。',
      '做個刻意偏袒你的假設。LJ 和兩盲都棄牌，只要翻出一張 9，CO 就把剩下的 33.1bb 全部給你，永遠不會反超。算上現在的底池，中了最多淨贏 44.8bb。要是沒中就放棄，平均約虧 6.9 − 11.76% × 51.7，也就是 0.82bb。',
      '所以原解願意跟的約一組 99，還需要靠沒中暗三條時的價值。比如 8❤️5🔷2☘️，對方有 AKo 時你仍然領先。換成 TT，連 9❤️5🔷2☘️ 都能繼續拿超對打。',
    ],chart:chart('假設沒中就棄牌，跟 6.9bb 要多常中才能打平？',()=>{
      const {cost,pot}=matchPrice(forty[0]);
      return [['翻牌至少中一張 9',percent(1-48*47*46/(50*49*48))],['單挑每次中都打光並贏',percent(cost/(pot+40-cost))]];
    },'跟注後底池 18.6bb，再加對手後手 33.1bb。11.76% 是沒有指定對手底牌的基準，沒有把整段 3bet 的牌張分布放進去。')},
    {title:'換成 TT，哪一段平跟改成了全下？',paragraphs:[
      'BTN 拿 99 平跟 17%，剩下全部棄牌。換成 TT，48% 跟、52% 推，兩個行動都比棄牌多賺 0.079bb。光多一級，已經從偶爾能跟變成幾乎沒有理由棄牌。',
      '到了 SB，TT 跟注只剩 2.5%，推 62.5%。原先四成多的平跟少掉以後，只有一部分移到推，還有 35% 直接棄牌。這跟小盲拿 99 幾乎全部棄牌又有差。',
      '你在 BTN 練習時，可以先把 AJs 和 99 放在一起，想兩手沒推以後怎麼拿價值。換到小盲，再把 TT 和 99 放在一起看。這時候最重要的已經變成哪一手還能推。',
    ],chart:chart('拿 TT 面對 6.9bb，平跟和全下各占多少？',()=>forty.slice(0,2).flatMap(id=>[
      [nodes[id].actor+' 跟',rate(id,'C','TT')],[nodes[id].actor+' 推',rate(id,'RAI','TT')]]),
      '同位置兩列加起來是入池頻率，剩下的比例是棄牌。',['call','jam','call','jam'])},
  ],
  rule:'有位置能讓一些平跟從小虧變成小賺。真正能留下多少牌，還要算沒中大牌時能不能贏，以及推回去會趕走哪些對手。',
  transfer:'大盲拿 AJs 跟最便宜，能不能照 BTN 一律跟？',
  resolution:'BB 冷跟只有 16.5%，其餘都推。跟比棄牌多 0.004bb，推多 0.014bb。這次兩個選項靠得很近，跟小盲一推就少 0.133bb 有明顯差別。',
};

const fifty=late(50);
const queens={
  id:'cold-queens-fifty',focus:'QQ',tags:[...tags,'50bb','40bb','QQ','AA','AQo'],
  nodeIds:[...fifty,reraiser(50),forty[0],fiftyReplies[0].co,fiftyReplies[0].last,'course-cold50-btn-lj','course-cold50-btn-co'],
  title:'50bb，BTN 拿 QQ 幾乎都推，AA 卻只加到 15bb？',
  holding:'QsQd',
  intro:'50bb，LJ 開到 2.3bb，CO 加到 6.9bb。你在 BTN 拿 Q♠️Q🔷。40bb 時，翻前這兩次加注的尺寸相同，BTN 卻只能跟注、棄牌或全下。現在多了一個選擇，可以再加到 15bb。',
  question:'多了加到 15bb 的選項，QQ 和 AA 哪一手比較少直接推？',
  feedback:'想一下，如果對手是 AKo，直接推和把後手留下來，你拿哪一手比較不怕讓他看到翻牌？',
  sections:[
    {title:'先算加完剩多少，才能想像對手下一步',paragraphs:[
      '桌上已經有 11.7bb。BTN 加到 15bb，若兩盲、LJ 都棄牌，CO 只要補 8.1bb 就能看翻牌。跟完底池 34.8bb，後手各 35bb。這時一個全下只比滿池多 0.2bb。',
      '如果自己坐在 SB 或 BB，能加到 16bb。小盲要再放 15.5bb，大盲再放 15bb。單看最後的尺寸，盲位加得比較大。從當下還要冒多少風險來看，BTN 和 BB 其實一樣。',
      '到了 50bb，這三個位置都還能直接全下。對照 40bb，除了多 10bb 後手，還多了一個能讓 CO 更便宜看翻牌的尺寸。兩種改變同時發生。',
    ],chart:chart('面對 CO 的 6.9bb，第三家不全下能加到多少？',()=>atSeat(fifty,id=>Number(size(id).slice(1))),
      '圖上是加注後的總額。SB 已經投入 0.5bb、BB 已經投入 1bb。','raise','bb')},
    {title:'QQ 只有三分之一組沒有推',paragraphs:[
      '40bb 的 BTN 拿 QQ，95% 全下。50bb 仍有 94.4% 全下，剩下約 0.34 組平跟。就算能加到 15bb，QQ 也一組都沒分過去。',
      '換成 AA，原本四成九平跟，五成一推。現在約 5.34 組加到 15bb、0.66 組平跟，完全不推。KK 也拿了將近六組加到 15bb。假如你只在想「不敢推的牌才加到 15bb」，最容易漏掉的是這十二組裡的大半。',
      '兩盲又不同。拿 QQ 坐在小盲已經有約 2.09 組加到 16bb，大盲增加到約 2.72 組。所以剛才 QQ 幾乎都推的結論，要連 BTN 這個位置一起記。',
    ],chart:chart('50bb，第三家拿幾組 QQ 和 AA 做非全下 4bet？',()=>fifty.flatMap(id=>['QQ','AA'].map(h=>[nodes[id].actor+' '+h,handCombos(id,h,size(id))])),
      '同樣最多各六組。BTN 加到 15bb，兩盲加到 16bb。沒放在這裡的還可能平跟。','raise',' 組')},
    {title:'拿兩張 A，對面還剩幾組會中頂對的 AK？',paragraphs:[
      'CO 加到 6.9bb 的 AKo 原本約 7.2 組。你拿 QQ，一組都沒擋。拿 AA 就先拿走一半，剩 3.6 組。乍看之下，AA 最希望留下的牌已經少了一半。',
      '但這一半有多好打？兩家都發到攤牌，AKo 對 QQ 可以分到約 43.1%，對 AA 只剩 6.8%。對面中了 A，你拿 QQ 很難再向他拿價值，換成 AA 卻是你拿暗三條對他的頂對。',
      '再看 ATo。對 QQ 有約 28.7% 的權益，對 AA 只有約 8.1%。但兩盲和 LJ 都棄牌後，CO 拿 ATo 看到 15bb 就棄牌了。BTN 用兩種尺寸都能打掉這手，光看 ATo 分不出哪個尺寸好。',
      '真正會因為尺寸改變打法的是 LJ 的 AKo。BTN 拿 AA，兩盲棄牌，LJ 還有六組 AKo。面對 15bb，約 5.92 組會再推。面對全下，只有約 1.14 組願意跟。讓對手有機會自己推，AA 更容易向這些 AKo 拿價值。',
    ],chart:chart('指定 CO 的底牌，如果一路攤牌，CO 能分到多少？',()=>['AKo','ATo'].flatMap(villain=>['QQ','AA'].map(h=>[
      villain+' 對 '+h,percent(1-against(reraiser(50),h).kept.find(k=>k.name===villain).eq)])),
      '單挑發完五張牌，平分各半。這兩手都會出現在 CO 加到 6.9bb 的範圍，圖上沒有假設它們一定跟注。')},
    {title:'兩手都硬推，哪一次才真的可惜？',paragraphs:[
      'BTN 拿 QQ，推比加到 15bb 多賺 0.043bb。換成 KK，加到 15bb 比推多賺 0.027bb。兩手看起來一手幾乎都推，一手幾乎都加到 15bb，實際差距都不到 0.05bb。',
      '到了 AA，加到 15bb 多賺 1.023bb。就算你不想加到 15bb，改成冷跟也只比它差 0.007bb。拿 AA 把兩個能留下後手的選項都放棄，才是要先修的錯誤。',
      '順手多查一手 AKo。78% 推，19.6% 加到 15bb。兩者都多賺 3.038bb。原解只顯示到小數點後三位，還有收斂誤差，不需要為了 78% 的精度花太多時間。',
      'AQo 同樣能擋住部分 AA 和 QQ，直接推卻比棄牌少賺約 1.51bb。BTN 只拿約 2.83 組加到 15bb，其他全部棄牌。想用阻擋牌讓對手棄牌，也有機會只加到 15bb 就達到目的。',
    ],chart:chart('BTN 加到 15bb，比直接推 50bb 多賺多少？',()=>byHand(['QQ','KK','AA','AKo'],h=>gap(fifty[0],h,size(fifty[0]),'RAI')),
      '正數代表加到 15bb 較好。兩種行動都從還沒入池時比較，已經包含後面的跟注和再加注。',null,'bb')},
    {title:'加到 15bb，如果 CO 推回來呢？',paragraphs:[
      '固定兩盲和 LJ 都棄牌。輪回你在 BTN，還要補 35bb。最後底池除了兩邊的 50bb，還有 LJ 的 2.3bb、盲注和前注共 2.5bb。35 除以 104.8，約要 33.4% 權益。',
      '原解在 BTN 沒拿 QQ 加到 15bb，換成真有走到這裡的 JJ。CO 推的 AKo 約 6.79 組，AKs 四組，你一組都不擋。再加上約 1.45 組 A5s，這幾手都是你很想看到的對手。',
      '把 CO 全部推的牌都算進去，JJ 估計約有 36% 權益，高過單挑門檻。這個估算只扣了自己的兩張 J，沒有還原其他玩家棄掉的牌。回到 BTN 的原解，加到 15bb 的約 4.36 組 JJ 全都跟，比棄牌多賺 2.419bb。',
      '換到 BB，加到 16bb 後只剩 34bb 要補，但剛才算進去的 1bb 大盲已經包在自己的 50bb 裡。這次要用 34 除以 103.8。先算準跟注的打平門檻，再挑真正會加到 16bb 的牌去練跟注全下。',
    ],chart:chart('LJ 棄牌、CO 推 50bb，做了 4bet 的第三家要多少權益才跟得起？',()=>atSeat(fifty,id=>{
      const n=nodes[id],price=matchPrice(id),posted=Number(size(reraiser(50)).slice(1))-price.cost;
      return percent((n.depth-Number(size(id).slice(1)))/(2*n.depth+2.3+2.5-posted));
    }),'只剩 CO 和第三家打光。若 LJ 也繼續，最後底池、對手人數和需要的勝率都要重算。')},
  ],
  rule:'有非全下 4bet 可選，先找哪些強牌最怕直接推把對手趕走。50bb 的 BTN，QQ 和 KK 頻率差很多，AA 選錯尺寸的 EV 損失更大。',
  transfer:'同樣在 BTN，AQo 擋到 AA 和 QQ，能不能跟著 QQ 直接推？',
  resolution:'AQo 推要少賺 1.506bb，原解拿約 2.83 組加到 15bb，其他棄牌。想靠阻擋效應讓對手棄牌，這手可以選擇只先放 15bb。',
};

export const coldBetween=[sixes,kings,jacks,button,queens];
