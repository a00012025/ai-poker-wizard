import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {versus,percent,equityWithout} from '../core/defence-ranges.js';

const respond=(table,opener,seat)=>'ft-'+table+'-'+opener+'-'+seat+'-R2';
const faceFirst=table=>['UTG+1','LJ','HJ'].map(s=>respond(table,'UTG',s));
const left=faceFirst(8014),right=faceFirst(8129);
const utg=nodes[left[0]].parent;
const jam=id=>nodes[id].actions.find(a=>a.jam).code;
const raise=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const onSeats=(ids,read)=>ids.map(id=>[nodes[id].actor,read(id)]);
const handsAgainst=(id,hands,others)=>hands.flatMap(h=>others.map(v=>[h+' 對 '+v,
  percent(versus(id,h,'R2').kept.find(row=>row.name===v).eq)]));
const tags=['非對稱碼量','Chip EV','30bb','UTG+1','LJ','HJ','3bet'];

export const jacks={
  id:'moved-field-jacks',title:'LJ 拿 75bb，UTG 開池，你的 JJ 最多能推到多少？',
  focus:'JJ',holding:'JdJc',tags:[...tags,'UTG','JJ','QQ','75bb'],
  nodeIds:[left[1],left[0],left[2],...right,utg,nodes[right[0]].parent],
  focusByNode:{[utg]:'AQo'},
  intro:'UTG 有 23bb，開到 2bb。UTG+1 棄牌。你在 LJ 拿 J🔷J☘️，有 75bb。後面五家從 HJ 到大盲依序有 35、15、20、26、17bb。',
  question:'你想把這手拿來 3bet。除了加到 5.5bb，原解還有一個 35bb。你手上明明有 75bb，這算全下嗎？',
  feedback:'對每個對手來說都要打光。比較有意思的是，如果 JJ 換到 HJ，手上剛好有 35bb，那時又推不到 35bb 了。',
  sections:[
    {title:'跟著 JJ 換位置，先找誰還能跟到底',paragraphs:[
      '先把 JJ 放到 UTG+1，這一家有 29bb。後面 LJ 和 HJ 都更多，UTG+1 的 29bb 有可能全輸掉。再換回 LJ，輪到你時最多只會輸給 HJ 35bb。',
      '第三次你坐 HJ，前面除了 UTG 都棄牌。75bb 的 LJ 已經不在局裡，UTG 只有 23bb，後面最大的小盲有 26bb。這時全下只會到 26bb。',
      '三次都是同一個 UTG 開到 2bb。如果最後只有 UTG 跟，三家都只和他打 23bb。'
    ],chart:chart('UTG 23bb 開到 2bb，換三個位置各能推到多少？',()=>
      onSeats(left,id=>jam(id)==='RAI'?nodes[id].depth:Number(jam(id).slice(1))),
      '每列先把前一家當成已經棄牌。加到超過所有對手的金額，多出來的部分會退回。','jam','bb')},
    {title:'同樣和 UTG 打 23bb，換到後面比較想推？',paragraphs:[
      'UTG+1 的 JJ 約 27% 推，LJ 約 39%，輪到 HJ 已經過了一半。只看這三個數字，好像位置越後面，JJ 就越適合推。',
      '先把另外一個 3bet 尺寸找出來。UTG+1 和 HJ 都能加到 5bb，LJ 可以加到 5.5bb。LJ 拿 JJ 最常選的就是 5.5bb，約有 49%，平跟還有接近 12%。'
    ],chart:chart('固定 UTG 開池，三個位置拿 JJ 有多常直接推？',()=>
      onSeats(left,id=>rate(id,jam(id),'JJ')),
      '全下金額沿用上一張圖。分母是每一個位置拿到 JJ 且已輪到自己做決定的時候。','jam')},
    {title:'如果你在 HJ 幾乎都選加到 5bb，會少賺多少？',paragraphs:[
      '看原解的單次決定。HJ 拿 JJ，加到 5bb 比棄牌多賺 3.180bb，推到 26bb 多賺 3.178bb。就算後者出現比較多，兩者的 EV 都接近。',
      'UTG+1 加到 5bb、LJ 加到 5.5bb，也都比直接推略好。三個差距連 0.005bb 都不到，可能受收斂誤差影響。真要改自己的整段策略，還要考慮對手看到你總是加到 5bb 後會怎麼調整。'
    ],chart:chart('拿 JJ 直接推，比加到 5bb 或 5.5bb 多賺多少？',()=>
      onSeats(left,id=>gap(id,'JJ',jam(id),raise(id))),
      '只比較當下兩個動作。原解的對手回應固定，沒有模擬你長期只用同一個尺寸。',null,'bb')},
    {title:'換成 QQ，先從兩張高牌想一次',paragraphs:[
      '假設 UTG 拿 A☘️Q❤️。你拿 J🔷J☘️，對方兩張都比你大。假如換成 Q🔷Q☘️，翻出 Q♠️8☘️3🔷，對方中頂對，你反而成了暗三條。',
      '回到翻牌前，把不同花的 AQ 全部列出來。你拿 JJ，AQo 有十二組。換 QQ，只剩六組。真的打到攤牌，AQo 對 JJ 約有 43% 的底池權益，對 QQ 卻只剩約 30%。',
      '換成 UTG 的 AKo，兩手對子面對的都是兩張高牌，對手的十二組也都在。讓對方把這些牌留下來的風險，要看是哪一種高牌。'
    ],chart:chart('只和 UTG 的 AQo 或 AKo 單挑，JJ 和 QQ 能分到多少？',()=>
      ['AQo','AKo'].flatMap(v=>handsAgainst(utg,['JJ','QQ'],[v])),
      '每兩列固定 UTG 的手牌種類。單挑權益沒有指定對手會怎麼回應 3bet。')},
    {title:'這次選錯尺寸，三家都差了至少 0.2bb',paragraphs:[
      '假如你推，其他人都棄到 UTG，他要補 21bb 爭 48.5bb。要是你在 LJ 只加到 5.5bb，UTG 補 3.5bb 就能進翻牌，跟完底池 13.5bb，他還有 17.5bb。',
      '這個價格有機會留下原本不想打光的牌。拿 QQ，三個位置一律是加到 5bb 或 5.5bb 比直接推好，差距也比剛才的 JJ 大得多。拿哪手高牌會跟小一點的 3bet、碰到全下就棄，還得另看 UTG 的回應。'
    ],chart:chart('同樣面對 UTG，QQ 直接推比加到 5bb 或 5.5bb 多賺多少？',()=>
      onSeats(left,id=>gap(id,'QQ',jam(id),raise(id))),
      '三個位置全都很少直接推 QQ。UTG+1 加到 5bb、LJ 加到 5.5bb，各比直接推多賺約 0.28 和 0.21bb。',null,'bb')},
    {title:'換一桌，仍然讓 UTG 開到 2bb',paragraphs:[
      '第二桌把同一組籌碼換了位置，UTG 只剩 15bb。沿著剛才的順序，UTG+1 有 35bb、LJ 有 29bb、HJ 有 20bb。這次 CO 的 75bb 還在後面，三家都有可能被他打光。',
      '只跟 UTG 單挑時，這次開池者補 13bb 爭 32.5bb 就夠。三個位置的 JJ 都更常推。其中 LJ、HJ 已經每次都推。'
    ],chart:chart('UTG 換成 15bb，三個位置拿 JJ 又有多常直接推？',()=>
      onSeats(right,id=>rate(id,jam(id),'JJ')),
      '這次三個人都能推自己的全部籌碼。兩盲和第一桌相同，換了前面六個位置的後手。','jam')},
    {title:'每次推的兩個人，最不該平跟的是誰？',paragraphs:[
      '對 UTG 15bb，LJ 改選平跟只少賺約 0.021bb，HJ 則少賺約 0.061bb。這次兩人同樣每次都推，平跟的代價仍差了將近三倍。',
      '再看 HJ 拿 QQ。這次也幾乎每次推，推 20bb 比加到 4.5bb 多約 0.055bb。前一桌 QQ 直接推反而少賺。開池位置和身後碼量都變了，兩種 3bet 的優劣也跟著互換。'
    ],chart:chart('第二桌拿 JJ 推，和只跟 2bb 的 EV 差多少？',()=>
      onSeats(right,id=>gap(id,'JJ',jam(id),'C')),
      '這一次比較的是平跟。前面兩張圖以加到 5bb 或 5.5bb 為基準，跟這裡不同。',null,'bb')}
  ],
  transfer:'第二桌 UTG 有 15bb，LJ 推 29bb。只有 CO 跟注，UTG 最後棄牌。LJ 和 CO 爭多大的底池？',
  resolution:'兩家各 29bb，UTG 的 2bb 加上前注和兩盲共 4.5bb，底池 62.5bb。換成只有 UTG 跟，就只爭 32.5bb。',
  rule:'即使你可以蓋過開池者，後面仍可能有人蓋過你。先確認誰能跟到多少，再分開比較直接推、非全下 3bet 和平跟。'
};

const trio=t=>[respond(t,'UTG+1','LJ'),respond(t,'UTG+1','HJ'),respond(t,'LJ','HJ')];
const near=trio(8014),far=trio(8129);
const opener=nodes[near[0]].parent;
const kings=['KQs','KJs','KTs'];
const kingRows=id=>kings.map(h=>[h,rate(id,raise(id),h)]);
const fromHJ=[...near.slice(1),...far.slice(1)];
const where=id=>(nodes[id].stacks[3]+' 對 '+nodes[nodes[id].parent].actor);

export const kingTen={
  id:'moved-field-king-ten',title:'LJ 拿 KTs 有九成半 3bet，換成 KQs 卻幾乎都跟？',
  focus:'KTs',holding:'KsTs',tags:[...tags,'75bb','KTs','KJs','KQs','阻擋效應'],
  nodeIds:[...near,...far,opener,nodes[near[2]].parent,nodes[far[0]].parent,nodes[far[2]].parent],
  focusByNode:{[opener]:'KJo'},
  intro:'8 人桌，UTG 棄牌，UTG+1 有 29bb，開到 2bb。你在 LJ 有 75bb，拿 K♠️T♠️。後面還有 HJ 35bb、CO 15bb、BTN 20bb、小盲 26bb、大盲 17bb。',
  question:'你可以加到 5.5bb。手上還有 K♠️，把 T♠️ 換成 J♠️ 或 Q♠️，加注的理由會越來越多嗎？',
  feedback:'這三手剛好反過來。KTs 約 95% 加到 5.5bb，KJs 約 68%，KQs 一次也沒用這個尺寸。先找出那批更強的牌改成怎麼打。',
  sections:[
    {title:'KQs 很少加到 5.5bb，難道都拿去推了？',paragraphs:[
      '你有 75bb，但桌上還能跟你的最大籌碼只有 HJ 的 35bb。KQs 直接推到 35bb 的頻率只有 0.41%，其餘幾乎都平跟。',
      'KJs 和 KTs 也沒有直接推。把三個動作拆開，你會看到 KQs 選平跟、KTs 選加注，KJs 兩邊都有。'
    ],chart:chart('UTG+1 開到 2bb，LJ 三手同花 Kx 各有多常加到 5.5bb？',()=>
      kingRows(near[0]),
      '每一列只看加到 5.5bb。若把這張圖當成三手牌願意繼續玩的比例，就會看反 KQs。','raise')},
    {title:'把加注的收益和原本能賺的比',paragraphs:[
      '你拿 KTs 加到 5.5bb，和棄牌比多賺 0.159bb。換成 KQs，加注能多賺 0.332bb，明明好得多。',
      '可是 KQs 平跟可以賺 0.381bb。你改成加注反而平均少拿 0.049bb。KJs 和 KTs 兩手在跟與加之間都只差不到 0.001bb。這麼小的 EV 差可能來自收斂誤差。'
    ],chart:chart('拿這三手同花 Kx，平跟和加到 5.5bb 各比棄牌多賺多少？',()=>
      kings.flatMap(h=>[[h+' 跟',gap(near[0],h,'C','F')],[h+' 加注',gap(near[0],h,'R5.5','F')]]),
      '加注本身賺得最多的是 KQs，為了加注而放棄的平跟收益也最高。',['call','raise','call','raise','call','raise'],'bb')},
    {title:'如果讓 KJo、QJo 留下來',paragraphs:[
      'UTG+1 的 KJo 和 QJo 幾乎都會開到 2bb。想像他是 K❤️J🔷。翻牌 K☘️7🔷3❤️，K♠️Q♠️ 靠 Q 贏，K♠️T♠️ 卻被他的 J 壓住。同樣翻到頂對，要不要把底池打大，處境完全不同。',
      '換成對手拿 Q❤️J🔷，你拿 K♠️Q♠️，翻出 Q☘️ 時也常靠踢腳領先。KTs 甚至沒有那張 Q。不過換牌之後，對手能拿到幾組 QJo 也一起變了。'
    ],chart:chart('只對開池者的一手牌，KQs 和 KTs 的單挑權益',()=>
      handsAgainst(opener,['KQs','KTs'],['KJo','QJo']),
      'KQs 同時主導這兩手。KTs 對 KJo 卻只有約三成權益，對 QJo 仍有六成左右。')},
    {title:'你真的擋掉自己想遇到的牌嗎？',paragraphs:[
      '你拿 KQs，KJo 和 QJo 各剩九組。拿 KTs，KJo 還是九組，QJo 卻回到十二組。只看這個數字，KTs 比較容易讓對手拿到 QJo。',
      '先只算單挑。假設 UTG+1 不拿這兩種牌開到 2bb，其他牌不動。KQs 的權益少約 2.3%。KTs 同時少遇到它領先的 QJo 和壓住它的 KJo，合計只少約 0.5%。',
      '這可以看出兩手各自有多喜歡遇到這些牌。至於你加到 5.5bb 後對方會留多少，不能從這張圖推定。'
    ],chart:chart('UTG+1 的 2bb 範圍拿掉 KJo、QJo，再算一次單挑權益',()=>
      ['KQs','KTs'].flatMap(h=>{
        const g=versus(opener,h,'R2');
        return [[h+' 原範圍',percent(g.eq)],[h+' 拿掉後',equityWithout(g,['KJo','QJo'])]];
      }),
      '拿掉後用其餘組合重新加權。兩個比較都先把還沒行動的五個人放在一旁。')},
    {title:'輪到你拿 29bb，對方有 35bb',paragraphs:[
      '第二桌由 UTG+1 拿 35bb 開到 2bb，輪到你在 LJ 有 29bb。這次能直接加到 5bb，也能推 29bb。CO 現在有 75bb，這次連你也可能被他打光。',
      '換桌後，KTs 仍有九成多加到 5bb。KJs 約七成，KQs 仍然不會選。拿 KQs 平跟賺約 0.381bb，推 29bb 卻也賺約 0.378bb。上桌推比跟少約 0.063bb，這桌就接近打平了。'
    ],chart:chart('換成 LJ 29bb 對 UTG+1 35bb，拿這三手牌有多常加到 5bb？',()=>
      kingRows(far[0]),
      '兩桌拿這三手牌加到 5bb 的頻率高低順序一樣。LJ 自己和後面幾個人都換了籌碼，全下的代價也不同。','raise')},
    {title:'換到 HJ，還是拿 KTs 加注嗎？',paragraphs:[
      '第一桌 HJ 有 35bb，面對 UTG+1 開到 2bb，KTs 經常加到 5bb，面對 LJ 開到 2bb 則常加到 5.5bb。第二桌 HJ 只有 20bb，面對這兩個位置開池，都只剩兩成左右加到 4.5bb。',
      '少掉的部分去了哪裡？第二桌遇到 LJ 開池，KTs 約 59% 改推，19% 平跟。這次三個選項各自比棄牌多賺 0.137 到 0.141bb。頻率差很大，手上這一個決定的收益卻很接近。'
    ],chart:chart('HJ 拿 KTs，各有多常做非全下 3bet？',()=>
      fromHJ.map(id=>[where(id),rate(id,raise(id),'KTs')]),
      '前面的數字是 HJ 手上的大盲數。35bb 時對兩家分別加到 5bb、5.5bb，20bb 時都加到 4.5bb。','raise')},
    {title:'想直接推，哪一桌拿 KJs 反而要小心？',paragraphs:[
      '第一桌 HJ 拿 KJs，對 LJ 開到 2bb，跟或加到 5.5bb 都能賺約 0.42bb。若推 35bb，雖然比棄牌多賺約 0.14bb，和跟注比卻少賺了 0.28bb。',
      '第二桌 HJ 對 LJ，KJs 每次都推 20bb，推也比平跟多賺約 0.037bb。這兩桌要先分開的，反而是你要賭上 35bb 還是 20bb。'
    ],chart:chart('HJ 換成 KJs，平跟和直接推各比棄牌多賺多少？',()=>
      fromHJ.flatMap(id=>[[where(id)+' 跟',gap(id,'KJs','C','F')],[where(id)+' 推',gap(id,'KJs',jam(id),'F')]]),
      '35bb 的 HJ 面對 UTG+1 最多推到 29bb，遇到 LJ 可以推滿 35bb。20bb 那桌兩種情境都可以推滿。',['call','jam','call','jam','call','jam','call','jam'],'bb')}
  ],
  transfer:'回到第一桌。LJ 拿 KTs 把 5.5bb 的 3bet 直接換成推到 35bb，代價會像只改成跟注那麼小嗎？',
  resolution:'差很多。KTs 推比棄少約 0.203bb，和加到 5.5bb 比更少賺約 0.36bb。能常用一個尺寸加注，沒有保證另一個尺寸也好。',
  rule:'看見比較弱的同花 Kx 反而常 3bet，先查比較強的牌平跟能賺多少。換座位或換大小，重新把不同尺寸分開比較。'
};
