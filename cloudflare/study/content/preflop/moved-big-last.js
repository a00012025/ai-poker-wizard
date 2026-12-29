import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';
import {potLayers} from '../../pot-layers.js';
import {percent,versus} from '../core/defence-ranges.js';
import {pairedMass} from '../icm/paired-ranges.js';
import {call,deal,hurdle,opening,paired,price,rows,share,shove,subset} from './moved-big-evidence.js';

const u='response-8011-UTG-R2-F-F-F-F-F-R7-',s='response-8011-SB-R2-F-F-F-F-F-R7-';
const high=u+'RAI',low=u+'R14',highSB=s+'RAI-F',lowSB=s+'R14-F';
const behind='response-8011-cold-BB',wait=[high,behind],seats=['UTG','BB'];
const earlySB='cold-8011-UTG-SB',lateBTN='as30-BTN';
const flat=(id,h)=>rate(id,'C',h);
const equity=(id,h)=>versus(opening(id),h,shove(opening(id))).eq;
const round=x=>+x.toFixed(3);

function everyoneCalls(){
  const all=(id,names)=>{
    const n=nodes[id];
    return potLayers(names.map(seat=>({seat,folded:false,paid:Math.min(34,n.stacks[n.positions.indexOf(seat)])}))).pots;
  };
  const a=all(high,['UTG','SB','BB']),b=all(behind,['CO','BTN','SB','BB']);
  return [['UTG，主池',a[0].amount],['兩盲邊池',a[1].amount],
    ['BB，主池',b[0].amount],['BTN 和兩盲',b[1].amount],['只剩兩盲',b[2].amount]];
}

const tens={
  id:'moved-big-last-tens',title:'兩次底池都有 44bb，TT 單挑算起來都能跟，原解怎麼都棄得多？',
  ...deal('TsTd',[behind,high],['UTG','CO','BTN','SB','34bb','冷 4bet','TT','AQs','JJ','AKo','邊池'],
    {[earlySB]:'AA',[lateBTN]:'AA'},[earlySB,lateBTN,'s17657-UTG','s17657-CO']),
  focus:'TT',
  intro:'八人桌，均碼 30bb，只算籌碼。CO 開到 2bb，BTN 加到 6bb，小盲有 36bb，推到有效的 34bb。你在大盲拿 T♠️T🔷，剛好有 34bb。底池 44bb，跟注還要 33bb。',
  question:'假設 CO 和 BTN 都棄牌，你對小盲約有 46% 權益，高過單挑打平要的 43%。現在要跟嗎？',
  feedback:'原解拿 TT 約 95% 棄牌，跟注少約 0.54bb。小盲已經加到所有人都要打光的尺寸，卻還有兩家能在你後面跟。先用同桌另一個 44bb 的底池，看看哪一筆籌碼未必屬於你。',
  sections:[
    {title:'先看坐在 UTG 的時候，誰能拿回 12bb？',paragraphs:[
      '同一桌，你換到 UTG，有 22bb，開到 2bb。五家棄牌，小盲加到 7bb，大盲推 34bb。連同 1bb 前注，底池也是 44bb。你只剩 20bb，怎麼算都跟不到 34bb。',
      '如果小盲棄牌，大盲多推的 12bb 會退回。你跟完，底池只有 44 加 20 再減 12，等於 52bb。原本坐大盲那一手，如果 CO 和 BTN 都棄，你能跟足小盲的 34bb，最後就有 77bb。'
    ],chart:chart('假設你跟注，身後的人全棄，最後能爭多少？',()=>wait.flatMap((id,i)=>{
      const {cost,refund,final}=price(id);
      return [[seats[i]+' 補',cost],[seats[i]+' 跟，退回',refund],[seats[i]+' 跟，底池',final]];
    }),'前三列拿 22bb 在 UTG 開池，後三列拿 34bb 坐大盲。已投入的 2bb 或 1bb 都不必再補一次。',null,'bb')},
    {title:'單挑全下的人，TT 和 AQs 都有機會',paragraphs:[
      'UTG 補 20bb 爭 52bb，打平要約 38.46%。大盲補 33bb 爭 77bb，要約 42.86%。現在先只發你和最後推的那一家兩副底牌，連其他人的棄牌都先不考慮。',
      '你在 UTG 拿 TT，大盲的推牌裡有將近十六組 AK，還有 AQ 和 KQs。你在大盲拿 TT，小盲甚至會推不少 KJs 和 QJs。兩次都有不少對局是對手拿兩張高牌追你。'
    ],chart:chart('只對最後推的那一家，兩手權益有沒有高過單挑門檻？',()=>wait.flatMap((id,i)=>[
      [seats[i]+' 打平',hurdle(id)],...['TT','AQs'].map(h=>[seats[i]+' '+h,percent(equity(id,h))]),
    ]),'先看 UTG 對大盲，再看大盲對小盲。每列扣掉手上兩張牌，按對方實際推的組數加權。')},
    {title:'把單挑的假設換成籌碼',paragraphs:[
      '拿到 TT 時，大盲這一手估計分回 77bb 的 46.23%，約 35.60bb。扣掉跟注的 33bb，還有 2.60bb。UTG 那一手也多約 1.74bb。',
      '換成 AQs，兩次估計也都賺。你現在已經知道，如果其他人一定不跟，還忽略他們拿走了哪些牌，這個簡化算法會鼓勵你四次都跟。'
    ],chart:chart('把其他人都當作會棄牌，跟注比棄牌多贏多少？',paired(wait,seats,['TT','AQs'],(id,h)=>{
      const {cost,final}=price(id);
      return round(final*equity(id,h)-cost);
    }),'用上圖未取整的權益乘最後底池，再扣跟注額。接著對照原解。',null,'bb')},
    {title:'讓身後的人自己決定，四次都跌到零以下',paragraphs:[
      '原解裡，UTG 的 TT 跟下去少約 0.94bb，坐大盲也少約 0.54bb。兩次 AQs 都少約 1.16bb。你要是只照剛才的單挑門檻決定跟棄，四次都會選到 EV 比較低的跟注。',
      '大盲的 TT 還是有約 5.12% 跟注。光看這個比例，容易以為兩個選項幾乎打平。原解裡這兩個行動還差半個大盲以上，低頻跟注和 EV 的落差可能受收斂影響。實戰優先棄牌。'
    ],chart:chart('相同四手，原解跟注比棄牌多贏多少？',paired(wait,seats,['TT','AQs'],call),
      '單挑估計同時省略了後續跟注、不同玩家底牌不能重複，以及其他棄牌的影響。差額無法全歸到其中一項。',null,'bb')},
    {title:'底池變大，不代表你每一筆都能爭',paragraphs:[
      '假設 UTG 跟完，小盲也跟到 34bb。大盲原本會拿回的 12bb 留在桌上，小盲也放進最後的 12bb。這 24bb 是兩盲的邊池。UTG 能爭的只有三家各出 22bb 再加前注，一共 67bb。',
      '回到開頭，假設你在大盲跟完，24bb 的 CO 和 32bb 的 BTN 也都跟。四家先爭 24bb 乘四再加前注，合計 97bb。再往上，BTN 和兩盲各出 8bb，最後只剩兩盲各出 2bb。你三筆都能贏，最大的一筆卻要同時贏過三家。'
    ],chart:chart('假設還在場的人都跟滿，各池有多少？',everyoneCalls,
      '兩次都是假設所有人都跟到底。這張圖只算籌碼，沒有假定哪些牌一定會跟。',null,'bb')},
    {title:'回頭查一下，誰還可能有 AA？',paragraphs:[
      'UTG 那一手，小盲面對開池有約九成的 AA 加到 7bb。輪到你面對大盲全下，這條線仍然有約 5.41 組 AA，六組 KK 也都在。',
      '大盲那一手，BTN 原本拿 AA 大多平跟 CO，只有約 0.75 組加到 6bb，KK 也有約 1.88 組。這兩手少了很多，卻還有先開池的 CO。只盯著最後推的那一家，看不到這些牌。'
    ],chart:chart('身後還沒回應的 3bet 玩家，原本加進來幾組大對子？',()=>[
      ...['AA','KK'].map(h=>['小盲 7，'+h,handCombos(earlySB,h,'R7')]),
      ...['AA','KK'].map(h=>['BTN 6，'+h,handCombos(lateBTN,h,'R6')]),
    ],'只數到 3bet 為止。你拿 TT 不會直接擋到這兩種對子。還沒把其他人的底牌配進來。',Array(4).fill('raise'),' 組')},
    {title:'把兩張 T 各升一級',paragraphs:[
      '換成 JJ，對手原本六組 JJ 只剩一組，TT 卻從只剩一組回到六組。你現在還能壓住 TT。兩次原解拿 JJ 都跟注，分別多約 3.09bb 和 4.64bb。',
      '換成 AKo，AA 和 KK 也各少三組。你兩次都會跟，原本 AQs 的同花優勢還不足以彌補這裡的踢腳差距。實戰先查誰還能跟，再看自己是不是擋到那些人最容易留下來的牌。'
    ],chart:chart('原解裡，JJ 和 AKo 跟注比棄牌多贏多少？',paired(wait,seats,['JJ','AKo'],call),
      '每手都先列 UTG 面對大盲推，再列大盲面對小盲推。',null,'bb')},
  ],
  rule:'面對全下，先把身後全棄時的價格算清楚，再看身後還剩哪些強牌、有人跟時你能爭哪些池。',
  transfer:'UTG 跟到 22bb，小盲也跟到 34bb。UTG 拿到最大牌，大盲第二。大盲輸掉主池，還能拿回多少？',
  resolution:'大盲贏 24bb 邊池。他最後的 12bb 有小盲跟，所以要連小盲的 12bb 一起算。',
};

// Both seats had already acted when BB chose its size. The second response
// here is conditional on the opener folding, never on an opener's call.
function bothFold(first,second,hole){
  const mass=(id,fold)=>{
    const n=nodes[id],index=n.actions.findIndex(a=>a.code==='F');
    return h=>{
      const d=n.hands[h];
      return d?(fold?comboWeight(h,d,index):d.reach):0;
    };
  };
  const a=mass(first,false),b=mass(second,false),pass=mass(first,true);
  const all=pairedMass(hole,a,b);
  return {first:percent(pairedMass(hole,pass,b)/all),both:percent(pairedMass(hole,pass,mass(second,true))/all)};
}

const colors=['fold','call','jam','fold','call'];
const reactions=(raised,allIn)=>()=>[
  ['對 14，棄',rate(raised,'F')],['對 14，跟',flat(raised)],['對 14，再推',rate(raised,shove(raised))],
  ['對 34，棄',rate(allIn,'F')],['對 34，跟',flat(allIn)],
];

const king={
  id:'moved-big-last-king',title:'大盲冷 4b 到 14bb 或推 34bb，UTG 的棄牌率只差 0.01%？',
  ...deal('JsJd',[low,high,lowSB,highSB],['UTG','SB','34bb','冷 4bet','JJ','KQs','99','AQs'],
    {[opening(low)]:'KQs',[lowSB]:'99',[highSB]:'99'},[earlySB,'s17657-UTG']),
  focus:'JJ',
  intro:'八人桌，均碼 30bb，只算籌碼。你在 UTG 有 22bb，拿 J♠️J🔷 開到 2bb。五家棄牌，小盲有 36bb，加到 7bb。34bb 的大盲加到 14bb，現在底池 24bb。',
  question:'你會先補 12bb，留 8bb 看翻牌，還是推到 22bb？如果大盲一開始就推 34bb，你會不會拿更多手牌棄掉？',
  feedback:'拿 JJ，你約九成會推到 22bb。面對大盲直接全下則每次都跟。兩個尺寸讓 UTG 棄牌的比例幾乎相同，真正留給小盲的選擇卻差很多。',
  sections:[
    {title:'開到 2bb 的兩百四十組，留下幾組？',paragraphs:[
      '你看到大盲加到 14bb，能棄、跟到 14bb 或推到 22bb。把 UTG 開到 2bb 的牌全部加起來，約有 241 組。扣掉棄牌的部分，還願意玩的約四十組，當中只有不到一組會平跟。',
      '大盲改推 34bb，你仍然只跟到自己的 22bb。這次差不多還是那四十組，大致就是 JJ 到 AA 加上 AK。TT 和 AQs 兩次都幾乎全棄。'
    ],chart:chart('UTG 已經開池，大盲兩個尺寸各讓他怎麼回應？',reactions(low,high),
      '面對 14bb，能再推到 22bb。面對 34bb，投入最後 20bb 算跟注。',colors)},
    {title:'同樣要放進最後 20bb，JJ 的結果差多少？',paragraphs:[
      '大盲只加到 14bb，JJ 平跟多約 0.33bb，推到 22bb 多約 0.51bb。平跟留在手裡的 8bb 未必能帶去看翻牌，小盲還有籌碼可以再加。',
      '大盲直接推，你拿 JJ 跟倒是多約 3.09bb。你最多都打到 22bb，可是大盲直接推的範圍裡有約五組多 TT，加到 14bb 的 TT 卻不到一組。AA 又幾乎全在 14bb 裡。這次你想碰到的牌，反而比較常用大尺寸。'
    ],chart:chart('UTG 的 JJ 和 AKo，各種選擇比棄牌多贏多少？',()=>['JJ','AKo'].flatMap(h=>[
      [h+' 跟到 14',call(low,h)],[h+' 推到 22',gap(low,h,'RAI','F')],[h+' 跟注全下',call(high,h)],
    ]),'前兩列面對 14bb，第三列面對 34bb。每手都從開池後再次輪到 UTG 的決定算起。',null,'bb')},
    {title:'UTG 棄牌，這次輪到小盲',paragraphs:[
      '先把 JJ 放回牌堆。UTG 拿一手會棄的牌，輪到已經加到 7bb 的小盲。他有 36bb，大盲最多跟到 34bb。面對 14bb，小盲約 41% 推到有效的 34bb，另外約 7% 會平跟。',
      '直接面對 34bb，小盲約 45% 會跟。和剛才平跟加再推的比例相比，繼續打的牌少了約 4%。大盲把加注從 14bb 改成全下，比較常打掉的是這一家。'
    ],chart:chart('同樣先加到 7bb，UTG 棄後，小盲怎麼回應？',reactions(lowSB,highSB),
      '只算 UTG 已經棄牌的情形。小盲推到 34bb 或跟到 34bb，都還留 2bb。',colors)},
    {title:'先只補 7bb，翻牌的空間剩多大？',paragraphs:[
      '小盲先前放的 7bb 已經在底池裡。再補 7bb 跟到 14bb，兩家各出 14bb，另有 UTG 的 2bb 和前注，翻牌底池 31bb。大盲只剩 20bb，小盲有 22bb，後面最多再打 20bb。',
      '大盲一開始就推，小盲要一次補 27bb，跟完會爭 71bb。兩條線如果最後都打光，總額一樣。可是先跟到 14bb，小盲可以等看到翻牌再決定，要承受大盲繼續下注的也是他。'
    ],chart:chart('小盲只跟注，大盲加到哪裡會留下翻後決定？',()=>{
      const a=price(lowSB),b=price(highSB);
      return [['跟 14，再補',a.cost],['翻牌底池',a.final],['翻後有效',b.cost-a.cost],['跟 34，再補',b.cost],['攤牌底池',b.final]];
    },'前面三列只算跟到 14bb，後面兩列是直接跟注全下。',null,'bb')},
    {title:'小盲哪些牌願意等翻牌？',paragraphs:[
      '小盲拿 99，起初面對 UTG 開池就有約 59% 直接推，留下約 2.49 組加到 7bb。遇到大盲加到 14bb，這裡約 1.71 組會跟，0.69 組推回去。',
      'AQs 則有約 3.86 組先加到 7bb，接著約 1.58 組平跟，2.28 組推。換成大盲直接全下，AQs 全部跟到底，99 還是有約 16% 會棄。只能跟或棄時，這兩手才拉開距離。',
      '別太在意 99 到底分多少去推。對 14bb，平跟多約 0.15bb，推多約 0.13bb，兩者很接近，比例可能受收斂誤差影響。'
    ],chart:chart('小盲的 99 和 AQs，各有多少跟注或推回去？',()=>['99','AQs'].flatMap(h=>[
      [h+' 跟 14',flat(lowSB,h)],[h+' 再推',rate(lowSB,'R34',h)],[h+' 跟 34',flat(highSB,h)],
    ]),'每手前兩列面對 14bb，第三列面對 34bb。分母只算先加到 7bb 的牌。',Array(2).fill(['call','jam','call']).flat())},
    {title:'回到大盲的 KQs，多少次兩家都棄？',paragraphs:[
      '現在大盲拿 K♠️Q♠️。把 UTG 開池和小盲加到 7bb 的底牌配起來，剔除三家拿到同一張牌的情形。UTG 估計約 87% 會棄，兩個尺寸仍然差不到 0.02%。',
      '再看兩家都棄牌的機率。從大盲加注時算起，加到 14bb 約有 48% 能直接贏下底池，推到 34bb 約有 52%。每一百次能多拿下三到四次，不表示一定要選全下。小盲若跟注，兩種尺寸在翻前投入的籌碼就差了 20bb。',
      '原解 KQs 加到 14bb 比棄牌多約 0.64bb，推到 34bb 多約 0.65bb。兩種打法都值得保留，這點差距比兩個尺寸各自的收益小得多。'
    ],chart:chart('固定大盲拿 KQs，估計多常能直接拿走底池？',()=>{
      const a=bothFold(low,lowSB,'KsQs'),b=bothFold(high,highSB,'KsQs');
      return [['加 14，UTG 棄',a.first],['推 34，UTG 棄',b.first],['加 14，兩家棄',a.both],['推 34，兩家棄',b.both]];
    },'四列都除以一開始符合條件的兩家配對組數。只估三家底牌，未估其餘五家的棄牌影響。',Array(4).fill('fold'))},
  ],
  transfer:'小盲面對大盲加到 14bb，99 有約 69% 會跟。把這個比例乘六組，會算出約四組跟注。漏了哪個動作？',
  resolution:'小盲最初必須先加到 7bb。只有 2.49 組 99 選這個尺寸，乘約 69% 才是約 1.71 組。',
  rule:'冷 4b 有兩家要過。先看開池者，再沿著他棄牌的分支看 3bet 的人還有幾種回應。',
};

const opened=['response-8011-BTN-F-F-F-F-F-R2-R6p5-RAI','response-8011-CO-F-F-F-F-R2-R6-F-R32'];
const raised=['response-8011-SB-F-F-F-F-F-R2-R6p5-RAI-F','response-8011-BTN-F-F-F-F-R2-R6-F-R32-F'];
const [small,button]=raised,actors=['小盲','BTN'];
const held=(id,h='AJo')=>versus(id,h,'C');

const jack={
  id:'moved-big-last-jack',title:'大盲推不動的 AJo，換你先 3bet，怎麼還能跟注全下？',
  ...deal('AsJd',[button,small,...opened],['CO','BTN','SB','32bb','34bb','冷 4bet','AJo','AJs','AQo','KJo'],
    {[small]:'ATo',[opened[0]]:'AJs',[opened[1]]:'AJs'},['cold-8011-BTN-SB',lateBTN,'s17657-BTN','s17657-CO']),
  focus:'AJo',
  intro:'八人桌，均碼 30bb，只算籌碼。CO 開到 2bb，你在 BTN 有 32bb，拿 A♠️J🔷 加到 6bb。小盲棄牌，大盲推到有效的 32bb，CO 也棄。你還要跟 26bb，現在底池有 41.5bb。',
  question:'你拿 AJo 願意跟嗎？倒回大盲推之前，大盲自己拿 AJo 卻每次都棄牌。為什麼你反而能跟到 32bb？',
  feedback:'你跟與棄只差約 0.002bb，原解約一半會跟。大盲若拿 AJo 推，在當時還要面對兩家可能跟注的人。輪到你，已經確定 CO 會放掉那 2bb，而且你先前投入了 6bb。',
  sections:[
    {title:'先把兩個 10.5bb 的底池走到最後',paragraphs:[
      '第一手，改成 BTN 開到 2bb，小盲加到 6.5bb。大盲看到 10.5bb，推到 34bb。BTN 整體約 11% 跟注。他棄牌時，換小盲決定，跟注率約 49%。',
      '第二手回到開頭。CO 開到 2bb，BTN 加到 6bb，小盲棄牌。大盲同樣看到 10.5bb，這次最多推到 32bb。CO 也約 11% 跟注。他棄牌以後，BTN 約 52% 會跟。'
    ],chart:chart('大盲直接推，開池者和原本 3bet 的人各有多常跟？',()=>[
      ['BTN 開池',flat(opened[0])],['CO 開池',flat(opened[1])],['BTN 棄，小盲跟',flat(small)],['CO 棄，BTN 跟',flat(button)],
    ],'前兩列是先開池的人。後兩列只算開池者棄牌，這些百分比不能直接相加。',Array(4).fill('call'))},
    {title:'兩個 11% 留下的牌，差在哪裡？',paragraphs:[
      'BTN 原本約有 659 組開到 2bb，CO 約 467 組。都只留一成多，BTN 還有約 74 組跟注，CO 約 50 組。就看 AQo 和 AJs。BTN 開池後拿 AQo 每次跟，拿 AJs 約 99.93% 跟。CO 開池後拿這兩手卻每次都棄。',
      'BTN 有 32bb，遇到大盲推到 34bb，自己最多再放 30bb。CO 有 24bb，面對 32bb 只需補 22bb。這裡反而是要補得少的 CO 更不想跟。他面對的大盲推牌和身後還能跟注的那一家都換了。'
    ],chart:chart('先開池的人拿 AJs、AQo 和 99，跟注比棄牌多贏多少？',
      paired(opened,['BTN 開','CO 開'],['AJs','AQo','99'],call),
      '每次輪到開池者時，都還有一家能跟。這是開池者這次決定的原解 EV 差。',null,'bb')},
    {title:'坐到大盲，拿 AJo 推能讓兩家都棄嗎？',paragraphs:[
      '這次讓你拿著 A♠️J🔷 坐大盲。先按兩人原本會開池和 3bet 的牌配對，剔除互相撞牌的組合，再算兩人都棄的比例。BTN 先開那一手約 46.78%，CO 先開約 45.46%。',
      '對 CO 和 BTN，大盲的 AJo 實際上都棄，這裡刻意讓它推，固定另外兩家原來的回應。再換成 A♠️J♠️，估計兩家都棄的比例仍約 45.46%。可是大盲拿 AJs 推能賺約 0.74bb，AJo 卻虧約 0.59bb。光算贏下眼前底池的機會，解釋不了這個差距。'
    ],chart:chart('固定大盲的兩張牌，試算他推完兩家都棄的比例',()=>[['AJo','AsJd'],['AJs','AsJs']].flatMap(([h,hole])=>
      opened.map((id,i)=>[h+'，'+nodes[id].actor+' 開',bothFold(id,raised[i],hole).both])),
      '按兩家已經自願入池的組合加權，開池者先棄，再算 3bet 的人也棄。沒還原先前棄牌的影響。',Array(4).fill('fold'))},
    {title:'大盲最想留下的 KJo 和 QJo 呢？',paragraphs:[
      'BTN 先開，小盲加到 6.5bb。大盲拿 AJo，原本看得到約十一組小盲的 KJo 和 QJo。現在大盲推、BTN 棄，這兩手卻一組也不跟，不能期待靠踢腳贏它們。',
      '小盲還會跟約五組多的 AT、A9、A8，另有將近一組 KJs。要是換成 CO 開池、BTN 加到 6bb，CO 棄牌後，這幾手在 BTN 跟注的牌裡全不見了。'
    ],chart:chart('扣掉大盲的 AJo，3bet 的人會拿幾組較弱的 A 或 J 跟？',()=>[
      ['AT、A9、A8',/^A[T98]/],['KJs',/^KJs$/],['KJo 和 QJo',/^[KQ]Jo$/],
    ].flatMap(([label,re])=>raised.map((id,i)=>[actors[i]+' '+label,subset(held(id),h=>re.test(h))])),
      '這裡只扣大盲兩張牌，按原本加注後再跟注全下的比例計數。第一列和第二列含同花與不同花。',Array(6).fill('call'),' 組')},
    {title:'比較大對子和大 A，這次誰更常有？',paragraphs:[
      '把 JJ 到 AA、AK 和 AQ 放在一起。扣掉大盲 AJo，小盲跟到底的牌裡約 31.27 組有這些牌，BTN 那邊只有約 17.13 組。',
      '先別急著說小盲比較難打。小盲全部跟注約 60.18 組，這批強牌約占 52%。BTN 總共只剩約 23.41 組，強牌卻占約 73%。同樣看到有人跟，後者更容易讓你的 AJ 只剩一張活牌，甚至中 A 也會輸踢腳。'
    ],chart:chart('開池者棄牌，另一家跟注還剩幾組？',()=>[
      ...raised.map((id,i)=>[actors[i]+' 所有跟注',+held(id).weight.toFixed(2)]),
      ...raised.map((id,i)=>[actors[i]+' 大對子與大 A',subset(held(id),h=>/^(AA|KK|QQ|JJ|AK|AQ)/.test(h))]),
    ],'後兩列只取 JJ 以上和 AK、AQ。組數已含先 3bet 又跟注的選擇，每手只扣大盲底牌。',Array(4).fill('call'),' 組')},
    {title:'都是被跟，AJo 差了將近 7%',paragraphs:[
      '只發兩家底牌，AJo 對小盲跟注範圍約有 38.34% 權益，對 BTN 只剩 31.49%。被 BTN 跟到 32bb，那次大盲投入的成本是 31bb，只能從 67.5bb 估計分回 21.26bb，約少了 9.74bb。',
      '換成 AJs，後一個數字增加到 35.14%，同樣被 BTN 跟注能多分回約 2.46bb。這是其中一種結果的改善。大盲真的選全下，還要算兩家都棄、只有 CO 跟和兩家都跟。'
    ],chart:chart('只對 3bet 後跟注全下的那一家，大盲能分到多少？',paired(raised,actors,['AJo','AJs','AQo'],
      (id,h)=>percent(held(id,h).eq)),
      '每手先看小盲，再看 BTN。忽略已棄牌者拿走哪些牌，這些權益只供單挑試算。')},
    {title:'最後，拿回 BTN 的 AJo',paragraphs:[
      '現在是你先加到 6bb，大盲推 32bb，CO 棄牌。你跟完爭的是兩家各 32bb，加上 CO 的 2bb、小盲的 0.5bb 和前注。再補 26bb 就能爭 67.5bb，約要 38.52% 權益。',
      '這次你拿 AJo 面對的是大盲願意推的所有牌，包含不少同花 KJ 和 QJ。你不需要面對上一張圖那批已經挑過一次的 BTN 跟注牌。原解裡 BTN 的 AJo 約 23% 先加到 6bb，留下約 2.74 組，再有 50.62% 跟注全下，約 1.39 組。',
      '跟注比棄少約 0.002bb，混合比例可能受收斂誤差影響。實戰若你很少看到大盲推 KJs 或 QJs，這是值得優先重新考慮的邊緣跟注。'
    ],chart:chart('原本 3bet 的人，最後要補多少、爭多少？',()=>[button,small].flatMap(id=>[
      [nodes[id].actor+' 再補',price(id).cost],[nodes[id].actor+' 最後底池',price(id).final],
    ]),'先列開頭那手 BTN 面對 32bb，再列小盲面對 34bb。兩次先開池的人都已棄牌。',null,'bb')},
  ],
  transfer:'大盲自己拿 AJo，CO 開池、BTN 加到 6bb。能不能也拿 26 除以 67.5 當成推牌門檻？',
  resolution:'26bb 是已經放進 6bb 的 BTN 要補的。大盲只放了 1bb，推到 32bb 要再投入 31bb，還有兩家能跟。拿對方的跟注門檻來算，連成本都少算了 5bb。',
  rule:'3bet 時願意入池的牌，和跟注全下的牌要分開看。換了座位，連你要拿來比較的對手範圍都不同。',
};

const last='response-8011-BB-last';
const kickers=['KQs','KJs','A5s','AQo'];
const afterPush=h=>versus(lowSB,h,'R34');
const kicker={
  id:'moved-big-last-kicker',title:'小盲推回 34bb，大盲加到 14bb 的 KQs 和 KJs 都要跟嗎？',
  ...deal('KsQs',[last],['UTG','SB','34bb','冷 4bet','KQs','KJs','A5s','AQo'],
    {[lowSB]:'JJ',[low]:'TT'},[opening(low),low,earlySB]),
  focus:'KQs',
  intro:'八人桌，均碼 30bb，只算籌碼。UTG 開到 2bb，五家棄牌，小盲加到 7bb。你在大盲有 34bb，拿 K♠️Q♠️ 加到 14bb。UTG 棄牌，小盲再推到 34bb。現在底池 51bb。',
  question:'你還有 20bb。小盲拿 JJ、QQ 和 KK 都可能這樣推。已經加到 14bb，還能放掉 KQs 嗎？要是 Q♠️ 換成 J♠️ 呢？',
  feedback:'原解 KQs 全跟，KJs 卻約九成棄。兩手都擋住三組 KK，也都再擋掉三組其他大對子。最值得看的是你擋掉哪三組，還有留在他手裡的對子能不能靠兩張高牌反超。',
  sections:[
    {title:'輪到你以後，這次真的只剩兩家',paragraphs:[
      '小盲有 36bb，最多推到你能跟的 34bb，自己還有 2bb。連同你放進去的 14bb、UTG 留下的 2bb 和 1bb 前注，底池 51bb。你跟完爭 71bb，補 20bb 就能看完五張公共牌。',
      'UTG 已經棄牌，沒有人能再加注，也沒有其他人能分走主池。你要分回 71bb 的 28.17% 才能打平。前面加到 14bb 的錢已經在底池裡，不能再扣一次。'
    ],chart:chart('大盲跟到底，還要放多少、最後能拿多少？',()=>{
      const {cost,final}=price(last);
      return [['大盲再補',cost],['最後底池',final],['小盲剩下',nodes[lowSB].depth-nodes[last].depth]];
    },'小盲最後那 2bb 沒進底池。你不必有一半勝率，才能跟這次全下。',null,'bb')},
    {title:'先前有幾組 KJs 會加到 14bb？',paragraphs:[
      '倒回你第一次看到小盲加到 7bb。KQs 四組有約 52% 加到 14bb，另有約 48% 直接推。能走到眼前這一步的約有 2.08 組。',
      'KJs 卻有約 97.5% 一開始就棄牌，只有 2.48% 加到 14bb，合計約 0.10 組。接下來看到的跟注率，分母就只剩這麼一點。不能因為這次比價接近，就先把四組 KJs 都拿來冷 4b。'
    ],chart:chart('UTG 開、小盲加到 7bb，大盲有多常加到 14bb？',rows(kickers,h=>rate(opening(low),'R14',h)),
      '這是大盲第一次自願投入的決定。沒有加到 14bb，就不會碰到後面這次推。',Array(4).fill('raise'))},
    {title:'KJs 在最後一關只跟約一成',paragraphs:[
      '小盲推回來，原解裡大盲整體有約 99.48% 會跟。KQs 全跟，A5s 和不同花 AQ 也全跟。KJs 卻只跟 10.33%，大約 0.10 組再乘一成，剩約 0.01 組。',
      '這是為什麼一手牌幾乎都棄，對整體比例卻只有 0.5% 的影響。反過來，只看到整體幾乎都跟，也很容易漏掉這一手。'
    ],chart:chart('只看先加到 14bb 的牌，小盲再推時大盲多常跟？',rows(kickers,h=>flat(last,h)),
      '每列都以這手牌原本加到 14bb 的組數為分母。',Array(4).fill('call'))},
    {title:'一張 Q 和一張 J，分別拿走哪三組？',paragraphs:[
      '小盲的六組 QQ 全部先加到 7bb，看到你加到 14bb 又全推。JJ 也幾乎一樣，先加到 7bb 以後約 99.54% 再推。現在扣掉你的底牌。',
      '你拿 K♠️Q♠️，對手只剩三組 QQ，卻還有接近六組 JJ。你拿 K♠️J♠️，數字剛好倒過來。大對子的總組數幾乎沒變，可是對前一手，接近六組 JJ 都比你的兩張底牌小。'
    ],chart:chart('扣掉大盲的底牌，小盲還能推幾組 JJ 和 QQ？',()=>kickers.slice(0,2).flatMap(h=>
      ['JJ','QQ'].map(pair=>[h+' 對 '+pair,subset(afterPush(h),k=>k===pair)])),
      '先按小盲加到 7bb 的比例折算，再算推到 34bb 的部分。只扣大盲兩張牌。',Array(4).fill('jam'),' 組')},
    {title:'同樣遇到 JJ，兩張高牌值多少？',paragraphs:[
      'KQs 遇到 JJ，K 和 Q 都比對方的口袋對大，算進順子、同花和平分底池，約有 46.27% 權益。KJs 遇到 JJ，只有 K 比對方大，中 J 還可能送對方一副暗三條，權益只剩約 35.60%。',
      '換成 QQ，兩手都只有 K 比對方大，差距縮到約 3%。你拿 KQs，恰好讓比較好追的 JJ 留得多，難追的 QQ 留得少。'
    ],chart:chart('只對小盲的 JJ 或 QQ，兩組同花 K 各有多少權益？',()=>['JJ','QQ'].flatMap(pair=>
      kickers.slice(0,2).map(h=>[h+' 對 '+pair,percent(afterPush(h).kept.find(a=>a.name===pair).eq)])),
      '每列限定對手只有該種對子，按合法花色平均，沒有還原其他人的棄牌。')},
    {title:'把 AA、KK 和其他全下牌都加回來',paragraphs:[
      '只拿 JJ 和 QQ 解釋，還漏了小盲的 AA、KK、AK 和其他牌。這次可以直接用原解倒算。大盲跟注如果多賺 1.25bb，代表平均從 71bb 拿回 21.25bb，約占 29.93%。',
      'KQs 過了 28.17% 這條線，KJs 只有約 27.98%。看起來差不到 2%，卻已經分到跟和棄的兩邊。A♠️5♠️ 又比 KQs 高，光是小盲全下的 AA，就從約 5.41 組減到約 2.71 組。'
    ],chart:chart('按原解的跟棄差倒算，大盲平均分回多少底池？',()=>[
      ['打平',hurdle(last)],...rows(kickers,h=>share(last,h))(),
    ],'只剩跟注或棄牌，兩人攤牌。把跟注相對棄牌的 EV 加回 20bb，再除以 71bb。')},
    {title:'現在跟能賺 2bb，前面就該加注嗎？',paragraphs:[
      'A5s 現在跟比棄多約 2.04bb，倒回第一次選擇，加到 14bb 卻只比當時就棄牌多約 0.006bb。你現在已經加到 14bb，跟注只需補 20bb。最初那次加注還得面對 UTG 和小盲的其他回應。',
      '這兩次的 EV 不能相加。實戰若已經走到最後，KQs 跟下去明顯比較好。KJs 跟注少約 0.14bb，只要小盲稍微改變推牌，這個接近打平的決定就值得重算。',
      'AKo 最後一次跟注能多賺約 9.16bb，卻不常出現。大盲最初拿 AKo 約 99.2% 直接推，十二組裡只剩約 0.09 組會加到 14bb，才有後面再補 20bb 的決定。'
    ],chart:chart('第一次加到 14bb、最後跟注全下，各比當時就棄牌多贏多少？',()=>kickers.flatMap(h=>[
      [h+' 加到 14',gap(opening(low),h,'R14','F')],[h+' 跟注全下',call(last,h)],
    ]),'第一列和第二列站在不同的決定點，各自以當時的棄牌為基準。',null,'bb')},
  ],
  rule:'越接近打平，越值得把對方的大對子分開數。擋住三組 QQ，和擋住三組 JJ，對你能追上的牌有不同影響。',
  transfer:'大盲拿 AKo，原解最後這一手跟注多賺約 9.16bb。這代表他多半會先加到 14bb 等小盲推嗎？',
  resolution:'大盲的 AKo 原本約 99.22% 直接推，只有約 0.09 組加到 14bb。輪到最後再跟 20bb 有利，並不代表前面常走這條線。',
};

export const lastBlinds=[tens,king,kicker,jack];
