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
      '一般賽和 PKO，CO 面對兩家打光都只有約 7.8% 跟注。看起來很像，先猜猜這兩段範圍裡會有什麼。'
    ],chart:chart('小盲全下、大盲跟注以後，CO 多常再跟？',
      ()=>compare(quarter,['CO'],i=>rate(last(i),'C')),
      '分母是 CO 原本開到 2bb、現在要再做一次決定的範圍。兩桌的座位和碼量相同。','call','%',2)},
    {title:'把 JJ 和 AKo 拉出來就看到了',paragraphs:[
      '一般賽拿 JJ 幾乎都棄，AKo 卻有約八成六跟注。換成 PKO，JJ 每次都跟，AKo 只剩約 4.5% 跟注。',
      '我們明明拿不到賞金，怎麼差那麼多？你贏了，兩位對手都還有籌碼。但他們贏了有機會淘汰你，小盲甚至有機會同時淘汰兩家。小盲會拿什麼牌推、大盲會拿什麼牌跟，都會影響你的決定。'
    ],chart:chart('對著相同尺寸，CO 拿到這手牌的跟注率',
      ()=>compare(quarter,['JJ','AKo'],(i,h)=>answer(i,h)),
      'JJ 最多六組，AKo 最多十二組。比較兩手的跟注率，不代表一手少掉的組合會剛好由另一手補齊。','call')},
    {title:'先請大盲棄牌，只跟小盲打',paragraphs:[
      '如果大盲棄牌，小盲多出的 10bb 退回。你們各放進 24bb，加上大盲和前注各 1bb，最後是 50bb。這時 JJ 跟 AKo 在兩桌都每次跟注。',
      '回頭看小盲願意用哪些牌推。一般賽，小盲有更多 KQs、QJs 這類牌，遇到兩張高牌，JJ 還要閃不少公牌。到了 PKO，小盲改用更多 44 到 99 推，這些牌恰好是 JJ 很想碰到的。',
      'AKo 則相反。碰到 KQ，翻牌中 K 還有踢腳優勢。對上 88，通常還是要中 A、K 或另外做成更好的牌。'
    ],chart:chart('大盲棄牌，CO 單挑小盲能分到多少底池？',
      ()=>compare(quarter,['JJ','AKo'],(i,h)=>share(i,'CO','F',h)),
      '假設 CO 跟到底。按每家在這條行動線上的範圍發牌，每個情況模擬 400 萬次。大盲棄掉的牌和前面五家的棄牌都不會再發出來。')},
    {title:'把大盲放回來，原本的優勢還在嗎？',paragraphs:[
      '大盲真的跟了，JJ 在一般賽平均分到約 36.5% 主池，AKo 約 37.4%，相差不到一個百分點。PKO 的 JJ 升到 40.5%，AKo 剩約 33.8%，兩手的順序反過來了。',
      '多一個人願意打光，勝率當然要重估。更容易漏掉的是，兩種賽制下大盲打光的牌也不同。一般賽拿 88，只有約 1.6% 跟注。PKO 拿 88，約 99.8% 跟注。對 JJ 和 AKo 來說，大盲多了這六組牌的影響很不一樣。'
    ],chart:chart('大盲跟注，CO 三家攤牌平均分到多少主池？',
      ()=>compare(quarter,['JJ','AKo'],(i,h)=>share(i,'CO','C',h)),
      '這裡固定 CO 願意再跟。平分時只算實際分到的比例，完全不計 20bb 邊池。')},
    {title:'同樣拿 AK，兩張同花差多少？',paragraphs:[
      '只看 PKO。AKo 換成 AKs，三家攤牌能分到的主池從約 33.8% 增加到 36.8%。差了快 3 個百分點，換算 73bb 的主池，平均多分到約 2.1bb。',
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
      '如果你坐大盲拿 A♠️Q🔷，CO 的 AA 和 QQ 都只剩一半，AK 也少了一張 A。換成你拿 88，CO 會拿來跟注的 JJ、QQ、KK、AA 和 AK 一組也沒少。',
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
      '只挑 CO 獨贏主池，你贏過小盲的結果。拿 88，這種結果約占三成六。換成 99，增加到約四成六。你保住 20bb 的機會多了約十個百分點。',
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
      '如果實戰看到一位短碼已經開池，先確認他還有多少要跟。跟得越緊，越要把注意力放在自己跟全下那家的對抗。只有他真的一起打光，你才有機會領到他的賞金。'
    ],chart:chart('已經三家打光，大盲獨贏主池的機率',
      ()=>blindValues(h=>share(pk,'BB','C',h,'win')),
      '獨贏時一定能淘汰 CO。平分主池可能牽涉賞金分配，這裡只算獨贏，也沒有把賞金當成底池裡的籌碼。')}
  ],
  rule:'遇到有人比你短，先看他有多常會跟進來，再看他不跟的時候你靠什麼贏。短碼真的進來，分開算主池和邊池，才知道多一點牌力保住的是籌碼還是多一次淘汰機會。',
  transfer:'如果 CO 獨贏主池，大盲獨贏邊池，這手牌結束後誰出局？',
  resolution:'沒有人。CO 收回 73bb，大盲留下 20bb，小盲還有沒推出去的 2bb。三家都把有效籌碼放進去，也可能沒有任何人拿到賞金。'
};

export const cutoffThree=[identity,side];
