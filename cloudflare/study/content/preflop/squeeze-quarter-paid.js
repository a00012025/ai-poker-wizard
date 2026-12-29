import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {jointActions} from '../../preflop-joint.js';
import {ranks} from '../../hand-classes.js';
import {gap,handEV} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const tags=['翻前','Chip EV','25bb','squeeze','UTG+1','HJ','CO','BTN','SB','BB','跟注全下'];
const open='c25-UTG+1';
const calls=['sq25-CO-RAI-BTN','sq25-CO-RAI-BB','sq25-SB-RAI-BB'];
const [co,,sb]=calls.map(id=>nodes[id].parent);
const names=['CO 推，BTN 跟','CO 推，大盲跟','小盲推，大盲跟'];
const each=read=>calls.map((id,i)=>[names[i],read(id,i)]);
const jacks='JsJd',higher=['QQ','KK','AA'];
const entry=2.1,price=25-entry;
const heavy=(id,move)=>percent(combinations(id,move,higher,'JJ')/combinations(id,move,undefined,'JJ'));

// The caller has a pure strategy for every class on these three lines.
// Use the two players' joint legal mass for shares, keeping only the totals.
const summaries=new Map();
function againstJacks(id){
  if(summaries.has(id))return summaries.get(id);
  const push=nodes[id].parent;
  const {rows,mass}=jointActions(jacks,[[push,'RAI'],[id,'C']]);
  let over=0,bothAK=0;
  const count={};
  for(const {hands,weight} of rows){
    const first=hands[nodes[push].actor],second=hands[nodes[id].actor];
    if(higher.includes(first)||higher.includes(second))over+=weight;
    if(first.startsWith('AK')&&second.startsWith('AK'))bothAK+=weight;
    count[first]=(count[first]??0)+weight;
  }
  const after=hand=>round(count[hand]/combinations(push,'RAI',[hand],'JJ'));
  const result={mass:round(mass,2),over:percent(over/mass),bothAK:percent(bothAK/mass),
    nines:after('99'),aceKing:after('AKo')};
  summaries.set(id,result);
  return result;
}

const pairedDecision='quarter-CO-BTN-paid-UTG+1';
const pairedJacks={
  id:'squeeze-quarter-paid-jacks',title:'你開 JJ，後面一家推、一家跟。哪一桌最常撞上更大的對子？',
  focus:'JJ',holding:jacks,tags:[...tags,'JJ','QQ','AKo','阻擋效應'],
  nodeIds:[open,co,calls[0],calls[1],sb,calls[2],pairedDecision],
  focusByNode:{[co]:'QQ',[sb]:'QQ',[calls[0]]:'AQs',[calls[1]]:'AQs',[calls[2]]:'99'},
  replayFrom:pairedDecision,
  intro:'八人桌，每人 25bb。UTG 棄牌，你在 UTG+1 拿 J♠️J🔷 開到 2.1bb。LJ 棄牌，HJ 平跟，CO 推 25bb。正要想自己遇到全下怎麼辦，BTN 也跟了，兩盲棄牌。現在有兩家等著攤牌，HJ 還沒表態。',
  question:'改成 BTN 和小盲棄牌、大盲跟注，你碰到 QQ、KK 或 AA 的機會會變大還是變小？如果連推的人也換了呢？',
  feedback:'先猜哪一家更可能拿著大對子。只盯著推牌的人，最後會把三桌之中最少撞上大對子的那一桌排到最前面。',
  sections:[
    {title:'先遮住跟注的人，只看誰推',paragraphs:[
      '第一、二桌都由 HJ 平跟、CO 推，差在第一桌是 BTN 跟，第二桌是大盲跟。第三桌換成 HJ 棄牌、CO 平跟、BTN 棄牌，小盲推 25bb，大盲跟注。你還是拿同一手 JJ。',
      '先只扣掉你的兩張 J。CO 有約 41.72 組會推，KK 和 AA 都選別的打法，QQ 只有 26% 推。你擔心的三手牌加起來只有 6 乘 26%，也就是 1.56 組。',
      '小盲有約 78.41 組會推，QQ 六組全推，KK 也推 34%，又多出 2.04 組。小盲推得更寬，裡面大對子的比例卻也更高。',
    ],chart:chart('只扣你的 JJ，推牌範圍裡 QQ 以上占多少？',()=>[
      ['CO 推',heavy(co,'RAI')],['小盲推',heavy(sb,'RAI')],
    ],'兩列的分母分別是 CO 和小盲推到 25bb 的加權組數。先不看跟注，確實是小盲比較常有大對子。',null,'%',2)},
    {title:'現在把 BTN 那聲跟注加回來',paragraphs:[
      '面對 CO 全下，BTN 跟注的牌可以逐手數完。TT、JJ、QQ、KK、AA 每手六組，共三十組。AK 同花四組、不同花十二組，合計四十六組。',
      '你拿 J♠️J🔷，對手的 JJ 只剩 J❤️J☘️。原本六組少了五組，另外四種口袋對和 AK 都沒被擋到，四十六組就剩四十一組。',
      '換成大盲跟 CO 全下，額外多了四組 AQs。第三桌大盲跟小盲全下，又多了六組 99 和十二組 AQo。這些都是原解裡會跟注的底牌，目前還沒扣推牌者手上那兩張。',
    ],chart:chart('跟注全下的牌，扣掉你的兩張 J 前後各剩幾組？',()=>calls.flatMap((id,i)=>[
      [names[i]+'・扣牌前',combinations(id,'C')],[names[i]+'・扣牌後',combinations(id,'C',undefined,'JJ')],
    ]),'三桌都少了五組 JJ。差距來自跟注的人願意把哪些其他牌放進來。',null,' 組',2)},
    {title:'每次都有十八組，哪一桌最值得擔心？',paragraphs:[
      '只看跟注者，三桌都有十八組 QQ、KK、AA。第一桌十八組除以四十一組，光是 BTN 就有將近 44% 的機會拿著比你大的對子。',
      '第三桌仍是十八組，分母卻變成六十三組。小盲用更多大對子推，大盲卻多跟了許多你樂於見到的牌。對上 99 你有更大的對子，對上 AQ 至少翻牌前還領先。',
    ],chart:chart('只扣你的 JJ，跟注範圍裡 QQ 以上占多少？',()=>each(id=>heavy(id,'C')),
      '第一、二桌的差別只在大盲多跟了 AQs。第三桌還換了平跟的位置和推牌者，不能把變化都歸給大盲。')},
    {title:'如果 CO 拿了 A♠️K🔷，BTN 還有四十一組嗎？',paragraphs:[
      '先回第一桌。假設 CO 翻開 9♠️9❤️。你知道 BTN 不會跟 99，會跟的那些牌也沒有一張 9，所以四十一組都還在。',
      '如果 CO 翻開 A♠️K🔷，BTN 的 AA 和 KK 各少三組，AK 從四乘四變成三乘三，再少七組。四十一組只剩二十八組。',
      '兩種牌 CO 都常拿來推，99 約 95%，AKo 約 96%。可是你親眼看到 BTN 也跟了，能和這聲跟注配成一局的底牌，99 每組有四十一種搭配，AKo 每組只有二十八種。',
    ],chart:chart('固定你的 JJ 和 CO 的底牌，BTN 還有幾組牌能跟？',()=>[
      ['CO 拿 9♠️9❤️',againstJacks(calls[0]).nines],['CO 拿 A♠️K🔷',againstJacks(calls[0]).aceKing],
    ],'這兩列固定 CO 的一組實體牌。若要比較所有 99 和 AKo，還得算進原本各有六組和十二組，以及推牌頻率。',null,' 組',2)},
    {title:'把兩個對手放回同一副牌',paragraphs:[
      '第一桌先挑一組 CO 的牌，再數能配給 BTN 的跟注牌。每一種不撞牌的搭配，都要按原解給兩手牌的權重，再乘上 CO 的推牌率和 BTN 的跟注率。這裡 BTN 願意跟的牌都跟 100%。',
      '例如 CO 拿 99，有六組，每組可搭四十一種跟注，按 95% 推牌率計入 233.7 種。AKo 有十二組，每組可搭二十八種，按 96% 計入 322.56 種。這次 AKo 合計仍然更多，卻不到 99 的兩倍。',
      '有些原解權重和實際組數略有差距。例如 CO 的 77 權重是 6.03，仍然只有六種花色搭配。計算時把 6.03 平分到這六組，再乘上推牌率。',
      '把每一手推牌都算完，第一桌約有 1,362.17 種加權搭配。若直接把 41.72 乘以 41，會把兩家同時拿到 A♠️ 這種不可能的情況也算進去。',
    ],chart:chart('固定你的 JJ，一家推、一家跟的合法搭配加權後有多少？',()=>each(id=>againstJacks(id).mass),
      '每列只算推牌者、第一個跟注者和你已知的底牌。沒有用其他人棄牌或先平跟透露的資訊去推測他們手上拿走了哪些牌。',null,' 種',2)},
    {title:'兩家都有大對子，這局只數一次',paragraphs:[
      '要算至少有一家拿到 QQ 以上，就從剛才的搭配裡挑出符合的牌。例如 CO 拿 QQ、BTN 拿 AA，算一局。不能因為兩家都贏你的 JJ，就把同一局放進分子兩次。',
      '第一桌符合的加權搭配約 619.76 種，除以剛才的 1,362.17，得到約 45.5%。第三桌推牌者自己更常有大對子，兩家合看卻降到約 35.3%。',
    ],chart:chart('在兩家已經推和跟的搭配中，至少一家拿 QQ 以上的估計比例',()=>each(id=>againstJacks(id).over),
      '只比較會跟哪些牌，就能理解為什麼第一桌反而最常遇到大對子。這個比例還不是你拿 JJ 的攤牌權益。')},
    {title:'另一種值得認的搭配，兩家都拿 AK',paragraphs:[
      '把公共牌蓋住。CO 拿 A♠️K🔷，BTN 拿 A❤️K☘️。兩家看起來都拿著兩張比 J 大的牌，但兩人都要靠 A 或 K 配對。只看這六張已知底牌，剩下的 A 和 K 合計只有四張。',
      '如果 BTN 改拿 T♠️T❤️，剩下的 A 和 K 就有六張，還要提防對方用另外兩張 T 中暗三條。兩種搭配都沒有人拿到 QQ 以上，JJ 卻不會面對同樣的威脅。',
    ],chart:chart('兩家都拿 AK 的估計比例，同花和不同花都算',()=>each(id=>againstJacks(id).bothAK),
      '第一桌這種搭配約占 8.15%。兩家還能靠順子或同花贏牌，不能把數完的 A 和 K 直接當成所有反超機會。')},
    {title:'輪回你，只補 22.9bb，能爭多大的底池？',paragraphs:[
      '先假設你也跟，原本平跟 2.1bb 的人最後棄牌。三家各 25bb，加上他留下的 2.1bb 和全桌前注 1bb，先有 78.1bb。第一桌兩盲都棄牌，還能多算 1.5bb，合計 79.6bb。',
      '第二桌只有小盲的 0.5bb 額外留下，大盲的 1bb 已經算在他的 25bb 裡。第三桌兩盲都打光，底池就只有剛才的 78.1bb。',
      '第一桌價格最好，卻也最常撞上更大的對子。原本平跟的 HJ 或 CO 還可以再跟，實戰要把最後一家的決定也算進去。',
    ],chart:chart('假設原平跟者棄牌，UTG+1 跟到 25bb 至少要分到多少底池？',()=>each((id,i)=>{
      const callerDue=i===0?25:24;
      return percent(price/(nodes[id].pot+callerDue+price));
    }),'每列都用 22.9bb 除以跟注後的三人底池。這是打平所需的權益，和上一張圖的兩家 AK 占比是兩個問題。',null,'%',2)},
  ],
  transfer:'大盲改成只用 TT 以上和 AK 跟小盲全下，你拿 JJ，單看大盲的跟注，碰到更大對子的比例會怎麼變？',
  resolution:'扣掉你的兩張 J 後，把 99 和 AQ 共二十二組拿掉。十八組大對子還在，分母從六十三降到四十一，比例回升到約 44%。若想連小盲一起算，兩家的搭配也要重排。',
  rule:'看到有人跟注全下，先分開看推和跟的兩批牌。再扣掉彼此不能同時拿到的組合，最後才把自己要補的籌碼和可能分到的底池放在一起比。',
};

const afterButton='quarter-CO-BTN-paid-';
const blindIds=['SB','BB'].map(seat=>afterButton+seat);
const firstCalls=['sq25-CO-RAI-SB',calls[1]];
const blindNames=['小盲','大盲'];
const ask=(id,h)=>gap(id,h,'C','F');
const byBlind=hs=>hs.flatMap(h=>blindIds.map((id,i)=>[h+'・'+blindNames[i],ask(id,h)]));
function middlePairs(){
  return [ ['TsTd','TT'],[jacks,'JJ'] ].flatMap(([cards,hand])=>{
    const {rows,mass}=jointActions(cards,[[co,'RAI'],[calls[0],'C']]);
    return ['TT','JJ'].map(k=>{
      const part=rows.reduce((t,r)=>t+(r.hands.BTN===k?r.weight:0),0);
      return ['你 '+hand+'，BTN '+k,percent(part/mass)];
    });
  });
}

const paidBlinds={
  id:'squeeze-quarter-paid-blinds',title:'CO 推 25bb，BTN 跟。AKs 從小盲換到大盲，跟注率相差超過 40%？',
  tags:[...tags,'AKs','AKo','JJ','TT'],focus:'AKs',holding:'AsKs',
  nodeIds:[...blindIds,calls[0],co,...firstCalls],
  focusByNode:{[calls[0]]:'TT',[co]:'99'},
  intro:'八人桌，每人 25bb。UTG+1 開到 2.1bb，HJ 平跟，CO 直接推。你在小盲看著 A♠️K♠️，已經想好 BTN 棄牌就跟。這次 BTN 卻跟了 25bb，輪到你。',
  question:'底池多了整整 25bb，跟注應該更划算嗎？如果你棄牌，大盲面對同樣的底池，拿 AKs 又怎麼選？',
  feedback:'先把兩盲當成兩次不同的發牌。小盲拿 AKs 只跟 2%。換到大盲，前面小盲已經棄牌，AKs 卻跟 44.5%。如果你猜大盲跟注能多賺很多，記得往下核對原解的 EV。',
  sections:[
    {title:'一樣多了 25bb，自己還要補多少？',paragraphs:[
      'BTN 棄牌時，底池有 31.7bb。換成 BTN 跟注，底池變成 56.7bb。你在小盲已經放了 0.5bb，兩次都還要再補 24.5bb。',
      '假設你跟完，後面都棄牌。原本是補 24.5bb 爭 56.2bb，需要約 43.6% 的權益。現在補同樣的籌碼爭 81.2bb，只要約 30.2%，但你得和兩個人攤牌。',
      '換到大盲，小盲已棄，你少補 0.5bb。差距很小，還有一件事不同。坐小盲時，大盲、UTG+1、HJ 都能跟進。輪到大盲，後面只剩兩家。',
    ],chart:chart('若後面都棄牌，兩盲跟注打平需要多少權益？',()=>blindIds.flatMap((id,i)=>{
      const due=i===0?24.5:24;
      return [firstCalls[i],id].map((key,j)=>[blindNames[i]+'・BTN '+(j?'跟':'棄'),percent(due/(nodes[key].pot+due))]);
    }),'BTN 先跟注，兩個位置的門檻都降了約 13%。還得看 BTN 用多少強牌跟這 25bb。')},
    {title:'先把 K 換成方塊，試一手不必猜頻率的牌',paragraphs:[
      '你拿 A♠️K🔷。如果 BTN 棄牌，兩盲拿 AKo 都每次跟注。光看 CO，還有 AQo、KJs 這些踢腳落後的牌會推。輪到你時，後面的人不一定也會跟。',
      '換成 BTN 跟了。他只用 TT 到 AA 和 AK 跟注，AQ、KQ 一組都沒有。假設 CO 拿 A🔷Q♠️，BTN 拿 T❤️T☘️，後面都棄牌。翻出 A☘️T🔷3❤️，你的頂對贏過 CO，卻輸給 BTN 的暗三條。',
    ],chart:chart('拿 AKo 跟到 25bb，比棄牌多賺多少？',()=>blindIds.flatMap((id,i)=>
      [firstCalls[i],id].map((key,j)=>[blindNames[i]+'・BTN '+(j?'跟':'棄'),ask(key,'AKo')])),
      '大盲原本跟注多約 4.3bb，多一家確定會攤牌之後，卻少約 3.65bb。知道對手跟了什麼牌，才能解讀底池多出來的籌碼。',null,'bb')},
    {title:'換回同花，究竟少碰到幾組 AK？',paragraphs:[
      '你拿走一張 A 和一張 K。只看 BTN，他的 AA、KK 各剩三組，AK 從十六組變成九組。你的 AK 是否同花，這三個數字都一樣。',
      '拿 A♠️K♠️，只擋住一組同花 AK。換成 A♠️K🔷，黑桃、方塊兩組同花 AK 都不能發給 BTN。你拿同花時，對手反而多留一組同花 AK。',
    ],chart:chart('只扣你的兩張牌，BTN 還有幾組 AK 跟注？',()=>['AKs','AKo'].flatMap(h=>
      ['AKs','AKo'].map(k=>['你 '+h+'，BTN '+k,combinations(calls[0],'C',[k],h)])),
      '兩列一組，加起來都是九組。CO 的底牌還沒扣。要比較同花的好處，試著把三家都發到河牌。',null,' 組')},
    {title:'有一種底池，兩家拿 AK 卻不用平分',paragraphs:[
      '假設 CO 拿 9☘️9🔷 推，BTN 拿 A❤️K❤️ 跟。你在小盲跟注，後面都棄牌。公共牌依序是 2♠️7♠️8🔷、T♠️、Q❤️。你拿 A♠️K♠️，轉牌就有同花，最後獨贏 81.2bb。換成 A♠️K🔷，你和 BTN 都只有 A 高，CO 的一對 9 收下底池。',
      '這一副牌只能說明同花多了一種贏法。現在回頭看 AKs 的兩個跟注率。四組同花牌乘上 2%，小盲只跟了 0.08 組。大盲用 44.5% 跟，折成 1.78 組。',
    ],chart:chart('BTN 已跟，小盲或大盲各自拿 AKs 有多常跟注？',()=>blindIds.map((id,i)=>[blindNames[i],rate(id,'C','AKs')]),
      '兩盲各自還有 JJ 到 AA 共二十四組全部跟注。AKs 的頻率看似差很大，兩家整段跟注範圍只差 1.70 組。','call')},
    {title:'大盲跟得更多，跟注 EV 卻落在零以下',paragraphs:[
      '小盲拿 AKs，跟注比棄牌多 0.028bb，卻幾乎每次都棄牌。大盲的跟注率明顯更高，跟注反而比棄牌少 0.064bb。兩處的頻率和 EV 排序都提醒你，不能把跟注率當成獲利幅度。',
      '兩個 EV 差都不到 0.07bb，混合頻率可能受求解收斂精度影響。這裡無法靠原解認定大盲一定更適合跟，也不值得為了這兩個比例把每手牌拆到小數點。',
      '真正要避免的是把 AKs 的打法套到 AKo，或者看到 AQs 也能成同花就跟。這兩手在兩盲都全部棄牌，硬跟一次至少少 3.6bb。',
    ],chart:chart('BTN 已跟，兩盲再跟注比棄牌多多少？',()=>byBlind(['AKs','AKo','AQs']),
      '正值表示跟注較好，負值表示棄牌較好。AKs 靠近零，AKo 和 AQs 都明顯在零以下。',null,'bb')},
    {title:'改拿一對，能擋到的牌也換了',paragraphs:[
      '你在小盲拿 T♠️T🔷，BTN 的 TT 只剩一組，JJ 卻還是六組。換你拿 J♠️J🔷，這兩個數字剛好對調。原本 BTN 的 TT 和你一樣大，現在卻成了落後你的對子。',
      '把 CO 也加進來試算。兩家都照推牌、跟注的頻率發牌，排除彼此和你手裡的牌衝突，先不推測其他玩家的底牌。你拿 TT 時，BTN 約 16% 拿 JJ。換你拿 JJ，BTN 反而約 16% 拿 TT。',
    ],chart:chart('已看到 CO 推、BTN 跟，估計 BTN 拿 TT 或 JJ 的比例',middlePairs,
      '每兩列換一次你的底牌，各以能和 CO 配成一局的全部加權搭配作分母。只列其中兩種對子。')},
    {title:'隔一級的對子，這次可以分得很清楚',paragraphs:[
      '小盲拿 TT 跟注比棄牌少 3.324bb，拿 JJ 卻多 2.349bb。換到大盲少補半個大盲，TT 還是差了 2.658bb。兩盲都把 TT 全棄，JJ 全跟。',
      '這個分界還包括 CO 推了哪些牌，以及自己跟注後還會不會有人再跟。不能把兩手的 EV 差都算成剛才那幾組 TT 和 JJ 的功勞。',
    ],chart:chart('小盲和大盲拿 TT、JJ 跟注，各比棄牌多賺多少？',()=>byBlind(['TT','JJ']),
      '若這三手都不確定，先練習把 JJ 和 TT 分開。AKs 偶爾選錯的損失，遠小於把 TT 當成 JJ 跟進去。',null,'bb')},
  ],
  transfer:'換到大盲拿 AKo，CO 還是推 25bb，但 BTN 和小盲都棄牌。少了確定跟到底的那一家，還要棄牌嗎？',
  resolution:'這次拿 AKo 每次都跟。兩次都要再補 24bb，這次你有機會單挑 CO，先前卻得過 CO 和 BTN 兩關。',
  rule:'已經有人跟注全下時，先把第二家的跟注範圍列出來。判斷邊緣牌，要把跟注率和相對棄牌的 EV 差分開讀。',
};

const paths=[afterButton,'quarter-CO-BB-paid-','quarter-SB-BB-paid-'];
const opens=paths.map(p=>p+'UTG+1');
const flats=paths.map((p,i)=>p+(i===2?'CO':'HJ'));
const kept=(id,hero)=>combinations(id,'C',Object.keys(nodes[id].hands),hero);
const compare=(ids,hs)=>hs.flatMap(h=>ids.map((id,i)=>[h+'・'+names[i],ask(id,h)]));
function higherPair(id,holding){
  const {rows,mass}=jointActions(holding,[[nodes[id].parent,'RAI'],[id,'C']]);
  const bigger=h=>h.length===2&&ranks.indexOf(h[0])<ranks.indexOf(holding[0]);
  const part=rows.reduce((t,r)=>t+(Object.values(r.hands).some(bigger)?r.weight:0),0);
  return percent(part/mass);
}

const paidTens={
  id:'squeeze-quarter-paid-tens',title:'開池後兩家打光了，為什麼 TT 和 AKo 都挑底池最小的那桌跟？',
  tags:[...tags,'TT','99','JJ','AKo','AQs'],focus:'TT',holding:'TsTd',
  nodeIds:[...opens,co,calls[0],calls[1],sb,calls[2]],
  focusByNode:{[co]:'99',[sb]:'88',[calls[0]]:'AKo',[calls[1]]:'AQs',[calls[2]]:'AQo'},
  intro:'你在 UTG+1 拿 T♠️T🔷 開到 2.1bb，這桌每人都有 25bb。LJ 棄牌，HJ 平跟，CO 推 25bb，BTN 跟注，兩盲棄牌。現在底池有 56.7bb。你還要補 22.9bb，HJ 在後面等你。',
  question:'改成 BTN 和小盲棄牌，大盲跟了 CO，你要改跟嗎？如果是 CO 平跟你，小盲推、大盲跟呢？',
  feedback:'三桌都補一樣多。先猜哪一桌的跟注最有利，再換成 AKo 試一次。這兩手的答案一樣，值得看的卻是兩批不同的牌。',
  sections:[
    {title:'後面都還有一家沒決定，TT 為什麼只跟一桌？',paragraphs:[
      '回到第一桌。你跟完，若 HJ 棄牌，三家爭 79.6bb。第二桌換大盲跟 CO，大盲下的 1bb 已算在他的 25bb 裡，同樣假設 HJ 棄牌，最後只有 78.6bb。',
      '第三桌，LJ 和 HJ 都棄牌，CO 平跟，BTN 棄牌，小盲推、大盲跟。兩盲都已經打光。若你跟完 CO 棄牌，三家爭 78.1bb，打平要分到約 29.32%。第一桌只要約 28.77%。',
      'JJ 三桌都跟，TT 卻只跟第三桌。第一桌拿 TT 跟注的 EV 是 −1.755bb，棄牌是 0.015bb，所以跟注少賺 1.77bb。原解還會考慮最後一家跟進來的情況，不能只用剛才假設他棄牌的底池賠率解釋這個差距。',
    ],chart:chart('UTG+1 跟到 25bb，和現在棄牌相比多多少？',()=>compare(opens,['JJ','TT']),
      '第二桌大盲換下 BTN，TT 的損失減少，還沒有轉正。第三桌換人平跟，也換人推，TT 才從棄牌轉為每次跟注。',null,'bb',2)},
    {title:'第三桌多跟的十八組，分給哪兩手牌？',paragraphs:[
      '先把你開池後還在這裡的牌攤開看。三桌各約有 274.13 組。前兩桌能跟的對子從 JJ 開始，JJ、QQ、KK、AA 共二十四組，高張只有四組 AKs。',
      '第三桌跟進四十六組。多出來的十八組，六組是 TT，另外十二組全是 AKo。跟注率從約 10.21% 升到 16.78%，分母都是你先開到 2.1bb 的牌。',
    ],chart:chart('UTG+1 開池後面對一家推、一家跟，還有幾組牌跟注？',()=>opens.map((id,i)=>[names[i],round(kept(id))]),
      '這裡合計你自己的開池權重乘上跟注率。接著固定自己拿 TT，改數兩個對手各有多少組合。',null,' 組')},
    {title:'拿著兩張 T，先找你最怕的四種對子',paragraphs:[
      '只看第一個跟注的人，三桌都有二十四組 JJ 以上。扣掉你的兩張 T，BTN 跟 CO 還有四十一組，大盲跟 CO 也只有四十五組。第三桌大盲跟小盲，卻有六十三組。多出來的 99、AQo 都不在那二十四組裡。',
      '再把推牌的人放回來。每一組能推的底牌，配上每一組不撞牌的跟注，按兩手牌各自的權重和行動頻率計入。兩人當中有一人拿 JJ 以上，這副牌就算一次。',
      '第一桌約三分之二的搭配有更大的對子。第三桌降到一半以下。這項試算只扣你的底牌和兩個對手彼此拿走的牌，沒有推測前面棄牌或原本平跟的玩家拿了什麼。',
    ],chart:chart('你拿 TT，估計推和跟的兩人至少一家有 JJ 以上的比例',()=>each(id=>higherPair(id,'TsTd')),
      '分母是每桌能同時成立的全部加權搭配。即使兩家都沒拿更大的對子，翻出高張也可能讓 TT 落後。',null,'%',2)},
    {title:'換成一對 9，為什麼不能跟著放寬？',paragraphs:[
      '只看第三桌。大盲跟注裡有六組 99、六組 TT。你拿兩張 T，還有六組 99 落後你，TT 卻只剩一組和你一樣大。',
      '你改拿 9♠️9🔷，99 只剩一組，TT 恢復六組，這六組現在全都領先你。小盲也會拿 TT 推。兩個人都要算，不能只看大盲。',
    ],chart:chart('你拿 99，估計兩個對手至少一家有 TT 以上的比例',()=>each(id=>higherPair(id,'9s9d')),
      '第三桌還是三桌中最低，卻從你拿 TT 時的約 49% 升到約 62%。')},
    {title:'從「這桌最好」到「值得跟」還差多少？',paragraphs:[
      '比較三桌，拿 99 跟注確實也以第三桌最好。如果你只想找最適合跟的那一桌，選對了。可是在第三桌直接棄牌，還是比跟注多 1.8bb。',
      '換成 TT，第三桌跟注反而比棄牌多 1.479bb。兩手之間差了 3.279bb，裡面也包括遇到高張時各自能贏多少，以及 CO 會不會再跟。',
    ],chart:chart('UTG+1 拿 99 或 TT 跟注，各比棄牌多賺多少？',()=>compare(opens,['99','TT']),
      '第三桌雖然底池最小，兩手跟進去的 EV 都有改善。真正跨過零的只有 TT。',null,'bb')},
    {title:'換成 A♠️K🔷，現在希望看到誰拿 AQ？',paragraphs:[
      '第一桌 BTN 會跟 AK，卻不跟 AQ。你拿走一張 A 和一張 K，留給 BTN 的 AK 還有三乘三，九組。只看 A 高牌，沒有哪一手的踢腳落後你。',
      '第二桌大盲多跟 AQs，扣掉你手裡的 A♠️，剩三組。第三桌大盲連 AQo 都跟，三張 A 可以配四張 Q，合計十二組 AQ。AK 仍是九組。',
      '這裡只扣你拿的牌。假如第三桌小盲亮出 8❤️8☘️，這十二組 AQ 全能留著。若他亮出 A❤️J❤️，三張 A 又少一張，能給大盲的 AQ 就只剩八組。',
    ],chart:chart('你拿 AKo，只扣自己的牌，第一個跟注的人還有幾組 AQ、AK？',()=>calls.flatMap((id,i)=>
      ['AQ','AK'].map(h=>[names[i]+'・'+h,combinations(id,'C',[h+'s',h+'o'],'AKo')])),
      '兩列看一桌。同樣是大盲跟注，他面對 CO 推和小盲推時，用的牌差了九組 AQ。',null,' 組',2)},
    {title:'要是拿到 AQs，和 AKo 一起跟嗎？',paragraphs:[
      '假設小盲推 8❤️8☘️，大盲跟 A🔷Q☘️，你也跟了，CO 棄牌。你拿 A♠️K🔷，翻牌 A☘️7♠️2❤️，暫時領先兩家。若你拿的是 A♠️Q♠️，現在和大盲同樣是頂對 Q 踢腳。',
      '對方多跟 AQ，拿 AK 有機會靠 K 踢腳贏下整池。自己也拿 AQ，這個好處就沒了。這手 A♠️Q♠️ 還有機會靠同花獨贏，例如轉牌 4♠️、河牌 6♠️。要是轉牌先來一張 8，領先的反而是小盲。',
    ],chart:chart('UTG+1 拿 AKo 或 AQs，跟注比棄牌多多少？',()=>compare(opens,['AKo','AQs']),
      '第三桌 AKo 跟注多約 1.45bb，AQs 少約 2.17bb。前面的牌例只示範一種差異，圖裡是對整段範圍的決定。',null,'bb')},
    {title:'回到前兩桌，高張還有哪一手能跟？',paragraphs:[
      '前兩桌不能跟 AKo，AKs 卻兩桌都跟。第一桌跟注多 1.26bb，第二桌多 1.555bb。你和另一家同樣拿 AK 時，還可能靠自己的同花贏下本來要平分的底池。',
      '你在 UTG+1 已經開到 2.1bb。假如拿 AKs 的是小盲，CO 推、BTN 跟時，他比你多補 1.6bb，而且大盲還沒行動。小盲在這裡只跟 2%，換成開池的 UTG+1，卻每次都跟。',
    ],chart:chart('這次是 UTG+1 拿 AKs，面對兩家打光的跟注率',()=>opens.map((id,i)=>[names[i],rate(id,'C','AKs')]),
      '先分辨自己先前有沒有入池，再看後面還有誰能跟。同一桌拿 AKs，跟注的成本和身後的風險都可能不同。','call')},
  ],
  transfer:'你開池後拿 AKo，看到大盲跟注全下。只憑「是大盲跟的」，能決定自己要跟了嗎？',
  resolution:'還要看大盲跟的是誰。前面 HJ 平跟、CO 推，大盲跟，你棄牌。改成 CO 平跟、小盲推，大盲跟，你才跟。這兩桌大盲拿 AQ 能跟的組數就不同。',
  rule:'先拿最接近的兩手牌試分界。對子看兩個對手還有多少更大的對子，高張看跟注的人會不會帶進踢腳落後的牌。最後都要和現在棄牌的 EV 比。',
};

const firstFlats=['HJ','CO'].map(p=>'d25-UTG+1-'+p+'-2');
const firstOpen='sq25-CO-RAI-UTG+1';
const closing=[firstOpen+'-C',...flats.slice(0,2)];
const paidBy=['UTG+1','BTN','大盲'];
const callersAfterCO=[firstOpen,calls[0],calls[1]];
const finalPair=['JJ','QQ','KK','AA'];
const flatSeats=[flats[0],flats[2]];
// Once both opponents are all-in and this call closes the action, the full
// 25bb contributions create one pot. Keep the source EV offset out of it.
const impliedShare=(id,h)=>percent((price+ask(id,h))/(nodes[id].pot+price));

const paidLast={
  id:'squeeze-quarter-paid-last',title:'HJ 平跟 TT，CO 推 25bb。為什麼 UTG+1 先跟你能跟，BTN 先跟你卻要棄？',
  tags:[...tags,'TT','JJ','99','AQs','權益'],focus:'TT',holding:'TsTd',
  nodeIds:[...flats,...firstFlats,firstOpen,closing[0],...calls,co,sb],
  focusByNode:{[flats[2]]:'99',[firstOpen]:'AQo',[calls[1]]:'AQs',[calls[2]]:'99'},
  intro:'八人桌，每人 25bb。UTG+1 開到 2.1bb，LJ 棄牌。你在 HJ 拿 T♠️T🔷 平跟，CO 推 25bb，BTN 跟，兩盲和 UTG+1 都棄牌。現在輪到你，跟了就三家攤牌。',
  question:'這次你拿 TT 要棄牌。要是 BTN 和兩盲都棄牌，換成 UTG+1 跟注，明明底池還小了一點，為什麼反而要跟？',
  feedback:'先找出少了誰的 2.1bb，再算第一個跟注的人有幾組比你大的對子。這次沒有人能在你跟完之後再加進來，還能拿原解的 EV 檢查你平均能分到多少底池。',
  sections:[
    {title:'兩張 T 怎麼會平跟到這裡？',paragraphs:[
      '把牌局倒回 UTG+1 剛開池。你拿 TT 在 HJ 最常直接推 25bb，約 79.76%。另外約 10.62% 加到 6.3bb，剩下約 9.62% 平跟。這次只看那一小部分。',
      '如果 HJ 棄牌，改成你在 CO 拿 TT，原解有 96% 直接推，另外 4% 加到 6.3bb。後面還會看到 CO 平跟、小盲推的牌局。屆時你在 CO 根本不會拿著 TT 做最後的決定。',
    ],chart:chart('面對 UTG+1 開到 2.1bb，拿 TT 有多常平跟？',()=>firstFlats.map(id=>[nodes[id].actor,rate(id,'C','TT')]),
      'HJ 平跟到下一次決定的 TT 只剩約 0.58 組。CO 那一列是 0%，無法從 HJ 的反應推論 CO 拿 TT 會不會跟。','call')},
    {title:'少了 2.1bb，打平要多拿多少？',paragraphs:[
      'CO 推，BTN 和兩盲都棄牌，UTG+1 跟注。你若跟，三家各出 25bb，兩盲留下 1.5bb，再加全桌前注 1bb，一共 77.5bb。UTG+1 開池的 2.1bb 已經算在他的 25bb 裡。',
      '回到開頭，BTN 跟，UTG+1 棄牌。三家同樣各出 25bb，兩盲也都棄牌，這時還多了 UTG+1 留下的 2.1bb，總共 79.6bb。若換成 BTN 和小盲棄牌、大盲跟，UTG+1 仍棄牌，底池就少 1bb，剩 78.6bb。',
      '你已經平跟過 2.1bb，三次都只要補 22.9bb。UTG+1 跟的那桌，打平所需的權益比 BTN 跟高約 0.78%。',
    ],chart:chart('CO 推，換不同的人跟。HJ 最後跟進要多少權益才能打平？',()=>closing.map((id,i)=>
      [paidBy[i]+' 跟',percent(price/(nodes[id].pot+price))]),
      '每次都拿 22.9bb 除以最後的三人底池。光看價格，BTN 跟的這桌對你最有利。',null,'%',2)},
    {title:'第一個跟的人，同樣有二十四組 JJ 以上',paragraphs:[
      '先只扣你的 T♠️T🔷。BTN 跟 CO 的四十一組裡，有二十四組比 TT 大。換成大盲跟，還有四組 AQs，二十四組除以四十五組。',
      'UTG+1 看到 CO 推、後面三家都棄牌，除了和大盲一樣能跟的牌，還多跟六組 99。AQo 有 76.5% 跟注，十二組再乘 76.5%，又有 9.18 組。總共是 45 加 6 加 9.18，約 60.18 組。',
      '假設 CO 推 A♠️K❤️，UTG+1 跟 9♠️9❤️。此時你的 TT 暫時領先兩家。再把 CO 的底牌蓋回去，只扣掉你自己的 TT。換成 BTN 先跟，他有二十四組比 TT 大的口袋對，卻沒有 99。你能領先的牌少了一大截。',
    ],chart:chart('只扣你的 TT，第一個跟注的人拿 JJ 以上的比例',()=>callersAfterCO.map((id,i)=>
      [paidBy[i]+' 跟',percent(combinations(id,'C',finalPair,'TT')/kept(id,'TT'))]),
      '分母只算這一家跟注全下的加權組數。還沒扣 CO 手裡的牌，也沒有用其他人的棄牌推估底牌。',null,'%',2)},
    {title:'把跟注和棄牌兩欄一起讀',paragraphs:[
      'UTG+1 跟進時，你拿 TT 再跟，原解列出 1.547bb。這一手棄牌的數字是 0.015bb，所以跟注比棄牌多 1.532bb。算到這一步，才知道多跟一次平均能多拿多少。',
      'BTN 跟時，跟注是 −1.191bb，棄牌一樣是 0.015bb，相減後少 1.206bb。換大盲跟，跟注仍比棄牌少 0.514bb。雖然兩次跟進去都比較便宜，TT 都該棄牌。',
    ],chart:chart('HJ 拿 TT 最後行動，原解的跟注 EV 和棄牌 EV',()=>closing.flatMap((id,i)=>[
      [paidBy[i]+' 跟・你跟',handEV(id,'TT','C')],[paidBy[i]+' 跟・你棄',handEV(id,'TT','F')],
    ]),'比較同一手牌的兩列，才知道跟注能多賺多少。棄牌欄的 0.015bb 是原解裡的比較基準，棄牌時不會退還這筆籌碼。',null,'bb')},
    {title:'把 EV 差換成平均能分到的底池',paragraphs:[
      '你補 22.9bb，發完五張公共牌，最後分到的籌碼扣掉這筆投入，就是跟注相對棄牌的損益。反過來，把 22.9bb 加回剛才的 EV 差，就得到你平均能從底池拿回多少。',
      'UTG+1 先跟，22.9 加 1.532 是 24.432bb，除以 77.5bb，約 31.53%。BTN 先跟，22.9 減 1.206 只剩 21.694bb，除以 79.6bb，約 27.25%。價格改善不到 1%，平均能分到的比例卻少了 4% 以上。',
      '這樣算，獨贏拿整池，和一家並列第一拿一半，三家平手拿三分之一。這裡三家都投入 25bb，沒有邊池，而且你跟完就沒人能再行動，才能直接除以這一個底池。',
    ],chart:chart('HJ 拿 TT，用原解 EV 回推的底池占比',()=>closing.map((id,i)=>[paidBy[i]+' 跟',impliedShare(id,'TT')]),
      '這是從原解反推，沒有另行發牌模擬。大盲跟的那桌約 28.48%，離打平所需的 29.13% 還差約 0.65%。',null,'%',2)},
    {title:'換到 CO 收尾，沒有 TT，拿 99 行不行？',paragraphs:[
      '再看另一手。UTG+1 開到 2.1bb，LJ 和 HJ 都棄牌，你在 CO 平跟，BTN 棄牌，小盲推 25bb，大盲跟，UTG+1 棄牌。你跟完是 75bb 加前注 1bb，再加 UTG+1 留下的 2.1bb，合計 78.1bb。',
      '你要補 22.9bb，打平需要約 29.32% 的權益。你拿 99 平均能分到約 27.87%。比起前兩桌 HJ 拿 99，確實多分到一些，可是依然不夠。換成 JJ，這次能拿到約 37.61%。',
    ],chart:chart('開池者棄牌後，原平跟者拿 99、JJ，用原解 EV 回推的底池占比',()=>['99','JJ'].flatMap(h=>
      flats.map((id,i)=>[h+'・'+names[i],impliedShare(id,h)])),
      '每手牌的前兩列由 HJ 最後決定，第三列換 CO。JJ 在三桌都能跟，99 都棄牌。')},
    {title:'還有沒有高張值得跟？',paragraphs:[
      '回想自己面對開池的第一個選擇。HJ 和 CO 的 AKs、AKo 都已經再加注，沒有平跟到這裡。兩個位置卻都約有三組 AQs 留在平跟裡。',
      '大盲會拿 AQo 跟注小盲的全下。你拿 AQs，踢腳跟大盲一樣，多的是成同花的機會，還得跟小盲比牌。原解讓 AQs 棄牌。三桌最接近能跟的那一次，跟進去也比棄牌少約 1.97bb。',
    ],chart:chart('UTG+1 已棄牌，原平跟者再跟注全下比棄牌多多少？',()=>compare(flats,['99','AQs']),
      '前兩桌 HJ 的 AQs 跟注損失比 99 少一點或相近。換到第三桌，CO 拿 99 反而更接近能跟。',null,'bb')},
    {title:'最後只跟 JJ 以上，哪來十二組？',paragraphs:[
      '三桌都是 JJ、QQ、KK、AA 跟注，能走到這一步的牌卻不能一手算六組。拿 JJ 為例，HJ 初次面對開池時只平跟約 22%，乘六組，約有 1.32 組走到最後。',
      '直接看最後行動時各手剩幾組。HJ 四手合計約 8.99 組，CO 約 11.99 組。這些數字已經算過最早那次平跟，現在四手都跟 100%，不必再乘一次平跟率。',
    ],chart:chart('UTG+1 已棄牌，HJ 或 CO 各有幾組大對子能跟到 25bb？',()=>flatSeats.flatMap(id=>
      finalPair.map(h=>[nodes[id].actor+'・'+h,combinations(id,'C',[h])])),
      'HJ 兩桌的組數相同，只列一次。每一列都是原平跟者自己走到最後的加權組數，沒有指定另外兩家的底牌。',null,' 組')},
    {title:'CO 多跟了三組，跟注率為什麼還低一點？',paragraphs:[
      'HJ 平跟到這裡有約 99.86 組，跟到底的 8.99 組占約 9%。CO 原本有約 141.32 組平跟，最後跟注雖多了三組，分母卻多了四十多組。',
      '所以看到 CO 跟注率比較低，不能推論他少跟了某種大對子。真正多跟一種牌的例子在前面。CO 推、UTG+1 第一個跟時，HJ 連 TT 都能跟，才多了約 0.58 組。',
    ],chart:chart('已經平跟到最後一次決定，面對一家推、一家跟的跟注率',()=>flatSeats.map(id=>{
      const total=Object.values(nodes[id].hands).reduce((t,h)=>t+h.reach,0);
      return [nodes[id].actor,percent(kept(id)/total)];
    }),'這兩列都以 UTG+1 棄牌為前提。分母包含各自能平跟到這一步的所有手牌。','call')},
  ],
  transfer:'如果換你在 UTG+1，CO 推、BTN 跟、兩盲棄牌，現在能直接拿跟注的 EV 差加上 22.9bb，再除以 79.6bb 嗎？',
  resolution:'還不能。HJ 平跟的 2.1bb 還在，他也能再補 22.9bb。你可能爭三人底池 79.6bb，也可能爭四人底池 102.5bb，兩邊還會碰到不同的牌。',
  rule:'輪到你最後做決定，先確認自己會拿哪些牌平跟到這裡。若跟完各家都打光又只有一個底池，就能把跟注相對棄牌的 EV 差加回跟注額，再除以最終底池，檢查平均分到的比例。',
};

export const quarterPaid=[pairedJacks,paidBlinds,paidTens,paidLast];
