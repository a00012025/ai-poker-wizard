import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {threeWayAllIn} from '../../runout.js';
import {rate} from '../../third-weights.js';
import {percent,versus,shareOf} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {conditionalReply,raiseCallShares} from './joint-folds.js';

const openers=['CO-R7.1-UTG+1','SB-R7.1-UTG+1','BB-R8.1-UTG'].map(t=>'sq25-'+t);
const seats=['CO','小盲','大盲'];
const before=openers.map(k=>nodes[k].parent);
const sizes=['R7.1','R7.1','R8.1'];
const againstOpen=openers.map(k=>k+'-RAI-F');
const prices=[17.9,17.9,16.9];
const each=f=>seats.map((s,i)=>[s,f(i)]);
const required=(k,price)=>percent(price/(price+nodes[k].pot));
const call=(k,h)=>gap(k,h,'C','F');
const tag=['翻前','Chip EV','25bb','squeeze','UTG+1','CO','SB','HJ'];
const opposing=i=>versus(openers[i],'KTs','RAI');
const isolated=(k,cost,group)=>round((nodes[k].pot+cost)*group.eq-cost);

const kingTen={
  id:'squeeze-quarter-king-ten',title:'用 KTs 做完 squeeze，前位推 25bb，還能跟嗎？',
  focus:'KTs',holding:'KsTs',tags:[...tag,'BB','UTG','KTs','AJo'],
  nodeIds:[...againstOpen,...openers,...before],
  intro:'UTG+1 開到 2.1bb，HJ 平跟，你在 CO 拿 K♠️T♠️ 加到 7.1bb。後面三家都棄牌。UTG+1 推回 25bb，HJ 也棄牌。輪到你，還要跟 17.9bb。',
  question:'KTs 加到 7.1bb 的時候，你想打掉對手的哪些牌？如果對手沒有棄牌，反而直接推回來，原本拿來施壓的這手牌還有多少權益？',
  feedback:'先不要因為自己選了比較弱的牌加注，就直接計畫好要棄牌。到這一步，面前的底池跟剛才完全不一樣了。',
  sections:[
    {title:'拿 KTs，要先分清楚這次是哪一種加注',paragraphs:[
      '第一桌就是剛才 CO 加到 7.1bb。第二桌一樣 UTG+1 開，換成 CO 平跟，你在小盲加到 7.1bb。第三桌 UTG 開、HJ 跟，你在大盲加到 8.1bb。三桌都是對稱碼量 25bb。',
      '拿 KTs，CO 約 12% 加到 7.1bb，大部分平跟。小盲約四分之一加到 7.1bb，其他直接推。大盲則超過九成直接推。接下來只看自己當初有加注、卻沒有直接推的那幾次。'
    ],chart:chart('拿 KTs，CO、小盲加到 7.1bb，大盲加到 8.1bb 的頻率',
      ()=>each(i=>rate(before[i],sizes[i],'KTs')),
      '這手同花牌原本四組，大盲只有 4.6% 加到 8.1bb。到後面決定要不要跟注全下，只剩約 0.18 組 KTs。','raise')},
    {title:'三桌都差不多有七成跟注，組成一樣嗎？',paragraphs:[
      '假設後面的人都棄牌，開池者推回來，平跟者也棄牌。輪到剛才做 squeeze 的人，三桌的跟注頻率都落在 68% 到 72% 之間。',
      '這個比例只描述剛才選擇非全下加注的那一段。大盲這桌，TT 開始就全部推了。小盲這桌，QQ 也是直接推。兩手這麼強的牌，這一步都看不到。'
    ],chart:chart('原本做 squeeze 的人，現在有多常跟注開池者的全下？',
      ()=>each(i=>rate(againstOpen[i],'C')),
      '先看整體，再找 KTs。三桌都混在一起記一個七成，完全看不出哪些牌真的能跟。','call')},
    {title:'同樣投入 7.1bb，為什麼小盲還比較難跟？',paragraphs:[
      'CO 做 squeeze，兩盲棄掉的 1.5bb 都留在底池裡。最後單挑有 54.6bb。小盲做 squeeze，原本放的 0.5bb 已經算在自己最後的 25bb 裡，不能多算，單挑只剩 54.1bb。',
      '兩桌都是再跟 17.9bb，小盲拿到的價格稍差。到了大盲，單挑總底池更小，只有 53.6bb。可是剛才加到 8.1bb，現在只要補 16.9bb，反而最容易跟。'
    ],chart:chart('開池者推回來，跟注打平各需要多少權益？',
      ()=>each(i=>required(againstOpen[i],prices[i])),
      '這次確定沒有人再跟，所以補的金額除以跟注後的底池，就能直接拿來跟攤牌權益比較。')},
    {title:'KTs 在大盲的價格最好，對上的範圍卻最難打',paragraphs:[
      '先只拿開池者推的範圍來算，扣掉你的 K♠️ 和 T♠️。大盲對 UTG 只分到約 32.31%，三桌最低。幸好這桌只要 31.53% 就打平。',
      'CO 對 UTG+1 有約 32.91%，看起來比大盲好一點，扣掉 32.78% 的門檻，卻只多了 0.13 個百分點。小盲雖然需要最多權益，手上卻有約 34.65%，多出來的空間最大。'
    ],chart:chart('暫時忽略其他人棄掉的牌，KTs 對上原開池者推的範圍有多少權益？',
      ()=>each(i=>percent(opposing(i).eq)),
      '每一列都要跟上一張圖的同一列比。只比三桌誰的權益高，會把大盲排在最後。')},
    {title:'同樣是 UTG+1，為什麼換到小盲就多了這麼多權益？',paragraphs:[
      '把兩桌前位推的範圍排在一起。被 CO 加到 7.1bb，UTG+1 是從 99 往上推，非口袋對只有 AQ 和 AK。換成被小盲加到 7.1bb，還會推一些 88、ATs、AJs、KQs 和 A5s。',
      '對 KTs 來說，這些牌的意義不一樣。碰到 88，兩張牌都比 8 大。碰到 A5s，K 和 T 中對都有機會反超。但如果前位多推的是 KQs，你中 K 仍然被壓制。因此要一起看比較弱的牌增加多少、原本那些大口袋對的占比又降了多少。',
      '扣掉 KTs，對 CO 全下的範圍中，TT 以上占了約 44%。對小盲只剩約 31%。這兩桌平跟的人也從 HJ 換成 CO，不能只用小盲在翻後沒有位置來解釋。'
    ],chart:chart('你拿 KTs，前位全下範圍裡 TT 以上的口袋對占多少？',
      ()=>each(i=>shareOf(opposing(i),['AA','KK','QQ','JJ','TT'])),
      '大盲那桌開池的是 UTG。這一桌 UTG 的 AQ 和 AK 合計約占 58%，KTs 遇到 AK，即使中 K 也常常落後。')},
    {title:'同樣一點權益，換成籌碼有多少？',paragraphs:[
      '拿剛才估的小盲 34.65% 乘上 54.1bb，扣掉要補的 17.9bb，還有約 0.84bb。小盲價格最差，這一手跟注卻最賺。',
      'CO 只多約 0.07bb。這麼小的優勢，連其他幾家通常會棄掉哪些牌，都有可能影響最後的選擇。'
    ],chart:chart('只看全下範圍，KTs 跟注相對棄牌的估計收益',
      ()=>each(i=>isolated(againstOpen[i],prices[i],opposing(i))),
      '計算使用未取整的權益。這裡還沒考慮其他玩家先前的棄牌，以及平跟者選擇不跟全下透露的資訊。','call','bb')},
    {title:'回到原解，CO 還會跟嗎？',paragraphs:[
      'CO 拿 KTs 約四成跟注。你會看到跟注 EV 是 0.038bb，棄牌 EV 是 0.025bb，所以兩個動作實際只差 0.013bb。小盲和大盲則都每次跟注。',
      '這也說明，CO 第一次選 KTs 加到 7.1bb 時，後續可能是跟注，也可能是棄牌。實戰想把混合打法簡化，這桌怎麼選影響很小。小盲那桌若直接把 KTs 當成加注後一律棄牌，就少賺約 0.83bb。'
    ],chart:chart('原解裡 KTs 跟注比棄牌多賺多少？',
      ()=>each(i=>call(againstOpen[i],'KTs')),
      '先在同一個位置把跟注和棄牌的 EV 相減，再跨位置比較。','call','bb')},
    {title:'手上換成 AJo，可以因為有 A 就多跟嗎？',paragraphs:[
      'CO 對 UTG+1，AJo 會擋到 AA、AK、AQ，確實有利於你原本做 squeeze。但原本想擋的強牌真的推回來之後，你手上那張 A 就常跟對手重複。碰到 AQ 或 AK 時，你中了 A，踢腳還是輸。',
      '小盲這桌，前位還有 ATs、A5s 願意推，AJo 才有機會在兩邊都中 A 時拿到比較好的踢腳。即使如此，跟注也只接近打平。大盲和 CO 都是每次棄牌。'
    ],chart:chart('同樣面對前位推回來，換成 AJo 跟注比棄牌多賺多少？',
      ()=>each(i=>call(againstOpen[i],'AJo')),
      '小盲跟注約 41%，兩個動作只差 0.012bb，可能受收斂誤差影響。其他兩桌若跟注，都少賺超過 1.7bb。','call','bb')},
    {title:'再用 66 檢查一次，這次你想遇到什麼？',paragraphs:[
      '回到 CO。大口袋對你都不想碰，可是前位也會推很多沒有成對的 AQ、AK。AJo 碰到它們被壓制，66 卻已經有一對。',
      '原解裡，CO 會拿來加到 7.1bb 的 66、77、88 都會跟注這次全下。88 沒有明顯比 66 好，因為前位不會推 66 或 77。升到 99 之後，對方原本可以有六組的 99，才忽然只剩一組。'
    ],chart:chart('CO 面對這個全下，換成四種口袋對的跟注 EV 差',
      ()=>['66','77','88','99'].map(h=>[h,call(againstOpen[0],h)]),
      '先前已經加到 7.1bb，所以現在跟注只要約 33% 權益。這跟面對前位直接推 25bb 的價格完全不同。','call','bb')}
  ],
  transfer:'如果對手平常拿 99、TT、AQ 都只跟你的 squeeze，只有更強的牌推回來，原本哪些跟注最需要重新算？',
  resolution:'先看原本就在邊界的 KTs。再看 66、77 能不能遇到夠多兩張高牌。如果對手少推了 AQ，剩下的口袋對占比提高，這些小對子也可能不夠跟。',
  rule:'第一次加注時用來擋掉強牌的 A，到了面對全下時也可能讓你被壓制。先重算跟注價格，再看自己有哪些牌可以反超對方。'
};

const flatters=openers.slice(0,2).map(k=>[k+'-F',k+'-C']);
const whenFlat=flatters.map(row=>row.map(id=>id+'-RAI'));
const openingBack=whenFlat.map(row=>[row[1]+'-F',row[1]+'-C']);
const onTwo=(items,make,read)=>items.flatMap((row,i)=>row.map((k,j)=>[make(i,j),read(k)]));
const beforeRows=(list,read)=>onTwo(list,(i,j)=>seats[i]+(j?' 前位跟':' 前位棄'),read);
const afterRows=read=>onTwo(openingBack,(i,j)=>seats[i]+(j?' 跟注':' 棄牌'),read);
const alongside=(items,read)=>items.map((row,i)=>[seats[i],read(row,i)]);
const twoHands=read=>[['AQo','AsQd'],['TT','TsTd']].flatMap(([h,cards])=>
  openingBack.map((row,i)=>[h+' '+seats[i],read(i,h,cards)]));
const asking=k=>versus(k,'AQo','RAI');

const stays={
  id:'squeeze-quarter-open-stays',title:'前位只是多跟 5bb，CO 的 AQo 怎麼從每次都跟變成幾乎全棄？',
  focus:'AQo',holding:'AsQd',tags:[...tag,'AQo','TT','平跟'],
  nodeIds:[whenFlat[0][1],whenFlat[0][0],...whenFlat[1],...flatters.flat(),...openingBack.map(pair=>pair[1]),...openers.slice(0,2)],
  intro:'UTG+1 開到 2.1bb，HJ 平跟，你在 CO 拿 A♠️Q🔷 加到 7.1bb。後面三家棄牌，UTG+1 跟注，原本只跟 2.1bb 的 HJ 現在推 25bb。',
  question:'假如 UTG+1 剛才已經棄牌，AQo 在這裡每次都跟。現在 UTG+1 多放了 5bb，HJ 也是推 25bb，為什麼你反而要考慮棄牌？',
  feedback:'這手牌裡有兩個決定會受到影響。HJ 在看到前位跟注之後，還會拿哪些牌全下？如果你跟了，UTG+1 又會拿哪些牌把最後的 17.9bb 補進來？',
  sections:[
    {title:'先確認這次推回來的人',paragraphs:[
      '上一個例子是 UTG+1 推，HJ 棄牌。這次把兩人對調。先假設 UTG+1 棄牌，換成原本平跟的 HJ 全下。你只要跟注就能攤牌。',
      '現在再回到開頭的情境。UTG+1 沒有棄牌，輪回 HJ 才推。CO 面對這個全下，整體跟注頻率從約七成掉到五成。',
      '另一桌是 UTG+1 開池，CO 先跟，小盲加到 7.1bb，等到 CO 推回來，小盲也有類似的變化。'
    ],chart:chart('原本平跟的人推 25bb，做 squeeze 的那家有多常跟？',
      ()=>beforeRows(whenFlat,k=>rate(k,'C')),
      '每兩列看一桌。第一桌是 CO 面對 HJ 全下，第二桌是小盲面對 CO 全下。「前位」都指 UTG+1。','call')},
    {title:'整體都少跟，偏偏 AQo 只有一桌棄牌',paragraphs:[
      '第一桌，前位棄牌，CO 拿 AQo 跟注明顯比棄牌好。前位跟到 7.1bb，這手牌跟注的 EV 就低於棄牌。兩種情況相差超過 4bb。',
      '第二桌，前位跟注後，小盲的 AQo 跟注也少賺了 5bb 以上。但原本跟注能多賺快 7bb，降下來之後，還是比棄牌多賺 1.68bb 左右。'
    ],chart:chart('拿 AQo 跟注全下，比棄牌多賺多少？',
      ()=>beforeRows(whenFlat,k=>call(k,'AQo')),
      '小盲那桌的 EV 降得更多，AQo 卻還是每次都跟。先看原本能賺多少，再看減少多少。','call','bb')},
    {title:'多了 5bb，單挑的價格確實比較好',paragraphs:[
      '只算第一桌。前位棄牌，最後底池有 54.6bb，你要補 17.9bb，打平需要約 32.78%。如果前位先跟 7.1bb，等你跟注全下之後才棄牌，最後底池就有 59.6bb，門檻降到約 30.03%。',
      '這兩種算法裡，前位最後都棄牌。先故意讓這件事一樣，接下來就能單獨比較 HJ 全下的範圍。'
    ],chart:chart('假設最後都是單挑，跟注需要多少權益？',
      ()=>beforeRows(whenFlat,k=>required(k,17.9)),
      '「前位跟」這兩列都先假設他只跟到 7.1bb。實際上還有最後一次跟注的機會。')},
    {title:'同樣先平跟、再全下，拿來推的牌已經變了',paragraphs:[
      '你在 CO 拿 AQo。前位棄牌時，HJ 還會拿 88、99、ATs 推。換成前位已經跟注，88 和 ATs 都不推了，99 也從約 2.42 組降到 0.18 組。',
      '再找另一端。拿 AA，前位棄牌時 HJ 還有約四分之一會繼續慢打。前位跟注時 AA 每次都推。扣掉你手上的 AQo，整個全下範圍裡，TT 以上從不到四成升到七成。',
      '小盲那桌也一樣有這個現象。CO 拿 AA 原本每次都繼續跟，前位跟到 7.1bb 後才改成每次都推。'
    ],chart:chart('你拿 AQo，原本平跟的人推回來，TT 以上占多少？',
      ()=>beforeRows(flatters,k=>shareOf(asking(k),['TT','JJ','QQ','KK','AA'])),
      '分母是這個人現在推 25bb 的牌，已按先前平跟 2.1bb 的頻率加權。')},
    {title:'面對 HJ 全下，AQo 還有約 33% 權益，不是夠跟嗎？',paragraphs:[
      '先扣掉你手上的 AQo，只拿 HJ 全下的範圍來算。前位多跟 5bb 之後，你對 HJ 的權益從 40.59% 降到約 32.64%。看起來還是高於 30.03% 的門檻。',
      '問題出在剛才那個假設。算到這裡都沒有替 UTG+1 發牌。他先前能跟到 7.1bb，這次卻不一定會棄牌。就算他最後真的棄牌，那兩張牌也會改變 HJ 能拿到什麼。'
    ],chart:chart('暫時不考慮前位的兩張牌，AQo 對上全下範圍有多少權益？',
      ()=>beforeRows(flatters,k=>percent(asking(k).eq)),
      '第二列的 32.64% 只看 AQo 和 HJ 的範圍。不能直接拿它乘上 59.6bb，當成跟注可以分回的籌碼。')},
    {title:'輪回 UTG+1，打到這裡他只會跟一手牌',paragraphs:[
      '你跟到 25bb，現在才輪回 UTG+1。切到他的範圍，JJ、TT、99、AQo 全部棄牌，只有 AA 會跟。第二桌也一樣，甚至連前位先平跟的那一小部分 QQ 都會棄牌。',
      'UTG+1 在第一桌平跟 7.1bb 的 AA 約 0.48 組，在第二桌有 2.94 組。他手上能走到這裡的其他牌也不同。直接看範圍總頻率，他會再跟約 12% 和 18%。'
    ],chart:chart('你也跟到 25bb，UTG+1 最後有多常一起跟？',
      ()=>alongside(openingBack,row=>rate(row[1],'C')),
      '這兩個比例都從 UTG+1 本身的範圍算。第一桌 CO 已跟，第二桌小盲已跟。還沒告訴他們拿的是哪一手牌。','call')},
    {title:'你拿走一張 A，能讓他少跟多少？',paragraphs:[
      '這時拿 AQo 有一個好處。你手上的 A 讓 AA 的花色搭配從六組減到三組。換成 TT，剩下的六組 AA 卻都還在。',
      '把前位的牌跟原本平跟、現在推回來的牌一起配，排除跟你底牌重複的組合。第一桌，你拿 AQo 時估計 UTG+1 還有約 5.85% 跟注。改拿 TT 就提高到約 9.82%。',
      '這裡的 5.85% 看起來不高，關鍵在於他真的跟進來時，每一次都是 AA。你拿著 AQo，連翻到 A 都很難贏。'
    ],chart:chart('已知你拿 AQo 或 TT，也知道平跟者推了，前位有多常再跟？',
      ()=>twoHands((i,h,cards)=>percent(conditionalReply(flatters[i][1],'RAI',openingBack[i][1],'C',cards))),
      '先固定自己和另外兩家的行動，按合法的底牌搭配加權。先前五家棄掉的牌沒有放進這次估計。','call')},
    {title:'同樣有一張 A，為什麼小盲仍然每次跟？',paragraphs:[
      '回到第四張圖。前位已經平跟，CO 加到 7.1bb 的那桌，HJ 推的牌裡有將近七成是 TT 以上。小盲加到 7.1bb 的那桌，CO 推的牌裡這些大口袋對約占六成五，還會拿 ATs、AJs 推。',
      '只對上全下的人，兩桌 AQo 的估計權益差了約 3.71 個百分點。小盲雖然比較容易被前位的 AA 跟到，原本單挑的優勢也比較大。最後看原解，小盲每次跟，CO 只有約 4% 跟注。'
    ],chart:chart('前位平跟 7.1bb，原本平跟的人推，做 squeeze 的人現在有多常跟？',
      ()=>twoHands((i,h)=>rate(whenFlat[i][1],'C',h)),
      '第一、二列是兩桌 AQo，第三、四列換成 TT。TT 在兩桌的頻率接近，還要再核對 EV。','call')},
    {title:'這麼少出現的動作，實戰怎麼記？',paragraphs:[
      'CO 的 AQo 跟注約 4%，EV 卻比棄牌低 0.284bb。這條線要先遇到 UTG+1 用很低的頻率跟到 7.1bb，再遇到 HJ 全下。少數組合的頻率和 EV 可能有收斂誤差，不需要為了那 4% 特地安排跟注。',
      '比較值得留意的是，手上的 A 確實有擋到前位唯一願意再跟的牌，光有這個好處卻不一定夠。還要問，假設他棄牌了，我對真正推回來的那個人有多少權益？'
    ],chart:chart('前位平跟之後，兩桌 AQo 和 TT 跟注相對棄牌的 EV',
      ()=>twoHands((i,h)=>call(whenFlat[i][1],h)),
      '小盲的 AQo 多賺約 1.68bb。兩桌的 TT 都更接近打平。','call','bb')}
  ],
  transfer:'如果前位習慣把 AA 直接推回來，AQo 會得到什麼好處？',
  resolution:'如果其他牌的策略都不變，UTG+1 最後拿 AA 跟進來的情況就會消失。接著再看 HJ 會不會因為前位少了強牌，開始拿更多 88、99 或較弱的 Ax 推。這兩件事都可能讓你的跟注變好。',
  rule:'前位多跟一次，先重新看對手拿來推的範圍，再看自己跟完之後，有誰還能加入。底池裡多出的籌碼只是其中一個條件。'
};

const lastJack={
  id:'squeeze-quarter-last-jack',title:'前位的 JJ 要再跟 17.9bb，怎麼底池越大，越不能跟？',
  focus:'JJ',holding:'JsJd',tags:[...tag,'JJ','AA','底池賠率'],
  nodeIds:[openingBack[0][1],openingBack[0][0],...openingBack[1],...whenFlat.map(row=>row[1]),...flatters.map(row=>row[1]),...openers.slice(0,2)],
  intro:'25bb。你在 UTG+1 拿 J♠️J🔷 開到 2.1bb，HJ 跟注，CO 加到 7.1bb。你沒有直接推，選擇跟注。HJ 突然推到 25bb，你在等 CO 做最後的決定。',
  question:'手上已經有一對 J，如果 CO 棄牌，你能跟嗎？他也跟進來，打平只需要約 23% 權益，這個折扣夠不夠？',
  feedback:'上一個例子坐在 CO，擔心身後的 UTG+1 還會跟。這次坐在 UTG+1，重點就變成，CO 這次跟注透露了什麼？',
  sections:[
    {title:'第一次看到 7.1bb，JJ 多半已經推了',paragraphs:[
      'UTG+1 面對 CO 的 7.1bb，整個開池範圍只有 1.42% 會跟注。你拿 JJ 有 92.5% 直接推，剩下 7.5% 會先平跟，再看 HJ 怎麼做。',
      '拿另一桌作對照。同樣是你開池，CO 跟注，換小盲加到 7.1bb。你的整體跟注頻率提高到約 5.82%，可是 JJ 平跟反而只剩 2.5%。'
    ],chart:chart('UTG+1 面對誰的 7.1bb，整體更常平跟？',
      ()=>alongside(openingBack,(_,i)=>rate(openers[i],'C')),
      '第一桌是 CO squeeze，第二桌是小盲 squeeze。接下來都只看 JJ 已經先跟的那幾次。','call')},
    {title:'能走到這一步的強牌，最先要找哪幾手？',paragraphs:[
      '看第一桌，AA 還有 8% 先跟，JJ 還有 7.5%。兩手各自從六組起算，剩下約 0.48 組 AA 和 0.45 組 JJ。KK、QQ 則都在前面推了。',
      '這個範圍裡還有 1.2 組 AQo，卻只有約 0.06 組 TT。所以最後算 UTG+1 整體跟注頻率，要先把每手留下來的組數乘上它願意跟全下的頻率。不能只看有幾格選擇跟注。'
    ],chart:chart('CO 加到 7.1bb，UTG+1 最初會拿多少組繼續平跟？',
      ()=>['AA','JJ','TT','AQo'].map(h=>[h,handCombos(openers[0],h,'C')]),
      '只列四手作對照。這是從前一步算回來的近似組數，下一次決策因原解取整會略有差異。','call',' 組')},
    {title:'同樣要再跟 17.9bb，先算能爭多少',paragraphs:[
      '第一桌，HJ 推回來。如果 CO 棄牌，CO 的 7.1bb 還留在底池。你跟注後兩家各出 25bb，加上兩盲、前注、CO 棄掉的 7.1bb，總共 59.6bb。你需要約 30.03%。',
      '如果 CO 也跟，底池增加到 77.5bb。你要補的錢一樣，分回 23.1% 就打平，門檻降低將近七個百分點。價格確實變好了。'
    ],chart:chart('原本做 squeeze 的人跟或棄，UTG+1 還需要多少權益？',
      ()=>afterRows(k=>required(k,17.9)),
      '小盲做 squeeze 的那桌，最後底池各少 0.5bb。兩桌現在都由 UTG+1 關閉行動。')},
    {title:'底池多了 17.9bb，範圍裡反而只剩 AA 會跟',paragraphs:[
      '先把牌遮住，只看 UTG+1 整體。第一桌，CO 棄牌，你還有約 64% 跟注。CO 跟注，你只剩 12% 左右跟注。第二桌小盲一跟，你也從約 56% 掉到約 18%。',
      '仔細展開這兩個跟注範圍，兩桌都只剩 AA。差了六個百分點，並沒有多跟任何一手別的牌。差別來自先前選擇平跟 7.1bb 的範圍裡，AA 原本就占了不一樣的比例。'
    ],chart:chart('平跟者推回 25bb，UTG+1 最後有多常跟注？',
      ()=>afterRows(k=>rate(k,'C')),
      '「CO 跟注」和「小盲跟注」這兩列，都是 UTG+1 拿 AA 每次跟，其他所有走到這裡的牌都棄。','call')},
    {title:'為什麼 JJ 明明很強，卻差了快 6bb？',paragraphs:[
      '只看第一桌的 JJ。CO 棄牌，JJ 跟注多賺約 2.60bb。CO 一跟，JJ 再跟比棄牌少賺 3.18bb。第二桌方向一樣，單挑多賺約 2.50bb，三家少賺約 2.52bb。',
      '這裡可以把原解的 EV 換回底池占比，直接跟上一張門檻圖比較。你最後一個行動，跟了就攤牌，而且三家碼量相同，不用另外處理邊池。'
    ],chart:chart('UTG+1 拿 JJ，跟注全下和棄牌的 EV 差',
      ()=>afterRows(k=>call(k,'JJ')),
      '兩桌的 JJ 都只有一小部分會走到這裡。約 2bb 到 3bb 的差距已經足以分辨跟注與棄牌。','call','bb')},
    {title:'把 JJ 的權益跟打平的門檻放在一起比',paragraphs:[
      'CO 棄牌時，跟注比棄牌多賺 2.599bb。加回要補的 17.9bb，得到平均能分回的 20.499bb。再除以最後的 59.6bb，約有 34.39%。',
      'CO 跟注時，跟注比棄牌少賺 3.177bb。用 17.9 減掉 3.177，除以 77.5，剩下約 19%。門檻從 30% 降到 23%，你能分回的比例卻從約 34% 掉到 19%。這次價格上的折扣補不回來。'
    ],chart:chart('從跟注 EV 回推，JJ 平均分到多少底池？',
      ()=>afterRows(k=>percent((17.9+call(k,'JJ'))/(nodes[k].pot+17.9))),
      '原解單位是 bb。這個算法適用於跟注就結束行動、所有人爭同一個底池的 Chip EV 全下局面。')},
    {title:'多出來的這一家，拿了多少比 JJ 大的牌？',paragraphs:[
      '先固定你手上有兩張 J，看 CO 加到 7.1bb，後來又願意跟 HJ 全下的牌。光是 QQ、KK、AA 就占了約 77%。換成小盲那桌，這三手合計也有七成以上。',
      '原本單挑時，HJ 拿 AQ 推，你的 JJ 可以靠一對撐到攤牌。現在就算 HJ 真的拿 AQ，你還要再贏過 CO。CO 若是拿 QQ 以上，光靠這對 J 撐到底已經不夠。'
    ],chart:chart('UTG+1 拿 JJ，另一家跟注的範圍裡有多少 QQ 以上？',
      ()=>alongside(whenFlat,row=>shareOf(versus(row[1],'JJ','C'),['QQ','KK','AA'])),
      '單看跟注那一家，先扣除兩張 J。這個占比沒有再扣掉最先推回來的人的底牌，兩家的比例也不能直接相加。')},
    {title:'換成可以擋掉大口袋對的 AQo 呢？',paragraphs:[
      '手上有 A 和 Q，確實同時擋到 AA 和 QQ。第一桌，CO 棄牌，AQo 跟注還比棄牌多賺約 0.88bb。CO 一跟，跟注卻比棄牌少賺約 6.69bb，比 JJ 更辛苦。',
      '現在沒有人能再棄牌。你擋掉幾組強牌的效果還在，但碰到 AK，A 對你幫助不大。碰到 AA，光靠翻出一對 Q 也贏不了。到了這一步，要把平手也算進去，看三家攤牌平均能分回多少底池。'
    ],chart:chart('UTG+1 換成 AQo，跟注全下和棄牌的 EV 差',
      ()=>afterRows(k=>call(k,'AQo')),
      '這些數字只適用於 UTG+1 先跟到 7.1bb 後的決定。多數 AQo 在前一輪已經推回去或棄牌。','call','bb')},
    {title:'那麼多進來的籌碼，最後誰最受用？',paragraphs:[
      '回到第一桌的 AA。CO 棄牌時跟注多賺約 30.61bb。CO 跟注時多賺約 33.48bb。AA 面對兩家當然也會輸得更頻繁，卻還能從更大的底池分回更多籌碼。',
      '這是平跟強牌的一個實際好處。當身後有人想推回去，另一家又願意跟，AA 還能從兩邊拿價值。這兩種結果的 EV 只描述已經走到這一步的情況。要比較第一次跟到 7.1bb 和直接推的好壞，仍然要回去看第一次決策的 EV。'
    ],chart:chart('拿 AA，第三家跟進來之後多賺多少？',
      ()=>afterRows(k=>call(k,'AA')),
      '每列都是 AA 跟注比棄牌多賺的籌碼。相鄰兩列相減，才是對手多跟進來的影響。','call','bb')}
  ],
  transfer:'遇到 CO 每次拿 QQ、KK 都是直接推 25bb，很少先加到 7.1bb，JJ 還要照原解棄嗎？',
  resolution:'先從 CO 加到 7.1bb 又跟全下的牌裡移除 QQ、KK。接著看剩下的牌，是多了 AK、AQ 和 TT，還是只剩下 AA。前者讓你比較常碰到 JJ 領先的牌，後者只會讓你撞上 AA。',
  rule:'最後一個跟注時，分開算自己需要的權益和實際能分到的比例。多一家跟注通常讓價格更好，也可能把你能分回的比例壓得更低。'
};

const facingTwo=openers.map(k=>k+'-RAI-C');
const beforeSecondCall=openers.map(k=>k+'-RAI');
const flats=['HJ','CO','HJ'];
const orderedPairs=['JJ','QQ','KK','AA'];
const coPairs=read=>orderedPairs.map(h=>[h,read(h)]);
const flatWeight=(h,hero)=>round(combinations(beforeSecondCall[0],'C',[h],hero));
const coShare=h=>percent((prices[0]+call(facingTwo[0],h))/(nodes[facingTwo[0]].pot+prices[0]));
const lastRange=(i,cards,types)=>raiseCallShares(openers[i],beforeSecondCall[i],cards,h=>types.includes(h));
const acesAgainst=(i,h)=>percent(lastRange(i,h[0]+'s'+h[1]+'d',['AA']).either);
const lastBoth=fn=>seats.flatMap((seat,i)=>[againstOpen[i],facingTwo[i]].map((k,j)=>[
  seat+' · '+flats[i]+(j?' 跟':' 棄'),fn(k,i)
]));
const allLast=[...facingTwo,...againstOpen,...openers,...beforeSecondCall];
const allTags=[...tag,'BB','UTG','全下'];

const lastPair={
  id:'squeeze-quarter-last-pair',title:'拿 KK，明知道一半以上的時候會撞 AA，還能跟嗎？',
  focus:'KK',holding:'KsKd',tags:[...allTags,'JJ','QQ','KK','AA'],
  nodeIds:allLast,
  intro:'25bb，UTG+1 開到 2.1bb，HJ 跟注。你在 CO 拿 K♠️K🔷 加到 7.1bb。BTN 和兩盲都棄牌，UTG+1 全下，HJ 竟然也跟了。',
  question:'你覺得現在誰比較可能拿 AA？是最先開池又推回來的人，還是一開始只跟 2.1bb 的人？',
  feedback:'把這兩個人的牌分開看。先看 HJ 為什麼平跟了還會有這麼多 AA，再把自己的牌從 JJ 一路換到 AA，看哪幾手值得再跟 17.9bb。',
  sections:[
    {title:'還要跟一樣多，可是要贏回來的比例變小了',paragraphs:[
      '如果 HJ 棄牌，你補 17.9bb，兩個人最後打 54.6bb 的底池。平分時按實際分到的比例算，平均要拿回 32.78% 才能跟。現在 HJ 也補了 22.9bb，你們三個人打 77.5bb。要跟的金額沒變，只要分到 23.10% 就夠了。',
      '再看兩桌。第二桌換成 CO 平跟、你在小盲加到 7.1bb，開池的一樣是 UTG+1。第三桌是 UTG 開、HJ 跟、你在大盲加到 8.1bb。三桌都由前位推 25bb。'
    ],chart:chart('原本平跟的人也跟了全下，你要分回多少底池？',
      ()=>lastBoth((k,i)=>required(k,prices[i])),
      '左邊先列做 squeeze 的位置，再列平跟者最後有沒有跟。大盲已經加到 8.1bb，所以只需要補 16.9bb。','call')},
    {title:'HJ 跟這 22.9bb，用了哪些牌？',paragraphs:[
      '回到你在 CO 的這桌。你可能覺得，HJ 拿到很強的牌，前面早就自己 3bet 了。如果他只會拿 99、TT 這些牌平跟，現在確實不太需要怕他。',
      '但 HJ 拿 AA，第一次面對 UTG+1 有七成以上會平跟。原本六組 AA，平跟後還有約 4.30 組。而且遇到後面有人加注、前位又推回來，這些 AA 當然全部會跟。TT 能走到這裡再跟的只剩 0.11 組。'
    ],chart:chart('HJ 先平跟，再跟注全下的牌各有幾組？',
      ()=>['TT',...orderedPairs].map(h=>[h,flatWeight(h)]),
      '這桌 HJ 只會拿這五種牌跟。先用每手牌的組數乘上兩次跟注的頻率，還沒扣你的手牌和前位的全下範圍。','call',' 組')},
    {title:'如果你拿 JJ，還會少掉哪一種牌？',paragraphs:[
      '你拿 J♠️J🔷，HJ 能拿到的 JJ 就只剩 J❤️J☘️。先前估的 1.32 組只剩六分之一，也就是 0.22 組。KK、QQ 和 AA 一組都沒少。',
      '這兩張 J 沒有擋到 HJ 領先你的牌，反而擋掉很多可以跟你平分的 JJ。你期望遇到的 TT，原本就很少。'
    ],chart:chart('HJ 跟到底的牌，扣掉你手上的 JJ 前後差多少？',
      ()=>['JJ','QQ','AA'].flatMap(h=>[[h+' 原本',flatWeight(h)],[h+' 你拿 JJ',flatWeight(h,'JJ')]]),
      '同一種牌的第一列還沒看你的牌。第二列固定你拿 JJ。','call',' 組')},
    {title:'哪一家更常有 QQ 以上？',paragraphs:[
      '剛才只扣掉你的兩張牌。現在加入 UTG+1。他推了哪些牌，也會改變 HJ 拿到 AA 的機會。例如 UTG+1 真的拿了 AK，HJ 能拿到的 AA 就從六組減成三組。',
      '把兩家可能的底牌配在一起，拿掉撞牌的組合，再依各自走到這一步的頻率計算。你拿 JJ 的時候，UTG+1 約三成有 QQ 以上。先平跟的 HJ 卻接近九成五。'
    ],chart:chart('CO 拿 JJ，前位全下又有人跟，誰拿 QQ 以上？',()=>{
      const p=lastRange(0,'JsJd',['QQ','KK','AA']);
      return [['UTG+1',p.opener],['HJ',p.response],['兩家都有',p.both],['至少一家有',p.either]].map(([k,v])=>[k,percent(v)]);
    },'兩家都有的情況重複算了一次，要扣回來。這裡估的是持有這些牌的機率，還沒有發公牌，也沒推估前面棄牌者手上的牌。')},
    {title:'平跟者最後這次跟注，真的會讓 JJ 棄牌嗎？',paragraphs:[
      '如果 HJ 棄牌，你的 JJ 在翻前領先 UTG+1 的 99、TT，也領先 AQ、AK。現在 HJ 跟進來，就算前位剛好是 TT，你還得贏 HJ 才能拿走這個底池。',
      '所以即使需要分回的比例少了將近十個百分點，JJ 仍然從每次跟注變成每次棄牌。在小盲和大盲做 squeeze 的另外兩桌也一樣。'
    ],chart:chart('拿 JJ，跟注全下比棄牌多賺多少？',
      ()=>lastBoth(k=>call(k,'JJ')),
      '在 CO 那桌，只有 UTG+1 一家時跟注多賺 9.21bb，HJ 跟了以後你再跟，反而少賺 4.22bb。','call','bb')},
    {title:'換成 KK，會不會比較少撞到 AA？',paragraphs:[
      'KK 擋掉對手的 KK，也擋掉一部分 AK。這兩種牌都可能出現在前位的全下範圍裡。你擋掉它們，卻沒有擋到 AA。',
      '所以在同一桌，從 JJ 換到 KK，遇到至少一家拿 AA 的機會反而從約 55% 增加到 58%。但你拿 KK 的時候，對方的 QQ、JJ 都變成你想遇到的牌了。'
    ],chart:chart('CO 換一手牌，至少一家拿 AA 的機會有多高？',
      ()=>['JJ','QQ','KK'].map(h=>[h,acesAgainst(0,h)]),
      '只看兩家已經全下時的條件機率。分母會隨你拿到的牌改變。')},
    {title:'這時候要比較的是能分回多少',paragraphs:[
      '就算遇到 AA，KK 也還有機會贏。有時候兩家對手是 QQ 和 JJ，你反而遠遠領先。把這些情況和所有公牌放在一起，KK 平均可以分回約 34.54% 的底池。',
      '回頭看一開始算的 23.10%。KK 明顯超過，JJ 還差五個百分點以上，介在中間的 QQ 剛好就在邊界。'
    ],chart:chart('CO 跟完 17.9bb，平均可以分回多少底池？',
      ()=>coPairs(coShare),
      '三家投入相同，跟完就攤牌。用原解「跟注 EV 減棄牌 EV」加回 17.9bb，再除以 77.5bb，估算平均分回的比例。','call')},
    {title:'QQ 可以混合，KK 呢？',paragraphs:[
      '拿 KK 跟注比棄牌多賺約 8.87bb。就算常常撞到 AA，這裡把 KK 棄掉，代價還是很高。',
      '反而比較值得討論的是 QQ。這桌約 43% 跟注，跟和棄只差 0.044bb。這種差距可能受收斂誤差影響。對手是不是會拿 JJ 先平跟再跟全下，比記下這個比例更有用。'
    ],chart:chart('三家打光，CO 跟注比棄牌多賺多少？',()=>coPairs(h=>call(facingTwo[0],h)),
      '如果 HJ 會拿 JJ 跟到底，你拿 QQ 的時候可以領先他。假如他的 JJ 一開始都 3bet 了，這個好處就沒了。','call','bb')},
    {title:'另外兩桌，誰比較少遇到 AA？',paragraphs:[
      '現在三桌都拿 KK，都遇到前位推、平跟的人也跟。小盲這桌，至少一家有 AA 的機會少了約十一個百分點。',
      '有趣的是，這桌平跟的人換成 CO，光看他還沒扣牌的 AA，反而有 4.92 組，比第一桌 HJ 的 4.30 組更多。可是他也還有 2.68 組 QQ 和 2.26 組 JJ 願意跟，兩種都比第一桌多。前位拿 AA 選擇推的比例也從 92% 降到 51%。'
    ],chart:chart('你拿 KK，兩家都打光時至少一家拿 AA 的機會',
      ()=>each(i=>acesAgainst(i,'KK')),
      '同一手牌剩幾組，要和其他還會繼續的牌一起看，才知道實際遇到它的機會。')},
    {title:'所以最便宜的一桌，有比較賺嗎？',paragraphs:[
      '大盲只要再跟 16.9bb，卻是這三桌裡 KK 跟注賺最少的一桌。小盲和 CO 這兩桌同樣要跟 17.9bb，小盲那桌反而多賺將近 3bb。',
      '下次看到平跟的人一路跟到全下，先回想他最強的牌會怎麼打。尤其是他會不會拿 AA 平跟，和願不願意拿 JJ、TT 再跟一次。這兩個問題，會直接影響你拿 QQ 時怎麼決定。'
    ],chart:chart('原解裡 KK 跟注比棄牌多賺多少？',
      ()=>each(i=>call(facingTwo[i],'KK')),
      '開池、平跟和做 squeeze 的位置一起變了。這三桌能說明範圍的差異，不能把差距全算在大盲少跟的那 1bb 上。','call','bb')}
  ],
  transfer:'如果對手很少拿 AA 平跟，可以把原本會棄的 JJ 改成跟注嗎？',
  resolution:'還要看他用什麼跟到底。只剩 KK、QQ，你一樣可能很難跟。如果少了 AA，還多了很多 TT、99 或 AQ，JJ 才多了能領先的牌。最後把估計的權益跟當下要付的價格放在一起比較。',
  rule:'先把平跟者的範圍分兩次看。第一次有哪些強牌會平跟，第二次又有哪些比較弱的牌還會跟全下。'
};

const akHands=[['AKo','AsKd'],['AKs','AsKs']];
const blockedAces=(i,cards)=>percent(lastRange(i,cards,['AA','KK']).either);
const onDeal=(first,second)=>{
  let examples;
  return metric=>{
    examples??=akHands.map(([hand,cards])=>[hand,threeWayAllIn(cards,first,second)]);
    return examples.map(([hand,d])=>[hand,percent(metric(d))]);
  };
};
const openSpades=onDeal('JhJc','QhQc');
const blockedSpades=onDeal('JsJh','QsQh');
const exposedAces=onDeal('AdAc','QhQc');
const allInEquity=d=>d.equity;
const lastSuits={
  id:'squeeze-quarter-last-suits',title:'前位推、HJ 跟，AK 要看花色才知道跟不跟？',
  focus:'AKs',holding:'AsKs',tags:[...allTags,'AKs','AKo','同花','阻擋效應'],
  nodeIds:allLast,
  intro:'UTG+1 開到 2.1bb，HJ 跟注。你在 CO 拿 A♠️K♠️ 加到 7.1bb。BTN 和兩盲棄牌，UTG+1 推 25bb，HJ 也跟到 25bb。底池裡已經有 59.6bb，輪到你。',
  question:'你用 A 和 K 各擋掉一些 AA、KK。就算把 K♠️ 換成 K🔷，還是能擋到一樣多的大口袋對。那這兩手牌會怎麼打？',
  feedback:'先把兩手牌在這裡的權益算出來。再翻開對手的底牌，讓你看看那幾個百分點是從哪些公牌來的。',
  sections:[
    {title:'先把兩手牌放到同一個跟注門檻旁邊',paragraphs:[
      '你需要再跟 17.9bb。跟完以後三家都打光，大家爭的是同一個 77.5bb 的底池。平均分回 23.10% 就能打平。',
      '原解裡，AKo 平均分回約 20.88%，AKs 約 24.94%。平常說 AKs 稍微好一點，在這個底池裡，這一點差異剛好讓兩手牌落在門檻的兩邊。'
    ],chart:chart('CO 跟注以後，平均分回的比例夠嗎？',
      ()=>[['打平',required(facingTwo[0],prices[0])],...akHands.map(([h])=>[h,coShare(h)])],
      '跟注後沒有人還能下注。用原解的跟注 EV 減去棄牌 EV，加回 17.9bb，再除以 77.5bb。','call')},
    {title:'差了四個百分點，換成籌碼有多少？',paragraphs:[
      '底池 77.5bb，平均多分到一個百分點就是 0.775bb。兩手相差約 4.06 個百分點，換成籌碼差了約 3.15bb。',
      '所以這次 AKo 每次都棄，AKs 每次都跟。就算兩手在前面都可以加到 7.1bb，遇到前位全下又有人跟，後續的計畫還是要分開。'
    ],chart:chart('CO 跟注比棄牌多賺多少？',
      ()=>akHands.map(([h])=>[h,call(facingTwo[0],h)]),
      '如果 HJ 棄牌，AKo 跟注反而多賺 7.71bb。讓花色影響最後決定的前提，是 HJ 也拿了一手願意跟到底的牌。','call','bb')},
    {title:'是因為比較不容易撞到 AA、KK 嗎？',paragraphs:[
      'HJ 會先平跟再跟到底的牌，只有 TT 到 AA。手上有 A 和 K，對手的 AA、KK 各從六組變成三組。不過，這兩張牌是不是同花，對這些口袋對的組數沒有影響。',
      '把你、UTG+1 和 HJ 的牌一起算，拿掉底牌重複的組合。分別拿 AKs 和 AKo 來算，至少一家拿 AA 或 KK 的機會，四捨五入到小數點後兩位都一樣。'
    ],chart:chart('兩家都打光，至少一家有 AA 或 KK 的機率',
      ()=>akHands.map(([h,cards])=>[h,blockedAces(0,cards)]),
      '這裡依前位全下和 HJ 跟注的組合估計，沒有推測先前五家棄了什麼。這個比較只適用於這兩個範圍。')},
    {title:'把對手的牌翻開，先看兩個人都沒黑桃的情況',paragraphs:[
      '假設 UTG+1 拿 J❤️J☘️，HJ 拿 Q❤️Q☘️。先固定這四張牌，分別拿 A♠️K🔷 和 A♠️K♠️，把剩下 46 張牌能發出的五張公牌全部算過一次。',
      '兩手牌都可以靠中 A、中 K 或成順反超。可是如果發出 Q♠️J♠️7♠️ 4❤️ 2☘️，對手一人一個 set。A♠️K🔷 連一對都沒有，A♠️K♠️ 卻能把底池整個拿走。'
    ],chart:chart('對 J❤️J☘️、Q❤️Q☘️，兩手 AK 各有多少權益？',
      ()=>openSpades(allInEquity),
      '每手各有 1,370,754 種公牌。獨贏算一份，平分只算拿到的比例。這一組對手沒有 AA、KK，所以兩手牌的權益都比原解的平均值高。')},
    {title:'多拿到的同花，能不能全算成多贏的底池？',paragraphs:[
      '固定剛才四張底牌。A♠️K♠️ 靠同花或同花順獨贏 86,921 次，A♠️K🔷 也有 29,894 次。換算成比例，光這一項就相差約 4.16 個百分點。',
      '可是剛才全部的權益只相差約 3.40 個百分點。想像公牌是 A❤️ 9♠️ 5♠️ 4♠️ 2☘️。同花的 AK 靠同花贏，換成不同花的 AK，靠一對 A 也贏。這種公牌算進同花獨贏，卻沒有多拿到一個底池。'
    ],chart:chart('全部公牌裡，AK 以同花或同花順獨贏的比例',
      ()=>openSpades(d=>d.flushWins/d.boards),
      '這裡的分母是所有公牌。比較兩手牌的總權益時，要把其他贏法和平分的結果也放回來。')},
    {title:'現在讓對手各拿走一張黑桃',paragraphs:[
      '對手一樣是 JJ、QQ。只把兩張梅花換成黑桃，變成 J♠️J❤️ 和 Q♠️Q❤️。你手上的 A♠️K♠️ 原本還有十一張黑桃可以發上桌，現在剩九張。',
      '剛才舉的 Q♠️J♠️7♠️ 這組翻牌，現在連發都發不出來。AKs 領先 AKo 的幅度從 3.40 個百分點縮到約 1.84 個百分點。'
    ],chart:chart('對 J♠️J❤️、Q♠️Q❤️，兩手 AK 的權益',
      ()=>blockedSpades(allInEquity),
      '同樣各算完 1,370,754 種公牌。這一次 A♠️K♠️ 用同花或同花順獨贏的次數降到 56,738 次。')},
    {title:'再換掉一手牌，讓前位拿 AA',paragraphs:[
      '把 UTG+1 換成 A🔷A☘️，HJ 仍然是第一組的 Q❤️Q☘️。這次公牌發一張 A，反而讓前位中 set。只發一張 K，你的一對 K 也還是輸。',
      '這時候，能另外靠同花贏變得特別重要。AKs 的權益超過 AKo 的兩倍，可是兩手都離 23.10% 很遠。如果對手真的把這兩手翻開給你看，拿 AKs 也該棄。'
    ],chart:chart('對 A🔷A☘️、Q❤️Q☘️，兩手 AK 的權益',
      ()=>exposedAces(allInEquity),
      '前面三個攤牌例子刻意固定對手花色，解釋權益怎麼變。決定跟不跟要回到全範圍，不能把這三組結果直接平均。')},
    {title:'回到實戰，誰會拿什麼牌一路跟到底？',paragraphs:[
      '把自己的牌固定成 AKs。第一桌還是你在 CO 加到 7.1bb。第二桌是 UTG+1 開、CO 跟，你在小盲加到 7.1bb。第三桌換 UTG 開、HJ 跟，你在大盲加到 8.1bb。三桌都是前位推，平跟的人也跟。',
      '小盲這桌最少碰到 AA、KK。剛才只看到兩個口袋對的時候，已經知道對手從 AA 換成 JJ，你多了多少靠中一對就能贏的公牌。'
    ],chart:chart('你拿 AKs，兩家裡至少一家有 AA 或 KK 的機會',
      ()=>each(i=>blockedAces(i,'AsKs')),
      '小盲這桌，平跟的 CO 還會帶約 2.26 組 JJ、2.68 組 QQ 跟到底。原本 UTG+1 拿 AA 也比較常只跟到 7.1bb。')},
    {title:'哪一桌拿 AKs 最想跟？',paragraphs:[
      '三桌都是全跟，跟注最賺的是小盲。你在大盲的時候只要再跟 16.9bb，可是對手的範圍也讓你更難分到這個底池。',
      '要記這種情境，先記誰已經跟了全下。只有一個人推，AKo 還常常可以跟。現在有人先平跟，再拿一堆大口袋對跟進來，才要特別把 AKs 和 AKo 拆開看。'
    ],chart:chart('AKs 跟注全下比棄牌多賺多少？',
      ()=>each(i=>call(facingTwo[i],'AKs')),
      '小盲和大盲這兩桌，原本的 AKo 沒有走到這一步。要比較同花與不同花的實際決策，回到兩種牌都會加到 7.1bb 的 CO 那桌。','call','bb')}
  ],
  transfer:'對手會拿更多 JJ 跟到底，你覺得拿 AK 受不受惠？',
  resolution:'先問是多了哪些 JJ。如果原本的 AA、KK 都還在，其他條件相同，多一些 JJ 會讓你比較常有兩張高牌可以中。要是 JJ 取代的都是 TT，兩張高牌原本就有，不能沿用同一個推論。',
  rule:'先看同花和不同花是不是都能走到這一步。再算跟注門檻，最後才判斷花色多出的權益，夠不夠改變決定。'
};

export const quarterClosing=[kingTen,stays,lastJack,lastPair,lastSuits];
