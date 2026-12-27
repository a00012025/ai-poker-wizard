import nodes from '../../data.js';
import {handEV} from '../../frequency.js';
import {percent,versus,equityWithout} from '../core/defence-ranges.js';
import {eitherPlayerHas,holdingShares} from './joint-folds.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {combinations,round,withSqueezeStudy} from './field-squeeze-evidence.js';

const first=['F-R2.1-F-C','F-R2.1-F-F-C-F','R2.1-F-F-C-F-F-F'].map(line=>'x-MTTMRonlyGeneral-25.0-'+line);
const [cutoff,small,big]=first;
const names=['CO 對 UTG+1、HJ','SB 對 UTG+1、CO','BB 對 UTG、HJ'];
const due=[2.1,1.6,1.1];
const together=read=>first.map((id,i)=>[names[i],read(id,i)]);
const tags=['Chip EV','25bb','squeeze','CO','SB','BB'];
const choices=(id,hand,skipFold=true)=>{
  const codes=nodes[id].actions.map(a=>a.code);
  return codes.slice(skipFold?1:0).map(code=>[
    code==='F'?'棄牌':code==='C'?'跟注':code==='RAI'?'全下':'加到 '+code.slice(1)+'bb',
    handEV(id,hand,code)
  ]);
};

const price=withSqueezeStudy({
  id:'squeeze-quarter-price',title:'都是 6.7bb 的底池，輪到你拿 AJo，要補多少才看得到翻牌？',
  focus:'AJo',holding:'AsJd',nodeIds:first,tags:[...tags,'AJo','AQo','底池賠率'],
  intro:'全桌 25bb，UTG 棄牌，UTG+1 開到 2.1bb，LJ 棄牌，HJ 跟注。現在輪到 CO，你拿 A♠️J🔷，BTN 和兩個盲位都還沒行動。',
  question:'前面已經有一家跟注，底池比平常大了 2.1bb。你拿 AJo，有沒有理由也跟進去？',
  feedback:'先把牌放在一旁。這次的 2.1bb 只買到一個跟注的機會。如果你在大盲，補 1.1bb 卻能確定看到翻牌。這兩件事差了多少？',
  rule:'一開一跟，先算要再放多少籌碼，再數還有幾家能加注。最後比較同一手牌的跟注、非全下 squeeze 和全下。底池一樣大，跟注的代價和被人再加注的風險都可能不同。',
  transfer:'如果換成你在小盲，原本的跟注者是 CO，你後面只剩大盲還沒行動。拿 AJo 跟注、加到 7.1bb 或推 25bb，哪一項最需要背精確頻率？',
  resolution:'三個選項的 EV 最多只差 0.003bb，實戰不需要把混合比例記到小數點。比較值得記的是大盲的另一手，AJo 跟注比推多賺約 0.54bb。換成 AQo 又有明顯不同。',
  sections:[
    {title:'先算三個位置，跟注要再放多少',paragraphs:[
      '兩人各放 2.1bb，小盲 0.5bb，大盲 1bb，再加上全桌 1bb 前注，現在有 6.7bb。你在 CO，要拿 2.1bb 跟注。假設後面全棄，跟注後有 8.8bb。2.1 除以 8.8，約 23.9%。',
      '同樣一開一跟，換小盲要補 1.6bb，換大盲只要補 1.1bb。雖然都看到 6.7bb 的底池，大盲需要的比例比 CO 少了快 10 個百分點。',
      '這還只是把其他人都當成會棄牌，跟完直接攤牌的算法。接下來看看三個位置各自在擔心什麼。'
    ],chart:chart('假設之後都不再下注，跟注至少要分到多少底池？',
      ()=>together((id,i)=>round(100*due[i]/(nodes[id].pot+due[i]),2)),
      '每列左邊是正在做決定的位置，右邊依序是開池者和先跟注的人。這裡只計算跟注的價格。')},
    {title:'關鍵在於，哪一家能確定看到翻牌？',paragraphs:[
      '你在 CO，2.1bb 放進去，BTN、小盲和大盲每個人都還可以加注。只要後面有人加注又留了籌碼，原本開池的 UTG+1 和平跟的 HJ 都有機會再推。你有機會放了 2.1bb，連翻牌都看不到。',
      '換到第二桌，UTG+1 開池，CO 平跟，BTN 棄牌，你在小盲。這次只剩大盲還能 squeeze。好處是後面人少了，壞處是要打翻後，你每次都得第一個行動。',
      '再看第三桌，UTG 開池，HJ 跟注，後面棄到大盲。你一跟，翻前就結束。就算對面是前位開池，大盲仍有超過一半的手牌會跟進來。'
    ],chart:chart('同樣面對一開一跟，各位置全部起手牌有多少會跟注？',
      ()=>together(id=>rate(id,'C')),
      '這三桌都開到 2.1bb，但最先進池的兩家也有變動。差距包含他們的範圍，不能全算在盲注上。','call')},
    {title:'只看一手 AJo，三個位置都會跟嗎？',paragraphs:[
      '大盲大約四次裡跟三次，小盲還有一半多。換成 CO，AJo 只剩下約 8% 跟注。',
      '可是 CO 翻後有機會最後行動，為什麼反而最少跟？如果只看兩張底牌和翻後位置，就漏了剛才算過的價格和身後三家。接下來再把對手可能拿什麼也放回來。'
    ],chart:chart('大盲、小盲和 CO 拿到 AJo，各有多常跟注？',
      ()=>together(id=>rate(id,'C','AJo')),
      '每一列只看 AJo 的十二組。沒有跟注的部分，可能棄牌也可能加注。','call')},
    {title:'中了一張 A，誰願意再跟注你？',paragraphs:[
      '假設你在 CO 跟進去，兩位對手都看了翻牌。翻牌 A❤️8🔷4☘️。你除了可能拿價值，還得想想 UTG+1 願不願意用比較弱的 A 打大底池。',
      '如果他拿 AQ、AK，兩家都有頂對，他下注，你很可能多跟注一兩次。如果他拿 KQ，這張 A 卻讓他很難在你下注後繼續跟注。這就是 AJo 面對前位範圍要留意的反向隱含賠率。',
      '這個問題在大盲也存在。差別是大盲已經放了 1bb，只要補 1.1bb。原解把拿到好翻牌、被壓制和沒中牌等結果一起算進去，這一跟仍能賺大約 0.70bb。'
    ],chart:chart('拿 AJo，跟注比棄牌多賺多少？',()=>together(id=>handEV(id,'AJo','C')),
      '三桌都把現在棄牌設為零。盲注和前注已經放進底池，不再重複扣掉。',null,'bb')},
    {title:'CO 加到 7.1bb 的比例最高，代表一定要加注嗎？',paragraphs:[
      '有人會想，既然跟注很勉強，那把弱一點的 A 打掉，用 AJo 擋住 AA、AK 和 JJ，前面兩家有沒有機會直接棄牌？',
      'CO 的 AJo 確實有約 48% 加到 7.1bb，還有約 44% 直接棄牌。可是跟注和加到 7.1bb，在這份解裡都只比棄牌少 0.002bb。最高頻的打法未必顯示最高 EV，這種小差距也可能來自收斂誤差。',
      '反而是直接推，少賺了約 0.47bb。身後還有三家，前面又有兩家願意放錢進來。全下想直接贏走 6.7bb，要讓這五家都棄牌才行。'
    ],chart:chart('CO 拿 AJo，四個選擇各值多少？',()=>choices(cutoff,'AJo',false),
      '值得先記住的差距在全下。實戰如果簡化成直接棄牌，和另外兩個選項的 EV 十分接近。',null,'bb')},
    {title:'換到小盲，AJo 連全下都能賺',paragraphs:[
      '這次 UTG+1 開池，跟注的人移到 CO。現在如果你推，還要通過大盲、UTG+1 和 CO 三家。比剛才少了兩家可能突然拿到強牌。',
      '跟注、加到 7.1bb 和全下，各賺約 0.33bb。就算加注能讓一些高牌棄掉，平跟少投入的籌碼，也足以讓它跟兩個主動選項競爭。'
    ],chart:chart('小盲拿 AJo，決定進池後的三個選擇',()=>choices(small,'AJo'),
      '全下從虧 0.47bb 變成賺 0.33bb。別忘了平跟者的位置也換了，不能只靠人數推算差距。',null,'bb')},
    {title:'大盲後面已經沒人，為什麼又不推了？',paragraphs:[
      '第三桌是 UTG 開池，HJ 跟注，後面一路棄到大盲。你如果推，確實只剩兩家要過。可是這次的開池位置更早了，而且你可以花三桌裡最低的價格，保證看見翻牌。',
      'AJo 推了能賺約 0.16bb，跟注卻可以賺約 0.70bb。就算你想主動加注，加到 8.1bb 也比全下好得多。',
      '把三桌排在一起，大盲跟注的誘因最大。前面兩家如果很少棄給全下，手上只有一張 A 能阻擋部分強牌，還不足以放棄這個跟注價格。'
    ],chart:chart('大盲拿 AJo，三個進池選項的 EV',()=>choices(big,'AJo'),
      '跟注和加到 8.1bb 幾乎一樣，重點是兩個都比直接推 25bb 好。',null,'bb')},
    {title:'最後把 J 換成 Q',paragraphs:[
      'AJo 和 AQo 都能擋住部分 AA、AK。可是原本 AJo 碰到 AQ 會被壓制，換成 AQo，現在碰到同一手牌，大多數時候可以平分底池。如果對手會拿 AJ 跟注全下，還能換你壓制他。',
      '三桌把 AJo 換成 AQo，直接推的 EV 都至少提高約 1.6bb。剛才三桌都不常推的 AJo，踢腳只差一級，現在 CO 有約五成會推，小盲和大盲都接近九成。',
      '所以面對一開一跟，先看平跟要花多少，誰還能讓你看不到翻牌。接著才看加注能打掉什麼牌，和被跟注時自己的踢腳還有多少用。'
    ],chart:chart('同一桌直接推 25bb，AQo 比 AJo 多賺多少？',
      ()=>together(id=>round(handEV(id,'AQo','RAI')-handEV(id,'AJo','RAI'))),
      '每列只有手牌不同，兩家的行動和後面還有幾個人都不變。這是兩手全下的 EV 差，尚未拿 AQo 跟自己的其他選項比較。',null,'bb')}
  ]
});

const paid=first.map(id=>nodes[id].parent);
const openers=[...new Set(paid.map(id=>nodes[id].parent))];
const hero='AsJd',withQueen='AsQd';
const aq=h=>h.startsWith('AQ'),ak=h=>h.startsWith('AK');
const seatsFor=(match,cards=hero)=>paid.flatMap((id,i)=>{
  const w=holdingShares(id,cards,match);
  const [open,call]=[nodes[nodes[id].parent].actor,nodes[id].actor];
  return [[open+' 開，'+call+' 跟，開池者',percent(w.opener)],[open+' 開，'+call+' 跟，跟注者',percent(w.response)]];
});
const either=(i,cards,match)=>percent(eitherPlayerHas(paid[i],cards,match));
const caller=withSqueezeStudy({
  id:'squeeze-quarter-caller',title:'UTG 開池，HJ 跟注。拿 AJo 比較擔心哪一家有 AQ？',
  focus:'AJo',holding:hero,nodeIds:[big,cutoff,small,...paid,...openers],
  tags:[...tags,'AJo','AQo','AQs','平跟','阻擋效應'],
  intro:'25bb，UTG 開到 2.1bb，UTG+1 和 LJ 都棄牌，HJ 跟注，後面棄到大盲。你拿到 A♠️J🔷。想判斷這手牌適不適合 squeeze，先看一個很容易想反的地方。',
  question:'拿到 AQ，UTG 幾乎每次都會開到 2.1bb，HJ 卻有一部分會再加注。既然他只有跟注，現在比較可能拿到 AQ 的是誰？',
  feedback:'這一桌，HJ 比 UTG 更常拿著 AQ。可是同一個 HJ，只要把開池的人往後移一位，手裡有 AQ 的機會就少了一些。先分清楚哪兩個比例容易混在一起。',
  rule:'拿到某一手牌多常跟，跟注範圍裡有多少這手牌，分母完全不同。看到平跟，先把對手會再加注的強牌扣掉，再看留下來的強牌占平跟範圍多少。',
  transfer:'假設對手開始把所有 AQo 拿去 3bet，現在 HJ 只有平跟。是不是可以把 AQ 從他的範圍全部刪掉？',
  resolution:'AQs 還在。要算 AQ 剩多少，除了拿掉那幾組 AQo，整個跟注範圍也得一起縮小。如果他還把某些原本會棄的牌改成平跟，比例又會再變。',
  sections:[
    {title:'如果先發給他 AQ，他會怎麼打？',paragraphs:[
      'UTG 拿到 AQo、AQs，每次都開到 2.1bb。輪到 HJ，AQs 每次跟注，AQo 只有約 56% 會跟。先不管手上的 A♠️，十二組 AQo 大約留下 6.7 組。',
      '所以 UTG 開池的範圍裡有十六組 AQ，HJ 跟注的範圍裡只有約 10.7 組。只比組合數，確實是 UTG 比較多。'
    ],chart:chart('先固定手牌，開到 2.1bb 和跟注各有多常發生？',
      ()=>['AQo','AQs'].flatMap(h=>[
        ['UTG 拿 '+h+' 開池',rate(nodes[paid[2]].parent,'R2.1',h)],
        ['HJ 拿 '+h+' 跟注',rate(paid[2],'C',h)]
      ]),'開池率用 UTG 自己拿到這手牌的次數來算，跟注率只看前面已經開池的情況。',['raise','call','raise','call'])},
    {title:'可是現在你先看到的，是一家開池、另一家跟注',paragraphs:[
      'UTG 拿所有起手牌的約 18% 開池。HJ 跟注只用約 7.5%。雖然跟注範圍裡的 AQ 組數比較少，能跟進來的其他牌少得更多。',
      '接著拿走你的 A♠️J🔷。每次先發兩張給 UTG，再從剩下的牌裡發兩張給 HJ。每一種不重複的配對，都按 UTG 的開池頻率和 HJ 的跟注頻率計算。',
      '已經知道 UTG 開池、HJ 跟注，UTG 有 AQ 的機率約 5.66%，HJ 卻有 8.87%。兩家也有約 0.33% 同時拿著 AQ。把前兩個數字相加，得扣掉重複算到的這一次。',
      '這裡只估這兩家。前面其他位置棄掉哪些底牌會改變剩餘的牌，沒有一起模擬。後面的比較也用同一個算法。'
    ],chart:chart('大盲拿 A♠️J🔷，看到這兩個動作後，AQ 在誰手上？',()=>{
      const w=holdingShares(paid[2],hero,aq);
      return [['UTG 有 AQ',percent(w.opener)],['HJ 有 AQ',percent(w.response)],
        ['兩家都有',percent(w.both)],['至少一家有',percent(w.either)]];
    },'前兩列都把兩家同時有 AQ 的情況算進去。最後一列只計一次。')},
    {title:'開池者往後換一位，誰手裡的 AQ 變少？',paragraphs:[
      'UTG 先棄牌，改成 UTG+1 開，HJ 一樣跟注。HJ 的 AQs 從每次都跟變成約 75% 跟，AQo 也從 56% 降到約 38%。這一下，跟注範圍裡的 AQ 從將近 9% 降到約 6%。',
      '再把跟注的位置換成 CO。CO 拿 AQo 跟注的比例還有約 34%，跟 HJ 的 38% 差不算多。但 CO 整體跟注率從 HJ 的 7.5% 增加到約 10.7%。其他跟注的手牌多了，AQ 就只占約 4%。',
      '同樣知道前面有兩家進池，這次反而比較可能是開池者拿著 AQ。'
    ],chart:chart('你固定拿 A♠️J🔷，兩個位置各有多常拿著 AQ？',()=>seatsFor(aq),
      '前兩列是 UTG+1 和 HJ，中間兩列保留開池者換跟注者，最後兩列回到原本 UTG 和 HJ 的例子。')},
    {title:'把 AQ 換成 AK，還能這樣想嗎？',paragraphs:[
      'AK 當然也能在兩家都中 A 時壓制 AJo。可是這三組對手裡，拿 AK 面對開池，都選擇再加注。',
      '所以你會擔心跟注者有 AQ，卻不用因為他會拿 AK 進池，就把所有 AK 都留在平跟範圍裡。實戰如果知道這個人喜歡用 AK 平跟，才把它加回去。'
    ],chart:chart('同樣先看到開池和跟注，這次只找 AK',()=>seatsFor(ak),
      '零只代表這套策略裡 AK 沒有選跟注。原本的開池者還能有 AK。')},
    {title:'回到 AJo，哪一桌最容易遇到更大的 Ax？',paragraphs:[
      '把兩邊的 AQ 和 AK 合在一起，UTG 開池、HJ 平跟這桌，至少一家有 AK 或 AQ 的機率接近兩成。三桌裡反而是這桌最高。',
      '這桌的大盲 AJo 卻有約四分之三跟注。原因是大盲只要再出 1.1bb，而且翻前不會再有人加注。前面兩家可能有比你大的 A，跟你能不能用好價格跟注，兩件事可以同時成立。'
    ],chart:chart('固定拿 A♠️J🔷，前兩家至少一位有 AK 或 AQ',
      ()=>together((id,i)=>either(i,hero,h=>ak(h)||aq(h))),
      '只看會靠更大踢腳壓制 AJo 的 Ax。AA、JJ 以及其他口袋對另外計算。')},
    {title:'只換掉手上的 J，對手的 AQ 也變少了',paragraphs:[
      '假設你拿 A♠️J🔷。從你的角度，桌上還剩三張 A 和四張 Q，對手最多有十二組 AQ。改拿 A♠️Q🔷，現在只剩三張 Q，能配出的 AQ 變成九組。',
      '這只是第一個影響。即使對方真的拿著剩下那九組 AQ，你也從踢腳落後，變成同點數兩張牌。只是拿不同花的 AQ，碰到對手的 AQs，還是少了一些同花的機會。'
    ],chart:chart('只換自己的手牌，前兩家至少一位拿著 AQ 的比例',
      ()=>first.flatMap((id,i)=>[hero,withQueen].map((h,j)=>[
        names[i]+(j?'，AQo':'，AJo'),either(i,h,aq)
      ])),'每兩列的開池和跟注位置相同，兩家的組合都重新扣牌。')},
    {title:'現在還有多少更大的 Ax 壓制你？',paragraphs:[
      '換成 AQo，能靠踢腳贏過你的只剩 AK。三桌都還有約 5% 的機會遇到，絕大部分都在最初開池的人手上。',
      '剛才拿大盲的 AJo，最擔心遇到更大 Ax 的那桌約 19%。換成 AQo，這一桌只剩不到 6%。先前兩手牌推 25bb 的 EV 差了約 2bb，這裡已經能看出其中一個原因。'
    ],chart:chart('固定 A♠️Q🔷，至少一位對手拿著 AK 的機率',
      ()=>together((id,i)=>either(i,withQueen,ak)),
      '這是兩家依序開池和跟注後的牌。不能當成對方跟注全下後有多少 AK。')},
    {title:'換個方向，AQ 現在可以壓制誰？',paragraphs:[
      '拿 AQo，你並不想把所有比自己弱的牌都打掉。如果前面兩家有 AJ，可能願意用它跟你的加注，你就有機會在兩家都中 A 時向它拿價值。',
      '三桌至少一家有 AJ 的機會還有約 13% 到 15%。這些牌接下來會不會跟注，得看你用了多大的尺寸，最初開池的人又會怎麼回應。'
    ],chart:chart('手上是 A♠️Q🔷，前面兩家至少一位拿著 AJ 的比例',
      ()=>together((id,i)=>either(i,withQueen,h=>h.startsWith('AJ'))),
      '判斷一手牌跟誰打得好，先確認它能不能遇到那些對手，再看對手會不會繼續。')}
  ]
});

const spots=[
  ['sq-d25-UTG-HJ-CO','sq-d25-UTG-HJ-BTN','sq-d25-UTG-HJ-SB',big],
  [cutoff,'sq-d25-UTG+1-HJ-BTN','sq-d25-UTG+1-HJ-SB','sq-d25-UTG+1-HJ-BB'],
  ['sq-d25-UTG+1-CO-BTN',small,'sq-d25-UTG+1-CO-BB']
];
const front=['UTG、HJ','UTG+1、HJ','UTG+1、CO'];
const smalls=spots.map(ids=>ids.at(-2));
const preceding=[paid[2],paid[0],paid[1]];
const atSmall=f=>smalls.map((id,i)=>[front[i],f(id,i)]);
const ajPair=f=>smalls.flatMap((id,i)=>['AJo','AJs'].map(h=>[front[i]+'，'+h,f(id,h)]));
const risk=(cards,matches)=>atSmall((_,i)=>percent(eitherPlayerHas(preceding[i],cards,matches)));
const biggerAce=h=>ak(h)||aq(h);
const pushOverCall=(id,h)=>round(handEV(id,h,'RAI')-handEV(id,h,'C'));
const aceJack=withSqueezeStudy({
  id:'squeeze-quarter-ace-jack',title:'25bb 小盲的 AJs，怎麼從九成平跟變成每次都推？',
  focus:'AJs',holding:'AsJs',tags:[...tags,'UTG','UTG+1','HJ','BTN','AJs','AJo'],
  nodeIds:[smalls[1],smalls[0],small,...spots[1].slice(1).filter(id=>id!==smalls[1]),spots[2][0],spots[2][2],...paid,...openers],
  intro:'UTG+1 開到 2.1bb，HJ 跟注，棄牌到你。在小盲拿到 A♠️J♠️，還有一個大盲沒行動。全桌 25bb。',
  question:'AJs 翻後很好打，補 1.6bb 跟進去看翻牌，會少賺很多嗎？',
  feedback:'這一桌，跟注比加注少賺約 0.08bb。如果早一個位置開池，平跟卻是最常見的打法。這兩桌都由 HJ 平跟，先看看他的範圍有什麼變化。',
  rule:'站在小盲，先固定自己的價格，再換開池和跟注的位置。平跟變得更賺，還是可能要改成加注。回頭看前面兩家拿更好的 Ax 跟你打大底池的機會有多少。',
  transfer:'UTG+1 開池、CO 跟，換成你在大盲拿 AJs。和小盲一樣每次都推嗎？',
  resolution:'大盲約四分之一推，其餘加到 8.5bb。兩種加注的 EV 同為 1.772bb。這次換了位置，連能選的尺寸也不同。',
  sections:[
    {title:'先從 UTG 開池的那一桌看起',paragraphs:[
      'UTG 開到 2.1bb，HJ 平跟。小盲拿 AJs，原解約 92% 平跟，另外約 8% 加到 7.6bb。兩個打法幾乎一樣好。',
      '直接推也賺，只是比平跟少約 0.04bb。當後面只剩大盲，有機會用 1.6bb 拿 AJs 看翻牌，這個選項本來就很有價值。'
    ],chart:chart('UTG 開、HJ 跟，小盲拿 AJs 各賺多少？',
      ()=>choices(smalls[0],'AJs'),'已經放進去的 0.5bb 不再算一次。',['call','raise','jam'],'bb')},
    {title:'讓 UTG 棄牌，換 UTG+1 開池',paragraphs:[
      'HJ 還是平跟。小盲拿 AJs 現在只剩約 0.5% 平跟。加到 7.1bb 和直接推都比平跟多賺約 0.08bb。',
      '留意這手平跟的 EV。從 0.69bb 增加到約 0.88bb，怎麼跟起來更賺，反而幾乎不跟了？先把前面兩家的牌攤開看。'
    ],chart:chart('UTG+1 開、HJ 跟，小盲拿 AJs 各賺多少？',
      ()=>choices(smalls[1],'AJs'),'非全下的尺寸從 7.6bb 換成 7.1bb。兩桌平跟都要補 1.6bb，直接推都要再放 24.5bb。',['call','raise','jam'],'bb')},
    {title:'同一個 HJ 跟了差不多一樣多的牌',paragraphs:[
      '對 UTG，HJ 有 7.50% 平跟。換 UTG+1 開，HJ 有 7.53% 平跟。光看這兩個數字，很難解釋小盲為什麼改了這麼多。',
      '再加一桌。還是 UTG+1 開池，這次 HJ 棄牌，CO 平跟。CO 總共會跟約 10.7%，比 HJ 寬了不少。'
    ],chart:chart('前一家開到 2.1bb，後一家有多常跟注？',
      ()=>atSmall((_,i)=>rate(preceding[i],'C')),'這張圖從第一個跟注者的視角看，還不知道小盲拿了哪兩張。','call')},
    {title:'拿著 A♠️J♠️，前面有多常是 AK 或 AQ？',paragraphs:[
      '已經知道有人開池又有人跟，先把這兩個動作都做得出來的組合挑出來。你拿走了 A♠️，每一手 AK 和 AQ 都只剩三張 A 可以配。',
      'UTG 開、HJ 跟，前面至少一家有 AK 或 AQ 的機會約 19.4%。換 UTG+1 開，降到約 15.6%。其中 HJ 自己拿這兩手的機會，就從約 8.8% 降到 6.3%。讓 CO 平跟，兩家合計又降到約 13.7%。'
    ],chart:chart('小盲拿 AJs，至少一家有 AK 或 AQ 的機率',
      ()=>risk('AsJs',biggerAce),'剔除重複用牌，依照兩家的開池和平跟頻率加權。沒有模擬其他人拿什麼棄牌，也沒假設 AQ 一定跟注全下。')},
    {title:'先只看小盲平跟',paragraphs:[
      '拿 AJs 平跟，碰到 AK 或 AQ 的次數減少，翻到 A 的時候碰到更好踢腳的風險也跟著下降。三桌依序去看 HJ、HJ 和 CO 的策略。拿 ATs 每次都跟，拿 A9s 平跟的頻率則從約 72% 增加到 92%，最後一桌也變成每次都跟。',
      '從第一桌到第三桌，小盲平跟的 EV 多了約 0.35bb。接下來把相同的三桌改成直接推。'
    ],chart:chart('小盲的 AJs 補 1.6bb 各賺多少？',
      ()=>atSmall(id=>handEV(id,'AJs','C')),'三桌都有翻後沒位置的問題，跟進來的人和他們拿的牌卻不同。','call','bb')},
    {title:'再比直接推，三桌的落差更明顯',paragraphs:[
      '從第一桌到第三桌，推的 EV 多了 0.61bb。比起平跟多出來的 0.35bb，足夠讓原本排在平跟後面的全下，換到前面。',
      '直接全下，一次就要放進剩下的 24.5bb。被更好的 Ax 跟注時，不能再靠翻牌後的行動少輸。如果大盲、開池者和平跟者三家都棄牌，你就能直接拿下 6.7bb 的底池。這兩件事都要算進去。'
    ],chart:chart('小盲的 AJs 直接推 25bb 各賺多少？',
      ()=>atSmall(id=>handEV(id,'AJs','RAI')),'第三桌加到 7.1bb 賺 1.227bb。全下再多賺約 0.03bb，原解每次都推。','jam','bb')},
    {title:'拿 AJo 能不能照著做？',paragraphs:[
      '把 J♠️ 換成 J🔷。A♠️ 還在，對手要拿 AK 或 AQ，一樣只有三張 A 可以用。三桌撞到這些牌的機率都只差不到 0.1 個百分點。',
      '因此，如果發現 AJo 和 AJs 打法差很多，光講手上那張 A 可以擋掉強牌，就解釋不完。'
    ],chart:chart('小盲拿 AJo，至少一家有 AK 或 AQ 的機率',
      ()=>risk('AsJd',biggerAce),'踢腳的花色也會影響其他牌能湊出幾組，所以比例很接近，未必完全一樣。')},
    {title:'J 的花色先幫平跟多賺多少？',paragraphs:[
      '小盲平跟有機會打多人底池，A♠️J♠️ 可以用兩張底牌一起做出最大的同花。假設翻牌是 K♠️8♠️3🔷，A♠️J♠️ 有堅果同花聽牌，換成 A♠️J🔷 就得轉牌和河牌都發黑桃。',
      '回到翻前，三桌 AJs 平跟都比 AJo 多賺至少半個盲注。這是所有翻牌和後續行動加起來的差距。'
    ],chart:chart('小盲平跟，同一桌比較 AJo 和 AJs',
      ()=>ajPair((id,h)=>handEV(id,h,'C')),'每兩列固定前面兩家，翻牌例子用來說明同花的好處。','call','bb')},
    {title:'同花的好處，全下以後還在',paragraphs:[
      '全下被跟注，轉牌和河牌一定會發完。AJs 能用同花反超更好的 Ax，遇到口袋對也多一種贏法。三桌從 AJo 換成 AJs，全下相對於平跟都變得更有利。',
      '最後一桌，AJo 推跟平跟只差約 0.003bb。換成 AJs，推已經比跟多賺約 0.22bb。其他人拿到 AK、AQ 的機會明明差不多，自己被跟注以後能分到多少底池，還是會改變決定。'
    ],chart:chart('小盲直接全下，比平跟多賺多少？',
      ()=>ajPair(pushOverCall),'正值是全下比較好。AJo 在第三桌的微小差距可能受收斂誤差影響。',null,'bb')},
    {title:'同樣拿 AJs，只有小盲改得這麼多嗎？',paragraphs:[
      'UTG+1 開，先讓 HJ 跟，換你坐 BTN。平跟可以確保翻後有位置，直接推比跟少賺約 0.13bb。坐大盲，補 1.1bb 就能看翻牌，直接推也比平跟少賺約 0.04bb。',
      '再換成 CO 跟。BTN 推跟平跟幾乎打平，大盲推比平跟多賺約 0.15bb。兩次比較都是小盲最願意放棄平跟，因為平跟既不能結束翻前行動，翻後也每次都沒位置。'
    ],chart:chart('UTG+1 開，AJs 在不同位置推比平跟多賺多少？',
      ()=>[1,2].flatMap(i=>spots[i].slice(-3).map(id=>[(i===1?'HJ':'CO')+' 跟，'+nodes[id].actor,pushOverCall(id,'AJs')])),
      '只比較推和跟。若還能非全下加注，再把那個選項也算進來。',null,'bb')}
  ]
});

const faceBig='sq25-BB-RAI-UTG';
const faceEight='sq25-BB-R8.1-UTG';
const kings=['KJs','KQs'];
const kingRows=read=>kings.map(h=>[h,read(h)]);
const onePair=read=>spots[0].flatMap(id=>kings.map(h=>[nodes[id].actor+' '+h,read(id,h)]));
const openCalls=h=>versus(faceBig,h,'C');
const queens=['AQo','AQs'];
const kingJack=withSqueezeStudy({
  id:'squeeze-quarter-king-jack',title:'兩手推 25bb 都賺 1.012bb，怎麼大盲只推 KJs，不推 KQs？',
  focus:'KJs',holding:'KsJs',tags:[...tags,'UTG','HJ','BTN',...kings,'阻擋效應'],
  nodeIds:[big,faceBig,faceEight,...spots[0].slice(0,3),paid[2],openers.find(k=>nodes[k].actor==='UTG')],
  intro:'八人桌，每人 25bb。UTG 開到 2.1bb，HJ 平跟，棄牌到大盲。你拿 K♠️J♠️，補 1.1bb 就能看翻牌。換成 K♠️Q♠️，價格一樣。',
  question:'如果只能選一手拿去推，為什麼會挑踢腳比較小的 KJs？',
  feedback:'KJs 跟 KQs 直接推都很賺。兩手最大的差別，在於你按下全下之後，放棄了多好的平跟。先把這件事看清楚，再回去看 UTG 會拿什麼跟你。',
  rule:'想用阻擋效應解釋全下，先分清楚擋掉的是對手要跟的牌，還是希望他棄掉的牌。接著回來比自己的平跟 EV。更容易讓對手棄牌的那一手，有時反而更想留在平跟。',
  transfer:'如果換你在 BTN，還是 UTG 開、HJ 跟。KJs 直接推比平跟好，KQs 呢？',
  resolution:'KJs 推多賺約 0.04bb。KQs 推少賺約 0.01bb，兩個選項很接近。大盲能用 1.1bb 結束翻前行動，KQs 平跟的好處才特別明顯。',
  sections:[
    {title:'先把 CO 到大盲走一遍',paragraphs:[
      '同樣是 UTG 開、HJ 跟。手上有 K♠️，另一張是 J♠️ 或 Q♠️。CO 拿 KJs 每次都推，拿 KQs 卻每次都跟。到 BTN，KJs 仍然全推，KQs 只有約 1% 全下。',
      '到了大盲，KJs 還會推約 42%，KQs 卻一次都不推。如果把全下頻率當成這手牌推起來有多賺，接下來的結果可能會讓你意外。'
    ],chart:chart('輪到這一位時，拿 KJs 和 KQs 推 25bb 的比例',
      ()=>onePair((id,h)=>rate(id,'RAI',h)),
      '每兩列只換踢腳。中間的人都已棄牌，後面還沒行動的人數隨位置改變。','jam')},
    {title:'換成 Q，平跟突然多了 0.338bb',paragraphs:[
      '大盲拿 KJs，推賺 1.012bb。拿 KQs，推也賺 1.012bb，原解顯示到小數第三位剛好相同。',
      '平跟呢？KJs 約賺 0.92bb，KQs 約賺 1.26bb。於是 KJs 全下比平跟多賺約 0.09bb，KQs 全下卻要犧牲 0.25bb。'
    ],chart:chart('大盲拿兩手同花 K，分開比較推和跟的 EV',
      ()=>['RAI','C'].flatMap((c,i)=>kings.map(h=>[h+(i?' 平跟':' 推'),handEV(big,h,c)])),
      '這裡的全下 EV 已經包括 UTG 和 HJ 所有後續回應。',['jam','jam','call','call'],'bb')},
    {title:'那 KJs 為什麼沒有每次都推？',paragraphs:[
      '除了跟和推，還能加到 8.1bb。大盲拿 KJs 這樣打約賺 1.015bb，跟推幾乎打平。原解約 58% 加到 8.1bb，其餘直接推。',
      '記得這手 KJs 喜歡加注就很有用。至於一定要分多少去推，0.003bb 的差距本身就可能受收斂誤差影響。'
    ],chart:chart('大盲的 KJs，三種繼續方式各賺多少？',
      ()=>choices(big,'KJs'),'推和平跟的差距，明顯大於推和加到 8.1bb 的差距。',['call','raise','jam'],'bb')},
    {title:'直接推，能打掉開池者的哪些牌？',paragraphs:[
      'UTG 面對大盲全下，KQ 和 AJ 都棄牌。你拿 KJs，UTG 還有十二組 KQ 和十二組 AJ 可以被你打掉。兩種牌都跟你共用一個點數，而且另一張牌更大。',
      '換成 KQs，UTG 剩九組 KQ、十六組 AJ。現在棄掉的 KQ 和你點數一樣，AJ 和你也沒有相同的點數了。即使對方都是棄牌，讓他放棄的權益也會不同。'
    ],chart:chart('大盲推，UTG 會棄掉幾組 KQ 和 AJ？',
      ()=>[['KQ',['KQs','KQo']],['AJ',['AJs','AJo']]].flatMap(([name,hs])=>kings.map(h=>[h+' 打掉 '+name,round(combinations(faceBig,'F',hs,h))])),
      '先固定大盲的底牌，只數 UTG 實際會開池又棄掉的組合。還沒扣除 HJ 可能拿走的牌。',null,' 組')},
    {title:'再看對手願意跟的那一段',paragraphs:[
      'UTG 的 AQs 每次都跟，AQo 也有約 89% 會跟。大盲拿 KJs，沒有擋到其中任何一組。換 KQs，手上的 Q 先拿掉一組 AQs、三組 AQo。',
      '把跟注頻率乘回去，UTG 用 AQ 跟注全下的組合從約 14.70 組降到約 11.03 組。'
    ],chart:chart('大盲推，UTG 願意用幾組 AQ 跟注？',
      ()=>kingRows(h=>round(combinations(faceBig,'C',queens,h))),
      'AQo 只有部分跟注。KQs 雖然擋掉四組 AQ，真正減少的跟注約為 3.68 組。','call',' 組')},
    {title:'把 UTG 整段開池範圍算回來',paragraphs:[
      '已知大盲拿 KJs，只扣這兩張牌，UTG 估計約 26.7% 會跟注全下。大盲拿 KQs，降到約 25%。手上有 Q，確實比較容易打掉最初開池的這一家。',
      '不過有一個很重要的問題。UTG 少拿 AQ 跟，假如他還是有 AQ，大盲比較希望自己拿 KJs 還是 KQs？'
    ],chart:chart('已知 UTG 開到 2.1bb，面對大盲推的估計跟注率',
      ()=>kingRows(h=>percent(openCalls(h).share)),
      '每一列用扣牌後 UTG 跟注的組合除以開池組合。HJ 還有行動權，不能把 UTG 棄牌當成大盲已經贏了。','call')},
    {title:'對手真的有 AQ，就不想拿到那張 Q 了',paragraphs:[
      '單挑 AQo，KJs 約有 40.8% 權益，KQs 卻只剩 29.5%。因為兩邊一起中 Q，AQ 還有 A 踢腳。拿 KJs 中 J，至少有一對可以領先對手的 A 高。',
      '這兩件事同時成立。拿 KQs 比較不會碰到 AQ，真的碰到的時候卻輸得更多。'
    ],chart:chart('對手拿 AQ，哪一手同花 K 的單挑權益高？',
      ()=>queens.flatMap(v=>kings.map(h=>[h+' 對 '+v,percent(openCalls(h).kept.find(a=>a.name===v).eq)])),
      '每組對戰抽樣 25 萬次。算單挑時，沒有假設 HJ 拿什麼牌棄牌。')},
    {title:'暫時把 AQ 從跟注範圍移除',paragraphs:[
      '只跟 UTG 願意跟注的牌單挑，KJs 有約 34.0% 權益，KQs 約 32.8%。現在拿掉 UTG 的 AQ，其他跟注都不動，反而變成 KQs 比較高。',
      '這就能看出 AQ 對順序的影響。至於大盲要不要推，還得放回 UTG 棄牌的時候，和 HJ 願意跟進來的時候。'
    ],chart:chart('對 UTG 的跟注範圍，拿掉 AQ 前後的單挑權益',
      ()=>[false,true].flatMap(drop=>kings.map(h=>[h+(drop?' 拿掉後':' 原範圍'),drop?equityWithout(openCalls(h),queens):percent(openCalls(h).eq)])),
      '只改單挑的比較範圍。沒有重新求解，也沒有用這個數字直接算大盲推的 EV。')},
    {title:'如果只加到 8.1bb，剛剛那些牌就不一定會走',paragraphs:[
      'UTG 的 KQs 面對 8.1bb，約 57% 平跟。AJs 更是約 83% 跟注、17% 反推。這兩手面對 25bb 原本都會棄牌。',
      'KJs 用 8.1bb 的代價，就是要帶著這些可能壓制你的牌去看翻牌，或是遇到全下。好處是對手棄牌時，不需要先冒 24bb 的風險，也保留了被平跟以後的選擇。'
    ],chart:chart('大盲加到 8.1bb，UTG 的 KQs 和 AJs 怎麼繼續？',
      ()=>['C','RAI'].flatMap((c,i)=>['KQs','AJs'].map(h=>[h+(i?' 反推':' 平跟'),rate(faceEight,c,h)])),
      '這一次固定 UTG 的牌，看他對大盲整段加注範圍的回應。',['call','call','jam','jam'])},
    {title:'回到剛開始的四個位置',paragraphs:[
      '固定 UTG 開、HJ 跟，CO、BTN、小盲和大盲的 KJs，推都比平跟賺。換成 KQs，四個位置就都沒有靠推贏過平跟。',
      '小盲的 KQs 只差約 0.002bb，到了大盲卻差到 0.25bb。看到 KQs 擋住很多強牌，下一步記得問自己，補 1.1bb 就能看翻牌，放掉這個選項要花多少代價？'
    ],chart:chart('每個位置拿 KJs 或 KQs，推比平跟多賺多少？',
      ()=>onePair(pushOverCall),'先比這兩個選項。在小盲和大盲，別漏了非全下加注。',null,'bb')}
  ]
});

export const squeezeQuarter=[price,caller,aceJack,kingJack];
