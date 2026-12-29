import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {firstBets,flow,sample,shares,topPair} from './short-report-study.js';
import {has,mass,share,table} from './ring-four-table.js';

const pot=table(100,'UTG','BB','gap2');
const nine=sample({...pot.matchup,spread:'matched'});
const boards=[nine.peer,nine.item];
const pair=calc=>boards.map(({board},i)=>calc(board,i?'T96':'KT9'));
const first=nodes[pot.raise].parent;
const turn=nine.item.board+'2h';
const draws=['AhTh','Ah5h','AhKh'];

export const secondHeart=pot.lesson('second-heart','87s','ATs',{
  title:'100bb 大盲跟到 24bb，87 在 KT9 和 T96 都想看到紅心嗎？',
  tags:['雙缺口','同花順','領打','87s'],spread:'matched',extra:[first],
  lead:{board:nine.peer.board},
  holding:'8h7h',
  intro:'100bb，UTG 開到 2.3bb，其他人都棄牌。你在大盲拿 8❤️7❤️ 加到 11.5bb，UTG 再加到 24bb，你跟注。底池 49.5bb，後手 76bb。翻牌 K❤️T🔷9❤️，你有同花聽牌和雙頭順。把 K❤️ 換成 6❤️，你已經成順。這時再發一張紅心，對你是好事嗎？',
  question:'假設第二張翻牌是 T🔷9❤️6❤️，UTG 拿 A❤️T❤️。下一張紅心讓他做成 A 高同花，有哪一張能讓他高興得太早？',
  feedback:'5❤️。你用 5❤️ 到 9❤️ 做成同花順。另一頭的 T❤️ 已經在 UTG 手裡。要是轉牌先發一張無關的紅心，你在河牌就只剩這一張能贏。',
  transfer:'回到 K❤️T🔷9❤️。你有 8❤️7❤️，UTG 仍然拿 A❤️T❤️。轉牌來了 6❤️，誰領先？河牌有幾張能贏？',
  resolution:'兩家都有同花，UTG 的 A 高同花領先。你從 6❤️ 到 9❤️ 連成四張，想反超需要 5❤️ 或 T❤️。T❤️ 被對方拿著，還是只有 5❤️。',
  rule:'同花和順子都能追時，先檢查對方的同花會不會更大。再看同花順的兩端，有沒有一端用到對手很可能拿著的點數和花色。',
  sections:[
    {title:'大盲的 87s 是怎麼跟進來的？',paragraphs:[
      '你拿 87s 面對 UTG，46% 跟注，54% 加到 11.5bb。兩個選項的 EV 都是 0.48bb。四種花色合計有 2.16 組先加注。',
      '碰上 24bb，你要再補 12.5bb，跟完底池 49.5bb。如果可以直接看到河牌，需要分到約 25.25% 才能打平。但後手還有一個半底池，你有時在翻牌或轉牌還得面對下注。',
      '原解裡，87s 約 81% 跟這次 4bet，54s 只跟約 39%。這兩手跟注和棄牌的 EV 都相差不到 0.01bb，可能有收斂誤差。複盤翻牌時先知道各剩多少，別假設所有同花連張都一樣常見。'
    ],chart:mass('大盲先加到 11.5bb，再跟到 24bb，兩步各剩多少',()=>['87s','54s'].flatMap(h=>[
      [h+' 加到 11.5',handCombos(first,h,'R11.5')],[h+' 跟 24',handCombos(pot.flat,h,'C')]]),
      '每手都從四組開始。以 87s 為例，遇到 24bb 時先剩 2.16 組，跟注後約 1.75 組。',['raise','call','raise','call'])},
    {title:'原本有最大順的，究竟是哪一家？',paragraphs:[
      'K❤️T🔷9❤️ 上，最大順是 QJ。UTG 拿 QJs 遇到 11.5bb 有跟注也有棄牌，沒有加到 24bb。你卻有 2.06 組 QJs 加到 11.5bb，最後約 0.60 組跟注。只有你能有最大順。',
      '改成 T🔷9❤️6❤️，最大順換成 87。UTG 用 87s 開池後，遇到你的 3bet 都只跟。兩次都是你能有最大順，但 87s 的組數幾乎是 QJs 的三倍。',
      '這兩張翻牌都沒有擋住任何一種 87 或 QJ 的花色。兩次你也都能用 T9s 中兩對，剩下的黑桃和梅花合計有 0.66 組。'
    ],chart:mass('扣掉公共牌，大盲在兩張翻牌有幾組順子和兩對',()=>[4,2].flatMap((rank,i)=>
      pair((b,name)=>[name+(i?' 兩對':' 順子'),pot.call.n(r=>r.category===rank,b)])),
      '兩張翻牌都先看大盲所有手牌。確定你自己拿 8❤️7❤️ 後，大盲手上的其他組合就只用來比較。')},
    {title:'拿紅心 87，先問對方能不能也在聽花',paragraphs:[
      '回到 KT9。你想補一張 6 或 J 成順，還想追紅心。假設 UTG 拿 A❤️T❤️，他已經有一對 T，任何一張紅心都會讓他做成更大的同花。連 6❤️ 和 J❤️ 也不能算成轉牌反超的機會。',
      '所以這一手，紅心 87 對紅心 AT 只有 21.62% 權益。換成 UTG 拿 A♠️A🔷，你現在一樣落後，卻可以靠紅心反超。發完轉河，你能分到 55.35%。',
      '換到 T96，UTG 反而多了紅心 AK、KJ 等同花聽牌。扣掉你手上的兩張紅心，對方的同花聽牌從約 0.45 增到 1.09 組。可是這一次你已經成順，對紅心 AT 的權益也升到 72.17%。'
    ],chart:chart('兩種 87 對 UTG 全部翻前加到 24bb 的牌',()=>pair((b,name)=>
      ['8s7s','8h7h'].map((h,i)=>[name+(i?' 紅心':' 黑桃'),pot.open.vs(h,undefined,b)])).flat(),
      '黑桃 87 在 KT9 沒有後門花。在 T96，兩種花色都已經有最大順，差在對方補到同花時還有沒有機會。')},
    {title:'假如轉牌真來了 2❤️',paragraphs:[
      '先固定 T🔷9❤️6❤️2❤️。雙方底牌都翻開，你是 8❤️7❤️，對方是 A❤️T❤️。他領先你，還拿走讓你補成 T 高同花順的那一張。河牌你只能靠 5❤️。',
      '把 UTG 的 T❤️ 換成 5❤️，現在只有 T❤️ 能讓你贏。這兩手都有走到翻牌的機會。UTG 拿 ATs 加到 24bb 的有 0.64 組，A5s 有 0.44 組。這張 T🔷 擋到方塊 AT，沒有擋到紅心 AT。',
      '最後把 UTG 改成 A❤️K❤️。他的牌一樣是 A 高同花，你卻多了一張能贏的河牌。在 44 張裡，從一張增到兩張，權益從約 2.27% 升到 4.55%。'
    ],chart:chart('大盲已經成花卻落後，換掉 UTG 紅心 A 旁邊的牌',()=>draws.map(h=>[
      '對 A❤️'+h[2]+'❤️',share(turn,'8h7h',h)]),
      '這裡只比較三手明確的底牌。試著點選 5❤️ 和 T❤️，看看為什麼有時其中一張連發都不能發。'),
      riverStudy:{board:turn,seats:['BB','UTG'],hands:[['8h7h'],draws],initial:'Qh'}},
    {title:'兩張牌面都有最大順，大盲都領打嗎？',paragraphs:[
      '先看這組兩張底牌就能成順的雙缺口牌面。1,800 種翻牌加權後，大盲平均領打 30.58%。接近平均的是 6❤️3🔷2☘️，領打 29.19%。這張牌面上的最大順，剛好是第一節提到的 54s。',
      '到了 KT9，大盲連一注都沒打。UTG 有約 30% 頂對，還有 KK、TT、99 做成暗三條。大盲過牌後，UTG 約 92% 延續下注，你若想拿最大順過牌加注，常常能等到這一注。',
      '換成 T96，UTG 頂對只剩不到 5%，最大的暗三條換成 TT。大盲整體領打 49.28%，UTG 在大盲過牌後約 52% 下注。從翻牌開始算，每一百次只剩約 26 次由 UTG 先打。這個差別值得在想慢打時留意，至於 87s 會不會先打，還得看它自己這手的解。'
    ],chart:chart('每一百次翻牌，誰下第一注',()=>boards.flatMap((row,i)=>{
      const {first,second}=flow(pot.matchup,row);
      const name=i?'T96':'KT9';
      return [[name+' 大盲',first],[name+' UTG',second]];
    }),'先算大盲領打，再用剩下的過牌次數乘 UTG 的下注率。兩列加起來不到 100% 的部分，是兩家都過牌。','raise')},
  ],
});

const mono=table(100,'UTG+1','BB','mono');
const line={...mono.matchup,spread:'matched'};
const jack=sample(line).item.board;
const queenTurn=jack+'Jd';
const queens=['QsQc','QhQs'];
const aces=['AsAc','AhAc'];
const againstAces=board=>aces.flatMap((a,i)=>queens.map((q,j)=>[
  (j?'紅心 Q':'黑色 QQ')+(i?' 對紅心 A':' 對黑色 AA'),share(board,q,a)]));

export const aceFills=mono.lesson('ace-fills','QQ','AA',{
  title:'100bb，大盲拿 QQ 追同花，有哪一張紅心反而不能要？',
  tags:['同花面','葫蘆','QQ','領打'],spread:'matched',extra:[nodes[mono.raise].parent],
  lead:{board:jack},holding:'QhQs',
  intro:'100bb，UTG 棄牌，UTG+1 開到 2.3bb，一路棄到你。你在大盲拿 Q❤️Q♠️ 加到 11.5bb，對方再加到 24bb，你跟注。底池 49.5bb，後手 76bb。翻牌 K❤️J❤️7❤️。假如對手有 A♠️A☘️，你手上那張紅心 Q 還能讓你追花。',
  question:'轉牌先發 J🔷。九張紅心還沒出現，哪一張發在河牌，你確定有同花卻會輸給這手 AA？',
  feedback:'A❤️。你有 A 高同花，但桌上已經有一對 J。發出這張牌，對手剛好把第三張 A 和一對 J 湊成葫蘆。',
  transfer:'同樣是 K❤️J❤️7❤️ 和 Q❤️Q♠️，如果對方是 A❤️A☘️，轉牌來 T❤️，還有哪一張河牌能讓你獨贏？',
  resolution:'只剩 9❤️。你用手上的 Q❤️ 把 9❤️ 到 K❤️ 串起來，做成同花順。若他拿的是 A❤️9❤️，你連這張都等不到。',
  rule:'拿一張大紅心追花，先查誰可能拿 A❤️。桌上疊了一對以後，就算確定對手沒有紅心，也要扣掉能讓他做成葫蘆的牌。',
  sections:[
    {title:'前位加到 24bb 也會有 QQ 嗎？',paragraphs:[
      '你在大盲拿 QQ，約 88% 加到 11.5bb，另外約 12% 跟注。再遇上 24bb，你要補 12.5bb。原解裡有約 88% 跟注，剩下的加到 40bb。六組 QQ 走完這兩步，還有約 4.60 組跟到翻牌。',
      'UTG+1 的 QQ 遇上 11.5bb，六組全部跟注，沒有加到 24bb。發底牌時兩家拿到 QQ 的機會相同，打到這張翻牌卻只有你能有 QQ。',
      'AA 剛好反過來。對方拿 AA 約 41.5% 加到 24bb，能留下 2.49 組。你拿 AA 遇到 24bb，大多繼續加注，只跟了 0.84 組。'
    ],chart:mass('兩家拿到的 QQ，走完翻前最後一次加注各剩多少',()=>[
      ['大盲加到 11.5',handCombos(nodes[mono.raise].parent,'QQ','R11.5')],
      ['大盲跟 24',handCombos(mono.flat,'QQ','C')],
      ['UTG+1 開池',nodes[mono.raise].hands.QQ.reach],
      ['UTG+1 加到 24',handCombos(mono.raise,'QQ','R24')]],
      '先分開看兩個位置的翻前選擇。大盲跟 24bb 的 88% 是先加到 11.5bb 的那些 QQ 裡面再取 88%。',['raise','call','raise','raise'])},
    {title:'手上的紅心 Q 可以多贏多少？',paragraphs:[
      '翻牌 K❤️J❤️7❤️，先把對方固定成 A♠️A☘️。你若拿 Q♠️Q☘️，攤牌權益只有 11.36%。換成 Q❤️Q♠️，增加到 42.73%。轉河只要來一張紅心，你就有機會靠同花贏。',
      '把對方的 A♠️ 換成 A❤️。你追到同花，對方往往也能用 A❤️ 做成更大的同花。現在手裡多一張 Q❤️，權益只從 5.56% 變成 7.78%。',
      '實戰看不到那兩張 A 的花色。你拿 Q❤️Q♠️ 時沒擋到任何 A，六種 AA 都能有，其中三種有 A❤️。兩種情況各算一半，對所有 AA 就只分到約 25%。',
      '例如對手拿 A❤️A☘️，轉牌發 T❤️。Q❤️Q♠️ 已經補成同花卻還沒反超，河牌只剩 9❤️ 能讓你從 9 排到 K，做成同花順。碰上 A❤️9❤️，連這最後一張也在對方手裡。'
    ],chart:chart('兩手 QQ 對有紅心 A 或沒有紅心 A 的同一對 AA',()=>againstAces(jack),
      '再把對手翻前加到 24bb 的所有牌加回去，兩張黑色 Q 有 31.13% 權益，有 Q❤️ 的這手則是 49.24%。')},
    {title:'轉牌 J🔷，試著把能贏的牌一張張找出來',paragraphs:[
      '你拿 Q❤️Q♠️，對方還是 A♠️A☘️。Q🔷 和 Q☘️ 都可以讓你用三張 Q 和兩張 J 贏。再數同花，桌上三張紅心，自己一張，還有九張可以發。',
      '先按 A❤️。這張牌讓你成花，對方卻有葫蘆。拿掉這張，剩下的八張紅心加上兩張 Q，44 張裡能贏十張，約 22.73%。',
      '把對方換成 A❤️A☘️ 看看。你還是可以等 Q🔷 或 Q☘️，另外八張紅心現在全讓他贏。這次兩種 QQ 都只剩約 4.55%。'
    ],chart:chart('同樣四組底牌，轉牌疊 J 以後的權益',()=>againstAces(queenTurn),
      '你若拿 Q♠️Q☘️，Q❤️ 也能幫你補成葫蘆。就算對方靠這張湊成 A 高同花，還是輸給你的葫蘆。'),
      riverStudy:{board:queenTurn,seats:['BB','UTG+1'],hands:[queens,aces],initial:'Ah'}},
    {title:'如果 Q❤️ 一開始就在桌上',paragraphs:[
      '把 Q❤️ 從手裡拿出來放上桌，翻牌改成 K❤️Q❤️J❤️，你改拿 Q♠️Q☘️。兩張黑色 Q 從一對變成暗三條，對 UTG+1 全範圍的權益從約 31% 升到約 68%。',
      '位置差別也冒出來了。原本大盲有約 4.60 組 QQ，Q❤️ 上桌還有一半，約 2.30 組都變成暗三條。對方連一組 QQ 都沒有，拿 KK 或 JJ 才能有暗三條。',
      '順子也一樣。你有 ATs 和 T9s 兩種，對方只有 ATs。三條以上的牌，現在你大約有 38%，他約 17%。在 KJ7，你們只有約 17% 和 12%。'
    ],chart:chart('兩張同花面，各自有多少牌至少是三條',()=>shares(line,r=>r.category>=3),
      '先各自扣掉三張翻牌，再用自己剩餘的全部組數當分母。三條以上包括順子、同花和同花順。')},
    {title:'這兩張同花面，第一注差了七十幾次',paragraphs:[
      '把 1,144 種實體同花面一起看，大盲平均領打約 13%。接近這個數字的 T❤️9❤️2❤️，領打約 13.38%。大盲有 QQ 的優勢，放到這張翻牌也只是多一手超對。',
      '換成 K❤️Q❤️J❤️，大盲整體領打 76.34%。過牌後，UTG+1 約 47% 下注。從翻牌一開始算，他只在約 11% 的時候能下第一注。',
      '回到你一開始的 K❤️J❤️7❤️，大盲只領打 2.82%。過牌後，對方約 96% 下注。假如你想先過牌看他怎麼做，這次幾乎都等得到一注。至於你的 Q❤️Q♠️ 值得跟多大，還得看他打了哪個尺寸、拿哪些牌打。'
    ],chart:chart('同樣一百次翻牌，大盲或 UTG+1 先打幾次',()=>firstBets(line),
      '每張翻牌先挑出大盲過牌的次數，只有這些時候輪到 UTG+1。圖裡沒有用大盲整體的領打率替某一種 QQ 選行動。','raise')},
  ],
});

const six=table(100,'LJ','BB','pairLow');
const paired={...six.matchup,spread:'matched'};
const {peer:low,item:high}=sample(paired);
const sixes=[low.board,high.board];
const full=r=>r.category===6;
const hands=['6s5s','QsQc'];
const name=(i,j)=>(j?'QQ':'65')+(i?' 在 K66':' 在 866');

export const lastSix=six.lesson('last-six','65s','88',{
  title:'100bb，866 和 K66 都只有大盲能拿到 6，兩邊都想領打嗎？',
  tags:['疊牌面','四條','葫蘆','65s','超對'],spread:'matched',extra:[nodes[six.raise].parent],
  lead:{board:low.board},holding:hands[0],
  intro:'100bb，LJ 開到 2.3bb，其他人都棄牌。你在大盲拿 6♠️5♠️ 加到 11.5bb，LJ 加到 24bb，你跟注。底池有 49.5bb，後手 76bb。翻牌 8❤️6🔷6☘️，你有三條，對方連一張 6 都拿不到。把 8❤️ 換成 K❤️，這一點還是一樣。',
  question:'如果看到自己有三條、對方沒有，就想先下小注，會在哪一張翻牌跟大盲整體的打法差最多？',
  feedback:'K❤️6🔷6☘️。這張牌面大盲整體領打只有 0.13%。要看懂差別，先找 LJ 能用哪一手口袋對拿到葫蘆，再把自己的底牌從 65 換成更常出現的 QQ。',
  transfer:'在 K❤️6🔷6☘️，你拿 Q♠️Q☘️，LJ 拿 K♠️K🔷。轉牌發 6❤️。他已經有 K 帶 6 的葫蘆，河牌你能不能分到一半？',
  resolution:'可以。最後一張 6♠️ 發出來，四條 6 全在桌上，公共牌的 K 就是兩家共同的踢腳。這是你們唯一能平分的一種轉河。',
  rule:'在疊牌面比較領打機會，先找誰能拿到三條以上，再看兩家大批的一對或兩對。即使三條都在同一邊，另一張公共牌還是能讓很多中等牌改變強弱。',
  sections:[
    {title:'紅心 6 和黑桃 6 到底在哪一邊？',paragraphs:[
      '大盲拿 65s，50.5% 加到 11.5bb，剩下的跟注。遇到 24bb，前面這 2.02 組都跟。翻牌用掉方塊和梅花，留下紅心和黑桃，合計 1.01 組。',
      '再往上一手，76s 有 1.32 組加注再跟注，剩一半，0.66 組。至於同花 A6，雖然有 0.60 組加到 11.5bb，輪回來面對 24bb 全部棄牌。',
      '換到 LJ。他可以拿 65s 或 76s 開池，遇到你的 3bet 有時跟、有時棄牌，都不會再加到 24bb。兩張翻牌上他能贏你三條的牌，只剩葫蘆。'
    ],chart:mass('扣掉兩張 6，翻牌能拿到三條的組數',()=>[six.call,six.open].flatMap((seat,i)=>
      ['65s','76s'].map(h=>[(i?'LJ ':'大盲 ')+h,seat.n(has(h),low.board)])),
      '兩張翻牌的 6 都是方塊和梅花。換掉旁邊的 8 或 K，不影響這四列。')},
    {title:'誰有 88，誰有 KK？',paragraphs:[
      '你在大盲拿 88 會直接跟 2.3bb，連 11.5bb 這一步都沒有。LJ 拿 88 卻有 3% 會加到 24bb，留下 0.18 組。桌上出現 8❤️，六種花色配法剩三種，還有 0.09 組。',
      '換成 K❤️6🔷6☘️。LJ 有 17% 用 KK 加到 24bb，扣掉桌上的 K 還有 0.51 組。大盲這次也有葫蘆，拿 KK 跟到 24bb 的還剩 0.93 組。',
      '光看組數，大盲似乎又領先。但大盲能來到 K66 的牌有約 35 組，LJ 只有約 10 組。換成各自占比，大盲的葫蘆約 2.65%，LJ 的卻有 5.09%。'
    ],chart:mass('866 靠 88，K66 靠 KK，兩家翻牌能拿到幾組葫蘆',()=>sixes.flatMap((b,i)=>
      [six.call,six.open].map((seat,j)=>[(i?'K66 ':'866 ')+(j?'LJ':'大盲'),seat.n(full,b)])),
      '分開看兩家的底牌，還沒指定大盲拿 65。兩家都沒有拿 66 走到翻牌。')},
    {title:'拿三條撞到葫蘆，補到四條就能放心嗎？',paragraphs:[
      '回到 8❤️6🔷6☘️，你拿 6♠️5♠️，對方拿 8♠️8🔷。牌堆裡最後一張 6❤️ 是你唯一的希望。現在讓它發在轉牌，你暫時反超了。試著給對方一張 8☘️，看看誰的四條比較大。',
      '所以 6❤️ 跟另外 44 張牌各搭一次，還要扣掉這一種。你只贏 43 種轉河，除以 990，約 4.34%。到了 K66，若他有 KK，也只要把最後一張 K 和最後一張 6 一起發出的情況扣掉。',
      '若你拿的是 Q♠️Q☘️，對方在 K66 有 KK，你就只剩兩張 Q 一起出來能獨贏。再加上兩張 6 都發出來可以平分，990 種只分到一個半底池，約 0.15%。'
    ],chart:chart('LJ 翻牌就有葫蘆，大盲拿三條或口袋 Q 能分到多少',()=>hands.flatMap((h,j)=>
      sixes.map((b,i)=>[name(i,j),six.open.vs(h,full,b)])),
      '圖上從翻牌起算。下圖先發 6❤️，再把 LJ 的 88 換成 AA。只剩一張河牌，他還能湊出四條嗎？'),
      riverStudy:{board:low.board+'6h',seats:['BB','LJ'],hands:[[hands[0]],['8s8d','AsAc']],initial:'8c'}},
    {title:'再看看大盲那五組多的 QQ',paragraphs:[
      '大盲有約 5.61 組 QQ 跟到翻牌，是 65s 和 76s 翻出三條加起來的三倍多。在 866 上，JJ、TT 和 99 也都是超對。到了 K66，四手口袋對一起掉到 K 下面。',
      '你拿 Q♠️Q☘️，翻出 866。LJ 有約 4.71 組沒中 A 或另一張底牌的 Ax，約占 46%。你領先這批牌，若雙方不再下注，對手還能分到約兩成。小注如果讓這些牌棄牌，就不必再擔心轉牌 A。',
      '換成 K66，這批沒中的 Ax 剩約 3.07 組。另一邊有約 1.91 組帶 K 的兩對，已經領先你的 QQ。你對整個 LJ 範圍的權益從約 56% 掉到 44%，不像拿 65，換了翻牌還有接近九成。'
    ],chart:chart('把 LJ 翻前加到 24bb 的牌都算進來，大盲還有多少權益',()=>hands.flatMap((h,j)=>
      sixes.map((b,i)=>[name(i,j),six.open.vs(h,undefined,b)])),
      '圖上算的是你對 LJ 全部手牌的權益。前面提到的兩成，才是他在 866 沒配到 8 或 6 的 Ax 對你 QQ 的權益。')},
    {title:'平均只有一成多，怎麼一張六成、一張幾乎沒有？',paragraphs:[
      '把這類翻牌的 2,304 種實體配法合在一起，大盲平均領打 11.92%。接近平均的 7🔷7☘️3❤️，領打 11.79%。到了 866，光四成底池以內的小注就用了 58.39%，所有領打加起來是 58.59%。',
      '到了 K66，大盲幾乎都過牌，LJ 碰到過牌有約 95% 下注。假如你想拿三條先過牌，等他拿 AK 之類的牌來打，這裡很常有機會看到他下注。',
      '反過來，866 從一百次翻牌算起，LJ 只先打約 27 次。哪一張更值得考慮主動向超對拿價值，還要看你拿 65 過牌後，他會用哪些牌 check back。這兩個整體頻率只能幫你找出值得再查的地方。'
    ],chart:chart('從一百次翻牌開始算，大盲或 LJ 先下注幾次',()=>firstBets(paired),
      '每張翻牌各看一百次。866 上大盲約 41 次先過牌，LJ 遇到過牌約 66% 會下注。K66 上大盲幾乎每次都過牌，LJ 約 95 次打出第一注。','raise')},
  ],
});

const top=table(100,'HJ','BB','jack');
const middle={...top.matchup,spread:'matched'};
const {peer:ten,item:j}=sample(middle);
const pairBoards=[ten.board,j.board];
const broad=has('AJo','KJo');
const bigPairs=has('AA','KK','QQ');
const callerCards='JsTs';
const raiserCards=['AcJd','KcJd'];
const highCard=i=>i?'J85':'T85';
const afterNine=i=>({
  board:pairBoards[i]+'9s',seats:['BB','HJ'],hands:[[callerCards],raiserCards],initial:'Qh',
});

export const queenRiver=top.lesson('queen-river','JTs','KJo',{
  title:'100bb，JT 兩次都中頂對，同一張 Q 怎麼一次輸、一次贏？',
  tags:['單 J / T','頂對','踢腳','雙頭順','JTs'],
  spread:'matched',extra:[nodes[top.raise].parent],lead:{board:ten.board},holding:callerCards,
  intro:'100bb，HJ 開到 2.3bb，CO、BTN 和小盲都棄牌。你在大盲拿 J♠️T♠️ 加到 11.5bb，HJ 再加到 24bb，你跟注。翻牌 T❤️8🔷5☘️，底池 49.5bb。你有頂對，踢腳是 J。把桌上的 T❤️ 換成 J❤️，就改拿 T 當踢腳。',
  question:'如果對方是 K☘️J🔷，哪一次你領先？假如兩次都發 9♠️、Q❤️，領先的還是同一個人嗎？',
  feedback:'先領先的是 T85 上的你，發完 9 和 Q 反而輸。換成 J85，你先落後，發完那兩張卻贏。把桌上的 T 和手上的 T 分開，看看對方哪一次也能用到它。',
  transfer:'還是對上 K☘️J🔷，轉牌一樣 9♠️。河牌換成 7🔷，在 T85 和 J85，各是誰拿走底池？',
  resolution:'T85 兩家平分，都能拿 J 湊成 7 到 J 的順子。J85 則只有你能用 T♠️ 成順。對手只拿到一對 J，沒有 T。',
  rule:'計算雙頭順有幾張能贏，先找哪一個點數是自己獨有的。對手也能用到的公共牌，有時會讓一頭只能平分，另一頭直接輸。',
  sections:[
    {title:'坐大盲，拿 JT 走到翻牌有多常見？',paragraphs:[
      'JTs 面對 2.3bb，約 82% 會加到 11.5bb。3.26 組加注之後，約 85% 跟 24bb，留下約 2.77 組。這一步跟注和棄牌的 EV 只差約 0.009bb，可能有收斂誤差。',
      'HJ 拿 JTs 遇上 11.5bb，卻全部跟注。你在兩張翻牌都能用 JT 中頂對，對方在這條線連一組 JT 都沒有。',
      '把能做成頂對的牌全找出來。T85 上，你還有 T9s、QTs 等牌，合計約 4.19 組頂對，對方只有 0.09 組。J85 上，你降到約 3.07 組，他增加到 1.41 組。'
    ],chart:mass('扣掉翻牌，大盲和 HJ 各有幾組頂對',()=>pairBoards.flatMap((b,i)=>
      [top.call,top.open].map((seat,j)=>[highCard(i)+(j?' HJ':' 大盲'),seat.n(r=>topPair(r,b),b)])),
      '分開看兩家的牌，還沒拿掉你的黑桃 JT。口袋對就算大於翻牌最高點數，也不算在頂對裡。')},
    {title:'這些頂對有幾組會輸給你的 JT？',paragraphs:[
      'T85 上，HJ 拿 ATs 和 KTs 會跟 11.5bb，不會加到 24bb。唯一能留下的頂對是 T9s。扣掉你手上的 T♠️，只剩方塊和梅花，合計 0.06 組。',
      'J85 就不一樣了。HJ 拿 AJo 有 6% 再加注，KJo 有 7.5%。牌面和你的底牌已經用掉兩張 J，這兩手各剩一半，合計 0.81 組。你的 JT 全部落後，只贏剩下的 0.13 組 J9s。',
      '因此，在 T85，對方沒有比你好的頂對，能拿來跟注的較小頂對也很少。要考慮小注，還得找 A high 會不會繼續，或者能讓哪些有機會反超的高牌棄牌。'
    ],chart:mass('你拿黑桃 JT，對方還有多少 AJ、KJ 和較小的頂對',()=>[
      ...pairBoards.map((b,i)=>[highCard(i)+' AJ、KJ',top.open.n(broad,b,callerCards)]),
      ...pairBoards.map((b,i)=>[highCard(i)+' 較小頂對',top.open.n(has(i?'J9s':'T9s'),b,callerCards)])],
      '前兩列只數不同花的 AJ、KJ。第一列兩手都沒中對，第二列兩手都是比你踢腳大的頂對。')},
    {title:'先拿 T85 發一張 9♠️',paragraphs:[
      '眼前是 T❤️8🔷5☘️9♠️。你能用 J♠️ 接在 8、9、T 的後面，9♠️ 給了你雙頭順。對手有 K☘️J🔷，同樣能用 J。此刻你的一對 T 還領先。',
      '先試 7🔷。兩家都用桌上的 7、8、9、T，最後補一張 J，平分。再試 Q❤️。你排出 8 到 Q，對方拿 K 把 8 換掉，變成 9 到 K。',
      '這八張牌竟然一張都不能讓你獨贏。加上三張 K，你會輸七張、平四張。對手要是改拿 A☘️J🔷，他的 A 和 Q 中間缺一張 K，四張 Q 就都改成平分。'
    ],chart:chart('T85 轉牌 9♠️，大盲面對兩種 J 的權益',()=>raiserCards.map((h,i)=>[
      i?'對 KJ':'對 AJ',share(afterNine(0).board,callerCards,h)]),
      '兩次你都能獨贏 33 張。對 AJ 還能平分八張，對 KJ 卻只能平分四張。'),
      riverStudy:afterNine(0)},
    {title:'把桌上的 T 換成 J，再試一次 Q❤️',paragraphs:[
      '現在是 J❤️8🔷5☘️9♠️。這次你一開始就落後，因為對方拿 K 踢腳。可是他湊不出你的 8、9、T、J，桌上沒有 T。',
      '河牌發 Q❤️，對方拿到 9、J、Q、K，剛好缺你那一張 T。你反超了。其餘三張 Q 和四張 7 也都讓你贏。',
      '再加上三張 T 可以做成兩對，合計十一張，44 張裡能贏四分之一。這次不管他是 AJ 或 KJ 都一樣。'
    ],chart:chart('J85 轉牌 9♠️，對方拿兩種較大的踢腳',()=>raiserCards.map((h,i)=>[
      i?'對 AJ':'對 KJ',share(afterNine(1).board,callerCards,h)]),
      '換成 7🔷，對方也不能平分。你拿到的 T♠️ 是這兩家唯一的一張 T。'),
      riverStudy:afterNine(1)},
    {title:'回到翻牌，權益怎麼只差不到 3%？',paragraphs:[
      '先把剛才指定的轉河收回去。只對 HJ 的 AJo 和 KJo，你在 T85 上能分到約 84%，J85 卻只剩約 17%。如果能讓他在 T85 棄這兩手牌，就能讓他少實現約 16% 的攤牌權益。',
      '但這兩手牌占比都不到 7%。更常遇到的是 AA、KK 和 QQ，合計約 6.66 組，兩張翻牌都占他三分之一以上。面對這批超對，你兩次都只有 21.56%。',
      '把其他牌也加回來，你的黑桃 JT 在 T85 有 57.07% 權益，J85 有 54.39%。剛才一張 Q 就能讓你和 KJ 的輸贏對調，算到整個範圍，只占很小一部分。'
    ],chart:chart('黑桃 JT 對 HJ 全部手牌，和只對三種大對子',()=>[undefined,bigPairs].flatMap((keep,j)=>
      pairBoards.map((b,i)=>[highCard(i)+(j?' 對 QQ 以上':' 對全部'),top.open.vs(callerCards,keep,b)])),
      '兩張翻牌都是彩虹面，黑桃 JT 都沒有後門花。兩次都能用 8、T 和 J 等轉河補上 7 和 9，或 9 和 Q，做成順子。')},
    {title:'這手 JT 還有五成多，大盲整體怎麼打？',paragraphs:[
      '單張 J 或 T 領頭的這一類翻牌，大盲平均領打 35.46%，接近平均的 T🔷4❤️2❤️ 打 35.79%。你剛才的兩張翻牌都比平均高。',
      'T85 領打 99.19%，光是四成底池以內的尺寸就占 98.76%。J85 領打 55.60%，少掉四成多。除了頂對，HJ 的暗三條也從約 0.18 組增加到 0.53 組。',
      '你拿 JT 的權益兩次都超過一半，沒辦法單靠這點分出哪一張更適合先打。還要看兩邊所有牌多常中頂對、哪一邊能有更好的踢腳，以及一旦你先過牌，對手多常把機會拿去下注。'
    ],chart:chart('從一百次翻牌看，大盲和 HJ 各先打幾次',()=>firstBets(middle),
      'T85 上，HJ 一旦遇到過牌有約 42% 會打，從頭算卻不到一次。因為一百次翻牌裡，大盲平均只過牌 0.81 次。','raise')},
  ],
});

const cutoff=table(100,'CO','BB','broad');
const late={...cutoff.matchup,spread:'matched'};
const {peer:aceTen,item:aceKing}=sample(late);
const bottomPair='Ts9s';
const sharedNine=aceTen.board+'9c';
const turnCards=['AcAd','ThTc','AdTh','AdKd'];
const over=[aceTen.board,aceKing.board];
const heading=i=>i?'AK9':'AT9';

export const secondBoat=cutoff.lesson('second-boat','T9s','ATo',{
  title:'100bb，AT9 的底兩對變成葫蘆，還要追最後一張 9 嗎？',
  tags:['底兩對','葫蘆','四條','T9s'],spread:'matched',extra:[nodes[cutoff.raise].parent],
  lead:{board:aceTen.board},holding:bottomPair,
  intro:'100bb，CO 開到 2.3bb，BTN、小盲棄牌。你在大盲拿 T♠️9♠️ 加到 11.5bb，CO 再加到 24bb，你跟注。底池 49.5bb，後手 76bb。翻牌 A❤️T🔷9❤️，你中了底兩對。假如對方拿 A☘️A🔷，轉牌 9☘️ 讓你做成葫蘆，你還是落後。',
  question:'如果他拿 T❤️T☘️，這張 9☘️ 一來，情況會好一點嗎？',
  feedback:'你還是只剩最後一張 9🔷 能贏。現在你的葫蘆是三張 9 配一對 T，對方是三張 T 配一對 9。兩個人的牌用到同樣兩個點數，大小卻反過來了。',
  transfer:'如果 CO 拿 A🔷T❤️，轉牌還是 9☘️，河牌再來 T☘️，你能用 T♠️ 保住底池嗎？',
  resolution:'不能。你換成三張 T 配一對 9，對手卻拿三張 T 配一對 A。發這張河牌以前，你有葫蘆，他只有兩對，發出來卻被反超。',
  rule:'手上的兩對有機會做成葫蘆，要先看補到的那個點數會不會順便幫對手配一對。碰到兩手葫蘆，先比三張相同的部分，一樣大才輪到另一對。',
  sections:[
    {title:'同樣有兩對，兩邊拿到的是哪兩對？',paragraphs:[
      '你拿 T9s 面對 2.3bb，四組都加到 11.5bb。再面對 24bb，原解裡 89% 跟注。雖然跟注比棄牌只高約 0.005bb，可能有收斂誤差，照這條線到翻牌的還有 3.56 組。',
      '桌上用了方塊 T 和紅心 9，剩下黑桃、梅花兩組花色，加權後有 1.78 組底兩對。你拿 ATo 就不同了，原本加到 11.5bb 的 0.30 組遇上 24bb 全部棄牌。',
      'CO 拿 T9s 遇上 11.5bb，四組都跟，不會加到 24bb。他拿 ATo 卻有 7% 再加注。翻牌扣掉兩張公共牌，還留下 0.49 組，這批全都贏你的底兩對。'
    ],chart:mass('翻出 A❤️T🔷9❤️，哪一邊有 T9s，哪一邊有 ATo',()=>['T9s','ATo'].flatMap(h=>
      [cutoff.call,cutoff.open].map((seat,i)=>[(i?'CO ':'大盲 ')+h,seat.n(has(h),aceTen.board)])),
      '先只扣公共牌。再把你的黑桃 T 放到手上，CO 有兩種 ATo 不能再出現，最後剩 0.35 組。')},
    {title:'你沒有擋到 AA，卻擋掉大部分 TT',paragraphs:[
      '現在指定你拿 T♠️9♠️。CO 的 AA 從 3.78 組剩一半，還有 1.89 組。TT 只剩 T❤️T☘️，這種花色只有 0.03 組。至於 99，他遇到 11.5bb 全都只跟。',
      '先對 A☘️A🔷。發一張 T 或 9，你變成葫蘆，他也一起做成更大的葫蘆。要反超得連來兩張 T 或兩張 9，990 種發法只有兩種。',
      '對 T❤️T☘️，兩張 T 都沒了，只有兩張 9 一起來能獨贏。倒是連發兩張 A 時，兩家都用三張 A 帶一對 T 平分。剩下三張 A 任取兩張，有三種平分。合計一勝三平，權益約 0.25%。',
      '把 CO 的暗三條一起算，AA 遠比 TT 常見，你的權益約 0.2%。把翻牌中的 T🔷 換成 K🔷，CO 能拿來做三條的 KK 還多出一大批。'
    ],chart:mass('大盲拿黑桃 T9，CO 有幾組 AA 和第二大的暗三條',()=>over.flatMap((b,i)=>
      ['AA',i?'KK':'TT'].map(h=>[heading(i)+' '+h,cutoff.open.n(has(h),b,bottomPair)])),
      'CO 拿 TT 只有 3% 加到 24bb。拿 KK 卻有 61.5%，在 AK9 還剩約 1.85 組。')},
    {title:'先發 9☘️，再看對方是 AA、TT、AT 還是 AK',paragraphs:[
      '先把河牌選成 9🔷。只有這一張能讓你超過對方的三條 A 配一對 9，或三條 T 配一對 9。兩次都是 44 張贏一次。',
      '換成對方拿 A🔷T❤️。這次你暫時反超他。兩張 A 和最後的 T☘️ 都會讓他做出比你大的葫蘆，三張輸，另外四十一張贏。',
      '如果對方是 A🔷K🔷，他沒有 T。河牌發 T☘️，你可以做成三張 T 配一對 9，他只能用 A 和 T 兩對。他只剩最後兩張 A 能反超你。'
    ],chart:chart('轉牌 9☘️，大盲的葫蘆能贏四種手牌多少',()=>turnCards.map((h,i)=>[
      '對 '+['AA','TT','AT','AK'][i],share(sharedNine,bottomPair,h)]),
      '先選河牌 T☘️。如果選了 TT，這張已經在對手手上。換成 AT 和 AK，看看同一張牌讓誰贏。'),
      riverStudy:{board:sharedNine,seats:['BB','CO'],hands:[[bottomPair],turnCards],initial:'9d'}},
    {title:'把桌上的 T 換成 K，底兩對和暗三條各掉多少？',paragraphs:[
      '先回到 A❤️T🔷9❤️。雖然你幾乎打不贏暗三條，對方還有約 3.33 組 AK 只中頂對。算進 CO 全部翻前加到 24bb 的牌，你能分到 65.38%。',
      '換成 A❤️K🔷9❤️，你只有底對。剛才的 AK 成了頂兩對，CO 還有 K9s 可以中兩對。你對他整個範圍只分到 17.57%。',
      '如果大盲改拿 9♠️9☘️，兩邊都是三條 9，兩次都打得贏 AK。即使到了 AK9，CO 有更多暗三條，你還是能分到約 73%。'
    ],chart:chart('兩張翻牌，大盲用 T9 和 99 對上 CO 全部手牌',()=>[bottomPair,'9s9c'].flatMap((h,j)=>
      over.map((b,i)=>[heading(i)+(j?' 拿 99':' 拿 T9'),cutoff.open.vs(h,undefined,b)])),
      '拿黑桃 T9，對手的暗三條占比從約 9% 增到 22%。拿兩張 9，翻牌上的 K 和 T 哪一張發出來，影響就小得多。')},
    {title:'大盲什麼時候可以考慮先打？',paragraphs:[
      '放到有兩張大牌、又不像三連那麼接近的這組翻牌，大盲平均領打 1.86%。接近平均的 A🔷T❤️6❤️，領打 1.88%。單看平均，你可能會準備每次都先過牌。',
      '但 AT9 的大盲有約 10% 同花聽牌，還有前面那批底兩對。CO 有兩對以上的比例約 12%。這次大盲領打 24.23%，過牌後 CO 也只打約 57%。如果先過牌，經常等不到他下注。',
      '換成 AK9，雖然大盲還是有約 10% 同花聽牌，CO 的兩對以上卻已經占 36%。大盲領打只剩 0.84%。你在這裡要先問自己，想拿底對打出去，對手剩下哪些能被你打掉的牌？'
    ],chart:chart('從翻牌發出來開始看，兩家各有幾次先下第一注',()=>firstBets(late),
      '在 AK9 上，大盲一過牌，CO 約 97% 下注。這是整個位置的決定，還沒有單獨挑出你的黑桃 T9。','raise')},
  ],
});
