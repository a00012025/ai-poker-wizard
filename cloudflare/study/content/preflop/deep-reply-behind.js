import {behindButton} from './deep-reply-behind-button.js';
import nodes from '../../data.js';
import {pairedMass} from '../icm/paired-ranges.js';
import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate,comboWeight} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {call,hurdle,paired,price,rows,share} from './moved-big-evidence.js';

const bb=['contrast-80-HJ-BTN-BB','contrast-100-HJ-BTN-BB'];
const open=[bb[0]+'-R20p8',bb[1]+'-R21'];
const jam=bb.map(id=>id+'-RAI'),end=jam.map(id=>id+'-F');
const sizes=['80bb','100bb'];
const tags=['翻前','Chip EV','HJ','BTN','BB','80bb','100bb','冷 4bet'];
const push=(id,h)=>rate(id,'RAI',h);
const take=(id,h)=>rate(id,'C',h);
const bothSeats=h=>()=>sizes.flatMap((label,i)=>[
  [label+' HJ',call(jam[i],h)],[label+' BTN',call(end[i],h)],
]);

const aceKing={
  id:'deep-reply-behind-ace-king',title:'大盲冷 4b 全下，為什麼 HJ 棄 AKo，BTN 卻每次都跟？',
  tags:[...tags,'AKo','AKs','全下','跟注門檻'],holding:'AsKd',focus:'AKo',
  nodeIds:[...jam,...end,...bb,...open,'d80-HJ-BTN-2','d100-HJ-BTN-2'],
  intro:'八人桌，每人 80bb，只算籌碼。你在 HJ 拿 A♠️K🔷 開到 2.3bb，CO 棄牌，BTN 加到 8bb。小盲棄牌，大盲直接推 80bb。底池 91.8bb，現在輪到你。',
  question:'你有 AKo，擋住一半的 AA 和 KK，跟得下去嗎？假如你改坐 BTN，拿同一手牌加到 8bb，看到 HJ 棄牌以後呢？',
  feedback:'面對大盲全下，HJ 拿 AKo 每次都棄牌，換到 BTN 卻每次都跟。兩次看到的大盲都推同一批牌，但你放進去的錢不一樣，還能在你後面行動的人也不一樣。還有個意外，大盲拿 AA 和 KK 其實都沒有用這個尺寸。',
  sections:[
    {title:'底池同樣是 91.8bb，怎麼會有兩個價格？',paragraphs:[
      'HJ 放了 2.3bb，BTN 放了 8bb，大盲推了 80bb，再加小盲留下的 0.5bb 和前注 1bb。先假設你在 HJ 跟，BTN 棄。你還要放 77.7bb，最後爭 169.5bb。',
      '如果你在 HJ 棄牌，桌上的錢一樣都沒少。輪到 BTN，他只要再放 72bb 就能跟足，最後爭 163.8bb。兩個底池差的 5.7bb，正好是先前兩人投入的差額。'
    ],chart:chart('80bb，假設只剩一家跟大盲打到底',()=>[jam[0],end[0]].flatMap(id=>[
      [nodes[id].actor+' 再補',price(id).cost],[nodes[id].actor+' 跟完',price(id).final],
    ]),'HJ 要假設 BTN 會棄。到了 BTN 那一次，HJ 已經棄牌。',null,'bb')},
    {title:'籌碼更深，兩個門檻還差多少？',paragraphs:[
      '先看 80bb。HJ 若只跟大盲單挑，要分回約 45.84% 的底池。BTN 只要約 43.96%，低了將近 2%。',
      '改成每人 100bb，開池和 3bet 的尺寸都不變。HJ 得補 97.7bb，BTN 補 92bb。兩人的門檻都提高，原本 5.7bb 的差額放到兩百多個大盲的底池裡，影響縮小了一點。'
    ],chart:chart('假設只跟大盲單挑，兩個位置各需要多少權益？',()=>sizes.flatMap((d,i)=>[
      [d+' HJ',hurdle(jam[i])],[d+' BTN',hurdle(end[i])],
    ]),'每列都用該位置現在要補的金額，除以只剩他和大盲攤牌的最後底池。')},
    {title:'這一次，大盲的全下沒有 AA 和 KK',paragraphs:[
      '回到大盲剛看到 BTN 加到 8bb 的時候。他把 AA 和 KK 都放在較小的加注，80bb 加到 20.8bb，100bb 加到 21bb。兩次直接推的牌，最多的都是不同花 AK。',
      '80bb 還有約 1.62 組 QQ、0.57 組 JJ。到了 100bb，QQ 增到約 2.04 組，JJ 全部改成加到 21bb。你手上的 A 和 K 擋掉一部分會跟你平分的 AKo，卻一組 QQ 都沒擋掉。',
      '100bb 這桌 HJ 棄牌後，BTN 就算拿 AQs 也很難跟。大盲雖然不直接推 AA 和 KK，卻有大量會壓住 AQs 的 AKo。只算兩家約有 31% 勝率，離打平所需的 45.1% 還很遠。原解跟注比棄牌少賺約 29.47bb。'
    ],chart:chart('先不指定你的底牌，大盲用哪些牌直接全下？',
      paired(bb,sizes,['AKo','QQ','JJ'],(id,h)=>handCombos(id,h,'RAI')),
      '用每種牌的起始組數乘全下比例。兩桌大盲都沒有拿同花 AK 直接推。','jam',' 組')},
    {title:'拿走一張 A 和一張 K，單挑看來兩家都夠',paragraphs:[
      '你拿 A♠️K🔷，留給對方的不同花 AK 有七組。80bb 的大盲拿這手 40.5% 直接推，折成約 2.84 組。遇到對手也是 AKo，按合法花色平均，你約能分一半。遇到 QQ，約有 43.11%。',
      '先不給其他人發牌。把大盲所有全下牌放回來，你約有 47.01% 權益。換成 100bb，也有約 47.27%。兩次都能跨過 HJ 跟注所需的較高門檻。'
    ],chart:chart('只估兩家底牌，拿 AK 對大盲的全下能分幾成？',
      paired(bb,sizes,['AKo','AKs'],(id,h)=>percent(versus(id,h,'RAI').eq)),
      '只扣你手上的 A 和 K，按大盲全下的組數加權。沒有讓 BTN 在 HJ 跟注後繼續做決定。')},
    {title:'HJ 還沒看到 BTN 的選擇',paragraphs:[
      '80bb，HJ 拿 AKo 跟比棄少約 0.62bb。只用上一張圖的 47.01% 乘 169.5bb，再扣 77.7bb，會算成多約 1.98bb。從你面前看，BTN 當初的 3bet 還有完整六組 AA 和六組 KK。你拿走兩張牌後各剩三組。',
      'BTN 可以跟進來跟你爭主池。即使他棄，原本能拿來加到 8bb 再棄的牌，也會影響你和大盲還能拿到哪些牌。所以這兩筆帳的差額不能直接當成 BTN 跟進來的代價。',
      '輪到 BTN，前面只剩大盲的全下，已經沒有第三個人能加入。你補 72bb，原解比棄牌多約 5.09bb。換到 100bb，一樣是 HJ 棄，BTN 跟。'
    ],chart:chart('大盲全下，HJ 和 BTN 拿 AKo 跟注各比棄牌多賺多少？',bothSeats('AKo'),
      '每個深度先看 HJ 的決定，再看 HJ 棄牌後 BTN 的決定。兩個位置都用自己棄牌的 EV 當基準。',null,'bb')},
    {title:'兩張黑桃就夠改變 HJ 的決定',paragraphs:[
      '把 K🔷 換成 K♠️。你照樣擋住一張 A 和一張 K，卻能拿兩張底牌一起成花。對大盲的 QQ，權益從約 43.11% 提高到 46.09%。對 AKo 也從約一半提高到 52.48%。',
      '讓身後的人照原解打，兩次 HJ 拿 AKs 跟都多賺約 4bb。BTN 原本就能跟 AKo，換成同花，跟下去又多了四到五個大盲的優勢。'
    ],chart:chart('原解 AKs 跟注比棄牌多贏多少？',bothSeats('AKs'),
      '和上一圖用同一批決定。這次只把手上的 AK 換成同花。',null,'bb')},
    {title:'如果大盲只加到二十幾個盲呢？',paragraphs:[
      '回到 HJ 的 AKo。80bb，大盲加到 20.8bb，原解約 99.5% 推回去。100bb，面對 21bb 也約 97% 直接推。兩次都可能打光，主動推卻有機會讓兩家都棄。',
      '更重要的是大盲的牌換了。現在有 AA 和 KK，也有 AQ、KQ、TT 等直接全下時不會看到的牌。把「遇到全下不跟」記成「大盲一加就棄」，會把這裡值得推的牌也放掉。'
    ],chart:chart('HJ 拿 AKo，面對兩種冷 4b 有多常打光？',()=>[
      ...open.map((id,i)=>[sizes[i]+' 再推',push(id,'AKo')]),
      ...jam.map((id,i)=>[sizes[i]+' 跟注全下',take(id,'AKo')]),
    ],'前兩列面對 20.8bb 或 21bb 時直接推，後兩列則是跟注全下。每列只看先從 HJ 開到 2.3bb 的 AKo。',['jam','jam','call','call'])},
  ],
  rule:'算跟注門檻前，先確定這次跟完能不能保證單挑。對手換尺寸時，連同他拿哪些牌用這個尺寸一起換。',
  transfer:'100bb，HJ 棄牌，換你在 BTN 拿 A♠️Q♠️。大盲推牌裡沒有 AA 和 KK，同花 A 還能跟到哪裡？',
  resolution:'大盲推的主力是 AKo。AQs 被這批牌壓住，對整段全下只估兩家牌約有 31% 權益，離 45.14% 很遠。原解跟注比棄牌少約 29.47bb。',
};

const opener={
  id:'deep-reply-behind-opener',title:'HJ 拿 QQ，面對大盲加到 21bb，還要再加到 37bb 嗎？',
  tags:[...tags,'QQ','AA','JJ','KQs','A5s','5bet'],focus:'QQ',holding:'QsQd',
  nodeIds:[open[1],open[0],...bb,'c80-HJ','c100-HJ','d80-HJ-BTN-2','d100-HJ-BTN-2'],
  intro:'八人桌，每人 100bb，只算籌碼。你在 HJ 拿 Q♠️Q🔷 開到 2.3bb，CO 棄牌，BTN 加到 8bb。小盲棄牌，大盲加到 21bb。底池 32.8bb，BTN 還沒回應。',
  question:'除了棄牌和跟注，你也能加到 37bb 或推 100bb。QQ 會把幾組分給 37bb？如果換成每人 80bb，大盲加到 20.8bb，怎麼選？',
  feedback:'100bb 的六組 QQ，只有約 0.15 組加到 37bb，超過五組直接推。80bb 的原解沒有給 HJ 這個中間尺寸。先從兩桌實際能選的動作看起，再算選錯一次差多少。',
  sections:[
    {title:'整體都棄九成，剩下的一成去哪裡？',paragraphs:[
      '80bb，大盲加到 20.8bb。你能棄牌、跟到 20.8bb，或直接推。你先開到 2.3bb 的那批牌裡，約 90.37% 會棄，只有約 0.05% 會跟，留下來的牌幾乎都是直接推。',
      '100bb，加到 37bb 才出現在 HJ 的選擇裡。你仍然棄掉約 90.38%，跟注增加到約 0.63%，另有約 0.47% 加到 37bb。這兩種比例都不到 1%，卻不能推論每手牌都很少這樣打。'
    ],chart:chart('HJ 看到大盲冷 4b，先前開到 2.3bb 的牌怎麼分？',()=>open.flatMap((id,i)=>
      nodes[id].actions.map(a=>[sizes[i]+' '+({F:'棄',C:'跟',R37:'加 37',RAI:'推'})[a.code],rate(id,a.code)])),
      '前三列面對 20.8bb，後四列面對 21bb。只有 100bb 可以選加到 37bb。',['fold','call','jam','fold','call','raise','jam'])},
    {title:'六組 QQ 裡，有幾組願意先看 BTN 怎麼打？',paragraphs:[
      '80bb 的六組 QQ 全都推回去。100bb 改成 85.5% 推、12% 跟、2.5% 加到 37bb。換算成組數就是 5.13 組、0.72 組、0.15 組。兩桌都沒有直接棄。',
      '如果你只跟到 21bb，BTN 看到 51.5bb 的底池，補 13bb 就能爭 64.5bb。他還可以選再加注。你直接推 100bb，BTN 就要為剩下的 92bb 做決定。這兩種打法留給他跟進來的價格差很多。'
    ],chart:chart('HJ 拿 QQ，看到兩種尺寸各怎麼打？',()=>[
      ['80bb 跟',take(open[0],'QQ')],['80bb 推',push(open[0],'QQ')],
      ...nodes[open[1]].actions.map((a,i)=>['100bb '+['棄','跟','加 37','推'][i],rate(open[1],a.code,'QQ')]),
    ],'兩桌 QQ 都是六組開池。100bb 的比例每增加 1%，相當於多 0.06 組。',['call','jam','fold','call','raise','jam'])},
    {title:'37bb 真有那麼差嗎？',paragraphs:[
      '100bb，QQ 直接推比棄多約 3.32bb，跟注也有約 3.30bb，加到 37bb 則有約 3.29bb。原解頻率從 2.5% 到 85.5%，三種打法差距最多只有 0.026bb。',
      '換成 AA，有 14.5% 加到 37bb。這次三種打法全都多賺 54bb 以上，最大差距約 0.02bb。實戰要是正在練這個局面，先保留能直接推的 QQ 和 AA。精細比例可能受收斂影響，不必把這三個選項排得太死。'
    ],chart:chart('100bb 的 QQ 和 AA，各種選擇比棄牌多贏多少？',()=>['QQ','AA'].flatMap(h=>
      ['C','R37','RAI'].map((a,i)=>[h+' '+['跟','加 37','推'][i],gap(open[1],h,a,'F')])),
      '只比較同一桌、同一手牌的三種打法。原解的棄牌 EV 為 0.005bb，圖裡已扣除。',null,'bb')},
    {title:'換成 JJ，少一級就很少留下了',paragraphs:[
      '你拿 JJ，對方還能有六組 QQ。80bb，BTN 先加到 8bb 的 QQ 有六組，大盲加到 20.8bb 的 QQ 有約 4.38 組。這是兩家分開數，不能把組數加起來當成你碰上 QQ 的機率。',
      '80bb 的 JJ 有 7.5% 會推，跟注只有 0.5%。到 100bb，拿 JJ 只剩 1% 跟注，其他都棄牌。真正值得在意的是硬推的代價，從比棄少約 0.065bb 增加到少約 2.44bb。'
    ],chart:chart('HJ 拿 JJ，原解會多常跟或全下？',()=>open.flatMap((id,i)=>[
      [sizes[i]+' 跟',take(id,'JJ')],[sizes[i]+' 推',push(id,'JJ')],
    ]),'兩次剩下的部分都棄。100bb 也沒有把 JJ 分給 37bb。',['call','jam','call','jam'])},
    {title:'TT 比 JJ 更常跟，是因為它比較強嗎？',paragraphs:[
      '100bb 的 TT 約 2.5% 平跟，另外約 1% 加到 37bb，兩個數字加起來反而超過 JJ 的 1%。但 TT 跟注比棄牌只多約 0.002bb，JJ 則少約 0.019bb。即使把頻率合起來看，多數時候兩手都棄。',
      '這一桌的大盲把全部 JJ、部分 TT 和少量 99 留在 21bb。你拿走兩張 J，大盲的 JJ 就從六組變成一組。換你拿 TT，六組 JJ 都還在，擋掉的卻是他較少加注的 TT。只靠細小的 EV 差，還不足以認定實戰要顛倒這兩手的強弱。'
    ],chart:chart('如果只跟大盲的冷 4b，TT 和 JJ 比棄牌差多少？',paired(open,sizes,['TT','JJ'],call),
      '原解已算入 BTN 後續能怎麼打。兩次你跟完，都還不能確定會看到翻牌。',null,'bb')},
    {title:'同樣都有阻擋牌，為什麼 KQs 用 37bb？',paragraphs:[
      '100bb，你拿 K♠️Q♠️，能把 BTN 和大盲各自可能拿到的 KK、QQ 都減半。拿 A♠️5♠️，則是把對方的 AA 減半，留下全部 KK、QQ。原解 KQs 有 8% 加到 37bb，A5s 約 2.5%。',
      '換成 AQs，同時擋 AA 和 QQ，卻有約 14.5% 先跟，只有約 1.5% 加到 37bb。擋掉哪些強牌，和跟進去還能靠哪些較弱的牌賺錢，要分兩次看。大盲的 AQo、AJs 和 KQs，都可能被你拿 AQs 壓住。'
    ],chart:chart('100bb，HJ 每次拿 suited broadway 或 A5s，多少會跟、多少加到 37bb？',()=>['AQs','KQs','A5s'].flatMap(h=>[
      [h+' 跟',take(open[1],h)],[h+' 加 37',rate(open[1],'R37',h)],
    ]),'這三手都沒選直接推。每個位置的阻擋牌只就該家的可用組合來算。',Array(3).fill(['call','raise']).flat())},
    {title:'如果不加到 37bb，改成棄牌還是直接推？',paragraphs:[
      'KQs 加到 37bb 比棄多約 0.007bb，跟注少約 0.078bb。直接推卻要少約 6.44bb。A5s 跟或加到 37bb 都在打平附近，推也要少約 2.54bb。',
      '所以這兩手偶爾加到 37bb，如果實戰想少用一個尺寸，直接棄牌損失很小。不要把剩下的加注全部移去推。QQ 和 AA 能這樣簡化，是因為那兩手推本來就有很高的 EV。'
    ],chart:chart('100bb，KQs 和 A5s 怎麼簡化比較不吃虧？',()=>['KQs','A5s'].flatMap(h=>
      ['C','R37','RAI'].map((a,i)=>[h+' '+['跟','加 37','推'][i],gap(open[1],h,a,'F')])),
      '每列都和棄牌比較。實戰調整時先固定其他人原本的回應，沒有假設對手會跟著改打法。',null,'bb')},
  ],
  transfer:'80bb 大盲加到 20.8bb，HJ 拿 KQs。100bb 偶爾用 37bb，加不出那個尺寸，改跟注行嗎？',
  resolution:'80bb 的 HJ 拿 KQs 每次都棄牌。跟注比棄牌少賺約 1.95bb，比 100bb 時的 0.08bb 大得多，不能把較深時的低頻加注照搬到這一手。',
  rule:'少用一個尺寸時，逐手比較其他選項的 EV。能用全下代替的強牌，跟適合直接放棄的邊緣牌要分開處理。',
};

const pairs=['66','77','88','99','TT'];
const sixes={
  id:'deep-reply-behind-sixes',title:'大盲直接推 80bb，BTN 拿 66 跟七成，拿 77 怎麼只跟 1.25%？',
  tags:[...tags,'66','77','88','99','TT','全下','跟注門檻'],focus:'66',holding:'6s6d',
  nodeIds:[...end,...bb,...jam,'d80-HJ-BTN-2','d100-HJ-BTN-2'],
  intro:'八人桌，每人 80bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌。你在 BTN 拿 6♠️6🔷 加到 8bb，小盲棄牌，大盲直接全下，HJ 也棄。底池 91.8bb，還要跟 72bb。',
  question:'這條線走到最後，原解的 66 有七成多會跟。那 77、88、99 呢？',
  feedback:'77 只跟約 1%，88 又有約 62%，99 約三成。這四手的跟注 EV 其實都低於棄牌。要決定哪幾手值得練，先看看有幾組能走到最後，以及跟錯一次會少多少。',
  sections:[
    {title:'每手都有六組，能走到這裡的有幾組？',paragraphs:[
      '大盲推完，HJ 已經棄牌，你只要跟或棄。66、77、88、99、TT，照大小排一次，跟注比例從約 72% 掉到 1.25%，又回到六成，接著三成，到 TT 才每次都跟。',
      '看到 66 的 72%，先想一下你前面怎麼打。你拿到 66 面對 HJ 開池，約一成才會加到 8bb，其餘的 66 都不會遇到同一個決定。真正拿到 66 又加注，還遇到全下的次數很少。'
    ],chart:chart('80bb，BTN 已經加到 8bb，面對大盲推多常跟？',
      rows(pairs,h=>take(end[0],h)),
      '只看大盲已推、HJ 已棄，輪到 BTN 的這次回應。','call')},
    {title:'七成的 66，還比三成的 99 少',paragraphs:[
      '在最後這個決定，66 的到達組數約 0.56 組，再乘 72.34%，只剩約 0.41 組會跟。換成 99，約 1.86 組加到 8bb，乘上 30.32%，仍然有約 0.56 組跟到底。',
      'TT 約 2.46 組，全都跟。只看你會跟注的 66 到 TT，光是 TT 就比其他四手加起來多。對手要是看你的跟注範圍，最常遇到的自然也會是 TT。'
    ],chart:chart('同樣五手，先加到 8bb 又跟注全下的有幾組？',rows(pairs,h=>handCombos(end[0],h,'C')),
      '按最後一次決定的到達組數乘跟注率，不再乘一次最初的 3bet 頻率。前後兩次資料的取整可能略有不同。','call',' 組')},
    {title:'如果今天只想把這五手打簡單一點',paragraphs:[
      '先分清楚哪些真的過了打平點。原解的棄牌 EV 是 0.033bb。拿 66 跟注的 EV 是負的 0.099bb，減掉棄牌那一筆，實際少約 0.132bb。77 跟了少約 0.331bb。',
      '把 66 到 99 分開看，四手都是棄牌比跟注好。反過來，TT 拿去棄牌，一次少約 1.42bb。這裡 66 和 88 的最高頻選擇跟較高 EV 的動作對不上，可能受收斂影響。只想簡化，先把 TT 留下來。'
    ],chart:chart('80bb，跟大盲全下比棄牌多賺多少？',rows(pairs,h=>call(end[0],h)),
      '數字是每次跟注的 EV 差，沒有再乘上這手牌出現的頻率。',null,'bb')},
    {title:'跟 72bb 只爭兩人底池，為什麼幾手這麼接近？',paragraphs:[
      '你和大盲各出 80bb，加上 HJ 的 2.3bb、小盲的 0.5bb 和 1bb 前注，最後底池 163.8bb。拿 72 除以 163.8，要分回約 43.96% 才能打平。',
      '只剩兩家，沒有再加注的問題。拿原解的跟棄差加回 72bb，就能倒算這次跟注平均分回多少。66 到 99 全擠在 43.75% 到 43.88% 之間，和門檻只差一點。'
    ],chart:chart('按牌桌金額倒算，跟注要分回幾成，五手各分回幾成？',()=>[
      ['打平',hurdle(end[0])],...rows(pairs,h=>share(end[0],h))(),
    ],'百分比由籌碼 EV 差換算，已含平分底池。這些小數不能單獨拿來預測跟注頻率。')},
    {title:'對手推得最多的那手牌，剛好沒有對子',paragraphs:[
      '大盲推的牌裡有約 4.86 組 AKo、1.62 組 QQ、0.57 組 JJ。你拿 66 或 99，三手一組都沒擋住。碰到 QQ 和 JJ 都得追，看到 AKo 則都是對方有兩張高牌。',
      '只對 AKo 來看，66 約有 55% 權益，換成 99 也只有約 55.24%。TT 提高到約 56.88%。大盲並沒有把 77 或 88 一起推進去，所以從 66 換到 99，也沒多出一批你能用大對子壓住的牌。'
    ],chart:chart('固定大盲拿 AKo，口袋對的單挑權益',rows(pairs,h=>
      percent(versus(bb[0],h,'RAI').kept.find(x=>x.name==='AKo').eq)),
      '只估指定兩家底牌的合法花色，不含 HJ 和其他人的棄牌。大盲還會推 QQ 和 JJ，不能直接和 43.96% 比。')},
    {title:'改成 100bb，還會拿 66 跟嗎？',paragraphs:[
      '100bb 的大盲直接推，這次少了 JJ，剩約 5.34 組 AKo 和 2.04 組 QQ。你對著大對子的機會下降，跟注的價格卻從 72bb 變成 92bb，要分回約 45.14% 的底池才能打平。',
      '66 和 77 每次都棄牌，88 和 99 都跟八成多。這次四手看起來照大小排了。可是要把 88 和 99 都留下，和要把 TT 留下，理由有一樣強嗎？'
    ],chart:chart('100bb，同樣先加到 8bb，HJ 棄牌後 BTN 還跟幾成？',
      rows(pairs,h=>take(end[1],h)),
      '每手都用 100bb 先加到 8bb 的組數當分母。','call')},
    {title:'看清楚 0.01bb 和 1.77bb 的差別',paragraphs:[
      '拿 99 跟注的原解 EV 是 0.043bb，扣掉棄牌的 0.033bb，只多 0.01bb。88 多約 0.028bb。兩手都比 80bb 更值得跟，但還是很靠近打平，精確比例可能受收斂或取整影響。',
      'TT 多約 1.77bb，才是兩個深度都值得跟的牌。如果對方少推一部分 AKo，改成只加到 21bb，最先需要重算的是 88 和 99。只要他推進來的 QQ 比重提高，這點優勢就很容易消失。'
    ],chart:chart('100bb，跟注全下比棄牌多賺多少？',rows(pairs,h=>call(end[1],h)),
      '這裡比較的是原解。對手改用較少的 AKo 推，屬於實戰調整，沒有另算新的均衡。',null,'bb')},
  ],
  transfer:'100bb 的 99 已經有約 85% 會跟。拿它去棄牌，和把 TT 也一起棄掉，哪個錯誤比較嚴重？',
  resolution:'單次看，TT 約少賺 1.77bb，99 約少賺 0.01bb。TT 先前加到 8bb 的組數也比較多，兩個角度都值得先把 TT 打對。',
  rule:'全下只剩最後兩家，先算打平要分回多少，再比跟棄的 EV。即使幾乎每次都跟，也可能只比棄牌多賺一點。',
};

const btn=['d80-HJ-BTN-2','d100-HJ-BTN-2'],hj=['c80-HJ','c100-HJ'];
const reply=open.map(id=>id+'-F');
const blocking=['TT','99','AQo','AKo'];
const hole={JJ:'JsJd',TT:'TsTd','99':'9s9d',AQo:'AsQd',AKo:'AsKd'};

// Use initial class weights and conditional responses. The later reach can
// slightly exceed six for pairs or twelve for offsuit hands after rounding.
function rangeAt(first,chosen,response,move){
  const a=nodes[first],b=nodes[response];
  const i=a.actions.findIndex(x=>x.code===chosen),j=b.actions.findIndex(x=>x.code===move);
  if(i<0||move&&j<0)throw Error('Unknown response '+response+' '+move);
  return h=>{
    const mass=comboWeight(h,a.hands[h],i);
    if(!mass||!move)return mass;
    const hand=b.hands[h];
    if(!hand?.reach)throw Error('Missing response '+response+' '+h);
    return mass*comboWeight(h,hand,j)/hand.reach;
  };
}

// When BTN can act, HJ has already folded. Keep every legal initial deal
// in the denominator even for the joint "HJ folds, BTN calls" chart.
function pairedRate(i,h,action,jammed=false){
  const left=code=>rangeAt(hj[i],'R2.3',(jammed?jam:open)[i],code);
  const right=code=>rangeAt(btn[i],'R8',(jammed?end:reply)[i],code);
  const total=pairedMass(hole[h],left(),right());
  return percent(pairedMass(hole[h],left('F'),right(action))/total);
}

const twoFolds={
  id:'deep-reply-behind-two-folds',title:'同樣在大盲，加到 21bb，99 比 TT 更常讓兩家都棄？',
  tags:[...tags,'TT','99','AQo','AKo','阻擋牌','棄牌率'],holding:'TsTd',focus:'TT',
  nodeIds:[bb[1],bb[0],...open,...reply,...jam,...end,...hj,...btn],
  intro:'八人桌，每人 100bb，只算籌碼。HJ 開到 2.3bb，CO 棄牌，BTN 加到 8bb，小盲棄。你在大盲拿 T♠️T🔷，底池 12.8bb。',
  question:'如果你加到 21bb，兩家都棄牌，就能直接拿下這 12.8bb。換成 9♠️9🔷，你會更常得手嗎？還是乾脆推 100bb，讓他們很難跟？',
  feedback:'把兩人真的拿來開池、再加注和後續棄牌的組合配起來，99 約四成能直接拿下，TT 也差不多。改推到 100bb，有六成多能拿下，兩手的全下 EV 卻都低於棄牌。',
  sections:[
    {title:'BB 加到 21bb，估計有四成能直接贏下底池',paragraphs:[
      '要讓兩家都棄牌，先看 HJ 開池後面對 21bb 有多常棄牌。接著只看 HJ 已經棄牌的情況，BTN 面對同樣的 21bb 還有多常棄牌。',
      '先列出 HJ 和 BTN 底牌不重複的組合，依照各自開池和 3bet 的頻率加權，再算每組牌兩家都棄牌的機率。大盲拿 TT，估計有 39.60% 能讓兩家都棄牌。換成 99，約 40.06%。到 80bb 改加到 20.8bb，兩手也差不到 0.5%。'
    ],chart:chart('HJ 開池、BTN 3bet，BB 4bet 到 20.8bb 或 21bb，兩家都棄牌的機率',()=>['JJ','TT','99'].flatMap(h=>
      sizes.map((d,i)=>[d+' '+h,pairedRate(i,h,'F')])),
      '固定大盲底牌，按 HJ 和 BTN 的手牌組合試算，未估其他五家棄牌的影響。80bb 的 99 是假設大盲改成加注，原解每次都棄牌。','fold')},
    {title:'BB 拿 TT，會擋掉 HJ 哪些原本要棄的牌？',paragraphs:[
      '回到 100bb。你拿兩張 T，HJ 的 TT 從六組剩一組。HJ 拿 TT 面對 21bb 約 96.5% 會棄牌，AT 和 KT 裡也有一些是開完會棄的。你手上的 T 剛好擋掉了其中幾組。',
      '換成 AQo 或 AKo，都能擋掉三組 AA。拿 AKo 還能再擋三組 KK。這些都是 HJ 拿來繼續的牌。把 BTN 已經 3bet 的條件也算進來，BB 從 TT 換成 AKo，HJ 的估計棄牌率就從 90.14% 提高到 93.56%。'
    ],chart:chart('100bb，換大盲底牌，估計 HJ 有多常先棄牌？',rows(blocking,h=>pairedRate(1,h)),
      '保留 BTN 已經加到 8bb 的條件，暫時還不看他面對 21bb 怎麼打。','fold')},
    {title:'再看 BTN，別把兩家的牌重複發',paragraphs:[
      '假設你拿 A♠️K🔷。HJ 和 BTN 都不會有這兩張牌。要是 HJ 拿 A☘️T☘️ 開池後棄牌，BTN 也一定沒有 A☘️。把兩家的整體棄牌率各取一個數字相乘，這種限制就不見了。',
      '所以先配好底牌，再把兩家的棄牌率乘在每一種配法上。大盲拿 AKo 加到 21bb，估計約 45.79% 直接拿下。拿 AQo 也有約 44.50%，兩手直接拿下底池的機會都明顯高於 TT。'
    ],chart:chart('100bb 大盲加到 21bb，兩人都棄的比例',rows(blocking,h=>pairedRate(1,h,'F')),
      '分母和上一張圖一樣，分子改成 HJ 和 BTN 都會棄的部分。','fold')},
    {title:'沒直接拿下，是不是就常常被推？',paragraphs:[
      '還是拿 TT。每一百次，大約四十次兩家都棄。另外約三十六次，HJ 棄，BTN 卻只跟到 21bb。這一次兩家各放 21bb，加上 HJ 的 2.3bb、小盲的 0.5bb 和前注，翻牌底池有 45.8bb。',
      'BTN 先加到 8bb 的 99 和 TT，在這條線都跟注。你拿 TT，對手的 TT 只剩一種花色搭配，99 卻不受影響。你換成 99，倒過來會把對手的 TT 留齊。兩手讓人棄牌的機會接近，跟注進來的對手卻不完全一樣。',
      '而且沒落在前兩種結果裡的，還有 HJ 不棄牌，或 HJ 棄牌後 BTN 再加注。不能把所有剩下的比例都算成 BTN 推回來。'
    ],chart:chart('大盲加到 21bb，估計 HJ 棄、BTN 只跟的比例',rows(blocking,h=>pairedRate(1,h,'C')),
      '分母是所有 HJ 開池、BTN 加到 8bb 的組合，包含 HJ 後來決定繼續的牌。','call')},
    {title:'改成推 100bb，有六成多能直接贏',paragraphs:[
      '現在做另一個試算。固定 HJ 和 BTN 本來的回應，把大盲這五手都改成直接推。原解在 100bb 只有其中的 AKo 真的用這個尺寸，其他四手用來檢查想法。',
      '推 99 估計有約 65% 能讓兩家都棄，推 TT 約 64%，推 AKo 更有約 71%。這一列裡，AQo 也很能打掉對手的牌。哪一次推下去最虧？'
    ],chart:chart('大盲改推 100bb，估計兩家都棄的比例',rows(['JJ',...blocking],h=>pairedRate(1,h,'F',true)),
      '依照 HJ 和 BTN 在原解裡面對 BB 全下時的跟注和棄牌頻率試算。','fold')},
    {title:'AQo 常能讓兩家都棄牌，直接推卻虧最多',paragraphs:[
      '你在大盲改推 100bb，為了直接贏下 12.8bb，還要放 99bb。原解裡 HJ 面對全下拿 AA、KK、QQ 和 AKs 都跟，拿 AKo 卻棄。HJ 棄掉以後，BTN 拿兩種 AK 都會跟。',
      '你拿 AQo，看到 AK 跟進來就輸踢腳。對方拿了 QQ 以上的對子，你也要追。原解裡推 AQo 比棄牌少約 4.82bb，這五手裡代價最大。拿 JJ 推反而還多約 0.37bb，雖然它讓兩家棄牌的比例最低。'
    ],chart:chart('100bb，直接推比棄牌多贏多少？',rows(['JJ',...blocking],h=>gap(bb[1],h,'RAI','F')),
      '這張圖用原解裡大盲推到底的 EV，已計入有人跟注的結果。只看上一張圖兩家都棄牌的機率，還算不出這個數字。',null,'bb')},
    {title:'JJ 直接推會賺，為什麼還要加到 21bb？',paragraphs:[
      '100bb，JJ 加到 21bb 比棄牌多約 0.81bb，比直接推又多約 0.44bb。它雖然兩種加注都能贏，原解每次都選較小的尺寸。',
      'TT、99 和 AQo 加到 21bb 都在打平附近。你不用為了讓對手多棄一點，就把它們改成全下。換成 AKo，加到 21bb 和直接推只差 0.001bb，這點差異也可能來自求解精度。想保留混合打法，可以先挑 AKo 這種兩個尺寸都很賺、EV 又相近的牌。'
    ],chart:chart('同樣五手，改加到 21bb 比棄牌多贏多少？',rows(['JJ',...blocking],h=>gap(bb[1],h,'R21','F')),
      '和上一張圖用相同的棄牌基準，直接比較同一手牌在兩張圖上的差值。',null,'bb')},
  ],
  rule:'算兩家都棄牌的機會，先把底牌配好，再按行動順序算。選尺寸時，還要看有人繼續跟你打時會發生什麼事。',
  transfer:'既然拿 99 比拿 TT 更常直接贏下底池，能不能優先拿 99 推？',
  resolution:'100bb，99 推比棄少約 3.45bb，TT 推少約 2.02bb。兩手都不該為了多拿下眼前那筆底池，放棄其他更好的做法。',
};

export const behindOpeners=[aceKing,opener,sixes];
export {twoFolds};

export const deepBehindGroup={
  key:'deep-reply-behind-ace-king',
  name:'兩盲冷 4b，誰還願意留在底池？',
  summary:'同一桌的 AKo，放在 HJ 和 BTN，面對大盲全下要算兩個價格。再看小對子的跟注門檻、兩盲留下的選擇，還有 BTN 怎麼用位置打同花牌。',
  list:[...behindOpeners,...behindButton,twoFolds],
};
