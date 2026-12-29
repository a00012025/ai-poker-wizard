import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {versus,percent} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {price} from './third-conditions-price.js';

const front='sq20-UTG+1-CO-BB',late='sq20-CO-BTN-BB';
const first=front+'-jam',last=first+'-F',cut=late+'-jam',button=cut+'-F';
const tags=['翻前','Chip EV','20bb','UTG+1','CO','BB','擠壓','跟注全下'];
const sample=['AJo','66','77','88'];
const chips=(id,hands)=>hands.map(h=>[h,gap(id,h,'C','F')]);
const eq=(id,hero)=>percent(versus(id,hero,'RAI').eq);

export const flatJack={
  id:'third-conditions-flat-jack',holding:'AsJd',focus:'AJo',
  nodeIds:[last,first,front,'d20-UTG+1-CO-2','c20-UTG+1'],tags:[...tags,'AJo','66','77','平跟'],
  title:'大盲推，CO 拿 AJo 只跟三成、66 跟四成。哪一手跟注的組數更多？',
  intro:'20bb，UTG+1 開到 2bb，LJ、HJ 都棄，你在 CO 拿 A♠️J🔷 平跟。BTN 和小盲棄，大盲推，UTG+1 也棄。你再補 18bb，就能爭 43.5bb。',
  question:'原解用這手牌約三成跟注，換成 66 約四成跟注。哪一手跟注比棄牌多賺比較多？又是哪一手會拿出比較多組牌跟注？',
  feedback:'兩手牌的跟注 EV 都和棄牌相同。要知道 AJo 有多常遇到這個決定，先看它平跟 2bb 的組合還剩幾組。',
  sections:[
    {title:'假如剛才是 UTG+1 拿著這兩手',paragraphs:[
      '先退一步，讓你坐回開池的位置。大盲全下時，底池有大盲的 20bb、兩家各 2bb、小盲的 0.5bb 和前注 1bb，合計 25.5bb。你跟了，還要等 CO 決定。',
      '你拿 AJo 跟注比棄牌少賺 0.752bb。拿 66 更差，少賺 0.907bb。兩手在這一步都該放掉。連 77 都棄牌，要到 88 才會大多數跟。'
    ],chart:chart('開池的 UTG+1 跟大盲全下，比棄牌多賺多少？',
      ()=>chips(first,sample),
      '88 有約 91.5% 跟注，跟比棄只多 0.01bb。你若只看幾乎都跟，很容易高估它和棄牌之間的差距。',null,'bb')},
    {title:'換回 CO，第一次平跟留下多少？',paragraphs:[
      '你拿 AJo 面對 2bb，有約 68% 平跟。拿 66 約有 90% 平跟。看起來 66 比較常出現，但不同花 AJ 起初能配出十二組，口袋 6 最多六組。分母差了一倍。',
      '先粗估一次。十二組乘約 68%，有八組多。六組乘約 90%，只有五組多。這裡只算你自己平跟了幾組，還沒乘上大盲推、UTG+1 棄牌的機率。'
    ],chart:chart('輪到 CO 面對全下，先前的平跟留下幾組？',
      ()=>sample.map(h=>[h,nodes[last].hands[h].reach]),
      '直接讀這次決定剩下的組數。前後兩次顯示的精度不同，拿上一步的頻率回推會有些微差距。',null,' 組')},
    {title:'兩手跟注都打平，為什麼不一樣常跟？',paragraphs:[
      '現在只剩你和大盲。你拿 AJo 有約 32.55% 跟，66 約 40.49%。如果只問哪一手牌比較常選擇跟注，確實是 66。',
      '可是兩手跟注相對棄牌的差額都小到這裡看不出來。遇到兩種選擇幾乎一樣好的牌，原解可以把兩手分配成不同的跟注頻率。你還不能從這 8% 推論出 66 比 AJo 賺得多。'
    ],chart:chart('UTG+1 已棄，CO 拿著這些牌時各有多常跟注全下？',
      ()=>sample.map(h=>[h,rate(last,'C',h)]),
      '同樣是全部跟，77 跟比棄多賺 0.098bb，88 卻多賺 1.012bb。拿 88 誤棄一次，損失是 77 的十倍多。','call')},
    {title:'同一個百分比，只能乘一次',paragraphs:[
      'AJo 的 8.184 組乘上約 32.55%，留下約 2.66 組跟注。66 用 5.364 組乘約 40.49%，留下約 2.17 組。若比較實際跟注的組合數，反而是 AJo 比較多。',
      '再看 77 跟 88。前者留了 3.9 組，後者只有 1.08 組。兩手遇到全下都跟，差距出在剛才的 2bb。拿 88 時，另有 82% 早就自己推了。',
      '再把大盲的底牌放進來算。大盲拿 A♠️K♠️ 推，擋掉十二組 AJo 裡的三組。UTG+1 棄牌後，CO 能跟注的 AJo 就從約 2.66 組減到 2.00 組。66 一組都沒被擋，仍有約 2.17 組，反而比 AJo 多。'
    ],chart:chart('先平跟，再跟大盲的全下，CO 各留下幾組？',
      ()=>sample.map(h=>[h,round(combinations(last,'C',[h]))]),
      '這是 CO 自己兩次選擇留下的組數。站到大盲那邊，如果他手上剛好有一張 A，還得拿掉幾組 AJo。','call',' 組')},
    {title:'拿 66 跟注，夠不夠 41.38%？',paragraphs:[
      '你補 18bb，跟完是 43.5bb。價格算起來要約 41.38%。先做一個簡化，拿走你的兩張牌，把大盲翻前會推的牌逐手放進來，只算單挑攤牌。',
      '你拿 66 算出約 40.92%，看起來跟一次少賺約 0.20bb。拿 AJo 則約 41.58%，看起來能多賺約 0.09bb。這兩手都在門檻附近，和剛才原解顯示打平有一點出入。',
      '剛才的牌局，UTG+1 先開池，見到全下又棄牌，還有幾家一路棄到大盲。這份簡算沒有用這些動作去估計哪些牌比較可能被棄掉。你可以拿它找出大概的分界，最後的跟注決定仍然看原解。'
    ],chart:chart('只拿大盲推的牌估算單挑，兩手的攤牌權益和跟注門檻',
      ()=>[...sample.slice(0,2).map(h=>[h,eq(front,h)]),['門檻',price(last)]],
      '66 完全不擋這裡的全下範圍，大盲還有 119.56 組。換成 AJo，約剩 94.31 組。兩手計算用的分母不同。')},
    {title:'把不同花 AJ 改成兩張黑桃',paragraphs:[
      '如果拿的是 A♠️J♠️，剛才那份簡算立刻升到約 44.66%。對手若拿 AKo，你能靠同花反超的機會更多。你對 AKo 從約 26% 進步到約 30%。',
      '反過來把 A♠️J🔷 改成 A♠️T🔷。原本遇到對方不同花 AJ 能分到一半，現在只剩約 27%。這手對所有全下的簡算約 38.23%，離門檻明顯有段距離。'
    ],chart:chart('回到 CO 的原解，三手牌跟注全下比棄牌多賺多少？',
      ()=>chips(last,['ATo','AJo','AJs']),
      '想把心力用在有差別的決定，先分清楚 ATo 和 AJs。AJo 剛好落在中間，跟或棄都很接近。',null,'bb')}
  ],
  rule:'先看拿到一手牌時有多常跟，再看有幾組牌走到這裡。第一個數字回答你拿到它怎麼打，兩者相乘才能回答你拿多少組牌跟注。',
  transfer:'你在大盲拿 A♠️K♠️ 推，UTG+1 棄牌。只扣掉你的底牌，CO 還能用幾組 AJo 跟你？',
  resolution:'十二組不同花 AJ 有三組用到 A♠️，K♠️ 沒有再擋到。剛才約 2.664 組只剩四分之三，約 2.00 組。你這手 AK 不擋 66，仍有約 2.17 組，兩者又換了順序。'
};

const tables=[['前位開',front],['CO 開',late]];
const after=h=>[first,last,cut,button].map((id,i)=>[(i<2?'前位開 ':'CO 開 ')+nodes[id].actor,gap(id,h,'C','F')]);

export const nineOpen={
  id:'third-conditions-nine-open',holding:'As9s',focus:'A9s',
  nodeIds:[last,cut,first,button,front,late,'d20-UTG+1-CO-2','d20-CO-BTN-2','c20-CO'],
  tags:[...tags,'BTN','A9s','ATo','A5o'],
  title:'同在 CO 拿 A9s，最後一個跟卻會虧，後面還有 BTN 怎麼反而能跟？',
  intro:'20bb，你在 CO 拿 A♠️9♠️。UTG+1 開到 2bb，中間兩家棄牌，你跟。BTN 和小盲棄，大盲全下，UTG+1 棄牌。你要補 18bb，這裡跟注會少賺約 0.89bb。',
  question:'如果棄牌到你，你開到 2bb，BTN 平跟，小盲棄牌，大盲照樣推。你坐的位置、手上的牌、眼前的底池全都沒變，還多了 BTN 沒動。是不是更該棄？',
  feedback:'這一桌反而能跟。先換個角度，假設你坐在大盲拿 A♠️9♠️，碰到這兩種局面各會怎麼做？大盲要面對的兩家換了，他拿來推的牌也跟著變。',
  sections:[
    {title:'每次都從桌上的 25.5bb 算起',paragraphs:[
      '換一桌，前面都棄到你。你在 CO 拿 A9s 開到 2bb，BTN 平跟，小盲棄牌，大盲推 20bb。這次輪到你先決定。兩桌的大盲都放了 20bb，另外兩家各放 2bb，加上小盲和前注，都是 25.5bb。第一桌你補 18bb 就能單挑，最後底池 43.5bb，打平要 41.38%。',
      '第二桌你跟了，還得等 BTN。要是他棄牌，價格和剛才一樣。如果他也跟，底池 61.5bb，你得拿到約 29.27%。這個分母裡沒有多一個大盲，大盲的盲注已經包含在 20bb 裡了。'
    ],chart:chart('你跟了以後，各種結果要分到多少底池？',
      ()=>[['CO 最後跟',price(last)],['CO 先跟，BTN 棄',price(cut)],['CO 和 BTN 都跟',price(cut,'BTN')]],
      '只說自己坐 CO，還看不出跟注會遇到幾家。先把前位開池和自己開池分開。')},
    {title:'先讓大盲也拿一次 A9s',paragraphs:[
      '你坐大盲。UTG+1 開、CO 跟，輪到你只要補 1bb，跟完底池 7.5bb。你拿 A9s 有約 82% 只跟，約 18% 推。兩個選擇的 EV 只差 0.001bb。',
      'CO 開、BTN 跟，輪到你也是補 1bb 就能看翻牌。這次你拿 A9s 全推，推比跟多賺 0.054bb。再看所有手牌，從前位那桌到後位這桌，全下也更常出現。'
    ],chart:chart('兩家已投入 2bb，大盲從全部手牌裡挑多少直接推？',
      ()=>tables.map(([k,id])=>[k,rate(id,'RAI')]),
      '兩邊的全下率相差超過 5%。多出來的牌有些讓 CO 的 A9s 很好跟，有些卻讓它更難贏。','jam')},
    {title:'同樣多了九組，你比較想遇到哪一種？',paragraphs:[
      '回來坐 CO，手中是 A♠️9♠️。先找大盲拿 A5o 的時候。前位開池那桌，大盲一律只跟。你自己開池這桌，大盲全推。十二組先扣掉用到 A♠️ 的三組，還有九組，你對它有約 69% 權益。',
      '再找 ATo。前位開池，大盲也是一律只跟。輪到你自己開池，九組都會推，但這一次你只有約 32%。更常看到大盲推，還得問多出來的 A 是帶哪一張踢腳。'
    ],chart:chart('CO 拿 A♠️9♠️，大盲這三手 A 各有幾組會推？',
      ()=>['A5o','ATo','A8s'].flatMap(h=>tables.map(([k,id])=>[k+' '+h,round(combinations(id,'RAI',[h],'A9s'))])),
      'A8s 則是兩次都推的牌。四組拿掉 A♠️8♠️，各留三組。','jam',' 組')},
    {title:'只靠 A5o，還不夠解釋全部',paragraphs:[
      '先只看大盲的全下，按你的底牌扣掉衝突，忽略前面棄的牌，也先不計 BTN 可能跟進來。你的 A9s 在前位開那桌約有 39%，到自己開這桌約有 44%。',
      '把剛才大盲多推的九組 A5o 先移掉，第二桌還有約 42.77%。他也多推了 A2s、A3s、A5s、A6s。再看 87s，第一桌大盲只跟，第二桌有約 87% 推，你對它也有約六成。'
    ],chart:chart('只對大盲的全下，A9s 和 ATo 在兩桌的單挑權益',
      ()=>['A9s','ATo'].flatMap(h=>tables.map(([k,id])=>[k+' '+h,eq(id,h)])),
      '第二桌的單挑估計只是拿來看對手換了哪些牌。CO 做決定時，不能保證 BTN 棄牌。')},
    {title:'讓兩桌都從開池方一路問到平跟方',paragraphs:[
      '第一桌，UTG+1 拿 A9s 跟注全下比棄牌少賺 1.53bb。換你在 CO 拿 A9s，看到 UTG+1 棄牌後，跟注仍比棄牌少賺約 0.89bb。',
      '第二桌，你在 CO 開池，跟注比棄牌多賺約 0.39bb。你若棄牌，換成平跟進來的 BTN 拿 A9s，跟注能多賺約 1.32bb。兩個座位都能跟。要用 BTN 的數字，得先看到 CO 棄牌。'
    ],chart:chart('同樣拿 A9s，大盲推，這兩個座位輪流做決定時的跟注 EV 差',
      ()=>after('A9s'),
      '前位開池時，你是第二列。自己開池時，你是第三列。跟注的收益相差約 1.29bb。',null,'bb')},
    {title:'如果拿的是 ATo，會跟得更輕鬆嗎？',paragraphs:[
      '把 9 換成 T，兩張花色不同。前位那桌，對方不會推 ATo，卻有整整九組 AJo 能壓著你。你在 CO 最後跟要少賺約 1.37bb，比剛才 A9s 還差。',
      '後位那桌，大盲的 ATo 會全推。假設你拿 A♠️T🔷，他拿得到的不同花 AT 還有七組。這些牌多半平分，整體算下來，CO 先跟比棄牌多賺 0.69bb，表現又比 A9s 好了。'
    ],chart:chart('換成 ATo，兩桌各家跟注比棄牌多賺幾 bb？',
      ()=>after('ATo'),
      '最後一列是 CO 棄牌以後，BTN 拿 ATo 跟注的結果。這時他先前平跟進來的 ATo 還有約 6.31 組。',null,'bb')}
  ],
  rule:'同位置同價格，先看對方這次是對誰擠壓。能最後決定很好，碰上更強的一批全下，仍然可能比先決定的那桌更難跟。',
  transfer:'前位開池那桌，你在 CO 拿 A♠️9♠️ 平跟。大盲推，UTG+1 棄。要是大盲剛好拿了 A8s，還有幾組可能？',
  resolution:'三組。扣掉你手上的 A♠️，還有 A❤️8❤️、A🔷8🔷、A☘️8☘️，這三組大盲都會推。你對這三組的單挑權益約有三分之二，可惜他推的 AK、AQ 和 AJ 多得多，不能只憑這三組就跟。'
};
