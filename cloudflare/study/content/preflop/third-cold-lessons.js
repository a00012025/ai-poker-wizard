import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {gap,handCombos} from '../../frequency.js';
import {opposition} from '../../opposition.js';
import {handClass,handFrequency,ranks} from '../../hand-classes.js';
import {onFlop} from './flop-showdown.js';
import {eitherPlayerHas} from './joint-folds.js';
import {comboWeight,rate} from '../../third-weights.js';
import {chart} from '../../lesson-chart.js';

const chip=7979,bubble=11564,bigBlindTable=11617,shortBlindTable=11601;
const at=(table,step)=>'cold-'+table+'-'+step;
const sb=at(bubble,'cold-SB'),co=at(bubble,'cold-CO'),deepCO=at(shortBlindTable,'cold-CO');
const flat=at(bubble,'CO-BTN'),squeeze=at(bubble,'sq-SB'),buttonBack=at(bubble,'sq-BTN');
const tags=['翻前','Chip EV','ICM','泡沫期','30bb','CO','BTN','SB','BB'];
const unit=' GTOW EV';
const round=x=>+x.toFixed(2);
const pct=x=>round(x*100);
const mass=rows=>rows.reduce((s,r)=>s+r.w,0);
const strong=['AA','KK','QQ','AKs','AKo'];
const premium=g=>g.kept.filter(r=>strong.includes(r.name));
const equity=rows=>pct(rows.reduce((v,r)=>v+r.w*r.eq,0)/mass(rows));

// A BTN 3bet is known here. There is no assumption that the same hands
// would then continue against a Cold 4b.
function buttonRange(table,size,hero){
  return opposition(nodes[at(table,'CO-BTN')],hero).find(g=>g.code===size);
}

function topShare(){
  return ['TT','99','A4s'].map(h=>{
    const g=buttonRange(bubble,'R6',h);
    return [h,pct(mass(premium(g))/g.weight)];
  });
}

function removedByAce(){
  const {blocked}=buttonRange(bubble,'R6','A4s');
  return ['AA','AK','A4o','A5o'].map(h=>
    [h,round(mass(blocked.filter(r=>r.name.startsWith(h))))]);
}

const blinds={
  id:'third-cold-blinds',title:'面對兩家加注，TT 在小盲幾乎全部棄牌，輪到大盲卻幾乎全部直接推？',
  tags:[...tags,'Cold 4b','阻擋效應','TT','A4s'],focus:'TT',
  thirdStudy:'third/11601/cold-SB/TT/model/8026',
  nodeIds:[at(shortBlindTable,'cold-SB'),at(8026,'cold-SB'),sb,at(bubble,'cold-BB'),
    at(chip,'cold-SB'),at(chip,'cold-BB'),at(chip,'CO-BTN'),flat,
    at(bigBlindTable,'cold-SB'),at(bigBlindTable,'cold-BB'),at(8011,'cold-SB'),
    at(shortBlindTable,'cold-BB'),at(8026,'cold-BB'),nodes[flat].parent],
  replayFrom:sb,
  intro:'8 人桌，大家都有 30bb。前面四家棄牌，CO 開到 2bb，BTN 再加到 6bb。千人一般賽剩 152 人，小盲拿 TT 有 99.7% 棄牌。小盲棄牌了，換大盲拿 TT，卻有 99.1% 直接推。',
  question:'同一手牌，兩個人都還沒自願入池，怎麼只差半個大盲，決定就反過來了？',
  feedback:'像這樣前面已經有人開池、有人再加，第三家直接加回去，叫做 Cold 4b。這幾張 Single Size 解給兩個盲位的選項都沒有平跟。能查的是要不要再加、要加多大，無法拿這張表證明跟注本身會虧。',
  sections:[
    {title:'小盲要過三關，大盲只要過兩關',paragraphs:[
      'CO 的 2bb、BTN 的 6bb，加上盲注和前注，現在有 10.5bb。SB 推到 30bb，要再放 29.5bb。後面還有 BB、CO 和 BTN，三家都有機會跟。換到 BB 才推，少補半個大盲，也已經確定 SB 不會加入。',
      '兩個盲位面對同一個對手打光，這桌的風險溢價都一樣。假設只剩兩家等額對押，不算死錢，考慮獎金後要打平，比只算籌碼多約 13.9% 的勝率。光看這個數字，分不出該由哪一個盲位多推。',
      '再看只算籌碼的 Chip EV 解。也是 30bb，BTN 加到 5.5bb，兩個盲位的 TT 全部直接推。小盲推比棄牌多 2.72bb，大盲多 3.06bb。到了泡沫期，兩個位置的差距剛好跨過棄牌的界線。這兩份解連 3bet 尺寸也不同。',
    ],chart:chart('CO 開、BTN 再加，兩個盲位拿 TT 推到 30bb 的頻率',()=>[chip,bubble].flatMap(k=>
      ['SB','BB'].map(pos=>[(k===chip?'籌碼 ':'ICM ')+pos,rate(at(k,'cold-'+pos),k===chip?'RAI':'R30','TT')])),
      '大盲這一列要先等小盲棄牌。若小盲已經推了，大盲面對的是 30bb，不能用這裡的 99.1% 回答該不該跟。','jam','%',2)},
    {title:'往下看一格，99 怎麼又推了？',paragraphs:[
      '回到剩 152 人，先把棄牌當成零。大盲的 TT 推比棄牌多 0.027，小盲卻少了約 0.05。小盲加到 12bb 更差，少約 0.13。這裡的 GTOW EV 沿用原解的獎金 EV 單位，不能換成 bb。',
      '換成 99，竟然有約六成推。它推和棄牌只差 0.00146，推牌略低，可能有求解收斂誤差。至少可以確認，把 99 改成全部棄牌，和把 TT 改成全部直接推，代價差很多。',
      '再往上看 JJ。它也幾乎不推，卻有約 64% 加到 12bb，這個選項跟棄牌接近打平。只把全下率依序排開，會誤以為 99 比 JJ 更值得入池。',
    ],chart:chart('泡沫期 SB 推到 30bb，相對棄牌的 EV',()=>['JJ','TT','99','A4s'].map(h=>
      [h,gap(sb,h,'R30','F')]),
      '拿 JJ 先看非全下 4bet，看 99 要找棄牌。最後那手 A4s 看起來比三手口袋對都弱，卻是這裡唯一推牌略高於棄牌的。',null,unit)},
    {title:'拿 TT，先數自己少遇到哪些牌',paragraphs:[
      '把 BTN 加到 6bb 的牌攤開。ATo 十二組裡，約 72.5% 用這個尺寸，加權約 8.70 組。你有兩張 T，對手只剩兩張 T 可以用，這批 ATo 就只剩一半。連 KTo、QTo 一起算，少掉約 5.85 組。',
      '99 擋不到這三手。它也會拿掉一些 A9o、Q9s，可是 BTN 原本拿這兩手加到 6bb 的量少很多。TT 和 99 都沒少遇到 AA、KK、QQ、AK，反而是拿 TT 時，這幾種強牌在剩下的範圍裡占比更高。',
      '只算自己跟 BTN 的牌張衝突，TT 對他整個 3bet 範圍的單挑權益仍有約 57%，高過 99 的 55%。但推完如果 ATo 棄牌，就拿不到 TT 對 ATo 的攤牌優勢了。手牌本身比較強，和拿它推能多賺多少，要分兩步算。',
    ],chart:chart('扣掉小盲底牌，BTN 加到 6bb 的牌中 QQ 以上和 AK 占多少？',topShare,
      '分母是扣掉撞牌後仍會加到 6bb 的組合。這裡還沒輪到 BTN 回應全下，不能把圖上的比例當成跟注全下率。')},
    {title:'那 A4s 擋到強牌，推起來就很划算嗎？',paragraphs:[
      'A4s 拿走一張 A，對手的 AA 少三組，AK 少四組。AKs 會全數加到 6bb，AKo 卻有一部分直接推，所以這條線上少掉的 AK 只有約 3.14 組。',
      '同一張 A 加上手上的 4，也拿走了一些 A4o 和 A5o。這兩手加起來少了約 6.28 組，比剛才擋掉的 AA 和 AK 還多。如果這些弱 A 原本打算加完就棄牌，現在也少了一些讓小盲直接收池的機會。',
      '這桌 A4s 有約 87% 推，推比棄牌只多 0.00721。能從牌張算出的是兩端各少了幾組。要知道哪一端影響更大，還得看 BB、CO、BTN 各自遇到全下怎麼回應。',
    ],chart:chart('小盲拿 A4s，從 BTN 的 6bb 範圍移除幾組？',removedByAce,
      '少掉一組 AA 和少掉一組 A5o 的價值不同。遇到很少用弱 A 非全下 3bet 的對手，先重建他的範圍，再評估這張 A。',null,' 組',2)},
    {title:'換一組籌碼，先看能不能留後手',paragraphs:[
      '同樣剩 152 人，CO 24bb 開到 2bb，BTN 32bb 加到 4.5bb。SB 有 36bb，BB 有 34bb。小盲的 TT 幾乎每次加到 9bb。只看直接推的頻率，會把一手幾乎全打的牌看成全部棄牌。',
      '固定這八個座位的籌碼，換成 Chip EV 解。BTN 加到 6bb，小盲的 TT 每次都推到 34bb。為什麼是 34bb？CO 和 BTN 都已經比大盲短，沒人能跟到第 35 個大盲。小盲就算輸了也還有籌碼。',
      '再換成 CO 40bb、BTN 20bb、SB 10bb、BB 15bb，開池和 3bet 尺寸都一樣。兩個盲位只能推或棄牌。小盲拿 TT 全部棄牌，大盲拿 TT 幾乎全部直接推。小盲再補 9.5bb 就會把整疊放完，三家都能讓他出局。',
      '切回這組短盲位的 Chip EV 解，面對一樣的 4.5bb，兩個盲位的 TT 又都推了。要把這個例子帶回實戰，先數自己後面還有幾個人能打光你，再看有沒有一個可以留後手的 4bet 尺寸。',
    ],chart:chart('同樣面對 4.5bb，兩組泡沫桌拿 TT 繼續的頻率',()=>[bigBlindTable,shortBlindTable].flatMap(k=>
      ['SB','BB'].map(pos=>{
        const n=nodes[at(k,'cold-'+pos)];
        return [pos+' '+n.depth+'bb',pct(1-handFrequency('TT',n.hands.TT)[n.actions.findIndex(a=>a.code==='F')])];
      })),
      '這裡把非全下 4bet 和全下合在一起。兩組座位、碼量和對手範圍都變了，不能把 10bb 小盲的棄牌直接套到所有短碼。')},
    {title:'要少撞強牌，K4s 反而比 A4s 更好嗎？',paragraphs:[
      '回到 30bb 泡沫桌。CO 開 2bb，BTN 加到 6bb。小盲拿 A4s，BTN 的 AA 少三組。換成 K4s，少掉的是三組 KK。擋到的 AK 一樣多，留下的 QQ 以上和 AK 竟然一樣，都是約 24.43 組。',
      '再看分母。拿 A4s，BTN 能加到 6bb 的牌約 96.60 組，換成 K4s 卻有約 106.22 組。前者還擋掉不少 ATo、A5o。把 CO 的開池也一起放回去，依兩人的行動加權，剔除相撞的底牌。拿 K4s 時，兩家至少一家有這些強牌的機率果然比較低。',
      '可是小盲拿 K4s 推，比棄牌少 0.143 個 GTOW EV 單位，A4s 卻多約 0.007。假設遇到的是 BTN 的 KK，A4s 中一張 A 就能超過它，K4s 中一張 K 卻讓對方變暗三條。再看最難贏的 AA，拿 K4s 仍會遇到六組，拿 A4s 只剩三組。'
    ],chart:chart('小盲換一張牌，撞上強牌的機會和對強牌的勝率各怎麼變？',()=>[
      ...['As4s','Ks4s'].map(h=>[handClass(h)+' 遇強牌',pct(eitherPlayerHas(flat,h,name=>strong.includes(name),'R6'))]),
      ...['A4s','K4s'].map(h=>[h+' 對強牌',equity(premium(buttonRange(bubble,'R6',h)))])
    ],'前兩列算 CO 或 BTN 有 QQ 以上或 AK 的機率，兩家都有只算一次。後兩列只對 BTN 這段牌估單挑勝率。少撞幾次和撞上後能贏多少，方向剛好相反。這裡沒有假定他們一定會跟注，也還沒算大盲。',null,'%',2)},
  ],
  transfer:'對手常用 ATo 加到 6bb，又很常遇到全下就棄牌，這對 TT 推牌一定比對 99 更有利嗎？',
  resolution:'TT 先拿走一半可能棄牌的 ATo，99 則把它們全留著。還得看對方是多加了 ATo，還是把原本的強牌換掉，以及另外兩家會拿什麼跟。',
  rule:'看到 Cold 4b 的口袋對不按大小排列，先查缺的那手有沒有改用別的尺寸，再分開數自己擋到的強牌和可能棄掉的牌。',
};

function pressure(){
  return [[bigBlindTable,4,5],[bigBlindTable,5,4],[bubble,4,5],[shortBlindTable,4,5],[shortBlindTable,5,4]].map(([k,h,v])=>{
    const t=tables.find(t=>t.id==='t'+k);
    return [t.stacks[h]+' 對 '+t.stacks[v],pct(pair(t,h,v).rp)];
  });
}

function lowCards(){
  return [false,true].flatMap(top=>['K4o','43s'].map(h=>{
    const g=buttonRange(shortBlindTable,'R4.5',h);
    const rows=top?premium(g):g.kept;
    return [h+(top?' 強牌':' 全部'),equity(rows)];
  }));
}

const opener={
  id:'third-cold-opener',title:'兩個盲位都棄牌了，CO 為什麼拿 K4o 再加，43s 卻平跟？',
  tags:[...tags,'4bet','風險溢價','AJs','K4o','43s'],focus:'AJs',
  thirdStudy:'third/11601/cold-CO/AJs/model/8026',
  nodeIds:[deepCO,at(8026,'cold-CO'),co,at(chip,'cold-CO'),at(bigBlindTable,'cold-CO'),
    'i15-CO','f7979-CO','t11601-CO','s17636-CO',at(shortBlindTable,'CO-BTN'),'fu-11601-cold-BTN-R9'],
  focusByNode:{[deepCO]:'K4o','fu-11601-cold-BTN-R9':'KJo'},
  intro:'CO 有 40bb，開到 2bb，BTN 有 20bb，加到 4.5bb。小盲 10bb 和大盲 15bb 都棄牌了。千人一般賽剩 152 人，CO 拿 K4o 有一半以上會再加到 9bb。換成 43s，卻每次都跟。',
  question:'一手有 K，一手最大只有 4。要把底池造大，是因為拿 K 的那手被跟注時比較有勝率嗎？',
  feedback:'先從 30bb 對稱碼量桌看起。CO 這次只要跟就確定看到翻牌，但翻後每一街都得先行動。先找出哪些牌能承受這個跟注成本，再回來看哪些牌更想在翻前就把底池拿走。',
  sections:[
    {title:'開池率差不到 1%，遇到 3bet 卻完全不同',paragraphs:[
      '八家都 30bb，CO 先開到 2bb。只算籌碼的解，CO 開約 36.3%。改成千人賽剩 152 人，用 ICM 看名次獎金 EV，CO 也開約 36.5%。接下來都讓 BTN 非全下 3bet，兩個盲位棄牌。',
      '只算籌碼，BTN 加到 5.5bb，CO 補 3.5bb 分 13.5bb。泡沫桌加到 6bb，補 4bb 分 14.5bb。假設後面都不再下注，籌碼打平的門檻約從 25.9% 升到 27.6%。換到實戰，後續仍可能投入整疊籌碼。',
      '只看開到 2bb 又遇到 BTN 加注的牌，CO 的全下率提高約 1.12%，平跟率卻從 44.65% 降到 9.04%，少了 35.61%。Chip EV 的 CO 不到 1% 加到 11bb，泡沫期則約 6% 加到 12bb。原本平跟的牌多半改成棄牌。兩次連 BTN 的尺寸和加注範圍也不同，沒辦法只用那半個大盲解釋。',
    ],chart:chart('BTN 非全下 3bet，兩盲棄牌後，CO 平跟與全下各占多少？',()=>[
      ['籌碼 跟',rate(at(chip,'cold-CO'),'C')],['ICM 跟',rate(co,'C')],
      ['籌碼 推',rate(at(chip,'cold-CO'),'RAI')],['ICM 推',rate(co,'R30')]],
      '只算籌碼，AA 約 98% 平跟。到了泡沫桌，它每次都加到 12bb。平跟減少的那批牌裡，連最強的 AA 都在裡面。',['call','call','jam','jam'],'%',2)},
    {title:'A3o 一半以上再加，究竟有幾組？',paragraphs:[
      '看 30bb 泡沫桌加到 12bb 的範圍。AA 和 AKs 幾乎全部都在裡面，中間的 AJs、ATs 卻都偏好跟。往下翻，A3o 又有約 57% 加到 12bb。這種強牌和部分弱牌一起加注、中間一段留下來跟的形狀，叫做極化。',
      '如果把十二組 A3o 直接乘上 57%，會以為它比六組 AA 還多。回頭看 CO 開池，A3o 一開始就只開 2.04%。十二組乘兩次頻率，實際約 0.14 組。反而是 ATo，開池時十二組都在，只用三成再加也有約 3.69 組。',
      '再看 ATo 的其他選項。平跟比棄牌少 0.0845，直接推少約 0.122，加到 12bb 卻幾乎打平。這裡用原解的 GTOW EV，比同一個決定的獎金 EV，不能當成 bb。',
    ],chart:chart('對稱碼量泡沫桌，CO 加到 12bb 的五種牌各有幾組？',()=>['AA','AKs','ATo','K2s','A3o'].map(h=>
      [h,handCombos(co,h,'R12')]),
      '每種牌都乘過先開池、現在再加注的頻率。若想記住值得練的弱牌組合，先看 ATo。A3o 連第一個決定都很少走到。',null,' 組',2)},
    {title:'有效籌碼差不多，輸掉以後還剩多少？',paragraphs:[
      '回到 4.5bb 這個尺寸。第一桌 CO 有 24bb、BTN 有 32bb，兩盲 36bb、34bb。第二桌 CO 有 40bb、BTN 有 20bb，兩盲 10bb、15bb。兩次小盲大盲都棄牌，CO 都只要補 2.5bb。',
      '假設雙方各押較短那一疊，不算死錢。考慮獎金後，打平比只算籌碼額外需要的勝率叫風險溢價。第一桌 CO 輸了出局，第二桌 CO 輸了還有 20bb。把座位調過來看，第二桌 BTN 反而最怕打光。',
      '同一手 AJs，24bb 的 CO 全部跟注，40bb 的 CO 約 97% 加到 9bb。回頭看對稱碼量 30bb，AJs 也全部跟注。這幾桌的對手範圍、其他座位與全場籌碼分布都跟著換，風險溢價只能幫忙看清楚誰承擔淘汰風險。',
    ],chart:chart('左邊的籌碼對右邊打光，要多多少勝率才打平？',pressure,
      '第一列和第四列都是 CO 對 BTN。同樣補 2.5bb，風險溢價卻差了 12% 以上。不能把這個差距直接加在平跟賠率上。',null,' 個百分點',2)},
    {title:'40bb 的 CO 怎麼分配 9bb 這個尺寸？',paragraphs:[
      'CO 已經放了 2bb，加到 9bb 還要 7bb。BTN 如果跟，要再補 4.5bb，翻牌底池 20.5bb，BTN 只剩 11bb。加到這裡，已經足以讓對手得考慮翻後願不願意打光。',
      '這次連 AJs 都和 AA、KK 一樣會加到 9bb。換成 K4o，再補 2.5bb 平跟和棄牌接近打平。加到 9bb 只比棄牌多 0.00048，直接推到等效的 20bb 卻少 0.03543。拿 K4o 去加，尺寸很重要。',
      '43s 也幾乎每次先開到 2bb。它能用兩張牌做順子或同花，補 2.5bb 的 EV 比棄牌高 0.0887，加到 9bb 反而比棄牌低 0.0247。想拿它當詐唬，先問自己放棄了多少平跟的價值。',
    ],chart:chart('進入這條線後，40bb 的 CO 有多少會加到 9bb？',()=>['AA','KK','AJs','K4o','43s'].map(h=>
      [h,rate(deepCO,'R9',h)]),
      'AJs 加到 9bb 比直接推只多約 0.001 個 GTOW EV 單位。高頻不代表另一個加注尺寸的代價也很高，微小差距可能受收斂誤差影響。','raise')},
    {title:'同樣一張 4，K 擋到什麼，3 又留下什麼？',paragraphs:[
      '看 BTN 加到 4.5bb 的牌。把 QQ 以上和 AK 先挑出來，按照各自加注的頻率，合計約 33.15 組。CO 拿 K4o，扣掉被 K 擋住的 KK、AK，剩約 26.35 組。換成 43s，一組都沒少。',
      '再拿兩手牌各自對剩下的組合算單挑攤牌權益，平手各算一半。碰到 AK，K4o 很難靠一張 K 反超。43s 只要中一對而對方沒改善，就有機會贏。把範圍放回全部 3bet，43s 的權益仍然比較高。',
      '再翻到 BTN 面對 9bb 的回應。光是 KJo，約有 7.80 組加到 4.5bb，遇到 9bb 全都棄牌。CO 拿 K4o，擋住其中四分之一，約少了 1.95 組原本能逼走的牌。43s 一組也沒擋到。',
      '這樣看，拿 K4o 會比較難讓 BTN 棄牌嗎？只扣掉 CO 的兩張牌，拿 43s 時，BTN 約有 60.48 組棄牌，除以 135.17 組，約占 44.75%。拿 K4o 時，棄牌只剩 57.26 組，分母也縮到 125.20 組，棄牌率反而略升到 45.73%。那張 K 也擋住了會推回來的 AK 和 KK。',
      '這才是面對 9bb 的棄牌率估計。下面的圖比較的是加到 4.5bb 的牌，以及其中一小段強牌，兩邊都不能當成 BTN 跟到 9bb 後的勝率。',
    ],chart:chart('CO 對 BTN 全部 3bet，及只對 QQ 以上與 AK 的估計權益',lowCards,
      '拿 K4o 可以減少碰上強牌的次數，真撞上時卻比 43s 更難贏。這個估算只處理兩家手牌相撞，沒把其他人的棄牌資訊放進去。')},
    {title:'把 4 留到翻牌，K 踢腳能領先多少？',paragraphs:[
      '回到 CO 有 40bb 的那桌。先試著用 K♠️4🔷 或 4♠️3♠️ 補 2.5bb，讓 BTN 保留整段加到 4.5bb 的牌。底池來到 11.5bb，BTN 還有 15.5bb。翻出 7🔷4❤️2☘️，兩手都是中對，K 踢腳的優勢應該很明顯吧？',
      '如果 BTN 拿的是 AQ，兩手都還領先。碰到 TT，兩手又都落後。真正輪到踢腳決勝負，要先找到 BTN 願意 3bet 的其他 4。反過來，拿 43 有機會靠接下來的 A、5 或 5、6 補成順子。',
      '現在只把 7 跟 2 都換成黑桃。4♠️3♠️ 下一張就有機會成花，K♠️4🔷 得連續來兩張黑桃。給 BTN 每手牌按花色均分，扣掉已知的牌，再按他的 3bet 比例跑完所有轉河。'
    ],chart:chart('CO 跟到 4.5bb，在 7、4、2 上直接攤牌能分回多少？',()=>
      [['7d4h2c','彩虹'],['7s4h2s','兩張黑桃']].flatMap(([board,label])=>['Ks4d','4s3s'].map(h=>
        [handClass(h)+' '+label,onFlop(at(shortBlindTable,'CO-BTN'),'R4.5',board,h)])),
      '彩虹牌面兩手都在六成左右。多了同花聽牌，43s 的權益升到七成三。遇到下注，它還有哪些轉牌願意繼續，正是平跟前值得想的事。這是兩家不再下注的比較，沒有替翻後指定策略。',null,'%',2)},
  ],
  transfer:'同樣 CO 40bb、BTN 20bb，回到只算籌碼的比賽，還需要練 K4o 加到 9bb 嗎？',
  resolution:'這份 Chip EV 解，K4o 和 43s 在 CO 都直接棄牌，連 2bb 都沒開。即使換成開得出去的 AJs，這條線也只剩跟注或推到 20bb 兩種繼續方式。桌上碼量相同，能走的路仍然可能不同。',
  rule:'決定拿哪手牌再加以前，把已經開池的組合乘回來。再比較誰擋到對手的強牌、誰比較捨不得放掉平跟，最後檢查手上的籌碼能用哪些尺寸。',
};

function smallerAndLarger(){
  const n=nodes[flat],column=n.actions.findIndex(a=>a.code==='C');
  const pairs=Object.entries(n.hands).filter(([h])=>h.length===2);
  return ['55','99'].flatMap(hand=>['小','大'].map((label,i)=>{
    const rank=ranks.indexOf(hand[0]);
    const group=pairs.filter(([h])=>i?ranks.indexOf(h[0])<rank:ranks.indexOf(h[0])>rank);
    return ['比 '+hand+' '+label,round(group.reduce((s,[h,r])=>s+comboWeight(h,r,column),0))];
  }));
}

const squeezeLesson={
  id:'third-cold-squeeze',title:'小盲擠壓率都是 14%，為什麼泡沫期推 55，卻跟 99？',
  tags:[...tags,'擠壓','squeeze','55','99'],focus:'99',
  thirdStudy:'third/11564/sq-SB/99/model/7979',
  nodeIds:[squeeze,at(chip,'sq-SB'),flat,at(chip,'CO-BTN'),at(bubble,'sq-BB'),at(bubble,'sq-CO'),buttonBack,
    ...[8026,shortBlindTable].flatMap(k=>['CO-BTN','sq-SB','sq-BB','sq-CO','sq-BTN'].map(s=>at(k,s))),nodes[flat].parent],
  intro:'八家 30bb，CO 開到 2bb，BTN 跟。現在輪到小盲。前面已經有人開池、有人平跟，這時再加注叫做擠壓。只算籌碼，小盲約 14.1% 擠壓。千人一般賽剩 152 人，考慮獎金 EV，這個數字是 14.2%。',
  question:'總量只差 0.1%，能不能直接沿用同一張表？拿 99 來看，第一桌每次推，第二桌每次跟。再看 55，到了第二桌，反而有四分之三直接推。',
  feedback:'先分清楚這 14% 有多少加完還能棄牌。再回頭看跟在 CO 後面的 BTN，到底留了多少會被 99 壓住的牌。最後把位置換到 BTN，看看哪些牌真的會被擠出去。',
  sections:[
    {title:'兩個 14% 裡，願意打光的部分差多少？',paragraphs:[
      'CO 和 BTN 一人放了 2bb，加上盲注跟前注，現在底池有 6.5bb。小盲補 1.5bb 就能跟。如果再加，後面的大盲先回應，接著還有 CO 和 BTN。若沒人再加、有人跟，小盲翻後就得先行動。',
      'Chip EV 解加到 7.5bb，考慮名次獎金的 ICM 解加到 7bb。每桌把非全下 3bet 和直接推的頻率相加，就得到開頭約 14% 的擠壓頻率。分開看，非全下 3bet 的頻率接近翻倍，全下則少了約 2.6%。',
      '再把沒加注的牌放回來。小盲平跟從 8.4% 降到 4.8%。所以即使擠壓頻率幾乎相同，小盲整體還是更常棄牌。有趣的是，平跟範圍縮小了，裡頭卻多了六組 99。',
    ],chart:chart('CO 開、BTN 跟，小盲整個範圍分別有多少會擠壓？',()=>[
      ['加到 7.5bb',rate(at(chip,'sq-SB'),'R7.5')],['籌碼 推',rate(at(chip,'sq-SB'),'RAI')],
      ['加到 7bb',rate(squeeze,'R7')],['ICM 推',rate(squeeze,'R30')]],
      '前兩列是只算籌碼，後兩列是泡沫桌。兩桌拿 AA、KK 都保留後手，Chip EV 加到 7.5bb，泡沫期加到 7bb。增加的組合來自其他手牌，例如泡沫桌的 AKs 也全部加到 7bb。',['raise','jam','raise','jam'],'%',2)},
    {title:'把 99 拿去推，放棄了多少平跟的價值？',paragraphs:[
      '固定剩 152 人。99 平跟比棄牌多 0.10296，推卻比棄牌少約 0.003。乍看推牌差不多打平，實際拿它推，比跟注少賺約 0.106 個 GTOW EV 單位。這裡沿用原解的獎金 EV 單位。',
      '換 55，平跟只比棄牌多 0.038，推可以多 0.061。它平跟也能賺，卻不必像 99 一樣，為了搶眼前的底池，放棄那麼多翻後價值。',
      '再看兩端。33、44 跟 55 都偏好推。88 和 99 卻全部跟注。往上到 JJ，又幾乎每次推。把口袋對從大排到小，畫一條線說以上全部直接推、以下全部跟注，剛好會漏掉中間這段。',
    ],chart:chart('泡沫桌小盲推到 30bb，相對平跟的 EV',()=>['99','88','55','44','33'].map(h=>
      [h,gap(squeeze,h,'R30','C')]),
      '零點是平跟。88 推比棄牌好，卻還是輸給跟注。要找出最值得保留的平跟，先看把它改推會放棄多少。',null,unit)},
    {title:'如果不推，能留下多少更小的口袋對？',paragraphs:[
      '先只看 BTN。CO 開到 2bb，BTN 在泡沫桌跟了約 9.3%。66 到 99 幾乎全部跟注，JJ 也有接近 95% 會跟。小盲拿 99，BTN 有約 22 組比自己小的口袋對，比自己大的則約九組。',
      '例如發出 8、6、2，BTN 拿 77，沒中暗三條，還可能願意跟一筆。小盲的 99 領先，換成 55 就落後了。回到翻前，把同樣的平跟範圍拿來跟 55 比，竟然只剩約 0.16 組更小的口袋對。',
      '平跟能讓這批牌繼續留在池裡。改推，若能讓一手 77 棄牌，55 讓原本領先自己的牌棄牌，99 讓自己已經領先的牌棄牌。這只拆了 BTN 的一部分，CO 的開池範圍和 BB 還能再加的風險也算在原解裡。',
    ],chart:chart('BTN 面對 2bb 平跟的組合裡，哪些口袋對比自己大或小？',smallerAndLarger,
      '每種口袋對用六組乘上 BTN 平跟的比例，同點數另外排除。55 那邊僅存的較小對子來自 44，因為 22 和 33 都沒平跟。',null,' 組')},
    {title:'小盲只加到 7bb，BTN 的 99 也常被擠掉',paragraphs:[
      '這次先不推。小盲加到 7bb，底池有 13bb。大盲先棄牌，CO 也棄牌，才輪到 BTN。BTN 補 5bb 就能看翻牌，底池會變成 18bb，兩邊各剩 23bb。CO 那 2bb 還在，已經沒有人能從後面再加注。',
      'BTN 拿 99 先前六組都跟，現在約 78% 棄牌，剩下有跟也有推。拿 A5s 卻常常反推。注意它只有約 1.74 組先跟到 2bb，裡面約 85% 再推，實際約 1.49 組。',
      'A5s 能拿走部分 AA 和 AK，但也會擋掉小盲可能拿來非全下 3bet 的弱 A。AJs 同樣拿著一張 A，這時卻幾乎全部跟注。若小盲拿 ATo 加到 7bb，兩家翻牌都只中一對 A，AJs 還能靠踢腳拿價值，A5s 反而有麻煩。',
    ],chart:chart('前面兩家棄牌後，BTN 原本平跟的這手牌有多少會反推？',()=>['A5s','A4s','AJs','99'].map(h=>
      [h,rate(buttonBack,'R30',h)]),
      '這張圖只回答遇到 7bb 的決定。若小盲直接推 30bb，BTN 已經沒有加注逼對手棄牌的機會，不能把這些數字當成跟注全下率。','jam','%',2)},
    {title:'小盲只剩 10bb，BTN 怎麼一手都不棄牌？',paragraphs:[
      '換成 CO 40bb、BTN 20bb、SB 10bb、BB 15bb。CO 開、BTN 跟，小盲推 10bb，大盲和 CO 都棄牌。這次只剩 BTN 要決定補不補 8bb。跟了底池是 24bb，直接攤牌，按籌碼打平需要三分之一的權益。',
      '只算籌碼時，BTN 先跟的 8.8% 到這裡全部跟注全下。這不代表他拿任何兩張都可以跟注全下。JTs 在第一個決定就幾乎都直接推了，只留下約 0.02 組平跟，現在這一點點才會每次都跟注全下。',
      '改成剩 152 人，BTN 先跟的牌只占 1.74%，到這裡也只跟注全下約三分之一。這一次 JTs 原本有約 1.59 組平跟，碰到全下全部放掉。小盲的推牌也從約 14.6% 縮到 10%，即使價格相同，對上的牌和承擔的獎金風險都變了。',
    ],chart:chart('20bb 的 BTN，先跟 CO 與後來跟注小盲的全下的頻率',()=>[8026,shortBlindTable].flatMap((k,i)=>
      [['先跟','CO-BTN'],['跟注全下','sq-BTN']].map(([label,step])=>[(i?'ICM ':'籌碼 ')+label,rate(at(k,step),'C')])),
      '「先跟」的分母是當時 BTN 的全部手牌。「跟注全下」只看已經平跟、又等到大盲和 CO 棄牌的範圍。','call','%',2)},
    {title:'回到 30bb，把開池的人也算進來',paragraphs:[
      '前面拿 99 跟 55 比，只看了跟進來的 BTN。如果 CO 本來就有很多大對子，會不會把 99 這個好處抵銷？',
      '逐組拿 CO 開到 2bb 的底牌，接著從剩下的牌裡取出 BTN 會平跟的組合。兩手都要乘上各自行動的比例。若 CO 拿 77、BTN 拿 88，小盲的 99 同時領先兩個口袋對，算一次遇到小對子。換成 CO 拿 JJ、BTN 拿 77，兩手各有一邊，兩欄各算一次。',
      '小盲拿 55，兩家至少一家拿更大對子的機會有三成七。拿 99，66、77、88 全都換到另一邊，現在每四次就有一次以上會遇到小對子。這是選擇跟注前就看得到的差別。'
    ],chart:chart('CO 開、BTN 跟，至少一家拿到更小或更大的口袋對',()=>
      ['9s9h','5s5h'].flatMap(h=>[true,false].map(lower=>[handClass(h)+(lower?' 遇小對':' 遇大對'),
        pct(eitherPlayerHas(flat,h,name=>name.length===2&&name[0]!==h[0]&&
          (ranks.indexOf(name[0])>ranks.indexOf(h[0]))===lower))])),
      '拿 55 時，兩家有更小對子的機會只剩 3%。如果加注能逼走 77，55 很樂意，99 卻少了一手可能願意在低牌面跟注的牌。圖上沒算大盲，也沒有假定 77 遇推會怎麼做。',null,'%',2)},
  ],
  transfer:'如果 BTN 習慣把 66 到 88 直接推，很少跟在 CO 後面，小盲拿 99 還要照表平跟嗎？',
  resolution:'這條線少了將近十八組比 99 小的口袋對，平跟少了一個好處。但也得看他留下哪幾種大牌。如果強牌比例上升，推過去遇到的阻力也可能變大。先把他拿去推的牌移走，再比較兩條線。',
  rule:'比較兩桌擠壓，先拆非全下 3bet 和全下，再看平跟可以留下誰。遇到有人再加，從他前面已經選過的那批牌接著算。',
};

export const thirdColdLessons=[blinds,opener,squeezeLesson];
