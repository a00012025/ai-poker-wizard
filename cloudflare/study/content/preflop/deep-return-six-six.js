import {chart} from '../../lesson-chart.js';
import {percent} from '../core/defence-ranges.js';
import {rate} from '../../third-weights.js';
import {round} from './field-squeeze-evidence.js';
import {afterPush,byRaiser,change,combinations,entered,focus,hero,raiserNodes,rival,shoveReply} from './deep-return-evidence.js';

const first=['br-d35-UTG-UTG+1-2-R6.6-F-F-F-F-F-F','br-d35-UTG-LJ-2-R6.6-F-F-F-F-F','br-d35-UTG-HJ-2-R6.6-F-F-F-F','br-d35-UTG-CO-2-R6.6-F-F-F'];
const next=['br-d35-UTG+1-LJ-2-R6.6-F-F-F-F-F','br-d35-UTG+1-HJ-2-R6.6-F-F-F-F','br-d35-UTG+1-CO-2-R6.6-F-F-F','x-MTTGeneral-35.0-F-R2.2-F-F-F-R6.6-F-F'];
const late=['x-MTTGeneral-35.0-F-F-R2.2-R6.6-F-F-F-F','x-MTTGeneral-35.0-F-F-R2.2-F-R6.6-F-F-F','x-MTTGeneral-35.0-F-F-R2.2-F-F-R6.6-F-F','br-d35-CO-BTN-2-R6.6-F-F'];
const tags=['35bb','3bet','4bet jam','翻前'];
const edge=(ids,h)=>byRaiser(ids,id=>change(id,h,'RAI','C'));
const pushes=(ids,h)=>byRaiser(ids,id=>rate(id,'RAI',h));
const line=read=>late.map(id=>[hero(id)+' 對 '+rival(id),read(id)]);

export const wheel={
  id:'deep-return-wheel',title:'ATs 能擋掉一半 TT，怎麼反而是 A5s 每次都推？',
  focus:'ATs',holding:'AsTs',tags:[...tags,'UTG','ATs','A5s','阻擋效應'],
  nodeIds:[...first,...raiserNodes(first),...first.map(shoveReply)],focusByNode:focus(first.map(shoveReply),'TT'),
  intro:'全桌 35bb。你在 UTG 拿 A♠️T♠️，開到 2.2bb，UTG+1 加到 6.6bb，其他人全棄。這次對手就在隔壁，如果換成 LJ、HJ 或 CO 加到同樣大小呢？',
  question:'你有 A 能擋 AA，還有 T 能擋 TT。拿它推回去，會比用 A♠️5♠️ 更好嗎？',
  feedback:'對 UTG+1，ATs 直接推的 EV 還真比 A5s 高一點。可是 A5s 每次都推，ATs 只推約四成。先讓兩手牌都保留跟注，再來比較。',
  sections:[
    {title:'加到 6.6bb，後面幾家都已經棄牌',paragraphs:[
      '現在是你的 2.2bb、對方的 6.6bb、兩盲和前注，底池 11.3bb。選擇跟注，補 4.4bb 爭 15.7bb，後手 28.4bb。選擇推，就要再投入 32.8bb。',
      '四個對手都在你左邊，跟進去都是你先看著翻牌決定怎麼打。換到越靠後的位置加注，你看見前面棄牌的人就越多。加注尺寸相同，拿來加注的牌仍會變。',
      '拿 ATs 面對 UTG+1 約四成推，面對 LJ 只剩約四分之一，後兩家完全不推。少掉的部分都改成跟注。'
    ],chart:chart('UTG 拿 ATs，遇到哪一家加到 6.6bb 還會全下？',()=>pushes(first,'ATs'),
      '四桌的動作者都是 UTG。表上的位置是先加到 6.6bb 的對手，當中沒有一桌需要在全下之外棄掉 ATs。','jam')},
    {title:'拿著 ATs 看到頂對，誰有更大的 A？',paragraphs:[
      '假設翻牌 A❤️8🔷3☘️。你有頂對，KJo 還沒中，AQo 卻和你中同一對，踢腳更好。若你打算平跟，這兩手在對方範圍裡各有多少，會影響你接下來願意跟注到哪一條街。',
      '回到翻前，你拿 A♠️，對方只能有九組 AQo。按他選擇加到 6.6bb 的頻率，UTG+1 留下約 7.11 組，CO 只有約 3.02 組。KJo 則從約 0.24 組增到 3.78 組。',
      '翻前若把 ATs 改成推，這四個位置拿來加到 6.6bb 的 AQo 和 KJo 都會棄牌。AQo 放棄了踢腳優勢，KJo 則少了在 K 高或 J 高翻牌中頂對的機會。'
    ],chart:chart('你在 UTG 拿 ATs，對手有多少組 AQo 加到 6.6bb？',()=>
      byRaiser(first,id=>combinations(entered(id,'ATs'),'AQo')),
      '按各座位選擇 3bet 的頻率加權。這是你還沒推的時候，別把這些 AQo 全部放進跟注全下的牌裡。',null,' 組')},
    {title:'對 CO，真正變好的是跟注',paragraphs:[
      'ATs 對 UTG+1 跟注比棄牌多約 0.409bb，推多約 0.410bb。對 CO，跟注升到約 0.605bb，推降到約 0.313bb。兩個方案的距離一下拉到接近 0.3bb。',
      '你在前兩桌看到的 42.5% 和 23.5% 推，換算成推比跟多賺多少，分別約 0.001bb 和 0bb。這才是容易混合的情況，幾次沒推不值得懊惱。'
    ],chart:chart('ATs 從補 4.4bb 改成推到 35bb，EV 差多少？',()=>edge(first,'ATs'),
      'HJ 和 CO 兩列直接推仍然比棄牌賺。數字為負，是因為跟注讓你保留了更高的收益。',null,'bb')},
    {title:'一張 T♠️ 到底擋了哪些會跟的牌？',paragraphs:[
      '假設你推，小盲和大盲早已棄牌，只等原本加到 6.6bb 的人回應。他要補 28.4bb 爭 72.5bb，需要約 39.17% 權益。',
      '四個位置只要拿 TT 加到 6.6bb，面對全下都跟。你拿 A♠️5♠️，對手六組 TT 都可能出現。換成 A♠️T♠️，三張剩餘的 T 只能湊出三組。',
      '例如 UTG+1 的六組 TT 中，約 3.516 組先加到 6.6bb。這個數已算過他第一手的選擇。現在你拿走一張 T，只要減半，不能把加注比例再乘一次。'
    ],chart:chart('UTG 全下，拿 ATs 和 A5s 各會碰到多少組 TT 跟注？',()=>
      first.flatMap(id=>['ATs','A5s'].map(h=>[rival(id)+' 對 '+h,combinations(afterPush(id,h),'TT')])),
      '同一座位相鄰兩列的比例都是一比二。四個對手加到 6.6bb 的 TT 原本就不同，所以實際擋掉的組數不同。',null,' 組')},
    {title:'TT 減半，其他大對子還在',paragraphs:[
      '假設你拿 ATs 推，CO 跟注全下的 TT 只剩約 0.74 組，但還有約 4.96 組 KK、3.82 組 QQ。你的 A♠️ 對 AA 有用，對這兩種大對子沒幫助。',
      '只用兩家合法底牌估計，對四個跟注範圍，ATs 都能分到大約 31% 底池。TT 是其中一手，不能直接把它減半的效果套到整個範圍上。'
    ],chart:chart('UTG 拿 ATs 推到 35bb，確定被跟時平均分回多少底池？',()=>
      byRaiser(first,id=>percent(afterPush(id,'ATs').eq)),
      '以對手跟注的組數加權，單挑每種對戰抽樣 25 萬次，平手各半。沒有計入其餘座位棄牌，也沒有把對手棄牌時拿走的 11.3bb 算進去。')},
    {title:'把 5♠️ 放回來，差的是不推能賺多少',paragraphs:[
      '對 UTG+1，ATs 推約賺 0.410bb，A5s 約 0.394bb。A5s 推得稍微少賺一點，但跟注只能賺約 0.305bb。拿 A5s 推的優勢有 0.089bb，拿 ATs 卻只多約 0.001bb。',
      '對 CO，A5s 平跟賺約 0.319bb，推多約 0.073bb。換成 ATs，平跟能賺到約 0.605bb。這次兩手遇到的底池和位置一模一樣，拿來比較的另一個選項卻差很多。',
      'UTG 拿 AJs 面對 UTG+1 的 6.6bb，推約賺 0.55bb，比 ATs 和 A5s 都好。平跟卻能賺約 0.91bb，還比推多賺 0.36bb。這三手同花 A 裡，最有理由保留平跟的，剛好是推的收益最高的 AJs。'
    ],chart:chart('UTG 改拿 A5s，直接推比跟注多賺多少？',()=>edge(first,'A5s'),
      'A5s 四次都選擇直接推。沒有擋到 TT 的這手牌，保留跟注的好處也比較小。',null,'bb')}
  ],
  transfer:'你在 UTG 改拿 A♠️J♠️，UTG+1 加到 6.6bb。現在能擋 JJ，是不是又該推？',
  resolution:'AJs 跟注多賺約 0.914bb，推多賺約 0.554bb，跟注足足領先 0.36bb。它推的收益比 ATs 和 A5s 都高，卻最不想放棄平跟。',
  rule:'擋到對方會跟注全下的牌，先數實際少掉幾組。最後比較同一手推和跟的差額，才能決定哪手最值得推。'
};

export const fives={
  id:'deep-return-fives',title:'35bb 拿 55 推回去，為什麼四桌都差一點才贏過平跟？',
  focus:'55',holding:'5s5d',tags:[...tags,'UTG+1','55','44','99'],
  nodeIds:[...next,...raiserNodes(next),...next.map(shoveReply)],focusByNode:focus(next.map(shoveReply),'88'),
  intro:'UTG 棄牌，你在 UTG+1 拿 5♠️5🔷，開到 2.2bb。LJ 加到 6.6bb，其他人全棄。每人起手都是 35bb，輪到你時，底池 11.3bb。',
  question:'有人覺得這手只要補 4.4bb，可以單純為了中暗三條而跟。另一個人想直接推，讓兩張高牌棄掉。哪個想法比較接近原解？',
  feedback:'兩個動作都賺，還非常接近。倒是「只為了中暗三條」這個理由，可以先算出每次中牌還要從對手那裡多贏多少。',
  sections:[
    {title:'誰加到 6.6bb，你最常推？',paragraphs:[
      '固定你在 UTG+1，分別讓 LJ、HJ、CO、BTN 加到 6.6bb。四次其他人都棄牌，你跟注後都要先行動。原解裡，55 的六組都能從開池走到這一步。',
      '面對 CO，你有約四分之一直接推。換成 BTN 只剩 13%。即使是四次裡推得最多的一桌，仍有約四分之三補 4.4bb。',
      '26% 代表面對 CO 最常推，卻不能直接推論全下比平跟多賺很多。先看推和跟相差多少，再決定這個座位值不值得特別練。'
    ],chart:chart('UTG+1 的 55 遇到 6.6bb，按加注位置比較全下比例',()=>pushes(next,'55'),
      '四次面對加注都沒有棄牌。原解對 CO 比對 BTN 多推的那 13%，全部來自原本用來平跟的部分。','jam')},
    {title:'推得最多的一桌，平跟反而多賺一點',paragraphs:[
      '對 CO，直接推比棄牌多賺 0.196bb，跟注多賺 0.198bb。對 BTN，推多賺 0.109bb，跟多賺 0.110bb。換對手時，推和跟的收益都跟著動。',
      '四桌的跟注都領先約 0.001 到 0.002bb。這點差距可能受收斂精度影響，和混合使用兩個動作相容。平常少推幾次，影響遠比遇到加注一律棄牌小。',
      '面對 BTN，UTG+1 的 55 和 44 推回去，都有約 39.93 組牌願意跟。可是只看兩家底牌，55 對 AKo 的勝率約 54.6%，44 約 53.9%。算進所有牌後，55 推約賺 0.11bb，44 推則虧約 0.01bb。被跟注的組數相同，還要看遇到這些牌能贏多少。'
    ],chart:chart('UTG+1 拿 55，推到 35bb 比平跟多賺多少？',()=>edge(next,'55'),
      '差距最大也只有 0.002bb。對 CO 推得比對 LJ 多，卻沒有更大的 EV 優勢。',null,'bb')},
    {title:'如果只等翻牌出現第三張 5',paragraphs:[
      '先做一個很嚴格的假設。跟完底池 15.7bb，翻牌沒出現 5 就放棄，翻出 5 一定能贏。暫時只知道自己兩張牌，剩 50 張裡還有兩張 5，翻牌至少出現一張 5 的機會約 11.76%，連四條也算進去。',
      '每次先跟 4.4bb，平均每次中牌要收回 4.4 ÷ 11.76%，用未四捨五入的比例算約 37.43bb 才打平。扣掉底池 15.7bb，你中牌那幾次，對手平均還要再投入約 21.73bb，已是他剩餘 28.4bb 的四分之三以上。',
      '換成 44，這道算術題一模一樣。可是 44 面對這四個位置都只跟，推明顯輸給平跟。44 在前一步開池只有約 2.34 組，不能把六組一起算進防守。'
    ],chart:chart('同樣從 UTG+1 開池，把 55 換成 44，推比跟多賺多少？',()=>edge(next,'44'),
      '拿 44 對 CO 推還比棄牌多賺約 0.10bb，跟注卻多約 0.255bb。兩手小對子等到第三張的機會相同，還有別的方式能贏。',null,'bb')},
    {title:'55 沒中暗三條，也可能贏的牌',paragraphs:[
      '回到 BTN 加到 6.6bb。假設翻牌 8☘️3🔷2❤️，BTN 拿 A☘️K🔷，你現在還領先。兩人如果一路過牌，你就有機會把這個底池帶走。若對方一路下注，你卻可能在攤牌前就得棄牌。',
      '如果翻前推，BTN 走到這裡的 AKo 每次都跟，約 9.07 組。55 對 AKo 估計有約 54.63% 權益，現在就能看到河牌。可是 BTN 的 KK、QQ 也會跟，你不能只把喜歡對上的 AKo 留在計算裡。',
      '把牌換成 44，比對手能跟進來的組數。這兩手都沒擋到他的高牌和大對子。四個位置裡，拿 55 或 44 估計會被跟的總組數各自相同。'
    ],chart:chart('你拿 55 推到 35bb，最初加到 6.6bb 的對手還會跟多少組？',()=>
      byRaiser(next,id=>round(afterPush(id,'55').weight)),
      '每列只算已經加到 6.6bb 又肯跟到底的部分，扣掉你的兩張牌。兩家各手對戰以 25 萬次模擬估計，未依其他人的棄牌調整。',null,' 組')},
    {title:'改拿 99，最希望對方留哪一手？',paragraphs:[
      '還是 BTN。拿 55 對他的 88，平均只能分回約 19%。拿 99 對同一手 88，卻能分到約 82%。兩次 88 都有約 1.08 組跟到底。這一手牌的價值完全倒過來。',
      '在 LJ，88 原本有約 1.28 組加到 6.6bb，但只有約 36% 會跟你的推。CO 有約 1.26 組先加，卻約 99% 跟。兩家第一手看起來幾乎一樣，到了最後一步，CO 的 88 剩下約是 LJ 的 2.7 倍。'
    ],chart:chart('UTG+1 推到 35bb，對方有多少組 88 跟注全下？',()=>
      byRaiser(next,id=>combinations(afterPush(id,'55'),'88')),
      '55 和 99 都不擋 88。只算這一手，CO 留得最多，LJ 最少。最後仍得連同其他對子與高牌一起看。',null,' 組')},
    {title:'既然 99 被跟比較好，為什麼不乾脆全推？',paragraphs:[
      '對 CO，99 推比棄牌多賺約 0.829bb，比 55 的 0.196bb 高得多。可是 99 跟注也能賺約 0.832bb，原解仍約 83% 跟。',
      '剛才那張 8 高翻牌，拿 99 就是超對。對手拿到一對 8 也還輸你，可以再跟你的下注。拿 55 遇到一對 8，反而是你得想能不能繼續。沒中暗三條時，兩手平跟能帶回來的籌碼也不一樣。'
    ],chart:chart('只平跟 6.6bb，UTG+1 的 99 比棄牌多賺多少？',()=>byRaiser(next,id=>change(id,'99')),
      '99 四次平跟都比 55 多賺。不能只看全下被跟的權益提升，就把這手牌原本平跟的收益忽略掉。','call','bb')}
  ],
  transfer:'對 BTN，55 和 44 推回去各有約 39.93 組肯跟。這樣能判定兩手推的 EV 一樣嗎？',
  resolution:'不能。兩手對 AKo 的單挑權益約 54.63% 和 53.86%，對其他牌也不同。兩手還可能擋到不同的棄牌，讓被跟的比例略有變化。55 推比棄牌多約 0.109bb，44 反而少約 0.014bb。',
  rule:'有多常中暗三條只回答一小部分。比較口袋對，還要找沒中時能贏的牌，以及全下被跟時哪些較小的對子願意留下。'
};

export const kingJack={
  id:'deep-return-king-jack',title:'BTN 同樣加到 6.6bb，為什麼 LJ 拿 KJs 只跟，CO 卻幾乎每次都推？',
  focus:'KJs',holding:'KsJs',tags:[...tags,'LJ','CO','BTN','KJs'],
  nodeIds:[...late,...raiserNodes(late),...late.map(shoveReply)],focusByNode:focus(late.map(shoveReply),'AA'),
  replayFrom:late[2],
  intro:'全桌 35bb，你在 LJ 拿 K♠️J♠️，開到 2.2bb。HJ、CO 棄牌，BTN 加到 6.6bb，兩盲棄牌。你需要再跟 4.4bb，翻牌起由你先行動。',
  question:'BTN 對 LJ 的加注率約 6.53%，對 CO 約 6.59%。尺寸和頻率都差不多，為什麼把開池位置換成 CO，KJs 會從每次平跟變成幾乎每次推？',
  feedback:'先查 BTN 的 AA 有多少組真的加到 6.6bb。再看比 KJ 小的幾手牌，留下來打翻後或直接讓它們棄牌，對你各有什麼好處。',
  sections:[
    {title:'先固定你在 LJ，只換加注的人',paragraphs:[
      '讓 HJ、CO、BTN 分別加到 6.6bb。三次都是其他人全棄，輪回你。跟注後底池 15.7bb，後手 28.4bb。原解三次都選擇跟注。',
      '細看 EV，對 HJ 推只比跟少賺約 0.024bb，對 CO 少約 0.270bb，對 BTN 少到約 0.467bb。越到後面這兩家，放棄平跟的損失越明顯。',
      '第四次固定 BTN 加注，只把你換成 CO。平跟能多賺約 1.447bb，比你坐 LJ 的 1.125bb 還好。可是推又再多賺 0.075bb，原解約 99.8% 全下。'
    ],chart:chart('開池者拿 KJs，從平跟改成推到 35bb 差多少？',()=>
      line(id=>change(id,'KJs','RAI','C')),
      '前三列固定 LJ，最後兩列固定 BTN。四次手上的 KJs 都是四組，沒有因為前一步開池較少就只剩一部分。',null,'bb')},
    {title:'對方手上還有幾組你想留下的 K？',paragraphs:[
      '你拿著 K♠️，對手最多還有九組 KTo。對 LJ 開池，HJ 加到 6.6bb 的牌裡沒有 KTo，CO 有約 0.95 組，BTN 有約 3.15 組。',
      '假設翻牌 K❤️7🔷2☘️，你跟 KTo 都中頂對，踢腳贏的是你。換成 J❤️7🔷2☘️，對手拿 QJo 也會落後。這兩種牌在 BTN 對 LJ 的 3bet 裡各有約 3.15 組。',
      '你平跟，才有機會在這種翻牌向弱一級的頂對拿價值。你直接推，BTN 對 LJ 這條線裡的 QJo 會全部棄牌。至於他翻後願意跟注幾次，還要看牌面和下注尺寸。'
    ],chart:chart('開池者拿 KJs，對手有多少組 KTo 加到 6.6bb？',()=>
      line(id=>combinations(entered(id,'KJs'),'KTo')),
      '最後兩列都是 BTN 加注。他對 LJ 帶進來的 KTo 比對 CO 多。這只能解釋一部分跟注的好處，不能把踢腳小的牌都算成會跟到底。',null,' 組')},
    {title:'最容易漏算的是 AA 的第一個選擇',paragraphs:[
      '現在看 BTN 自己拿 AA。對 LJ，他把六組全部加到 6.6bb。對 CO，卻有 64.4% 先平跟，只有 35.6% 加到 6.6bb。那批平跟的 AA 後面還有兩盲，走的是另一條線。',
      '如果 CO 推回去，BTN 用 AA 每次都跟。但能跟的 AA 只有 6 × 35.6%＝2.136 組。對 LJ 推回來，他能有完整六組。你手上沒有 A，兩個數字都不必再扣。',
      '順便看 BTN 對 CO 拿 AA 的收益。平跟與先加到 6.6bb 分別比棄牌多賺 14.048bb 和 14.045bb。原解兩個都用，這麼小的差距不必認定哪個明顯占優。'
    ],chart:chart('你拿 KJs 推，對方能拿多少組 AA 跟注全下？',()=>
      line(id=>combinations(afterPush(id,'KJs'),'AA')),
      '第一步沒加到 6.6bb 的 AA 不會出現在圖上。LJ 對 BTN 與 CO 對 BTN 之間，少掉將近四組最強的口袋對。',null,' 組')},
    {title:'AA 少了，BTN 就會棄更多嗎？',paragraphs:[
      '扣掉你拿的 KJs，從 LJ 推，估計 BTN 有 48.53% 會跟注。換到 CO 推，BTN 雖然少了將近四組 AA，跟注率卻略升到 49.56%。',
      '先數 99、TT、AQo 和 AJo。對 LJ，BTN 拿這四手先 3bet 再跟注全下，合計約五組。對 CO，四手合計約十組。光這裡多跟的五組，就已經超過少掉的 AA。',
      '把其他牌也算進來，兩桌 BTN 都拿約 73 組牌 3bet，最後對 LJ 跟約 35.3 組，對 CO 跟約 36.2 組。對你來說，更重要的是被跟注的時候，遇到 99 和遇到 AA 差多少。'
    ],chart:chart('開池者拿 KJs 推回去，估計先加到 6.6bb 的人有多常跟？',()=>
      line(id=>percent(afterPush(id,'KJs').share)),
      '從面對全下時各手牌的組數扣掉 K♠️ 和 J♠️，再按跟注比例加總。四次被跟的比例都接近一半。','call')},
    {title:'多跟進來的 99，和少掉的 AA 差多少？',paragraphs:[
      '你拿 KJs 對 AA 的單挑權益約 17%，對 99 卻約有 47%。同樣被跟一次，最後底池 72.5bb，平均能多分回二十幾個盲。這比只問對手願不願意跟，多了一個重要差別。',
      '把全部跟注牌放回去，從 LJ 推給 BTN 跟，估計有約 31.02% 權益。從 CO 推則有約 33.74%。雖然都還不到一半，兩個數字乘上 72.5bb，被跟那一刻平均分回的籌碼就差了快 2bb。'
    ],chart:chart('KJs 推到 35bb，對手跟注後還有多少單挑權益？',()=>
      line(id=>percent(afterPush(id,'KJs').eq)),
      '以開池者的 KJs 為主角。各種對戰用 25 萬次模擬，平手分半，未計其餘人的棄牌。這是被跟時的底池份額，還沒算對方棄牌的收益。')},
    {title:'CO 拿同花 K，踢腳再小一點呢？',paragraphs:[
      '回到 CO。KJs 約 99.8% 推，踢腳更好的 KQs 反而只推約 81%。KQs 平跟比棄牌多賺約 2.04bb，推只再多約 0.01bb，兩個動作都很有吸引力。',
      '拿 KTs，推的 EV 仍有約 1.01bb，但平跟能賺約 1.19bb，原解每次都跟。三手牌都有一張 K，能擋掉的 KK 一樣多。第二張牌影響的是其他組合和你自己打到翻後的收益。',
      '回到 LJ 對 BTN，KJs 直接推約賺 0.66bb，平跟卻能賺 1.13bb。到了 CO 對 BTN，同一手平跟也賺錢，推還能再多賺 0.075bb。只問推能否獲利，兩桌都是肯定的。把平跟的收益算回去，才知道該在哪一桌多推。'
    ],chart:chart('CO 面對 BTN 加到 6.6bb，哪手同花 K 推比跟多賺最多？',()=>
      ['KTs','KJs','KQs'].map(h=>[h,change(late.at(-1),h,'RAI','C')]),
      '三手都能做同花，卻是中間的 KJs 最想推。每列都已扣掉平跟原本能賺的籌碼。',null,'bb')}
  ],
  transfer:'你在 LJ 拿 KJs 時，直接推比棄牌多賺約 0.66bb。能據此主張遇 BTN 就推嗎？',
  resolution:'不能。你平跟約賺 1.13bb，多留將近半個盲。即使換到 CO 平跟也賺，這次變成推能再多賺約 0.075bb。',
  rule:'先數對手最強的牌有多少選擇了這個加注尺寸，再看願意跟你全下的牌換成了哪些。總加注率接近，組合仍可能差很遠。'
};
