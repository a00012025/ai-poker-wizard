import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {classes,ranks} from '../../hand-classes.js';
import {opposition} from '../../opposition.js';
import {rankDraws} from '../../postcombo.js';
import {count as before,showdown} from './deep-family.js';
import {caller,count,equity,firstBets,flow,group,opening,portion,range,round,sample,shares,sizes,topPair,versus,reportExample} from './short-report-study.js';
import {boards} from './small-depth-study.js';

function spot(depth,opener,family,role='oop'){
  return {depth,pot:'SRP',opener,defender:'BB',role,family,spread:'matched'};
}

function study(slug,matchup,focus,{compare=[],extra=[],seat='BB',tags,...body}){
  const lines=[matchup,...compare];
  const path=lines.flatMap(m=>[caller(m),opening(m)]);
  return {
    id:'short-seats-'+slug,matchup,focus,
    nodeIds:[...new Set([...path,...extra])],
    tags:[...new Set(['Chip EV','SRP','BB',...lines.flatMap(m=>[m.opener,m.depth+'bb']),...tags])],
    ...(seat===matchup.opener?{replayFrom:opening(matchup)}:{}),...reportExample(matchup,body)
  };
}

const eight=spot(12,'BTN','small','ip');
const buttonDefence=[10,12,14,17,20].map(depth=>({...eight,depth}));
const openers=['UTG','CO','BTN'];
const defend=(seat)=>'c12-BB-'+seat;
const call98=id=>gap(id,'98o','C','F');
const bySeat=f=>openers.map(seat=>[seat,f(seat)]);

// The 12bb min-raise leaves BB one blind to call into 4.5bb. Only the
// chart estimate comes from the hand-class showdown table. The sensitivity
// check in the text uses src.study.bunching.simulate with hero 98o, each R2
// range and all six F strategies along the BB decision path in seat order.
// 128 × 80,000 samples. Seeds 20261223–25 in UTG, CO, BTN order. Independent
// direct=True checks use seeds 20261243–45 and the same sample counts.
function minRaise(seat){
  return opposition(nodes[opening({...eight,opener:seat})],'98o').find(g=>g.code==='R2');
}
function kickerShare(seat){
  const {kept,weight}=minRaise(seat);
  const higher=kept.filter(({name})=>/^[AKQJT][98]/.test(name));
  return round(100*higher.reduce((sum,row)=>sum+row.w,0)/weight);
}
function removeFromRange(m,opponent,hero,remove){
  return [false,true].flatMap(trim=>boards(m).map(({board,label})=>[
    label+(trim?' 移除後':' 原範圍'),
    equity(m,opponent,board,hero,trim?r=>!remove(r,board):undefined)
  ]));
}

function headsUp(m,hero,villains){
  return villains.flatMap(([name,combo])=>boards(m).map(({board,label})=>
    [name+' · '+label,showdown(board,hero,combo)]));
}

const highPairs=[10,12,14].map(d=>spot(d,'UTG','pairHigh','ip'));
const tens=highPairs[0];
const twoHoldings=[['AJ','AdJs'],['T9','Ts9c']];
const aceTens=m=>sample(m).peer.board;

const queen=spot(12,'CO','broad','ip');
const kingQueen=[spot(12,'UTG','broad','ip'),queen,spot(12,'BTN','broad'),spot(14,'UTG','broad','ip')];
const twoPlus=r=>r.category>=2;
const topOrBetter=(r,board)=>twoPlus(r)||topPair(r,board)||board[0]==='K'&&r.hand==='AA';

function blindHighCards(){
  return ['C','RAI'].flatMap((code,i)=>['K','A'].map(rank=>{
    const hands=classes.filter(h=>h.length===3&&h.includes(rank));
    return [(i?'反推':'平跟')+' '+rank+'x',before(caller(queen),code,...hands)];
  }));
}

const run=spot(14,'UTG','run');
const sameRun=[run,spot(14,'BTN','run'),spot(17,'UTG','run'),spot(25,'UTG','run','ip')];
const lowRuns=[10,14,17,25,30].map(depth=>({...run,depth}));
const twoRanks=(r,board)=>r.category<4&&rankDraws(board,r.hand).next.length===2;

const sevens=spot(14,'CO','pairLow');
const sixes=[spot(17,'UTG','pairLow','ip'),spot(17,'CO','pairLow')];
const kingX=r=>r.hand.includes('K')&&r.hand!=='KK'&&!r.hand.includes('7');

const mono=spot(17,'CO','mono','ip');
const singleSuit=openers.map(opener=>({...mono,opener}));
const monoDepths=[mono,spot(25,'CO','mono','ip')];
const kings=[['無紅心','KsKd'],['有紅心','KhKd']];

// BB never flats KK here. On these two unpaired boards only AA on 875
// and Ax on A85 beat KK with exactly one pair. Counts are disjoint.
function kingsOpponents(){
  const deals=boards(mono).map(({board,label})=>{
    const rows=range(mono,'BB',board,'KsKd');
    const ahead=r=>twoPlus(r)||r.category===1&&(r.hand==='AA'||board[0]==='A'&&r.hand.includes('A'));
    const draws=r=>!ahead(r)&&(r.combo.includes('h')||rankDraws(board,r.hand).next.length>0);
    return [label,portion(rows,ahead),portion(rows,draws)];
  });
  return ['領先','聽牌'].flatMap((name,i)=>deals.map(row=>[row[0]+' '+name,row[i+1]]));
}

const pocket=spot(25,'UTG','gap2');
const doubleGaps=[pocket,spot(25,'CO','gap2')];
const pairStudy=doubleGaps.flatMap(m=>[20,30].map(depth=>({...m,depth})));
const pocketPairs=classes.filter(h=>h.length===2);
const facingJam=seat=>'br-c25-BB-'+seat+'-RAI';
const call77=seat=>opposition(nodes[facingJam(seat)],'77').find(g=>g.code==='C');

function largerPairs(seat){
  const {kept,weight}=call77(seat);
  const larger=kept.filter(({name})=>name.length===2&&ranks.indexOf(name[0])<ranks.indexOf('7'));
  return round(100*larger.reduce((sum,row)=>sum+row.w,0)/weight);
}

// Same reproducible sampling as 98o. For each c25-BB-[seat], derive six
// 169-class fold vectors from the equal-stack Chip EV nodes along line[0].
// Opponent vector = R2.1 frequency × C frequency after BB jam, by class
// (handFrequency or 0 if the hand never opened). Run src.study.bunching
// simulate, hero=77, batches=128, per_batch=80000, seeds 20261226–28 in
// UTG/CO/BTN order. steps[-1].equity is the input below. Independently
// verify_sample with direct=True and seeds 20261246–48, same sample size.
const calledEquity={UTG:.3438220738,CO:.4315629826,BTN:.4614200554};
function onGapBoards(compute){
  return doubleGaps.flatMap(m=>boards(m).map(row=>[m.opener+' '+row.label,compute(m,row)]));
}

function looseOvers(m,{board}){
  const high=ranks.indexOf(board[0]);
  return portion(range(m,m.opener,board),r=>r.category===0&&
    ranks.indexOf(r.hand[1])<high&&!rankDraws(board,r.hand).next.length);
}

export const shortSeats=[
  study('eight',eight,'98s',{
    title:'大盲拿 98，怎麼碰到 UTG 反而比較想跟？',
    compare:buttonDefence,extra:['c12-BB-UTG','c12-UTG','c12-BB-CO','c12-CO'],
    focusByNode:Object.fromEntries(['c12-BB-UTG','c12-BB-CO',...buttonDefence.filter(m=>m.depth!==12).map(caller)].map(id=>[id,'98o'])),
    tags:['UTG','CO','權益實現','低張散面','98o','頂對'],
    holding:'9s8s',
    intro:'12bb，BTN 開到 2bb，小盲棄牌。你在大盲拿 9♠️8♠️，跟進去看翻牌。假如發到的是 9♠️8☘️，少了同花的機會，還會想補這 1bb 嗎？',
    question:'同樣拿 98o，開池的人從 BTN 一路換到 CO、UTG，哪一桌跟注 EV 最高？',
    feedback:'UTG 開池，大盲拿 98o 全部跟注。CO 開池只跟 8%，BTN 開池就全部棄牌。換成同花的 98，三桌都跟。用 98o 找出翻前跟注的邊界，再拿三桌都看得到翻牌的 98s，看看中頂對以後最怕誰。',
    sections:[
      {title:'先看對手用多少牌開到 2bb',paragraphs:[
        'UTG 入池約 15%，CO 31%，BTN 38%。只看這三個數字，後位的牌寬了一倍以上，大盲的跟注條件應該可以放鬆很多。',
        '把直接推的牌拿開再算。UTG 開到 2bb 的有 7.67%，CO 剩 7.28%，BTN 剩 10.40%。輪到大盲決定要不要補 1bb，面對的其實是這三段。',
        '遇上 UTG，跟注比棄牌多賺 0.06bb。對 CO，兩個動作在資料精度內打平。對 BTN，跟注要少賺 0.051bb。先分清楚這三種情況，就不會把對 CO 偶爾平跟的 8% 也當成一定要做到的事。'
      ],chart:chart('大盲拿 98o，平跟比棄牌多賺多少',()=>bySeat(s=>call98(defend(s))),
        '從 UTG 換成 BTN，補的錢相同，跟注的 EV 相差 0.111bb。',null,'bb')},
      {title:'三桌攤牌勝率都在三成左右',paragraphs:[
        '把大盲手上的 9 和 8 扣掉，依對手每手牌開池的頻率加權。假設兩家一路過牌到攤牌，用手牌對戰表估算，98o 對 UTG、CO、BTN 分別有 30.45%、30.10%、30.49% 的權益。這點差距很小，也會受模擬誤差影響。',
        '如果真的能免費看到河牌，跟完有 5.5bb，三成就能拿回 1.65bb。現在看實際跟注的 EV。對 UTG 多賺 0.06bb，加回剛補的 1bb，等於能拿回 1.06bb。這筆錢已扣除後續街還要支付的籌碼。',
        '用 1.06 除以 5.5 × 30.45%，約 63%。這就是權益實現率。用同樣方式算對 BTN，只實現約 57%。先用兩家的牌估算，有個地方值得再檢查。',
        '另外六家雖然都棄牌，做決定時看到的資訊卻不同。UTG 開池時，這六家都看過加注才棄牌。換成 BTN，前面五家棄牌時還沒有人入池。按各位置實際的棄牌範圍重新發牌，每桌模擬 1,024 萬次，依 UTG、CO、BTN 的順序，攤牌權益分別約 29.59%、28.76%、29.02%。換這組數字來算，實現率變成 65%、63%、59%，順序沒變。'
      ],chart:chart('先只看兩家，98o 跟注能實現多少攤牌權益',()=>bySeat(s=>round(100*(1+call98(defend(s)))/(5.5*minRaise(s).eq))),
        '要賺回那 1bb，三成權益大約要實現六成。權益實現率稍有變化，就會跨過跟注門檻。',null,'%',2)},
      {title:'翻出一張 9，有誰也拿到一對？',paragraphs:[
        '大盲拿 98 最期待的翻牌之一，是 9 高的散面。先翻開 UTG 的開池範圍，J9o、Q9o、K9o 一組都沒有。同花的 K9、Q9 有留，組數就少多了。',
        'BTN 會用 Q9o、J9o、K9o 和一部分 T9o 開到 2bb。拿 Q9o 來算，大盲拿走一張 9，十二組剩九組，乘上 77% 就有 6.93 組。光是這一手牌，已經超過 UTG 留下的 K9s 和 Q9s 加起來。',
        '再把踢腳從 T 到 A 的 8x 也算進來。這些牌碰到單張 8 或 9，會跟大盲同時中頂對。你想跟一手比較弱的牌拿價值，對手卻也想跟你拿價值。'
      ],chart:chart('扣掉 98o，開池裡有多少大踢腳的 8 或 9',()=>bySeat(kickerShare),
        'UTG 約每十手才有一手，BTN 約每四手就有一手。這一步還沒有發翻牌。')},
      {title:'讓兩家真的來到翻牌',paragraphs:[
        '對 BTN，98o 在翻前已經棄牌。換回一開始的 9♠️8♠️，先翻 8❤️5🔷3☘️，再換成 9❤️5🔷3☘️。兩張牌面都沒有黑桃，連續來兩張黑桃也湊不出同花。現在只比兩次中頂對的價值。',
        '扣掉手牌和公共牌，853 上 BTN 有 6.72 組頂對好踢腳。953 上變成 14.37 組。以 BTN 開池後的範圍為準，每一組都把剩下的 990 種轉河組合發完，98 的權益從約 59% 降到 55%。',
        '試著把這兩批踢腳較好的頂對分別拿掉，其他牌照原來的比重發。兩次都回到六成左右。這次只換對手手上的牌，沒有重算下注策略。至於 98o 的跟注 EV，還要把沒中對的翻牌和每條後續行動一起算進去。'
      ],chart:chart('9♠️8♠️ 對 BTN，兩家直接看完五張公共牌的權益',()=>removeFromRange(eight,'BTN','9s8s',
        (r,b)=>r.hand[1]===b[0]&&'AKQJT'.includes(r.hand[0])),
        '拿掉那些頂對，兩張牌面的差距從 4.1% 縮到 1.22%。')},
      {title:'從 BTN 的位置再看一次',paragraphs:[
        '現在把大盲的底牌收起底牌。853 上，BTN 的 99 有六組超對。翻出 9 以後，99 只剩三組，卻每組都是最大暗三條。又多了那批不同花的 9，可以向較差的 9、5 或聽牌拿價值。',
        '只扣公共牌，BTN 的頂對占比從 7.68% 變成 17.20%。大盲的頂對也有增加，從 12.57% 到 14.20%。第一張牌面是大盲比較常有頂對，第二張換成 BTN。',
        '大盲兩次都幾乎整段過牌。BTN 在 853 約七成下注，953 接近全打。多出來的幾乎都是 40% 底池以內的小注。對手還有不少比頂對弱的牌可以跟注一次，小注也可能讓兩張高牌棄牌，放棄一部分權益。'
      ],chart:chart('大盲過牌後，BTN 的下注尺寸分配',()=>sizes(eight,'853','953'),
        '953 這次多打了約 28%。這是 BTN 整段範圍的選擇，不能用來指定 98s 碰到下注該跟幾次。','raise')},
      {title:'多兩個大盲，還要棄牌 98o 嗎？',paragraphs:[
        '14bb BTN 同樣開到 2bb。這一次，98o 平跟已經比棄牌多賺 0.052bb。BTN 的開池從 10.40% 擴到 14.18%，手上多了兩個大盲，翻後也有更多空間繼續打。',
        '往另一個方向縮短到 10bb 也不會一路變差。BTN 此時只有約 1.43% 開到 2bb，Q9o 從 77% 開池降到 13.5%，J9o 從 75% 降到 26%。這條少見的路徑，98o 跟注和棄牌又幾乎打平。',
        '在 12bb，大盲拿 T9o 卻比拿 98o 容易防守。對 UTG 開到 2bb，T9o 跟注比棄牌多約 0.062bb，對 BTN 多約 0.146bb。BTN 的 ATo、KTo、QTo、JTo 都用來 open jam，所以面對這次最小加注，翻到 T high 不會碰上這批更大踢腳的頂對。不過 KTs 全留在最小加注裡，不能連同花的 Tx 也一起刪掉。'
      ],chart:chart('大盲拿 98o 面對 BTN 開池，跟注相對於棄牌',()=>buttonDefence.map(m=>[m.depth+'bb',call98(caller(m))]),
        '把 12bb 當成一次特別的範圍分配。只要換個深度，連 98o 要不要防守都可能跟著反轉。',null,'bb')}
    ],
    transfer:'同樣 12bb，把 98o 的 8 換成 T，再對一次 UTG 和 BTN。',
    resolution:'T9o 對 UTG 平跟多賺 0.062bb，對 BTN 反而多賺 0.146bb。BTN 開池的 Q9o、J9o 還在，但 ATo、KTo、QTo、JTo 翻前全部直接推，翻到 T high 面，你碰不到這幾手不同花的頂對。同花的要另外看，像 KTs 就全在開池裡。',
    rule:'短碼大盲看到開池，先把直接推走的牌拿開。拿連張時，把兩張牌分別當成頂對，數看看哪邊容易遇上更好的踢腳。'
  }),

  study('tens',tens,'AJo',{
    title:'翻牌 ATT，大盲拿 AJ 的權益怎麼會比三條還高？',
    compare:highPairs,extra:['br-d10-UTG-BB-2-RAI'],
    focusByNode:{'br-d10-UTG-BB-2-RAI':'ATo','c10-UTG':'AA'},
    tags:['大對面','葫蘆','T9o','阻擋','AJo'],
    lead:{board:'AhTdTc',hero:'BB'},holding:'AdJs',
    intro:'全桌 10bb，UTG 開到 2bb，其他人依序棄牌到大盲。你拿 A🔷J♠️ 補 1bb，翻出 A❤️T🔷T☘️。現在把自己的手牌換成 T♠️9☘️，同樣跟進去，翻到三條。',
    question:'假設兩手都一路過牌到攤牌，哪一手平均能分回比較多的底池？',
    feedback:'拿 AJ 大約分到 80.54%，拿 T9 是 79.56%。當然，兩家直接對上，三條領先兩對。這裡兩手牌坐在同一個位置，分別對上 UTG 開池的整段範圍。',
    sections:[
      {title:'先把 A 換成 8 看看',paragraphs:[
        '第二張翻牌是 T🔷T☘️8❤️。一樣有兩張 T，現在 AJ 只拿到公用的一對，權益掉到 43% 左右。T9 還是三條，權益反而超過九成。',
        '怎麼算的？先按 UTG 用每手牌開到 2bb 的頻率加權，扣掉翻牌和大盲手上兩張牌。剩下的每一組對手手牌都發完 990 種轉河組合，平手各分一半。這一步先不考慮前面幾家棄了牌什麼。',
        '回到 ATT，先找一手能讓 AJ 特別難受的牌。AK 和 AQ 都能拿到一樣的兩對，踢腳還比較大。問題是，UTG 開到 2bb 的時候，還拿得到多少 AK、AQ？'
      ],chart:chart('大盲兩種底牌，對同一位開池方的攤牌權益',()=>versus(tens,'UTG',twoHoldings),
        '同一手三條，翻到 A 以後少了 12% 以上。先追那張 A 幫了 UTG 的哪些牌。')},
      {title:'十個大盲的 AK，會先開池嗎？',paragraphs:[
        'UTG 起手就推的有 13.2%，只開到 2bb 的約 3.56%。直接推的牌很多，強牌也要分一部分出去。AKo、AQo、AQs 全部直接推，AKs 有 99.5% 直接推。四組 AKs 乘上剩下的 0.5%，只留下 0.02 組。',
        '再看 AA 和 KK，十二組全都開池。UTG 的 AA 開池比直接推多賺 0.285bb，留給後面七家再加注的機會。像大盲的 AJo 就有 15.5% 推回來，其餘 84.5% 跟進去看翻牌。',
        '所以 ATT 上，AJ 的大踢腳很少被壓制。UTG 的 A9o、A8o、A6s 卻有可能拿著同樣的兩對跟注。大盲拿走 A🔷 以後，連最需要擔心的 AA 都只剩一組。'
      ],chart:chart('先不扣手牌和公共牌，UTG 開到 2bb 有幾組',()=>['AA','KK','ATo','AKo','AKs'].map(h=>[h,before(opening(tens),'R2',h)]),
        'AA、KK 兩手就占了開池範圍的四分之一。AK 則幾乎全部在另一條路。','raise',' 組')},
      {title:'三條擋掉了 AT，AJ 也有擋嗎？',paragraphs:[
        '翻出 A❤️T🔷T☘️，UTG 的 TT 在翻前就全下了。能直接贏過 T♠️9☘️ 的葫蘆有 AA 和 AT。UTG 只留不同花的 AT，開池的頻率是 34.5%。',
        '大盲拿 T♠️，牌堆只剩 T❤️。還有三張 A，都能配 T❤️ 湊成不同花的 AT。三組乘上 34.5%，剩 1.035 組。',
        '改拿 A🔷J♠️，剩下 A♠️、A☘️ 和 T♠️、T❤️。四種搭配裡去掉同花的 A♠️T♠️，同樣是三組。兩次擋住的 AT 恰好一樣多，拿 A 的人還另外擋掉兩組 AA。',
        '把 A🔷J♠️ 換成 A♠️J🔷，剩下的 A🔷、A☘️ 配 T♠️、T❤️，四組全是不同花。UTG 會用最小加注留下約 1.38 組 ATo。大盲這手 AJ 的 equity 就降到 79.52%，和 T♠️9☘️ 的 79.56% 幾乎打平。光是對調花色，原本多擋一組 AT 的好處就消失了。'
      ],chart:chart('固定 ATT，UTG 留下來的兩種葫蘆',()=>['AA','ATo'].flatMap(h=>twoHoldings.map(([name,hero])=>
        [name+' 對 '+h,count(range(tens,'UTG',aceTens(tens),hero),r=>r.hand===h)])),
        '拿 T 確實少了一張能用的 T，但 AT 要兩張底牌。拿 A 也會讓其中幾組消失。',null,' 組')},
      {title:'把 AA 單獨拿掉一次',paragraphs:[
        '只看 ATT。大盲拿 AJ 時，UTG 能拿到的葫蘆約占 6.88%。大盲拿 T9，葫蘆占比升到 11.21%。碰到這批牌，三條平均也只能拿回 3.23% 的底池。',
        '現在讓 UTG 把 AA 全部改成翻前直接推，其他開池頻率不動。用原來的發牌方式重算一次，T9 的權益回到 86.39%，AJ 約 83.35%。這次三條就贏回來了。',
        '真有人這樣調整，兩家翻前跟翻後都能再改打法。這裡固定其他牌，只為了驗證 AA 這幾組能不能單獨改變兩手牌的排序。'
      ],chart:chart('只移除 AA，哪一手多拿回比較多權益',()=>[false,true].flatMap(trim=>twoHoldings.map(([name,hero])=>[
        name+(trim?' 拿掉 AA':' 原範圍'),equity(tens,'UTG',aceTens(tens),hero,trim?r=>r.hand!=='AA':undefined)
      ])),'AJ 也受惠，幅度卻少得多。遇到的 AA 原本就只有一組。')},
      {title:'翻到三條更穩，大盲就更想先打嗎？',paragraphs:[
        'TT8 上，T9 對整段範圍已經有九成多權益。大盲還有 T8，翻牌就拿到葫蘆。先把兩家手上的牌都收起來，數所有三條以上的牌，占比也是大盲比較高。',
        '先看大盲過牌後，UTG 多常會下注。在 TT8，UTG 幾乎每手都打。大盲的三條先過牌，往往就能收到一注，像 UTG 用來開池的 KJo 和 QJo，遇到大盲先打可能直接放棄，現在也有機會自己下注。',
        '換成 ATT，UTG 手上有 KK、QQ 這些可以攤牌，卻很難讓更差的口袋對一直跟注的牌。對手願意 check back 的機會增加，才更值得考慮自己先下小注。'
      ],chart:chart('只扣掉翻牌，兩家三條以上占各自的比例',()=>shares(tens,r=>r.category>=3),
        'TT8 大盲的強牌占優勢，ATT 換成 UTG。再看下一張圖，領打次數剛好往另一個方向走。')},
      {title:'各發一百次，哪一家先下注？',paragraphs:[
        'TT8 大盲先打不到一次。到了 ATT 卻先打三十幾次，而且全都在 40% 底池以內。光靠三條和葫蘆很難打到這麼寬，兩對的強弱就值得像前面那樣一手一手拆。',
        'ATT 的牌局裡，大盲約有 69 次過牌。這時 UTG 才有機會做選擇，下注約 39%。乘回去由 UTG 先下注的只有約 27 次。不能把大盲的 31% 和 UTG 的 39% 直接加起來。',
        '這兩個數字是整段牌的行動。AJ 和 T9 各自要主動打幾次，還得看單手面對加注能怎麼做，攤牌權益相近也不代表兩手可以一起打。'
      ],chart:chart('同一張翻牌每 100 次，分別由哪個位置先下注',()=>firstBets(tens),
        'TT8 大盲過牌，幾乎都能等到對手下注。ATT 兩家都過的情況約有 42 次。','raise',' 次')},
      {title:'多四個大盲，大踢腳都回來了',paragraphs:[
        '固定 A❤️T🔷T☘️，大盲也一直拿 A🔷J♠️。10bb、12bb、14bb 的 UTG 都開到 2bb，扣掉已知的牌，AK 加 AQ 卻從 0.01 組變成 4 組，再到 10.42 組。',
        'AJ 對 UTG 開池的權益從 80.54% 降到 75.66%，再降到 71.89%。T♠️9☘️ 剛好相反，多進來的 AK 和 AQ 都是它領先的兩對，權益一路從 79.56% 升到 83.10%。',
        '大盲的整體領打也隨之縮小。拿 AJ 這類牌想主動拿價值，先找對手有哪些更小的 A 願意跟，再算較大的 A 比上一次多了幾組。'
      ],chart:chart('同樣 ATT，大盲的領打頻率',()=>highPairs.map(m=>[m.depth+'bb',round(sample(m).peer.other)]),
        '這組數字限於同一張 ATT。10bb 大盲在整組高對面平均只先打約 1.88%，別把這張牌當成常態。','raise')}
    ],
    transfer:'只把大盲的 A🔷J♠️ 換成 A♠️J🔷，還能擋掉一樣多的 AT 嗎？',
    resolution:'剩下 A🔷、A☘️ 和 T♠️、T❤️，四組全是不同花。UTG 有 1.38 組 ATo。AJ 的攤牌權益降到 79.52%，這次和 T♠️9☘️ 的 79.56% 幾乎打平。',
    rule:'碰到短碼開池，先檢查直接推走了哪些大牌。疊牌面想主動下注，除了數三條，也要看過牌能不能穩定等到對手下注。'
  }),

  study('queen',queen,'QTo',{
    title:'KQ2 換成 AQ2，CO 的小注怎麼從三成變成八成？',
    seat:'CO',compare:kingQueen,tags:['多高張','中對','QTo','A2o','KQo'],
    lead:{board:'KhQh2d',hero:'CO',afterCheck:true},holding:'QsTc',
    intro:'12bb，CO 拿 Q♠️T☘️ 開到 2bb，BTN 和小盲棄牌，大盲跟。翻牌 K❤️Q❤️2🔷，大盲過牌。再發一次，把第一張牌換成 A❤️，還是大盲過牌，手上的 Q 還是中對。',
    question:'CO 在這兩張翻牌都能拿到不少強牌，哪一邊會更常打小注？',
    feedback:'A❤️Q❤️2🔷 上，CO 約 84% 打不超過 40% 底池的小注。換回 K❤️Q❤️2🔷 只剩 34%。要解釋這 50%，先把 A2o、KQo 這兩手在翻前的去向找出來。',
    sections:[
      {title:'先分開看下注次數和尺寸',paragraphs:[
        '兩家都投入了 2bb，底池 5.5bb，後手各剩 10bb。大盲在 KQ2 約 2% 會先打，AQ2 則幾乎都過牌。這裡先看過到 CO 的那些牌局。',
        'KQ2 上，CO 下注 53%，其中約三分之一的下注會超過 40% 底池。換成 AQ2，下注接近 97%，大於 40% 底池的牌卻只占輪到 CO 行動時整段範圍的 13% 左右。',
        '如果只是把原本在 KQ2 會打大的牌全部改打小，最多也只有 53%。再看過牌的比例，從 47% 降到約 3%。要找出為什麼 CO 多了這麼多想下注的牌，還得先扣掉不同公共牌用掉的組合。'
      ],chart:chart('大盲過牌後，CO 用整段範圍的幾成下注',()=>sizes(queen,'KQ2','AQ2'),
        '小注增加約 50%，大注反而少了 6%。兩種尺寸的分母都包含過牌的牌。','raise')},
      {title:'多一張 A，哪一邊變弱得比較快？',paragraphs:[
        '把自己的 Q 和 T 也放回牌堆。翻前照每手牌開池或跟注的比例留下組合，再扣掉公共牌。把頂對、超對、兩對和暗三條加起來，除以各自還拿得到的總組數。',
        'CO 在 KQ2 有 35.65% 是這些牌，換成 AQ2 剩 32.98%。有個小細節，AA 在 KQ2 是六組超對，到了 AQ2 變成三組暗三條。牌變強了，組數卻減半。KK 原本還是暗三條，到了 AQ2 連頂對都贏不了。',
        '大盲這一欄的變化更大。從五手就有一手頂對以上，到十手才有一手。CO 手上的中對能不能放心收小注，對手有多常拿著比你大的那一對，影響就很直接。'
      ],chart:chart('剛發出翻牌，頂對或更好的牌占多少',()=>shares(queen,topOrBetter),
        '兩家這一段都變少了，CO 少不到 3%，大盲少了 11% 以上。')},
      {title:'換成兩對以上，最意外的是那幾組 A2',paragraphs:[
        '12bb 的 CO 拿到 KQo、KQs，兩手都直接推。翻出 KQ2，CO 的開池範圍沒有頂兩對，能拿來把底池造大的強牌先從三組 KK 和三組 QQ 算起。大盲卻可以拿 KQs 全部跟注，KQo 跟 65.5%，合起來有 6.93 組頂兩對。',
        '換成 AQ2。CO 的 A2s 全下，A2o 卻有 73.5% 開池。桌上 A❤️ 和 2🔷 各占一張，剩三張 A 配三張 2，九種搭配扣掉同花的黑桃和梅花，七組乘上 73.5% 就有 5.145 組。',
        '再加上開池的 AQs、AA 和 QQ，CO 的兩對以上翻了一倍多。大盲兩次都有 17 組左右，放回它接近五百組的平跟範圍，濃度只在 3% 多。'
      ],chart:chart('兩家分別能留下幾組兩對或暗三條',()=>['CO','BB'].flatMap(s=>boards(queen).map(({board,label})=>
        [s+' '+label,count(range(queen,s,board),twoPlus)])),
        '大盲的強牌總組數幾乎沒變。剛才少掉的那 11%，主因要往一對裡面找。',null,' 組')},
      {title:'大盲會把這麼多 A 留在平跟裡嗎？',paragraphs:[
        '先把翻牌收回去，只看大盲面對 CO 開池時的 169 格。AJo、ATo、A9o、A8o 全部直接推。對應的 KJo 也推，但是 KTo、K9o、K8o 全部跟進去。',
        '拿 AJo 來算。平跟比棄牌多賺 1.741bb，直接推多賺 1.979bb。AJo 可以讓一些還有攤牌勝率的牌放棄，萬一遇到 A8s、A7o 這些會跟注全下的牌，還有機會拿更好的踢腳收進整個底池。KTo 平跟賺 0.714bb，推只賺 0.579bb。',
        '算完這批牌，再把 KQ2 和 AQ2 放回去。扣掉會變兩對以上的牌，大盲能拿到剛好一對 K 的有 84 組，剛好一對 A 的只剩 35.1 組。',
        '12bb 改成 UTG 開到 2bb。大盲拿帶 A 的 192 組非口袋對，約 52 組直接全下，140 組跟注。A9o、A8o 都還在跟注裡。回到 AQ2，這次估計大盲有多少頂對，就得把這兩手補回去。'
      ],chart:chart('大盲的非口袋對，平跟和反推各留下多少 K 或 A',blindHighCards,
        '每種點數各自有 192 組可以分配。AK 兩邊都算得到，兩欄不能再加成總組數。',['call','call','jam','jam'],' 組')},
      {title:'回到手上這對 Q',paragraphs:[
        '現在把 Q♠️T☘️ 拿回來。你擋住了大盲的一部分 KQ，也擋住 KT。KQ2 上大盲剩下 81 組剛好一對 K。AQ2 上則是 34.1 組剛好一對 A。',
        '先不讓任何一方下注，對每組合法手牌發完所有轉河。這對 Q 在 KQ2 約有 68% 權益，AQ2 約有 74%。接著讓大盲把剛才數到的那批頂對全拿掉，兩對、暗三條和其他牌都照舊。',
        '重算以後兩邊都在 78% 左右。少碰到一批贏你的頂對，中對自然比較有餘裕向小對或聽牌拿價值。這裡用的是大盲還沒過牌的範圍，拿掉頂對以後也沒有重算下注策略。實際拿 QT 打小注，還要考慮對手加注時怎麼打。'
      ],chart:chart('Q♠️T☘️ 對大盲，移除剛好頂對前後的攤牌權益',()=>removeFromRange(queen,'BB','QsTc',topPair),
        '把頂對抽掉，原本接近 6% 的差距，縮到只剩 0.3%。')},
      {title:'把 KQ2 固定，換成 BTN 開池',paragraphs:[
        '再發一次 K❤️Q❤️2🔷。同樣 12bb，UTG 開池，大盲每一百次先打約一次。BTN 開池，大盲會先打十三次多。只比較過到開池方以後的下注頻率，會漏掉這一段。',
        '先把每一桌過到開池方的次數算出來，再乘上他面對過牌的下注頻率。BTN 這桌，大盲大約 86 次過牌，BTN 其中約 45% 下注。兩數相乘，實際約有 39 次是 BTN 先下注。',
        '也可以直接換到 14bb 的 UTG。現在 KQo 全部開池，KQs 也有 58.5% 開池，KQ2 上留下 7.755 組頂兩對。即使如此，換成 AQ2 時，過到 UTG 的下注頻率還是從約 64% 增加到 96%。'
      ],chart:chart('每發 100 次 KQ2，開池方有幾次先下注',()=>kingQueen.map(m=>[
        m.opener+' '+m.depth+'bb',flow(m,sample(m).peer).second
      ]),'固定位置再改碼量，或固定碼量再換位置。前面五段只對 12bb 的 CO 做了拆解。','raise',' 次')}
    ],
    transfer:'大盲對 12bb 的 UTG 開池，也會把這麼多 A 直接推出去嗎？',
    resolution:'面對 UTG，剛才那 192 組帶 A 的非口袋對，有約 52 組反推、140 組平跟。大盲的 A9o 和 A8o 都會留下，換一位開池方，先把這些頂對補回去再比較。',
    rule:'高牌只換一張，先看兩家在翻前各拿哪些牌全下。特別是手裡剛好一對時，對手比你高一級的那批牌有多厚，會影響哪一張翻牌有空間多拿一些價值。'
  }),

  study('run',run,'76s',{
    title:'大盲兩次都有 36 組順子，為什麼在 765 更常領打？',
    compare:[...sameRun,...lowRuns,spot(12,'UTG','run'),spot(20,'UTG','run')],tags:['領打','連張','兩對','雙頭順','76s'],
    lead:{board:'7h6d5c',hero:'BB'},holding:'7s6s',
    intro:'14bb，UTG 開到 2bb，你在大盲拿 7♠️6♠️ 跟注。底池 5.5bb，兩家各剩 12bb。翻牌 7❤️6🔷5☘️。現在把 5☘️ 換成 8☘️，變成 8☘️7❤️6🔷。你還是兩對，對手也還有一大堆超對。',
    question:'如果把大盲的牌全攤開，哪一張翻牌比較適合主動下注？',
    feedback:'765 上大盲會先打將近六成，876 上只剩約一成六。先把 76 放回去，數一數大盲有多少牌比超對大，再看 UTG 的超對裡面，有哪些可以跟兩對打到接近五五開。',
    sections:[
      {title:'先看看兩家各有幾次機會下注',paragraphs:[
        '765 這張翻牌發一百次，大盲有五十次用 40% 底池以內的小注領打，還有八次打更大。UTG 等到大盲過牌的機會只剩四十一次左右。',
        '換成 876，大盲一樣有八次打超過 40% 底池，小注卻從五十次掉到八次。這時換 UTG 有八十四次機會考慮要不要下注。',
        '過到 UTG 時，兩次的延續下注頻率約 39% 和 42%，只差 3%。乘回實際過到他的次數，UTG 先下注的機會就差了一倍多。'
      ],chart:chart('同一張翻牌發 100 次，哪一家先下注？',()=>firstBets(run),
        '大盲少打的四十多次，約十九次換成 UTG 打，其餘多半兩家一起過牌。','raise',' 次')},
      {title:'大盲有幾種方法可以拿到順子？',paragraphs:[
        '765 上，拿 98 可以成最大的順子。98s 有四組，98o 有十二組，大盲翻前全部平跟。往下數，84 只跟同花的四組。最小的 43 則是同花和不同花全部跟注，合計三十六組。',
        '876 上，把這三手牌往上移一格，換成 T9、95、54。兩端的 T9 和 54 都有十六組，中間的 95 只有同花四組。加起來剛好一樣。',
        '再數一次 UTG。第一張沒有一手順子，第二張有 T9s。翻前 T9s 有 57% 開到 2bb，所以這裡要算四組乘上 57%，也就是 2.28 組。'
      ],chart:chart('照翻前實際入池的頻率加權，兩家各有幾組順子',()=>boards(run).flatMap(({board,label})=>
        ['BB','UTG'].map(s=>[s+' '+label,count(range(run,s,board),r=>r.category===4)])),
        '大盲兩次都有最大的順子。差別在第二次，UTG 也有機會拿到。',null,' 組')},
      {title:'順子底下還有哪些牌願意把底池造大？',paragraphs:[
        '765 上可以用 76、75、65 湊兩對。桌上每個點數各占掉一張，每手還有三乘三共九組，大盲三手都跟，留下二十七組。876 上換成 87、86、76，一樣二十七組。',
        '最後補上暗三條。大盲在 765 有三組 66 和 1.2 組 55，換到 876 只剩三組 66。把所有兩對以上加起來，除以各自能走到翻牌的總組數。大盲兩次都在 8% 多。',
        'UTG 在 765 只有 66、77 能中暗三條，876 又多了 88 和剛才的 T9s。原本大盲兩對以上的比例接近對手四倍，現在剩不到兩倍。'
      ],chart:chart('翻牌一發出來，兩對以上占各自範圍的多少',()=>shares(run,twoPlus),
        '兩對以上仍然是大盲比較多。接著回頭看 UTG 拿著一對，甚至還沒有一對的那批牌。')},
      {title:'一張 9 的價值差在哪裡？',paragraphs:[
        'UTG 拿 A9s，翻 765，缺一張 8 才能湊成順子。翻 876，轉牌來 T 或 5 都可以。K9s、Q9s、J9s、99 也都多等了一個點數。',
        '數一數這類下一張有兩種點數可以成順的牌。765 上 UTG 只有 A8s 和部分 88，共 6.19 組。876 上，把剛才那批 9 加起來，還有一手容易漏算的 A5s，總共 23.14 組。A5s 可以等 4 或 9。',
        '這些牌面對小注比較有本錢繼續。譬如大盲打 30% 底池，跟注只要拿回跟完底池的 18.75%。還有兩條街會下注，不能直接用這個門檻決定跟不跟，不過可以先想像一手 A high 多了四張成順機會，會有多難打掉。'
      ],chart:chart('還沒有順子，轉牌有兩種點數能成順的牌占多少',()=>shares(run,twoRanks),
        '大盲兩次都約四手有一手。UTG 從每二十五手一手，變成不到七手就有一手。')},
      {title:'同樣是超對，AA 和 99 會差這麼多嗎？',paragraphs:[
        '拿回 7♠️6♠️。假設 UTG 翻開 A♠️A☘️，兩家一路過牌到攤牌。從頂兩對變成底兩對，對這一手 AA 的權益居然一樣，都是 72.12%。',
        '這兩次 AA 都沒有接到旁邊的連張。把對手換成 9♠️9❤️，765 上已經多了四張 8 可以直接反超，876 上則有四張 T 和四張 5 可以成順，還有三張 8 會讓公共牌配對，兩對也會被反超。',
        '把剩下的 990 種轉河組合全部發完，平分的底池各算一半。底兩對對這手 99 只剩 51% 左右，光看「兩對打超對」很容易高估自己的優勢。'
      ],chart:chart('7♠️6♠️ 對指定一手超對，兩家攤牌的權益',()=>headsUp(run,'7s6s',[['AA','AsAc'],['99','9s9h']]),
        '換成還沒中對的 A♠️9♠️，76 的權益也從 80.91% 掉到 68.38%。')},
      {title:'只拿掉最大的順子，能不能把差距補回來？',paragraphs:[
        '把 UTG 的底牌收起底牌。依翻前開池的比例，先扣掉公共牌和自己的兩張牌，再算 76 對整段範圍的攤牌權益。765 有 83.58%，876 有 78.44%。',
        '先把兩邊的 T9s 一起拿掉。第一張幾乎沒變，第二張回到 79.38%，還是差了 4% 以上。再拿掉剛才數過的雙頭順，差距才縮到 2% 左右。',
        '這能解釋為什麼拿到同樣的兩對，願意跟注的超對和聽牌有多強很重要。這次只算攤牌，沒有重算兩家的下注策略。要決定 76 這一手該領打幾次，還得看對手怎麼跟、怎麼加注。'
      ],chart:chart('76 對 UTG，移除順子和能等兩個點數成順的牌前後',()=>removeFromRange(run,'UTG','7s6s',(r,b)=>r.category===4||twoRanks(r,b)),
        '這次多出來的威脅，一部分來自已經贏你的牌，一部分來自還落後、但很容易追上的牌。')},
      {title:'如果對手連一組順子都沒有呢？',paragraphs:[
        '固定剛才的 7❤️6🔷5☘️，同樣 14bb，換成 BTN 開池。98s 他在翻前直接推了，這裡連最大的順子都拿不到。再往下找，兩對以上居然只剩 0.12 組 77，因為 77 也有 96% 直接推。',
        '照理說大盲可以更放心下注才對。結果領打從接近六成掉到不到三成。把 BTN 的一手 K8o 翻出來，開池的頻率有 88%，光這手就有 10.56 組雙頭順。算上 88、J8s、K4s 這些牌，BTN 有將近兩成的牌能等兩個點數成順。',
        '再換回 UTG，把深度加到 17bb。UTG 有 28.5% 用 98s 開池，終於可能有最大順子。大盲反而更常領打。每 100 次發到這張 765，大盲約領打 76 次，光是小注就有 73 次。',
        '到 25bb，UTG 開到 2.1bb，98s 四組全開。這次大盲在 765 上又降到五成三左右，876 上約一成五。能不能拿到最大順子要看，還要看兩家有多少牌能跟小注，和跟注以後還剩多少籌碼。'
      ],chart:chart('固定彩虹 765，大盲對誰比較常先打',()=>sameRun.map(m=>
        [m.opener+' '+m.depth+'bb',flow(m,sample(m).peer).first]),
        '單看對手有沒有最大順子，還不足以判斷大盲對誰最常領打。','raise')},
      {title:'隨便一張三連張，大盲都可以這樣打嗎？',paragraphs:[
        '把 765 放回整組三連張裡面。這一組還有更高的連張，同一組點數也會出現兩張同花的牌面。三張同花另外統計。14bb 對 UTG，大盲平均只領打約 9%。剛才那張彩虹 765 是特別好打的一張。',
        '如果手上只有十個大盲，UTG 開到 2bb 的牌只剩 3.6% 左右。這時遇到 7🔷6❤️5❤️，雖然點數一樣，大盲只先打約 5%。深度和花色都變了，拿它提醒自己檢查條件，不能把整段落差都算在其中一項上。'
      ],chart:chart('UTG 開池、大盲跟注，整組三連張的大盲領打率',()=>lowRuns.map(m=>[m.depth+'bb',group(m,m.depth).bet]),
        '另兩個深度，12bb 平均只打 3.70%，20bb 則是 8.74%。先辨認是哪一種三連張，再考慮要不要打。','raise')}
    ],
    transfer:'大盲手裡換成 87，還能直接套用 76 對 99 的結果嗎？',
    resolution:'876 上，87 已經是頂兩對。轉牌再來 8，76 會輸給 99，87 卻變成葫蘆。同樣都領先超對，先看對手有哪幾張可以成順，再看公共牌配到哪個點數會讓自己被反超。',
    rule:'判斷一張連張面能不能常領打，先數雙方的順子和兩對，再看哪一邊有更多一對加雙頭順。大盲的強牌數量沒變，也可能因為對手多了一批能繼續的牌，少打很多小注。'
  }),

  study('sevens',sevens,'KTo',{
    title:'大盲兩次都有四成權益，怎麼只有 K77 想先打？',
    compare:sixes,tags:['小對面','領打','價值下注','KTo','QQ'],
    focusByNode:{'c14-CO':'QQ'},
    lead:{board:'Kh7h7d',hero:'BB'},holding:'KsTc',
    intro:'14bb，CO 開到 2bb，大盲拿 K♠️T☘️ 跟注。翻出 K❤️7❤️7🔷。現在把 K❤️ 換成 2❤️，變成 7❤️7🔷2❤️，手上的 KT 少了一對。這手牌當然變差了，整個大盲的範圍呢？',
    question:'第一張大盲有 39.99% 權益，第二張有 40.09%。如果拿到三條的機會也很接近，哪一邊比較有理由先打？',
    feedback:'大盲在 K77 有三成多會先打，772 上幾乎全過。兩邊都能拿 7，差別要從 7 下面那批牌去找。先從 CO 的 88 到 QQ 看起。',
    sections:[
      {title:'兩家的下注機會怎麼變了？',paragraphs:[
        'K77 上，大盲每一百次先打三十二次，全部都在 40% 底池以內。留給 CO 約六十八次下注機會，他用其中約 45% 下注。乘回來，兩家各先打三十次左右。',
        '翻出 772，大盲先打的機會不到一次，CO 面對過牌有 98.55% 下注。每發一百次這張翻牌，幾乎都會看到 CO 把籌碼放進去。',
        '剛才那兩個四成，都是大盲還沒行動時的權益。要解釋為什麼行動差這麼多，先找出換掉一張公共牌以後，哪些手牌從想跟對手拿價值，變成得考慮要不要跟注。'
      ],chart:chart('同一張翻牌發 100 次，兩家各有幾次先下注',()=>firstBets(sevens),
        'K77 兩家一起過牌約 38 次。換成 772，這樣的機會只剩一兩次。','raise',' 次')},
      {title:'先把兩家的 7 都找出來',paragraphs:[
        '兩家拿到 77，翻前一個直接推、一個反推，所以這裡都沒有四條。翻出 K77，大盲的 Q7o、J7o、97o、87o、76o 都留下來。桌上已經有兩張 7，每手還有六組不同花，光這五手就有三十組。',
        '換成 772，這三十組一組都沒少。K7 從葫蘆變三條，72 從三條變葫蘆，兩手還是都在三條以上。比較少見的是大盲翻前還會平跟 88% 的 KK，所以 K77 上也有 2.64 組最大的葫蘆。',
        'CO 的 KK 則全部開池。公共牌從 K 換成 2，少了三組葫蘆，22 又已在翻前全下，沒有新的葫蘆能補上來。兩家三條以上的占比，反而在 772 拉得更開。'
      ],chart:chart('還沒有人行動，三條或更好的牌各占多少',()=>shares(sevens,r=>r.category>=3),
        '假設大盲只要比較常有 7 就應該先打，會很難解釋 772 怎麼幾乎全部過牌。')},
      {title:'兩個四成，裡面各是什麼牌？',paragraphs:[
        '拿回 K♠️T☘️，在 K77 已經有 K 和 7 兩對。翻前 CO 的 KQo、KJo 全部直接推，能用更好踢腳贏你的 K 少了兩大批。對 CO 開池的整段範圍，KT 攤牌有約 75% 權益。',
        '換成 772，KT 掉到 38%，換一手 A♠️6☘️ 卻反過來，從 35% 回升到 47%。發出 2 以後，大盲的 A high 還能贏 KJ、K9、K8，很多 2x 也從只靠一張踢腳變成兩對。',
        '這裡只扣手牌和翻牌，用對手翻前開池的比重加權，每組都發完 990 種轉河牌。整段範圍平均起來差不多，不代表每手牌的變化也小。'
      ],chart:chart('大盲拿 KT 或 A6，對 CO 開池範圍的攤牌權益',()=>versus(sevens,'CO',[['KT','KsTc'],['A6','As6c']]),
        '772 上有更多 A high 還能贏對手的 K high。要用它們跟對手收兩條街的錢，就不像拿著一對 K 那麼容易。')},
      {title:'大盲拿 KT，最想找哪一批牌跟注？',paragraphs:[
        '假設 CO 把 Q♠️Q☘️ 翻開。K77 上，KT 只要避開對手補到葫蘆等少數情況，就能把底池收下來。換成 772，QQ 直接壓住了 T，就算轉牌中一張 T，大盲還是落後。',
        '再換成 8♠️8☘️。K77 上，對手從 QQ 換成 88，KT 的攤牌權益居然完全相同。772 上則不一樣，這次除了 K，轉牌來 T 也能超車。',
        '從 88 到 QQ，先扣掉自己拿走的一張 T，TT 就從六組剩三組。88 只開池 72%，剩 4.32 組。加上 99、JJ、QQ 各六組，總共 25.32 組。兩張翻牌都沒用到這五個點數，這批牌的組數一樣多。',
        '大盲拿 K♠️2☘️，對 CO 的整個開池範圍也有約 73% equity。QQ、JJ 仍然落後，K9、K8 卻從原本輸給 KT 的頂對變成壓制你的牌。從整體勝率看不出來的踢腳問題，到了大底池更值得注意。'
      ],chart:chart('K♠️T☘️ 分別對 Q♠️Q☘️ 和 8♠️8☘️',()=>headsUp(sevens,'KsTc',[['QQ','QsQc'],['88','8s8c']]),
        '改用 25.32 組口袋對一起算，KT 在 K77 有 89.69% 權益，772 只剩 16.76%。')},
      {title:'坐到 CO 的位置，這對 Q 怕什麼？',paragraphs:[
        '大盲的底牌先收起底牌。CO 拿 Q♠️Q☘️，對上大盲整段平跟範圍，在 K77 有 64.68% 權益，772 有 77.75%。',
        '把大盲剛好拿一張 K 的牌挑出來，K7 先不動，保留剛才數過的三條和葫蘆。K77 上這一批有 102.6 組，QQ 對它們只剩 8.41%。換成 772 有 133.26 組，QQ 對它們卻有 83.70%。',
        '試著把這批牌整段拿掉。第一張 QQ 少碰到很多壓著自己的 K，第二張反而少了一批原本能贏的 K high。兩次重算的結果差不到 1%。'
      ],chart:chart('QQ 對大盲，拿掉一張 K 搭配 7 以外的牌前後',()=>removeFromRange(sevens,'BB','QsQc',kingX),
        '13.07% 的差距消失了。這次保留大盲全部的 7 和慢打的 AA、KK，只改攤牌對手，沒有重算打法。')},
      {title:'明明領先，對手跟注能多賺多少？',paragraphs:[
        '回到 K77。假設大盲用 KT 打 20% 底池，5.5bb 的底池打 1.1bb，對手一定跟，之後兩家一路過牌。跟兩家從翻牌就過到底相比，雙方各多出 1.1bb，合計多了 2.2bb。',
        '對手拿 QQ，KT 平均拿回多出來的 2.2bb 乘上 91.57%，扣掉自己出的 1.1bb，約多賺 0.91bb。對手換成 AA，同一注反而少賺約 0.91bb。',
        '再看 AJ。兩張黑桃在這張翻牌已經做不出同花，換成兩張紅心就有同花聽牌。兩手都落後 KT，但被紅心 AJ 跟注，額外只賺約 0.15bb。這就是為什麼看能不能價值下注，還要問對手會用哪種牌跟。'
      ],chart:chart('K♠️T☘️ 在 K77 對四種可能的手牌',()=>[['QQ','QsQc'],['AA','AsAc'],['黑桃 AJ','AsJs'],['紅心 AJ','AhJh']].map(([name,combo])=>
        [name,showdown(sample(sevens).peer.board,'KsTc',combo)]),
        '這是固定對手一定跟的試算。實際領打還可能被棄牌、被加注，也可能錯過讓對手自己下注的機會。')},
      {title:'換到 17bb，拿 KT 還想跟誰打？',paragraphs:[
        '這次固定 K❤️6❤️6🔷，拿 K♠️T☘️ 比較 UTG 和 CO。扣掉手牌和公共牌，UTG 的 AK、KQ、KJ 還有 22.77 組，約占 14%。換成 CO，只剩 20.06 組，放進更寬的範圍約占 8%。',
        'KT 對 UTG 的攤牌權益約 71%，對 CO 約 76%。整段大盲在 K66 碰上 CO 也更常先打。不過 CO 現在會開池一部分 KQo 和 KJo，14bb 那個「碰不到」的條件已經改變。',
        '再把 K❤️ 換回 2❤️，兩家各自拿著 6 的那些牌還在，兩桌大盲又都先過牌超過 99%。'
      ],chart:chart('固定 17bb，對兩個開池位置的大盲領打率',()=>sixes.flatMap(m=>boards(m).map(row=>
        [m.opener+' '+row.label,flow(m,row).first])),
        '兩桌都只有 K66 明顯先打。旁邊那張牌剛好能壓過哪些口袋對，值得先想一次。','raise')}
    ],
    transfer:'如果大盲拿到的 K 踢腳很小，也能照著 KT 的結果看嗎？',
    resolution:'14bb 在 K77 拿 K♠️2☘️，對 CO 仍有 72.64% 權益。QQ、JJ 那批牌一樣落後你。但這次 CO 的 K9、K8 也能贏你，打到對手只肯用好 K 和 7 繼續，情況就不同了。',
    rule:'在小對面，除了比較誰比較常有三條，也把旁邊那一張和對手的口袋對排一排。能用一批普通的 K 向 88 到 QQ 拿價值，和只能靠少數三條去打，適合主動下注的牌會差很多。'
  }),

  study('hearts',mono,'KK',{
    title:'拿 KK，怎麼翻出 A 反而多了 5% 的權益？',
    seat:'CO',compare:[...singleSuit,...monoDepths,spot(20,'CO','mono','ip'),spot(30,'CO','mono','ip')],
    focusByNode:{[caller(mono)]:'86o'},
    tags:['同花面','同花面','阻擋','超對','聽牌','86o'],
    lead:{board:'8h7h5h',hero:'CO',afterCheck:true},holding:'KsKd',
    intro:'17bb，你在 CO 用 K♠️K🔷 開到 2bb，大盲跟注。第一張翻牌是 8❤️7❤️5❤️。第二張把 7❤️ 換成 A❤️，變成 A❤️8❤️5❤️。兩次大盲都過牌。',
    question:'第二次的 KK 已經贏不了一對 A。對大盲翻前跟進來的那些牌，怎麼還可能有更高的權益？',
    feedback:'這次確實有更多牌已經贏你。不過，剩下那些還輸你的牌，追上來的機會也變小了。先從 CO 整個範圍怎麼下注開始看，再用一手 86 把兩個效果拆開。',
    sections:[
      {title:'CO 在哪張同花面比較常下注？',paragraphs:[
        '大盲過牌後，CO 在 875 用 56.52% 的牌下注，A85 則是 98.67%。每 100 次輪到 CO，換成 A85 多了約 42 次下注。先看不超過四成底池的小注，就多了約 30 次。',
        'A85 的大注也變多了。如果只用一個方向解釋，例如 CO 拿到 A 可以價值下注，還得回答另一個問題。這些原本能拿來價值下注的超對，現在怎麼辦？',
        '先把 KK 放回去。兩次都有三張紅心，看看是誰帶進來的同花最多，再看兩家沒拿到同花的牌。'
      ],chart:chart('大盲過牌後，CO 有多少牌打小、多少牌打得更大',()=>sizes(mono,'875','A85'),
        '大盲在 875 還有約 2% 先打，A85 幾乎全過。圖上兩張牌面都從過到 CO 以後算起。','raise')},
      {title:'下注比較多的那一次，CO 反而比較少同花',paragraphs:[
        '875 上，紅心 AK、AQ、AJ、AT、A9 都在 CO 開池的範圍。大盲拿 AKs、AQs、AJs，翻前已經再加注，能留下的 A high 同花少了一批。',
        'A❤️ 出現在公共牌，每手紅心 Ax 都不見了。大盲卻補回 K❤️7❤️、Q❤️7❤️、J❤️7❤️，還有很多小一點的同花。算上同花順，CO 的同花占比從略多於大盲，變成少了 1% 左右。',
        '換看兩對、三條和一般順子。875 上，CO 這一批只有 2.71%，大盲有 6.98%。A85 上，CO 的 A8、A5 都能中兩對，AA 變暗三條，整批加起來有 7.64%，大盲則剩 2.86%。'
      ],chart:chart('剛發出翻牌，兩家已經有同花或同花順的比例',()=>shares(mono,r=>r.category>=5),
        '只數同花會看反。A85 還有一整批贏得過一對，想跟較差的一對和聽牌拿價值的手牌。')},
      {title:'現在拿回 KK，先分成有紅心和沒紅心',paragraphs:[
        '從大盲翻前跟注的每手牌出發，按實際跟注比例加權，再扣掉已知的五張牌。每組合法手牌都發完 990 種轉河組合，平手各拿一半。這裡先不讓大盲選擇過牌或下注。',
        '沒有紅心的 K♠️K🔷，在 875 約 61% 權益，A85 約 65%。把黑桃 K 換成紅心 K，兩邊都增加接近 20%，可是 A85 仍然比較高。',
        '會不會是大盲所有的 A 都在翻前推光了？像 A7o 大盲會全部跟注，A8o 跟 96.6%，A9o 跟 79.4%。要檢查這個解釋很簡單，先把現在就贏 KK 的牌挑出來。'
      ],chart:chart('KK 對大盲，換掉一張公共牌前後的攤牌權益',()=>versus(mono,'BB',kings),
        '有沒有拿著紅心 K 影響很大，卻沒有改變兩張翻牌的順序。')},
      {title:'哪一邊有更多牌已經贏了 KK？',paragraphs:[
        '先固定 K♠️K🔷。875 上，大盲的 AA、兩對、順子和同花都贏你。A85 上多了那批 Ax，原本像 96、64 拿到的順子卻消失了。全部加起來，大盲目前領先的比例從 13.36% 升到 16.08%。',
        '再把落後 KK 的牌分兩組。拿一張紅心，或轉牌只要來一個合適的點數就可以成順，先算有聽牌。兩種都聽的只算一次。其餘放另一組，這些牌可能還能靠補到兩對或三條贏你。',
        '875 上，大盲還落後、但已經同花聽牌或順子聽牌的牌占了整個範圍的 56.52%。A85 上少了將近 19%。只看 KK 目前贏的那些牌，KK 對它們能拿回的底池從 68.28% 升到 76.40%。'
      ],chart:chart('面對沒有紅心的 KK，大盲目前領先或仍落後但有聽牌的比例',kingsOpponents,
        '領先的牌增加不到 3%，有聽牌能追的卻少了很多。這裡的聽牌只看轉牌能否成牌，沒有把每張都當成有效勝張。')},
      {title:'大盲只有一對 8，怎麼能分到六成多的底池？',paragraphs:[
        '翻開大盲的 8☘️6❤️。在 8❤️7❤️5❤️ 上，雖然現在只有一對 8，轉牌來 9 或 4 都能成順，來紅心可以成花，來 8 或 6 也能反超。9❤️ 和 4❤️ 同時完成順子和同花，只能各算一次。',
        '對這手 86，沒有紅心的 KK 最後居然只剩 34.44% 權益。換成 A❤️8❤️5❤️，少掉中間那張 7，單來一張 9 或 4 都不夠了。KK 回到 48.38%，還是稍微落後。',
        '現在把 K♠️ 換成 K❤️。875 上，大盲補到一般同花時，KK 會有更大的花。但 9❤️ 或 4❤️ 會讓大盲直接拿到同花順。A85 上，連這兩張紅心也不能讓大盲靠下一張反超了。',
        '再把大盲的 8☘️6❤️ 換成 8☘️6🔷。875 上它還能補順，也能補兩對和三條。只少了 6❤️，K♠️K🔷 的勝率就從 34.44% 回到 54.09%。兩家誰比較有機會贏，光換這一張花色就會對調。'
      ],chart:chart('大盲固定 8☘️6❤️，兩種 KK 各有多少攤牌權益',()=>kings.flatMap(([name,hand])=>boards(mono).map(({label,board})=>
        [name+' '+label,showdown(board,hand,'8c6h')])),
        '同樣一對加同花聽牌，拿掉順子的機會以後，大盲碰上有紅心的 KK，權益從約 39% 降到 16%。')},
      {title:'紅心 K 的價值，多少來自擋住同花？',paragraphs:[
        '回到整段大盲範圍。875 上，你拿到 K❤️，對手就少了八組 K high 同花。A85 上，對手還少掉一組 K❤️7❤️，總共少九組。這會讓兩種 KK 碰到不同的手牌。',
        '想把這個影響分開看，可以再發一次。只讓大盲拿兩次都合法的組合，也就是同時去掉帶 K♠️ 或 K❤️ 的手牌。轉牌和河牌照各自真正拿到的 KK 發，沒拿在手上的那張 K 還是可以發出來。',
        '對手拿到的牌和比重都一樣了，有紅心的 KK 在 875 仍多出約 17%，在 A85 多出約 18%。就算不靠擋掉對手的成花，自己可以補更大的花，仍然非常有價值。'
      ],chart:chart('只發給大盲兩次都拿得到的牌，重新算 KK 的權益',()=>kings.flatMap(([name,hero])=>boards(mono).map(({label,board})=>
        [name+' '+label,equity(mono,'BB',board,hero,r=>!r.combo.includes('Ks')&&!r.combo.includes('Kh'))])),
        '前面 KK 對 86 是固定一手。現在用同樣的方式比大盲整段範圍，沒有讓兩家重新選擇打法。')},
      {title:'加到 25bb，下注次數差不多，尺寸呢？',paragraphs:[
        '固定 CO 對大盲。25bb 的 CO 改成開到 2.1bb，大盲跟注，底池有 5.7bb，兩家各剩 22.9bb。這時 CO 在 875 約五成三下注，在 A85 還是接近全打。',
        '特別看 A85。17bb 打超過 40% 底池的牌占 16.87%，25bb 變成 30.38%。同樣的下注次數，這兩種情況碰到大注的機會卻差了將近一倍。',
        '假設兩家希望打到河牌全下，每條街都下一樣的底池比例，而且對手一路跟。17bb 在翻牌有 5.5bb，後手 15bb，三條街各打約 43% 就夠。25bb 換成 5.7bb 配 22.9bb，每條街要打到 54% 左右。每次跟注後，底池會增加兩倍下注量。這是用後手估算的尺寸，真正哪些牌會連打三次還得另查。'
      ],chart:chart('固定紅心 875 和 A85，過到 CO 以後的下注頻率',()=>monoDepths.flatMap(m=>boards(m).map(row=>[m.depth+'bb '+row.label,row.bet])),
        '同樣都接近全打，深一點的那桌可以把一部分籌碼提早放進去。','raise')},
      {title:'換成別的位置，還能這樣看嗎？',paragraphs:[
        'CO 開池、大盲平跟，深度加到 20bb，沒紅心的 KK 在這兩張牌面分別有 60.08%、64.74%。到 30bb 是 60.29%、63.05%。相同的計算仍然看得到 A85 比較高，幅度已經縮小。',
        '改從 17bb 整組同花面來看。過到開池方以後，UTG 約 97% 下注，CO 約 90%，BTN 約 85%。就算只看 CO，剛才的 875 也比整組平均少打 30% 以上。',
        '現場拿到 KK，先看自己有沒有那張紅心，再把對手的一對加聽牌攤開來想。拿 8☘️6❤️ 的人肯不肯跟注是一個問題，被他跟注的時候到底誰比較開心，又是另一個問題。'
      ],chart:chart('17bb，大盲過牌後，各位置在同花面的平均下注頻率',()=>singleSuit.map(m=>[m.opener,group(m,m.depth).bet]),
        '整組數字可以幫忙判斷偏高或偏低。要決定某手 KK 要不要打、要打多少，還得看這張翻牌上每手牌的解。','raise')}
    ],
    transfer:'如果對手在 875 拿的 86 連一張紅心都沒有呢？',
    resolution:'換成 8🔷6☘️，雙頭順和補到兩對的機會還在，K♠️K🔷 的權益卻從 34.44% 回到 54.09%。一張花色就能換掉比較有機會贏的那一家。',
    rule:'先分清楚哪些牌現在領先，再看落後那一群有多少機會追上。即使多了一張比口袋對大的公共牌，只要拆掉了夠多對子加聽牌的組合，這對 KK 仍可能多拿回一部分底池。'
  }),

  study('pocket',pocket,'77',{
    title:'大盲拿 77，三桌都能打掉約三分之二，為什麼只對後位推？',
    compare:[...doubleGaps,...pairStudy,spot(25,'BTN','gap2')],extra:openers.map(facingJam),
    tags:['口袋對','反推','暗三條','雙缺口','領打','77'],
    focusByNode:Object.fromEntries(openers.map(s=>[facingJam(s),'66'])),
    holding:'7s7c',
    intro:'25bb，UTG 開到 2.1bb，輪到你在大盲拿 7♠️7☘️。先跟進去，等一下要看兩張能中暗三條的翻牌。現在想像同一手牌，開池的人換成 CO 或 BTN。',
    question:'假如你把剩下的 24bb 全推出去，三位對手都差不多每三次有一次跟注全下，還有什麼理由要分開打？',
    feedback:'面對 UTG，77 有 96.4% 平跟，少量加到 7.5bb。換成 CO 和 BTN 就全部直接推。分開看對手棄牌和跟注的時候你各賺多少，再把平跟那批牌帶到翻後。',
    sections:[
      {title:'推比跟好，和推比棄牌好，差在哪？',paragraphs:[
        'UTG 開池，大盲拿 77 全下比棄牌多賺 0.973bb。但只補 1.1bb 平跟，能多賺 1.224bb。加到 7.5bb 也是 1.224bb，兩者在資料精度內打平。',
        '換成 CO，平跟更賺了，有 1.524bb。只是這次推能賺 2.355bb。小一點的 3bet 加到 7.1bb 賺 2.208bb，也比不上推。',
        '對 BTN 也一樣，平跟有 1.712bb，推卻有 2.907bb。三桌的平跟價值是一路上升的。真正需要解釋的，是為什麼全下的價值上升得更快。'
      ],chart:chart('大盲拿 77，直接全下比平跟多賺多少',()=>bySeat(s=>gap(caller({...pocket,opener:s}),'77','RAI','C')),
        '負值代表平跟比全下更賺。面對 UTG，平跟和 3bet 到 7.5bb 的 EV 在小數第三位仍然相同。','jam','bb')},
      {title:'後位開得寬，會不會也棄得比較多？',paragraphs:[
        'UTG 開池約 18%，CO 約 34%，BTN 約 45%。BTN 確實比前位多開了不少牌，其中許多遇到全下就得棄牌。',
        '可是每次都要除以他自己開池的那些牌。先固定大盲拿 77，把對手拿不到的組合扣掉，再照他面對全下時各手牌的跟注頻率加權。結果 UTG 約 32% 跟注，CO 約 34% 跟注，BTN 約 33% 跟注。',
        '這一步先看兩家手牌的阻擋，還沒考慮另外六家棄掉了哪些牌。三桌都差不多有三分之二的機會直接收走底池，而且每次收的都是同一筆 4.6bb。'
      ],chart:chart('扣掉大盲的兩張 7，開池方用多少開池範圍跟注全下',()=>bySeat(s=>round(100*call77(s).share)),
        '照這個估算，CO 甚至比 UTG 更常跟。光靠對手棄牌，解釋不了 77 為什麼要全部直接推。','call')},
      {title:'把對手願意跟注全下的口袋對攤開來',paragraphs:[
        '先找 66。UTG 會開 66，面對大盲全下卻全部棄牌。他用來跟注全下的口袋對從 88 才開始，六組裡有 71% 跟注；再往上 99 到 AA 一共三十六組，每次都跟注全下。',
        '合計有 40.26 組口袋對比你大。UTG 拿來跟注的總共約 75.44 組，超過一半的時候你只剩兩成左右的權益。',
        'CO 和 BTN 都把 88 補成六組。贏過你的口袋對增加到四十二組，跟注全下總數卻變成約 143 組和 187 組。光是 CO 就多了 55、66 十二組會跟注到底，讓你反過來有八成左右的權益。'
      ],chart:chart('已經決定要跟注全下的牌裡面，88 到 AA 占多少',()=>bySeat(largerPairs),
        '這次只除以跟注全下的部分。大對子的組數稍微增加，在跟注裡的比重反而降到不到三成。')},
      {title:'如果後位也不拿小對子跟注呢？',paragraphs:[
        '先用單挑攤牌權益表估算。UTG 跟注全下時，77 約有 35% 權益，對 CO 約 46%，對 BTN 約 49%。',
        '把 CO 會跟注的 55、66 拿掉，重算剩下那批跟注，77 還有 42.34%。BTN 再多去掉 44，77 仍有 45.58%。兩桌都比對 UTG 高出一截。這次只改變跟注的組成，沒有讓雙方重新求解。',
        '回頭找 AJo 和 ATo。UTG 兩手都有開，碰上全下都棄牌。CO 和 BTN 兩手都跟注，光這裡就有二十四組。跟這些兩張高牌打到攤牌，77 還稍微領先。比起撞到 88，差別就大了。'
      ],chart:chart('被跟注以後，先只看兩家手牌，77 有多少權益',()=>bySeat(s=>round(100*call77(s).eq)),
        '就算拿掉 77 最喜歡撞見的小對子，對上後位仍然比較少被大對子壓住。')},
      {title:'固定三桌都每三次跟注一次，試算全下能賺多少',paragraphs:[
        '前面六家棄牌也會影響剩下的牌。依座位順序帶入每一家實際的棄牌範圍，每桌模擬 1,024 萬次。被跟注的時候，77 對 UTG 的權益約 34.38%，對 CO 約 43.16%，對 BTN 約 46.14%。',
        '你已經放了 1bb 大盲，現在還要推 24bb。對手跟注後，兩家各 25bb，加上小盲和前注，底池一共 51.5bb。遇到 UTG 跟注全下，平均分回 51.5 乘上 34.38%，扣掉 24bb，這一次約虧 6.29bb。',
        '假設打三次，有兩次直接收走 4.6bb，另一次平均虧 6.29bb。加起來再除以三，每次約賺 0.97bb。對 BTN，被跟注那次只虧約 0.24bb，同樣三次拿兩次底池，平均就能賺到 2.99bb。'
      ],chart:chart('假設各位置都恰好每三次跟注一次，77 全下相對棄牌的試算',()=>bySeat(s=>round((2*4.6+51.5*calledEquity[s]-24)/3)),
        '先固定跟注率，只改被跟以後的勝率，已經足以讓全下和平跟的排序翻轉。實際行動的 EV 看第一段。','jam','bb')},
      {title:'哪些口袋對能留到翻後？',paragraphs:[
        '先發回原來那桌。25bb 對 UTG，大盲跟注裡還有完整的 22、33，以及一部分 44 到 88，共 34.91 組。對 CO 和 BTN，連一組口袋對都沒有。',
        '把深度減到 20bb。對 UTG，77 有 43.5% 加到 6bb，剩下全部直接推，這時也不會用 77 平跟。對 CO 反而留了 4.92 組口袋對。翻開那幾組，清一色是 AA，這棵翻前決策樹在大盲只提供棄牌、跟注和全下。',
        '加到 30bb，77 對 UTG 全部跟注，對 CO 還是全部直接推。要推斷大盲平跟裡有沒有暗三條，先看對手的位置和那個深度能選的加注大小。'
      ],chart:chart('從 25bb 往兩邊看，大盲平跟裡有幾組口袋對',()=>pairStudy.map(m=>[
        m.opener+' '+m.depth+'bb',before(caller(m),'C',...pocketPairs)
      ]),'同樣是平跟，20bb 對 CO 有口袋對，卻一手中小對子都沒有。','call',' 組')},
      {title:'現在翻出暗三條',paragraphs:[
        '回到 25bb 對 UTG，你跟注後 1.1bb，底池 5.7bb，雙方各剩 22.9bb。翻出 7❤️6🔷3☘️。先把手裡那兩張 7 收起底牌，算大盲所有可能的暗三條。',
        '公共牌各用掉一張，剩下三組 77 乘上 96.4%，三組 66 乘上 90.8%，再加上三組 33。總共 8.616 組。把 3☘️ 換成 T☘️，變成 T☘️7❤️6🔷，TT 已經再加注，直接少三組。',
        '如果翻前是 CO 開池，大盲兩張翻牌都沒有暗三條。這一桌的大盲當然也不能再假設手上還有 77。'
      ],chart:chart('扣掉公共牌，大盲跟注範圍裡能中幾組暗三條',()=>onGapBoards((m,{board})=>
        count(range(m,'BB',board),r=>r.category===3)),
        '只有對 UTG 那桌，你手上的 7♠️7☘️ 能走到這裡。分別對 UTG 的開池範圍發完轉河，兩次權益約 94% 和 90%。',null,' 組')},
      {title:'沒有暗三條，領打的次數反而更多？',paragraphs:[
        '763 上，大盲對 UTG 先打約 41%，對 CO 反而先打約 46%。這兩桌都有十六組 54。再加上 76 九組、73s 和 63s 各兩組，光順子和兩對就有二十九組。兩位開池方卻連一組 54 都沒有。',
        'T76 上，大盲對誰都幾乎全過。這次能做順子的牌換成 98，兩個開池位置都會留下四組 98s，還各多出三組 TT。大盲對 CO 明明還是有 5.43% 兩對以上，比 763 的 3.92% 更多。'
      ],chart:chart('兩張翻牌，大盲面對不同開池方的領打率',()=>onGapBoards((m,row)=>flow(m,row).first),
        '兩桌在 763 上的領打都用小注。想知道為什麼有理由打這麼多，還要找對手哪些牌被打了會很為難。','raise')},
      {title:'發一張 T，讓哪些手牌比較好繼續？',paragraphs:[
        '拿 CO 的 Q9o 來看。763 上，Q 和 9 都有機會中頂對，卻沒有哪一張轉牌能直接湊成順子。換到 T76，轉牌來 8 就有順子。再看 KT，從兩張高牌直接變頂對。',
        '把兩張底牌都大過公共牌、沒中對、下一張又不能成順的牌挑出來。763 上，UTG 約有 65% 是這種牌，CO 約 58%。換成 T76，兩邊都大幅減少。',
        '大盲拿著 A♠️7🔷 打小注，如果 Q9 願意跟注，現在還是你領先。對方棄牌也放棄了補 Q 或 9 反超的機會。換成 T76，KT 已經贏你，Q9 又有機會追到順子。對 CO 翻前開池的範圍，這手 A7 的攤牌權益從 69.14% 降到 57.78%。'
      ],chart:chart('開池方剩下多少沒中對、沒順子聽牌的兩張高牌',()=>onGapBoards(looseOvers),
        '這一欄是小注可能影響的牌，裡面仍有能繼續的組合。若要知道哪一手真的會棄牌，還得看面對該尺寸的回應。')}
    ],
    transfer:'實戰遇到一位開很寬，但只用大對子和 AK 跟注全下的人，拿 77 還能直接沿用 BTN 的全下 EV 嗎？',
    resolution:'這時有兩件事方向相反。被跟注以後權益下降，直接拿下 4.6bb 的機會卻變多。先用對手真正願意跟注的牌重算這兩項，再拿結果和平跟的價值比較。只改其中一項，很容易調錯方向。',
    rule:'翻前比較全下和平跟，拆成對手棄牌時拿多少、跟注全下時還剩多少。到了翻牌，先扣掉被推走的牌，再一起找大盲還有哪些強牌、小注能讓對手放棄什麼。'
  })
];
