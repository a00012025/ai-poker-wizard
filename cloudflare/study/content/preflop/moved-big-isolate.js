import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {potLayers} from '../../pot-layers.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {deal,hurdle,labelled,opening,paired,shove as jam,subset} from './moved-big-evidence.js';

const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const bbs=seats.map((p,i)=>(i>0&&i<4?'fu':'cold')+'-8026-'+p+'-BB');
const [utg,plus,lj,hj,co,btn]=bbs;
const late=[hj,co,btn];
const shove=(id,h)=>gap(id,h,'RAI','F');
const sb=(id,h)=>versus(opening(id),h,'RAI');

function isolationPots(){
  const big=nodes[lj].depth,small=nodes[opening(lj)].depth;
  const settle=folded=>potLayers([
    {seat:'LJ',paid:folded?2:big,folded},
    {seat:'SB',paid:small,folded:false},
    {seat:'BB',paid:big,folded:false},
  ]);
  const heads=settle(true),three=settle(false);
  return [['LJ 棄，你再投入',big-1-heads.refund.amount],['兩人爭',heads.total],
    ['LJ 跟，你再投入',big-1],['三人爭主池',three.pots[0].amount],['兩人爭邊池',three.pots[1].amount]];
}

const king={
  id:'moved-big-isolate-king',title:'小盲推了 10bb，大盲拿 KQs 能用 15bb 隔離嗎？',
  ...deal('KsQs',[lj,hj,utg,plus,co,btn],['LJ','HJ','SB','15bb','冷 4bet','KQs','KJs','KQo','邊池']),
  focus:'KQs',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 15bb，拿 K♠️Q♠️。前面兩家棄牌，35bb 的 LJ 開到 2bb，一路棄到小盲。小盲把 10bb 全推進去，底池有 14bb。',
  question:'你想推到 15bb，讓 LJ 棄牌，單挑小盲。這手值得推嗎？同桌改由 25bb 的 HJ 開到 2bb，小盲照樣推呢？',
  feedback:'對 LJ 開池，原解拿 KQs 幾乎全棄，推比棄少約 0.07bb。換成 HJ 開池，原解每次都推，多約 0.37bb。兩次小盲推的牌不同，你推完也都還有一家能跟。',
  sections:[
    {title:'你推到 15bb，什麼情況下才要再投入 14bb？',paragraphs:[
      'LJ 的 2bb、小盲的 10bb、你的 1bb 和 1bb 前注都在桌上。這裡的解只讓你棄牌或推，沒有跟到 10bb 的選項。你還沒自願入池，第一次出手就加回去，這叫冷 4bet。',
      '如果 LJ 棄牌，你推出去的最後 5bb 沒人能跟，會退回來。你實際再投入 9bb，爭兩人各出 10bb，加上 LJ 留下的 2bb 和前注。只要分到約 39.13% 就打平。',
      '如果 LJ 再補 13bb，你的 14bb 就都要算進去了。三家各出 10bb 加前注，爭 31bb。你和 LJ 再各出 5bb，單獨爭 10bb 邊池。如果小盲最大、你第二，你還能拿回邊池，這次推相對棄牌少了 4bb。',
    ],chart:chart('LJ 棄牌或跟足 15bb，大盲要再投入多少、能爭哪些底池？',isolationPots,
    '大盲的 1bb 已經在底池裡。兩次都從現在往後算，三人打到底時，主池與邊池要分開看。',null,'bb')},
    {title:'先看小盲願意拿哪些牌推',paragraphs:[
      '同一桌，依序換六個位置開到 2bb，其他人都棄到小盲。他只剩 10bb，仍然能選棄牌、平跟、加到 4bb 或全下。',
      'UTG 開池，小盲大約十次推一次。到 LJ 和 HJ，從 13.43% 增加到 15.32%。換成 BTN，幾乎每十次就推三次。這裡的百分比是小盲拿到任意兩張牌，面對該次開池時有多少會推。',
      '多出來的是哪幾手？如果只是多推一些小對子，KQs 通常得追。多出來的牌如果帶一張 K、另一張比 Q 小，你就很想跟他一起中一對 K。',
    ],chart:chart('哪一席先開到 2bb，小盲最常推 10bb？',labelled(bbs,seats,id=>rate(opening(id),'RAI')),
    '橫列標開池位置，數字是小盲的全下率。這一步還沒扣大盲的底牌。',Array(6).fill('jam'))},
    {title:'拿走一張 K 和一張 Q，誰還能壓住你？',paragraphs:[
      '你拿 K♠️Q♠️，剩三張 K、三張 Q。對手的 AK 和 AQ 各有十二組。從 LJ 到 BTN，每次小盲都把這二十四組推進去。你拿走兩張大牌，仍可能中對子卻輸踢腳。',
      '再來數你領先的 KJ 和 QJ。LJ 開池，小盲拿 KJs 約兩成推，留下三組乘上約兩成，只有約 0.59 組。KJo、QJs 和 QJo 都沒推。',
      'HJ 開池，他會推全部 KJs 和約四成 KJo，已經有約 6.82 組。BTN 開池，KJ 和 QJ 連不同花的也幾乎全推。原本壓住你的二十四組都還在，卻多了整批踢腳輸你的牌。',
    ],chart:chart('固定大盲 KQs，小盲推進多少 AK、AQ 和 KJ、QJ？',()=>[lj,hj,co,btn].flatMap((id,i)=>{
      const g=sb(id,'KQs'),p=seats[i+2];
      return [[p+' 開，AK 與 AQ',subset(g,h=>/^A[KQ]/.test(h))],[p+' 開，KJ 與 QJ',subset(g,h=>/^[KQ]J/.test(h))]];
    }),'同花和不同花都計入，按小盲實際推的比例折算組數。只扣大盲兩張牌。',Array(8).fill('jam'),' 組')},
    {title:'只算單挑，六次看起來都夠',paragraphs:[
      '現在把其他小盲會推的牌也加回來。每手牌都先扣掉你擋住的花色，再用剩下的組數加權，估 KQs 對小盲整段全下範圍能分到多少底池。',
      '連 UTG 先開池，KQs 對小盲都有約 40.33%。跟剛才的 39.13% 比，六次都過線。可是這次試算完全沒用到開池者的牌，也沒考慮其他人棄掉哪些牌。',
      'LJ 先開時，你還不知道他肯不肯放掉那 2bb。即使後來真的棄牌，他原本能拿來開池又棄掉的牌，也會影響還有哪些牌留給小盲和公共牌。',
    ],chart:chart('假設開池者退出，KQs 只對小盲的推牌有多少攤牌權益？',()=>[
      ['打平',hurdle(lj)],...bbs.map((id,i)=>[seats[i]+' 開',percent(sb(id,'KQs').eq)]),
    ],'第一列是再投入 9bb 爭 23bb 的門檻。下面只估兩家底牌，還沒有算進開池者的實際回應。')},
    {title:'讓開池者也能跟注，從哪個位置開始值得全下？',paragraphs:[
      '回到原解，讓先開池的人自己決定。從 UTG 到 LJ，推的 EV 都低於棄牌。LJ 那一次，原解只有約 0.01% 推。到了 HJ，才第一次明顯高過棄牌。',
      '開池者留下來，你多冒 5bb 的風險，卻多一個人分主池。就算你常贏小盲，也要想一下，自己中一對 K 時會不會連邊池也一起輸給開池者的 AK。',
      '光靠前一張圖和這張圖，不能把差額全算在開池者跟注上。前一張圖只按兩家底牌估算，這張才是原解在三家都還沒棄牌時給你的選擇。',
    ],chart:chart('開池者仍可跟注，KQs 推到 15bb 比棄牌多贏多少？',labelled(bbs,seats,id=>shove(id,'KQs')),
    '每列都用當下棄牌當基準。正負號包含對手接下來的打法。',null,'bb')},
    {title:'換掉一張 Q，或只換花色呢？',paragraphs:[
      '把 Q♠️ 換成 J♠️。剛才很喜歡碰到的 KJ，現在跟你一樣大。遇到 KQ，兩家都中 K 時就換你輸踢腳。HJ 和 CO 開池時，KJs 都還是棄牌。',
      '保留 Q，改拿 K♠️Q🔷。你能壓住 KJ，卻少了用兩張底牌一起成花的機會。這手對 HJ 和 CO 也都棄。等到 BTN 開池，這兩手才都改成推。',
      '實戰看到短碼全下，先把開池位置也念出來。你想隔離小盲，要同時找出自己領先的小盲推牌，還要找出開池者會拿哪些牌跟到 15bb，和你爭最後各出的 5bb。',
    ],chart:chart('同樣是小盲推 10bb，大盲的 KJs 和 KQo 能推回去嗎？',paired(late,['HJ','CO','BTN'],['KJs','KQo'],shove),
    '每手依序對照三個開池位置。數字是推相對棄牌的 EV 差。',null,'bb')},
  ],
  rule:'先分開算開池者棄牌和跟注時，你各要再投入多少，再把你壓得住的牌、壓得住你的牌放回各自的範圍。',
  transfer:'LJ 跟到 15bb。攤牌時小盲最大，你和 LJ 一樣大。你從兩個池各拿回多少？跟棄牌相比呢？',
  resolution:'主池 31bb 都歸小盲。你和 LJ 平分 10bb 邊池，各拿 5bb。你剛才又投入了 14bb，這個結果比棄牌少 9bb。',
};

const early=[utg,plus,lj,hj],front=seats.slice(0,4);
const starts=front.map(p=>'s17636-'+p);

const jack={
  id:'moved-big-isolate-jack',title:'大盲的 AJo 推六成，換成 ATs 卻幾乎全推？',
  ...deal('AsJd',[plus,utg,lj,hj],['UTG','UTG+1','LJ','HJ','SB','15bb','AJo','ATs','AQo','A9s','冷 4bet'],
    {[opening(plus)]:'A9o',[opening(utg)]:'A9o',[opening(lj)]:'A8o',[opening(hj)]:'A8o'},starts),
  focus:'AJo',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 15bb，拿 A♠️J🔷。UTG 棄牌，50bb 的 UTG+1 開到 2bb。LJ 到 BTN 全棄，小盲推 10bb，輪到你，底池 14bb。',
  question:'你能棄牌，也能推到 15bb。把 J🔷 換成 T♠️，少一級踢腳，會更想棄嗎？',
  feedback:'AJo 推約六成，ATs 幾乎全推。只對小盲的全下範圍估攤牌權益，AJo 反而領先。兩家還在等你決定，要分清楚拿來開池的牌和願意跟足 15bb 的牌。',
  sections:[
    {title:'先往前挪一席，再往後挪一席',paragraphs:[
      '改成 45bb 的 UTG 開到 2bb，後面一路棄到同一個小盲，他一樣推。你拿 AJo 每次都棄。換成 35bb 的 LJ 開池，小盲推，你卻每次都推回去。',
      '夾在中間的 UTG+1 呢？到你這裡，AJo 十二組都還能拿到。原解把約 60.16% 拿去推，相當於約 7.22 組。手上的黑桃 A 沒有指定你一定得怎麼選。',
      '你先看的是小盲推，最後還要過開池者這一關。剛才那三次，開池者都夠籌碼跟到 15bb。以 UTG+1 為例，他還能拿出 13bb 跟你打光，自己至少留下 35bb。',
      '要是把對 UTG+1 的打法用在 UTG 身上，AJo 和 ATs 都會多推。遇到 UTG 開池、小盲全下，這兩手推分別比棄牌少賺約 0.56bb 和 0.63bb。',
    ],chart:chart('同樣面對小盲推 10bb，大盲的 AJo 有多少推到 15bb？',labelled(early,front,id=>rate(id,'RAI','AJo')),
    '每列換一個開到 2bb 的位置，分母都限定在大盲拿到 AJo。沒推的部分全棄。',Array(4).fill('jam'))},
    {title:'小盲多推進來哪些比你小的 A？',paragraphs:[
      '你拿走一張 A，對手的 AK 和 AQ 各有十二組。四次小盲都把這兩手全推。再數 AT、A9、A8，你遇到的局面就不同了。',
      'UTG 開池，他拿 AT 會推，A9 和 A8 卻都不推。UTG+1 開池，三組 A9s、三組 A8s，再加上幾乎九組 A9o，全進了小盲的推牌範圍。原本十二組被你壓住的 A，一下變成約二十七組。',
      '到了 LJ 開池，小盲才多推兩成左右的 A8o。你有 J 踢腳，兩家一起中一對 A 時，這些牌就可能替你多送一個底池。',
    ],chart:chart('扣掉大盲的 AJo，小盲會推幾組大 A 和中等踢腳的 A？',()=>early.flatMap((id,i)=>{
      const g=sb(id,'AJo');
      return [[front[i]+' 開，AK 與 AQ',subset(g,h=>/^A[KQ]/.test(h))],[front[i]+' 開，AT 到 A8',subset(g,h=>/^A[T98]/.test(h))]];
    }),'按小盲每手的全下頻率折算，已扣掉大盲兩張底牌。兩列都含同花和不同花。',Array(8).fill('jam'),' 組')},
    {title:'抽掉 A9 和 A8，剛才的差距還剩多少？',paragraphs:[
      '只做一次兩家底牌的試算。先把小盲推的每手牌乘上組數，估 AJo 平均分回多少底池。然後把他的 A9、A8 全部抽掉，連分母也扣掉這些組合。其他牌一手都不動。',
      'UTG+1 開池那次，AJo 從約 46.15% 掉到 43.02%。UTG 開池時小盲本來就不推這兩手，兩次試算都只有約 42.68%。看來這兩手足以解釋大半的單挑差距。',
      '實戰遇到很少拿弱 A 推的小盲，這個方向值得留意。但你還不知道他會不會改推更多對子，也不知道開池者怎麼調整。這裡沒有把刪掉兩手牌的結果當成新解。',
    ],chart:chart('AJo 單挑小盲的推牌，去掉 A9、A8 會差多少？',()=>early.flatMap((id,i)=>{
      const g=sb(id,'AJo');
      return [[front[i]+' 開，原範圍',percent(g.eq)],[front[i]+' 開，去掉兩手',equityWithout(g,['A9s','A9o','A8s','A8o'])]];
    }),'只估兩家底牌，平手按實際分池計入。暫時不考慮開池者與棄牌者手中的牌。')},
    {title:'把對手拆開看，兩次都是 AJo 領先 ATs',paragraphs:[
      '回到 UTG+1 開池的這手。只跟小盲比，AJo 約有 46.15%，ATs 約 44.61%。把對手換成 UTG+1 拿來開到 2bb 的所有牌，還是 AJo 比 ATs 高一點。',
      '為什麼這樣算還不夠？UTG+1 拿 A9o 約四成會開到 2bb，拿 A8s 每次都開。把這些牌全放進去，就當作他們都有機會跟你攤牌。可是你推到 15bb，他還可以再選一次。',
      '有人跟的時候，主池 31bb 必須同時跟兩家比，邊池 10bb 只跟開池者比。兩個單挑比例不能相加、平均，或拿來代替你在三人主池的攤牌權益。',
    ],chart:chart('UTG+1 開池、小盲全下，把兩家的範圍拆開，各自對 AJo、ATs 試算',()=>[
      ...['AJo','ATs'].map(h=>[h+' 對小盲推',percent(sb(plus,h).eq)]),
      ...['AJo','ATs'].map(h=>[h+' 對開池',percent(versus(starts[1],h,'R2').eq)]),
    ],'每次只放一名對手。後兩列用他開到 2bb 的牌，還沒篩過面對兩家全下的回應。')},
    {title:'真的把籌碼推進去，兩手的順序反過來',paragraphs:[
      '回到原解在大盲給的兩個選項。UTG+1 開池時，AJo 推比棄多約 0.015bb，ATs 多約 0.09bb。兩手都能推，卻只有 ATs 的推牌比例高達 99.92%。',
      '換成 UTG 開，兩手推都比棄少半個大盲以上。要先顧的是這個位置差異。把那六成當成每次都要抽準的比例，反而容易忘了看誰先開。',
      '再往上找兩手。把 A♠️J🔷 換成 A♠️J♠️，或者換成 A♠️Q🔷，連 UTG 開池都每次推。AJs 保留了 J 踢腳，多一條兩張底牌一起成花的路。AQo 連對到 AJ，都是你壓著對方。',
    ],chart:chart('小盲推完，大盲推到 15bb 比棄牌多贏多少？',paired([utg,plus],['UTG','UTG+1'],['AJo','ATs','AJs','AQo'],shove),
    '每手先看 UTG 開池，再看 UTG+1。兩手牌的 EV 都先扣自己在當下棄牌的 EV。',null,'bb')},
    {title:'到了 HJ 開池，邊界換成哪兩手？',paragraphs:[
      'LJ 和 HJ 先開，大盲的 AJo 都穩穩地推。把 J 換成 T，保留不同花。LJ 那一次推比棄少約 0.50bb，HJ 那一次才剛多約 0.05bb。',
      '改成 A9s，HJ 開池時原解約 97% 拿去推，推比棄卻只多約 0.009bb。看到接近全推，先別以為這是絕對不能棄的牌。尤其對手比剛才更少推 A8、A7 的時候，邊界上的手先重估。',
    ],chart:chart('換成 LJ 和 HJ 先開，AJo、ATo、A9s 推比棄好多少？',paired([lj,hj],['LJ','HJ'],['AJo','ATo','A9s'],shove),
    '兩次都面對小盲的 10bb 全下。EV 差很小的牌，混合比例容易受求解精度影響。',null,'bb')},
  ],
  rule:'先數你壓住的小盲推牌。輪到判斷能不能隔離，開池者跟到 15bb 的牌要另外看，單挑開池範圍容易高估你跟他打到底的機會。',
  transfer:'開池位置由 UTG+1 提早一席。你只記得 AJo 約六成推、ATs 幾乎全推。這次優先改哪一手？',
  resolution:'兩手都要改成棄牌。對 UTG 開池後的小盲全下，AJo 推少約 0.56bb，ATs 少約 0.63bb。先認出位置改變，比照搬上一手的混合比例重要。',
};

const last=[co,btn],names=['CO','BTN'],opens=names.map(p=>'s17636-'+p);
const top=['TT','JJ','QQ','KK','AA'];

const fives={
  id:'moved-big-isolate-fives',title:'大盲拿 55，更想看到 BTN 還是 CO 開到 2bb？',
  ...deal('5s5d',[btn,co,lj,hj],['LJ','HJ','CO','BTN','SB','15bb','44','55','66','88','99','冷 4bet'],
    {[opening(btn)]:'33',[opening(co)]:'33',[opens[0]]:'AKo',[opens[1]]:'AKo'},opens),
  focus:'55',
  intro:'八人桌，均碼 30bb，只算籌碼。你在大盲有 15bb，拿 5♠️5🔷。前面五家棄牌，20bb 的 BTN 開到 2bb，小盲推 10bb。底池有 14bb，你能棄，也能推到 15bb。',
  question:'同桌如果換成 40bb 的 CO 開到 2bb，BTN 棄牌，小盲還是推。你在哪一次更想拿 55 推回去？',
  feedback:'兩次都推。對 CO 開池，推比棄多約 0.37bb，對 BTN 卻只多約 0.20bb。BTN 開到 2bb 時，小盲多推了不少你領先的對子。這時也要看 BTN 留下哪些牌開到 2bb。例如 AKo，他幾乎都直接推，十二組裡只有約 0.05 組會走到這裡。',
  sections:[
    {title:'先找大盲從哪裡開始推 55',paragraphs:[
      '同一桌，先把開池位置從 CO 往前移兩席。35bb 的 LJ 開到 2bb，後面一路棄到小盲，他推 10bb。你拿 44 每次棄，66 每次推。中間的 55 約有 18% 推，推比棄少約 0.013bb。',
      '換成 25bb 的 HJ 先開，55 推比棄多約 0.12bb，原解已經每次都推。這時候改拿 44，推還是比棄少將近 0.38bb。',
      '到了 CO 和 BTN，55 都繼續推。要比哪一次更想推，就看同一手牌推和棄的差距。再把小盲和開池者分開觀察，看看各自留下哪些較大、較小的對子。',
    ],chart:chart('小盲推 10bb，大盲推到 15bb 比棄牌多贏多少？',paired([lj,hj],['LJ','HJ'],['44','55','66'],shove),
    '每手先看 LJ 開，再看 HJ 開。55 在第一個位置的差距很小，混合比例會受求解精度影響。',null,'bb')},
    {title:'小盲的推牌裡，多了九組左右的小對子',paragraphs:[
      'CO 開池，小盲拿 22 幾乎都平跟。33 約 27% 推，44 約 76% 推。三手加起來，約 6.17 組會推。大盲的 55 每一組都領先。',
      '輪到 BTN 開池，小盲拿 33 和 44 都幾乎全推，連 22 都約 57% 推。合起來有約 15.43 組。再看比你大的對子，從 66 到 AA，兩次都是五十四組全推。',
      '把小盲其他推牌都算進來，扣掉你手上的兩張 5，估兩家攤牌時 55 分到的底池，從約 47.38% 增加到 51.63%。單看這裡，第二次確實比較好打。',
    ],chart:chart('固定大盲拿 55，小盲推了幾組較小和較大的對子？',()=>[
      ['22','33','44'],['66','77','88','99'],top,
    ].flatMap(group=>last.map((id,i)=>[names[i]+' 開，'+group[0]+' 到 '+group.at(-1),subset(sb(id,'55'),h=>group.includes(h))])),
    '前兩列是比 55 小的對子，接下來四列都比 55 大。按每手全下頻率折算組數。',Array(6).fill('jam'),' 組')},
    {title:'BTN 玩得更多，開到 2bb 的牌卻更少',paragraphs:[
      '先回到 CO 還沒行動時。他有 40bb，身後最大的是 20bb 的 BTN。除了開到 2bb，他還能推到有效的 20bb。把兩種尺寸合起來，約 30% 的牌會進場。',
      '如果前面都棄到 BTN，他雖然有 20bb，身後最大的是只有 15bb 的你。他推到 15bb 就能讓兩個盲位都打光。約 37% 的牌會進場，其中大約三分之二走這個大尺寸。',
      '現在你看到的卻是 2bb。只看這個動作，CO 約有 19%，BTN 只剩約 13%。別把 BTN 直接推到 15bb 的牌，也當成這次可能回頭跟你的牌。',
    ],chart:chart('輪到 CO 或 BTN 先開池，有多少牌開到 2bb、多少直接推？',()=>opens.flatMap((id,i)=>[
      [names[i]+' 開 2bb',rate(id,'R2')],[names[i]+' 推 '+(i?15:20)+'bb',rate(id,jam(id))],
    ]),'分母是各自輪到先開池的所有手牌。直接推到身後最大的有效籌碼，兩人的金額不同。',['raise','jam','raise','jam'])},
    {title:'把 AKo 和 AA 分開看',paragraphs:[
      '你拿 55，遇到對方的 AKo，至少現在是一對領先兩張大牌。遇到 AA，多半要想辦法補中另一張 5 才有機會翻身。這兩手在 CO 都開到 2bb。',
      'BTN 拿 AA 仍然每次開到 2bb，AKo 卻有約 99.57% 直接推。平常十二組 AKo，現在只剩大約 0.05 組會出現在你面前。AKs 則仍然四組都開到 2bb。',
      '再往下看 88 跟 99。BTN 只有約三分之一的 88 留在 2bb，99 卻全留。拿 99 開到 2bb，遇到對手再加注，比拿 88 更有底氣。這桌的 AKo 卻又跟 99 不同，不能只按牌力從上往下切。',
    ],chart:chart('拿到同一手牌，有多少會開到 2bb？',paired(opens,names,['55','88','99','AKo','AA'],(id,h)=>rate(id,'R2',h)),
    '每手依序是 CO 和 BTN。這裡只看開池者自己的選擇，還沒扣大盲的兩張 5。',Array(10).fill('raise'))},
    {title:'同樣三十組大對子，在兩家範圍裡變化相反',paragraphs:[
      '固定你拿 55，TT 到 AA 共有三十組。小盲遇到 CO 或 BTN 開池都全部推。他的全部推牌卻從約 243 組增加到 359 組，這三十組的比重就從約 12% 降到約 8%。',
      '開池者剛好反過來。兩個人也都把這三十組留在 2bb，但扣掉你拿的 55 之後，CO 開到 2bb 約有 245 組，BTN 約 165 組。同一批大對子的比重從約 12% 增加到約 18%。',
      '小盲已經打光，開池者還能棄牌或再跟 13bb。這張圖看得出開池範圍的差異，不能直接用 18% 當成 BTN 跟注的機率，也不能說跟注的人就一定有大對子。',
    ],chart:chart('TT 到 AA 在小盲全下和對手開到 2bb 的牌裡各占多少？',()=>[
      ...last.map((id,i)=>[names[i]+' 開，小盲推',shareOf(sb(id,'55'),top)]),
      ...opens.map((id,i)=>[names[i]+' 開 2bb',shareOf(versus(id,'55','R2'),top)]),
    ],'每列只扣大盲的底牌。分母依序為小盲兩次的全下範圍、兩位開池者各自開到 2bb 的範圍。',['jam','jam','raise','raise'])},
    {title:'把 55 換成 99，差距更明顯',paragraphs:[
      '回到你面對兩家的決定。拿 55 時，CO 開池比 BTN 開池多約 0.17bb 的推牌優勢。換 99，兩次推比棄各多約 2.74bb 和 1.81bb，差到約 0.93bb。',
      '換成 A♠️5♠️ 就要重新算。現在你會拿走三組 AA，卻不再有一對領先小盲推進來的 22、33 和 44。對 CO 開池你棄牌，對 BTN 才推。不能把 55 的結論套給所有帶 5 的牌。',
      '下次後位玩家既會開到 2bb 也會直接推，先挑一手他經常推走的牌，再挑一手始終留在小尺寸的牌。把兩批分開，才知道眼前的 2bb 可能代表什麼。',
    ],chart:chart('大盲面對小盲全下，推比棄的差距會一直縮小嗎？',paired(last,names,['55','88','99','A5s'],shove),
    '每手先看 CO 開到 2bb，再看 BTN 開到 2bb。數字已經包含開池者回應的影響。',null,'bb')},
  ],
  rule:'算某一批對子有多常出現，要數組數，也要問同一個尺寸還留了多少其他牌。小盲的推牌變寬，開池者的小尺寸卻可能變窄。',
  transfer:'同桌 BTN 直接推到 15bb，小盲棄，你還能說 BTN 拿 AKo 幾乎不會在這裡嗎？',
  resolution:'剛好相反。BTN 的 AKo 約 99.57% 直接推。剛才幾乎看不到這手，是因為你先看到他開到 2bb。',
};

export const isolateBlinds=[king,jack,fives];
