import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const tables=[7972,7965],names=['大盲 4bb','CO 4bb'];
const spot=(t,p,s,code='R2')=>'ft-'+t+'-'+p+'-'+s+'-'+code;
const behind=seat=>tables.map(t=>['UTG','UTG+1','LJ','HJ'].map(p=>spot(t,p,seat)));
const late=behind('BTN'),middle=behind('CO');
const byOpen=(ids,read)=>ids.map(id=>[nodes[nodes[id].parent].actor,read(id)]);
const both=(sets,read)=>sets.flatMap((ids,i)=>byOpen(ids,read).map(([p,v])=>[(i?'乙':'甲')+' '+p,v]));
const jam=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&a.jam).code;
const shove=(id,h)=>rate(id,jam(id),h);
const hj=tables.map(t=>spot(t,'HJ','BTN','R16'));
const called=tables.map(t=>spot(t,'HJ','CO','R16'));
const prices=hj.map(id=>nodes[id].parent);
const pair=id=>versus(id,'44','R16').eq;
const tags=['非對稱碼量','Chip EV','20bb','4bb','HJ','CO','BTN'];

export const twelveFours={
  id:'moved-field-twelve-fours',title:'你在 BTN 有 12bb，HJ 推 16bb，兩桌的 44 怎麼一桌跟、一桌棄？',
  focus:'44',holding:'4h4c',tags:[...tags,'44','12bb','跟注全下'],
  nodeIds:[...hj,...called,...prices,...late.flat()],
  focusByNode:Object.fromEntries(prices.map(id=>[id,'33'])),
  intro:'甲桌，前面三家棄牌，HJ 有 24bb，加到 16bb，已經足以讓後面所有人面對全下。CO 有 16bb，棄牌。你坐 BTN 有 12bb，拿 4❤️4☘️。小盲 14bb，大盲只有 4bb。',
  question:'把 CO 和大盲的 16、4bb 對調，HJ 換成 50bb，還是推 16bb。CO 又棄牌。你要跟的錢沒變，答案也一樣嗎？',
  feedback:'甲桌拿 44 每次都棄，乙桌每次都跟注全下。你可以先把 44 收起來，光看 HJ 拿什麼牌推 16bb，就會發現兩次看起來一樣的開池，裡面藏的牌很不一樣。',
  sections:[
    {title:'你跟不滿 16bb，只能爭到哪裡？',paragraphs:[
      '乙桌的 HJ 有 50bb，一樣加到 16bb。CO 只剩 4bb，棄牌。你在 BTN 還是 12bb，小盲 14bb，大盲變成 16bb。先假設兩桌的兩盲都棄牌，HJ 多推的 4bb 都會退回去。你跟 12bb 爭 26.5bb，需要約 45.28% 權益。',
      '現在看原解。甲桌跟注比棄牌少約 0.319bb，乙桌多賺約 0.289bb。算出相同的門檻，究竟還缺了什麼？'
    ],chart:chart('BTN 拿 44 跟 12bb，比棄牌多賺多少？',()=>
      hj.map((id,i)=>[names[i],gap(id,'44','C','F')]),
      '兩次的小盲都是 14bb，4bb 的人一次在後面，一次已經棄牌。原解還會計入兩盲接下來的動作。','call','bb')},
    {title:'HJ 入池都約四分之一，推的比例卻差了五倍',paragraphs:[
      '甲桌 HJ 有 24bb，後面最深的是 CO 16bb。乙桌 HJ 有 50bb，後面最深的換成大盲 16bb。這就是為什麼你看到同樣的 16bb。',
      '兩位 HJ 率先入池的總頻率只差約 0.06%。但是甲桌有 23.30% 開到 2bb，另有約 2% 推。到了乙桌，直接推就有約 10.66%。'
    ],chart:chart('棄到 HJ 時，兩種開池方式各占全部手牌多少？',()=>
      prices.flatMap((id,i)=>[[names[i]+' 開 2',rate(id,'R2')],[names[i]+' 推',rate(id,'R16')]]),
      '把每桌兩列相加才是 HJ 入池的比例。你已經看見他推 16bb，接下來要挑出走這條路的牌。',['raise','jam','raise','jam'])},
    {title:'先找 33，再找贏你的 55 到 88',paragraphs:[
      '甲桌的 HJ 拿 33 直接棄牌。會用來推的大一點的對子，以 77 為主，連同少數 66 和 88，加起來約 3.11 組。',
      '換到乙桌，33 幾乎全推。你拿 4❤️4☘️ 對 3♠️3🔷，是你用大對壓小對。可是 HJ 也把更多 55 到 88 放進來，光 77 就六組全推。只看到多了 33 還不能斷定你一定可以跟。'
    ],chart:chart('扣掉你的 44，HJ 推 16bb 時有多少更小或更大的口袋對？',()=>
      prices.flatMap((id,i)=>[[names[i]+' 33',round(combinations(id,'R16',['33'],'44'),2)],
        [names[i]+' 55 至 88',round(combinations(id,'R16',['55','66','77','88'],'44'),2)]]),
      '只列 33 和 55 到 88。兩桌的 99 以上幾乎都只開 2bb。乙桌 22 極少直接推，折算不到 0.002 組。',null,' 組')},
    {title:'把高牌也放回來，兩桌竟然都超過 45.28%',paragraphs:[
      '乙桌 HJ 還會拿 ATo、AJo 和 KQo 每次都推。你拿 44 單挑 KQo，攤牌約能分到 53%。把這批高牌和所有其他全下的牌一起算進去，權益回到約五成。',
      '甲桌就算缺了 33，44 對 HJ 的全下範圍仍有約 47.42%，也超過單挑門檻。這次把對手範圍找對了，還是沒解釋完甲桌為什麼不能跟。'
    ],chart:chart('只跟 HJ 單挑，44 對他推到 16bb 的牌有多少權益？',()=>
      prices.map((id,i)=>[names[i],percent(pair(id))]),
      '先不計其他人的棄牌資訊和兩盲的回應。這筆試算只把自己的兩張 4 從 HJ 的可用組合裡扣掉。')},
    {title:'如果兩盲保證棄牌，甲桌也能多賺半個盲',paragraphs:[
      '把前一張圖的權益乘 26.5bb，再扣自己現在要跟的 12bb。甲桌原本可以賺約 0.567bb，乙桌可以賺約 1.267bb。',
      '可是後面的人也能挑牌跟。甲桌小盲有 14bb，打得滿你的 12bb。大盲只有 4bb，參加時你跟 HJ 還會另外爭邊池。乙桌的兩盲都有辦法把你打光。',
      '這裡一邊是假設單挑，另一邊是實際整桌的原解。差額包括後面有人跟時主池變大、你的權益被分走等影響，不能把它全算成大盲一家的代價。'
    ],chart:chart('同樣跟 12bb，假設單挑和原解各比棄牌多賺多少？',()=>
      hj.flatMap((id,i)=>[[names[i]+' 單挑',round(pair(prices[i])*26.5-12)],[names[i]+' 原解',round(gap(id,'44','C','F'))]]),
      '甲桌只看單挑會把虧損看成獲利。乙桌的單挑試算也高估了跟注價值，只是還沒高估到改變決定。','call','bb')},
    {title:'換你坐 CO，這時價格真的變了',paragraphs:[
      '往前移一位。甲桌你有 16bb，獨自跟到底要跟 16bb 爭 34.5bb。乙桌你只剩 4bb，跟 4bb 爭 10.5bb 只需約 38.10% 權益。',
      '回到原解。甲桌 CO 連 44 都棄，乙桌不只 44 跟，拿 98s 也每次跟。剛才 BTN 的 12bb 還留在後面，現在輪到他和兩盲決定會不會進來。'
    ],chart:chart('改讓 CO 跟注 HJ 的 16bb，跟比棄各多賺多少？',()=>
      ['44','98s'].flatMap(h=>called.map(id=>[h+' 跟 '+nodes[id].depth+'bb',gap(id,h,'C','F')])),
      '第一和第三列要跟滿 16bb，第二和第四列只要跟 4bb。這次兩桌除了全下範圍不同，也換了自己的價格。','call','bb')},
    {title:'回 BTN，四個位置改成開到 2bb',paragraphs:[
      '先讓四家分別開到 2bb，其他人都棄到你。甲桌 UTG、UTG+1、LJ、HJ 依序有 50、18、22、24bb。乙桌只把 UTG 和 HJ 的籌碼對調，後面 CO 和大盲仍是剛才互換過的。',
      '甲桌對 LJ，44 沒有全下。乙桌對同樣有 22bb 的 LJ，44 卻有七成多全下。對 HJ 的差距更大。那麼你該多花多少時間，練習照圖上的比例推回去？'
    ],chart:chart('BTN 12bb 拿 44，面對不同位置的 2bb 有多常推？',()=>
      both(late,id=>shove(id,'44')),
      '甲桌大盲有 4bb，乙桌 CO 有 4bb。四家都只開到 2bb，這次是你決定要不要加注。','jam')},
    {title:'出手比例差很多，改平跟的損失卻很小',paragraphs:[
      '乙桌對 LJ，你推 12bb 比棄牌多賺約 0.108bb。改平跟也有約 0.107bb。甲桌對 LJ，原解推比棄牌少約 0.066bb，平跟卻只少約 0.001bb。接近打平的部分可能有收斂誤差。',
      '所以這一手要先練的是把兩種開池分清楚。面對 2bb，平跟可以留著 10bb 進翻牌。面對 16bb，跟注就要一次押上你所有籌碼，後面兩家還能決定要不要加入。'
    ],chart:chart('同一組位置，BTN 拿 44 平跟 2bb 比棄牌多賺多少？',()=>
      both(late,id=>gap(id,'44','C','F')),
      '對乙桌 HJ，推約賺 0.183bb，平跟約賺 0.172bb。就算原解有 99% 推，改跟一次只差約 0.011bb。','call','bb')}
  ],
  transfer:'乙桌 HJ 推到 16bb，CO 已棄，你在 BTN 跟完 12bb。小盲棄牌，大盲跟滿 16bb。你能分到的是多大的底池？',
  resolution:'主池 37.5bb。三家各出 12bb，另有小盲 0.5bb 和大盲前注 1bb。大盲已下的盲注含在他的 12bb 裡。剩下 HJ 和大盲各出 4bb 的邊池不屬於你。',
  rule:'面對全下，先用自己能跟的金額算單挑門檻，再看對方推哪些牌、身後還有誰能跟。單挑權益超過門檻，仍可能要棄牌。'
};

const fromLJ=middle[1][2],sources=middle.flat().map(id=>nodes[id].parent);
const blindHands=['98s','QJs','44'];
const opener=nodes[fromLJ].parent;
const acrossOpen=fn=>byOpen(middle[1],fn);

export const halfStack={
  id:'moved-field-half-stack',title:'CO 只剩 4bb，98s 願意跟掉一半，怎麼不乾脆推完？',
  focus:'98s',holding:'9c8c',tags:[...tags,'LJ','98s','QJs','44'],
  nodeIds:[fromLJ,...middle.flat().filter(id=>id!==fromLJ),...sources,called[1]],
  focusByNode:Object.fromEntries(sources.map(id=>[id,'AKo'])),
  intro:'前兩家棄牌，LJ 有 22bb，開到 2bb，HJ 棄牌。你在 CO 只剩 4bb，拿 9☘️8☘️。BTN、小盲和大盲還有 12、14、16bb。',
  question:'如果你願意跟完只剩 2bb，為什麼不現在就把剩下的也一起推了？',
  feedback:'對這手 98s，跟注比棄牌多賺約 0.091bb，推卻比棄牌少約 0.111bb。你只留兩個大盲，也還有機會把這一次的決定拆成兩次。',
  sections:[
    {title:'這一跟，連遇到 UTG 都還在',paragraphs:[
      '先讓前面四個位置分別開到 2bb。UTG 有 24bb、UTG+1 有 18bb、LJ 有 22bb、HJ 有 50bb。每一手都只有一家開池，其他人都棄到你。',
      '你在 CO 拿 98s，四次都幾乎只跟。假設後面也都棄牌，到翻牌時底池 6.5bb，你留著 2bb。這 2bb 連底池的三分之一都不到，卻仍然有價值。'
    ],chart:chart('哪一家開到 2bb，CO 的 98s 才願意跟？',()=>
      acrossOpen(id=>rate(id,'C','98s')),
      '四個位置都沒有把 98s 逼到經常棄牌。對 HJ 只偶爾棄掉，直接全下的比例是零。','call')},
    {title:'加到 4bb，對方補多少就夠？',paragraphs:[
      '若你推 4bb，後面都棄，輪回 LJ，他只要多補 2bb 就能攤牌，跟完底池 10.5bb。他需要的權益只有約 19.05%。你當然可以希望他棄掉兩張高牌，但這個價格讓他相當容易跟。',
      '把數字放回桌上看，面對四位開池者，直接推都虧。甚至對上開池位置最晚的 HJ，平跟還只接近打平，推卻少賺近 0.2bb。'
    ],chart:chart('你拿 98s，跟 2bb 或推 4bb 各比棄牌多賺多少？',()=>
      middle[1].flatMap(id=>[['C','跟'],['RAI','推']].map(([c,s])=>[nodes[nodes[id].parent].actor+' '+s,gap(id,'98s',c,'F')])),
      '原解保留後面三家可能的跟注和加注。剛才的 19.05% 只適用於其他人棄牌、LJ 補最後 2bb 的情況。',['call','jam','call','jam','call','jam','call','jam'],'bb')},
    {title:'一樣是 10.5bb，先跟再決定有什麼不同？',paragraphs:[
      '假設你只跟，後面三家棄牌，LJ 翻牌打 2bb。這次也是補 2bb 爭 10.5bb，輪到你享受那個價格。差別在你多看了三張公共牌。',
      'LJ 假如拿 A♠️K🔷，翻前你的 9☘️8☘️ 有接近四成權益。翻出 A❤️A🔷A☘️，他已經四條，你怎麼補都贏不了。翻出 9❤️8🔷2♠️，你反而先中兩對。這兩次都已經跟了 2bb，後兩個大盲卻不必做一樣的決定。',
      '這只是讓你看懂留下籌碼的作用。實戰你不知道對手的兩張牌，LJ 能不能在這些翻牌下注、會用多少牌打，還要看翻後策略。'
    ],chart:chart('9☘️8☘️ 換成各種花色的 98s，對 LJ 四手牌的翻前單挑權益',()=>
      ['AKo','AQo','AA','KQs'].map(v=>['對 '+v,percent(versus(opener,'98s','R2').kept.find(x=>x.name===v).eq)]),
      '每列都算翻前發到攤牌。對方是 AKo 還是 AA，98s 能分到的底池已經差了將近 18%。')},
    {title:'手上的牌升級，反而不一定都留下後手',paragraphs:[
      '回到 LJ 開到 2bb。把你手上的 9☘️8☘️ 改成 Q☘️J☘️，原解還是每次跟到 2bb。換成 4☘️4🔷，才變成每次全下。',
      '假如 LJ 拿 AKo，44 已經是領先的一對。QJs 和 98s 都得靠後面五張公共牌改善。碰到同一個很可能願意補 2bb 的對手，原本有沒有一對會影響現在就打光的價值。'
    ],chart:chart('固定 4bb 的 CO 面對 LJ，三手牌跟或推的頻率',()=>
      blindHands.flatMap(h=>[[h+' 跟',rate(fromLJ,'C',h)],[h+' 推',shove(fromLJ,h)]]),
      '三種牌都會入池。兩種同花連張跟完都還有 2bb，44 直接推到 4bb。',['call','jam','call','jam','call','jam'])},
    {title:'同樣是每次都做，哪一種最不能互換？',paragraphs:[
      '你拿 44，推比跟多約 0.011bb。你拿 QJs，跟比推多約 0.078bb。最開始的 98s，跟比推多約 0.202bb。三次都把頻率用到 100%，選另一個動作的損失差了接近二十倍。',
      '還有一個例外要記住。這一桌如果由 HJ 開到 2bb，44 又會有約三分之一平跟。因為現在跟和推的 EV 只差 0.00001bb，連哪邊略好都不值得解讀。'
    ],chart:chart('CO 面對 LJ，三手牌的跟注與全下 EV',()=>
      blindHands.flatMap(h=>[[h+' 跟',gap(fromLJ,h,'C','F')],[h+' 推',gap(fromLJ,h,'RAI','F')]]),
      '圖裡三組都用棄牌當基準。98s 是這裡唯一一手推完會比棄牌還差的牌。',['call','jam','call','jam','call','jam'],'bb')},
    {title:'把那 4bb 移到大盲，你在 CO 改拿 16bb',paragraphs:[
      '看兩桌。甲桌大盲 4bb，你有 16bb，前面依序有 50、18、22、24bb。乙桌是開頭那桌，4bb 留在你這邊，前面依序是 24、18、22、50bb。兩桌的 BTN、小盲仍是 12、14bb。',
      '先不管後面三家，只拿 98s 對開池者開到 2bb 的全部牌發到河牌。兩桌面對 LJ 都有約 38% 權益。只看這張圖，你會覺得兩桌肯跟的比例應該差不多。'
    ],chart:chart('兩位 CO 各拿 98s，對開池範圍有多少單挑權益？',()=>
      both(middle,id=>percent(versus(nodes[id].parent,'98s','R2').eq)),
      '先扣掉 98s 撞到的牌，不計其他人的棄牌資訊與後續動作。甲桌 CO 16bb，乙桌 CO 4bb。')},
    {title:'籌碼變多，你連 2bb 都不跟了',paragraphs:[
      '換到甲桌的 CO，前面不管哪一家開到 2bb，98s 都棄牌。遇到 LJ，若你跟了 2bb 其他人全棄，底池一樣 6.5bb，後續卻還有 14bb 可以打。',
      '一對 8 在某些翻牌願意跟一注 2bb，卻未必要在剩下三條街一路跟滿 14bb。後面有人再加注時，這次你還有更多籌碼要決定怎麼處理。兩桌其他人的籌碼和範圍也有改動，把這些差異一起帶回原解，才知道平跟值不值得。'
    ],chart:chart('甲桌換成 16bb 的 CO，拿 98s 跟 2bb 比棄牌多賺多少？',()=>
      byOpen(middle[0],id=>gap(id,'98s','C','F')),
      '這桌對四個位置全是負值。對 LJ 跟注約虧 0.154bb，對 HJ 更接近 0.211bb。','call','bb')}
  ],
  transfer:'你回到 4bb，HJ 直接推到 16bb，後面都還沒行動。拿 98s 還能用跟注保留最後 2bb 嗎？',
  resolution:'不能。跟注只能把 4bb 全放進去。這桌 98s 跟注全下比棄牌多賺約 0.180bb。對 HJ 只開到 2bb，自己主動推 4bb 卻比棄牌少賺約 0.198bb。對手一開始拿來推和只開到 2bb 的牌不同。',
  rule:'短碼還能分兩次決定時，先比兩個人誰得在沒看翻牌以前就答應打光。只剩兩個大盲也可能值得留下。'
};

const sameLJ=tables.map(t=>['UTG','UTG+1'].map(p=>spot(t,p,'LJ')));
const swapped=tables.map(t=>['UTG','UTG+1','LJ'].map(p=>spot(t,p,'HJ')));
const turns=tables.map((t,i)=>[spot(t,'UTG','UTG+1'),sameLJ[i][0],swapped[i][0]]);
const ready=[...sameLJ.flat(),...turns.map(([id])=>id),...swapped.flat()];
const bySeat=(ids,read)=>ids.flatMap((row,i)=>row.map(id=>[(i?'乙':'甲')+' '+nodes[id].actor,read(id)]));
const jamSize=id=>jam(id)==='RAI'?nodes[id].depth:Number(jam(id).slice(1));
const vsLJ=swapped.map(row=>row[2]);

export const ninesOpen={
  id:'moved-field-nines-open',title:'LJ 拿 99，UTG 開池很少推，換下一家開池卻幾乎每次推？',
  focus:'99',holding:'9d9c',tags:[...tags,'LJ','UTG+1','99','3bet'],
  nodeIds:[sameLJ[0][1],...ready.filter(id=>id!==sameLJ[0][1]),...sameLJ.flat().map(id=>nodes[id].parent)],
  intro:'甲桌，UTG 有 50bb，棄牌。UTG+1 有 18bb，開到 2bb。你坐 LJ，手上 22bb，拿 9🔷9☘️。後面從 HJ 開始各有 24、16、12、14、4bb。',
  question:'原解有 95.53% 推 22bb。要是剛才沒開的 UTG 改成開到 2bb，UTG+1 棄牌，你還有多想推？',
  feedback:'同一桌、同一手 99，突然一次也不推。先別急著說 UTG 太強。剛才是誰能把你整疊籌碼贏走？',
  sections:[
    {title:'一個人能跟滿，換成兩個人能跟滿',paragraphs:[
      'UTG+1 開到 2bb，你推 22bb，身後只有 HJ 能跟滿。若他和其他人都棄，UTG+1 跟到底，最多只能贏你 18bb。換成 UTG 開到 2bb，連開池者也能跟滿你的 22bb。',
      '再看乙桌。讓 UTG 和 HJ 交換 50 和 24bb，CO 和大盲交換 16 和 4bb。其餘位置不動，UTG+1 還是 18bb。這次也是 UTG 開就很少推，換 UTG+1 開就幾乎全推。'
    ],chart:chart('固定 LJ 22bb，拿 99 對兩位開池者推多少？',()=>
      both(sameLJ,id=>shove(id,'99')),
      '每兩列是同一張桌子的兩次發牌。UTG+1 開池那兩手，如果只剩他一個人跟，4bb 都會退回 LJ。','jam')},
    {title:'同樣很少推，兩桌推錯一次差多少？',paragraphs:[
      '甲桌對 UTG，直接推比只跟少賺約 0.105bb。乙桌對 UTG 卻只差約 0.002bb。要是只看推的比例從零到 2.99%，很難想到差距縮小了這麼多。',
      '再看兩位 UTG+1。LJ 兩次改平跟都只損失不到 0.01bb。最需要記住的反而是第一手裡，你想推滿 22bb，前面那位 50bb 的 UTG 到底棄牌了沒。'
    ],chart:chart('兩桌的 LJ 拿 99，平跟和直接推各比棄牌多賺多少？',()=>
      sameLJ.flatMap((ids,i)=>ids.flatMap(id=>[['C','跟'],[jam(id),'推']].map(([c,s])=>[
        (i?'乙':'甲')+' '+nodes[nodes[id].parent].actor+' '+s,gap(id,'99',c,'F')]))),
      '每對先跟再推。乙桌對 UTG，兩個動作很接近，可能受收斂精度影響。',['call','jam','call','jam','call','jam','call','jam'],'bb')},
    {title:'換了一個人開，99 會不會常常撞到大對子？',paragraphs:[
      '你拿 9🔷9☘️，並不會擋掉 TT 到 AA。兩位 UTG 和兩位 UTG+1 幾乎都會把這三十組拿來開到 2bb。你希望他把哪些其他牌也帶進來？',
      '假如他拿 A♠️9♠️，翻出 9❤️6☘️2🔷，對方頂對，你卻中了暗三條。換成 A♠️Q❤️，翻前他兩張都比你大。把合法花色一起算，99 單挑 A9s 約有 67% 權益，對 AQo 就只有約 55%。',
      '把四個開池範圍的組合分別加起來，99 對 UTG+1 都只比對 UTG 高一點。何況這些牌碰到 22bb 的全下，還不見得每手都跟。'
    ],chart:chart('LJ 拿 99 對開到 2bb 的整段牌，單挑攤牌權益有多少？',()=>
      both(sameLJ,id=>percent(versus(nodes[id].parent,'99','R2').eq)),
      '這裡先算對手全部開池的牌，扣掉你手上的兩張 9。其他人的棄牌資訊和後續回應都還沒有算。')},
    {title:'換你自己拿 18bb，UTG 開池也會常常推',paragraphs:[
      '再把每桌固定成只有 UTG 開池。讓你輪流坐 UTG+1、LJ、HJ 拿 99。輪到你以前，其他人都棄牌。UTG+1 只有 18bb，兩桌都接近八成直接推。往後移到 LJ 和 HJ，卻都很少推。',
      '這就是「對 UTG 不要推 99」容易記錯的地方。你坐 UTG+1 推 18bb，若後面全棄，UTG 只補 16bb 爭 38.5bb。改推 22bb，他要再補的金額變成 20bb，爭 46.5bb。'
    ],chart:chart('兩位 UTG 開到 2bb，往後三個座位的 99 有多常推？',()=>
      bySeat(turns,id=>shove(id,'99')),
      '兩桌的 UTG+1 都有 18bb、LJ 都有 22bb。HJ 在甲桌有 24bb，在乙桌有 50bb。','jam')},
    {title:'那位擁有 50bb 的 HJ，最多能推多少？',paragraphs:[
      '坐到 HJ，輪流讓 UTG、UTG+1、LJ 開到 2bb。甲桌 HJ 有 24bb，只有 UTG 開時能推滿。乙桌 HJ 有 50bb，桌上籌碼第二多的 UTG 也只有 24bb。',
      '如果是 LJ 開池，前兩家已經棄牌，身後四家沒有一家比 LJ 的 22bb 更多。這時你全下，兩桌真正有機會輸掉的都是 22bb。'
    ],chart:chart('換 HJ 拿 99，哪位開池者能和你打到多少？',()=>
      both(swapped,jamSize),
      '每一列都把已經棄牌的玩家排除。兩桌的起手籌碼不同，但三個全下金額完全一樣。','jam','bb')},
    {title:'真的能打到的金額一樣，選擇卻還能改變',paragraphs:[
      '對 UTG+1，兩桌 HJ 的 99 都每次推到 18bb。對 UTG，兩次都不推。比較有意思的反而是對 LJ，甲桌不到一半，乙桌卻接近每次。',
      '明明同樣能推到 22bb，後面卻是不同的人有 4bb。甲桌 CO 可以跟到 16bb，乙桌 CO 只能跟 4bb。大盲的籌碼剛好倒過來，連 LJ 開池時面對的後手分布也變了。'
    ],chart:chart('仍是 HJ，對三位開池者全下的比例',()=>
      both(swapped,id=>shove(id,'99')),
      '把推到多少和推幾成分兩次讀。金額相同，身後的玩家還是可能用不同的牌跟。','jam')},
    {title:'最後一個選擇，該先練哪一桌？',paragraphs:[
      '兩次都讓 LJ 開池，甲桌 HJ 拿 99 平跟和推，EV 差不到 0.001bb。乙桌若平跟，卻要比推少賺約 0.073bb。',
      '乙桌還有一個選項，加到 5bb。這一加比推只少約 0.004bb，原解卻很少這樣打。你可以優先改掉的是那個看起來最省籌碼、實際上 EV 損失更多的平跟。'
    ],chart:chart('HJ 拿 99 對 LJ 的 2bb，平跟或推各比棄牌多賺多少？',()=>
      vsLJ.flatMap((id,i)=>[[names[i]+' 跟',gap(id,'99','C','F')],[names[i]+' 推',gap(id,'99',jam(id),'F')]]),
      '這裡只換兩桌，位置和可打的 22bb 都固定。乙桌 HJ 有 50bb，當中的 28bb 沒人能跟到。',['call','jam','call','jam'],'bb')}
  ],
  transfer:'甲桌，UTG+1 開到 2bb，LJ 推 22bb，HJ 跟，其他人都棄到 UTG+1。他能只補 16bb 嗎？能爭多少？',
  resolution:'補 16bb 就打光了。他和 LJ、HJ 各出 18bb，加上盲注與前注，主池 56.5bb。LJ、HJ 各多出的 4bb 只算他們兩人的邊池。',
  rule:'你拿中對子，先數開池者和後面的人有幾家能跟滿。就算能推的金額沒變，也要看看短碼換到哪裡。'
};
