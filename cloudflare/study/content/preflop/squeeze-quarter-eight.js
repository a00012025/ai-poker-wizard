import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';
import {conditionalReply,raiseCallShares} from './joint-folds.js';

const utg='sq25-BB-R8.1-UTG';
const [fold,call,jam]=['F','C','RAI'].map(a=>utg+'-'+a);
const bb=nodes[utg].parent,hj=nodes[bb].parent,open=nodes[hj].parent;
const tags=['翻前','Chip EV','25bb','squeeze','BB','HJ','UTG'];
const high=['AQs','AQo','KQs'],pairs=['88','99','TT','JJ'];
const combos=(id,action,h,hero)=>round(combinations(id,action,[h],hero));
const flats=hands=>hands.map(h=>[h,combos(hj,'C',h)]);
const priceRows=(hands,read)=>hands.flatMap(h=>[
  [h+' UTG 棄牌',read(fold,h)],[h+' UTG 跟注',read(call,h)]
]);
const reraiseRows=hands=>hands.flatMap(h=>[
  [h+' 跟注',gap(call,h,'C','F')],[h+' 全下',gap(call,h,'RAI','F')]
]);
const either=(hero,range)=>percent(raiseCallShares(bb,utg,hero,h=>range.includes(h)).either);
const queens=['AsQs','AsQd','KsQs'];

const aceQueen={
  id:'squeeze-quarter-ace-queen',title:'UTG 跟到 8.1bb，HJ 的 AQs 九成會推，AQo 連跟注都不行嗎？',
  tags:[...tags,...high,'AA'],focus:'AQs',holding:'AsQs',
  nodeIds:[call,fold,jam,utg,bb,hj,open],
  focusByNode:{[fold]:'AQo',[utg]:'AA',[hj]:'AQo',[open]:'AA'},
  intro:'25bb 對稱碼量。UTG 開到 2.1bb，你在 HJ 拿 A♠️Q♠️ 平跟。CO、BTN 和小盲棄牌，大盲加到 8.1bb，UTG 補了 6bb。輪到你，底池有 19.8bb。',
  question:'只把手上的 Q♠️ 換成 Q🔷，一樣能擋住 AA 和 QQ，一樣有位置，跟注的價格也一樣。為什麼連要不要繼續都會改變？',
  feedback:'先把 UTG 剛放進來的 6bb 拿回去，改成他棄牌。這時 A♠️Q🔷 會想跟大盲單挑嗎？如果會，UTG 多跟的那一手牌就值得仔細看。',
  sections:[
    {title:'先回頭看，哪一種 AQ 比較常留在 HJ 手上？',paragraphs:[
      '面對 UTG 開到 2.1bb，HJ 拿四種花色的 AQs 都平跟。AQo 有時加到 6.1bb，有時直接推，只有 55.8% 平跟。光看百分比，很容易以為 HJ 平跟時比較常拿到 AQs。',
      '但 AQo 原先有十二組，乘上 55.8% 還有約 6.7 組，比 AQs 多。你換成 A♠️Q🔷 練習的情況，在第一次平跟的範圍裡其實很常見。',
      '再放一手 K♠️Q♠️ 進來。KQs 只有 31% 先平跟，可用來檢查拿掉那張 A 會差多少。AK 則已經在第一輪加注或全下，不會走到這一步。'
    ],chart:chart('UTG 開到 2.1bb，HJ 各有多少組先平跟？',
      ()=>flats(high),
      '只看 HJ 的第一次決定，還沒扣掉大盲和 UTG 可能拿走的牌。','call',' 組')},
    {title:'多了 6bb，AQo 跟注反而從賺變虧',paragraphs:[
      '大盲加到 8.1bb，UTG 如果棄牌，你補 6bb 就能跟大盲單挑，底池會有 19.8bb。若 UTG 先跟，輪到你時底池已經有 19.8bb，你再補 6bb，三家爭 25.8bb。',
      '假設之後沒人下注，你需要分回的底池從 6 ÷ 19.8，約 30.3%，降到 6 ÷ 25.8，約 23.3%。實戰跟完還有 16.9bb，翻後可能要再做決定。先看原解把這些決定都算進去的結果。',
      'UTG 棄牌時，AQo 約有 63% 跟注，另外約 37% 推。兩個動作都比棄牌多賺約 0.92bb。UTG 一跟，AQo 跟注卻比棄牌少賺 0.445bb。KQs 也從跟注變成棄牌，只有 AQs 跟注仍然有利。'
    ],chart:chart('大盲加到 8.1bb，HJ 跟注比棄牌多賺多少？',
      ()=>priceRows(high,(id,h)=>gap(id,h,'C','F')),
      '每兩列只換 UTG 的動作。HJ 都補 6bb，兩次跟注都能結束翻前行動。',null,'bb')},
    {title:'UTG 願意跟的 AA，甚至比 AQo 多',paragraphs:[
      'UTG 面對這次加注，約 70% 棄牌、21% 全下，只有約 9% 跟注。你看到的 6bb，來自他的開池範圍中特別挑出來的一小段。',
      'KK 和 AK 都推到 25bb，AA 卻有 65% 只跟到 8.1bb。六組 AA 留下 3.9 組，略多於 AQo，還多過 AJs 和 KQs 各自的組數。',
      '另一邊的大盲也把所有 AA、KK 都加到 8.1bb。這裡有兩個人可能拿著 AA。輪到你時，手裡那張 A 到底幫了多少忙？'
    ],chart:chart('先不看 HJ 底牌，UTG 跟到 8.1bb 的牌裡有幾組？',
      ()=>['AA','AQo','AJs','KQs','AKs','KK'].map(h=>[h,combos(utg,'C',h)]),
      '列出六手作比較。AKs 和 KK 在這一輪都直接推，所以跟注各有零組。','call',' 組')},
    {title:'同樣拿走一張 A 和一張 Q，留下的 AQ 卻有差別',paragraphs:[
      '你拿 A♠️Q♠️，其餘的牌裡還有三張 A 和三張 Q。九種配法裡，紅心、方塊、梅花都湊得成同花 AQ，所以剩三組 AQs、六組 AQo。',
      '換成 A♠️Q🔷，黑桃少 A，方塊少 Q。這次只剩兩組 AQs，AQo 卻變成七組。大盲拿 AQs 每次都加到 8.1bb，換成 AQo 只加 12%。所以你換一張 Q，大盲能這樣加注的 AQ 就少了約 0.88 組。',
      'AA 就簡單多了。你拿哪一手 AQ，剩下三張 A 都只能配出三組 AA。大盲可以有三組，UTG 跟注的部分則是 3 × 65% = 1.95 組。'
    ],chart:chart('扣掉 HJ 的兩張牌，各家還有多少組 AQ 做出剛才的動作？',
      ()=>[[utg,'C','AQo'],[bb,'R8.1','AQo'],[bb,'R8.1','AQs']].flatMap(([id,code,h])=>
        high.slice(0,2).map(held=>[held+' 對 '+nodes[id].actor+' '+h,combos(id,code,h,held)])),
      '每一列都先只看一位對手。大盲和 UTG 不能拿到同一張牌，下一步再把兩家配在一起。',null,' 組')},
    {title:'兩家合起來，遇到 AA 的機會差多少？',paragraphs:[
      '假如你拿 A♠️Q♠️，大盲已經拿了 A❤️A☘️，UTG 只剩一張 A 可以用，連一組 AA 都湊不出來。換成大盲拿 K❤️K🔷，UTG 的三組 AA 就都還在。',
      '逐組配完，按大盲加注和 UTG 跟注的比例加權。你拿兩種 AQ，至少一家有 AA 的機會都約 17%。把 QQ、KK 也算進來，兩種 AQ 的結果只差約半個百分點。光憑遇到大口袋對的機會，很難解釋兩手的打法差這麼多。',
      '換成 K♠️Q♠️，雖然多擋住了大盲的 KK，卻讓兩邊都保留六種 AA 的配法。這時遇到 AA 的機會接近三成。'
    ],chart:chart('大盲加到 8.1bb、UTG 跟注，至少一家拿到指定牌的機會',
      ()=>[['AA'],['QQ','KK','AA']].flatMap(range=>queens.map((hero,i)=>
        [high[i]+' 遇到 '+(range.length===1?'AA':'QQ+'),either(hero,range)])),
      '每種合法配牌只算一次，沒有推估另外五家棄掉的牌。這裡只問對手拿什麼，還沒假設誰會跟你的全下。')},
    {title:'如果只留一位對手，哪一手比較能分回底池？',paragraphs:[
      '先把另一家拿掉，各做一次單挑攤牌練習。對大盲加到 8.1bb 的牌，AQs 比 AQo 多約 2.9 個百分點的權益。對 UTG 跟注的牌，差距也有 2.5 個百分點。',
      '翻牌若是 A❤️7🔷2☘️，UTG 拿 A☘️J☘️，你的兩種 AQ 都有更大的踢腳。換成兩種 AQ 都沒中對的牌面，A♠️Q♠️ 卻多了不少靠同花贏到底的機會。下面把兩家對手都放回來，挑一個連中 A 都不夠的例子。'
    ],chart:chart('HJ 單獨對上各家已經出手的牌，估計能分回多少底池？',
      ()=>high.flatMap(h=>[[h+' 對大盲',percent(versus(bb,h,'R8.1').eq)],[h+' 對 UTG',percent(versus(utg,h,'C').eq)]]),
      '這是兩次各自扣掉 HJ 底牌的單挑估計，平手分半。兩個數字不能相乘來推算三家權益。')},
    {title:'碰到 AA 和 KK，黑桃來了就一定贏嗎？',paragraphs:[
      '假設 UTG 拿 A❤️A☘️，大盲拿 K❤️K🔷，三家都能看到河牌。翻牌 J♠️8♠️3☘️。現在知道九張牌，還有 43 張未知，轉河不分先後共有 43 × 42 ÷ 2 = 903 種。',
      '你拿 A♠️Q♠️，還有九張黑桃，兩張都沒發黑桃只有 34 × 33 ÷ 2 = 561 種，所以有 342 種能成花。拿 A♠️Q🔷，剩下十張黑桃卻得連來兩張，只有 10 × 9 ÷ 2 = 45 種。',
      '試發 K♠️、3♠️。兩手都成了 A 高同花，大盲卻有 K 滿 3。把所有結果算完，A♠️Q♠️ 成花仍輸十四次，另有十五種能靠順子或三條 Q 贏。342 − 14 + 15 = 343，這才是獨贏的次數。'
    ],chart:chart('固定 AA、KK 和這張翻牌，903 種轉河各有幾種成花、幾種獨贏？',
      ()=>[['AQs 成花',342],['AQo 成花',45],['AQs 獨贏',343],['AQo 獨贏',69]],
      '成花包含同花順，這組牌沒有平手。特地挑兩張黑桃的翻牌來看差異，不能用這個差距估計翻前權益。',null,' 種')},
    {title:'回到翻前，AQs 應該跟注，還是推到 25bb？',paragraphs:[
      'UTG 跟到 8.1bb，原解用 AQs 約 91.2% 全下，8.8% 跟注。主動推時，如果大盲和 UTG 都棄牌，你就能拿到眼前的 19.8bb。如果有人跟注，你也確定能看到五張公共牌。',
      '兩個好處都有代價。你要把剩下的 22.9bb 一次推完，也可能碰到剛才那種 AA。把各種回應都算進去，AQs 推比跟只高 0.018bb。真正損失大的是把有利可圖的 AQs 棄掉。',
      'AQo 的兩個選項都比棄牌差。KQs 雖然也有同花潛力，遇到 AA 的機會卻高得多，遇到 AQ 又常常在中 Q 時輸踢腳。這兩手在這裡都棄牌。'
    ],chart:chart('UTG 已經跟到 8.1bb，HJ 跟注或推到 25bb，各比棄牌多賺多少？',
      ()=>reraiseRows(high),
      '每兩列比較同一手牌。AQs 全下和跟注都比棄牌多賺約 1.3bb，兩者的小差距可能受解算精度影響。',null,'bb')},
    {title:'UTG 搶先全下，還要拿 AQs 跟嗎？',paragraphs:[
      '現在只改 UTG 的回應。他面對大盲的 8.1bb 直接推到 25bb。剛才沒在跟注範圍看到的 KK、AK，現在全都回來了。尤其是 AK，你手上有 A，對方仍能拿到十二組。',
      '你也得補 22.9bb，卻已經不能讓 UTG 棄牌，大盲還能跟進來。原解連 AQs 都棄牌。剛才願意主動推的 AQs，現在跟注要面對截然不同的牌。'
    ],chart:chart('UTG 推到 25bb，HJ 跟注全下比棄牌多賺多少？',
      ()=>high.map(h=>[h,gap(jam,h,'C','F')]),
      '同花 AQ 仍然比不同花 AQ 有利，但跟注依然比棄牌少賺約 3.53bb。',null,'bb')}
  ],
  transfer:'還是 A♠️Q🔷，大盲加到 8.1bb，UTG 棄牌。剛才看到它對大盲單挑只有約 46% 權益，跟注會不會虧？',
  resolution:'不會。你補 6bb 爭 19.8bb，不必贏一半才能獲利。考慮翻後下注後，跟注比棄牌多賺 0.915bb，全下多賺 0.918bb。兩者非常接近。UTG 若先跟到 8.1bb，才換成棄牌。',
  rule:'擋住多少強牌，和被跟注後能分回多少底池，要分開看。這桌 UTG 棄牌，兩種 AQ 都繼續。UTG 跟注，只留 AQs。UTG 直接推，兩種 AQ 都棄牌。'
};

const over=jam+'-C';
const price=25-2.1,headsUp=nodes[over].pot,threeWay=headsUp+25-8.1;
const pushRange=h=>versus(utg,h,'RAI');
const pairCards=h=>h[0]+'s'+h[0]+'d';
const overcall=h=>conditionalReply(utg,'RAI',over,'C',pairCards(h));
// Sensitivity only. Keep the earlier heads-up estimate fixed and solve for
// the three-way share needed for HJ to break even across both outcomes.
function breakEvenShare(h){
  const p=overcall(h);
  const fromHeadsUp=(1-p)*headsUp*pushRange(h).eq;
  return percent((price-fromHeadsUp)/(p*threeWay));
}
const ten={
  id:'squeeze-quarter-last-ten',title:'HJ 拿 TT 願意推到 25bb，UTG 先推，為什麼就不跟了？',
  tags:[...tags,...pairs,'跟注全下'],focus:'TT',holding:'TsTd',
  nodeIds:[jam,over,call,fold,utg,bb,hj,open],
  focusByNode:{[fold]:'99',[over]:'AA'},
  intro:'八人桌，每人 25bb。UTG 開到 2.1bb，你在 HJ 拿 T♠️T🔷 平跟。後面棄牌到大盲，他加到 8.1bb。UTG 把剩下的 22.9bb 都推進來，全下到 25bb。',
  question:'如果 UTG 只跟，你有九成會自己推。現在 UTG 搶先全下，你補同樣的 22.9bb，還要繼續嗎？換成兩張 J 呢？',
  feedback:'試著算一次只跟 UTG 攤牌能賺多少。先記住結果，再看大盲加到 8.1bb 的牌裡，哪些讓這個算法特別危險。',
  sections:[
    {title:'最初的六組 TT，只有不到一組等到這一刻',paragraphs:[
      '第一次輪到 HJ，你拿 TT 約有 66% 直接推、18% 加到 6.1bb。剩下 16% 平跟，六組 TT 乘以 16%，只有 0.96 組。',
      '拿 99 就很不同。你有 74.6% 先平跟，留下接近四組半。假設等一下 TT 比 99 常推一倍，你能直接斷定 HJ 推的牌裡 TT 比較多嗎？'
    ],chart:chart('UTG 開到 2.1bb，HJ 先平跟的四種口袋對各有幾組？',
      ()=>flats(pairs),
      '每種口袋對有六種花色搭配，按第一次平跟的頻率計算組數。這一步的 JJ 權重略高於六組，沿用原解權重。','call',' 組')},
    {title:'UTG 棄牌時，HJ 推的 99 反而比 TT 多',paragraphs:[
      '先讓 UTG 面對大盲的 8.1bb 棄牌。HJ 拿 TT 有 76% 直接推，拿 99 只有 38% 推。但 TT 的 0.96 組只推了約 0.73 組。99 在這一步的權重約 4.49 組，乘完還有約 1.70 組。',
      '99 剩下的 62% 都跟注。88 則有約 55% 棄牌，43% 跟注，只有約 2% 推。這裡光把 99 換成 88，就得再想一次值不值得看翻牌。',
      '現在改成 UTG 跟注。剛才用來推的 99 一組都沒有了，TT 卻更常推。還有一手變化更大。UTG 棄牌時，HJ 拿 JJ 每次都跟注，UTG 一跟，HJ 的 JJ 反而有超過九成全下。',
      '單挑時，JJ 平跟就能讓大盲保留像 AJo、KJs 這樣的牌，自己翻後還有位置。多一個人跟進來，兩家都可能在翻後反超。這時值得再問，主動推比只跟到 8.1bb 好多少？'
    ],chart:chart('大盲加到 8.1bb，HJ 拿著這手口袋對有多常推到 25bb？',
      ()=>priceRows(pairs,(id,h)=>rate(id,'RAI',h)),
      '每列都只看已經拿這手牌平跟入池的 HJ。99 初次平跟約 4.48 組，UTG 棄牌後約 4.49 組，取整有細微差距。','jam')},
    {title:'TT 最重要的是繼續，99 最該避免的是全下',paragraphs:[
      'UTG 跟注後，HJ 用 TT 推比跟多賺 0.034bb，JJ 相差 0.048bb。雖然兩手都超過九成全下，真正值得記的是棄牌會少賺多少。TT 放棄了約 0.58bb，JJ 放棄了接近 1.9bb。',
      '99 卻剛好相反。跟注比棄牌少賺 0.010bb，差距很小，原解約 98% 棄牌、2% 跟注。若照 TT 的打法推到底，就比棄牌少賺 0.623bb。再往下的 88，連跟注也落後棄牌約 0.14bb。',
      '從 99 換成 TT，只大一級。先找出對手手裡的 99，看看有多少組本來跟你一樣大，現在變成落後你。'
    ],chart:chart('UTG 跟到 8.1bb，HJ 兩種繼續方式各比棄牌多賺多少？',
      ()=>reraiseRows(pairs),
      'TT、JJ 的跟注和全下都能獲利。兩個動作的 EV 差距不到 0.05bb，還可能受解算精度影響。',null,'bb')},
    {title:'大盲的 99 比 JJ 多，TT 卻一組都沒有',paragraphs:[
      '先不要扣手上的牌。大盲拿 99 有 41.8% 加到 8.1bb，換成 JJ 只有 21.8%。拿 TT 則每次都直接推，從來不會加到 8.1bb。',
      'UTG 的跟注裡還有約 1.69 組 99、0.59 組 TT。你拿 TT，兩家甚至可能同時拿著 99。你自己換成 9♠️9🔷，對手只剩 9❤️9☘️ 可以拿，兩家最多一家有 99。',
      '所以從 99 換成 TT，確實有機會碰上一手剛好比你小一級的對子。但兩邊也都可能有更大的口袋對，不能光看這四手就下結論。'
    ],chart:chart('先不扣其他家的牌，大盲加注和 UTG 跟注各留下幾組？',
      ()=>pairs.flatMap(h=>[[h+' 大盲加注',combos(bb,'R8.1',h)],[h+' UTG 跟注',combos(utg,'C',h)]]),
      '兩列各自按這家的行動加權。兩人同時拿到哪些牌，還要逐組排除彼此撞牌。',pairs.flatMap(()=>['raise','call']),' 組')},
    {title:'拿 TT 也經常碰到更大的對子，為什麼還能推？',paragraphs:[
      '固定你的兩張 T，把大盲加注、UTG 跟注的所有合法搭配放在一起。只要有一家拿 JJ、QQ、KK 或 AA，就算一次。兩家都拿到，也只算一次。最後約有 59% 會碰到更大的對子。',
      '換成 99 約有 62%，兩者只差三個百分點左右。這個數字只描述你推之前面對什麼牌。落後時你還有機會反超，領先時也有可能不必攤牌就拿下底池。',
      '例如大盲拿 A♠️J🔷、UTG 拿 K❤️Q❤️，兩手都能走到這裡。你現在領先，但剩下 46 張牌裡，有十二張 A、K、Q 或 J 能讓其中一家配成更大的對子。推到 25bb 如果能讓一家棄牌，就少一個反超你的對手。兩家都棄牌，你直接拿下 19.8bb。'
    ],chart:chart('已知大盲加到 8.1bb、UTG 跟注，至少一家有比 HJ 大的口袋對嗎？',
      ()=>pairs.map((h,i)=>[h,either(pairCards(h),[...pairs.slice(i+1),'QQ','KK','AA'])]),
      '每列依 HJ 的手牌改變比較對象。估計有扣掉三家互相擋住的牌，未推算另外五家的棄牌。')},
    {title:'回到原題。UTG 先推，HJ 有兩種攤牌價格',paragraphs:[
      '現在 UTG 已經推到 25bb。你面前有 36.7bb，補 22.9bb 後變成 59.6bb。要是大盲棄牌，你跟 UTG 單挑，需要分回約 38.4%。',
      '大盲只放到 8.1bb，還能再跟 16.9bb。如果他跟，三家底池有 76.5bb。這次你只需要分回約 29.9%，但要從兩家對手手裡爭這份底池。',
      '主動推的時候，你有機會讓兩家都棄牌。現在不管大盲怎麼做，你跟了就一定要和 UTG 攤牌。'
    ],chart:chart('HJ 補 22.9bb 跟注全下，打平各要多少權益？',
      ()=>[['大盲棄牌',percent(price/headsUp)],['大盲跟注',percent(price/threeWay)]],
      '同樣補 22.9bb，第一列除以單挑底池，第二列除以三家底池。這兩個結果要分別和各自的攤牌權益比較。')},
    {title:'只算 UTG，會把四手都算成可以跟',paragraphs:[
      '刻意做一次過度簡化的試算。保留大盲已放進來的 8.1bb，卻忽略他的兩張底牌，當作他一定棄牌。只用你手上的兩張 T 去扣 UTG 推的組合，單挑估計可以分回 42.36%。',
      '算下來是 59.6 × 42.36% 減 22.9，跟注大約能多賺 2.35bb。就連 88、99 也都還有約 39% 權益，看起來四手都能跟。',
      '翻回原解，這四手裡只有 JJ 跟注。TT 跟注反而比棄牌少賺 0.414bb。大盲可能跟進來。即使他棄牌，他先加到 8.1bb 再棄掉的兩張牌，和早先五家棄掉的十張牌，也都會影響 UTG 和公共牌還能拿到哪些牌。'
    ],chart:chart('UTG 推到 25bb，簡化試算和原解各估 HJ 跟注比棄牌多賺多少？',
      ()=>pairs.flatMap(h=>[[h+' 只算 UTG',round(headsUp*pushRange(h).eq-price)],[h+' 原解',gap(jam,h,'C','F')]]),
      '單挑試算直接用 UTG 全下範圍，平手分半。它沒有按照大盲真的棄牌時的條件重新配牌。',null,'bb')},
    {title:'99 比 88 大，跟注反而虧得更多',paragraphs:[
      '看原解的兩列。拿 88 跟 UTG 全下少賺 1.749bb，換成 99 少賺 2.193bb。UTG 會推的口袋對從 TT 起跳，兩手都碰不到更小的口袋對。只對 UTG 試算，權益也幾乎一樣。',
      '把大盲放回來想。你拿 99，光是大盲原本會加到 8.1bb 的 99 就少掉 2.09 組，還少掉約 1.03 組 Q9o 和 0.72 組 A9o。拿 88，少掉的 88 和 A8o 加起來只有約 0.52 組。',
      '拿 88、99 或 TT 都不會擋住大盲的十二組 AA、KK。扣完你的牌，他加注的牌裡，AA、KK 的比例反而在你拿 99 時最高。這能指出只看 UTG 漏掉的風險，還不足以單獨解釋全部 EV 差距。'
    ],chart:chart('只扣 HJ 的底牌，大盲加到 8.1bb 的牌裡有多少是 AA、KK？',
      ()=>pairs.slice(0,3).map(h=>[h,shareOf(versus(bb,h,'R8.1'),['AA','KK'])]),
      '分母是大盲加到 8.1bb 的牌，還沒用 UTG 全下的資訊篩選，也沒有假設大盲最後會拿什麼跟。')},
    {title:'JJ 多贏了誰？把 UTG 的 TT 暫時拿掉',paragraphs:[
      'UTG 面對 8.1bb，拿 TT 有 90.2% 全下。你拿 JJ，六組 TT 乘完還有 5.412 組，都是你很想碰到的對手。換成你拿 TT，只剩一組能配，乘完是 0.902 組，碰到了也只是一樣大的對子。',
      '做個對照。先只對 UTG 算單挑，JJ 比 TT 多約六個百分點的權益。再把 UTG 的 TT 拿掉，其他牌照原來的比例，兩手的差距只剩 1.86 個百分點。',
      '所以 UTG 願不願意拿 TT 推，對 JJ 的判斷特別重要。如果你知道某位對手連 TT 都只跟到 8.1bb，遇到他全下時，別直接套用這桌 JJ 跟注的優勢。'
    ],chart:chart('單挑 UTG 全下的牌，少了 TT，HJ 估計還能分回多少底池？',
      ()=>pairs.slice(2).flatMap(h=>[[h+' 原範圍',percent(pushRange(h).eq)],[h+' 去掉 TT',equityWithout(pushRange(h),['TT'])]]),
      '只改 UTG 這一手牌，觀察單挑權益。沒有重算大盲的策略，無法據此判定 JJ 已經該棄牌。')},
    {title:'你拿 JJ 跟注，大盲反而更常跟進來',paragraphs:[
      'UTG 全下，你在 HJ 跟到 25bb，現在才輪回大盲。面前有 59.6bb，他補 16.9bb 就能攤牌，但他只拿 AA、KK、AKs 跟。兩種口袋對各六組，AKs 先前只有 85.4% 加到 8.1bb，留下 3.416 組。',
      '你拿 TT 或 JJ 都不會擋住這 15.416 組。差別在於你拿 JJ，會擋掉大盲不少準備棄牌的 AJo、KJs 和 JJ。他能拿到的牌變少，跟注的牌占比就提高了。',
      '還得扣掉 UTG 的牌。例如 UTG 拿 A♠️K🔷，大盲只剩三組 AA、三組 KK，AKs 也只剩紅心和梅花兩種配法。把 UTG 每種全下的牌都算進來，HJ 拿 JJ 跟注約有 35% 會打三人池。換成 TT 試跟，反而只遇到約 33%。'
    ],chart:chart('UTG 全下、HJ 跟注，輪到大盲時他有多常也跟？',
      ()=>[['大盲整體',rate(over,'C')],...pairs.map(h=>['HJ 拿 '+h,percent(overcall(h))])],
      '首列是原解整體頻率。其餘各列固定大盲的打法，按 UTG 和大盲能同時拿到的牌加權，沒推算五家棄牌。四手裡只有 JJ 真的會跟，88、99、TT 都是假設 HJ 跟注。','call')},
    {title:'算進單挑的獲利，三家攤牌時要分回多少才夠？',paragraphs:[
      '先沿用剛才只對 UTG 算的單挑權益。拿 TT，約 67% 的時候打單挑，每次平均分回 59.6 × 42.36% ≈ 25.25bb。攤到每一次跟注，單挑貢獻約 16.92bb，離你要補的 22.9bb 還差 5.98bb。',
      '剩下約 33% 的時候是三人池。5.98 除以 33%，每次三家攤牌約要分回 18.1bb，占 76.5bb 的 23.7%。換成 JJ，單挑權益有 48.33%，單挑已經貢獻約 18.67bb。三家攤牌時只要平均分回約 12bb，兩邊合計就打平。',
      '前面算的 29.93% 只問三家攤牌這一種結果要怎麼打平。現在連單挑的獲利一起算，JJ 比 TT 更能承受三人池的損失，儘管大盲跟得更勤。最後看原解，HJ 拿 JJ 跟注比棄牌多賺 1.922bb，TT 跟注卻少賺 0.414bb。'
    ],chart:chart('要讓 HJ 這次跟注整體打平，三家攤牌時至少要分回多少？',
      ()=>pairs.slice(2).map(h=>[h,breakEvenShare(h)]),
      '這是試算的打平門檻。單挑仍忽略大盲棄掉的兩張牌，圖中數字也不能當成 TT 或 JJ 的實際三家權益。')}
  ],
  transfer:'大盲加到 8.1bb，UTG 這次棄牌。HJ 拿 JJ 為什麼可以平跟，換 TT 卻常常直接推？',
  resolution:'看大盲的 AJo 和 KJs。對 TT 兩張都比 T 大，對 JJ 只剩 A 或 K 比 J 大，J 還可能讓你中暗三條。原解 JJ 平跟比推多賺 0.108bb，TT 推比跟只多 0.013bb。TT 仍有約四分之一會平跟。',
  rule:'看到 8.1bb，先確認還能不能主動推。面對 UTG 的全下，別漏掉大盲還能跟進來，再找 UTG 願意推的最小口袋對。這桌 TT 能主動推，跟注全下則從 JJ 開始。'
};

export const quarterEight=[aceQueen,ten];
