import {aceSuits} from './ace-suits.js';
import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {rate,deniedShare} from '../core/board-measures.js';
import {answers} from '../turn/turn-responses.js';

const early='srp80-lj-bb-Ah6d3c-X-vs-R2',late='srp80-btn-bb-Ah6d3c-X-vs-R2';
const king='Ks7s',ace='AsKs';
const both=[early,late];
const caller=['call','raise'];
const choices={from:early,to:late,combos:[king,'KdQd',ace]};
const round=x=>+x.toFixed(2);
const percent=x=>round(100*x);

// BB's conditional range after seeing an exact bet. Restore the thin checks
// before removing both held cards. Each reply has its own denominator.
function split(id,combo){
  const {actions,board}=nodes[id];
  const result=Object.fromEntries(caller.map(k=>[k,{mass:0,groups:[0,0,0],byHand:new Map()}]));
  for(const {combo:other,reach,freq} of answers(id,combo)){
    const group=Math.min(2,madeCategory(board,other)),label=handClass(other);
    actions.forEach(({code},i)=>{
      if(code!=='C'&&!code.startsWith('R'))return;
      const part=result[code==='C'?'call':'raise'];
      const w=reach*freq[i];
      part.mass+=w;
      part.groups[group]+=w;
      part.byHand.set(label,(part.byHand.get(label)??0)+w);
    });
  }
  return result;
}

function portions(part,group){
  return percent(part.groups[group]/part.mass);
}

function evidence(id,combo,...others){
  const nodeIds=[...new Set([id,...others].flatMap(k=>[nodes[k].parent,k]))];
  return {nodeIds,spectrum:nodes[id].parent,focus:handClass(combo),replyStudy:{id,combo}};
}

function against(id,hero,opponents){
  const equity=showdownRates(nodes[id].board,hero,opponents);
  return opponents.map((c,i)=>[boardText(c),percent(equity[i])]);
}

const base50='srp50-btn-bb-Ah6d3c-X',lj50='srp50-lj-bb-Ah6d3c-X';
const small=base50+'-vs-R1p2',third=base50+'-vs-R2',half=base50+'-vs-R3p35';
const jack='JdTc',queen='QdTc';

function betCount(hand){
  const node=nodes[base50],h=node.hands[hand];
  return round(h.reach*h.freq[node.actions.findIndex(a=>a.code==='R3.35')]);
}

export const aceBranches=[
  {
    id:'ace-branches',title:'A63 拿 K high，怎麼被加注反而比被跟注有勝算？',
    tags:['Chip EV','80bb','SRP','LJ','BTN','BB','A high','過牌加注','K7s','KQs','AKs'],
    ...evidence(early,king,late),
    holding:'Ks7s',
    intro:'80bb，你從 LJ 拿 K♠️7♠️ 開到 2.3bb，只有大盲跟。翻牌 A❤️6🔷3☘️。這手牌連後門花都沒有。大盲過牌，你在 6.1bb 的底池打了 2bb。',
    question:'假設雙方接下來都不再下注，這手 K high 對大盲跟注的牌比較有勝算，還是對他加注的牌？',
    feedback:'先想兩手大盲可能有的牌。拿 A🔷2🔷，跟完還能讓你的 K high 繼續詐唬。拿 5🔷4☘️，現在還輸給 K high，卻能讓不少 K high 當場棄牌。這兩手各自比較想怎麼玩？',
    sections:[
      {title:'先把跟注和加注的牌分開',replyPair:choices,paragraphs:[
        '大盲看不到我們的 K7。他要防的是 LJ 所有會打 2bb 的牌。現在站回 LJ 這邊，扣掉手上的兩張黑桃，再算大盲會用哪些牌跟注。',
        '先看圖中 LJ 這一列。大盲跟注時，這手 K7 直接攤牌可以分到 21.34% 的底池。碰到過牌加注，卻有 33.91%。換成 K🔷Q🔷 也一樣，被加注的勝算比較高。',
        '再切到 A♠️K♠️，方向整個反過來。這手頂對最大踢腳碰到加注，攤牌權益比被跟注少了將近 24%。大盲加注的牌到底強不強？',
      ]},
      {title:'兩對變多了，沒成對的牌也變多了',paragraphs:[
        '先把 K♠️7♠️ 放回手上。大盲跟注約 257 組，加注約 69 組。接下來比較的是各自裡面有幾成拿到一對，幾成連一對都沒有。',
        '大盲跟注的牌，四手裡有三手是一對。光 A2o、A4o、A5o 就接近 27 組。這幾手踢腳不大，要是加注，會讓不少更差的牌直接棄牌，還可能得跟更好的 A 把底池造大。',
        '把跟注換成加注，一對只剩兩成三。兩對以上從 1.5%，變成將近三分之一。同時，沒成對的牌也從兩成三增加到四成五。兩端都多，中間少了。這就是這裡說的極化。',
      ],chart:chart('固定 LJ 拿 K♠️7♠️，大盲的兩批牌各長什麼樣子？',()=>{
        const r=split(early,king);
        return ['高牌','一對','兩對以上'].flatMap((name,i)=>[
          ['跟注 · '+name,portions(r.call,i)],['加注 · '+name,portions(r.raise,i)],
        ]);
      },'各自加起來約 100%。這張翻牌還沒有人能拿到順子或同花。兩對以上包括兩對和暗三條。',[...caller,...caller,...caller], '%',0)},
      {title:'沒成對的牌，挑哪幾手來加？',paragraphs:[
        '有 A6、A3，希望被一對 A 跟注，這一端很好想。另一端如果直接挑最爛的兩張牌，大盲加完被跟，接下來兩條街靠什麼贏？',
        '拿 54 就不同了。轉牌來 2 或 7，都可以直接成順。即使 LJ 拿 AK 不肯棄牌，大盲還是有機會贏一個已經加大的底池。大盲加注的牌中，光不同花 54 就有 8 組左右，比不同花 A6 還多。',
        '再看 75s。轉牌要來 4 才能立刻成順。它少了一端，卻能靠花色多一些繼續打的機會。例如 7🔷5🔷 再來一張方塊，就多了同花聽牌。拿著 7♠️，還擋掉了大盲一組同花 75。',
      ],chart:chart('大盲加注的約 69 組裡，這四手各占幾組？',()=>{
        const {byHand}=split(early,king).raise;
        return ['A6o','A3o','54o','75s'].map(h=>[h,round(byHand.get(h))]);
      },'只列這四手。每一組都乘上翻前跟注、翻牌過牌和接著加注的比重，所有加注尺寸合計。','raise','組')},
      {title:'一樣沒成對，對 K7 的威脅差多少？',paragraphs:[
        '回到一開始那兩手牌。A🔷2🔷 面對 LJ 這筆小注全部跟。碰到它，K♠️7♠️ 到了河牌只分得到 2.93%。即使下一張來 K，對面還是領先。',
        '5🔷4☘️ 有約 59% 加注。它聽雙頭順，卻需要把牌補出來。現在雙方都不再下注，K7 還能拿到 52.37%。換成 7🔷5🔷，大盲有 99.3% 加注，我們卻有 66.31% 的權益。轉牌來 7，雙方都中對，還是我們的踢腳大。',
        '大盲加注裡當然也有 A☘️6❤️，對這手牌 K7 只剩 2.22%。但本來對 A2 就只剩不到 3%。把部分一對 A 換成兩對，K7 少掉的勝算很有限。把另一部分換成 54 或 75，增加的勝算卻很多。',
      ],chart:chart('固定兩手牌，K♠️7♠️ 直接攤牌能分多少？',()=>
        against(early,king,['Ac6h','Ad2d','5d4c','7d5d']),
        '各算 990 種轉牌與河牌組合，平手各分一半。這四根柱子說明不同對手的影響，整體權益還要按大盲拿每手牌跟注或加注的比重去算。',null,'%',1)},
      {title:'為什麼 AK 就差這麼多？',paragraphs:[
        '現在把手上的 7♠️ 換成 A♠️。剛才最不想遇到的 A🔷2🔷，現在變成最希望跟進來的那種牌。AK 打它有 83.03%。對手換成 A☘️6❤️，就只剩 16.31%。',
        '多一些兩對，對 K 高的影響小，對 AK 卻很傷。大盲也多了 54 這些沒成對的牌，AK 對 5🔷4☘️ 只有約 66%，還低於對 A🔷2🔷 的 83%。原來最適合收費的那一批弱 A，加注裡很少看得到。',
        '把自己那張 A 擋掉的組合也重新算過。大盲加注裡，兩對以上的比重從對 K7 的 31.92% 降到對 AK 的 26.34%。即使如此，AK 對整批加注的權益還是比對跟注低了 23.65%。',
      ],chart:chart('同一個下注，對上兩種回應還能分多少底池？',()=>
        [king,ace].flatMap(c=>caller.map((key,i)=>[
          handClass(c)+(i?' 遇加注':' 遇跟注'),replyPercent(replyEquity(early,c)[key].equity)])),
        '對手打得極化時，先抓中間少掉的牌。拿 K7 最怕那批一對，拿 AK 卻最想被它們跟。',[...caller,...caller])},
      {title:'換成 BTN 開，大盲的跟注也鬆了',paragraphs:[
        '大盲面對 BTN 打 2bb，K♠️7♠️ 被跟注時有 29.65%，被加注時有 38.72%。方向相同，落差縮小了。這次要先看跟注多了什麼。',
        '拿 K7 時，大盲沒成對的跟注從約 60 組增加到約 119 組，占跟注的比例從 23% 增加到 36%。沒成對的牌占加注的比例只從約 45% 增加到 49%。大盲跟得更寬，K high 遇到跟注的處境也就改善了。',
        '還有一件事沒算。面對 LJ 的 2bb，大盲加注最常加到 10.4bb。面對 BTN 卻最常加到 5.35bb。即使兩次都有三成多攤牌權益，得補的錢也差了 5.05bb。下決定時，得再把每個價格拆開。',
        '踢腳多大也有差。把 K7 換成 K🔷Q🔷，從 LJ 開，被跟注和被加注的 equity 分別是 28.8% 和 36.7%。從 BTN 開，兩個數字更接近，分別是 40.1% 和 40.9%。大盲願意拿 KT、K9 跟時，K7 被壓制，KQ 本來就領先，兩手看到加注自然不會有一樣大的變化。',
      ],chart:chart('固定 K♠️7♠️，大盲沒成對的牌占幾成？',()=>
        caller.flatMap((key,i)=>both.map(id=>[
          nodes[nodes[id].parent].actor+(i?' 遇加注':' 遇跟注'),portions(split(id,king)[key],0)])),
        '從 LJ 換成 BTN，大盲的跟注和加注都有更多高牌，變化幅度差了三倍左右。',['call','call','raise','raise'])},
    ],
    rule:'遇到過牌加注，先找對手留在跟注裡的一對。自己的牌能贏那批一對，還是連它們都打不過？接著比較兩對和聽牌各占多少，再算自己跟注還得補多少。',
    transfer:'同一個位置，換成 K🔷Q🔷。大盲加注時，這手牌的權益也會跟 K7 一樣多出 12% 嗎？',
    resolution:'從 LJ 開是 28.84% 到 36.65%，只多了 7.81%。從 BTN 開更接近，40.06% 到 40.90%。KQ 本來就能贏不少會跟的 K high。對手拿 KT 或 K9 跟注，K7 被壓制，KQ 卻是領先的一方。',
  },
  ...aceSuits.map(({slug,...lesson})=>({id:'ace-'+slug,...lesson})),
  {
    id:'ace-jack-high',title:'打掉一手 Q9，你比較希望自己拿 JT 還是 QT？',
    tags:['Chip EV','50bb','SRP','LJ','BTN','BB','A high','拒絕權益','JTo','QTo','54s'],
    ...evidence(half,jack,small,third),
    nodeIds:[base50,small,third,half,lj50],
    intro:'50bb，BTN 開到 2.3bb，大盲跟。翻牌 A❤️6🔷3☘️，大盲過牌。大約五次裡有一次，BTN 會在 6.1bb 的底池打 3.35bb。BTN 會拿哪些沒成對的牌打 3.35bb？',
    question:'54s 能聽雙頭順，JTo、QTo 連一張直接成順的轉牌都沒有。真的下了這一注，哪一手比較常出現？',
    feedback:'先數有幾組能走到翻牌，再乘上這手牌選 3.35bb 的比例。這樣才看得出大盲面前，這一注到底是哪些牌在打。',
    sections:[
      {title:'54s 只有四組，JT 不同花有十二組',paragraphs:[
        '翻牌沒擋到這幾張牌，BTN 翻前也都開。假如下注的頻率相同，光 JTo 的組合數就是 54s 的三倍。實際上，JTo 還更常選這個尺寸。',
        '54s 約有 16% 打 3.35bb，只剩 0.63 組。JTo 約有 38%，QTo 約有 39%，加起來是 9.3 組。做個對照，AQo 被公共牌擋了一張 A，只剩九組，再乘上約三分之一的下注頻率，連三組都不到。',
        '所以要了解這個尺寸的詐唬怎麼選，值得花點時間看 JT 和 QT。兩手都沒中對，想打掉的牌卻很不同。',
      ],chart:chart('只看 BTN 打 3.35bb 的牌，各剩幾組？',()=>
        ['JTo','QTo','AQo','54s'].map(h=>[h,betCount(h)]),
        '這四手只占下注的一部分。組數從 BTN 自己的範圍算起，還沒指定大盲拿哪兩張牌。','raise','組',0)},
      {title:'大盲兩次都棄牌將近一半，差在哪？',denial:{prices:[half,third,small],combos:[jack,queen]},paragraphs:[
        '固定花色，拿 J🔷T☘️ 或 Q🔷T☘️ 各打一次 3.35bb。大盲的棄牌率只差 0.03%。兩手都能直接拿走底池，次數幾乎相同。',
        '換個角度。如果這批要棄掉的牌可以免費看到河牌，他們原本能分走多少？對 JT 是五成，對 QT 卻只有三成半。讓對方放棄這部分的機會，就是拒絕權益。',
        'JT 的算法是 6.1bb 乘上棄牌率 46.89%，再乘上大盲這批牌原本的 50.04% 權益，平均是 1.43bb。QT 同樣算一次，約 1.02bb。這是每次下注，光靠對手棄牌，比雙方一路過到河牌多拿的那一部分。',
      ]},
      {title:'把大盲的牌翻開來看',paragraphs:[
        '假設大盲拿 Q☘️9❤️。面對這一注，他全部棄牌。對 J🔷T☘️ 來說，一手目前領先我們、到河牌還有 75% 權益的牌就這麼消失了。',
        '換成 Q🔷T☘️，誰更希望免費看到河牌？我們原本就壓制 Q9。轉牌來一張 Q，兩邊都中對，還是 T 踢腳領先。把他打掉，確實不用再怕來 9，但省下來的風險跟 JT 差很多。',
        '再把對面換成 K❤️9☘️。兩手都還落後，攤牌權益都只剩四分之一。大盲拿這手牌如果願意棄牌，對 JT、QT 都很好。於是下一個問題變成，為了讓他棄牌，到底需要下多大？',
        '同花的 Q9s 卻是另一回事。面對 1.2bb 和 3.35bb，大盲都約四分之三跟注。Q❤️9❤️ 帶後門花，面對 3.35bb 甚至約 99.8% 跟。剛才想打掉的是 Q9o，不能連這些同花組合一起算進去。',
      ],chart:chart('對手固定，BTN 兩手牌各有多少權益？',()=>
        ['Qc9h','Kh9c'].flatMap(c=>[jack,queen].map(h=>[
          handClass(h)+' 對 '+handClass(c),against(half,h,[c])[0][1]])),
        '第一組對 Q☘️9❤️，第二組對 K❤️9☘️。四次都用同一張翻牌，分別算完 990 種轉牌與河牌組合。')},
      {title:'想讓 K9o 離開，2bb 還不夠',paragraphs:[
        '這次把大盲所有花色的 Q9o、K9o 都放回去。1.2bb 時，Q9o 就幾乎都棄牌了。要是目標只有這手牌，根本不需要冒險下到 3.35bb。',
        'K9o 在 1.2bb 全部跟注，2bb 還跟九成九，到了 3.35bb 卻棄牌 97%。拿 K9o 跟 2bb，和蓋牌相比多 0.035bb。換成 3.35bb，反而少 0.028bb。加大這一注，剛好把原本跟得起的 K9o 推過了界線。',
        '實戰要找的是這種牌。先想一手領先自己、對小注還會繼續的牌。如果多下一點就能把它打掉，再來算這件事值多少。',
      ],chart:chart('面對三個下注尺寸，大盲各有多常棄牌？',()=>
        ['Q9o','K9o'].flatMap(h=>[small,third,half].map(id=>[
          h+' 對 '+round(nodes[id].pot-nodes[base50].pot)+'bb',rate(id,'F',h)])),
        '現在是大盲的視角。他看不到 BTN 的底牌，跟注的 EV 取決於這個價格下 BTN 的整批下注。','fold')},
      {title:'多打 1.35bb，還要看哪些牌留下來',paragraphs:[
        'K9o 走了，76o 這種中了一對的牌大多還在。大盲拿 7☘️6♠️，面對 3.35bb 有 99.6% 跟注。這時候我們拿 JT 和 AQ，會希望他怎麼選？',
        '打 3.35bb，被跟後 J🔷T☘️ 對整批跟注的牌只剩 22.74%。A🔷Q☘️ 卻有 82.88%。對 JT 來說，多投了錢還是落後。對 AQ，願意留下來的 6x 剛好還願意跟大注。兩手牌都能選同樣大小，下注的好處來自不同地方。',
        '再看 5🔷4🔷。被跟還有四成多權益，的確比 JT 好打。但這也給了它另一個選項，先花 1.2bb 留住比較弱的牌，遇到加注還能靠順子和後門花繼續。這手 54 有 44.7% 用最小注，只有 17.1% 打 3.35bb。',
      ],chart:chart('大盲跟 3.35bb 後，BTN 還有幾成權益？',()=>
        [jack,queen,'AdQc','5d4d'].map(h=>[boardText(h),replyPercent(replyEquity(half,h).call.equity)]),
        '每次都重新扣掉 BTN 手上的兩張牌。拿 AQ 會擋到大盲的 A，拿 54 會擋到部分順子聽牌。')},
      {title:'光看棄牌，會不會下得太大？',paragraphs:[
        '對 J🔷T☘️，從 2bb 換成 3.35bb，光是讓對手棄牌，比原本多拿了 0.26bb。如果只把這一項列出來，愈往右看好像愈划算。',
        '可是多投的 1.35bb，在大盲蓋牌時會回到手裡。他跟注，我們才要帶著這筆錢打更大的底池。他若加注，我們還得決定能不能繼續。不能從 0.26bb 直接扣掉 1.35bb，當成每次都少賺這麼多，也不能只把棄牌的好處算進來。',
        '把後續的決策都算回去，J🔷T☘️ 打 2bb 和 3.35bb 的 EV 只差約 0.005bb，Q🔷T☘️ 更不到 0.001bb。這種小差距可能落在求解的收斂誤差裡。真正有用的是知道加大時在逼哪一手走、又願意被哪一手跟。',
      ],chart:chart('只算大盲棄牌，多拿的底池有多大？',()=>
        [jack,queen].flatMap(h=>[small,third,half].map(id=>[
          handClass(h)+' 打 '+round(nodes[id].pot-nodes[base50].pot)+'bb',deniedShare(id,h)])),
        '六根柱子都以兩家不再下注、直接攤牌為比較基準，沒有把跟注和加注的結果算進來。',null,'bb',0)},
      {title:'最後把開池位置移到 LJ',paragraphs:[
        '同樣開到 2.3bb、同一張翻牌、同樣能選 3.35bb，LJ 拿 JTo 和 QTo 都不到 1% 用這個尺寸。是因為 LJ 拿這兩手牌在翻前就全部棄牌嗎？',
        'LJ 進到這裡還有約 10.66 組 JTo、7.06 組 QTo。它們都在，只是多半改打小注。LJ 整個範圍有 66% 用 1.2bb，3.35bb 不到 1%。換位置以後，能向哪些較弱的牌拿價值、對方怎麼防守都會變，不能單獨把 BTN 的詐唬搬過來。',
      ],chart:chart('有拿到這手牌時，多常下 3.35bb？',()=>
        ['JTo','QTo'].flatMap(h=>[lj50,base50].map(id=>[nodes[id].actor+' '+h,rate(id,'R3.35',h)])),
        '這次只比同一手牌在兩個位置選這個尺寸的頻率。開頭的圖還乘了翻前帶進來的組合數。','raise','%',0)},
    ],
    rule:'選詐唬尺寸前，先找出哪些牌願意跟小注，遇到大注卻會棄牌。再拿自己的底牌去比，能打掉這批牌值多少？如果大注趕走的是你本來就壓制的牌，得另外找理由支持加大。',
    transfer:'大盲把 Q9o 換成 Q9s，也一樣打 1.2bb 就趕得走嗎？',
    resolution:'面對 1.2bb，Q9s 約四分之三會跟。連打 3.35bb 都還跟約四分之三。Q❤️9❤️ 有後門花，面對 3.35bb 約 99.8% 跟注。只記「大盲會棄掉 Q9」，就會把跟得最勤的那幾組也算進去。',
  },
];
