import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {rate} from '../core/board-measures.js';
import {answers} from '../turn/turn-responses.js';

const lj='srp80-lj-bb-Ah9d6c-X',btn='srp80-btn-bb-Ah9d6c-X';
const seats=[lj,btn];
const small=k=>k+'-vs-R2',pot=k=>k+'-vs-R6p1';
const seat=k=>nodes[k].actor;
const all=seats.flatMap(k=>[k,small(k),pot(k)]);
const exact=(k,combo)=>jointDeal(k).find(r=>r.pos===nodes[k].actor).rows.find(r=>r.combo===combo);
const round=x=>+x.toFixed(2);
const draws=['8s8h','8c7d'];
const smallPairs=['2s2c','5s5c'];
const sets=['AsAc','9s9c','6s6h'];
const sizes=[small,pot];
const price=fn=>fn===small?'2bb':'6.1bb';

function setup(id,combo,...tags){
  return {tags:['Chip EV','80bb','SRP','LJ','BTN','BB','A96',...tags],
    nodeIds:[id,...all.filter(k=>k!==id)],spectrum:id,focus:handClass(combo)};
}

function share(k,hero,match){
  const player=jointDeal(pot(k)).find(p=>p.pos===seat(k));
  const rows=legalReplies(hero,player.rows);
  const sum=list=>list.reduce((s,row)=>s+row.reach,0);
  return replyPercent(sum(rows.filter(match))/sum(rows));
}

function callGap(id,combo){
  const {actions}=nodes[id],{ev}=suitDecision(id,combo);
  const value=code=>ev[actions.findIndex(a=>a.code===code)];
  return +(value('C')-value('F')).toFixed(4);
}

// The BB policy exists after a large bet even when this particular AA never
// makes it. Condition on both cards, without fabricating a betting frequency.
function calls(id,hero,card){
  const {board,actions}=nodes[id];
  const j=actions.findIndex(a=>a.code==='C');
  let total=0,mass=0;
  for(const {combo,reach,freq} of answers(id,hero)){
    total+=reach;
    if(!card||combo.includes(card)&&madeCategory(board,combo)===1)mass+=reach*freq[j];
  }
  return card?round(mass):replyPercent(mass/total);
}

export const aceNine=[
  {
    id:'ace-nine-second',title:'同一張 A96，為什麼 T9 對 LJ 棄牌八成，對 BTN 卻幾乎全部跟注？',
    ...setup(pot(lj),'Ts9c','中對','抓詐'),
    intro:'80bb，LJ 開 2.3bb，BB 拿 T9o 跟注。翻牌 A❤️9🔷6☘️，底池 6.1bb。大盲過牌，LJ 直接打一個底池。',
    question:'手上有中對，跟下去還剩七十幾個大盲。假設開池的是 BTN，一樣打 6.1bb，這手牌還是同樣的決定嗎？',
    feedback:'先把下注縮到 2bb，看看哪一家的小注有辦法打掉 T9。再把下注放大，才看得出差別是從哪裡開始的。',
    sections:[
      {title:'小注都守，大注才分開',followCombo:'Ts9c',paragraphs:[
        '把對手換過一次。對 2bb，兩邊的棄牌率都只有 0.01% 左右。看到這裡，大概會覺得只要沒遇到太大壓力，這對 9 當然還要繼續。',
        '可是改打一個底池以後，LJ 能讓 T9o 棄牌將近八成。BTN 同樣下注 6.1bb，卻連百分之一都打不掉。',
        '先把大盲的跟注成本算清楚。跟注 6.1bb 後，底池是 18.3bb。如果兩家都保證過牌到攤牌，大盲需要三分之一權益才能打平。換開池位置，這道算式完全沒變。會變的是對方拿哪些牌來下注，以及轉牌、河牌會怎麼行動。',
      ],chart:chart('BB 拿 T9o，面對不同尺寸多常棄牌？',()=>
        seats.flatMap(k=>sizes.map(fn=>[seat(k)+' 打 '+price(fn),rate(fn(k),'F','T9o')])),
        '同樣是 80bb 的單次加注底池。先沿著同一個位置，比較小注和滿池。','fold','%',0)},
      {title:'哪一家比較常把底池造大？',paragraphs:[
        'LJ 翻前開池比 BTN 緊。那他這一注應該比較少出現，每次都比較強吧？',
        '這張牌面，LJ 打滿池的頻率反而高了五倍多。BTN 把四分之三以上的牌放在 2bb，留給滿池的連 2% 都不到。',
        '這裡很容易把兩件事情混在一起。對手很少下這麼大，可能是他只拿大牌來打，也可能是他連大牌都大多打小注。要分辨是哪一種，得把下注的手牌攤開。',
      ],chart:chart('開池方有多少牌選這個尺寸？',()=>
        seats.flatMap(k=>[['2bb','R2'],['6.1bb','R6.1']].map(([label,code])=>[seat(k)+' 打 '+label,rate(k,code)])),
        '這裡看開池方整個範圍，還沒有指定大盲拿哪兩張牌。','raise')},
      {title:'拿走 T♠️9☘️，再看對方的大注',paragraphs:[
        '假設你坐大盲，低頭看到 T♠️9☘️。對手不會有這兩張。從他會下滿池的組合裡把這兩張抽掉，剩下的重新算成百分之百。',
        '先挑一對 A 來看。LJ 有大約 10.07 組，沒成對的也有 10.07 組左右。換成 BTN，一對 A 剩 3.22 組，沒成對的還有 6.05 組，接近兩倍。',
        '拿中對跟注，希望遇到後面這些牌。不過沒成對也有強弱。對方拿 QJ 可以靠轉牌或河牌發 Q、J 超車，拿 87 還有雙頭順。要知道這手牌領先多少，下一步要把這些追過去的機會算進來。',
      ],chart:chart('大盲拿 T♠️9☘️，滿池裡有多少頂對和未成對？',()=>
        seats.flatMap(k=>[[seat(k)+' 一對 A',share(k,'Ts9c',r=>r.key.includes('A')&&madeCategory(nodes[k].board,r.combo)===1)],
          [seat(k)+' 未成對',share(k,'Ts9c',r=>madeCategory(nodes[k].board,r.combo)===0)]]),
        '其餘還有口袋對、一對 9、一對 6 和兩對以上。柱子的分母是各家下注後的合法組合。')},
      {title:'兩邊都有五成以上的權益，怎麼還得棄牌？',paragraphs:[
        '讓兩家從翻牌直接跑完。T♠️9☘️ 對 LJ 有 52.24%，對 BTN 有 56.07%。差不到 4%，兩邊都超過跟注所需的三分之一。',
        '試著先想一條很常遇到的路。跟完發一張 K，又吃到一注。對方有 AK，也有剛剛超過你的 KQ，還能繼續拿 87 下注。這時把 T9 棄牌，原本對 87 可以贏的那一大塊，也一起讓給他了。',
        '把後兩街的決定放回來，T♠️9☘️ 跟 LJ 只比蓋牌多 0.008bb，接近兩可。換成 T❤️9♠️，跟注已少了約 0.047bb。遇到 BTN，這兩組跟注則分別多 0.395bb 和 0.419bb。剛才的 K 是一種可能的發展，EV 算的是所有後續。',
        '所以八成棄牌是九組不同花 T9 的合計。不要拿它斷言每一組跟注都會虧很多。尤其差到千分之幾個大盲，連求解的收斂誤差都可能影響排序。',
        'LJ 打滿池，大盲把 T9o 換成 K9o，棄牌就只剩約 8%。K9 能贏 J9、T9，轉牌補 K，還有機會向 AK 以外的頂對拿價值。這張 K 也會擋到一些沒中對的 K high，要把兩邊的影響一起算。',
      ],chart:chart('不再下注，兩組 T9 能分多少底池？',()=>
        ['Ts9c','Th9s'].flatMap(h=>seats.map(k=>[boardText(h)+' 對 '+seat(k),replyPercent(exact(pot(k),h).equity)])),
        '每一列都只對上這一家的滿池下注。前面看到的 79.54% 是整手 T9o 的棄牌率。')},
      {title:'換成 88 和 87，哪手更值得留？',paragraphs:[
        '如果只是拿目前的勝率去排隊，8♠️8❤️ 應該站在 8☘️7🔷 前面。前者已經有一對，後者目前只有 8 高。兩位對手都一樣，88 還多了大約 6% 到 8%。',
        '接著想一張你很樂意再放錢的轉牌。拿 88，最直接的是剩下兩張 8。拿 87，四張 5、四張 T 都能做成順子。對方如果拿 AK 又打了一槍，這時候你反而會希望他打得大一點。',
      ],chart:chart('如果沒有下一注，BB 能分多少底池？',()=>
        seats.flatMap(k=>draws.map(h=>[seat(k)+' 對 '+boardText(h),replyPercent(exact(pot(k),h).equity)])),
        '看的是 BB 的攤牌權益。兩手牌都超過直接攤牌的三分之一門檻。')},
      {title:'把下一注放回來，順序剛好反過來',paragraphs:[
        '對 LJ，拿 88 跟注比棄牌少了將近 1bb，拿 87 跟注卻多了 3.58bb。對 BTN 也一樣。連面對願意讓 T9 幾乎全部跟注的對手，這組 88 的棄牌率還是高達 98.3%。',
        '87 跟下去有利，還可以選加注。對 LJ，這組 87 大約七成跟注，剩下的多半加注。這張圖只比較跟注和棄牌，沒有把加注的價值算進去。',
        '想把這手牌帶回實戰，先記兩個方向。對方把很多沒成對的牌放進大注，中對比較有理由留。輪到更下面的牌，想一下真的碰到第二槍，哪些轉牌還值得繼續跟注。',
      ],chart:chart('BB 跟 6.1bb，比現在棄牌多賺多少？',()=>
        seats.flatMap(k=>draws.map(h=>[seat(k)+' 對 '+boardText(h),callGap(pot(k),h)])),
        '包含後續最適決策，零代表跟注和棄牌相同。正數表示跟注更好。','call','bb',0)},
    ],
    rule:'比較同一張翻牌的中對，先拆對方這個尺寸裡的頂對和聽牌，再想你能帶哪些牌走到攤牌。底池賠率給的是後面都不用再跟注時的起點。',
    transfer:'遇到 LJ 的滿池，把 T9o 換成 K9o，大概還要棄牌八成嗎？',
    resolution:'棄牌率只有約 8.19%。同樣一對 9，現在能贏 J9、T9，轉牌發 K 還有機會從 AK 以外的很多頂對收費。不過拿 K 也會擋掉部分 K high，實際效果要把對手整個下注範圍重新算過。',
  },
  {
    id:'ace-nine-under',title:'想用一個底池打掉 33，手上拿 22 和 55 差在哪？',
    ...setup(lj,'2s2c','小對子','打掉更好的牌'),
    replyStudy:{id:pot(lj),combo:'2s2c'},
    intro:'80bb，LJ 開 2.3bb，BB 跟注。翻牌 A❤️9🔷6☘️，大盲過牌。手上拿一對 2，牌桌上已經有 6.1bb。',
    question:'如果 22 有攤牌價值，過牌可以免費看一張，怎麼還會想打到一個底池？',
    feedback:'先保留一對，把點數從 2 一路往上換。哪幾手常打大注，哪幾手慢慢改成過牌？找出分界，再去看大盲是拿什麼牌棄。',
    sections:[
      {title:'同樣沒中暗三條，越小的對子越常打滿池',paragraphs:[
        '這張翻牌，LJ 拿 22 有將近四分之一會打 6.1bb。換 33、44 還有一成多，到了 55 就掉到 7% 以下。接著跳過已經中暗三條的 66，來到 77 和 88，滿池更少見了。',
        '55 把這些牌挪去哪了？22 只有約 15% 過牌，55 一下就過到將近一半。兩手打 2bb 的頻率卻只從約 34.4% 升到 36.7%。',
        '要解釋這個現象，光說 22 怕被超車還不夠。大盲拿到 KQ，22 和 55 同樣都怕來 K 或 Q。先去找幾手小注打不掉、大注打得掉的牌。',
      ],chart:chart('LJ 拿到這手牌，翻牌打滿池的頻率',()=>
        ['22','33','44','55','77','88'].map(h=>[h,rate(lj,'R6.1',h)]),
        '只看一個底池的下注。77、88 超過最小的公共牌，仍然會輸給任何一張 9。','raise','%',0)},
      {title:'大注可以讓更好的牌棄牌',paragraphs:[
        '大盲拿 33，面對 2bb 幾乎不棄牌，換成一個底池全部棄牌。88 比它大五級，結果還是一樣。',
        '再往上看，連 T9o 這種中對都能打掉八成。這表示拿 22 加大，除了能讓兩張高牌放棄追過去的機會，還能讓已經領先自己的口袋對和一些 9 直接棄牌。',
        '有沒有一手牌比 33、88、T9 都小，卻幾乎打不掉？看最後一根。87o 現在只有 8 高，卻有雙頭順。要把它當作能輕鬆打掉的高牌，會高估這一注的效果。',
      ],chart:chart('BB 面對 LJ 各棄多少？',()=>
        [...['33','88'].flatMap(h=>sizes.map(fn=>[h+' 對 '+price(fn),rate(fn(lj),'F',h)])),
          ...['T9o','87o'].map(h=>[h+' 對滿池',rate(pot(lj),'F',h)])],
        '大盲只知道下注尺寸，看不到 LJ 的兩張底牌。每列都從大盲拿到那一格開始算。','fold')},
      {title:'打掉一手 33，值得花多少力氣？',paragraphs:[
        '假設大盲拿的是 3♠️3❤️。拿 2♠️2☘️ 過牌，兩家一路攤到河牌，平均只能拿走約 9.75% 的底池。讓他現在棄牌，就從 9.75% 變成 100%。',
        '換成 5♠️5☘️，同樣打掉 33。兩家一路過牌原本就有 90.25%，多拿到的只剩 9.75%。對手做了一模一樣的動作，獲益卻差了九倍多。',
        '這個差距來自兩手牌中間的那一段。把對方換成 T♠️9☘️，22 跟 55 原本都只有 8.79%。如果能讓這組 T9 棄牌，兩手的好處幾乎一樣。',
        '再固定大盲的 K♠️Q❤️，22 和 55 對這組高牌都有約 72.2% equity，讓它棄牌的好處相同。真正能拉開兩手差距的是 33、44，這些牌本來贏過 22，卻都落後 55。',
      ],chart:chart('兩家不再下注，LJ 能拿到多少？',()=>
        ['3s3h','Ts9c'].flatMap(v=>smallPairs.map(h=>[handClass(h)+' 對 '+boardText(v),
          replyPercent(showdownRates(nodes[lj].board,h,[v])[0])])) ,
        '每次固定兩家底牌，跑完剩下 45 張挑兩張的 990 種轉牌與河牌。平分底池各算一半。')},
      {title:'棄牌率只差不到 1%',denial:{prices:sizes.map(fn=>fn(lj)),combos:smallPairs},paragraphs:[
        '現在把整個大盲範圍放回來。拿 2♠️2☘️ 打滿池，對手棄 60.42%。拿 5♠️5☘️，對手棄 59.45%。光看兩個頻率，會覺得這兩手差不多。',
        '試著把下面的注碼從 2bb 切到 6.1bb。看大盲棄牌的那些牌，如果讓它們看到河牌，原本有多少底池是它們的？',
        '以 22 打滿池為例，大盲棄牌的時候，原本平均還有 44.76% 的攤牌權益。乘上棄牌率 60.42%，再乘底池 6.1bb，約 1.65bb。換 55，只能多拿回約 1.28bb。',
        '用這個方法可以把兩個效果放在一起看。拿 55 比較常在攤牌時贏過被打掉的牌，自己還拿走兩張 5，連原本會棄的 65o 都少了幾組。',
      ]},
      {title:'那 22 怎麼不每次都打這麼大？',paragraphs:[
        '大盲選擇跟注，22 對他跟注的整批手牌只有 14.2% 左右。現在我們把更多籌碼放進去，等於帶著一手大多落後的牌，準備去打 18.3bb 的底池。',
        '還有大約 5% 的時候會被加注。被打回來棄牌，連本來靠兩張 2 追成暗三條的機會也沒了。前面多拿到的 1.65bb 只計了棄牌這一項，不能直接當成這次下注的淨收益。',
        '看回原解，這組 22 打滿池只比過牌多約 0.006bb，這組 55 也很接近。這種幅度可能受收斂誤差影響。值得帶走的是對手哪一段棄牌，讓小對子有條件被放進大注。',
      ],chart:chart('大盲跟下來以後，LJ 還剩多少權益？',()=>
        smallPairs.flatMap(h=>sizes.map(fn=>[handClass(h)+' 打 '+price(fn),replyPercent(replyEquity(fn(lj),h).call.equity)])),
        '固定 LJ 的底牌與下注尺寸，只留下大盲願意跟注的牌，假設此後雙方都過牌到攤牌。')},
      {title:'換成 BTN，22 還會這樣打嗎？',paragraphs:[
        'BTN 開池，一樣拿 22，打滿池降到 2.08%。這時候滿池連 T9o 都很少打得掉，還要考慮 BTN 自己選了什麼牌來收大注。',
        '看 AKs。LJ 有將近 30% 打滿池，BTN 剩不到 5%。願意帶頭打大的價值牌也一起減少。原本可以搭著打大注的 22，有將近七成都改打 2bb。',
      ],chart:chart('同樣打滿池，價值牌和小對子一起變',()=>
        ['AKs','22'].flatMap(h=>seats.map(k=>[seat(k)+' 拿 '+h,rate(k,'R6.1',h)])),
        '翻前都是開到 2.3bb，面對的都是大盲過牌。','raise','%',0)},
    ],
    rule:'評估小對子要不要轉成詐唬，先找幾手你下注後會棄牌、但攤牌時原本能贏過你的牌。拿越大的對子，這一段通常越短。再確認打大以後，對手用哪些牌跟注，以及你被跟注後的權益。',
    transfer:'如果對手只肯棄牌 K♠️Q❤️，這個棄牌對 22 會特別有利嗎？',
    resolution:'拿上面的兩組口袋對，直接攤牌對 K♠️Q❤️ 都是 72.17%。只看這一組，讓它蓋牌的收益一樣。真正拉開差距的包括 33、44 這些原本贏過 22 卻輸給 55 的牌。',
  },
  {
    id:'ace-nine-sets',title:'AA、99、66 都中暗三條，為什麼最小的那組最常下大注？',
    ...setup(lj,'6s6h','暗三條','阻擋效應'),
    holding:'AsAc',focusByNode:{[lj]:'AA'},
    replyStudy:{id:pot(lj),combo:'6s6h'},
    intro:'80bb，LJ 開 2.3bb，BB 跟注。翻牌 A❤️9🔷6☘️，大盲過牌。底池 6.1bb，手上是 A♠️A☘️。',
    question:'現在拿著最大的牌，後面還有這麼多籌碼要打進去。從翻牌就開始收大注，應該很合理吧？',
    feedback:'先想一下，如果大盲手上有一對 A，你想收他多少？接著數一數，牌桌和自己手上已經出現幾張 A 了。',
    sections:[
      {title:'把三組暗三條放在一起',paragraphs:[
        '這張牌面沒有做好的順子或同花。AA 是最大的牌，99 只會輸給 AA。66 除了輸給前兩手，現在也都領先。',
        '先看 LJ 拿這三種牌，多常打 6.1bb。三條 A 一次也沒選，三條 9 大約一成，三條 6 卻超過四分之一。最有把握把底池造大的牌，反而最少主動選滿池。',
        '是不是 AA 都埋伏等對方下注？也沒有。超過七成用 2bb，過牌大約兩成。要看懂它為什麼喜歡小注，把注意力換到願意跟注的那一邊。',
      ],chart:chart('LJ 多常用滿池下注？',()=>
        ['AA','99','66'].map(h=>[h,rate(lj,'R6.1',h)]),
        '每一列是同一種暗三條的三組花色合計，還沒指定大盲的牌。','raise')},
      {title:'哪一手最想遇到頂對？',paragraphs:[
        '假設大盲拿 AJ。拿 66 打滿池，AJ 跟下來，轉牌只要沒出現太大變化，還有機會再收。換成 AA 一樣喜歡被 AJ 跟，但兩手牌遇到 AJ 的機會不同。',
        '公共牌有一張 A。手上是 66，還有三張 A 能配 J。手上是 AA，只剩一張 A。大盲拿 AT、A8、A5 的機會也跟著變。被擋掉的剛好是很有理由跟大注的那群。',
        '先把 A9、A6 這些兩對以上拿開。大盲只有一對 A 而且願意跟滿池，遇到 66 大約有 94 組，遇到 AA 卻只剩 31 組左右。差了六十幾組。',
      ],chart:chart('大盲有一對 A，會跟注 6.1bb 的有幾組？',()=>
        sets.map(h=>[boardText(h),calls(pot(lj),h,'A')]),
        '固定一組暗三條，按大盲翻前跟注、翻牌過牌和跟注的頻率加權。AA 這一列是假設它也選滿池，套用大盲面對這個尺寸的策略。','call',' 組')},
      {title:'那 99 和 66 都沒擋到 A，為什麼還有差？',paragraphs:[
        '假設大盲手上拿的是 K9。面對 LJ 的滿池，大約八成五的 K9o 願意平跟。這種比頂對弱、還是願意跟注一次的牌，正是下一批可能跟注的牌。',
        '拿 9♠️9☘️，對面只能用 9❤️ 配一張其他的牌。拿 6♠️6❤️，三張 9 都還在。大盲頂對的組合數差不多，願意跟的中對卻從約 14 組增加到 48 組。',
        '不過拿 66 會擋到一對 6。這一項要扣回去。對著 99，大盲還會拿約 28 組一對 6 來跟，對著 66 剩約 11 組。兩邊一起看，留下更多 9 的好處還是比較大。',
      ],chart:chart('換成只有一對 9，會跟滿池的有幾組？',()=>
        sets.map(h=>[boardText(h),calls(pot(lj),h,'9')]),
        '99 和 66 都讓大盲保有三張 A。99 多擋掉兩張 9，66 多擋掉兩張 6。','call',' 組')},
      {title:'把尺寸降回 2bb，哪批牌願意回來？',paragraphs:[
        '剛才是分開數頂對和中對。現在把大盲所有手牌都放進來，連順子聽牌和口袋對一起算，再把跟注的量除以各自能出現的牌。',
        '拿 A♠️A☘️，如果下滿池，大盲約 26% 跟。改打 2bb，跟注增加到 44% 左右。光是沒有中暗三條的口袋對，就從不到一組回到將近四十組。',
        '跟注以外還有加注。這組 AA 打小注，大盲約 10.67% 會再加注；打滿池時只有約 4.57%。選小注，偶爾可以讓對方幫忙把底池造大。',
      ],chart:chart('大盲拿到所有可能的牌，有多少會選平跟？',()=>
        sets.flatMap(h=>sizes.map(fn=>[handClass(h)+' 打 '+price(fn),calls(fn(lj),h)])),
        '每手固定上圖的花色。先扣掉碰到手牌的組合，再除以剩下全部過牌的組合。加注另外算。','call')},
      {title:'既然平跟和加注都變多，還要打大嗎？',paragraphs:[
        '大盲面對 2bb 會跟注更多牌，但每次跟注的成本也較低。拿 6♠️6❤️ 打 6.1bb，雖然跟注率較低，被跟時仍有約 92.56% 的攤牌權益。對手用更多籌碼跟注，我們還是很樂意。',
        '回到 A♠️A☘️，打滿池比打 2bb 少了約 0.43bb。換成這組 66，兩個尺寸的差距縮到 0.03bb 左右。66 可以比較常打大，同時也還有四成多用小注。',
        '所以不適合把這手牌記成「拿到小暗三條一定要下大」。阻擋效應告訴我們會擋掉哪些肯跟的牌。付多少、會不會被加注、轉牌還收不收得到錢，最後都得一起考慮。',
      ],chart:chart('同一手牌，打滿池比打 2bb 多賺多少？',()=>
        sets.map(h=>{const {ev}=suitDecision(lj,h);
          const at=code=>ev[nodes[lj].actions.findIndex(a=>a.code===code)];
          return [boardText(h),+(at('R6.1')-at('R2')).toFixed(4)];}),
        '這裡比較兩個行動的 EV，負數表示小注較好。很小的差異可能受收斂誤差影響。',null,'bb')},
      {title:'把開池方移到 BTN',paragraphs:[
        '換成 BTN，仍然是 66 比較常打滿池。只是三種暗三條用滿池的頻率都很低，反而每一種有九成以上放進 2bb。',
        '這就是為什麼要先看全範圍，再決定怎麼分配那幾組暗三條。BTN 用 2bb 打了四分之三以上的牌，裡面也要保留面對加注也能繼續跟注的強牌。只記得 66 比 AA 更能收大注，會漏掉眼前最常選的尺寸。',
      ],chart:chart('BTN 拿這三手，多常打滿池？',()=>
        ['AA','99','66'].map(h=>[h,rate(btn,'R6.1',h)]),
        '和開頭用相同刻度。位置換到 BTN，三手都以打 2bb 為主。','raise','%',0)},
    ],
    rule:'選價值下注的大小，先想最希望哪幾手牌跟注。把手上兩張牌扣掉，再看加大以後還剩多少這類組合。如果加大的部分幾乎沒人跟注，先留住較弱的一對也很有價值。',
    transfer:'拿 A🔷K🔷 只有一對，會比三條 A 更常打滿池嗎？',
    resolution:'會。這組 AK 約 32.1% 打滿池。它只拿走一張 A，大盲還有約 62.5 組一對 A 願意跟。即使整體被跟後的攤牌權益降到 79.27%，仍然有許多較弱的頂對可以收。',
  },
];
