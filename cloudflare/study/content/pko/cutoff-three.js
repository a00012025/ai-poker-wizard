import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {conditionalReply} from '../preflop/joint-folds.js';
import replay from './cutoff-three-equity.json' with {type:'json'};
const {tables}=replay;

const quarter=[9765,9370],bubble=[11617,11943];
const big=i=>tables[i].ids.at(-3);
const small=i=>tables[i].ids.at(-4);
const last=(i,code='C')=>tables[i].ids.at(code==='F'?-2:-1);
const linked=(start,pair)=>[...new Set([start,...pair.flatMap(i=>tables[i].ids.slice(4))])];
const answer=(i,h,c='C')=>rate(last(i,c),'C',h);
const gain=(i,h)=>gap(last(i),h,'C','F');
const share=(i,seat,c,h,metric='main')=>percent(tables[i][seat][c].hands[h].folded[metric]);
const dealt={AQo:'AsQd','88':'8s8d','99':'9s9d'};
const over=(i,h)=>percent(conditionalReply(small(i),'R34',last(i),'C',dealt[h]));
const compare=(pair,hands,get)=>hands.flatMap(h=>pair.map((i,j)=>[(j?'PKO ':'一般 ')+h,get(i,h)]));
const tags=['PKO','ICM','CO','SB','BB','邊池','24bb','34bb'];
const ev=' GTOW EV';

const identity={
  id:'cutoff-three-identity',title:'兩桌都只跟 7.8%，怎麼一桌拿 AKo 跟，另一桌拿 JJ 跟？',
  nodeIds:linked(last(9370),quarter),focus:'JJ',holding:'JsJd',
  tags:[...tags,'JJ','AKo','剩 25%'],
  intro:'千人賽剩 250 人。你在 CO 有 24bb，開到 2bb，BTN 棄牌。小盲有 36bb，直接推到 34bb，大盲用最後 33bb 跟注。現在底池 71bb，你還有 22bb。手上是 J♠️J🔷，跟得下去嗎？',
  question:'你是這三家裡最短的。改成 PKO 也拿不到任何人的賞金，那這手牌還有理由改變打法嗎？',
  feedback:'先把兩桌 CO 願意跟的比例放在一起，然後把 JJ 和 AKo 單獨挑出來。跟注率看起來幾乎一樣，真正遇到這兩手牌的時候，決定卻會反過來。',
  sections:[
    {title:'先別急著把 22 除以 93',paragraphs:[
      '兩盲各出 34bb，你已經出 2bb，還有 1bb 前注。補完最後 22bb，桌面上確實一共 93bb。可是你只跟到 24bb，兩盲各多出的 10bb 是你贏不到的邊池。',
      '你們三個人爭的主池只有 73bb。只看籌碼，拿 22bb 去爭這一池要約 30.14% 勝率。進到 ICM，棄牌後還有 22bb，跟輸卻會出局，打平所需的勝率還得重新評估。',
      '一般賽和 PKO，CO 面對兩家打光都只有約 7.8% 跟注。跟注率幾乎相同，兩桌願意跟的牌也一樣嗎？'
    ],chart:chart('小盲全下、大盲跟注以後，CO 多常再跟？',
      ()=>compare(quarter,['CO'],i=>rate(last(i),'C')),
      '分母是 CO 原本開到 2bb、現在要再做一次決定的範圍。兩桌的座位和碼量相同。','call','%',2)},
    {title:'把 JJ 和 AKo 拉出來就看到了',paragraphs:[
      '一般賽拿 JJ 幾乎都棄，AKo 卻有約八成六跟注。換成 PKO，JJ 每次都跟，AKo 只剩約 4.5% 跟注。',
      '我們明明拿不到賞金，怎麼差那麼多？你贏了，兩位對手都還有籌碼。但他們贏了有機會淘汰你，小盲甚至有機會同時淘汰兩家。小盲會拿什麼牌推、大盲會拿什麼牌跟，都會影響你的決定。'
    ],chart:chart('對著相同尺寸，CO 拿到這手牌的跟注率',
      ()=>compare(quarter,['JJ','AKo'],(i,h)=>answer(i,h)),
      'JJ 最多六組，AKo 最多十二組。比較兩手的跟注率，不代表一手少掉的組合會剛好由另一手補上。','call')},
    {title:'先請大盲棄牌，只跟小盲打',paragraphs:[
      '如果大盲棄牌，小盲多出的 10bb 退回。你們各放進 24bb，加上大盲和前注各 1bb，最後是 50bb。這時 JJ 跟 AKo 在兩桌都每次跟注。',
      '回頭看小盲願意用哪些牌推。一般賽，小盲有更多 KQs、QJs 這類牌，遇到兩張高牌，JJ 還要閃不少公牌。到了 PKO，小盲改用更多 44 到 99 推，這些牌恰好是 JJ 很想碰到的。',
      'AKo 則相反。碰到 KQ，翻牌中 K 還有踢腳優勢。對上 88，通常還是要中 A、K 或另外做成更好的牌。'
    ],chart:chart('大盲棄牌，CO 單挑小盲能分到多少底池？',
      ()=>compare(quarter,['JJ','AKo'],(i,h)=>share(i,'CO','F',h)),
      '假設 CO 跟到底。按每家在這條行動線上的範圍發牌，每個情況模擬 400 萬次。大盲棄掉的牌和前面五家的棄牌都不會再發出來。')},
    {title:'把大盲放回來，原本的優勢還在嗎？',paragraphs:[
      '大盲真的跟了，JJ 在一般賽平均分到約 36.5% 主池，AKo 約 37.4%，相差不到 1%。PKO 的 JJ 升到 40.5%，AKo 剩約 33.8%，兩手的順序反過來了。',
      '多一個人願意打光，勝率當然要重估。更容易漏掉的是，兩種賽制下大盲打光的牌也不同。一般賽拿 88，只有約 1.6% 跟注。PKO 拿 88，約 99.8% 跟注。對 JJ 和 AKo 來說，大盲多了這六組牌的影響很不一樣。'
    ],chart:chart('大盲跟注，CO 三家攤牌平均分到多少主池？',
      ()=>compare(quarter,['JJ','AKo'],(i,h)=>share(i,'CO','C',h)),
      '這裡固定 CO 願意再跟。平分時只算實際分到的比例，完全不計 20bb 邊池。')},
    {title:'同樣拿 AK，兩張同花差多少？',paragraphs:[
      '只看 PKO。AKo 換成 AKs，三家攤牌能分到的主池從約 33.8% 增加到 36.8%。差了快 3%，換算 73bb 的主池，平均多分到約 2.1bb。',
      '如果對方有口袋對，原本 A、K 都沒中時，兩張同花還能一起做成同花。如果對方也是 AK，能獨贏原本可能平分的底池。這一桌 AKs 約 99% 跟注，跟 AKo 的選擇剛好相反。'
    ],chart:chart('三家打光，CO 拿 AK 平均分到的主池比例',
      ()=>compare(quarter,['AKs','AKo'],(i,h)=>share(i,'CO','C',h)),
      '這個比較保留兩張牌的點數，花色改變也會影響對手剩下哪些組合。')},
    {title:'都超過 30.14%，怎麼還要棄牌？',paragraphs:[
      '30.14% 回答的是跟注能不能多拿到籌碼。你要決定的卻是值不值得冒著出局的風險多拿這些籌碼。像 PKO 的 AKo，估計主池占比約 33.8%，解裡跟注仍然比棄牌少 0.23 GTOW EV。',
      '一般賽的 AKo 跟注頻率很高，表上的跟注 EV 卻略低於棄牌。小盲這條全下本來就只有約千分之一，後面還要碰上大盲跟注。這麼少見的情境，頻率和 EV 排序可能受求解收斂影響。'
    ],chart:chart('CO 面對兩家打光，跟注 EV 減去棄牌 EV',
      ()=>compare(quarter,['JJ','AKo'],(i,h)=>gain(i,h)),
      '每一列只跟自己的棄牌比較。前面是獨立模擬的底池占比，這裡才是原解的錦標賽 EV。',null,ev)},
    {title:'回到大盲，這個 7.8% 可以直接用嗎？',paragraphs:[
      '如果你坐大盲拿 A♠️Q🔷，CO 的 AA 和 QQ 都只剩一半，AK 也少了一張 A。改拿 88，CO 會拿來跟注的 JJ、QQ、KK、AA 和 AK 一組也沒少。',
      '所以在 PKO，你拿 88 跟注，小盲已經推了，估計 CO 有約 8% 跟進來。換成 AQo 只剩 6.8%。想算有多常能拿到 CO 的賞金，先要知道他有多常真的會把最後 22bb 放進來。'
    ],chart:chart('已知大盲底牌並跟注，估計 CO 願意跟進來的比例',
      ()=>compare(quarter,['88','AQo'],over),
      '排除三家的重疊底牌，按小盲全下及 CO 的開池和跟注比例加權。這一步忽略其他五人的棄牌。PKO 有 0.004 組 K4s 沒有後續資料，從分子分母一起排除。','call')}
  ],
  rule:'跟注率相近時，把口袋對和兩張高牌分開看。先找全下的人換了哪批牌，再加回願意跟進來的人，最後才問自己能贏到哪一個底池、能淘汰誰。',
  transfer:'有人看到 PKO 的 JJ 能跟，就想把 TT 一起放進來。少一個點數，最先要檢查哪裡？',
  resolution:'對手拿 TT，原本你拿 JJ 很有優勢，換成 TT 就只能跟他打平或靠花色分出勝負。再看對手拿 AJ、KJ，J 也從不怕的牌變成高牌。回到這桌，TT 只有約 8% 跟注，跟注 EV 也低於棄牌。JJ 的結論無法直接套用。'
};

const pk=9370;
const blindHands=['88','AQo','99'];
const blindValues=(get,hands=blindHands)=>hands.map(h=>[h,get(h)]);
const chips=(h,c)=>{
  const {mainPot,sidePot,hands}=tables[pk].BB[c],r=hands[h].folded;
  const payout=mainPot*r.main+(sidePot?sidePot*r.side:0);
  return +(payout-33).toFixed(2);
};

const side={
  id:'cutoff-three-side',title:'大盲從 88 換成 99，多贏的是誰的籌碼？',
  nodeIds:linked(big(pk),[pk]),focus:'88',holding:'8s8d',
  tags:[...tags,'88','99','AQo','剩 25%'],
  intro:'千人 PKO 剩 250 人。24bb 的 CO 開到 2bb，BTN 棄牌，36bb 的小盲推到 34bb。這次換你坐大盲，手上有 34bb，拿到 8♠️8🔷。你跟注之後，CO 還可以再跟進來。',
  question:'如果 CO 跟注，大盲拿 88 跟 AQo，哪一手比較常贏到賞金？換成 99，機會會增加很多嗎？',
  feedback:'先把賞金放在旁邊，算三筆不同的錢。CO 棄牌剩兩家，CO 跟注之後三個人一起爭主池，最後兩個盲位另外爭邊池。這三筆錢，最想拿的牌不一定一樣。',
  sections:[
    {title:'先看你有多常真的在打三人底池',paragraphs:[
      'CO 要是跟完 24bb，就有機會被你淘汰。反過來，小盲就算這手牌全輸，也還剩 2bb。你只有在 CO 把最後 22bb 放進來，才有機會拿到賞金。',
      '扣掉你手上的 88 和小盲會用來推的牌，估計 CO 有約 8% 跟進來。你換成 AQo，擋到 CO 的 AA、QQ 跟 AK，讓他跟進來的機會更低。'
    ],chart:chart('你跟注後，估計 CO 願意一起打光的比例',
      ()=>blindValues(h=>over(pk,h),blindHands.slice(0,2)),
      '只用三家不重疊的組合估計。CO 有 0.004 組 K4s 缺少回應，先排除。前面五家的棄牌會在後面的攤牌模擬裡納入。','call')},
    {title:'九成多的時候，你只能跟小盲打',paragraphs:[
      '假設 CO 現在棄牌，他留下的 2bb、前注 1bb 和兩盲各出的 34bb，加起來是 71bb。你補 33bb，單看籌碼要分到約 46.5% 才能打平。',
      '這時拿 88，平均能分回約 57%。AQo 只有約 53%。小盲拿 55，你拿 88 大幅領先，換成 AQo 卻常常要靠五張公牌追上來。'
    ],chart:chart('CO 棄牌，大盲單挑小盲的底池占比',
      ()=>blindValues(h=>share(pk,'BB','F',h),blindHands.slice(0,2)),
      '每手牌分開模擬 400 萬次。CO 願意開池、遇到兩盲打光卻會棄掉的底牌，也已經從牌堆移除。')},
    {title:'少數 CO 跟進來的時候，順序卻倒過來了',paragraphs:[
      'CO 也跟進來，三家各放 24bb，加上前注共 73bb。單看這個主池，拿 88 平均分到約 20%，AQo 反而有約 24.5%。',
      '回頭看 CO 願意一起打光的牌。JJ、QQ、KK、AA 幾乎每次都跟。88 一旦遇到這些口袋對，原本領先小盲還不夠。換成 AQo，碰到 JJ，至少還能靠 A 或 Q 超過他。'
    ],chart:chart('CO 跟注，大盲平均能分到多少主池？',
      ()=>blindValues(h=>share(pk,'BB','C',h),blindHands.slice(0,2)),
      '每次都發三家能同時拿到的底牌和五張公牌。平分主池時只算自己的那一份。')},
    {title:'還有 20bb，CO 的 AA 再大也拿不走',paragraphs:[
      '兩盲都比 CO 多放了 10bb。你只要贏過小盲，就能拿走這 20bb。假設 CO 拿 AA，小盲拿 55，你拿 88。公牌 K♠️7🔷3☘️2❤️J♠️，你輸給 AA，卻能把邊池拿回來。',
      '同樣是三家攤牌，邊池裡 88 又贏過 AQo。CO 拿了哪些牌還是會影響剩下的公牌，只是分配這一池時，不用再跟他比牌。'
    ],chart:chart('三家都跟完，單看兩盲之間的邊池占比',
      ()=>blindValues(h=>share(pk,'BB','C',h,'side'),blindHands.slice(0,2)),
      '這裡也包括大盲同時贏了主池和邊池的情況。')},
    {title:'把 88 換成 99，最明顯的差別出現在這裡',paragraphs:[
      '只挑 CO 獨贏主池，你贏過小盲的結果。拿 88，這種結果約占三成六。換成 99，增加到約四成六。你保住 20bb 的機會多了約 10%。',
      '其中一個原因是小盲自己也會拿 88 推。你拿 88，小盲的 88 只剩一組，而且這兩手大多數時候打平。你拿 99，小盲原本六組 88 都可能出現，這次你有更大的口袋對。'
    ],chart:chart('三家攤牌，CO 獨贏主池而大盲獨贏邊池的機率',
      ()=>blindValues(h=>share(pk,'BB','C',h,'sideOnly')),
      '分母是三家打光。已經贏得主池或平分邊池的結果都不在這一列。')},
    {title:'把兩個底池按大小算回來',paragraphs:[
      '還是拿 88。平均從主池分到 73bb 的 20.16%，從邊池分到 20bb 的 57.83%。加起來大約 26.3bb。這一步跟注要補 33bb，光看 CO 也跟的結果，平均少了約 6.7bb。',
      '換成 99，平均少約 3.7bb。就算比較常保住邊池，單獨看三家都打光的情形，仍然不如一開始就把 33bb 留下。'
    ],chart:chart('只看 CO 跟注的結果，兩池合計平均拿回多少，扣掉要補的 33bb',
      ()=>blindValues(h=>chips(h,'C')),
      '這是把同一次發牌的兩個底池分開結算，再加回一起。還沒算賞金，也沒算名次獎金。',null,'bb')},
    {title:'既然如此，怎麼 88 還是幾乎每次都跟？',paragraphs:[
      '你做決定的時候，CO 還沒行動。最常出現的結果是他棄牌，你跟小盲單挑。單獨看這一段，88 平均多約 7.4bb，99 平均多約 14.3bb。',
      '這也說明為什麼只看前一張圖會判斷錯。大盲願意跟注，主要的好處在跟小盲單挑。解裡 88 約 99.8% 跟注，99 每次都跟，AQo 只跟約一半。'
    ],chart:chart('改看 CO 棄牌的結果，平均拿回的籌碼減去 33bb',
      ()=>blindValues(h=>chips(h,'F')),
      '原本的大盲已經在底池，現在要補的是 33bb。這兩張圖的分母不同，不能直接平均。',null,'bb')},
    {title:'最後才回來看賞金',paragraphs:[
      '三家攤牌，拿 88 獨贏主池約 19.9%，換成 99 約 21.3%。你更常保住邊池，卻只多了一點機會能把 CO 淘汰。AQo 單挑小盲較辛苦，這一項反而最高。',
      '三家都跟到最後，也可能沒有人拿到賞金。CO 獨贏主池拿回 73bb，BB 獨贏邊池拿回 20bb，SB 還有原本沒投入的 2bb。三個人都能繼續比賽。',
      '如果實戰看到一位短碼已經開池，先確認他還有多少要跟。跟得越緊，越要把注意力放在自己跟全下那家的對抗。只有他真的一起打光，你才有機會領到他的賞金。'
    ],chart:chart('已經三家打光，大盲獨贏主池的機率',
      ()=>blindValues(h=>share(pk,'BB','C',h,'win')),
      '獨贏時一定能淘汰 CO。平分主池可能牽涉賞金分配，這裡只算獨贏，也沒有把賞金當成底池裡的籌碼。')}
  ],
  rule:'遇到有人比你短，先看他有多常會跟進來，再看他不跟的時候你靠什麼贏。短碼真的進來，分開算主池和邊池，才知道多一點牌力保住的是籌碼還是多一次淘汰機會。',
  transfer:'如果 CO 獨贏主池，大盲獨贏邊池，這手牌結束後誰出局？',
  resolution:'沒有人。CO 收回 73bb，大盲留下 20bb，小盲還有沒推出去的 2bb。三家都把有效籌碼放進去，也可能沒有任何人拿到賞金。'
};

const queens=read=>[quarter,bubble].flatMap((ids,i)=>ids.map((id,j)=>[
  (i?'152 人':'250 人')+(j?' PKO':' 一般'),read(id)
]));
const netChips=i=>{
  const {mainPot,hands}=tables[i].CO.C;
  return +(mainPot*hands.QQ.folded.main-22).toFixed(2);
};
const queen={
  id:'cutoff-three-queen',title:'泡沫前拿 QQ，跟注多賺 9bb 以上，為什麼一般賽還是要棄？',
  nodeIds:linked(last(11943),[...bubble,...quarter]),focus:'QQ',holding:'QsQd',
  tags:[...tags,'QQ','JJ','剩 25%','剩 15.2%','泡沫'],
  intro:'千人賽剩 152 人，你在 CO 有 24bb，拿 Q♠️Q🔷 開到 2bb，BTN 棄牌。小盲有 36bb，推到 34bb，大盲用全部 34bb 跟注。你還有 22bb。換成 PKO，這兩家你都沒辦法淘汰，決定還會改變嗎？',
  question:'同樣的牌局，剩 250 人的時候，兩種比賽的 QQ 都跟。剩 152 人，哪一桌會開始棄牌？',
  feedback:'一般賽的 QQ 全棄，PKO 的 QQ 全跟。先算贏下來有幾個 bb，再看輸掉這手牌要放棄什麼。只看第一個數字，會覺得兩桌都跟得很輕鬆。',
  sections:[
    {title:'先把四桌 QQ 放在一起',paragraphs:[
      '四桌的籌碼和位置都一樣。千人賽剩 250 人，兩盲都願意打光，你拿 QQ 還是每次都跟。等到剩 152 人，靠近錢圈，只有一般賽改成每次都棄。',
      '你只有 24bb，兩個盲位都比你深。拿 QQ 跟注，即使贏了主池，也拿不到任何人的賞金。所以這個差異還得從別的地方找。'
    ],chart:chart('兩盲都打到 34bb，CO 拿 QQ 有多常跟？',
      ()=>queens(i=>answer(i,'QQ')),
      '只看 CO 已經開到 2bb、小盲打到 34bb、大盲也跟完的這一步。','call')},
    {title:'在估計對手之前，先看這條線有多常走到',paragraphs:[
      '剩 152 人，小盲常用的 3bet 尺寸是 5bb。直接推到 34bb，在兩種賽制都不到 1%。到了剩 250 人的兩桌，這個比例更低。',
      '實戰如果對手把原本加到 5bb 的 AA、KK 也拿來推，跟這裡的範圍就差很多。先把原解當作一個練習，看看價格很好、自己又拿到大對子時，還有哪些理由讓你不想跟。'
    ],chart:chart('CO 開到 2bb、BTN 棄牌，小盲直接推到 34bb 的頻率',
      ()=>queens(i=>rate(small(i),'R34')),
      '小盲有 36bb，打到 34bb 已經蓋住還在底池裡的兩家，自己另留 2bb。','jam')},
    {title:'為什麼大盲一跟，QQ 的權益就少了超過 20%？',paragraphs:[
      '剩 152 人，先讓大盲棄牌。這兩桌 QQ 單挑小盲，平均都能分到將近七成底池。大盲跟進來，一般賽掉到約 43%，PKO 剩約 45%。',
      '小盲推的那一小段裡有 KJs、KTs 和 AQo。面對這幾手，QQ 常常只怕一張高牌。大盲卻會用 AA、KK 和 AK 跟，大盲跟的這個動作就把比較強的牌挑出來了。'
    ],chart:chart('固定剩 152 人，大盲棄牌或跟注，CO 的 QQ 能分到多少主池？',
      ()=>compare(bubble,['大盲棄','大盲跟'],(i,h)=>share(i,'CO',h==='大盲棄'?'F':'C','QQ')),
      '按各家實際的行動範圍抽牌，也算進 CO 前面四家和 BTN 的棄牌。每個情況都抽到 400 萬組不撞牌的結果，主池權益的 95% 抽樣誤差約正負 0.05%。')},
    {title:'拿 22bb 去爭的只有 73bb',paragraphs:[
      '你跟完一共 93bb，兩個盲位各有 10bb 超過你能跟的金額，這 20bb 是他們的邊池。主池是三個人的 24bb，再加 1bb 前注，你能贏的只有這 73bb。',
      '一般賽剩 152 人，QQ 平均分到 43.11% 的主池，大約 31.47bb。扣掉現在要跟的 22bb，光算籌碼，跟注比棄牌多賺 9.47bb。比剩 250 人時賺得還多，原解卻把 QQ 棄掉了。'
    ],chart:chart('固定兩盲都打光，CO 的 QQ 跟注比棄牌多拿幾個 bb？',
      ()=>queens(netChips),
      '用抽樣的主池權益乘以 73bb，再扣 22bb。這是用四桌原有範圍試算的籌碼收益，沒有換成 Chip EV 解重新打一次。',null,'bb')},
    {title:'平均多賺 9bb，實際上卻有一半以上的機會出局',paragraphs:[
      '剛才算出的 31.47bb 是平均值。每一次真的發牌，大多數時候你不是帶著 73bb 繼續，就是直接出局。平分主池的機率還不到 2%。',
      '這時候棄掉 QQ 還有 22bb。大盲如果輸光，你甚至不用冒出局風險，就少一個對手。越接近錢圈，保住 22bb 繼續打的價值，越不能用平均多贏幾個 bb 來衡量。'
    ],chart:chart('剩 152 人，CO 拿 QQ 跟到底，最後是哪一種結果？',
      ()=>compare(bubble,['獨贏','平分','出局'],(i,h)=>share(i,'CO','C','QQ',({獨贏:'win',平分:'split',出局:'loss'})[h])),
      'CO 最短，輸掉主池就出局，贏不到兩個盲位的邊池。平分包含兩家或三家平分主池。')},
    {title:'在哪一桌，跟注能賺籌碼，卻會損失獎金 EV？',paragraphs:[
      '換回各桌自己的獎金結構，看 QQ 跟注相對於棄牌的 EV。一般賽從剩 250 人的正值轉成負值。PKO 也往下掉，卻還是正值。',
      'PKO 有一部分獎金靠淘汰對手取得。兩桌未來可爭的獎金不同，打這一手的範圍也不同。不能把兩個數字相減，就說差額等於這手多拿到的賞金。這一次 CO 連一個人都蓋不住。'
    ],chart:chart('各自在原本的賽制下，CO 的 QQ 跟注比棄牌多賺多少？',
      ()=>queens(i=>gain(i,'QQ')),
      '這張圖保留各桌原解的獎金 EV 單位。看同一桌跟注和棄牌哪個比較好，不把不同桌的數值當成同一種籌碼。',null,ev)},
    {title:'PKO 多留了哪些 QQ 想遇到的牌？',paragraphs:[
      '只換到大盲這個位置來看。99 在一般賽大約跟三組半，PKO 幾乎六組都跟。AQo 從不到一組變成超過五組。QQ 面對 99 領先，遇到 AQ 也占優勢。',
      '回到自己手上這兩張 Q，還會擋掉一半的 AQo，卻一組 99 都沒擋。所以牌表能告訴你大盲在哪些地方跟得更寬，要估計自己真正遇到多少，還是得把手上的牌扣掉。'
    ],chart:chart('剩 152 人，還沒指定 CO 的牌，大盲各拿幾組跟小盲的全下？',
      ()=>compare(bubble,['99','88','AQo'],(i,h)=>handCombos(big(i),h,'C')),
      '這裡看大盲自己的範圍。前面 QQ 的抽樣已經扣掉兩張 Q，也計入小盲用掉的底牌。','call',' 組')},
    {title:'拿 QQ 可以跟，往下一手 JJ 呢？',paragraphs:[
      '剩 152 人的 PKO，換成 JJ，主池權益從約 44.6% 掉到 38.4%。大盲的 QQ 以前和你打平，現在完整的六組都可能出現，而且每組都領先你。',
      '原解的 JJ 還有約 2% 跟注，跟注 EV 卻低於棄牌。這條線本來就少見，頻率和 EV 對不上的一小部分可能來自收斂誤差。實戰先記住 QQ 和 JJ 落在邊界兩側，再看小盲推的牌是否真的有這麼多 KJs、KTs。'
    ],chart:chart('只看剩 152 人的 PKO，哪幾手跟全下還比棄牌好？',
      ()=>['QQ','JJ','AKs','AKo'].map(h=>[h,gain(11943,h)]),
      'JJ、AKs 和 AKo 的跟注 EV 都低於棄牌。能不能跟，還要看兩個盲位各自用哪些組合把籌碼放進來。',null,ev)}
  ],
  rule:'自己是最短碼，先扣掉碰不到的邊池。再把跟注後的結果分成獨贏、平分和出局，拿棄牌後保留的碼量來比較。碰到 PKO，另外確認自己有沒有機會領到賞金。',
  transfer:'換成你在大盲拿 34bb，能領的賞金會跟 CO 一樣嗎？',
  resolution:'不同。大盲蓋住 CO，CO 跟完又輸掉主池，大盲就有機會拿他的賞金。小盲有 36bb，這手最多只投入 34bb，大盲贏了也淘汰不了小盲。'
};

export const cutoffThree=[identity,side,queen];
