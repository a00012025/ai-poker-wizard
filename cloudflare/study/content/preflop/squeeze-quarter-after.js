import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';
import {round} from './field-squeeze-evidence.js';

const seats=['BTN','SB','BB','UTG+1'];
const order=code=>seats.map(seat=>'sq25-CO-'+code+'-'+seat);
const paid=order('RAI'),smaller=order('R7.1');
const squeeze=nodes[paid[0]].parent;
const left=[25,24.5,24,22.9];
const variations=(ids,read)=>ids.map((id,i)=>[seats[i],read(id,i)]);
const lookingAt=(h,code)=>versus(squeeze,h,code);
const weight=(group,match)=>round(group.kept.reduce((s,x)=>s+(match.includes(x.name)?x.w:0),0),2);
const hands=['TT','99','AQs','AQo'];
const large=['JJ','QQ','KK','AA'];
const middle=['99','TT'];
const tags=['翻前','Chip EV','25bb','squeeze','CO','BTN','SB','BB','UTG+1','HJ'];
const call=(id,h)=>gap(id,h,'C','F');

const behind={
  id:'squeeze-quarter-behind',title:'CO squeeze 全下，BTN 的 AQs 要棄牌，小盲反而可以跟？',
  tags:[...tags,'AQs','AQo','99','TT'],focus:'AQs',holding:'AsQs',
  nodeIds:[paid[0],squeeze,...paid.slice(1)],
  intro:'八人桌，25bb 對稱碼量。UTG+1 開到 2.1bb，HJ 平跟，CO 直接推。你在 BTN 拿 A♠️Q♠️。先不考慮後面還能跟注的對手，對上 CO 的範圍，估計有 46.5% 的 equity，跟注只需要約 44%。',
  question:'照這個算法，跟注應該能賺 1bb 以上。怎麼原解每次都棄牌？換到小盲，翻前才少補 0.5bb，就能跟了嗎？',
  feedback:'小盲確實能跟，大盲也能。先對照四個位置各要再放多少，再檢查剛才算出來的 1bb 到底假設了哪些事。',
  sections:[
    {title:'CO 全下，先把底池數清楚',paragraphs:[
      '兩家各放 2.1bb，CO 25bb，加上盲注和前注共 2.5bb，底池現在是 31.7bb。接下來四種情況分開看，輪到哪一位，CO 後面已經表態的人就都棄牌。',
      'BTN 還沒放籌碼，要補完整的 25bb。小盲少補半個大盲，大盲少補一個。最後看原本開池的 UTG+1，只要再放 22.9bb。注意，HJ 還沒決定要不要跟。',
    ],chart:chart('面對 CO 的 25bb 全下，各位置現在還要跟多少？',()=>variations(paid,(_,i)=>left[i]),
      '四次輪到自己時，桌上都有 31.7bb。差別在你之前放了多少，以及決定完還有誰能跟。','call','bb')},
    {title:'先假設跟注後只跟 CO 單挑',paragraphs:[
      'BTN 要拿 25bb 爭 56.7bb。小盲換成拿 24.5bb 爭 56.2bb。兩者需要的 equity 只差約 0.5%。',
      '大盲也還沒結束這一輪。如果大盲跟注，UTG+1 跟 HJ 都還能跟。即使輪到最初開池的 UTG+1，也只有 HJ 棄牌以後才確定能跟 CO 單挑。',
    ],chart:chart('如果後面都棄牌，單挑需要的 equity',()=>variations(paid,(id,i)=>percent(left[i]/(nodes[id].pot+left[i]))),
      '這四個數字都假設自己是唯一跟注的人。它們可以先拿來比價格，還不能直接當作跟注範圍。','call')},
    {title:'CO 會拿什麼牌推 25bb？',paragraphs:[
      'CO 這桌會用幾乎全部的 99、大部分 TT，還有 AKo、AQs、KJs 這些牌全下。但 AA、KK 都加到 7.1bb。你面對的是已經選擇全下的那段範圍。',
      '把 BTN 的兩張牌扣掉，用 CO 真正推的組合算單挑 equity。TT 最高，AQs 其次，連 99 都還在剛才 44.09% 的上面。AQo 則差了一點。',
    ],chart:chart('只看 BTN 和 CO，四手牌對 CO 全下範圍的 equity',()=>hands.map(h=>[h,percent(lookingAt(h,'RAI').eq)]),
      '這裡按 CO 各手牌的全下頻率加權。沒有利用其他位置的棄牌調整牌張分布，也沒把其他玩家的跟注算進去。','call')},
    {title:'只用這兩個數字算一次',paragraphs:[
      '拿 AQs，先把 56.7bb 乘上約 46.5%，再扣掉自己這次要跟的 25bb。估計能多拿約 1.36bb。用同一個方式重算，99 也有約 0.64bb。',
      '這個算法把 UTG+1、HJ、SB、BB 全當成不會再跟的人。尤其 UTG+1 已經開池，並沒有因為看到 CO 全下就把 AA 和 KK 棄掉。',
    ],chart:chart('如果其他人都不再參與，BTN 跟注比棄牌多多少籌碼？',()=>hands.map(h=>
      [h,round((nodes[paid[0]].pot+left[0])*lookingAt(h,'RAI').eq-left[0])]),
      '這是刻意簡化的單挑試算。留著這四個數字，下一張圖再對照真正的跟注 EV。',null,'bb')},
    {title:'四家還能跟，哪兩手剛好被擠出去？',paragraphs:[
      '原解裡，BTN 拿 AQs 跟注會少約 0.26bb，拿 99 更少了約 0.96bb。TT 的優勢也變小，但原先領先夠多，最後跟注仍能多拿 3bb 以上。',
      '後面有人跟，底池雖然會變大，跟進來的卻往往是另一段很強的範圍。AQs 對 CO 可以領先 KJs，也可能和 AQo 打平。現在再遇到另一家的 AK 或大對子，一次贏兩家的機會就小很多。',
    ],chart:chart('保留後面四家的行動，BTN 實際跟注相對棄牌的 EV',()=>hands.map(h=>[h,call(paid[0],h)]),
      'AQs 和 99 從正變負。兩張圖還有棄牌效應等計算差異，不能把差額全算成有人再跟注造成的損失。',null,'bb')},
    {title:'同一手 AQs 往後移，什麼時候可以跟？',paragraphs:[
      '換成 BTN 棄牌，小盲拿 AQs。少補 0.5bb，也少了一家可能跟進來。跟注從少約 0.26bb，變成多約 0.11bb。再換到大盲，多約 0.48bb。',
      '輪到 UTG+1，已經知道 CO 後面的三家都不要了，自己還少補 2.1bb。剩下要擔心的是平跟的 HJ。這時同一手 AQs 跟注的優勢超過 1.8bb。',
    ],chart:chart('面對同一個 CO 全下，換位置拿 AQs 跟注的 EV 差',()=>variations(paid,id=>call(id,'AQs')),
      '小盲是第一個能跟的位置。不過少補 0.5bb 和少一家可能參與同時發生，不能只挑一個當成全部原因。',null,'bb')},
    {title:'99 也跟著移到小盲，夠了嗎？',paragraphs:[
      '這次沒有這麼快。99 在 BTN 跟注的損失更大。小盲、大盲各往上移了一些，大盲還差約 0.10bb。直到換成開池的 UTG+1 才會跟。',
      '如果想拿這桌當記憶點，先想大盲那一格。AQs 可以跟，99 還不行。回到 UTG+1，兩手才都跟。換一個位置，就該重新檢查哪些手牌能跟。',
    ],chart:chart('同樣的四個位置，把 AQs 換成 99',()=>variations(paid,id=>call(id,'99')),
      '大盲是第二個盲位，卻還有兩家可以再跟。這次 99 的跟注優勢要到開池者才出現。',null,'bb')},
    {title:'99 和 TT 只差一個點數，怎麼差了 4bb？',paragraphs:[
      '回頭看 BTN。TT 的跟注 EV 比 99 多了約 4.08bb。拿 TT 會領先對手的 99，又不再落後對手的 TT。這兩手恰好都是 CO 特別常推的牌。',
      '先看兩個極端。99 有 95% 全下，TT 約 88%。再往上，AA、KK 完全不推。CO 的全下範圍在 99、TT 這一段特別集中。',
    ],chart:chart('UTG+1 開池、HJ 平跟，CO 拿各種口袋對直接全下的比例',()=>['TT','99','KK','AA'].map(h=>
      [h,rate(squeeze,'RAI',h)]),
      '每一列是拿到那手牌後有多常全下，不是它占全下範圍的比例。還要扣掉 BTN 拿走的牌。','jam')},
    {title:'拿 TT 會擋到 TT，卻讓六組 99 都留著',paragraphs:[
      '你拿 TT，對手最多只能有一組 TT，99 卻還有六組。加上全下頻率，對方這兩手合計約 6.57 組，其中約 5.7 組是你大幅領先的 99。',
      '你拿 99，反過來保留六組 TT，其中約 5.25 組會推。你原本希望遇到的 99 最多只剩一組，遇到也只是一樣大的口袋對。這就是為什麼兩邊看到的組合總數差不多，勝率卻差很多。',
    ],chart:chart('扣掉 BTN 手牌，CO 全下後還有幾組中對和大對？',()=>[middle,large].flatMap((group,i)=>
      ['TT','99'].map(h=>[h+' 看'+(i?' JJ 以上':' 99、TT'),weight(lookingAt(h,'RAI'),group)])),
      'JJ 以上兩邊都是 5.43 組。最值得分開看的，是 99 和 TT 這六組多裡面，自己究竟領先誰。','jam',' 組')},
    {title:'最後把同花的差別放回來',paragraphs:[
      'AQs 跟 AQo 都擋掉一張 A、一張 Q，但 AQs 有更多同花的機會。只對 CO 的全下範圍，兩手 equity 就差約 3%。這個差距讓小盲、大盲做出不同選擇。',
      'AQo 到了原本開池的 UTG+1，跟注只比棄牌多 0.006bb，還在混合。臨場先抓自己在哪個位置，再想這手牌有沒有因為同花、身後少一家，或已經投入盲注而跨過邊界。',
    ],chart:chart('同一個全下，在四個位置拿 AQs 和 AQo 有多常跟注？',()=>['AQs','AQo'].flatMap(h=>
      paid.map((id,i)=>[h+'・'+seats[i],rate(id,'C',h)])),
      'AQs 從小盲開始跟，AQo 則只有 UTG+1 在混合跟注。這裡是每個位置自己拿到這手牌時的決定。','call')},
  ],
  rule:'面對 squeeze 全下，先數還有幾家能跟注，再算自己要補多少。手上如果是一對，特別留意對方最常拿哪些對子推。你剛好比這幾對大一點或小一點，差別就很明顯。',
  transfer:'換成大盲拿 99。你已經放了 1bb，單挑價格也夠，為什麼還不能當作穩定跟注？',
  resolution:'因為後面還有開池的 UTG+1 和平跟的 HJ。這桌大盲跟注約少 0.10bb，原解棄牌。換成 UTG+1 拿 99，才有約 0.77bb 的跟注優勢。',
};

const compared=['TT','AQs'];
const styles=['RAI','R7.1'];
const sideBySide=f=>compared.flatMap(h=>styles.map((c,j)=>[h+' 對 '+(j?'7.1':'25'),f(h,c,j)]));
const rejam=['BTN','SB','BB'];
const acrossSeats=read=>compared.flatMap(h=>rejam.map((seat,i)=>[h+'・'+seat,read(smaller[i],h)]));
const swap={
  id:'squeeze-quarter-swap',title:'BTN 拿 TT 願意跟 25bb，怎麼看到 7.1bb 反而棄牌？',
  focus:'TT',holding:'TsTd',nodeIds:[smaller[0],paid[0],squeeze,...smaller.slice(1)],
  tags:[...tags,'TT','AQs','4bet','阻擋效應'],
  intro:'25bb 對稱碼量。UTG+1 開到 2.1bb，HJ 跟注，CO 加到 7.1bb。你在 BTN 拿 T♠️T🔷，要不要直接推？有趣的是，如果 CO 一開始就推 25bb，TT 每次都跟注，AQs 卻每次都棄牌。面對 7.1bb，這兩手牌還會這樣選嗎？',
  question:'CO 加得比較小，TT 應該還能繼續吧？如果 BTN 想全下，TT 跟 AQs 又會怎麼選？',
  feedback:'這次 BTN 拿 TT 棄牌，反而拿 AQs 推到 25bb。如果只用「CO 加到 7.1bb 的範圍比較強」來解釋，TT 棄牌說得通，那 AQs 怎麼反而能推？',
  sections:[
    {title:'先看 BTN 到底有哪些選擇',paragraphs:[
      '面對 CO 全下，BTN 只能決定跟或棄。面對 7.1bb，這組解只讓 BTN 選擇棄牌或推到 25bb，沒有平跟的選項。',
      '所以這次比較的是「願意跟對手全下嗎」和「自己願意推嗎」。兩種打法都得把 25bb 放進底池。只有 BTN 自己推，才有機會讓 CO 棄牌。',
    ],chart:chart('BTN 投入 25bb 的頻率。對 25bb 是跟注，對 7.1bb 是全下',()=>sideBySide((h,_,j)=>
      rate(j?smaller[0]:paid[0],j?'RAI':'C',h)),
      '同樣拿 TT，跟注全下 100%，主動再推 0%。換成 AQs，兩個數字剛好相反。',['call','jam','call','jam'])},
    {title:'四個數字裡，哪個決定最容易犯大錯？',paragraphs:[
      '先看 TT。對 7.1bb 推，約少 0.12bb。要是因此認為 CO 會用很強的牌 squeeze，連直接推過來也把 TT 棄掉，損失會超過 3bb。',
      '換成 AQs，跟錯 CO 的全下大約少賺 0.26bb，面對 7.1bb 該推卻棄牌則少賺 0.24bb。光是面對 CO 直接全下，錯棄 TT 的損失就超過錯跟 AQs 的十倍。',
    ],chart:chart('BTN 投入 25bb 相對直接棄牌的 EV',()=>sideBySide((h,_,j)=>
      j?gap(smaller[0],h,'RAI','F'):call(paid[0],h)),
      'TT 面對 CO 全下，跟注的優勢特別大。練習時先確認自己沒有把它和對 7.1bb 的策略混在一起。',null,'bb')},
    {title:'CO 的中對、大對分別去了哪裡？',paragraphs:[
      '先看這兩個尺寸裡，各有幾組比 TT 大的口袋對。挑四手來比較。99 跟 TT 大多直接推，KK 跟 AA 則全部加到 7.1bb。',
      'CO 拿 99 直接推，後面的人或原本開池的 UTG+1 拿到 AQs、KQs，就得決定要不要跟注全下。拿 AA 加到 7.1bb，即使對手只跟，翻後底池也已經很大，還有機會讓對手先全下。',
    ],chart:chart('CO 拿到這四手牌，分別有多常推 25bb 或加到 7.1bb？',()=>['99','TT','KK','AA'].flatMap(h=>
      styles.map((c,i)=>[h+(i?' 加到 7.1':' 全下'),rate(squeeze,c,h)])),
      'TT 最想遇到的 99 大多在全下裡。最怕碰到的 AA、KK 剛好都在另一邊。',['jam','raise','jam','raise','jam','raise','jam','raise'])},
    {title:'換成 BTN 拿 AQs，能擋到哪些大對子？',paragraphs:[
      '拿 TT，CO 的 AA、KK、QQ、JJ 一組都沒被擋到。把各組實際用這個尺寸的頻率算進去，面對 CO 推，只會遇到約 5.43 組 JJ 以上。換成 7.1bb，增加到約 18.57 組。',
      '換成 AQs，CO 的六組 AA 只剩三組，六組 QQ 也只剩三組。KK、JJ 不受影響。即使 CO 仍然很常拿 AA、QQ 加到 7.1bb，能拿到的組數已經不同。',
    ],chart:chart('扣掉 BTN 的兩張牌，CO 的範圍還有幾組 JJ 以上？',()=>sideBySide((h,c)=>weight(lookingAt(h,c),large)),
      '對 7.1bb 的這段範圍，AQs 比 TT 少碰到約 5.22 組大對子。TT 雖然也能擋到一對 T，但這個尺寸裡本來就很少 TT。','raise',' 組')},
    {title:'AQs 還有另一個差別，它很怕 AK',paragraphs:[
      'TT 碰到 AK，翻前兩家還有得打。AQs 遇到 AK，就算發出一張 A 也常常還是輸。這一組牌到底比較常出現在哪個尺寸？',
      'CO 的 AKo 約 96% 直接推，AKs 則比較常加到 7.1bb。不同花 AK 有十二組，同花只有四組。合起來算，CO 推時的 AK 還是多很多。',
    ],chart:chart('BTN 拿著 TT 或 AQs，CO 兩個尺寸各有幾組 AK？',()=>sideBySide((h,c)=>
      weight(lookingAt(h,c),['AKs','AKo'])),
      '拿 AQs 面對 7.1bb，只剩約 2.75 組 AK。同一手面對 CO 全下，會遇到約 9.26 組。','raise',' 組')},
    {title:'對 TT 比較強的範圍，對 AQs 也會比較強嗎？',paragraphs:[
      '把其他手牌也算回去。TT 對 CO 全下有約 55% 的 equity，換到對 7.1bb 只剩約 43%。AQs 對同一個 7.1bb 範圍，equity 反而略高。',
      '除了少碰到 AK，CO 的 AJo、A9s、A8s 也會用一部分加到 7.1bb。AQs 對上這些牌可以主導對手。TT 遇到 AJo，對手卻有兩張比你大的高牌。',
    ],chart:chart('假設兩家直接攤牌，BTN 對 CO 整段加注範圍的 equity',()=>sideBySide((h,c)=>
      percent(lookingAt(h,c).eq)),
      '對 7.1bb，只算 CO 剛加注的全部手牌。BTN 推回去以後，願意跟注的牌會再變一次。','call')},
    {title:'擋到比較多牌，等不等於對手會棄比較多？',paragraphs:[
      'BTN 拿 TT，CO 走到 7.1bb 的牌約有 44.76 組。換成 AQs，只剩約 33.48 組。這兩個數字都還沒問 CO 被全下時會怎麼打。',
      '擋到 AA、AK 可能有利，但 AQs 也擋到一部分 AJo、A9s。假如被擋掉的弱牌本來會棄，你推下去就少了讓它們棄牌的機會。要算棄牌率，得分別算跟注的牌和棄牌的牌，再用剩下的總組數當分母。',
    ],chart:chart('扣掉 BTN 手牌後，CO 加到 7.1bb 的加權組數',()=>compared.map(h=>
      [h,round(lookingAt(h,'R7.1').weight,2)]),
      '約少十一組，描述的是 CO 選擇這個尺寸的手牌變少。單看這張圖，還不知道其中有多少會跟注全下。','raise',' 組')},
    {title:'換到盲位，TT 又可以推了',paragraphs:[
      '現在固定 CO 加到 7.1bb。讓 BTN 棄牌，換小盲拿 TT，已經會混合全下。再讓小盲棄牌，輪到大盲拿 TT，就變成全部推。',
      'CO 一開始的範圍沒換。換的是自己少放了半個或一個大盲，還有後面能拿強牌跟進的人變少。UTG+1 和 HJ 一樣還沒結束行動。',
    ],chart:chart('CO 加到 7.1bb，三個位置拿 TT 或 AQs 有多常全下？',()=>acrossSeats((id,h)=>rate(id,'RAI',h)),
      '拿到 TT，BTN 每次都棄牌，小盲約 44% 會推，到了大盲就每次都推。AQs 在三個位置都全下。','jam')},
    {title:'小盲的 44% 怎麼練？',paragraphs:[
      '小盲拿 TT，全下跟棄牌的 EV 只差約 0.007bb。這裡比起刻意控制自己十次推幾次，更值得記得 TT 剛好是小盲的邊界，換任一個位置就會改變動作。',
      'AQs 在三個位置都推，優勢也一路增加。就算後面的人數變少，手牌本身對 CO 組合的影響仍在。',
    ],chart:chart('自己推到 25bb，比棄牌多多少 EV？',()=>acrossSeats((id,h)=>gap(id,h,'RAI','F')),
      '小盲 TT 的兩個 EV 非常接近，微小差距可能來自收斂誤差。大盲拿同一手，推的優勢約 0.19bb。',null,'bb')},
    {title:'原本開池的 UTG+1 呢？',paragraphs:[
      '前面換了三個位置，他們都還沒主動放過籌碼。現在換成最初開到 2.1bb 的 UTG+1。CO 加到 7.1bb，BTN 和兩盲都棄牌，UTG+1 的 TT 幾乎全推，99 也大多推。',
      '這次 UTG+1 除了推，還能跟注。AQo 有一部分跟、一部分棄，仍有六成多直接推。BTN 拿 TT 棄牌，不代表最初的開池者也該棄牌。',
    ],chart:chart('CO 加到 7.1bb，輪回 UTG+1，各手牌推到 25bb 的頻率',()=>['TT','AQs','99','AQo'].map(h=>
      [h,rate(smaller[3],'RAI',h)]),
      '這裡輪到的是 UTG+1，還有 HJ 沒表態。UTG+1 的 TT 只剩約 1% 跟注，AQs 全推。','jam')},
  ],
  rule:'同一個對手有兩個 squeeze 尺寸，先把中對、大對、AK 各放在哪裡找出來。再拿自己的牌扣掉組合，檢查哪個尺寸真的對自己比較不利。',
  transfer:'CO 全下時，BTN 的 TT 跟、AQs 棄。如果 CO 改成 7.1bb，大盲的 TT 也要像 BTN 一樣棄牌嗎？',
  resolution:'不用。大盲少補 1bb，後面剩 UTG+1、HJ 和加注的 CO 能決定要不要跟。這桌大盲的 TT 跟 AQs 都推到 25bb。',
};

const blindShove=['sq25-SB-RAI-BB','sq25-SB-RAI-UTG+1'];
const blindRaise=['sq25-SB-R7.1-BB','sq25-SB-R7.1-UTG+1'];
const sbSqueeze=nodes[blindShove[0]].parent;
const early=blindRaise[1];
const suited=['AJs','AQo','AQs','KQs'];
const positions=(ids,read)=>suited.flatMap(h=>ids.map((id,i)=>[h+(i?' 前位':' 大盲'),read(id,h)]));
const sbFlat={
  id:'squeeze-quarter-sb-flat',title:'小盲推 25bb，大盲拿 AJs 棄牌，開池的 UTG+1 卻能跟？',
  focus:'AJs',holding:'AsJs',tags:[...tags,'AJs','KQs','AQo','平跟'],
  nodeIds:[...blindShove,...blindRaise,sbSqueeze],
  intro:'25bb 對稱碼量。UTG+1 開到 2.1bb，CO 跟注，BTN 棄牌，小盲 squeeze 全下。你在大盲拿 A♠️J♠️，原解建議棄牌。下一局換你在 UTG+1 拿 AJs 開池。CO 一樣平跟、小盲一樣全下，大盲棄牌。這次你卻每次都跟注。',
  question:'明明都是對上同一個小盲，大盲已經放了 1bb，為什麼反而是看起來必須開得更緊的前位，願意把 AJs 打光？',
  feedback:'輪到大盲時，UTG+1 隨時能拿更好的 A 再跟。輪到 UTG+1 時，這一家變成你自己，底池裡也已經有你的 2.1bb。再把小盲的全下改成 7.1bb，UTG+1 還可以多選一個動作。',
  sections:[
    {title:'大盲跟 5%，UTG+1 跟 26%，兩邊的分母一樣嗎？',paragraphs:[
      '大盲第一次輪到行動，手上還有全部 169 類手牌。UTG+1 則已經先用 2.1bb 開過池。輪回來時，他只剩下原本有開池的那一段。',
      '所以小盲推 25bb，大盲約 5% 跟，UTG+1 約 26% 跟，不能直接解讀成 UTG+1 會比大盲多跟五倍的牌。比較同一手 AJs，才能先把這個分母的差別拿掉。',
    ],chart:chart('小盲推 25bb 時的跟注率，和小盲加到 7.1bb 時的再推率',()=>[
      ...blindShove.map(id=>[nodes[id].actor+' 跟注',rate(id,'C')]),
      ...blindRaise.map(id=>[nodes[id].actor+' 推',rate(id,'RAI')])],
      '大盲先決定。這裡輪到 UTG+1 的兩列，都假設大盲已經棄牌。後兩列也沒把 UTG+1 的平跟算進去。',['call','call','jam','jam'])},
    {title:'先不換小盲的打法，兩個位置各要補多少？',paragraphs:[
      '小盲已經全下，底池有 31.2bb。大盲補 24bb，如果其他人都棄牌，最後的底池是 55.2bb，需要約 43.48% 的 equity。',
      '換成大盲棄牌，UTG+1 補 22.9bb。如果 CO 也棄牌，最後的底池是 54.1bb，需要約 42.33%。這兩個價格都先假設只要贏小盲。',
    ],chart:chart('輪到自己，從這一刻起還要再投入多少？',()=>blindShove.map((id,i)=>[nodes[id].actor,i?22.9:24]),
      'UTG+1 比大盲少補 1.1bb。更重要的是，UTG+1 跟完只剩 CO 能參與，大盲跟完還有兩家。','call','bb')},
    {title:'從 AJs 往上、往下各找一手',paragraphs:[
      '先看 AJs，在大盲棄牌，UTG+1 跟注。把 J 換成 Q，連不同花的 AQ 都能在兩個位置跟。把 AJs 換成 KQs，兩個位置又都棄牌。',
      '所以「小盲全下，前位跟得比較寬」還不夠精確。換位置後，這四手裡只有 AJs 真的換了動作。',
    ],chart:chart('小盲全下 25bb，四手牌各有多常跟？',()=>positions(blindShove,(id,h)=>rate(id,'C',h)),
      '前位指 UTG+1，後面還有原本平跟的 CO。AQo 和 AQs 都能跟，KQs 在兩個位置都棄牌。','call')},
    {title:'兩邊都跟，跟注的價值也可能差很多',paragraphs:[
      '大盲的 AQo 跟注只比棄牌多約 0.19bb。換成 UTG+1，優勢超過 2bb。AQs 在大盲就已經能多拿約 2bb，回到 UTG+1 更接近 4bb。',
      'KQs 往前移，也從少約 1.72bb 變成少約 0.34bb，仍然不值得跟。這些是每手牌在當下跟注和棄牌的 EV 差，已經扣掉該手原解的棄牌 EV。',
    ],chart:chart('跟注小盲全下，比棄牌多多少 EV？',()=>positions(blindShove,call),
      'AJs 從負的 0.62bb 到正的 1.02bb。AQo 在大盲雖然跟，已經比 AQs 更靠近棄牌那一側。',null,'bb')},
    {title:'AJs 明明有 45% 以上的 equity，大盲怎麼還要棄？',paragraphs:[
      '單獨看小盲的全下範圍，裡面有 ATs、A9s，這些牌是 AJs 願意跟的理由。但 UTG+1 開池以後還能拿 AQ、AK 和大對子跟進來。被這些牌再跟，原本領先 AT 的那一部分就不夠看了。',
      '拿 AQo 的時候，另外少了一些對手的 AQ、QQ。同時能主導小盲不少 AJ，碰到 AK 還是一樣危險。換成 AQs，再多了一條做成同花的路。',
    ],chart:chart('只算大盲和小盲的兩家手牌，三手 Ax 對全下範圍的 equity',()=>suited.slice(0,3).map(h=>
      [h,percent(versus(sbSqueeze,h,'RAI').eq)]),
      '扣掉大盲拿到的牌，沒有納入其餘玩家的棄牌或跟注。AJs 雖然超過單挑門檻，真正面對兩家還能跟的牌局，跟注仍然虧損。','call')},
    {title:'把小盲全下換成 7.1bb，誰會自己推？',paragraphs:[
      '大盲看到 7.1bb，這組解只給棄牌和直接推兩個選項。剛才跟不了 25bb 的 AJs，現在有約四成願意推。大盲全下有機會打掉小盲拿來加注的牌。',
      '同一時間，剛才能跟注全下的 AQo，大盲只剩約 15% 會推。兩手的全下 EV 都很接近棄牌，也都略低一點。這種混合可能受到收斂誤差影響，實戰不用刻意維持 42% 和 15% 的落差。',
    ],chart:chart('小盲加到 7.1bb，大盲和 UTG+1 各有多常推到 25bb？',()=>positions(blindRaise,(id,h)=>rate(id,'RAI',h)),
      'UTG+1 的 AJs 約 97% 全下，AQo 約 94%。最值得多看一眼的是 KQs，在大盲不推，換回 UTG+1 卻推了約三分之一。','jam')},
    {title:'KQs 沒推的部分，全部棄掉了嗎？',paragraphs:[
      '這次 UTG+1 已經先投入 2.1bb，跟到 7.1bb 還要 5bb。原本平跟的 CO 沒表態，但如果 CO 棄牌，UTG+1 翻後對小盲有位置。',
      'KQs 還有同花和順子的機會。小盲加到 7.1bb 的牌裡，也留著一些 KJs、KTs、K9s 和 Q9s。跟注讓這些被主導的牌繼續打，配到 K 或 Q 有機會向較弱的頂對拿價值。',
    ],chart:chart('UTG+1 拿 KQs，面對小盲 7.1bb，跟注和全下怎麼分？',()=>[
      ['跟注',rate(early,'C','KQs')],['全下',rate(early,'RAI','KQs')]],
      'UTG+1 的 KQs 跟注約 64%，其他直接推。剛才面對小盲直接推 25bb，這手牌卻會棄掉。',['call','jam'])},
    {title:'平跟的價值，有沒有高到值得保留？',paragraphs:[
      '拿 KQs 跟到 7.1bb，和直接推，兩邊都比棄牌多約四分之一個大盲。跟注略高，差距只有約 0.015bb。若只看 64% 跟注，很容易高估兩個選項的差距。',
      '這也提醒我們，UTG+1 的 KQs 面對全下會棄，不等於面對 7.1bb 也得放棄。能不能平跟保留較弱的牌，和自己全下能不能讓對手棄牌，兩個理由可以同時存在。',
    ],chart:chart('UTG+1 的 KQs，兩個行動相對棄牌各多多少 EV？',()=>[
      ['跟注',call(early,'KQs')],['全下',gap(early,'KQs','RAI','F')]],
      '差距很小，兩個行動都有價值。這是前面已經開池，還有平跟選項的 UTG+1。',null,'bb')},
    {title:'再換回口袋對，TT 怎麼比 99 更常跟？',paragraphs:[
      '小盲同樣加到 7.1bb，UTG+1 拿 99 約 85% 直接推。換成 TT，反而降到約 66%。再往上到 JJ，又幾乎全部推。',
      '只看這三格，很容易替 TT 編一個特別想慢打的理由。但有一個更快的檢查方法。先看不照最高頻動作打，到底少了多少 EV。',
    ],chart:chart('UTG+1 面對小盲 7.1bb，三手對子的全下頻率',()=>['99','TT','JJ'].map(h=>[h,rate(early,'RAI',h)]),
      'TT 的平跟有約三分之一，的確比另外兩手多。這還不能告訴你有多需要照著混合。','jam')},
    {title:'三手牌全下和平跟的 EV 差都不到 0.02bb',paragraphs:[
      '看全下相對平跟的 EV，三手差距都不到 0.02bb。全下頻率最高的是 JJ。若看全下比平跟多賺多少，99 有 0.017bb，略高於 JJ 的 0.015bb。',
      '更適合拿來練的差別，是 AJs 在大盲跟不下去、輪回 UTG+1 卻能跟小盲的全下。這類把負 EV 改成正 EV 的決定，遠比刻意少推幾次 TT 重要。',
    ],chart:chart('UTG+1 直接推，比平跟到 7.1bb 多多少 EV？',()=>['99','TT','JJ'].map(h=>
      [h,gap(early,h,'RAI','C')]),'幾個選項的 EV 很接近時，微小的差異可能來自收斂誤差。這裡先記三手都能繼續，再考慮跟或推。',null,'bb')},
  ],
  rule:'同一手牌，坐在大盲第一次面對加注，和自己開池後遇到 squeeze，還要補多少、誰能再跟進、有沒有平跟這個選項，都可能不一樣。先把這三件事分開。',
  transfer:'UTG+1 拿 KQs，小盲推 25bb 和加到 7.1bb，哪一種情況下會全部棄牌？',
  resolution:'小盲直接推 25bb，UTG+1 拿 KQs 每次都棄牌。小盲加到 7.1bb，UTG+1 卻從不棄牌，跟注又比全下多。只記得對手是小盲，還不足以決定 KQs 怎麼打。',
};

const openings=[paid[3],blindShove[1],'sq25-BB-RAI-UTG'];
const openNames=['CO 推','小盲推','大盲推'];
const shovers=openings.map(k=>nodes[k].parent);
const lowerPairs=['88','77','66','55','44','33','22'];
const openRows=read=>openings.map((k,i)=>[openNames[i],read(k,i)]);
const facing=(i,h='99')=>versus(shovers[i],h,'RAI');
const price=22.9;
const alone=(k,i,h)=>round((nodes[k].pot+price)*facing(i,h).eq-price);

const nines={
  id:'squeeze-quarter-nines',title:'開池拿 99，同樣跟到 25bb，為什麼最怕大盲推？',
  tags:[...tags,'UTG','88','99','TT'],focus:'99',holding:'9s9d',
  nodeIds:[openings[2],...openings.slice(0,2),...shovers],
  intro:'八人桌，25bb 對稱碼量。你在 UTG 拿 9♠️9🔷 開到 2.1bb，HJ 平跟，大盲推 25bb。看起來你只需要四成多的權益，99 對上兩張大牌還常常領先。這裡要每次都跟嗎？',
  question:'換成你在 UTG+1 開池，HJ 平跟、CO 推，或是 CO 平跟、小盲推。輪到你都要再補 22.9bb，這三次跟注有什麼不同？',
  feedback:'先比較三個底池各有多大，再把對手的全下範圍放進去。最後回頭看，為什麼只用單挑算出來的結果，總是高估這手 99。',
  sections:[
    {title:'三次都是你先決定，身後還有一家',paragraphs:[
      '先把行動順序固定下來。三桌都是一家開池、一家平跟、第三家直接推。有人推以後，接下來一路棄牌，行動回到開池者。你跟完，原本平跟的那一家還沒決定。',
      'CO 推，UTG+1 拿 99 每次跟。小盲推，UTG+1 也每次跟。大盲推，UTG 卻只跟約七成。這裡連開池和平跟的位置都有變，先找出哪一部分光靠算底池就能解釋。'
    ],chart:chart('開池者拿 99，面對三種 squeeze 全下有多常跟注？',
      ()=>openRows(k=>rate(k,'C','99')),
      'CO 推和大盲推的兩桌，原本平跟的都是 HJ。小盲推那桌，平跟的是 CO。','call')},
    {title:'大盲推 25bb，那 1bb 已經算在裡面了',paragraphs:[
      'CO 推時，兩家各放了 2.1bb，CO 放 25bb，還有小盲 0.5bb、大盲 1bb 和全桌 1bb 前注。現在有 31.7bb。你再跟 22.9bb，如果 HJ 棄牌，就用 22.9 除以 54.6，打平要 41.94%。',
      '小盲推，原本的 0.5bb 算在他的 25bb 裡。大盲推，同理要少算 1bb。你自己出一樣的錢，能贏的底池卻變成 54.1bb 和 53.6bb。'
    ],chart:chart('先假設最後一家棄牌，單挑打平需要多少權益？',
      ()=>openRows(k=>percent(price/(nodes[k].pot+price))),
      '從 CO 推換成大盲推，門檻提高了約 0.78%。接著看 99 對上這兩個範圍的權益相差多少。')},
    {title:'如果你有選擇，會希望誰推？',paragraphs:[
      '把手上的兩張 9 扣掉，再按每手牌剩下的組數和全下頻率加權。99 對 CO 的全下範圍有 45.22% 權益，對大盲有 44.29%。大盲那桌既要更高的權益，自己能分回來的比例又比較低。',
      '小盲那桌的底池只排第二，99 卻能分到約 48.5%。想知道這 3% 到 4% 的權益差從哪裡來，先找 99 最想遇到和最不想遇到的牌。'
    ],chart:chart('只對上全下的那一家，99 估計的攤牌權益',
      ()=>openRows((_,i)=>percent(facing(i).eq)),
      '這次只扣你手上的牌。其他人已經棄牌或有人先平跟透露的資訊，還沒有算進來。')},
    {title:'同樣拿 99，哪一家還會用 88 推？',paragraphs:[
      '先看大盲。扣牌後，他約 48.27 組全下牌裡，TT 以上占了 29.11%，88 以下的口袋對一組都沒有。CO 的全下範圍裡，TT 以上約占四分之一，88 以下也幾乎看不到。',
      '小盲卻會拿 88 推 89%，換算就有 5.34 組。99 對 AK 的時候，還要擔心對手中 A 或 K。對 88 的時候，對手一張比 9 大的牌都沒有，通常得中另一張 8 或靠順子、同花等牌型逆轉。'
    ],chart:chart('每 100 組全下牌裡，較大的口袋對和較小的口袋對各占多少？',
      ()=>openings.flatMap((_,i)=>[['TT 以上',[...large,'TT']],['88 以下',lowerPairs]].map(([label,pairs])=>
        [openNames[i]+' · '+label,shareOf(facing(i),pairs)])),
      '分母是各家扣掉兩張 9 之後的全下組數。剩下那一組 99 不算在任一邊。')},
    {title:'把較小的口袋對拿掉，差距還剩多少？',paragraphs:[
      '假設三家都不再用 88 以下的口袋對推，其餘每一手牌的全下頻率維持原樣。這樣小盲的全下範圍就少了約 6.7%。要重算權益，分母也要減去這些組合。',
      '99 對小盲的權益從 48.50% 降到 46.09%，對 CO 則只從 45.22% 降到 45.06%。這次已經能解釋大半差距，還沒解釋完的部分，才需要再比較 TT 以上的比例，以及像 A5s 這種只有一張牌比 9 大的組合。'
    ],chart:chart('只移除 88 以下的口袋對，99 還有多少單挑權益？',
      ()=>openRows((_,i)=>equityWithout(facing(i),lowerPairs)),
      '這是改範圍的練習。沒有讓對手把原本拿 88 推的次數改分給其他手牌。')},
    {title:'兩種差距加起來，值幾個大盲？',paragraphs:[
      '回到原本的全下範圍。CO 推，你估計能分到 54.6bb 的 45.22%，扣掉還得再放的 22.9bb，跟注多賺約 1.79bb。換成大盲推，就只剩約 0.84bb。',
      '可以分兩步看這 0.95bb。如果只把底池縮到 53.6bb，權益維持 45.22%，少掉的 1bb 裡原本有約 0.45bb 是你的。再把權益降到 44.29%，又少拿約 0.50bb。'
    ],chart:chart('假設你只和推的那一家攤牌，99 跟注比棄牌多賺多少？',
      ()=>openRows((k,i)=>alone(k,i,'99')),
      '這裡用未四捨五入的權益計算。用畫面上的兩位小數重算，最後一位可能有點差距。','call','bb')},
    {title:'那為什麼大盲推，原解只跟七成？',paragraphs:[
      '回到 UTG 的原解。拿 99 跟注的 EV 是 0.023bb，棄牌是 0.015bb。這裡要比較同一個決定的兩個動作，相減只多了 0.008bb。這麼小的差距要考慮收斂誤差。',
      '剛才算到的 0.84bb 靠了兩個假設。我們把 HJ 的 2.1bb 留在底池，卻沒讓他拿 AA 或 KK 一起跟到底。還有，另外五家會棄哪些牌，以及 HJ 第一輪會拿什麼平跟，也會影響剩下的牌。兩部分都會改變結果。'
    ],chart:chart('回到原解，開池者拿 99 跟注比棄牌多賺多少？',
      ()=>openRows(k=>call(k,'99')),
      '三桌都低於剛才的單挑估計。兩張圖的差距還不能全部算成 HJ 或 CO 再跟注的影響。','call','bb')},
    {title:'回到小盲推的那一桌，88 也能跟嗎？',paragraphs:[
      '小盲推的牌裡面有很多 88，這點對 99 很有利。自己換成 88，對方的 88 卻從六組剩一組。就算碰到那一組，兩家的單挑權益各半。大多數時候平分，偶爾會因為花色分出勝負。',
      '結果你在 UTG+1 拿 88，原解只跟 2%。換回 99 或 TT 都每次跟。看到對手會拿較小的口袋對全下，最有用的是先認出他常推到哪一對，再看自己比那一對大、跟它一樣大，還是比它小。'
    ],chart:chart('小盲全下，UTG+1 的三手口袋對跟注比棄牌多賺多少？',
      ()=>['88','99','TT'].map(h=>[h,call(openings[1],h)]),
      '88 的兩個動作只差約 0.01bb。跟注明顯開始賺錢的地方是 99。','call','bb')}
  ],
  transfer:'如果對手很少拿 88 或更小的口袋對推，還能照原解把小盲當成最容易跟的那一桌嗎？',
  resolution:'單挑試算中，小盲推的那桌仍排第一，99 卻少了約 2.41% 的權益。要決定邊緣牌還能不能跟，得看小盲其他牌怎麼變，以及身後 CO 會不會再跟。',
  rule:'面對全下，先扣掉已經算進全下金額的盲注，算自己要補多少。再找對方願意推的口袋對下限，最後確認還有誰能跟注。'
};

const facingSeven=smaller[3];
const [headsUp,threeWay,backJam]=['F','C','RAI'].map(a=>facingSeven+'-'+a);
const earlierCalls=()=>versus(facingSeven,'99','C');
const flatNames=['AQo','AJs','AA','JJ','KTs','66','KQs','88','99','TT'];
const twiceRows=(hands,read)=>hands.flatMap(h=>[
  [h+' 前位棄牌',read(headsUp,h)],[h+' 前位跟注',read(threeWay,h)]
]);

const twice={
  id:'squeeze-quarter-twice',title:'HJ 平跟 99，CO 加到 7.1bb。前位多跟一家，為什麼更難打？',
  tags:[...tags,'99','AA','KQs','TT'],focus:'99',holding:'9s9d',
  nodeIds:[threeWay,headsUp,backJam,facingSeven,squeeze],
  intro:'25bb 對稱碼量。UTG+1 開到 2.1bb，你在 HJ 拿 9♠️9🔷 跟注。CO squeeze 到 7.1bb，BTN 和兩個盲位都棄牌。輪回 UTG+1，他沒有推，就只跟了 5bb。',
  question:'現在底池多了 5bb，你跟注的價格變好。如果想直接推，讓兩家棄牌能拿到的籌碼也變多。那 99 會更想跟，還是更想推？',
  feedback:'先想一手自己拿到時很願意看到對手多放這 5bb 的牌，例如 AA。再想一手最怕兩個人都跟進來的牌。99 比較像哪一種？',
  sections:[
    {title:'先確認這 5bb 從哪裡來',paragraphs:[
      'UTG+1 原本開池，現在面對 CO 的 7.1bb。他大約四次有三次棄牌。剩下的牌絕大多數會直接推，只有原開池範圍的 1.42% 會平跟。',
      '所以這裡有兩個不同的練習。平常最常碰到的是前位棄牌，自己跟 CO 單挑。今天把比較少見的平跟也放進來，剛好能看出前面的人多放 5bb，會怎麼改變你的決定。'
    ],chart:chart('CO 加到 7.1bb，UTG+1 怎麼回應？',
      ()=>[['棄牌','F'],['跟注','C'],['全下','RAI']].map(([label,c])=>[label,rate(facingSeven,c)]),
      '1.42% 是輪到 UTG+1 時的跟注頻率。平常遇到的對手如果很常跟，後面要重新檢查他多跟了哪些牌。')},
    {title:'多一個人跟，需要的權益少了多少？',paragraphs:[
      '前位棄牌，輪到你時底池有 13.8bb。前位跟注，底池變成 18.8bb。你在兩桌都補 5bb 就可以看翻牌，也都確定沒人能再加注。',
      '假設後面一路過牌，第一桌要分回 5 ÷ 18.8，第二桌只要分回 5 ÷ 23.8。兩個門檻差了約 5.6%。',
      '但現在還有 17.9bb 可以打。假設翻牌是 K、7、2，單挑時 CO 下注，你拿 99 還能跟幾次？換成前位也跟了 CO 的下注，你的 99 還有多常領先兩家？'
    ],chart:chart('跟到 7.1bb，假設不再下注，打平需要多少權益？',
      ()=>[headsUp,threeWay].map((k,i)=>[i?'前位跟注':'前位棄牌',percent(5/(nodes[k].pot+5))]),
      '這張圖算的是你需要分回多少。至於你能分回多少，還得看前位跟進來的牌。')},
    {title:'99 從大部分全下，變成大部分跟注',paragraphs:[
      '前位棄牌，你手上的 99 大約有 85% 直接推。前位跟注之後，這個比例只剩 6% 左右。現在最常做的是跟注，另外約有四分之一會棄牌。',
      '如果單看底池裡多了 5bb，會很想多推幾次。這個推論漏了兩件事。你現在需要兩家都棄牌，才可以不攤牌拿下底池。而且兩家裡面已經有一家願意跟 7.1bb。'
    ],chart:chart('HJ 拿 99，前位的動作怎麼影響跟注和全下？',
      ()=>[headsUp,threeWay].flatMap((k,i)=>['C','RAI'].map(c=>[
        (i?'前位跟、':'前位棄、')+(c==='C'?'HJ 跟':'HJ 推'),rate(k,c,'99')])),
      '同一桌的兩列都以 HJ 拿到 99 為分母。剩下的比例是棄牌。',['call','jam','call','jam'])},
    {title:'前位沒有推，還會有 AA 嗎？',paragraphs:[
      'UTG+1 的 KK、QQ、AK 都選擇直接推。光看到這幾手，容易以為他平跟時只剩比較弱的牌。再往上一格看 AA，六組裡有 8% 會跟，換算下來是 0.48 組。',
      '0.48 組聽起來很少。但扣掉你手上的兩張 9，UTG+1 整個平跟範圍加起來也只剩約 3.52 組。其中 AA 甚至比 JJ 的 0.45 組還多。',
      '同樣看 99，原本六組只剩一組能同時出現在對手手上。這一組再乘上 7% 的跟注頻率，實際只占 0.07 組。'
    ],chart:chart('你拿 99，UTG+1 平跟 7.1bb 的範圍還有多少組？',
      ()=>flatNames.map(h=>[h,weight(earlierCalls(),[h])]),
      '先按 UTG+1 開池、面對加注再平跟的頻率加權，再扣掉兩張 9。這裡只看他一家的範圍。',null,' 組')},
    {title:'最常碰到的 AQo，正好是你想打掉的牌',paragraphs:[
      '把前位的平跟範圍分成幾類。超過六成是兩張都比 9 大的非口袋對，最多的是 AQo。如果只跟注，翻牌只要來一張 A 或 Q，對手就有機會反超。讓這些牌棄牌，當然有價值。',
      '可是 AA 和 JJ 加起來也占了約四分之一。你推，兩張高牌有機會棄牌，最大的口袋對卻很可能繼續。就算前位真的棄掉 AQo，你也還要過 CO 這一關。這就是為什麼多一家平跟，不能直接把前位那 5bb 全算成自己推的好處。'
    ],chart:chart('手上是 99，前位平跟範圍裡各類牌占多少？',
      ()=>[['兩張高牌',['AQo','AJs','KTs','KQs']],['AA、JJ',['AA','JJ']],['TT',['TT']],['99、88、66',['99','88','66']]].map(([label,group])=>[label,shareOf(earlierCalls(),group)]),
      '這張圖還沒假設對方會跟你的全下。想估計被跟注時的權益，必須再篩一次。')},
    {title:'有 85% 會推，就代表跟注很差嗎？',paragraphs:[
      '回到前位棄牌那桌。99 跟注比棄牌多賺 0.908bb，直接推多賺 0.910bb。兩個動作只差 0.002bb。看到 85% 的全下頻率，實戰最需要記住的是這手牌不該棄掉。',
      '前位跟注之後，兩個動作一起變差。跟注仍比棄牌多 0.111bb，直接推已經略低於棄牌。這條線出現得少，三個動作又都有頻率，EV 沒有完全一致可能跟解算收斂有關。這裡只取調整方向。'
    ],chart:chart('同樣拿 99，跟注或全下比棄牌多賺多少？',
      ()=>[headsUp,threeWay].flatMap((k,i)=>['C','RAI'].map(c=>[
        (i?'前位跟、':'前位棄、')+(c==='C'?'HJ 跟':'HJ 推'),gap(k,'99',c,'F')])),
      '按同一個決策的棄牌 EV 計算。前位多跟一家，跟注少賺 0.797bb，直接推少賺 0.917bb。',['call','jam','call','jam'],'bb')},
    {title:'換成 KQs、88，還能跟嗎？',paragraphs:[
      '拿 KQs 時，最先要檢查的是前位剩下多少手牌會讓你中了頂對，踢腳卻輸掉。你拿走一張 Q，仍會碰到 AQo。CO 還可以有 AK、AQ。三家一起看翻牌，中 K 或 Q 想繼續拿價值，得同時考慮兩個範圍。',
      '88 不怕踢腳，卻很常遇到翻牌有高牌，或者本來就落後其中一家的口袋對。原解前位棄牌時兩手都不棄。前位跟注之後，KQs 全部棄牌，88 也有約 92% 棄牌。99 還能繼續的那一小段優勢，換成 88 已經幾乎沒有了。'
    ],chart:chart('底池變大，這三手跟注比棄牌多賺多少？',
      ()=>twiceRows(['KQs','88','99'],call),
      '前位跟注的那桌，88 跟注和棄牌只差 0.001bb。遇到喜歡平跟強牌的對手，先檢查這些接近打平的牌。','call','bb')},
    {title:'如果多出來的是價值，哪一手最喜歡？',paragraphs:[
      '換成 AA。原本前位棄牌，直接推和平跟也只差 0.003bb。你跟注，CO 有機會拿比較弱的牌繼續下注。你直接推，CO 有一部分牌現在就會跟。',
      '前位已經跟了 7.1bb，AA 推比跟注多賺約 0.6bb。現在有兩個人可能拿比較弱的牌跟注全下。即使兩家都棄牌，也能直接拿到多出來的 5bb。決定要不要全下，關鍵在於對手願意把剩下的籌碼打進來時，自己還有多常領先。'
    ],chart:chart('同一手牌，全下比跟注多多少 EV？',
      ()=>twiceRows(['AA','TT','99'],(k,h)=>gap(k,h,'RAI','C')),
      '每兩列比較一手牌。AA 更願意直接推，TT 和 99 都更傾向保留平跟。',null,'bb')},
    {title:'UTG+1 直接推，輪到你要先看誰？',paragraphs:[
      '前位真正最常用來繼續的動作是全下。你還要跟 22.9bb，CO 雖然只放了 7.1bb，卻還沒做最後的決定。這時你已經沒有辦法靠加注讓前位棄牌。',
      '99 跟注比棄牌少了 3.207bb，TT 只少約 0.02bb，JJ 已經多賺 2bb 以上。注意看，99 到 TT 就差了 3bb 以上。把前位的全下範圍展開，有他拿來推的 99。換成 TT，你開始能贏這些 99，對方原本六組 TT 也只剩一組，而且這一組跟你平分底池的機會很高。'
    ],chart:chart('前位推 25bb，HJ 跟注和棄牌差多少？',
      ()=>['JJ','TT','99'].map(h=>[h,call(backJam,h)]),
      'TT 約有 19% 跟注，EV 很接近。99 和 JJ 各自在界線的一邊，原解一手全棄、一手全跟。','call','bb')}
  ],
  transfer:'對手平跟 7.1bb 的次數比原解多很多，手上的 99 就能多推嗎？',
  resolution:'如果多出來的是願意補 5bb、卻不願意跟到 25bb 的兩張高牌，推 99 更有機會打掉這些牌。若他習慣把 KK、QQ 也留在平跟範圍，推了被跟的情況就更差。兩種人看起來都愛跟注，要觀察的是他們跟完第一手加注後怎麼打。',
  rule:'前面多一家跟注，先算自己便宜多少，再確認對手有哪些強牌會留在平跟範圍。比較全下和跟注時，還得把原本加注的人算進去。'
};

const cutoffFlat=nodes[sbSqueeze].parent;
const [sbAlone,sbTwo,sbRejam]=['F','C','RAI'].map(a=>early+'-'+a);
const premiums=['AA','KK','QQ','JJ'];
const premiumRows=f=>premiums.map(h=>[h,f(h)]);

const aces={
  id:'squeeze-quarter-aces',title:'小盲加到 7.1bb，CO 的 AA 怎麼從每次平跟變成每次都推？',
  tags:[...tags,'AA','KK','QQ','JJ','慢打'],focus:'AA',holding:'AsAd',
  nodeIds:[sbAlone,sbTwo,sbRejam,cutoffFlat,sbSqueeze,early],
  intro:'25bb 對稱碼量。UTG+1 開到 2.1bb，你在 CO 拿 A♠️A🔷，決定先平跟。BTN 棄牌，小盲 squeeze 到 7.1bb，大盲棄牌。接下來，前位如果棄牌，你還會再跟一次嗎？',
  question:'同樣是 AA，前位棄牌和前位跟注，哪一桌更適合繼續慢打？再把手牌換成 KK，答案還會一樣嗎？',
  feedback:'第一次平跟是為了保留後面幾家進來的機會。第二次平跟，已經沒有人可以再加注了。能不能等到翻牌，再向更弱的牌收費，才是這次要考慮的問題。',
  sections:[
    {title:'先從第一次平跟說起，這裡真的有 AA 嗎？',paragraphs:[
      'UTG+1 開池，輪到 CO 時還有三家沒行動。拿 AA 平跟，BTN 跟兩個盲位都還可以用原本打算拿來 squeeze 的牌加注。這桌 AA 有 82% 平跟，剩下的 18% 加到 6.3bb。',
      'AA 平跟和加到 6.3bb，EV 分別是 11.058bb 和 11.057bb，幾乎一樣。這裡最有用的資訊是 AA 會留在平跟範圍，而且比 KK 多很多。',
      '再往下看，TT 有 96% 直接全下，剩下 4% 加到 6.3bb。等小盲 squeeze 後再找 CO 的 TT，就會發現這一格是空的。它在前一步已經做完決定了。'
    ],chart:chart('UTG+1 開到 2.1bb，CO 拿口袋對有多常平跟？',
      ()=>[...premiums,'TT','99'].map(h=>[h,rate(cutoffFlat,'C',h)]),
      'TT 這格的平跟頻率為零。不代表這手牌太弱，也不能把它當成面對 7.1bb 全部棄牌。','call')},
    {title:'前位棄牌，誰可以再跟一次？',paragraphs:[
      '小盲加到 7.1bb，現在只剩你們兩家。你再跟 5bb，底池就有 18.3bb，身後還有 17.9bb。翻牌後你有位置，要打光只需要一個底池大小的下注。',
      'AA 在這裡每次都平跟，KK 每次都推。再往下看，QQ 又有將近九成平跟。光用牌力從大排到小，沒辦法解釋 KK 怎麼會單獨跑出來。'
    ],chart:chart('前位棄牌，已經平跟過一次的口袋對有多常推 25bb？',
      ()=>premiumRows(h=>rate(sbAlone,'RAI',h)),
      '這次只看第一次有平跟的那些組合。例如 AA 原本六組，有 4.92 組會走到這一步。','jam')},
    {title:'拿 KK 最在意的那張 A，拿 AA 就不怕了',paragraphs:[
      '小盲這次加到 7.1bb，裡面有 AJo、ATo、A8s。拿 KK 直接推，如果能打掉 AJo，對手就少了靠剩下三張 A 反超的機會。就算翻牌的 A 沒有幫到對手，想再向比較小的口袋對拿價值也會變得困難。',
      '換成 AA，你自己拿走兩張 A，小盲的 AJo 從約 4.2 組降到 2.1 組。剩下的 AJo 翻到 A，反而很有機會再跟注你。這時就比較願意把它留在底池。',
      '另一個差別是小盲自己拿 AA 的機會。拿 KK 時，小盲加到 7.1bb 的範圍裡有將近四分之一是 AA。拿 AA 時，他最多剩一組 AA。'
    ],chart:chart('扣掉 CO 的兩張牌，小盲加到 7.1bb 的範圍裡有多少 AA？',
      ()=>premiumRows(h=>shareOf(versus(sbSqueeze,h,'R7.1'),['AA'])),
      '每一列都先扣掉你手上的牌，再除以小盲剩餘的加注組數。這裡還沒算他會拿哪些牌跟注全下。')},
    {title:'QQ 碰到更多高牌，為什麼沒跟著 KK 推？',paragraphs:[
      'QQ 面對的問題比 KK 多一個。你推，希望打掉 AJo 或 KTs，但小盲也有六組 AA 和約四組 KK。你改拿 KK，小盲原本六種 KK 的花色搭配只剩一種。乘上加到 7.1bb 的頻率，從 3.96 組減到 0.66 組，這些 KK 還跟你一樣大。',
      '看 EV 就比較好理解了。KK 全下比平跟多 0.159bb。QQ 平跟只比全下多 0.008bb，JJ 則是全下多 0.007bb。後兩手都混合，沒有必要把 QQ 當成一手不該推的牌。'
    ],chart:chart('前位棄牌，CO 推 25bb 比跟到 7.1bb 多多少 EV？',
      ()=>premiumRows(h=>gap(sbAlone,h,'RAI','C')),
      'AA 平跟多賺 0.192bb，KK 推多賺 0.159bb。這兩手的差距比較值得先記。',null,'bb')},
    {title:'前位也跟到 7.1bb，四手牌現在怎麼打？',paragraphs:[
      '只改一件事。UTG+1 剛才棄牌，現在改成跟注。輪到你的時候底池從 13.3bb 增加到 18.3bb。你跟注只要再放 5bb，三家就能看翻牌。結果 AA、KK、QQ、JJ 現在全部推。',
      '把兩手牌放在一起看。HJ 平跟 99、CO squeeze 到 7.1bb 時，UTG+1 多跟 5bb，HJ 推回去的好處反而變少。這次換成 CO 平跟 AA、小盲 squeeze。兩家都棄牌，CO 一樣多賺 5bb。有人跟注，AA 也很樂意打更大的底池。'
    ],chart:chart('UTG+1 跟到 7.1bb，CO 拿四手口袋對的全下頻率',
      ()=>premiumRows(h=>rate(sbTwo,'RAI',h)),
      '99 和 AA 兩手牌連位置都變了。要單獨看 UTG+1 多跟 5bb 的影響，固定 CO 平跟、小盲加注，對照 UTG+1 棄牌時 CO 的全下頻率。','jam')},
    {title:'前位也可能拿 AA，為什麼還能推到 JJ？',paragraphs:[
      'UTG+1 面對小盲的 7.1bb，整體約 5.82% 平跟。AA 有 49% 跟注，換算下來約 2.94 組。你拿 QQ 或 JJ，都不會擋掉對手的 AA。',
      '可是他也可能拿 TT、99、88、KQs、AJo。拿 JJ 推，有機會向比較小的口袋對拿價值，也能讓有機會反超的高牌棄牌。真正要算的是有人跟的時候，自己贏回來多少，再加上兩家都棄牌時能拿到的 18.3bb。',
      '要特別留意，你拿 JJ 時，小盲和 UTG+1 的範圍裡各有兩成左右的 AA，不能直接相加。兩家拿到的牌不能重複，其中一家有 AA，另一家最多就只剩一組。'
    ],chart:chart('已知 CO 的牌，UTG+1 平跟 7.1bb 的範圍裡有多少 AA？',
      ()=>premiumRows(h=>shareOf(versus(early,h,'C'),['AA'])),
      '第三張圖看小盲，這張圖只看 UTG+1。兩張圖各自移除你的底牌，沒有同時計算另外兩家的配牌。')},
    {title:'哪手牌最不值得再看一張翻牌？',paragraphs:[
      '如果只跟注，三家底池 23.3bb，身後各 17.9bb。拿 KK、QQ 或 JJ，在小牌面通常仍得考慮把剩下的籌碼打光。遇到高牌，想繼續向較弱的口袋對收費又變難。',
      '直接把兩種選擇的 EV 相減。KK 全下比跟注多賺 1.04bb，QQ 約 0.93bb，JJ 約 0.77bb。AA 即使不太需要保護，現在也多賺約 0.69bb。前位多跟進來之後，等翻牌才加注的好處已經小很多。'
    ],chart:chart('UTG+1 跟注後，CO 全下比跟注多多少 EV？',
      ()=>premiumRows(h=>gap(sbTwo,h,'RAI','C')),
      '剛才 AA、QQ 比較常平跟，現在四手牌推都至少多賺 0.69bb。這比背下 QQ 原本要平跟幾成有用得多。',null,'bb')},
    {title:'如果 UTG+1 先推了，還能跟到哪一對？',paragraphs:[
      '你還要跟 22.9bb，小盲仍然能跟。原本就打算和兩家打光的 AA、KK 很容易決定。接著往下看，QQ 和 JJ 也每次跟。99 跟注卻比棄牌少了 1.514bb。',
      '這兩手之間正好還有 TT。想找跟注下限時，很容易習慣性補一手 TT 進來。回頭看第一張圖，這桌 CO 從來不會先平跟 TT。因此就這條行動線來說，JJ 已經是實際能看到的最後一手跟注口袋對。'
    ],chart:chart('UTG+1 推回 25bb，CO 跟注比棄牌多賺多少？',
      ()=>[...premiums,'99'].map(h=>[h,call(sbRejam,h)]),
      'TT 沒有走到這一步，無法用這張圖推算它跟注全下的 EV。','call','bb')}
  ],
  transfer:'實戰遇到一個小盲，他拿 AA、KK 幾乎都直接推，還能照這裡的數字打嗎？',
  resolution:'他加到 7.1bb 的範圍會少掉許多最強的牌。先看他留下哪些牌願意跟你推。如果連 JJ、TT 都改成直接推，只拿一些高牌加到 7.1bb，AA 平跟留住這些高牌就更值得考慮。',
  rule:'決定要不要慢打，先數後面還有幾家能再加注。等他們都行動過，再看剩下的籌碼，和哪些更弱的牌現在願意跟注全下。'
};

export const afterQuarter=[behind,swap,sbFlat,nines,twice,aces];
