import {sizes,range,count,equity} from './short-report-study.js';
import {spot,lesson,step,river,shovePrice} from './ring-single-study.js';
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
      'CO 拿 K6s 約 94% 棄牌，只有 6% 平跟，跟注期望值約負 0.001bb，和棄牌的差距可能是收斂誤差。這次你跟了。UTG+1 的 K6s 約開 76%，踢腳再小的 K 都不開。',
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

export const weakestAce=lesson('weakest-ace',lowAce,'A3s','K8s',['頂對','後門聽牌','面對第二槍'],{
  lead:{board:lowFlops[1],hero:'CO'},holding:three,
  title:'A92 的 A3 已經贏不了任何一張 A，怎麼比在 A98 更能跟？',
  intro:'40bb，UTG+1 開到 2.3bb。你在 CO 拿 A🔷3🔷 平跟，其餘人都棄。翻牌 A❤️9❤️2🔷，底池 7.1bb，對方打 5bb。連 A2 都有兩對，你找不到一手比你更小的頂對。',
  question:'把 2🔷 換成 8🔷，翻牌 A❤️9❤️8🔷。現在你至少贏 A2。面對同一筆 5bb，你比較想在哪張翻牌跟注？',
  feedback:'先數他開池的 88 和 22。再讓對手拿 K❤️8❤️ 看一次。他聽花的張數沒變，卻多了幾張牌能讓你輸掉底池？',
  sections:[
    step('先找出這一注有多常出現',[
      '你在 CO 拿 A3s 約有 24% 平跟，其餘棄牌。跟注的期望值約負 0.001bb，這麼小的差距可能來自收斂誤差。到了單 A 聽花面，UTG+1 平均約有 26% 會打。',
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
    step('不打那幾組 8❤️，答案又會變',[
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
