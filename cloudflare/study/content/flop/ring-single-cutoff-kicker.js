import {sizes,range,count,equity} from './short-report-study.js';
import {spot,lesson,step,river,shovePrice,lastBet,delayedBet} from './ring-single-study.js';
import {rankDraws} from '../../postcombo.js';
import {raiseNow} from './ring-single-raise.js';
import {secondShot} from './ring-single-barrel.js';

const twoKings=spot(35,'UTG+1','CO','pairHigh','oop','matched');
const paired=['KdKcJh','AhKdKc'];
const six='Kh6h';
function raiseSmallKing(index,mode){
  const first=r=>!index||r.category>=3||r.hand.includes('A')||['QQ','JJ','TT'].includes(r.hand);
  return raiseNow(twoKings,'UTG+1',paired[index],six,2.3,8,r=>{
    if(r.category>=6)return 'jam';
    if(r.category===3)return 'call';
    const best=index?r.hand.startsWith('AQ'):r.hand.startsWith('AJ')||r.hand==='AA';
    const more=index?r.hand.includes('A'):r.hand.includes('J')||r.hand==='AA';
    return (mode==='best'&&best)||(mode==='wide'&&more)?'call':'fold';
  },first);
}

export const smallestKing=lesson('smallest-king',twoKings,'K6s','KJo',['三條','小踢腳','加注保護'],{
  lead:{board:paired[0],hero:'CO'},holding:six,
  title:'KKJ 拿 K6，沒有更小的 K 會跟，還能加注嗎？',
  intro:'35bb，UTG+1 開到 2.2bb，LJ 和 HJ 棄牌。你在 CO 拿 K❤️6❤️ 平跟，身後都棄。翻牌 K🔷K☘️J❤️，底池 6.9bb。對方打 2.3bb，你有三條 K。',
  question:'假設你加到 8bb，對手連 AA 或 AJ 都棄，願意跟的三條至少和你一樣大，葫蘆還會再推。這一注會比只跟少賺多少？',
  feedback:'先算跟你加注的那批，再想想你只跟 2.3bb 會讓哪些牌看見轉河。加注被跟時常常輸，還得算算沒人跟的時候。',
  sections:[
    step('你拿到的，剛好是對手翻前最小的 K',[
      'CO 拿 K6s 約 94% 棄牌，只有 6% 平跟，跟注的 EV 約負 0.001bb，和棄牌的差距可能是收斂誤差。這次你跟了。UTG+1 的 K6s 約開 76%，踢腳再小的 K 都不開。',
      'KKJ 上 UTG+1 約 99% 會打，拿什麼牌都有可能。換成 A❤️K🔷K☘️，他只打約 52%，小注差得更多。這兩張牌面同屬高張配對，家族平均約打 63%。'
    ],'UTG+1 在 KKJ 和 AKK，分別有多少牌打小注、大注？',()=>sizes(twoKings,'KKJ','AKK'),
    '兩次都翻到三條，你在 AKK 上卻更少等到他主動放籌碼。他的三條和葫蘆比之前少了嗎？','%','raise'),
    step('兩次一樣多，連拆開算也一樣',[
      '先別看你手上的牌。兩張翻牌，UTG+1 各有 40.46 組三條以上。拿起 K❤️6❤️，所有帶 K❤️ 的 Kx 都不見了，連 KK 也消失。剩下的三條兩次都是 15.23 組。',
      'KKJ 上他還有三組 JJ，K♠️ 配剩下三張 J 各有一組。AKK 上變成三組 AA 和 K♠️ 配剩下三張 A。這六組都贏你。'
    ],'UTG+1 翻前開池的三條以上，扣掉 CO 的 K❤️6❤️ 後剩幾組三條、幾組葫蘆？',
    ()=>paired.flatMap((b,i)=>{
      const name=i?'AKK ':'KKJ ',after=range(twoKings,'UTG+1',b,six);
      return [[name+'原本合計',count(range(twoKings,'UTG+1',b),r=>r.category>=3)],
        [name+'餘三條',count(after,r=>r.category===3)],[name+'餘葫蘆',count(after,r=>r.category===6)]];
    }),
    '差別不在強牌組數。對方開池的其餘牌，哪些會先打，哪些會跟你的加注，都會影響你要不要加。',' 組'),
    step('只要你加注，他就肯把兩對全棄',[
      '先作一個對加注拿價值很不利的假設。KKJ 上對方拿所有牌打 2.3bb。AKK 上只拿三條以上、帶 A 的牌、QQ、JJ 和 TT 打。你加到 8bb，兩次他都拿三條跟、葫蘆推，其他全棄。',
      '只要遇到全下，你得再補 24.8bb，打光共 72.5bb，至少要約 34%。在 KKJ，你補到 6 做出 K 滿 6，還能贏 JJ 的 J 滿 K。到了 AKK，同樣補一張 6 卻贏不了 AA。兩次你都跟不起。'
    ],'K❤️6❤️ 加到 8bb，被三條跟、被葫蘆推，各有多少權益？',
    ()=>[...paired.flatMap((b,i)=>{
      const x=raiseSmallKing(i,'none'),name=i?'AKK ':'KKJ ';
      return [[name+'遇三條',x.callEq],[name+'遇葫蘆',x.jamEq]];
    }),['跟推門檻',shovePrice(twoKings,8)]],
    '對上跟注的牌，你也只有三成上下。若加注真的有好處，只能從對手棄牌的時候找。'),
    step('打掉約 8% 權益，平均值多少？',[
      '先約定你只跟，或他跟你的加注，就不再下注，發完轉河。KKJ 上對方約 89% 會棄給你的加注。這批牌若你只跟，原本能分到 11.5bb 底池的約 8%。讓它們現在棄牌，每次加注平均就多賺約 0.82bb。',
      '剩下約 8% 遇到三條跟，兩人又各放進 5.7bb，你分不到一半，平均少賺約 0.17bb。另約 3% 他拿葫蘆推，你棄牌，比只跟少拿約 0.22bb。合在一起竟還多約 0.43bb。'
    ],'CO 面對 2.3bb 直接棄牌算零，試算只跟和加到 8bb 各能賺多少',
    ()=>paired.flatMap((b,i)=>{
      const x=raiseSmallKing(i,'none'),name=i?'AKK ':'KKJ ';
      return [[name+'只跟',x.flat],[name+'加注',x.raise]];
    }),
    'AKK 的對手約有 79% 會棄，這些牌原本有約 10% 權益。這一次加注也多賺約 0.30bb。若只跟能讓對手拿那些牌繼續詐唬，這裡沒把下一注算進去。','bb'),
    step('想靠跟注拿價值，先看他肯不肯用 A 或 J 跟',[
      '先讓 KKJ 的對手把 AA 和 AJ 加進跟注，AKK 的對手只多跟 AQ。KKJ 上你加注比只跟多賺約 0.85bb，AKK 上則多約 0.68bb。',
      '接著 KKJ 再多跟所有帶 J 的兩對，AKK 則連小 A 也跟。這次輪到 AKK 的加注更划算。因為他在 AKK 第一注就帶了超過六十組 A 和 K 兩對，這批牌願意跟，你才能真的拿到價值。'
    ],'從沒有兩對跟到小踢腳也跟，CO 加到 8bb 比只跟多賺多少？',
    ()=>paired.flatMap((b,i)=>['none','best','wide'].map((mode,j)=>[
      (i?'AKK ':'KKJ ')+(i?['無兩對','加 AQ','所有 A']:['無兩對','加 AA、AJ','再加 Jx'])[j],
      raiseSmallKing(i,mode).delta
    ])),
    '對方會不會拿更小的 K 跟，這裡已經確定不可能。要判斷值得加多大，得看他會跟到哪一手兩對。','bb'),
    river(['CO','UTG+1'],paired[0]+'Qh',six,['AsKs','KsQs','KsJs','JcJd'],'Ah',
      'KKJ 轉 Q❤️，還想看到河牌 A❤️ 嗎？',[
        '對手若拿 A♠️K♠️，A❤️ 讓你成花，卻讓他做出 K 滿 A。九張紅心只剩八張能贏。另有三張 6 讓你獨贏，三張 J 和三張 Q 平分。',
        '換成 K♠️Q♠️。再來紅心已經沒用了，你只剩兩張 Q 能平分。對手如果是 J☘️J🔷，剩下的 K♠️ 能做四條，三張 6 和三張 Q 也能讓你做出更大的葫蘆。'
      ],'你翻牌有三條還有後門花，能走到多遠仍要看對方另一張牌，是跟你比踢腳還是已經做成葫蘆。')
  ],
  rule:'最小踢腳的三條想加注，先算能打掉多少還有機會反超的牌，再看哪些兩對肯跟。若你預期對手拿弱牌會再打一注，記得把只跟留他下注的好處加回來。',
  transfer:'KKJ 轉 Q❤️，對手改拿 K♠️J♠️。河牌來 6，能讓你反超嗎？還有哪五張能讓你分到底池？',
  resolution:'來 6 你只有 K 滿 6，他已經是 K 滿 J。剩下兩張 J 讓你也有 K 滿 J，三張 Q 讓你們同樣是 K 滿 Q，五張都只能平分。'
});

const lowAce=spot(40,'UTG+1','CO','aceWet','oop','matched');
const lowFlops=['Ah9h8d','Ah9h2d'];
const three='Ad3d';
const strong=r=>r.category>=2;
const top=r=>r.category===1&&r.hand.includes('A');
const redDraw=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const holdsEight=r=>redDraw(r)&&r.hand.includes('8');
const bets=r=>strong(r)||top(r)||redDraw(r);
function threeGroups(measure){
  return lowFlops.flatMap((b,i)=>[strong,top,redDraw].map((keep,j)=>[
    (i?'A92 ':'A98 ')+['兩對起','頂對','聽花'][j],measure(b,keep)
  ]));
}
const cost=(b,h,next=()=>false)=>secondShot(lowAce,'UTG+1',b,h,5,bets,11,next);

export const weakestAce=lesson('weakest-ace',lowAce,'A3s','K8s',['頂對','後門花','後門順','面對第二槍'],{
  lead:{board:lowFlops[1],hero:'CO'},holding:three,
  title:'A92 的 A3 已經贏不了任何一張 A，怎麼比在 A98 更能跟？',
  intro:'40bb，UTG+1 開到 2.3bb。你在 CO 拿 A🔷3🔷 平跟，其餘人都棄。翻牌 A❤️9❤️2🔷，底池 7.1bb，對方打 5bb。連 A2 都有兩對，你找不到一手比你更小的頂對。',
  question:'把 2🔷 換成 8🔷，翻牌 A❤️9❤️8🔷。現在你至少贏 A2。面對同一筆 5bb，你比較想在哪張翻牌跟注？',
  feedback:'先數他開池的 88 和 22。再讓對手拿 K❤️8❤️ 看一次。他聽花的張數沒變，卻多了幾張牌能讓你輸掉底池？',
  sections:[
    step('先找出這一注有多常出現',[
      '你在 CO 拿 A3s 約有 24% 平跟，其餘棄牌。跟注的 EV 約負 0.001bb，這麼小的差距可能來自收斂誤差。到了單 A 聽花面，UTG+1 平均約有 26% 會打。',
      'A98 他打到約 39%，A92 只有約 26%。不過你面對的 5bb 超過四成底池，單看較大注，A92 反而略多。'
    ],'UTG+1 在兩張單 A 聽花面，分別有多少牌打小注和大注？',()=>sizes(lowAce,'A98','A92'),
    '報表沒有給你這一筆 5bb 是哪些牌打的。先固定兩次都拿兩對以上、所有頂對和雙紅心下注，這是用來比較的假設。','%','raise'),
    step('同樣四十四組頂對，改變的卻是其他牌',[
      '你拿 A🔷3🔷，UTG+1 的 A2s 和 A8s 翻前都全開。A92 有兩組 A2s 變成兩對，A98 則有兩組 A8s 變成兩對。兩次都留下四十四組頂對。',
      '差別先看口袋對。88 全開，22 只開 7.6%，各扣掉一張公牌，三組 88 對上 0.228 組 22。再加上 A98 還有兩組 98s，A92 卻沒有 92，兩對以上差了將近五組。'
    ],'扣掉 CO 的 A🔷3🔷，假設下注的三類牌各有幾組？',
    ()=>threeGroups((b,keep)=>count(range(lowAce,'UTG+1',b,three),keep)),
    '兩次的紅心聽牌一組都沒換。K❤️8❤️ 在 A98 有一對，計在聽花這一列，沒有算進頂對。',' 組'),
    step('A3 確實很怕對手拿著另一張 A',[
      '只對頂對，你在兩張翻牌都分不到三成。面對兩對以上，則只剩一成左右。即使 A92 少了幾組暗三條，單靠這兩批也跟不起。',
      '你想碰上的是聽花。在 A98 對這批牌約有 54% 權益，到了 A92 卻有約 62%。除了 8❤️ 會因為公牌而多中一對，J❤️T❤️ 在 A98 還能用 Q 或 7 成順，A92 卻沒有雙頭順。'
    ],'發完轉河，A🔷3🔷 對三種下注分別有多少權益？',
    ()=>threeGroups((b,keep)=>equity(lowAce,'UTG+1',b,three,keep)),
    '你補 5bb 以後底池 17.1bb，如果不必再跟第二槍，門檻約 29.24%。把這三批牌按組數合起來，A98 約 27.5%，A92 約 30.2%。'),
    step('對手如果不打帶 8❤️ 的組合，跟注還划算嗎？',[
      '對方的 K❤️8❤️、T❤️8❤️ 都會開池，Q❤️8❤️、J❤️8❤️ 和 8❤️7❤️ 則按開池比例打折。合計約 3.81 組。在 A98 你對這些牌還不到一半，A92 卻超過六成。',
      '實戰有些人有一對兼聽花才打大，沒中對就先過牌。若他只在 A92 把帶 8❤️ 的聽花留下來，其他下注都不變，你的跟注權益就低於門檻。'
    ],'前兩列只看帶 8❤️ 的聽花。後兩列看 A92 的所有下注，有沒有這幾組聽花差多少？',()=>[
      ...lowFlops.map((b,i)=>[(i?'A92':'A98')+' 對 8❤️',equity(lowAce,'UTG+1',b,three,holdsEight)]),
      ['A92 原下注',equity(lowAce,'UTG+1',lowFlops[1],three,bets)],
      ['A92 扣 8❤️',equity(lowAce,'UTG+1',lowFlops[1],three,r=>bets(r)&&!holdsEight(r))]
    ],
    '同一批聽花在兩個地方都有用。一方面改變你被追上的機會，一方面影響這位對手會不會拿它來下注。'),
    step('把後門花拿掉，還值不值得跟？',[
      '回到所有雙紅心都打的假設。你拿兩張方塊，A92 跟 5bb 比棄牌多賺約 0.17bb。換成 A♠️3♠️，沒有後門花，反而少賺約 0.40bb。',
      '再讓對手轉牌多打一注。第一種對手只要翻牌就有兩對以上或雙紅心，所有轉牌都再打 11bb。第二種只拿翻牌的兩對以上再打。其他牌過牌，河牌都不下注，你面對第二槍按每張轉牌的權益決定跟或棄。',
      'A92 的方塊 A3 面對第一種對手，翻牌跟注還多賺約 0.09bb。對方改成只用強牌打第二槍，反而要少賺約 0.09bb。你比較少被打第二槍，卻也比較難拿著領先的牌再跟。'
    ],'跟翻牌 5bb 比棄牌多賺多少？最後兩列加上 A92 轉牌可能面對的 11bb',
    ()=>[
      ...lowFlops.flatMap((b,i)=>[three,'As3s'].map(h=>[(i?'A92 ':'A98 ')+(h===three?'方塊':'黑桃'),cost(b,h).once])),
      ['方塊，聽花也打',cost(lowFlops[1],three,r=>strong(r)||redDraw(r)).twice],
      ['方塊，只打強牌',cost(lowFlops[1],three,strong).twice]
    ],
    '這些差距都很小，對手再多拿幾組 A 高踢腳的頂對連打，不能照抄這次的跟注結果。','bb'),
    river(['CO','UTG+1'],lowFlops[1]+'4d',three,['AsKc','Ac9c','9s9c','KhQh'],'9d',
      '轉牌 4🔷，九張方塊加四張 5 等於幾張？',[
        '對 A♠️K☘️，九張方塊和四張 5 重疊一張 5🔷。扣完還有十二張，再加三張 3 做兩對，合計十五張。',
        '對 A☘️9☘️，補 3 也贏不了，9🔷 更讓他做出 9 滿 A。對 9♠️9☘️，這張 9🔷 則是四條。這兩手都只剩十一張能贏。'
      ],'第二槍 11bb，跟注門檻約 28%。只對這兩手你都不夠跟。若他也拿 K❤️Q❤️ 再打，別把這種你正在領先的牌漏掉。')
  ],
  rule:'最小的頂對能不能跟，先看有多少聽牌也會下注。再把其中有一對或聽順的挑出來，算算你贏得有多勉強。最後別忘了自己的後門花和對手再打一注的可能。',
  transfer:'回到 A92 轉 4🔷，對手拿 A♠️K☘️。你若改拿 A☘️3☘️，河牌還有幾張能贏？',
  resolution:'只剩四張 5 和三張 3，共七張。桌上沒有梅花，已不可能做成同花。'
});

const connectors=spot(60,'UTG+1','CO','run','ip','matched');
const runs=['6h5h4d','5h4d3h'],pairDraw='7s6s';
function onRuns(build){
  return runs.flatMap((b,i)=>build(b,i?'543 ':'654 '));
}
function takeOne(b,wait){
  const draws=new Map();
  function willing(r,t){
    if(r.category>=1||redDraw(r)||t.length===8&&r.hand.includes(t[6]))return true;
    if(!draws.has(r.hand))draws.set(r.hand,rankDraws(b,r.hand).next.length>=2);
    return draws.get(r.hand);
  }
  return (wait?delayedBet:lastBet)(connectors,'UTG+1',b,pairDraw,2.3,willing);
}

export const pairOrNuts=lesson('pair-or-nuts',connectors,'76s','AKs',['雙頭順','延後下注','保護'],{
  lead:{board:runs[0]},holding:pairDraw,
  title:'76 翻到頂對就想打，翻到最大順卻願意再等一張',
  intro:'60bb，UTG+1 開到 2.3bb，你在 CO 拿 7♠️6♠️ 平跟，其他人都棄。翻出 6❤️5❤️4🔷，底池 7.1bb。對手過牌，你有頂對加雙頭順，手上還有一張 7 擋住他的最大順。',
  question:'假如整手牌只能下注一次，你會現在打 2.3bb，還是等轉牌再決定？換成 5❤️4🔷3❤️，答案會改嗎？',
  feedback:'假設對方拿的是 A🔷K🔷。若他現在會棄，轉牌中了 A 就願意跟，留他看一張究竟幫了誰？',
  sections:[
    step('牌面少了一張 6，小注跟著少了',[
      'CO 拿 76s 約 40% 平跟。跟注的 EV 約負 0.001bb，和棄牌很接近。這手有時還會加到 7.5bb。UTG+1 則一次都沒開 76s。',
      '在三張連續的翻牌，過到 CO 平均約 49% 會下注。今天的兩張牌面，UTG+1 都不到 2% 會先打。過到 CO，在 654 約打 74%，543 約打 63%。'
    ],'過到 CO，比較兩張翻牌的小注和大注',()=>sizes(connectors,'654','543'),
    '543 下注比較少，卻更常選超過四成底池。先把兩家的順子找出來，再回頭看你這一手。','%','raise'),
    step('換到 543，對手連平分的 76 都沒有',[
      '654 上兩家都只有 87s 能成順。UTG+1 開約四成，按翻前範圍的權重，四種花色合計約 1.6 組。再扣你拿走的 7♠️，剩 1.2 組。',
      '到 543，他反倒只剩 A2s 的小順，沒有 76s，也沒開 62s。你則正好相反，A2s 翻前不跟，跟進來的順子全是 76s。'
    ],'還沒看自己的牌，兩家能帶幾組順子進翻牌？',
    ()=>onRuns((b,name)=>['UTG+1','CO'].map(s=>[name+s,count(range(connectors,s,b),r=>r.category===4)])),
    '現在拿回 7♠️6♠️。如果一路過到攤牌，對上 UTG+1 開池的所有牌，654 你能分到約 67%，543 則有約 92%。',' 組'),
    step('拿頂對下注，希望他把兩張大牌丟掉',[
      '試算時讓 UTG+1 翻牌都過牌。你打 2.3bb，他拿一對以上、兩張紅心，或有兩種點數能成順的牌跟。沒人加注，跟了就發完轉河。這是拿來比較時機的練習。',
      '在 654 上，對方約 40% 會跟，你對這批跟注只剩約 48% 權益。把跟注帶來的得失分攤到每次下注，你反而少賺約 0.04bb。好處全在另外六成，他若免費看轉河，本來還能分走不少底池。',
      '在 543，對方同樣約四成會跟，這次你的權益約 84%。你很希望他跟，讓他棄牌反而只保護到一點點。'
    ],'CO 現在打 2.3bb，比直接攤牌多賺多少？把棄牌和跟注分開',
    ()=>onRuns((b,name)=>{
      const x=takeOne(b,false);
      return [[name+'他棄牌',x.protection],[name+'他跟注',x.value]];
    }),
    '兩項相加，頂對打這一注竟比最大順多賺。兩者都跟自己的過牌比，最大順本來能分到的底池還是大得多。','bb'),
    step('先過牌，轉牌來 A♠️',[
      '現在改成你也過牌，他轉牌再過一次。你這時可以打同一筆 2.3bb。對方除了原來肯跟的牌，手上只要有轉牌這個點數也會跟，其餘棄牌，河牌不再下注。',
      '這張 A♠️ 讓他多出一大批頂對。654 上你打了被跟只剩約 33%，打掉其餘牌也補不回來，平均比過牌少賺約 0.15bb。543 上，A🔷K🔷 現在願意跟，卻已經一張都追不到你。'
    ],'轉牌 A♠️，如果你打 2.3bb，對方多常跟？你被跟時分到多少？',
    ()=>onRuns((b,name)=>{
      const x=takeOne(b,true).cards.find(r=>r.card==='As');
      return [[name+'他跟注',x.frequency],[name+'你的權益',x.called]];
    }),
    '在 543 轉 A♠️，這一注比過牌多賺約 1.27bb。還有四十六張轉牌沒看，不能只用這張 A 來決定翻牌該不該等。','%',['call',null,'call',null]),
    step('哪些轉牌來了，你會收手？',[
      '把所有可能的轉牌都這樣算一次。654 上，四張 A、K❤️ 和 J❤️ 讓你想過牌。其他牌你都能打。543 上你每一張都能打。',
      '每手對方可能拿的牌都會擋住兩張轉牌。按翻前的組數和剩下的四十五張逐手加回去，654 延後打只多約 0.40bb，輸給現在打。543 延後打約多 0.90bb，反而贏了。'
    ],'相對一路過牌，翻牌就打或留到轉牌再選，哪種賺得多？',
    ()=>onRuns((b,name)=>[[name+'翻牌打',takeOne(b,false).gain],[name+'等轉牌',takeOne(b,true).gain]]),
    '這裡只准打一注，還讓對方轉牌一定過牌。實戰中，如果超對願意在翻牌和轉牌都跟注，你拿最大順就更有理由從翻牌開始打。','bb'),
    river(['CO','UTG+1'],runs[0]+'As',pairDraw,['AdKd','AhQh','Ah7h','8c7c'],'3c',
      '回到 654 轉 A♠️，河牌來 3 都能贏嗎？',[
        '對 A🔷K🔷，四張 3 和四張 8 都能贏，另有三張 7 和兩張 6，合計十三張。對 A❤️Q❤️ 要扣掉 3❤️、8❤️、7❤️。',
        '如果他拿 A❤️7❤️，來黑色的 3 卻只能平分。連河牌 7 也沒用，他是 A 和 7 兩對，仍然贏你的 7 和 6。'
      ],'點選 A❤️7❤️，試試 3❤️ 和 3☘️。兩張都能讓你成順，一張輸給同花，另一張只能拿一半。')
  ],
  rule:'拿小頂對，先想對方那兩張會棄的大牌看到轉牌有多危險。換成最大順，反過來找他現在會棄、中了頂對卻願意跟的牌。再看能不能多拿一街價值，決定要不要等。',
  transfer:'654 轉 A♠️，對手是 8☘️7☘️。河牌你還能靠哪三張分到底池？',
  resolution:'他已經是 8 高順，你只剩另外三張 8 能追平。來 3 只能做 7 高順，剛才想靠的 7 和 6 更不夠。三張各拿一半，權益只有約 3.41%。'
});

const wheel=spot(100,'UTG+1','CO','run','ip','matched');
const wheelBoards=['5h4d3c','4d3c2h'];
const turnsFive=['Ad5d','As5s'];
const highEnd=r=>r.category===4&&!r.hand.includes('A');
const lowEnd=r=>r.category===4&&r.hand.includes('A');
function straightEquity(alsoFours){
  return wheelBoards.flatMap((b,i)=>(i?turnsFive:['Ad2d','As2s']).map((h,j)=>[
    (i?'432 A5':'543 A2')+(j?' 黑桃':' 方塊'),
    equity(wheel,'UTG+1',b,h,r=>r.category===4||(alsoFours&&r.hand==='44'))
  ]));
}

export const fiveOfDiamonds=lesson('five-of-diamonds',wheel,'A5s','65s',['小順','過牌加注','後門同花'],{
  lead:{board:wheelBoards[1]},holding:turnsFive[0],
  title:'432 拿 A5，過牌加注到 35bb，你的 5 是什麼花色？',
  intro:'100bb，UTG+1 開到 2.3bb，你在 CO 拿 A🔷5🔷 平跟，其他人都棄。翻出 4🔷3☘️2❤️，你有 A 到 5 的順子。對方過牌，底池 7.1bb 你打 5bb，對方突然加到 35bb。',
  question:'假如他只拿順子加注，所有順子都這樣打，你能跟嗎？手牌換成 A♠️5♠️，又該怎麼辦？',
  feedback:'你希望他拿的也是 A5。兩種花色各留下三手 A5，先看看哪些能連發兩張同花色的牌，讓原本平分的底池落入一個人口袋。',
  sections:[
    step('同樣的 5 高順，有兩種翻法',[
      'CO 拿 A5s 約 52% 平跟，其餘加到 8bb。跟和加的 EV 都約 0.21bb。還有另一手 A2s，約 29% 會平跟，翻出 5❤️4🔷3☘️ 也有一樣大的順子。',
      '三張連續的牌面，UTG+1 過牌後，CO 平均約 48% 會打。543 和 432 兩次對方都幾乎全過牌，CO 卻分別打到約 87% 和 71%。'
    ],'CO 在 543 和 432 選小注或超過四成底池的比例',()=>sizes(wheel,'543','432'),
    '你選的 5bb 約七成底池。432 上，CO 雖然過牌更多，打這類大注的比例還略高一些。','%','raise'),
    step('543 對手不會和你一樣拿小順',[
      '在 543，你拿 A🔷2🔷。UTG+1 沒有開 A2s、A2o，也沒有 62。能來加注的順子只剩 76s。四種花色都沒擋住，每種開池約三分之一，共 1.34 組。',
      '換成 432，你拿 A🔷5🔷。對方的最大順是 65s，開池約 34%，扣掉方塊只剩 1.02 組。他還開了每一種 A5s，同樣扣掉方塊後有三組。'
    ],'扣掉 CO 的底牌，UTG+1 還有幾組最大順和 5 高順？',
    ()=>wheelBoards.flatMap((b,i)=>{
      const x=range(wheel,'UTG+1',b,i?'Ad5d':'Ad2d'),s=i?'432 ':'543 ';
      return [[s+'最大順',count(x,highEnd)],[s+'小順',count(x,lowEnd)]];
    }),
    '在 432，只要他真的每手順子都加，約四次裡就有三次對上 A5。你手上兩張牌的花色，這時就值錢了。',' 組'),
    step('A5 對 A5，誰有機會獨贏？',[
      '你是 A🔷5🔷，桌上有 4🔷。他若拿 A♠️5♠️，桌上沒有黑桃。兩張方塊連著來，你就贏下整池。剩十張方塊，任取兩張有四十五種，除以全部九百九十種，獨贏約 4.55%。其他全平，合計約 52.27% 權益。',
      '如果他拿紅心或梅花 A5，兩人都有後門花，這才各分一半。反過來你拿黑桃 A5，對手的三手 A5 全部都有後門花，你一手都贏不了。'
    ],'在 432，CO 的兩種 A5 分開對上 UTG+1 的 65 和 A5，各剩多少權益？',
    ()=>turnsFive.flatMap((h,i)=>[highEnd,lowEnd].map((keep,j)=>[
      (i?'黑桃':'方塊')+(j?' 對 A5':' 對 65'),equity(wheel,'UTG+1',wheelBoards[1],h,keep)
    ])),
    '對上 65，方塊也有幫助。拿黑桃只能盼著平分的時候，方塊還能追到獨贏。'),
    step('這筆加注，剛好把兩種花色分開',[
      '先約定跟完沒有後續下注。35bb 裡你已經放了 5bb，補 30bb 最後能分 77.1bb，需要約 38.91%。翻前已經投入的 2.3bb 不必再算一次。',
      '432 上，方塊 A5 按 1.02 組大順和三組同樣的 A5 加權，約有 40.57%，跟注多賺約 1.28bb。黑桃 A5 約有 37.27%，跟注少賺約 1.26bb。換回 543，兩種 A2 都差得遠。'
    ],'如果他只拿順子加注，兩種花色對上整批加注的權益',()=>straightEquity(false),
    '35bb 是為了練習特地挑的尺寸。實戰跟完你還有 62.7bb，轉牌讓桌面四張連在一起，他願意拿哪些順子再打，也得考慮。'),
    step('只多一種暗三條，四手牌就都能跟',[
      '把 44 也加進去。兩張翻牌都有 4🔷，兩次都剩三組 44，而且 UTG+1 翻前全開。你對這三組約有 64% 權益。',
      '原來 543 那手黑桃 A2，對順子只有約 0.45%。只要 44 全加進來，權益突然到約 44%。因為一開始只有 1.34 組順子，現在超過三分之二都是你領先的暗三條。'
    ],'對方用所有順子和 44 加到 35bb，再算一次跟注權益',()=>straightEquity(true),
    '想在牌桌上跟這種加注，先找他願不願意把暗三條打這麼大。若他偏好用暗三條跟你的 5bb，再回頭看小順和花色。'),
    river(['CO','UTG+1'],wheelBoards[1]+'6d','Ad5d',['6c5c','As5s','Ah5h','2d2s'],'7d',
      '轉牌 6🔷，現在連對手的 65 也追平了',[
        '你和 6☘️5☘️ 都是 6 高順。他只有兩張梅花，公牌只有一張，靠河牌做不成花。四十四張裡，九張方塊讓你獨贏，另外三十五張平分。',
        '河牌換成 7☘️，兩手一起做 7 高順。換成 7🔷，你做出 A 高同花。對手如果是 A❤️5❤️，這張轉牌也已經讓他的後門花沒了機會。',
        '轉牌同樣是 6🔷，翻牌換成 5❤️4🔷3☘️。你拿 A🔷2🔷，現在是 6 高順，仍輸給 7☘️6☘️。河牌來 7，公共牌自己就能排成順子，但 7☘️ 在對手手上，7🔷 讓你獨贏，只有 7❤️、7♠️ 平分。九張方塊能贏、兩張能平手，合計約 22.7% equity。'
      ],'這裡用到 6🔷 非常重要。若換成 6❤️，對上 A❤️5❤️，反倒是你只能盼著平分。')
  ],
  rule:'小順遇到大加注，先分清楚對手開池的順子有幾組比你大、幾組和你一樣。遇到大量平分，才需要把後門花細算到每一種花色。最後拿一手可能加注的暗三條，確認跟注是否仍然划算。',
  transfer:'把轉牌 6🔷 搬回 5❤️4🔷3☘️。你拿 A🔷2🔷，對上 7☘️6☘️，能平分的河牌剩幾張？',
  resolution:'你的 2🔷 接上了公牌的 3 到 6，升到 6 高順，還是輸給他的 7 高順。河牌得來 7 讓公牌自己成順。7☘️ 在他手裡，7🔷 讓你獨贏，只有 7❤️ 和 7♠️ 平分。九張方塊加上兩張平分，權益約 22.73%。'
});
