import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {ev,premium,versus} from '../final/seat-evidence.js';
import {duel,openingChanges} from '../final/coverage-evidence.js';
import {versus as facing,equityWithout} from '../core/defence-ranges.js';

const utg='ai20-UTG',utg24='t11618-UTG',chipUtg='as20-UTG',chipUtg24='f7965-UTG';
const smallUtg='br-ai20-UTG-R2-F-F-F-F-F-F',jamUtg='br-ai20-UTG-R24-F-F-F-F-F-F';
const hjJam='br-ai20-UTG-R24-F-F',hjTwo='br-ai20-UTG-R2-F-F';
const next='ai20-UTG+1',nextDeep='t11618-UTG+1',chipNext='as20-UTG+1',chipNextDeep='f7965-UTG+1';
const smallNext='br-ai20-UTG+1-R2-F-F-F-F-F';
const lj='ai20-LJ',ljDeep='t11618-LJ',chipLj='as20-LJ',chipLjDeep='f7965-LJ';
const smallLj='br-ai20-LJ-R2-F-F-F-F';
const chipSmallNext='br-as20-UTG+1-R2-F-F-F-F-F',chipSmallLj='br-as20-LJ-R2-F-F-F-F';
const hj='ai20-HJ',hj50='t11618-HJ',chipHj='as20-HJ',chipHj50='f7965-HJ';
const smallHj='br-ai20-HJ-R2-F-F-F',jamHj='br-ai20-HJ-R16-F-F-F';
const deepUtg='bub-11618-UTG-BB-R2',deepNext='bub-11618-UTG+1-BB-R2',deepLj='bub-11618-LJ-BB-R2';
const deepHj='bub-11618-HJ-BB-R2',deepJamHj='bub-11618-HJ-BB-R16';
const tags=['千人賽','泡沫前','15.2%','非對稱碼量','ICM','Chip EV','BB'];
const pressure=(hero,villain,id='t11600')=>({id,hero,villain,pressureMetric:'rp'});
const opens=id=>+(100-rate(id,'F')).toFixed(2);
const byHand=(names,read)=>names.map(h=>[h,read(h)]);

const aces={
  id:'bubble-early-aces',title:'UTG 的 AA 都開到 2bb，推 24bb 會少賺多少？',
  focus:'AA',holding:'AsAd',tags:[...tags,'UTG','HJ','AA','KK','24bb','50bb','風險溢價'],
  nodeIds:[utg,utg24,chipUtg,chipUtg24,smallUtg,jamUtg,hjTwo,hjJam,deepUtg],pressurePreset:pressure(0,3),
  focusByNode:{[smallUtg]:'QJs',[jamUtg]:'QJs',[hjTwo]:'AQo',[hjJam]:'AQo',[deepUtg]:'QJs'},
  intro:'千人賽剩 152 人。你在 UTG 有 50bb，全桌你最多，拿 A♠️A🔷。後面最深的是 HJ 的 24bb，大盲只剩 4bb。今天想趁泡沫前多偷幾次盲注，拿到 AA 要不要也直接推？',
  question:'假設改坐另一桌，你還在 UTG，卻只剩 24bb，HJ 有 50bb。兩桌都能推到 24bb，哪一桌拿 AA 直接推會少賺更多？',
  feedback:'你有 50bb 的那桌。開到 2bb 比推到 24bb 多約 0.679 的獎金 EV。你只有 24bb 的那桌，開到 2bb 也比較好，但只差約 0.015。',
  transfer:'回到你有 50bb 的那桌。大盲拿 A8o 面對 2bb 就會推到 4bb，可以把這手算成只有開到 2bb 才能拿到的價值嗎？',
  resolution:'不行。你直接推，大盲一樣會補上剩下的 3bb 跟注。要找真的會因為你推就丟掉的牌，可以先看 QJs。它面對 2bb 每次跟注，面對全下每次棄牌。',
  rule:'比較 AA 的兩個開池尺寸，先找哪一家能跟你打到最多，再看對手會拿哪些牌跟注、再加注或棄牌。能讓對方先放籌碼進來，才有機會向更多弱牌拿價值。',
  sections:[
    {title:'同樣推 24bb，輸給 HJ 以後你還有多少？',paragraphs:[
      '先把第一桌從 UTG 排到大盲，依序是 50、18、22、24、16、12、14、4bb。這些數字都包含盲注，所以牌桌上大盲已放 1bb，手裡還有 3bb。你只要推到 24bb，就能讓後面每一家決定要不要打光。只有 HJ 跟注的話，你輸了還有 26bb，他輸了就出局。',
      '第二桌改成 24、18、22、50、4、12、14、16bb。你跟 HJ 交換了籌碼，CO 和大盲也交換了 4bb 跟 16bb。現在只要 HJ 跟你打光，就有機會淘汰你。'
    ],chart:chart('兩桌 UTG 和 HJ 各自承擔的風險溢價',()=>[
      ['UTG 50 對 HJ',premium(11600,0,3)],['HJ 對 UTG 50',premium(11600,3,0)],
      ['UTG 24 對 HJ',premium(11618,0,3)],['HJ 對 UTG 24',premium(11618,3,0)]],
      '每列看前面那個位置。兩人單挑最多都打 24bb，怕出局的人卻從 HJ 換成 UTG。')},
    {title:'兩桌會為了偷盲，放多少弱牌進去？',paragraphs:[
      '你有 50bb，第一個行動還能打將近 35% 的牌。像 A2o、Q9o 和 K3s，原解全部開到 2bb。換到你只有 24bb 的那桌，這三手全都棄牌，整體開池率也降到約 24%。',
      '保留兩桌各自的碼量，只看 Chip EV，UTG 開池率都在 17% 左右。加進獎金壓力後，兩個座位的打法差距才這麼明顯。兩桌連其他桌 144 人的籌碼分布都有差異，不能只歸因於大盲從 4bb 換成 16bb。'
    ],chart:chart('兩桌 UTG 的開池率，含開到 2bb 和直接推',()=>[
      ['泡沫前 · 50bb',opens(utg)],['泡沫前 · 24bb',opens(utg24)],
      ['Chip EV · 50bb',opens(chipUtg)],['Chip EV · 24bb',opens(chipUtg24)]],
      '只算籌碼，兩桌相差不到 0.5%。泡沫前相差約 10.75%。','raise')},
    {title:'多開了那麼多牌，AA 會跟著拿去推嗎？',paragraphs:[
      '先看你有 50bb 的那桌。推到 24bb 的頻率約 1.52%，找得到 KJs、QJs，卻找不到 AA。AA 如果也這樣推，比棄牌多約 1.502 的獎金 EV。開到 2bb 則多約 2.180，兩個都是好結果，差距卻值得留意。',
      '你有 24bb 的那桌，整體全下頻率顯示為零。點進 AA 還能看到約 0.01% 直接推。六組 AA 乘以萬分之一，只剩約 0.0006 組，整體顯示精度看不出來。不需要刻意分出一次拿 AA 推。'
    ],chart:chart('UTG 拿大對子，開到 2bb 比推到 24bb 多多少獎金 EV？',()=>
      ['AA','KK'].flatMap(h=>[
        [h+' · 50bb',gap(utg,h,'R2','R24')],[h+' · 24bb',gap(utg24,h,'R2','R24')]]),
      '每列只比同一桌的兩個選項。AA 和 KK 在兩桌都適合開到 2bb，但你有 50bb 的時候，直接推少賺得更多。',null,ev)},
    {title:'拿走兩張 A，大盲還能用什麼牌再推？',paragraphs:[
      '回到第一桌，你開到 2bb，中間六家都棄牌。大盲只剩 4bb，拿 A8o、KQo 或 TT 都會推到 4bb。你拿 A♠️A🔷，A8o 從十二組變成六組，KQo 跟 TT 卻一組都沒少。',
      '大盲整體約 11% 會再推。只看你跟大盲的牌，扣掉你的兩張 A，估計他再推的比例只剩約 7%。你最想看到對方再放籌碼的時候，自己偏偏擋掉不少他能拿來推的牌。'
    ],chart:chart('UTG 拿 AA，輪到 4bb 大盲，估計他有多常繼續？',()=>[
      ['對 2bb 跟注',versus(smallUtg,'AA','C','share')],['對 2bb 再推',versus(smallUtg,'AA','R4','share')],
      ['對全下跟注',versus(jamUtg,'AA','C','share')]],
      '前兩列是同一個決定，合計約 16.7%。最後一列是你直接推，大盲跟注約 13.5%。這裡沒有重建前面六家的棄牌。',['call','jam','call'])},
    {title:'QJs 只願意多跟 1bb',paragraphs:[
      '你開到 2bb，大盲拿 QJs 會再跟 1bb，翻牌底池 5.5bb，他還留著 2bb。假如翻牌 Q❤️8♠️3☘️，他中了頂對，你的 AA 還是領先。至於他願不願意把最後的 2bb 放進去，得看後面的行動。',
      '你如果直接推，大盲拿 QJs 會棄牌。就算你宣布推到 24bb，只有他跟注時也會退回 20bb。改拿 A8o，他面對兩個尺寸都願意放完 4bb。這兩手的差別，才是比較你能多向誰拿價值的起點。'
    ],chart:chart('你拿 AA 對大盲三種回應範圍的估計攤牌勝率',()=>[
      ['大盲跟 2bb',versus(smallUtg,'AA','C','eq')],['大盲再推',versus(smallUtg,'AA','R4','eq')],
      ['大盲跟注全下',versus(jamUtg,'AA','C','eq')]],
      '三種都只估兩家看到河牌，平手各分一半。大盲平跟以後仍有籌碼，其他六家也未必都棄牌，這裡不能單獨算出 AA 多賺的 0.679。')},
    {title:'能跟你打到 24bb 的那一家，拿 AQo 怎麼辦？',paragraphs:[
      '把行動停在 HJ。你有 50bb，UTG+1 和 LJ 都棄牌。你拿 AA 如果直接推，HJ 的 AQo 每次棄牌。你只開到 2bb，對方卻會拿 AQo 再推約 55%。你拿走兩張 A，對方的 AQo 還有六組，約 3.31 組會主動把 24bb 放進去。',
      '再看 HJ 的 KJs。你沒擋掉任何一組。你推，他每次都棄牌。你開到 2bb，他卻有約 71% 願意直接推，其他平跟。大盲最多跟你打 4bb，HJ 願意拿這些弱於 AA 的牌再推一次，能跟你打到六倍那麼多。'
    ],chart:chart('UTG 拿 AA，輪到 24bb 的 HJ，估計他有多常繼續？',()=>[
      ['對 2bb 平跟',versus(hjTwo,'AA','C','share')],['加到 5bb',versus(hjTwo,'AA','R5','share')],
      ['再推 24bb',versus(hjTwo,'AA','R24','share')],['跟注全下',versus(hjJam,'AA','C','share')]],
      '前三列都是 UTG 開到 2bb，合計約一成。最後一列才是 UTG 直接推。只扣掉你的 AA，沒有重建前兩家的棄牌。',['call','raise','jam','call'])},
    {title:'第二桌，換成大盲拿 QJs 主動推',paragraphs:[
      '你在 UTG 有 24bb，還是拿 A♠️A🔷 開到 2bb，中間六家都棄牌。第一桌大盲拿 QJs 只肯再跟 1bb，第二桌卻每次推 16bb，自己多放 15bb。四組 QJs 你都沒擋到，對它的攤牌勝率約 81%。',
      'A8o 剛好反過來。大盲有 4bb 那桌，每次都推。現在六組 A8o 約九成棄牌，只有約 0.55 組加到 6bb。這個加注跟棄牌的獎金 EV 差不到 0.001，可能受收斂誤差影響。別因為大盲變深，就假設他原本願意推的牌都會跟你打更大。'
    ],chart:chart('第二桌，UTG 拿 AA 開到 2bb，輪到 16bb 大盲的估計行動頻率',()=>[
      ['棄牌',versus(deepUtg,'AA','F','share')],['平跟',versus(deepUtg,'AA','C','share')],
      ['加到 6bb',versus(deepUtg,'AA','R6','share')],['推 16bb',versus(deepUtg,'AA','R16','share')]],
      '只扣掉你的兩張 A。這桌 UTG 的開池範圍也變了，不能單獨用大盲的反應推算兩桌 AA 選尺寸的 EV 差。',['fold','call','raise','jam'])},
  ],
};

const jack={
  id:'bubble-early-jack',title:'UTG 有 50bb，推到 24bb 的牌為什麼有 KJs，卻很少有 KQs？',
  focus:'KJs',holding:'KsJs',tags:[...tags,'UTG','50bb','KJs','QJs','KQs','55','open jam'],
  nodeIds:[utg,smallUtg,jamUtg,chipUtg,utg24,hjJam,hjTwo],pressurePreset:pressure(0,7),
  focusByNode:{[smallUtg]:'44',[jamUtg]:'55',[hjJam]:'AQo',[hjTwo]:'AQo'},
  intro:'千人賽剩 152 人。你在 UTG 有 50bb，後面七家依序是 18、22、24、16、12、14、4bb。拿 K♠️J♠️，你有兩個開池尺寸可以選。開到 2bb，或直接推到 HJ 的 24bb。',
  question:'假如想讓這手牌不用打翻後，把 J 換成 Q 會不會更適合直接推？',
  feedback:'原解拿 KJs、QJs 都每次推 24bb。KQs 只有約 4% 直接推，其餘開到 2bb。不過 KQs 兩個動作的獎金 EV 差不到 0.001，實戰不用為了這幾次混合傷腦筋。',
  transfer:'另外一桌，還是 UTG 拿 KJs，現在自己只有 24bb，HJ 有 50bb。你推到 24bb 的金額一樣，可以照打嗎？',
  resolution:'換桌後 KJs 每次都開到 2bb。直接推比開到 2bb 少約 0.663 的獎金 EV。HJ 不必擔心跟輸就出局，這個風險變成你自己承擔。',
  rule:'只記得推到多少，容易忘了誰能讓誰出局。看到一手牌常推，先看另一個尺寸的 EV，再找對手有哪些牌原本會跟，現在願意棄牌。',
  sections:[
    {title:'全部只有約二十組，兩手 suited broadway 就佔了八組',paragraphs:[
      'UTG 有 50bb 時，約 1.52% 直接推。翻前共有 1,326 組牌，依照每一手推的頻率加起來，約有 20.12 組。KJs 四組、QJs 四組，這兩手已經佔了將近四成。',
      '再看對子。44 開到 2bb，66 也開到 2bb，中間的 55 卻約 78% 直接推，換算起來約 4.66 組。你以為最適合跟人家打光的 AA，一組都不在全下範圍裡。'
    ],chart:chart('UTG 推到 24bb 的牌中，這六手各有幾組？',()=>
      byHand(['55','KJs','QJs','A5s','KQs','AA'],h=>handCombos(utg,h,'R24')),
      '這裡還沒扣掉別人的底牌。同花牌原本各四組，對子各六組，圖中只列部分手牌。',null,' 組')},
    {title:'如果一律開到 2bb，哪一手比較吃虧？',paragraphs:[
      '55 雖然常推，全下和開到 2bb 卻只差約 0.00002 的獎金 EV。A5s 也是，約 87% 直接推，兩個尺寸的差距不到 0.001，可能受收斂誤差影響。',
      '比較值得留意的是 KJs 和 QJs。兩手用 2bb 開池都有正的獎金 EV，直接推則各多約 0.01。把同桌換成只算 Chip EV，KJs 就改成每次開到 2bb，比推多約 0.153bb。'
    ],chart:chart('UTG 有 50bb，推到 24bb 比開到 2bb 多多少獎金 EV？',()=>
      byHand(['KJs','QJs','KQs','55','A5s'],h=>gap(utg,h,'R24','R2')),
      'KQs 開到 2bb 略好，仍有少數直接推。只看這幾個很小的差距，沒辦法推論實戰 KQs 絕對不能推。',null,ev)},
    {title:'大盲拿 KJo，面對你的兩個尺寸都繼續',paragraphs:[
      '假設中間六家都棄牌。大盲有 4bb，KJo 面對 2bb 每次平跟，面對全下也每次跟。你拿 K♠️J♠️，對方剩六組 KJo，兩家一起中 K 時踢腳一樣，你多了同花的機會。兩家一路看到河牌，KJs 估計有約 52% 勝率。',
      '自己拿 K♠️Q♠️，大盲還有九組 KJo，你對上 KJo 有約 75% 勝率。改成自己拿 KJs、大盲用 KQo 跟注全下，就換你被主導。對上這九組 KQo，KJs 的勝率只剩約三成。'
    ],chart:chart('只剩 4bb 大盲跟注全下，UTG 對整段跟注範圍有多少估計勝率？',()=>
      byHand(['KJs','KQs','QJs','55'],h=>versus(jamUtg,h,'C','eq')),
      '各手分別扣掉兩張底牌，再按大盲願意跟的組數加權。KQs 被跟時勝率較高，實際卻更常開到 2bb。大盲這一家不足以解釋整桌選擇。')},
    {title:'換成大盲拿 44，你的全下就打掉一手對子',paragraphs:[
      '大盲拿 44 面對 2bb 約九成平跟，面對你直接推就全部棄牌。假設跟你的 KJs 攤牌，44 大約還有一半的勝率。換成 55，大盲面對全下卻每次都跟。',
      '這時要換到大盲的視角。他拿 44，會遇到你約 4.66 組 55，估計只有 18% 勝率。他自己拿 55，你能推的 55 只剩約 0.78 組，對上了兩邊勝率各半。再看你拿 A5s，大盲拿 44 得躲 A 也得躲 5，拿 55 卻很樂意再看到一張 5。'
    ],chart:chart('大盲各手牌對 UTG 整段全下範圍的估計攤牌勝率',()=>
      byHand(['44','55','QJs','KJo'],h=>versus(utg,h,'R24','eq')),
      '44 和 QJs 面對全下都棄牌，55 和 KJo 都跟注。只估兩家攤牌，沒有重建前面六家的棄牌，不能拿這些數字硬畫一條跟注線。')},
    {title:'把 50bb 放到 HJ，KJs 不再推到 24bb',paragraphs:[
      '第二桌的 UTG 有 24bb、HJ 有 50bb，CO 只剩 4bb，大盲則有 16bb。你拿 KJs、QJs 或 KQs，現在每次都開到 2bb。拿 55 直接棄牌，開到 2bb 只比棄牌少約 0.007，直接推卻少約 0.659。',
      '假如你只看著桌上的 4bb 短碼，想趁他怕出局時多偷幾次盲注，這裡就要停一下。這次短碼還沒有放盲注，後面的 HJ 卻有能力跟你打光。你得先經過他，才有機會拿到底池。',
      '同一手 KJs 在這桌直接推，比開到 2bb 少約 0.663 GTOW EV。兩次都是推到 24bb，現在 HJ 跟輸還有 26bb，輸了會出局的人換成 UTG。'
    ],chart:chart('UTG 只有 24bb，直接推比開到 2bb 多多少獎金 EV？',()=>
      byHand(['KJs','QJs','KQs','55'],h=>gap(utg24,h,'R24','R2')),
      '四手牌都不適合推。55 連開到 2bb 也略輸棄牌，另外三手 suited broadway 都還值得開池。',null,ev)},
    {title:'你有 50bb 時，推到 24bb 能不能打掉 HJ 哪些更好的牌？',paragraphs:[
      '把第一桌的行動停在 HJ。你推到 24bb，UTG+1 和 LJ 棄牌。現在 HJ 拿 AQo 會棄牌，這對你的 KJs 很有利。你對 AQo 只有約四成勝率，還一組都沒擋掉。',
      '換成大盲最後一個行動，AQo 每次都跟。你拿 KJs，對 HJ 整段跟注範圍的估計勝率約 33%，對大盲的則有約 41%。這兩家跟注所需的籌碼、後面有沒有人能再跟，都不一樣。'
    ],chart:chart('UTG 推 24bb，輪到 HJ 或大盲時，扣掉 UTG 的牌後估計有多常跟注？',()=>
      ['KJs','KQs'].flatMap(h=>[
        [h+' · HJ 跟',versus(hjJam,h,'C','share')],[h+' · BB 跟',versus(jamUtg,h,'C','share')]]),
      '每列都假設中間的人已經棄牌，只扣 UTG 的兩張底牌。這些比例不能相加，也不能相乘來估算全桌棄牌率。','call')},
    {title:'你願意讓 HJ 拿 AQo 先推嗎？',paragraphs:[
      '假設你在第一桌拿 KJs 改開到 2bb。兩家棄牌以後，HJ 有十二組 AQo，約 6.62 組會直接推 24bb。假如後面四家都棄牌，你若也棄牌，就把 2bb 留在底池。你若跟注，對 AQo 這一手的攤牌勝率約 41%。',
      '你拿 AA，會希望 HJ 用更多 AQo 主動打光。你拿 KJs，反而能靠自己先推，讓 HJ 把 AQo 全部棄掉。這只解釋了其中一種對局，還不能把推比開到 2bb 多賺的 EV 都算在 AQo 頭上。'
    ],chart:chart('UTG 開到 2bb，UTG+1 和 LJ 棄牌，HJ 拿到這些牌有多常推 24bb？',()=>
      byHand(['KJs','QJs','KQs','AQo'],h=>rate(hjTwo,'R24',h)),
      '這裡看 HJ 自己拿到這手牌以後的打法。UTG 若直接推，HJ 這四手全部棄牌。','jam')},
  ],
};

const switched={
  id:'bubble-early-switch',title:'UTG+1 都有 18bb，開池率差不多，A7o 和 Q9s 卻換了位置',
  focus:'A7o',holding:'Ah7c',tags:[...tags,'UTG+1','18bb','A7o','Q9s','K8s','阻擋效應'],
  nodeIds:[next,nextDeep,chipNext,chipNextDeep,smallNext,deepNext],pressurePreset:pressure(1,7),
  focusByNode:{[nextDeep]:'Q9s',[chipNextDeep]:'Q9s',[smallNext]:'ATo',[deepNext]:'A5s'},
  intro:'千人賽剩 152 人，UTG 的 50bb 棄牌。你在 UTG+1 有 18bb，拿 A❤️7☘️。後面 LJ 有 22bb、HJ 有 24bb，接著是 CO 的 16bb、BTN 的 12bb、小盲的 14bb 和大盲的 4bb。',
  question:'換一桌，手裡還是 18bb。UTG 跟 HJ 交換籌碼，CO 跟大盲也交換籌碼。如果你的開池率仍然差不多兩成，還要改打哪些牌？',
  feedback:'第一桌的 A7o 約一半開到 2bb，第二桌只剩約 3%。反過來，第一桌的 Q9s 幾乎都棄牌，第二桌卻有約 93% 開池。要看到這個差別，得把多開的牌跟少開的牌分開數。',
  transfer:'Q9s 從幾乎不開變成幾乎每次都開，能說這個改變是快進錢圈才出現的嗎？',
  resolution:'只算籌碼，第一桌的 Q9s 就每次棄牌，第二桌每次開到 2bb。A7o 也是第一桌常開，第二桌棄牌。這兩手換桌的方向，光是看 Chip EV 就找得到。',
  rule:'同樣開兩成，先拿一手不同花小 A、一手同花高牌檢查。頻率變很多，再回去量開池跟棄牌差多少 EV，決定哪一手值得優先修正。',
  sections:[
    {title:'50bb 的玩家已經棄牌，還是沒輪到他？',paragraphs:[
      '第一桌，50bb 的 UTG 棄牌以後，後面能讓你出局的只剩 LJ 和 HJ。第二桌，棄牌的是 24bb 的 UTG，50bb 的 HJ 還沒做決定。能讓你出局的也有兩家，卻不是同樣的局面。',
      '假設跟你單挑全下，第一桌的 HJ 輸了剩 6bb，第二桌的 HJ 輸了還有 32bb。同時，大盲也從 4bb 換成 16bb。你仍然比大盲深，跟他打光輸了，第一桌還有 14bb，第二桌卻只剩 2bb。'
    ],chart:chart('UTG 棄牌後，18bb 的 UTG+1 有多常開池？',()=>[
      ['泡沫前 · BB 4',opens(next)],['泡沫前 · BB 16',opens(nextDeep)],
      ['Chip EV · BB 4',opens(chipNext)],['Chip EV · BB 16',opens(chipNextDeep)]],
      '圖上用大盲的碼量區分兩桌。UTG、HJ、CO 也換了碼量，兩桌其他 144 人的籌碼分布也不同。','raise')},
    {title:'少開約十四組，實際上換掉的牌更多',paragraphs:[
      '先看泡沫前開到 2bb 的牌。第一桌約 274.38 組，第二桌約 260.63 組。直接相減，少了約十四組，聽起來只要拿掉一手不同花牌再多一點就好。',
      '現在逐手比。同一手牌，兩桌都有開的部分先留下來。第一桌比較常開的，記下第二桌少開幾組。第二桌比較常開的，另外記下多開幾組。算完才發現，少開了約 20.54 組，又加回約 6.8 組。',
      '這個方向在 Chip EV 就看得到。第一桌 UTG+1 的 A7o 約 99% 開池，Q9s 每次棄牌。第二桌剛好反過來，A7o 每次棄牌、Q9s 每次開池。籌碼分布已經能改變兩手牌的順序，不宜把差別全歸因於泡沫壓力。'
    ],chart:chart('大盲從 4bb 那桌換到 16bb 那桌，開到 2bb 的牌增加和減少各幾組？',()=>[
      ...openingChanges('泡沫前',[next,nextDeep]),...openingChanges('Chip EV',[chipNext,chipNextDeep])],
      '兩邊都只比開到 2bb 的動作。不同花牌十二組，同花牌四組，混合打法照頻率折算。',null,' 組')},
    {title:'先找增加的那 6.8 組',paragraphs:[
      'Q9s 有四組，開池率從約 0.05% 提高到 93.3%，約多出 3.73 組。K8s 再多約 2.56 組。這兩手加在一起，就已經解釋了增加的九成以上。',
      '再看少開的那一邊。A7o 從約 48% 降到約 3%，乘上十二組，少了約 5.41 組。A6o 原本開約 44%，現在全部棄牌，又少了約 5.25 組。光是這兩手不同花 A，就少掉十組以上。'
    ],chart:chart('兩桌的 UTG+1 拿到這三手牌，開到 2bb 的頻率',()=>
      ['A7o','Q9s','K8s'].flatMap(h=>[
        [h+' · BB 4',rate(next,'R2',h)],[h+' · BB 16',rate(nextDeep,'R2',h)]]),
      'Q9s 的頻率變化比 A7o 大得多，但因為組數不同，換出去的 A7o 還比換進來的 Q9s 多。','raise')},
    {title:'A7o 少遇到幾次全下，遇到了卻更難贏',paragraphs:[
      '回到第一桌。你開到 2bb，中間五家棄牌。大盲會拿 ATo 推到 4bb。你拿走一張 A，ATo 從十二組減到九組，AA 也從六組減到三組。換成 Q9s，這兩手一組都擋不住。',
      '但你拿 A7o 碰到 ATo，只剩約 29% 勝率。換成 Q9s，即使沒有 A，兩張牌都能各自配對，還有同花的機會，估計約有 40% 勝率。把大盲所有會推的牌加進來，這個差別還在。'
    ],chart:chart('UTG+1 開到 2bb，輪到 4bb 大盲時，兩手牌有什麼差別？',()=>[
      ['A7o 遇推',versus(smallNext,'A7o','R4','share')],['Q9s 遇推',versus(smallNext,'Q9s','R4','share')],
      ['A7o 勝率',versus(smallNext,'A7o','R4','eq')],['Q9s 勝率',versus(smallNext,'Q9s','R4','eq')]],
      '前兩列是扣掉你的牌後估計大盲推的比例，後兩列是你對他推的牌單挑到河牌的估計勝率。沒有重建其他人的棄牌。第一桌的 Q9s 極少開池，這裡用它做比較。',['jam','jam',null,null])},
    {title:'實戰忘了 A7o 要開幾次，會差很多嗎？',paragraphs:[
      '第一桌 A7o 開池跟棄牌的獎金 EV 只差約 0.0001。換到第二桌，差距更小。Q9s 在第二桌雖然幾乎都開，開池也只比棄牌多約 0.0002。這種差距很容易受收斂誤差影響。',
      '如果你原本看到大盲只剩 4bb，就打算拿 A7o 推 18bb 讓他決定要不要打光，這才是更該改的地方。第一桌直接推比棄牌少約 1.11 的獎金 EV。你還要經過 22bb 和 24bb 兩家，根本還沒輪到大盲。'
    ],chart:chart('兩桌都只看泡沫前，開到 2bb 比棄牌多多少獎金 EV？',()=>
      ['A7o','Q9s'].flatMap(h=>[
        [h+' · BB 4',gap(next,h,'R2','F')],[h+' · BB 16',gap(nextDeep,h,'R2','F')]]),
      '換桌時，兩手的開池頻率都變了很多，開或不開的獎金 EV 差卻都不到 0.004。',null,ev)},
    {title:'大盲推 16bb，這次反而想拿 A7o',paragraphs:[
      '第二桌，你還是開到 2bb，中間五家棄牌。大盲拿 ATo 改成每次平跟，拿 A2s 到 A5s 卻幾乎每次推到 16bb。你拿 A❤️7☘️，四手同花小 A 各剩三組。對手要是拿 A♠️5♠️，翻牌 A🔷K☘️6❤️，兩家中 A，你靠 7 領先。',
      '從翻前算，你的 A7o 對 A5s 約有 58% 勝率，Q9s 約有 43%。把大盲其他會推的牌放回來，還是 A7o 比較好贏。偏偏這桌你更常開的是 Q9s。'
    ],chart:chart('第二桌，UTG+1 開到 2bb，遇到大盲推 16bb 的機率和攤牌勝率',()=>[
      ['A7o 遇推',versus(deepNext,'A7o','R16','share')],['Q9s 遇推',versus(deepNext,'Q9s','R16','share')],
      ['A7o 勝率',versus(deepNext,'A7o','R16','eq')],['Q9s 勝率',versus(deepNext,'Q9s','R16','eq')]],
      '前兩列估計大盲會推幾次，後兩列才估計你跟注以後的單挑勝率。兩手都只扣掉自己的兩張牌。',['jam','jam',null,null])},
    {title:'只留下兩桌都會推的牌，誰的勝率高？',paragraphs:[
      '先從 16bb 大盲會推的牌裡挑出七手，TT 到 KK、AKs、AKo 和 AQo。這些牌在 4bb 那桌也會推。保留它們在第二桌各自的頻率，連只推約 0.01% 的 TT 也照算。現在 A7o 對這七手約有 27% 勝率，Q9s 約有 31%。',
      '第二桌多了同花小 A，還有 QJs、QTs 等會壓制 Q9s 的牌。把這批只在第二桌推的牌一起算進來，A7o 的勝率才會反超。你要決定開不開，還得考慮五個中間位置和大盲的其他選項。光是大盲平跟的機會，就約有他推的五倍。'
    ],chart:chart('對 16bb 大盲的全下範圍，保留全部或只留兩桌都會推的手牌',()=>
      ['A7o','Q9s'].flatMap(h=>{
        const short=new Set(facing(smallNext,h,'R4').kept.map(a=>a.name));
        const deep=facing(deepNext,h,'R16');
        const added=deep.kept.map(a=>a.name).filter(name=>!short.has(name));
        return [[h+' 全部',versus(deepNext,h,'R16','eq')],[h+' 七手',equityWithout(deep,added)]];
      }),
      '這次只改用哪些牌估算攤牌勝率。跟注要補 14bb，最後底池 33.5bb，只算籌碼需要約 41.8% 勝率。A7o 對整段全下範圍略高於這個數字，但跟輸只剩 2bb。要決定跟不跟，還得看獎金 EV。')},
  ],
};

const deuce={
  id:'bubble-early-deuce',title:'LJ 的 22bb 沒變，A2o 從每次都開變成全部棄牌',
  focus:'A2o',holding:'As2d',tags:[...tags,'LJ','22bb','A2o','A3o','A5o','Q9o'],
  nodeIds:[lj,ljDeep,chipLj,chipLjDeep,smallLj,deepLj],pressurePreset:pressure(2,3),
  focusByNode:{[smallLj]:'A6o',[deepLj]:'A5o'},
  intro:'千人賽剩 152 人。前面兩家都棄牌，你在 LJ 有 22bb，拿 A♠️2🔷。HJ 有 24bb，後面四家分別有 16、12、14、4bb。整桌還沒做決定的人裡，只有 HJ 能讓你出局。',
  question:'換到另一桌，HJ 有 50bb，4bb 的短碼從大盲移到 CO，大盲變成 16bb。能讓你出局的還是只有 HJ，這手 A2o 兩桌都開嗎？',
  feedback:'第一桌每次開到 2bb，第二桌全部棄牌。換成 A5o 兩桌卻都開。第二桌一共少了將近 64 組開到 2bb 的牌，光是 A2o 和 A3o 就少了約 23 組。',
  transfer:'如果只是看到第二桌沒有 A2o，能不能猜 Q9s 和 K8s 會跟 UTG+1 一樣補進來？',
  resolution:'不能。這兩手在第一桌的 LJ 就已經每次都開了。把兩桌 169 種手牌逐手比過，第二桌沒有一手牌開到 2bb 的頻率比第一桌高。',
  rule:'看一手邊緣牌能不能開，除了數還有誰能淘汰你，也要看最後一個能跟注的玩家有多深。你跟大盲打光都不會出局，輸了剩 6bb 和剩 18bb 還是差很多。',
  sections:[
    {title:'只算籌碼，兩桌本來都不開 A2o',paragraphs:[
      '第二桌你還是 LJ 22bb。UTG 和 HJ 對調碼量，現在 UTG 有 24bb，HJ 有 50bb。CO 只剩 4bb，大盲換成 16bb。UTG+1、BTN 和小盲的碼量都沒變。兩桌都只有 HJ 能淘汰你，但你拿 A2o 在第一桌每次都開到 2bb，第二桌卻每次都棄牌。獎金結構相同，別桌的籌碼分布則有差異。',
      '只算 Chip EV，第一桌拿 A2o 開到 2bb 比棄牌少約 0.147bb，第二桌少約 0.207bb。到了泡沫前，第一桌的 A2o 開池比棄牌多約 0.026 的獎金 EV，第二桌仍比棄牌少約 0.005。'
    ],chart:chart('兩桌 LJ 的開池率，包含直接推',()=>[
      ['泡沫前 · BB 4',opens(lj)],['泡沫前 · BB 16',opens(ljDeep)],
      ['Chip EV · BB 4',opens(chipLj)],['Chip EV · BB 16',opens(chipLjDeep)]],
      '兩桌的 LJ 都有 22bb。換桌之後 LJ 開得比較少。只算籌碼，兩桌開池率只差約 1%。泡沫前則相差約 4.8%。','raise')},
    {title:'開池率相差 4.8%，少開了哪些牌？',paragraphs:[
      '把第一桌開到 2bb 的牌照原解的頻率算進來，約有 425.49 組。第二桌約 361.82 組。這次跟 UTG+1 不同。第二桌有些牌開得跟第一桌一樣多，其他牌都減少了。',
      '像 Q9o，第一桌拿到十二種花色搭配，約 78% 開池，第二桌全部棄牌，少約 9.34 組。再看同花的 Q9s，兩桌四組都開。少了 Q9o，你也沒辦法再多開 Q9s。',
      'UTG+1 少開 A7o，還有 Q9s 可以補進來。這次 LJ 的 Q9s、K8s 在第一桌就已經每次都開。逐一對照 169 種手牌，換到第二桌，沒有一手最小加注的頻率更高。'
    ],chart:chart('從第一桌換到第二桌，LJ 開到 2bb 的牌增加和減少各幾組？',()=>[
      ...openingChanges('泡沫前',[lj,ljDeep]),...openingChanges('Chip EV',[chipLj,chipLjDeep])],
      '按每種手牌分開計算。泡沫前新增的組數是零。只算籌碼則有約 20 組增加，所以總量的變化小得多。',null,' 組')},
    {title:'A2o 棄掉以後，往上找到 A4o 就停',paragraphs:[
      'A2o 十二組全部消失，A3o 也只剩約 8% 會開，加起來從 24 組變成不到一組。再往上找，A4o 和 A5o 卻都留在開池範圍裡，兩桌每一次都開。',
      '別以為 A3o 和 A4o 中間有很大的獲利差距。第二桌 A3o 開到 2bb 跟棄牌只差約 0.00007，A4o 也只比棄牌多約 0.003 的獎金 EV。A3o 的極小差距可能有收斂誤差。'
    ],chart:chart('LJ 拿不同花小 A，兩桌各多常開到 2bb？',()=>
      ['A2o','A3o','A4o','A5o'].flatMap(h=>[
        [h+' · BB 4',rate(lj,'R2',h)],[h+' · BB 16',rate(ljDeep,'R2',h)]]),
      '第一桌這四手都每次開池。第二桌拿 A2o 或 A3o 沒有開的時候都棄牌，沒有改推 22bb。','raise')},
    {title:'有 4bb 的大盲，踢腳更好卻會棄牌',paragraphs:[
      '回到第一桌，你開到 2bb，HJ 到小盲四家都棄牌。大盲再跟 1bb 就能看翻牌，拿 A3o、A4o、A5o、A6o 卻全部棄牌。你拿了黑桃 A，每一手還有九組，合計三十六組。',
      '這三十六組都有機會在兩家一起中 A 時靠踢腳贏你。拿 A6o 對你的 A2o，估計攤牌勝率約 59%。換成 A7o，大盲就每次跟注了，A8o 更會推到 4bb。你能打掉比較好的 A，卻打不掉所有比你好的 A。'
    ],chart:chart('LJ 開到 2bb，中間四家棄牌，4bb 大盲拿不同花 Ax 的棄牌率',()=>
      byHand(['A3o','A4o','A5o','A6o','A7o','A8o'],h=>rate(smallLj,'F',h)),
      '這是大盲面對 LJ 整個開池範圍的決定。只有上面的勝率例子才指定 LJ 拿 A2o。','fold')},
    {title:'跟 HJ 單挑，兩桌最多都輸 22bb',paragraphs:[
      '你跟 HJ 打光，第一桌他輸了剩 2bb，第二桌他輸了還有 28bb。你在兩桌都得冒出局風險。換桌以後，真正改變比較多的是 HJ 面對你的風險溢價。',
      '再看你跟大盲。第一桌就算輸掉 4bb，還有 18bb。第二桌跟 16bb 的大盲打光輸了，只剩 6bb。就算知道後面只有 HJ 能淘汰你，也不能把其他四家當成同一種短碼。'
    ],chart:chart('LJ 對大盲、HJ 對 LJ，兩桌的風險溢價怎麼變？',()=>[
      ['LJ 對 BB 4',premium(11600,2,7)],['LJ 對 BB 16',premium(11618,2,7)],
      ['HJ 24 對 LJ',premium(11600,3,2)],['HJ 50 對 LJ',premium(11618,3,2)]],
      '每列都是前面那個位置承擔的風險。第二桌大盲更能傷到你，HJ 跟你打光的代價則變小。這兩個比較都沒有固定其他人的碼量。')},
    {title:'16bb 的大盲拿 A5o，平跟的次數比加注還少',paragraphs:[
      '回到第二桌。你從 LJ 開到 2bb，後面四家棄牌。大盲拿 A5o，有約 8% 平跟，約 22% 加到 5bb，其餘棄牌。三個選項的獎金 EV 相差不到 0.003，可能有收斂誤差。要是改成推 16bb，就比棄牌少約 0.018。',
      '拿 A8o 更值得比較。第一桌他每次推 4bb，第二桌一次也不推 16bb，卻有約 86% 平跟。假設你拿 A♠️2🔷 開池，他能平跟的 A8o 約有九組乘以 85.86%，也就是 7.73 組。這次他拿 A☘️8🔷 跟注，翻牌 A❤️9☘️4🔷，你中了頂對，卻輸給他的踢腳。'
    ],chart:chart('LJ 開到 2bb，16bb 大盲拿不同花 Ax 加到 5bb 的頻率',()=>
      byHand(['A3o','A4o','A5o','A6o','A7o','A8o'],h=>rate(deepLj,'R5',h)),
      'A3o 到 A8o 都沒有直接推。加到 5bb 以後，大盲還有 11bb。第二桌 LJ 的 A2o 原解棄牌，這裡是假設你仍然開池。','raise')},
    {title:'面對 44，A5o 有兩張高牌，A2o 只有一張',paragraphs:[
      '在 LJ 改拿 A5o，對大盲的 A8o 一樣怕踢腳。可是大盲拿 44 推到 16bb，你現在多了一張比 4 大的牌。只跟 44 攤牌，A2o 的勝率約 30%，A5o 則有 45%。對 33 也一樣，勝率從約 31% 變成 46%。',
      '這兩手對子合計約 8.73 組會推，你拿 A2o 或 A5o 都沒擋到。把所有會推的牌算進來，兩手不同花 A 的估計勝率只差約 3%。這能說明換踢腳會改變哪些對局，還不能解釋整個開池決定。'
    ],chart:chart('假設 LJ 開到 2bb，兩手不同花 A 對 16bb 大盲的估計攤牌勝率',()=>
      ['A2o','A5o'].flatMap(h=>[
        [h+' 對平跟',versus(deepLj,h,'C','eq')],[h+' 對全下',versus(deepLj,h,'R16','eq')]]),
      '各列依照大盲的行動分開估算，只扣掉你的兩張底牌。平跟以後兩家仍有籌碼。面對全下，還要另外決定要不要再跟 14bb。')},
  ],
};

const sixes={
  id:'bubble-early-sixes',title:'UTG+1 拿 66，4bb 大盲平跟，怎麼比他直接推還難贏？',
  focus:'66',holding:'6s6h',tags:[...tags,'UTG+1','LJ','18bb','22bb','66','77','88','4bb'],
  nodeIds:[next,smallNext,lj,smallLj,nextDeep,ljDeep,chipNext,chipLj,chipSmallNext,chipSmallLj,deepNext,deepLj],pressurePreset:pressure(1,7),
  focusByNode:{[smallNext]:'77',[smallLj]:'55',[chipSmallNext]:'72o',[chipSmallLj]:'55',[deepNext]:'88',[deepLj]:'88'},
  intro:'千人賽剩 152 人，UTG 棄牌。你在 UTG+1 有 18bb，拿 6♠️6❤️，這次開到 2bb。LJ 到小盲五家都棄牌。大盲只有 4bb，拿 77 會再跟 1bb 看翻牌，還是直接推？',
  question:'假設你跟大盲一定會看到河牌，對他平跟的牌和直接推的牌，66 對哪一邊勝率比較高？',
  feedback:'66 對他直接推的牌估計約有 44% 勝率，對平跟的牌卻只有約 38%。大盲拿 77、88、99 都會平跟。換成你拿 77，兩段範圍的勝率高低就反過來了。',
  transfer:'同一桌改由 22bb 的 LJ 拿 66 開到 2bb，還是大盲平跟時比較難贏嗎？',
  resolution:'這次對平跟範圍的估計勝率超過 50%，對全下範圍約 46%。大盲還是拿 77 到 99 平跟，卻多了 55、A7o、KQo 等牌，這些大過 66 的對子在平跟範圍裡的比例就小了。',
  rule:'有對子開池，想知道對手平跟的牌有多強，先數他會平跟的對子裡面，有幾組比你大、幾組比你小。再回頭看他用哪些高牌直接推。',
  sections:[
    {title:'拿到 66，先看是誰開池',paragraphs:[
      'UTG+1 有 18bb，後面還有 22bb 的 LJ 跟 24bb 的 HJ。這桌只算籌碼，66 每次都開到 2bb。換到泡沫前，約 35% 開到 2bb，其餘棄牌。假設再多一家棄牌，輪到 LJ 拿 66，原解每次都開。',
      '把整桌換成 HJ 有 50bb、CO 有 4bb、大盲有 16bb 的配置。UTG+1 和 LJ 還是各有 18bb 和 22bb。66 在這兩個位置的分別依然明顯。'
    ],chart:chart('兩桌拿到 66，UTG+1 和 LJ 各有多常開到 2bb？',()=>[
      ['BB 4 · UTG+1',rate(next,'R2','66')],['BB 4 · LJ',rate(lj,'R2','66')],
      ['BB 16 · UTG+1',rate(nextDeep,'R2','66')],['BB 16 · LJ',rate(ljDeep,'R2','66')]],
      'UTG+1 開到 2bb 跟棄牌的獎金 EV 兩桌都差不到 0.001，可能有收斂誤差。LJ 兩桌都開，並沒有改成直接推。','raise')},
    {title:'大盲推 4bb，有些牌你很難贏，還有些牌要跟你拚一半',paragraphs:[
      '回到你在 UTG+1 開到 2bb 的這一手。大盲推 4bb，當然會有 AA，還有大部分 TT 到 KK。但他拿 ATo、AJo、AQo、AKo 也每次都推。你拿 66 完全沒有擋到這四十八組不同花 Ax。',
      '你拿 66 對 ATo 大概還有一半的勝率。要是對手換成 77，卻只剩約 18%。而 77 這六組，剛好一組也沒有拿去推。'
    ],chart:chart('UTG+1 拿三手對子，對 4bb 大盲兩種回應的估計攤牌勝率',()=>
      ['66','77','88'].flatMap(h=>[
        [h+' 對平跟',versus(smallNext,h,'C','eq')],[h+' 對全下',versus(smallNext,h,'R4','eq')]]),
      '對大盲推的牌，66 到 88 的勝率相差不到 1%。對平跟的牌卻從約 38% 變成 56%。這裡先假設兩家一路看到河牌。')},
    {title:'平跟的牌裡面，接近四成是 77 到 99',paragraphs:[
      '扣掉你手上的 66，大盲約有 45.68 組平跟。77、88、99 各六組，共十八組。你拿 77 呢？現在大盲的 77 剩一組，你原本擋住的 66 恢復成六組。你對這六組 66 的勝率超過八成。',
      '再做一次比較。你仍然拿 66，只把 77 到 99 從大盲平跟的範圍拿掉，其他牌照原本頻率保留。對剩下這批牌，你的勝率就回到五成左右。'
    ],chart:chart('你拿 66，保留或拿掉大盲平跟的 77、88、99，估計勝率差多少？',()=>
      [[smallNext,'UTG+1'],[smallLj,'LJ']].flatMap(([id,seat])=>[
        [seat+' 原範圍',versus(id,'66','C','eq')],
        [seat+' 去掉三手',equityWithout(facing(id,'66','C'),['77','88','99'])]]),
      '第二組改成 LJ 開池。兩個位置都扣掉十八組大對子，但它們在大盲面對 LJ 的平跟範圍裡面佔比小得多。')},
    {title:'換成 LJ 開到 2bb，55 開始跟注',paragraphs:[
      '大盲拿 55 面對 UTG+1 的 2bb 每次棄牌，面對 LJ 的 2bb 卻每次跟注。你坐 LJ 拿 66，現在多了六組被你壓制的對子願意跟。再看 A7o，也是從每次棄牌改成每次平跟。',
      '現在扣掉你的 66，大盲約有一百組平跟。77 到 99 同樣十八組，比例卻降到約 18%。大盲面對的開池範圍也變寬了。這桌 UTG+1 約開 21%，LJ 約開 32%。'
    ],chart:chart('同樣是 4bb 大盲，對手開到 2bb 以後有多常平跟？',()=>
      ['55','A7o','KQo'].flatMap(h=>[
        [h+' 對 UTG+1',rate(smallNext,'C',h)],[h+' 對 LJ',rate(smallLj,'C',h)]]),
      'KQo 面對 LJ，剩下約 1.36% 直接推。拿 66 比較兩種平跟範圍時，估計沒有重建其他人的棄牌。','call')},
    {title:'大盲推的時候比較好贏，你要不要自己先推？',paragraphs:[
      '大盲平跟，底池 5.5bb，他還有 2bb，翻後你有位置。大盲直接推，你再補 2bb，最後底池 9.5bb。兩個情境後面還有多少籌碼可以打，跟對方手裡有哪些牌，同樣會影響你的結果。',
      '再往前一步，你準備開池時，還不知道中間幾家會不會棄牌。拿 66 在 UTG+1 推 18bb，比棄牌少約 0.832 的獎金 EV。換到 LJ 推 22bb，也比棄牌少約 0.355。不能因為有機會跟 4bb 的大盲打光，就先把整手籌碼都推進去。'
    ],chart:chart('大盲只有 4bb，兩個位置拿 66 開池比棄牌多多少獎金 EV？',()=>[
      ['UTG+1 · 2bb',gap(next,'66','R2','F')],['UTG+1 推',gap(next,'66','R18','F')],
      ['LJ · 2bb',gap(lj,'66','R2','F')],['LJ 推',gap(lj,'66','R22','F')]],
      '整桌行動都還沒發生時，只看最後一家的攤牌勝率，沒辦法回答你該不該開池。',null,ev)},
    {title:'只算籌碼，連 72o 都願意多跟 1bb',paragraphs:[
      '把大盲留在 4bb，這次只看 Chip EV。面對 UTG+1 開到 2bb，他拿 22 到 55 都平跟，光是比你小的對子就有二十四組。再看那十二組 72o，平跟只比棄牌多約 0.004bb，也全部跟了。你拿 66 對 72o，攤牌勝率約 72%。',
      '扣掉你的 66，這次大盲會平跟的牌超過一千組。剛才的 77 到 99 仍然每次平跟，十八組在裡面卻連 2% 都不到。現在不管你是 UTG+1 還是 LJ，拿 66 對大盲平跟的牌都比對他推的牌好贏。'
    ],chart:chart('只算 Chip EV，拿 66 開到 2bb，對 4bb 大盲兩種回應的估計攤牌勝率',()=>
      [[chipSmallNext,'UTG+1'],[chipSmallLj,'LJ']].flatMap(([id,seat])=>[
        [seat+' 對平跟',versus(id,'66','C','eq')],[seat+' 對全下',versus(id,'66','RAI','eq')]]),
      '兩個位置都用各自的 Chip EV 開池範圍和大盲回應。大盲有同樣的價格，到了泡沫前，72o 和 22 到 44 面對這兩家都會棄牌。')},
    {title:'換到大盲有 16bb 那桌，先看 88 跟 99 放在哪裡',paragraphs:[
      '回到泡沫前，你在 UTG+1 開到 2bb，這次大盲有 16bb。77 到 99 仍然全部平跟。扣掉你的 66，他約有 324 組平跟，這十八組只佔約 5.6%。你對平跟的牌約有 56% 勝率，已經比對他推的牌高。',
      '改由 LJ 開到 2bb，大盲卻把 88 和 99 幾乎全拿去推。注意他有第三種繼續的方式。AA 在這兩個例子都不推，對 UTG+1 每次加到 6bb，對 LJ 則每次加到 5bb。你拿 66，碰到這個較小的再加注，勝率反而比碰到全下更低。'
    ],chart:chart('在兩個位置拿 66，分別對 16bb 大盲三種回應的估計攤牌勝率',()=>
      [[deepNext,'UTG+1',6],[deepLj,'LJ',5]].flatMap(([id,seat,size])=>[
        [seat+' 對平跟',versus(id,'66','C','eq')],[seat+' 對 '+size+'bb',versus(id,'66','R'+size,'eq')],
        [seat+' 對全下',versus(id,'66','R16','eq')]]),
      '各自用大盲面對這個位置的實際範圍，只扣你的 66。面對較小的再加注，跟注或再推的結果還取決於後續行動。')},
  ],
};

const eight={
  id:'bubble-early-eight',title:'HJ 有 50bb，為什麼拿 87s 推 16bb？',
  focus:'87s',holding:'8h7h',tags:[...tags,'HJ','24bb','50bb','87s','54s','同花連張','open jam'],
  nodeIds:[hj50,hj,chipHj50,chipHj,smallHj,jamHj,deepHj,deepJamHj],pressurePreset:pressure(3,7,'t11618'),
  focusByNode:{[smallHj]:'JTo',[jamHj]:'JTo',[deepHj]:'44',[deepJamHj]:'44'},
  intro:'千人賽剩 152 人，前面三家都棄牌。你在 HJ 有 50bb，拿 8❤️7❤️，後面的 CO、BTN、小盲、大盲依序有 4、12、14、16bb。你把籌碼推到 16bb，後面每個人都只能選擇跟注全下或棄牌。',
  question:'換到另一桌，自己有 24bb，CO 跟大盲交換籌碼。後面最深的玩家仍然只有 16bb。拿 87s 還要直接推嗎？',
  feedback:'這次改成每次開到 2bb。兩桌的 HJ 都能讓後面四家出局，但你輸掉一個 16bb 的全下，第一桌還有 34bb，第二桌只剩 8bb。坐在大盲的人也從 16bb 換成 4bb。',
  transfer:'如果把兩桌的獎金壓力都拿掉，難道 87s 也是一桌開到 2bb，另一桌直接推？',
  resolution:'只看 Chip EV，兩桌的 87s 都棄牌。拿 50bb 的 HJ 來說，開到 2bb 比棄牌少約 0.064bb，直接推少約 0.245bb。同一桌改看剩 152 人的獎金 EV，推才會勝過棄牌。這兩種算法的差異，還不能告訴你從剩幾人開始改推。',
  rule:'後面最深的玩家決定你最多能輸多少，座位決定他已經放了多少盲注。兩桌最大有效籌碼相同，先看這個人坐 CO 還是坐大盲。',
  sections:[
    {title:'不只 87s，50bb 的 HJ 連 T2s 都開',paragraphs:[
      '這桌 UTG 有 24bb，UTG+1 有 18bb，LJ 有 22bb，輪到你時他們已經棄牌。你能開將近六成三的牌。T2s、Q6o、T7o 都開到 2bb。換到 UTG 50bb、HJ 24bb、大盲 4bb、CO 16bb 的那桌，這三手都會棄牌。',
      '先別把差別都算成自己多了 26bb。這兩個例子裡，其他 144 人的籌碼分布也有差異。只算 Chip EV，兩桌 HJ 的開池率反而幾乎一樣，都在四分之一左右。'
    ],chart:chart('兩桌 HJ 的開池率，含開到 2bb 和直接推',()=>[
      ['泡沫前 · 24bb',opens(hj)],['泡沫前 · 50bb',opens(hj50)],
      ['Chip EV · 24bb',opens(chipHj)],['Chip EV · 50bb',opens(chipHj50)]],
      '兩桌後面都剩四家，籌碼也都是 4、12、14、16bb。50bb 的 HJ 後面是 CO 最短，24bb 的 HJ 後面是大盲最短。','raise')},
    {title:'只看籌碼，總數差不多，推牌的次數卻差很多',paragraphs:[
      '拿 24bb 的那桌，對手裡面最多的是 16bb 的 CO。你開到 2bb，CO 要跟 2bb，後面還有三家。換到 50bb 的那桌，16bb 在大盲。假如前面三家棄牌，他只要再跟 1bb 就能看翻牌。',
      '你若推到 16bb，這兩個座位跟注的價格也不一樣。假設只剩 CO 跟，他得跟 16bb 爭取最後的 34.5bb。換成只有大盲跟，他補 15bb，最後底池 33.5bb。',
      '只看 Chip EV，兩桌 HJ 的 87s 原本都棄牌。拿 50bb 那桌來說，開到 2bb 比棄牌少約 0.064bb，推到 16bb 少約 0.245bb。剩 152 人的 ICM 解才看得到這手直接推。只比較這兩份解，還不能判斷從剩幾人開始調整。'
    ],chart:chart('輪到 HJ 時，全部手牌裡有多少直接推到 16bb？',()=>[
      ['泡沫前 · 24bb',rate(hj,'R16')],['泡沫前 · 50bb',rate(hj50,'R16')],
      ['Chip EV · 24bb',rate(chipHj,'R16')],['Chip EV · 50bb',rate(chipHj50,'R16')]],
      '就算只看籌碼，推的頻率已經從約 2% 增至約 11%。輪到誰用什麼價格防守，也會影響開池尺寸。','jam')},
    {title:'從 87s 往下找，還有幾手跟著換尺寸？',paragraphs:[
      '回到泡沫前，HJ 有 24bb 的時候，87s 和 76s 都每次開到 2bb，65s 約八成開池，54s 卻只剩不到三成。這四手一次也不會直接推。',
      '你有 50bb 的時候，這十六組同花連張全部拿去直接推。54s 最值得注意。這手在 24bb 的那桌，開到 2bb 跟棄牌的獎金 EV 只差約 0.0002，可能有收斂誤差。現在直接推比棄牌多約 0.059。'
    ],chart:chart('兩桌 HJ 拿到各手同花連張後，推到 16bb 的頻率',()=>
      ['87s','76s','65s','54s'].flatMap(h=>[
        [h+' · 24bb',rate(hj,'R16',h)],[h+' · 50bb',rate(hj50,'R16',h)]]),
      '24bb 的四列都是零，卻不能把它們全當成棄牌。87s 和 76s 還會每次開到 2bb。','jam')},
    {title:'在 24bb 那桌拿 87s，推了會虧嗎？',paragraphs:[
      '拿 87s 推 16bb，獎金 EV 還比棄牌多約 0.003。原解沒推，是因為開到 2bb 的結果更好。要是你已經知道不該棄掉 87s，兩個尺寸選錯一次，相差約 0.01。',
      '換到 50bb 那桌，開到 2bb 仍然比棄牌好，直接推則比開到 2bb 再多約 0.031。兩桌的 HJ 都會玩這手牌，差別在開到 2bb 和直接推哪個更划算。'
    ],chart:chart('泡沫前 HJ 拿 87s，開到 2bb 或推到 16bb 比棄牌多多少獎金 EV？',()=>[
      ['24bb 開到 2',gap(hj,'87s','R2','F')],['24bb 直接推',gap(hj,'87s','R16','F')],
      ['50bb 開到 2',gap(hj50,'87s','R2','F')],['50bb 直接推',gap(hj50,'87s','R16','F')]],
      '四列都是正值。每桌都要比較兩個開池尺寸，才能看出哪一個更好。',null,ev)},
    {title:'大盲只有 4bb，推了也打不掉他的 44',paragraphs:[
      '在你有 24bb 的那桌，假設 CO、BTN、小盲都棄牌。大盲拿 44 面對 2bb 會跟注，面對全下也跟注。換成 JTo 或 QJo，這兩手願意跟到 2bb，全下卻都棄牌。',
      '拿 87s 對 JTo 或 QJo，單挑攤牌勝率都只有約 39%。你能打掉兩手比自己更有勝算的牌，原解卻仍選開到 2bb。因為你在 HJ 做決定時，還得算進 16bb 的 CO 和另外兩家，不能只看大盲這幾手。'
    ],chart:chart('HJ 有 24bb，拿 87s 對 4bb 大盲各段範圍的估計攤牌勝率',()=>[
      ['大盲跟注全下',versus(jamHj,'87s','C','eq')],['大盲跟 2bb',versus(smallHj,'87s','C','eq')],
      ['大盲推 4bb',versus(smallHj,'87s','R4','eq')]],
      '這裡用 HJ 的 87s 對照大盲在兩個尺寸下的回應，沒有重建其他人的棄牌。原解在這桌拿 87s 不推，第一列只供比較。')},
    {title:'換到你有 50bb 那桌，44 能先推，卻不能跟注全下',paragraphs:[
      '假設你在 HJ 把 8❤️7❤️ 改成開到 2bb，後面三家都棄牌。大盲拿 44，每次都推到 16bb。這時你想跟，還要再補 14bb。你若一開始就推，大盲的 44 卻每一次都棄牌。',
      '你沒擋到任何一組 44。這六組要是跟你攤牌，平均約有 49% 勝率。你先推，除了能打掉這手對子，還能打掉十二組 JTo 和十二組 QJo。這兩手對 87s 都有約六成勝率。'
    ],chart:chart('16bb 大盲遇到 HJ 開到 2bb 會多常推，遇到 HJ 推又會多常跟注？',()=>
      ['44','66','77'].flatMap(h=>[
        [h+' 主動推',rate(deepHj,'R16',h)],[h+' 跟注全下',rate(deepJamHj,'C',h)]]),
      '同一手 66，有約 22% 會主動推，面對全下卻全部棄牌。77 每次跟注全下，反而有約 23% 只跟到 2bb。',['jam','call','jam','call','jam','call'])},
    {title:'你的 8 跟 7 各擋掉三組能跟注的對子',paragraphs:[
      '你推到 16bb，大盲拿 77 和 88 都跟。因為你手上各有一張，這兩手各從六組減到三組。留在對手手裡的三組 88 尤其棘手。你就算翻出一張 8，對方也會中暗三條。對 88 攤牌，你的勝率約 18%，對 77 則有約 39%。',
      '你用 87s 直接推，輪到大盲時估計他約 11% 會跟，跟了你剩約 34% 勝率。假如改開到 2bb，估計他有約 42% 平跟，加到 5bb 或推到 16bb 合計約 14%。你先推能讓他棄掉更多牌，代價是被跟注時更難贏。'
    ],chart:chart('HJ 有 50bb，拿 87s 對 16bb 大盲各段範圍的估計攤牌勝率',()=>[
      ['大盲跟 2bb',versus(deepHj,'87s','C','eq')],['加到 5bb',versus(deepHj,'87s','R5','eq')],
      ['推 16bb',versus(deepHj,'87s','R16','eq')],['跟注全下',versus(deepJamHj,'87s','C','eq')]],
      '前三列假設你開到 2bb，最後一列才是原解拿 87s 直接推的走法。都只估兩家一路看到河牌，沒有重建其他人的棄牌。')},
  ],
};

const queen={
  id:'bubble-early-queen',title:'HJ 推得更多，為什麼 KQs 改開 2bb，Q2s 卻拿去推？',
  focus:'KQs',holding:'KsQs',tags:[...tags,'HJ','24bb','50bb','KQs','KQo','Q2s','open jam'],
  nodeIds:[hj,hj50,chipHj,chipHj50,smallHj,jamHj,deepHj,deepJamHj],pressurePreset:pressure(3,7),
  focusByNode:{[smallHj]:'QJo',[jamHj]:'QJo',[deepHj]:'KJo',[deepJamHj]:'KJo'},
  intro:'千人賽剩 152 人。前面三家都棄牌。你在 HJ 有 24bb，拿 K♠️Q♠️，CO 有 16bb、BTN 有 12bb、小盲有 14bb、大盲只剩 4bb。這手原解幾乎每次都推到 16bb。',
  question:'換到另一桌，你有 50bb，CO 和大盲對調碼量，還是最多推到 16bb。全下的頻率從約 13% 增加到 22%，KQs 還在裡面嗎？',
  feedback:'KQs 四組全改成開到 2bb，倒是 Q2s 四組都拿去推了。換成 KQo 就不一樣，兩桌都每次推到 16bb。',
  transfer:'如果只想記得一件事，拿 50bb 的時候乾脆把 KQs 和 KQo 都拿去推，改錯這一手的代價大嗎？',
  resolution:'KQs 推仍然有正的獎金 EV，只比開到 2bb 少約 0.008。比較要小心的是回到 24bb 那桌，還繼續拿 Q2s 推，會比開到 2bb 少約 0.047。',
  rule:'看到全下範圍變寬，別只往下加弱牌。把原本常推的 suited broadway 拿出來，看看現在用另一個尺寸還能不能向弱牌拿價值。',
  sections:[
    {title:'同花和不同花的 KQ，只有四組換了尺寸',paragraphs:[
      '第一桌，你有 24bb，十六組 KQ 幾乎每次都推。換到第二桌，UTG 和 HJ 對調碼量，你有 50bb。CO 和大盲也換了，現在 CO 有 4bb，大盲有 16bb。你最多一樣能推到 16bb，但這次四組同花 KQ 都開到 2bb，十二組不同花 KQ 仍然直接推。假如只說 KQ 約四分之三直接推，就會漏掉這個差別。',
      '往下看同花 Qx，QJs 每一桌都推。Q2s 到 Q7s 在第一桌都開到 2bb，第二桌卻全部拿去推。光是這六手同花 Qx 就多出二十四組。'
    ],chart:chart('兩桌 HJ 拿到這些牌，各有多常推到 16bb？',()=>
      ['KQs','KQo','Q2s','QJs'].flatMap(h=>[
        [h+' · 24bb',rate(hj,'R16',h)],[h+' · 50bb',rate(hj50,'R16',h)]]),
      '這四手都不會棄牌。推得少，就代表開到 2bb 的次數更多。','jam')},
    {title:'KQs 的策略很不一樣，兩個選項卻很接近',paragraphs:[
      '把差距換成獎金 EV。第一桌拿 KQs 推比開到 2bb 多約 0.010，第二桌反過來少約 0.008。KQo 兩桌都推，第二桌卻只比開到 2bb 多約 0.005。',
      '這時如果你正打算先簡化幾個尺寸，值得花時間的是另一端。第一桌的 Q2s 開到 2bb 還比棄牌多約 0.007，直接推卻比棄牌少約 0.040。兩個尺寸連能不能獲利都不同。'
    ],chart:chart('兩桌 HJ 拿相同的牌，推到 16bb 比開到 2bb 多多少獎金 EV？',()=>
      ['KQs','KQo','Q2s'].flatMap(h=>[
        [h+' · 24bb',gap(hj,h,'R16','R2')],[h+' · 50bb',gap(hj50,h,'R16','R2')]]),
      '只看頻率，KQs 和 Q2s 都像是整手牌換尺寸。第一桌改錯尺寸，Q2s 的代價是 KQs 的四倍多。',null,ev)},
    {title:'全下範圍多了約一百二十七組，裡面也有減少的牌',paragraphs:[
      '第一桌 HJ 推到 16bb 的牌約 169.76 組，第二桌約 296.84 組。逐手算，增加的牌有約 139.82 組，另外減少約 12.73 組。KQs 就在減少的那一邊。',
      '另一手是 A8s。第一桌四組都推，第二桌只推約 11%，剩下開到 2bb。66 原本六組都推，換桌後也只有約 2.83 組推。你很難只用「本來從哪一手推，現在往下推到哪一手」來記這個變化。',
      '把兩桌最容易混淆的牌放在一起看。HJ 有 50bb，KQs 和 KQo 都用全下，KQs 比開到 2bb 少約 0.008 GTOW EV。換到 24bb 那桌，Q2s 如果還沿用全下，卻會比開到 2bb 少約 0.047。實戰先分清楚哪一桌的弱同花 Q 可以推，影響更大。'
    ],chart:chart('從 HJ 有 24bb 換到 50bb，全下的牌增加和減少各幾組？',()=>{
      const {added,lost}=actionOverlap(nodes[hj],nodes[hj50],'jam');
      return [['增加',+added.toFixed(2)],['減少',+lost.toFixed(2)]];
    },'先比較同一種牌在兩桌各推幾組，再把增加跟減少的部分分開加總。這裡只算直接推，沒有加進開到 2bb 的牌。',null,' 組')},
    {title:'大盲只剩 4bb，拿 KJo 和 KTo 都願意跟注全下',paragraphs:[
      '回到第一桌，你推到 16bb，CO 到小盲三家都棄牌。你拿 K♠️Q♠️，大盲還有九組 KJo 和九組 KTo，這十八組每次都跟注。兩家一起中 K，你的踢腳比較大。拿 KQs 對這兩手，攤牌勝率都在 75% 左右。',
      '如果你改拿 Q♠️2♠️，KJo 和 KTo 各有十二組。對手現在跟得更多，你卻不會想遇到他。對這兩手牌，Q2s 的勝率都只剩約 37%。'
    ],chart:chart('4bb 大盲跟注全下以後，HJ 對他的跟注範圍有多少估計勝率？',()=>
      byHand(['KQs','KQo','Q2s'],h=>versus(jamHj,h,'C','eq')),
      '各自扣掉你拿走的兩張牌，沒有重建其他人的棄牌。Q2s 是拿來做對照，第一桌實際上不會拿它直接推。')},
    {title:'KQs 也有不想打掉的 QJo',paragraphs:[
      '換成大盲拿 QJo，面對你的全下，每次都棄牌。假設你開到 2bb，這手卻願意補 1bb 看翻牌。對 KQs 而言，這是原本有機會靠踢腳多拿價值的一手牌。對 Q2s 而言，兩家同時中 Q，反倒是你要擔心踢腳。',
      '再看 KJo。它面對全下願意跟，面對 2bb 乾脆自己推到 4bb。你拿 KQs，兩個尺寸都有機會跟 KJo 打光。即使只看這一家，開到 2bb 和直接推都各有好處，還要把另外三家願意跟你打多大的底池一起算。'
    ],chart:chart('HJ 有 24bb，大盲拿到 QJo 和 KJo，分別多常跟注？',()=>[
      ['QJo 跟注全下',rate(jamHj,'C','QJo')],['QJo 跟 2bb',rate(smallHj,'C','QJo')],
      ['KJo 跟注全下',rate(jamHj,'C','KJo')],['KJo 跟 2bb',rate(smallHj,'C','KJo')]],
      '最後一列是零，因為 KJo 每次都推到 4bb。只看平跟比例，很容易把它誤認成棄牌。','call')},
    {title:'只算籌碼，KQs 和 KQo 也分開打嗎？',paragraphs:[
      '看第二桌的 Chip EV。你有 50bb，KQs 每次開到 2bb，比推多約 0.020bb。KQo 每次推，比開到 2bb 多約 0.050bb。同花和不同花剛好各用一個尺寸，光看籌碼就有這個差別。',
      'Q2s 卻不一樣。第二桌開到 2bb 比棄牌少約 0.232bb，推到 16bb 比棄牌少約 0.682bb。只算籌碼，這手無論如何都不值得開池。回到泡沫前，想知道直接推的好處，就得看原本會跟到 2bb 的牌裡面，有哪些會被全下打掉。'
    ],chart:chart('兩桌只看 Chip EV，HJ 拿這三手牌有多常推 16bb？',()=>
      ['KQs','KQo','Q2s'].flatMap(h=>[
        [h+' · 24bb',rate(chipHj,'R16',h)],[h+' · 50bb',rate(chipHj50,'R16',h)]]),
      'KQs 的零代表兩桌都開到 2bb，Q2s 的零代表兩桌都棄牌。第一桌 KQo 偶爾推，跟開到 2bb 的差距只有約 0.001bb。','jam')},
    {title:'大盲有 16bb，你希望他留下哪二十七組牌？',paragraphs:[
      '回到泡沫前。你有 50bb，假設 CO、BTN 和小盲都棄牌。第二桌大盲的 KJo、KTo、QJo 每次都跟到 2bb，面對全下卻都棄牌。你拿 K♠️Q♠️，對方每手還有九組，合計二十七組。只跟這三手比，你對每一手都有約 75% 勝率。',
      '你換成 Q♠️2♠️，對方的 KJo、KTo 恢復成各十二組，QJo 還是九組。你對兩手 Kx 的勝率都只有約 37%，對 QJo 更只剩約 30%。同樣能打掉 QJo，拿 KQs 少了一手能靠踢腳拿價值的牌，拿 Q2s 卻打掉一手踢腳比你好的牌。',
      '那為什麼 KQo 還是推？它跟 KQs 一樣也有二十七組想留下來。只看這三手解釋不了這個差異。實戰先分清楚對手哪些牌願意跟，再記得 KQo 在這桌推比開到 2bb 只多約 0.005 的獎金 EV。'
    ],chart:chart('HJ 有 50bb，對 16bb 大盲兩種跟注範圍的估計攤牌勝率',()=>
      ['KQs','KQo','Q2s'].flatMap(h=>[
        [h+' · BB 平跟',versus(deepHj,h,'C','eq')],[h+' · BB 跟注全下',versus(deepJamHj,h,'C','eq')]]),
      '這次算進大盲所有會跟的牌，扣掉你自己的兩張底牌。兩個尺寸都拿來比較。大盲只跟到 2bb 時，還有 14bb 能打。')},
  ],
};

const aceJack={
  id:'bubble-early-ajo',title:'UTG 推 24bb，HJ 拿 AQo 全部棄牌，AJo 還能跟？',
  focus:'AJo',holding:'AhJd',tags:[...tags,'HJ','UTG','24bb','AJo','AQo','KJs','跟注全下'],
  nodeIds:[hjJam,utg,jamUtg,hjTwo],pressurePreset:pressure(3,0),
  focusByNode:{[utg]:'KJs',[jamUtg]:'AQo',[hjTwo]:'AQo'},
  intro:'千人賽剩 152 人。UTG 有 50bb，直接推到 24bb。UTG+1 跟 LJ 棄牌，你在 HJ 拿 A❤️J🔷，正好有 24bb。後面還有 CO 的 16bb、BTN 的 12bb、小盲的 14bb 和大盲的 4bb。',
  question:'你覺得 AJo 不夠強，想等到至少 AQo 才跟注。對上這個 UTG 的全下範圍，踢腳從 J 升到 Q 真的比較好嗎？',
  feedback:'這一桌恰好反過來。AQo 每次棄牌，AJo 反而有約 29% 跟注。先別急著拿 AJo 跟人家打光。看清楚 UTG 推的那二十組牌裡面，有多少是 KJs 和 QJs。',
  transfer:'如果對手把 KJs 和 QJs 都留在 2bb，只拿原本其他會推的牌直接推，AJo 對他的勝率還比 AQo 高嗎？',
  resolution:'拿掉這八組再扣掉你自己的底牌，AJo 估計剩約 56% 勝率，AQo 約 58%。原本的高低順序消失了。這個例子只調整對手的牌，沒有重新求解你的跟注策略。',
  rule:'遇到一手踢腳比較小的牌反而常跟，找對方推的牌裡，有哪些跟它一起中對時會被它壓制。再看打錯一次會少多少 EV，才知道值不值得照著混合。',
  sections:[
    {title:'拿 24bb 跟注，輸了就出局',paragraphs:[
      '底池 26.5bb。假設你跟注，後面四家都棄牌，最後底池 50.5bb。只算籌碼，需要約 47.5% 勝率。這次棄牌能把 24bb 全留下來，跟輸卻會直接出局，UTG 輸給你還有 26bb。',
      '看解庫，HJ 總共只跟約 4.86%。AKo 每次跟，AQo 全部棄牌，到 AJo 卻又有約 29% 跟注。這三手都是不同花的大 A，先把同花的牌留在旁邊。'
    ],chart:chart('HJ 面對 UTG 推到 24bb，拿這些牌會多常跟注？',()=>
      byHand(['AJo','AQo','AKo','AJs','AQs'],h=>rate(hjJam,'C',h)),
      'AJo 十二組大約有 3.5 組跟注。換成同花的 AJ 和 AQ 就都跟。','call')},
    {title:'翻到一張 J，跟誰一起中對？',paragraphs:[
      '假設 UTG 拿 K♠️J♠️，翻牌 J☘️8🔷3❤️。你拿 A❤️J🔷，兩家都中頂對，你靠 A 踢腳領先。把方塊 J 換成方塊 Q，你還有兩張高牌可以等，現在卻是對方的頂對領先。',
      '再把對手換成 Q♠️J♠️。現在 AJo 跟對方一起中 J 會領先，AQo 跟對方一起中 Q 也會領先。兩手都有機會靠踢腳拿下底池，翻前勝率就接近多了。'
    ],chart:chart('從翻前開始算，HJ 拿 AJo 和 AQo 對 UTG 兩手 suited broadway 的估計勝率',()=>[
      duel('AJo','KJs'),duel('AQo','KJs'),duel('AJo','QJs'),duel('AQo','QJs')],
      '對 KJs，AJo 的優勢約 11%。對 QJs，兩手勝率都接近 69%。這裡平均各種不衝突的花色搭配。')},
    {title:'拿 AJo 自己也擋掉一組 KJs',paragraphs:[
      'UTG 推到 24bb 的牌裡面，KJs、QJs 原本各四組。扣掉你的方塊 J，各剩三組。你拿 AQo，KJs 則還有四組，QJs 剩三組。剛才的勝率不能直接拿來平均，還要看每種對局有多常出現。',
      '把 UTG 所有會推的牌照頻率放回去。扣掉 AJo 後約有 17.11 組，扣掉 AQo 則有約 17.65 組。兩手的單挑勝率已經很接近，AJo 仍然多約 0.7%。'
    ],chart:chart('保留或拿掉 UTG 的 KJs、QJs，HJ 各自的估計勝率',()=>[
      ['AJo 原範圍',versus(utg,'AJo','R24','eq')],['AQo 原範圍',versus(utg,'AQo','R24','eq')],
      ...['AJo','AQo'].map(h=>[h+' 去掉兩手',equityWithout(facing(utg,h,'R24'),['KJs','QJs'])])],
      '只估兩家攤牌，沒有重建 UTG+1 和 LJ 的棄牌。去掉兩手的試算沿用其他牌原本的全下頻率。')},
    {title:'AJo 有時跟注，就一定比棄牌好嗎？',paragraphs:[
      'AJo 跟注的獎金 EV 反而比棄牌少約 0.012，卻還有約三成跟注。這種混合牌可能有收斂誤差。不想記這個頻率，先把 AJo 棄掉。拿 AQo 去跟注，卻會比棄牌少約 0.197。',
      '把兩手都換成同花。AJs 和 AQs 面對這次全下都每次跟注，但 AJs 跟注比棄牌多約 0.438，AQs 只多約 0.276。換成同花以後，跟注更有利的還是拿 J 的那一手。'
    ],chart:chart('HJ 拿這些大 A 跟注，比棄牌多多少獎金 EV？',()=>
      byHand(['AJo','AQo','AKo','AJs','AQs'],h=>gap(hjJam,h,'C','F')),
      '這裡的 EV 已考慮其他玩家。前一張圖的單挑勝率只幫你理解對局，不能代替這張圖的獎金 EV。',null,ev)},
    {title:'如果你只剩 4bb，還要在 AJo 和 AQo 中間選嗎？',paragraphs:[
      '現在改坐大盲。UTG 還是推到 24bb，這次中間六家都棄牌。你跟注只要再放 3bb，UTG 多放的 20bb 退回去。最後底池 9.5bb，光看籌碼需要約 31.6% 勝率。',
      '大盲輸了也會出局，但他跟 HJ 面對的價格不同，也不必擔心後面還有人跟注。再看他面對 UTG 的同一段全下範圍，AJo 和 AQo 都願意跟。'
    ],chart:chart('UTG 推到 24bb，HJ 與大盲分別拿兩手不同花 Ax 跟注的頻率',()=>
      ['AJo','AQo'].flatMap(h=>[
        [h+' · HJ',rate(hjJam,'C',h)],[h+' · BB',rate(jamUtg,'C',h)]]),
      'HJ 是 UTG+1 和 LJ 棄牌後做決定。大盲這兩列則是其他六家都棄牌，輪到他最後一個決定。','call')},
    {title:'UTG 改開到 2bb，換成 AQo 的勝率比較高',paragraphs:[
      '再回到 HJ，這次 UTG 開到 2bb，UTG+1 和 LJ 棄牌。剛才讓 AJo 多贏一些的 KJs 和 QJs 都不在這個尺寸裡。你現在會遇到 KQo 和 Q9o。假如翻牌一張 Q，拿 AQo 還能靠踢腳贏過這兩手牌。',
      '用整段開到 2bb 的牌估算，AJo 約有 59% 勝率，AQo 約有 62%。這回確實比較想拿 AQo。要是你決定自己再推，UTG 還能棄牌，這組勝率不能直接當作你被跟注以後的結果。'
    ],chart:chart('只跟 UTG 單挑到河牌，AJo 和 AQo 對他的兩個開池尺寸各有多少勝率？',()=>[
      ['AJo 對 2bb',versus(utg,'AJo','R2','eq')],['AQo 對 2bb',versus(utg,'AQo','R2','eq')],
      ['AJo 對全下',versus(utg,'AJo','R24','eq')],['AQo 對全下',versus(utg,'AQo','R24','eq')]],
      '兩個尺寸各用原來的整段範圍，沒有移除任何牌型。只扣掉你拿走的兩張牌。')},
    {title:'同樣是拿 AQo 打 24bb，這次是你主動推',paragraphs:[
      '面對 2bb，HJ 拿 AQo 約 55% 推到 24bb，另外約 39% 加到 5bb，少數平跟。三個行動的獎金 EV 相差不到 0.001，可能受收斂誤差影響。你想少記幾個打法，可以先記住 AQo 還有加到 5bb 的選項。',
      '拿 AJo，直接推就比棄牌少約 0.041，原解平跟或加到 5bb。這也是為什麼「AJo 偶爾跟，AQo 卻不跟」一定得連前半句一起記。要先看到這一桌 UTG 推到 24bb，才輪得到你做那個跟注決定。'
    ],chart:chart('UTG 只開到 2bb，HJ 的 AJo 和 AQo 各怎麼入池？',()=>
      ['AJo','AQo'].flatMap(h=>[
        [h+' 平跟',rate(hjTwo,'C',h)],[h+' 加到 5',rate(hjTwo,'R5',h)],[h+' 推',rate(hjTwo,'R24',h)]]),
      '這次 HJ 兩手都不棄牌。能主動再推的 AQo，面對同一桌 UTG 先推卻一組都不跟。',['call','raise','jam','call','raise','jam'])},
  ],
};

export const bubbleEarly=[aces,jack,aceJack,switched,deuce,sixes,eight,queen];
