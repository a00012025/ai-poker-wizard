import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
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
      'BTN 要拿 25bb 爭 56.7bb。小盲換成拿 24.5bb 爭 56.2bb。兩者需要的 equity 只差約半個百分點。',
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
      '回頭看 BTN。TT 的跟注 EV 比 99 多了約 4.08bb。一般只想到 TT 多贏一種口袋對子，但這裡恰好是 CO 特別常推的兩手牌。',
      '先看兩個極端。99 有 95% 全下，TT 約 88%。再往上，AA、KK 完全不推。CO 的全下範圍在 99、TT 這一段特別集中。',
    ],chart:chart('UTG+1 開池、HJ 平跟，CO 拿各種口袋對子直接全下的比例',()=>['TT','99','KK','AA'].map(h=>
      [h,rate(squeeze,'RAI',h)]),
      '每一列是拿到那手牌後有多常全下，不是它占全下範圍的比例。還要扣掉 BTN 拿走的牌。','jam')},
    {title:'拿 TT 會擋到 TT，卻讓六組 99 都留著',paragraphs:[
      '你拿 TT，對手最多只能有一組 TT，99 卻還有六組。加上全下頻率，對方這兩手合計約 6.57 組，其中約 5.7 組是你大幅領先的 99。',
      '你拿 99，反過來保留六組 TT，其中約 5.25 組會推。你原本希望遇到的 99 最多只剩一組，遇到也只是一樣大的口袋對子。這就是為什麼兩邊看到的組合總數差不多，勝率卻差很多。',
    ],chart:chart('扣掉 BTN 手牌，CO 全下後還有幾組中對和大對？',()=>[middle,large].flatMap((group,i)=>
      ['TT','99'].map(h=>[h+' 看'+(i?' JJ 以上':' 99、TT'),weight(lookingAt(h,'RAI'),group)])),
      'JJ 以上兩邊都是 5.43 組。最值得分開看的，是 99 和 TT 這六組多裡面，自己究竟領先誰。','jam',' 組')},
    {title:'最後把同花的差別放回來',paragraphs:[
      'AQs 跟 AQo 都擋掉一張 A、一張 Q，但 AQs 有更多同花的機會。只對 CO 的全下範圍，兩手 equity 就差約三個百分點。這個差距讓小盲、大盲做出不同選擇。',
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
  intro:'25bb 對稱碼量。UTG+1 開到 2.1bb，HJ 跟注，CO 推 25bb。你在 BTN 拿 T♠️T🔷 每次都跟注，換成 AQs 每次都棄牌。現在只改一件事，讓 CO 加到 7.1bb。',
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
      '如果兩個尺寸裡的口袋對子分布一樣，TT 的勝率不該差這麼多。先把最容易比較的四手抽出來。99 跟 TT 大多直接推，KK 跟 AA 則全部加到 7.1bb。',
      'CO 拿 99 直接推，後面的人或原本開池的 UTG+1 拿到 AQs、KQs，就得決定要不要跟注全下。拿 AA 加到 7.1bb，即使對手只跟，翻後底池也已經很大，還有機會讓對手先全下。',
    ],chart:chart('CO 拿到這四手牌，分別有多常推 25bb 或加到 7.1bb？',()=>['99','TT','KK','AA'].flatMap(h=>
      styles.map((c,i)=>[h+(i?' 加到 7.1':' 全下'),rate(squeeze,c,h)])),
      'TT 最想遇到的 99 大多在全下裡。最怕碰到的 AA、KK 剛好都在另一邊。',['jam','raise','jam','raise','jam','raise','jam','raise'])},
    {title:'換成 BTN 拿 AQs，能擋到哪些大對子？',paragraphs:[
      '拿 TT，CO 的 AA、KK、QQ、JJ 一組都沒被擋到。把各組實際用這個尺寸的頻率算進去，面對 CO 推，只會遇到約 5.43 組 JJ 以上。換成 7.1bb，一口氣增加到約 18.57 組。',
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
      '這次 UTG+1 除了推，還能跟注。AQo 有一部分跟、一部分棄，仍有六成多直接推。看到 BTN 的 TT 棄牌，不能把同一個答案套回最初的開池者。',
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
      '大盲第一次輪到行動，手上還有全部 169 類起手牌。UTG+1 則已經先用 2.1bb 開過池。輪回來時，他只剩下原本有開池的那一段。',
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
      '單獨看小盲的全下範圍，裡面有 ATs、A9s，這些牌是 AJs 願意跟的理由。但 UTG+1 開池以後還能拿 AQ、AK 和大口袋對子跟進來。被這些牌再跟，原本領先 AT 的那一部分就不夠看了。',
      '拿 AQo 的時候，另外少了一些對手的 AQ、QQ。同時能主導小盲不少 AJ，碰到 AK 還是一樣危險。換成 AQs，再多了一條做成同花的路。',
    ],chart:chart('只算大盲和小盲的兩家手牌，三手 Ax 對全下範圍的 equity',()=>suited.slice(0,3).map(h=>
      [h,percent(versus(sbSqueeze,h,'RAI').eq)]),
      '扣掉大盲拿到的牌，沒有納入其餘玩家的棄牌或跟注。AJs 雖然超過單挑門檻，真正面對兩家還能跟的牌局，跟注仍然虧損。','call')},
    {title:'把小盲全下換成 7.1bb，誰會自己推？',paragraphs:[
      '大盲看到 7.1bb，這組解只給棄牌和直接推兩個選項。剛才跟不了 25bb 的 AJs，現在有約四成願意推。大盲全下有機會打掉小盲拿來加注的牌。',
      '同一時間，剛才能跟全下的 AQo，大盲只剩約 15% 會推。兩手的全下 EV 都很接近棄牌，也都略低一點。這種混合可能受到收斂誤差影響，實戰不用刻意維持 42% 和 15% 的落差。',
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
    {title:'再換回口袋對子，TT 怎麼比 99 更常跟？',paragraphs:[
      '小盲同樣加到 7.1bb，UTG+1 拿 99 約 85% 直接推。換成 TT，反而降到約 66%。再往上到 JJ，又幾乎全部推。',
      '只看這三格，很容易替 TT 編一個特別想慢打的理由。但有一個更快的檢查方法。先看不照最高頻動作打，到底少了多少 EV。',
    ],chart:chart('UTG+1 面對小盲 7.1bb，三手對子的全下頻率',()=>['99','TT','JJ'].map(h=>[h,rate(early,'RAI',h)]),
      'TT 的平跟有約三分之一，的確比另外兩手多。這還不能告訴你有多需要照著混合。','jam')},
    {title:'三手牌全下和平跟的 EV 差都不到 0.02bb',paragraphs:[
      '看全下相對平跟的 EV，三手差距都不到 0.02bb。頻率最高的是 JJ，真正全下比平跟多最多的卻是 99，兩者也只差約 0.002bb。',
      '更適合拿來練的差別，是 AJs 在大盲跟不下去、輪回 UTG+1 卻能跟小盲的全下。這類把負 EV 改成正 EV 的決定，遠比刻意少推幾次 TT 重要。',
    ],chart:chart('UTG+1 直接推，比平跟到 7.1bb 多多少 EV？',()=>['99','TT','JJ'].map(h=>
      [h,gap(early,h,'RAI','C')]),'混合策略在很小的 EV 差距下可能受收斂誤差影響。這裡先記三手都能繼續，再考慮跟或推。',null,'bb')},
  ],
  rule:'同一手牌，坐在大盲第一次面對加注，和自己開池後遇到 squeeze，還要補多少、誰能再跟進、有沒有平跟這個選項，都可能不一樣。先把這三件事分開。',
  transfer:'UTG+1 拿 KQs，小盲推 25bb 和加到 7.1bb，哪一種情況下會全部棄牌？',
  resolution:'小盲直接推 25bb，UTG+1 拿 KQs 每次都棄牌。小盲加到 7.1bb，UTG+1 卻從不棄牌，跟注又比全下多。只記得對手是小盲，還不足以決定 KQs 怎麼打。',
};

export const afterQuarter=[behind,swap,sbFlat];
