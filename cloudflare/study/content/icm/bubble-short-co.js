import {actionOverlap} from '../../action-overlap.js';
import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {openFolds} from '../../preflop-joint.js';
import {combos,ev,premium,versus} from '../final/seat-evidence.js';

const utg='c30-UTG',short='t11618-CO',chip='f7965-CO';
const tags=['ICM','Chip EV','千人賽','15.2%','泡沫前','非對稱碼量','4bb','CO','open jam'];
const pressure=(hero=4,villain=7)=>({id:'t11618',hero,villain,pressureMetric:'rp'});
const contrast={from:utg,to:short,hand:'A9o'};
const hands=(list,read)=>list.map(h=>[h,read(h)]);
const round=n=>+n.toFixed(2);

function types(){
  const {rows}=actionOverlap(nodes[utg],nodes[short],'open');
  const groups=[
    ['Axo',/^A.o$/],['Axs',/^A.s$/],['口袋對',/^..$/],
    ['其他同花',/^[^A].s$/],['其他不同花',/^[^A].o$/],
  ];
  return groups.flatMap(([label,pattern])=>{
    const chosen=rows.filter(r=>pattern.test(r.hand));
    const count=key=>round(chosen.reduce((s,r)=>s+r[key],0));
    return [[label+' · UTG',count('before')],[label+' · CO',count('after')]];
  });
}

const nineteen={
  id:'bubble-two-nineteens',title:'一樣開 19%，為什麼 UTG 有 98s，CO 卻換成 A9o？',
  tags:[...tags,'UTG','30bb','A9o','98s','RFI','範圍建構'],
  nodeIds:[short,utg,chip,'c30-BB-UTG'],focusByNode:{'c30-BB-UTG':'AJo'},focus:'A9o',holding:'As9d',pressurePreset:pressure(),
  intro:'全桌 30bb，只算 Chip EV，UTG 開約 19%，A9o 全部棄牌。換到千人賽剩 152 人，你在 CO 只剩 4bb，前面都棄牌。這桌你也有約 19% 的牌會入池。拿到 A♠️9🔷 呢？',
  question:'兩個範圍差不多大，能不能把之前記得的 UTG 開池表拿出來用？',
  feedback:'這次 A9o 每次都推。假如你照著那張 UTG 的表，除了會棄掉 A9o，還會把 98s 推出去。這兩個錯誤，哪一個比較嚴重？',
  transfer:'如果你已經記住 4bb 的 CO 要推哪些不同花的 A，能不能把 K 也照著同樣的踢腳往下推？',
  resolution:'不行。ATo 每次都推，KTo 卻幾乎每次棄牌，KJo 才會推。把 KTo 換成 KTs，四組又都能推。一張 A 有機會靠高牌贏，拿 K 高被 Ax 跟注，很多時候還得靠公共牌幫忙。',
  rule:'先用開池率估範圍有多大，再回到最容易記錯的那幾排。這桌先找不同花的 A 從哪裡開始推，再找第一手會推的口袋對，最後確認 JTs、T9s 和 98s 有沒有推。',
  sections:[
    {title:'兩張表各有約 252 組，重疊幾組？',openingOverlap:contrast,paragraphs:[
      '第一桌 UTG 開到 2.1bb，第二桌 CO 推 4bb。把兩張表裡的 AA 放在一起，兩邊都是六組。換成 A9o，UTG 是零組，CO 有十二組。',
      '遇到混合打法，就只算重疊的部分。譬如 55 在 UTG 六組都開，到了 CO 幾乎全部棄牌。這手能算在兩邊的，連 0.01 組都不到。',
      '把 169 種起手牌一格一格比完，兩邊重疊約 190 組。每一邊單獨多開的部分都有六十多組。光看 19%，你會以為自己已經記得這個範圍，實際上有將近四分之一的組合要換掉。'
    ]},
    {title:'CO 多開的六十多組，全部都是 Ax',paragraphs:[
      '先看不同花的 A。UTG 從 ATo 開始，ATo、AJo、AQo、AKo 四種各十二組，共 48 組。CO 除了這四手，A9o、A8o、A7o 也都會推。光是這三格就多了 36 組。',
      '再往下看，A6o 和 A5o 大部分也推。不同花的 A 加起來就有約 106 組，比 UTG 多了將近 58 組。還差四組，剛好是 UTG 棄牌、CO 會推的 A2s。',
      '所以如果你想記住這兩個範圍的差別，先把 A 這一排和這一欄找出來。CO 多進來的牌，到這裡就已經找齊了。'
    ],chart:chart('把開池範圍拆開，每類手牌各有多少組？',types,
      '同花四組，不同花十二組，口袋對六組。混合打法按實際開池比例折算。',Array.from({length:10},(_,i)=>i%2?'jam':'raise'),combos)},
    {title:'A9o 在 UTG 怕的事情，推 4bb 以後還會發生嗎？',paragraphs:[
      'UTG 開池，身後有七家。假設一路棄到大盲，這桌他拿 AJo、AJs 都會跟注。你要是用 A9o 開池，翻牌 A 高，你可能用比較差的踢腳跟注一兩次。即使你真的中了頂對，也有機會再輸一大段籌碼。這是弱 Ax 在前位要考慮的反向隱含賠率。',
      '換成 CO 推 4bb，你碰到 AJ 當然還是落後。差別在於身後只剩三家，而且翻牌就算發一張 A，也沒有剩下的籌碼能再輸給對方。假設大盲拿 KQo 跟注，最後兩家都沒中對，也沒做成順子或同花，你只靠 A 高就能贏。',
      '這時候 98s 的優點也少了一個。你仍有機會做成順子或同花，但就算中了很強的牌，也沒辦法像 30bb 深時一樣，在後面幾條街繼續向較弱的牌拿價值。'
    ],chart:chart('站在各自的位置，這幾手有多常進池？',()=>['A9o','98s','T9s'].flatMap(h=>[
      [h+' · UTG 30bb',rate(utg,'R2.1',h)],[h+' · CO 4bb',rate(short,'R4',h)]]),
      '兩桌同時換了位置、碼量和賽程。接下來把 CO 的座位與碼量固定，才看得出獎金壓力帶來的變化。',['raise','jam','raise','jam','raise','jam'])},
    {title:'如果只剩 4bb 就得丟掉 98s，為什麼 Chip EV 還會推？',paragraphs:[
      '把兩桌從 UTG 到 BB 都排成 24、18、22、50、4、12、14、16bb。CO 前面沒人開池，身後三家都能淘汰你。只算 Chip EV，這桌原本可以推約 49%，連 87s 都會推。',
      '現在換到剩 152 人。CO 對 BTN、小盲和大盲的風險溢價依序是 '+[5,6,7].map(s=>premium(11618,4,s)+'%').join('、')+'。如果棄牌，你還有完整的 4bb。別桌還有人比你短，這手跟別人打光又輸掉，就沒有下一手了。',
      '所以即使 98s 不需要在翻後面對任何下注，也不一定值得打光。這次 98s、T9s，甚至 JTs 都棄牌。這兩個解都只提供全下和棄牌。還要看出局對獎金的影響，才能決定有哪些牌值得推。'
    ],chart:chart('固定 CO 的 4bb，換成泡沫前的解',()=>[
      ['Chip EV · 全部',rate(chip,'RAI')],['泡沫前 · 全部',rate(short,'R4')],
      ...['98s','A9o'].flatMap(h=>[[h+' · Chip EV',rate(chip,'RAI',h)],[h+' · 泡沫前',rate(short,'R4',h)]])],
      '同一桌的 Chip EV 和 ICM 都只有全下或棄牌。A9o 留了下來，98s 從全部推變成全部棄牌。','jam')},
    {title:'回到開頭，哪一個錯誤比較嚴重？',paragraphs:[
      '這桌拿 98s 推，比棄牌少約 0.350 的獎金 EV。拿 A9o 棄牌，則少賺約 0.306。各錯一次，推 98s 的損失大一點。假如你每次拿到這兩手都這樣打，就要再考慮一件事。A9o 有十二組，98s 只有四組，棄掉 A9o 的損失累積起來反而更大。',
      '再看兩手比較難記的牌。55 推比棄牌少約 0.001，A5o 推比棄牌多約 0.008。這兩手在原解裡的全下頻率差很多，決定的代價卻都遠比前面兩手小。靠近邊界的混合比例也可能受收斂誤差影響。',
      '如果這桌只記三件事，可以先抓 66 以上、所有同花 A、不同花 A 大致從 A5o 開始。接著把最容易多推的 JTs 和 T9s 挑出來，提醒自己這手棄牌以後還有完整的 4bb。',
      '再用 Kx 來檢查這個記法。ATo 每次推，KTo 每次棄牌。要把 KTo 換成 KJo，或是把相同兩個點數換成 KTs，才會再看到全下。兩張都是大牌，A high 和 K high 在沒中對時能贏的牌還是差很多。'
    ],chart:chart('泡沫前 CO 拿這手牌全下，比棄牌多多少獎金 EV？',()=>hands(
      ['98s','JTs','55','66','A5o','A9o'],h=>gap(short,h,'R4','F')),
      '只在剩 152 人的同一桌比較。55 跟 66 差一個點數，66 全下已經有明顯優勢。',null,ev)},
  ],
};

const btn='br-t11618-CO-R4',sb=btn+'-F',bb='bub-11618-CO-BB-R4';
const behind=[btn,sb,bb],chipBehind=['BTN','SB','BB'].map(seat=>'ft-7965-CO-'+seat+'-RAI');
const deal={A9o:'As9d','98s':'9s8s',55:'5h5d',66:'6h6d'};
const examples=['A9o','98s'];
const bySeat=read=>['BTN','小盲','大盲'].flatMap((name,i)=>
  examples.map(h=>[name+' · '+h,round(100*read(folds(h),i))]));
const estimates=new Map();
function folds(h,line=behind){
  const key=h+line[0];
  if(!estimates.has(key))estimates.set(key,openFolds(deal[h],line));
  return estimates.get(key);
}

const steal={
  id:'bubble-four-steal',title:'CO 推 4bb，98s 被 BTN 跟注時勝率比較高，為什麼要推 A9o？',
  tags:[...tags,'棄牌率','阻擋效應','98s','A9o','55','66','BTN','SB','BB'],
  nodeIds:[short,...behind,chip,...chipBehind],focus:'A9o',holding:deal.A9o,
  focusByNode:{[btn]:'AJo',[sb]:'A9o',[bb]:'A2o'},pressurePreset:pressure(),
  intro:'千人賽剩 152 人，你在 CO 有 4bb，BTN 12bb、小盲 14bb、大盲 16bb。前面都棄牌，輪到你，你拿 A♠️9🔷。這桌 CO 的 A9o 每次都推，98s 每次都棄牌。這次來看你推了以後，後面三家各會拿什麼跟注。',
  question:'假如你擔心被比較大的 A 跟注，拿 98s 去推，至少兩張牌都有機會反超。這樣想有什麼問題？',
  feedback:'遇到 BTN 的平跟範圍，你想得沒錯。問題是整桌有三個人可以跟。你有多常遇到 BTN？又有多常只剩你跟大盲單挑？',
  transfer:'如果實戰中 BTN 很緊，連 AJo 都不想跟，是否就可以放心用 98s 推？',
  resolution:'先看大盲。BTN 多棄幾手牌，有一部分只是讓大盲多拿到單挑的機會。假如大盲連 J8o、Q8o 都願意跟，兩家同時中 8，他的 J 或 Q 踢腳都比你的 9 大。98s 對這兩手各只有約三分之一的勝率。要算能不能多推，得把三家改過的範圍一起放回去。',
  rule:'評估短碼全下，先找出最常跟你打的人。拿同一手牌，分開看它能打掉哪些牌、讓對手少拿到哪些能跟的牌，以及真的被跟注時有多少勝率。',
  sections:[
    {title:'先假設只有 BTN 跟你單挑',paragraphs:[
      'BTN 拿 AJo 幾乎每次都平跟。你拿 A9o，發一張 A 兩個人都中對，除非另外幾張公共牌幫忙，還是對方的 J 踢腳比較大。你拿 98s，發一張 8 或 9 都有機會反超。',
      '把 AJo 換成 BTN 全部平跟的牌，98s 仍然多了 5% 左右的勝率。再看 BTN 直接推 12bb 的範圍，98s 約 32%，A9o 約 27%，順序也一樣。',
      '如果你只看這兩組數字，很可能就拿 98s 推了。先往回想一步，你拿到 A9o 以後，他還有幾組 AJo？'
    ],chart:chart('你在 CO，對 BTN 平跟 4bb 的範圍有多少勝率？',()=>hands(examples,h=>versus(btn,h,'C','eq')),
      '分別移除自己的兩張牌，按對手各組牌的平跟頻率估算單挑勝率。暫時不計其他位置的棄牌，也不把勝率當成獎金 EV。')},
    {title:'一張 A，讓三個人都比較難拿到能跟的牌',paragraphs:[
      '拿 9♠️8♠️ 時，BTN 有十二組 AJo。換成 A♠️9🔷，少了 A♠️ 搭配另外三張不同花的 J，剩九組。連 AA 也從六組剩下三組。這些剛好都是 BTN 願意跟的牌。',
      '同一張 A 也會影響兩個盲位。先算 BTN 棄牌的機會，再算 BTN 和小盲都棄牌，最後才是三家全部棄牌。A9o 一開始只領先約 1.4%，到最後大約多了 4%。',
      '三家都棄牌，你就從 4bb 變成 6.5bb。少一次攤牌，也就少了一次這手出局的可能。'
    ],chart:chart('從 BTN 開始，一路棄牌到這個位置的機會',()=>bySeat((p,i)=>p[i]),
      '只看身後三家。扣掉你的底牌後，從剩下的五十張牌依序發給三人，再套用各自的棄牌頻率。沒有把同一張牌重複發給兩家，也還沒納入前四家的棄牌資訊。','fold')},
    {title:'另外一半的時間，是誰先決定要跟你打？',paragraphs:[
      '先只看 A9o。BTN 棄牌的機會約 92.8%，BTN 和小盲都棄牌的機會約 80.4%。兩者相減，約有 12.4% 的時候是 BTN 棄牌、小盲跟注或再加注。',
      '同樣的算法，兩個人棄牌減掉三個人棄牌，約有 30% 的時候輪到大盲單獨跟你打。這比 BTN 和小盲先決定進池的機會加起來還高。',
      '所以用 BTN 會跟的牌來挑全下範圍，會漏掉最常發生的情況。換成 98s，大盲也一樣是最常遇到的對手。'
    ],chart:chart('每推一百次，哪一家最先跟注或再加注？',()=>bySeat((p,i)=>(p[i-1]??1)-p[i]),
      '各列以你全下的次數為分母。BTN 或小盲先進池，後面仍可能有人跟注。大盲是第一個跟注的人時，確定只有你們兩家。')},
    {title:'大盲多跟的牌，哪一手比較想遇到？',paragraphs:[
      '大盲已經放了 1bb，只要再補 3bb 就能爭取 9.5bb，後面也沒有人能再加注。即使輸掉，他還有 12bb。這桌 BTN 拿 A2o、K9o、T9o 都棄牌，大盲三手都跟。',
      '對 A2o，你的 A9o 有踢腳優勢。對 K9o 和 T9o，大家都有 9，另一張卻都是你的 A 比較大。現在換成 98s，剛才兩手牌裡的 K 和 T 都比你的 8 大。',
      '大盲甚至連 87s 都跟，這是 98s 喜歡遇到的牌。不過當你拿著 9♠️8♠️，對方只剩三組 87s，K9o 和 T9o 卻各有九組。把大盲全部會跟的牌算進去，A9o 反而領先了將近 14%。'
    ],chart:chart('改成對大盲的跟注範圍，CO 的單挑勝率',()=>hands(examples,h=>versus(bb,h,'C','eq')),
      '和第一張圖採用同一種估算。這次換成大盲面對 CO 推 4bb、BTN 和小盲都棄牌時的跟注範圍。')},
    {title:'越接近泡沫，明明越容易偷到盲注，怎麼推得更少？',paragraphs:[
      '把這桌的籌碼都保留下來，先只算 Chip EV。拿 98s 推，三家都棄牌的機會只有約 8%。到了剩 152 人的解，同一手牌能直接拿走底池的機會變成約 46%。',
      '可是只算籌碼時，大盲會跟約 83%，連 J8o、Q8o 都跟。到了泡沫前，大盲只跟約 40%。你拿 98s 對他跟注範圍的勝率也從約 47% 降到 41%。少碰到一些人，留下來的人卻更難打。',
      '更關鍵的是，你跟大盲輸掉 4bb 的代價差很多。他輸了還能打，你輸了直接出局。這桌 CO 對大盲的風險溢價約 '+premium(11618,4,7)+'%，大盲對 CO 只有 '+premium(11618,7,4)+'%。只看偷到盲注的次數，會把這個差異整個漏掉。',
      '拿剛才的 J8o、Q8o 來看，98s 對這兩手分別約有 33% 和 34% equity。即使實戰 BTN 很少跟，還得確認後面的大盲願意跟到哪些 8x，才能判斷 98s 值不值得推。'
    ],chart:chart('身後三家全部棄牌的機會',()=>examples.flatMap(h=>[
      [h+' · Chip EV',round(100*folds(h,chipBehind)[2])],[h+' · 泡沫前',round(100*folds(h)[2])]]),
      '兩桌 CO 都只剩 4bb。兩次估算都使用該桌身後三家的回應，沒有把泡沫前的棄牌率套到 Chip EV。','fold')},
    {title:'拿到小口袋對，也能用同樣的方式判斷嗎？',paragraphs:[
      '換成 55 和 66，這次兩手都沒有 A。你拿 55 推，約 44% 的時候能直接拿走底池。換成 66，只多了不到 0.5%。再看大盲跟注以後的情況。',
      '大盲拿 55 和 66 都會跟。你拿 55，還有六組 66 會壓制你。改拿 66，變成對方有六組 55 明顯落後。大盲拿 A6o 時，發一張 6 就有機會反超你的 55。你拿 66，這張 6 反而會讓你中 set。',
      '55 全下跟棄牌的獎金 EV 相差不到 0.002，66 全下卻多約 0.084。這兩手的分界，從三家的棄牌率很難看出來。下次遇到類似的短碼決策，記得再問一次，最常跟你的那個人會拿哪些牌跟？'
    ],chart:chart('同樣推 4bb，55 跟 66 差在哪裡？',()=>[
      ...[55,66].map(h=>[h+' · 三家都棄牌',round(100*folds(h)[2])]),
      ...['55','66'].map(h=>[h+' · 對大盲勝率',versus(bb,h,'C','eq')])],
      '前兩列估算直接拿走底池的機會，後兩列只比較對大盲跟注範圍的勝率。兩種機率不能直接相加。',['fold','fold',null,null])},
  ],
};

export const bubbleShortCo=[nineteen,steal];
