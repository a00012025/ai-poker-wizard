import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {suitDecision} from '../../suit-decisions.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {legalReplies} from '../../reply-weights.js';
import {fixedReply,shareOnEight} from './turn-responses.js';

const depths=[20,30,50];
const tags=['Chip EV','SRP','BTN','BB','20bb','30bb','50bb','轉牌'];
const ace='Ad6s2h',low='7d6c5c';
const flop=(d,b)=>'c'+d+'-BTN-'+b;
const called=(d,b)=>flop(d,b)+(d===30?'9c':'-XB-C-9c');
const checked=(d,b)=>d===30&&b===low?'xx-9c':flop(d,b)+'-X-X-9c';
const led=d=>flop(d,low)+(d===20?'-vs-R1p8':'-vs-R1p9')+'-C-9c';
const barrel=called(30,ace)+'-X-vs-R7p9';
const reraised=barrel+'-vs-R16p25',tiny=led(30)+'-vs-R1p9';
const probe=checked(30,low)+'-vs-R1p15';
const round=(v,d=2)=>+v.toFixed(d);
const pct=v=>round(100*v);
const byDepth=read=>depths.map(d=>[d+'bb',read(d)]);
const checkIndex=id=>nodes[id].actions.findIndex(a=>a.code==='X');

function bet(id,combo){
  const i=checkIndex(id);
  return pct(1-(combo?suitDecision(id,combo).freq[i]:nodes[id].actions[i].freq));
}

function betGain(id,combo){
  const {ev}=suitDecision(id,combo);
  const i=checkIndex(id);
  return round(Math.max(...ev.filter((_,j)=>j!==i))-ev[i],4);
}

// In these two turn responses the bettor opened the street. The responder
// has not invested anything yet. The counterfactual closes action on a call.
function callPrice(id){
  const n=nodes[id],pot=nodes[n.parent].pot;
  const cost=Math.round(100*(n.pot-pot));
  const final=Math.round(100*pot)+2*cost;
  return {required:round(100*cost/final),cost:cost/100,final:final/100};
}

function equity(id,combo){
  const actor=jointDeal(id).find(r=>r.pos===nodes[id].actor);
  return actor.rows.find(r=>r.combo===combo).equity;
}

function callGain(id,combo){
  const {ev}=suitDecision(id,combo);
  const at=code=>ev[nodes[id].actions.findIndex(a=>a.code===code)];
  return round(at('C')-at('F'),3);
}

function compareCalls(id,combos){
  const {cost,final}=callPrice(id);
  return combos.flatMap(c=>[
    [c[0]+c[2]+' 停注',round(final*equity(id,c)-cost,3)],
    [c[0]+c[2]+' 原解',callGain(id,c)],
  ]);
}

// With a fixed BB holding the BTN distribution is conditional on those
// two cards. Without a fixed hand use the full joint marginal p instead.
function buttonGiven(id,bb){
  const rows=legalReplies(bb,jointDeal(id)[0].rows);
  const total=rows.reduce((sum,r)=>sum+r.reach,0);
  return keep=>pct(rows.reduce((sum,r)=>sum+(keep(r.combo)?r.reach:0),0)/total);
}

function share(id,side,keep){
  return pct(jointDeal(id)[side].rows.reduce((sum,r)=>sum+(keep(r)?r.p:0),0));
}

const priceLesson={
  id:'turn-depth-price',title:'轉牌底池賠率只要 31%，KQ 有 37% 怎麼還得棄牌？',
  tags:[...tags,'A high 乾燥面','底池賠率','權益實現'],
  spectrum:barrel,focus:'KQo',nodeIds:[
    barrel,...depths.map(d=>called(d,ace)+'-X'),...depths.map(d=>checked(d,ace)),
    ...depths.map(d=>flop(d,ace)+'-X'),reraised,
  ],
  focusByNode:Object.fromEntries([reraised,...depths.map(d=>checked(d,ace))].map(id=>[id,'K9s'])),
  holding:'KhQc',
  intro:'30bb，BTN 開到 2.1bb，BB 拿 K❤️Q☘️ 跟注。翻牌 A🔷6♠️2❤️，BB 過牌跟了 1.9bb。轉牌 9☘️，BB 再過，BTN 往 9.5bb 的底池打了 7.9bb。',
  question:'假設可以看到 BTN 整個下注範圍，知道 K high 還有 37.4% 的攤牌權益。這樣夠跟嗎？',
  feedback:'BB 拿這手 KQ 每次都棄牌。把牌直接發完，跟注看起來能賺一個半大盲。照原解繼續打，跟注卻比棄牌少賺兩個多大盲。先把兩筆帳分開算。',
  sections:[
    {title:'跟了這一注，還欠河牌一次決定',followCombo:'KhQc',paragraphs:[
      '眼前有 17.4bb，跟注 7.9bb 後，底池就是 25.3bb。如果能直接攤牌，拿回底池的 31.23% 就回本。平手各分一半，也算在拿回來的比例裡。',
      '固定 BB 的兩張底牌，拿掉 BTN 手上會撞牌的組合，只留下會打 7.9bb 的那部分。每手牌依照走到這裡的權重計算，K high、第三對和中對都超過這條線。',
      '不過跟完兩邊還各有 18.1bb。假設河牌再面對全下，還得補 18.1bb 去爭 61.5bb。這一關要對著會推的那批牌重新算，轉牌的 37.4% 用不到這裡。',
    ],chart:chart('若跟完就攤牌，三手牌各有多少權益？',()=>[
      ['回本線',callPrice(barrel).required],
      ...['KhQc','Qd6d','Kh9h'].map(c=>[boardText(c),pct(equity(barrel,c))])],
      '三手都通過直接攤牌的條件。要找出跟棄分界，得看它們靠哪些牌贏，以及河牌再被下注時，還留得住哪些勝局。')},
    {title:'沒中 K 或 Q，靠什麼贏到三成多？',paragraphs:[
      '拿 K❤️Q☘️，碰到 A♠️J♠️ 已經追不到。碰到 K🔷9🔷，河牌來 K 反而幫對方配兩對，自己只剩三張 Q 能反超。原本以為有六張高牌可追，遇到這兩手都算多了。',
      '再看 BTN 的 T☘️5☘️、Q❤️3❤️ 和 K☘️7❤️。這些組合真的會用這個尺寸下注，KQ 現在就贏。排除手上的 K 和 Q，BTN 約 55.73 組加權下注裡，接近四成連一對都沒有。',
      '這一段也不能全算成會放棄的詐唬。裡面的 5❤️4❤️ 河牌掉 3 能做順，T☘️5☘️ 配到 T 就贏你。兩邊都沒進步，對方如果再打，你還得拿 K high 決定抓不抓。',
    ],chart:chart('固定 K❤️Q☘️，BTN 打 7.9bb 的範圍',()=>{
      const part=buttonGiven(barrel,'KhQc');
      return [['有 A',part(c=>c.includes('A'))],['有 9 無 A',part(c=>!c.includes('A')&&c.includes('9'))],
        ['其餘成對',part(c=>!/[A9]/.test(c)&&(/[62]/.test(c)||c[0]===c[2]))],
        ['沒有對子',part(c=>!/[A962]/.test(c)&&c[0]!==c[2])]];
    },'拿到 A9 先歸到有 A，口袋對也算成對。39.35% 描述的是 BTN 此刻的牌型，和河牌會再詐唬幾成是兩個問題。'),
        riverStudy:{board:nodes[barrel].board,seats:['BB','BTN'],hands:[['KhQc','Qd6d'],['AsJs','Kd9d','Tc5c']],initial:'Qh'}},
    {title:'把河牌的下注拿掉一次',paragraphs:[
      '先固定 BTN 打 7.9bb 的範圍，假設大盲跟了轉牌，河牌雙方一定過牌。KQ 拿回 25.3bb 的 37.41%，扣掉剛跟注的 7.9bb，約賺 1.57bb。換成 Q🔷6🔷，這個數字又高了一截。',
      '現在恢復河牌的所有選擇，直接看原解跟注和棄牌的 EV 差。KQ 變成明顯虧損，Q6 則落在邊界，約 54% 跟注。兩個選項差不到 0.01bb，排序可能受收斂誤差影響。',
      '同樣對著第二槍，K❤️9❤️ 跟注還比棄牌多約 3.13bb。它連對手一部分收薄價值的 9 都贏。練習抓詐，可以先找一手像 K9 這樣連較弱成牌也打得過的牌，再往下試到一對 6。',
    ],chart:chart('跟注比棄牌多賺多少？停注試算與原解',()=>compareCalls(barrel,['KhQc','Qd6d']),
      '這個差額包含河牌所有後續決策。沒有逐張河牌的回應資料，不能把少掉的收益全歸給被詐唬出局。',null,'bb')},
    {title:'換到 50bb，還會這麼常看到第二槍嗎？',paragraphs:[
      '把起始碼量改成 20、30、50bb，BTN 分別開到 2、2.1、2.3bb。翻牌都打一筆約 33% 底池的小注，被跟後同樣掉 9☘️，BB 過牌。這次先放下 KQ，看 BTN 全範圍。',
      '20bb 的底池 9.1bb，手上只剩 16.2bb。打 5bb 被跟，河牌剩 11.2bb 要放進 19.1bb 裡。50bb 打類似比例的 5.55bb 被跟，河牌還有 40.15bb，底池只有 21.2bb。',
      '回到 50bb 的轉牌，A❤️K❤️ 約 84% 直接打 12.6bb，提早放大底池。全範圍卻只在約 15% 的時候打超過底池。拿到大踢腳想放大，和整體要不要常打，方向可以完全不同。',
    ],chart:chart('BB 再過，BTN 打第二槍的頻率',()=>byDepth(d=>bet(called(d,ace)+'-X')),
      '50bb 約一半過牌。遇到這桌的超池注，要重查用這個尺寸下注的牌，不能拿 30bb 面對 80% 底池的 KQ 權益代入。','raise')},
    {title:'翻牌都過牌，能拿來當比較組嗎？',paragraphs:[
      '翻牌同樣是 A🔷6♠️2❤️，等 BB 過牌後，三個碼量的 BTN 都只有不到 0.03% 會過牌。指定 9☘️，30bb 仍能列出 112 種 BTN 底牌。看起來有很多牌可以研究。',
      '每種底牌各算一組，會把這條線看得太重。把它從翻前一路走到這裡的比例加起來，112 種底牌合計只有約 0.11 組。任何一種都不到 0.005 組。下圖特別把這些極低權重的牌也保留下來。',
      '實戰遇到常常 check back 的對手，先分清楚他會留下弱 A、口袋對，還是連沒中的高牌也一起過。三種人給 BB 拿一對 9 主動收費的空間不同。原解這條罕見分支很難替你回答。',
    ],chart:chart('翻牌雙過再發 9☘️，BTN 剩多少加權組合？',()=>byDepth(d=>round(jointDeal(checked(d,ace))[0].mass,4)),
      '這裡加總 BTN 自己每種底牌的到達權重。它衡量範圍還剩多厚，不能解讀成這條線的發生機率。',null,' 組')},
    {title:'跟注不行，把 K high 拿來過牌加注呢？',paragraphs:[
      '回到 30bb 那桌。BB 拿 K❤️Q☘️ 每次都棄牌。現在試算另一條路，假設加到 16.25bb，BTN 仍照原解回應。先扣掉 16.25bb 的成本，對方棄牌能拿走原本的 17.4bb。如果只靠他棄牌獲利，要有 48.29% 才夠。',
      '哪些牌真的會棄牌？T☘️5☘️、Q❤️3❤️、K☘️7❤️ 都棄牌了，但它們原本就輸給 KQ。想打掉的 K🔷9🔷 和 A♠️J♠️ 卻都推回來。合計 BTN 只棄牌約 45%，有 53% 以上直接推，剩下約 1% 平跟。',
      '這時 BB 還能花 9.75bb 爭 61.5bb，需要 15.85%。KQ 對上實際推回來的範圍卻只剩 2.84%。轉牌一開始的 37% 有很大一部分來自剛才被自己打掉的牌。',
      '加注整條路比直接棄牌少約 0.98bb。下次遇到不想跟的高牌，先列出加注後預期能打掉的成牌。連一手都很難舉出來，再看看被推時還有沒有 outs。這兩件事都做不到，就有很好的理由放棄。',
    ],chart:chart('假設 BB 用 K❤️Q☘️ 加到 16.25bb，兩個門檻過得了嗎？',()=>{
      const {fold,raise}=fixedReply(reraised,'KhQc');
      return [['BTN 棄牌',pct(fold.share)],['純詐唬門檻',pct(16.25/(16.25+nodes[barrel].pot))],
        ['KQ 對全下',pct(raise.equity)],['跟注全下門檻',pct(9.75/61.5)]];
    },'前兩列比較現在能不能只靠對手棄牌取勝。後兩列只有被推時才用得到。平跟之後的河牌決定另計。',['fold','raise','jam','call'])},
  ],
  transfer:'對手常在河牌放棄沒中的牌，K high 就可以跟這一槍嗎？',
  resolution:'先確認他在轉牌也會拿那些牌打 7.9bb。少了這些第二槍，原本 37.4% 的起點就可能變低。即使轉牌組成一樣，還需要知道河牌會放棄多少，才有辦法估計能否轉虧為盈。',
  rule:'算完賠率，再把攤牌能贏的牌列出來。收益如果主要靠對手拿空牌過到攤牌，先檢查自己面對下一槍有多少牌能繼續。',
};

// On 7659 a four and a three still make a seven-high straight. Count each
// physical hand once, including the straight flush in the two-club group.
const flush=c=>c[1]==='c'&&c[3]==='c';
const straight=c=>!flush(c)&&(c.includes('8')||c.includes('4')&&c.includes('3'));
const made=r=>flush(r.combo)||straight(r.combo);
const lead=led(30);

const leadLesson={
  id:'turn-depth-lead',title:'同樣是 9.5bb 的底池，翻牌誰先打會改變 K high 花的打法嗎？',
  tags:[...tags,'三連面','領打','同花順','阻擋效應'],
  spectrum:lead,focus:'KQs',nodeIds:[
    lead,called(30,low),led(20),called(20,low),...depths.map(d=>flop(d,low)),
    called(50,low),'c50-BTN-7d6c5c-X-vs-R3p35-C-9c',tiny,
  ],
  focusByNode:{[flop(50,low)]:'43o',[called(50,low)]:'43o','c50-BTN-7d6c5c-X-vs-R3p35-C-9c':'43o'},
  holding:'KcQc',
  intro:'30bb，BTN 開到 2.1bb，BB 拿 K☘️Q☘️ 跟注。翻牌 7🔷6☘️5☘️，一家打 1.9bb，另一家跟。轉牌 9☘️，BB 成了 K high 同花，底池 9.5bb，雙方各剩 26bb。',
  question:'剛才那筆 1.9bb 是誰打的？為什麼換個人打，BB 拿 K high 花就從轉牌全過，變成幾乎每次都下注？',
  feedback:'先看 BB 翻牌就主動下注的那手。K☘️Q☘️ 轉牌約 44% 打 3.15bb、56% 打 5.2bb。換成 BB 翻牌過牌跟注，轉牌這兩張牌全過。回到翻牌，先看看兩家還會帶哪些牌進轉牌。',
  sections:[
    {title:'交換下注的人，兩邊各篩掉了什麼？',followCombo:'KcQc',paragraphs:[
      '第一手，BB 先打。BTN 跟注的牌裡有一對、順子聽牌，也有願意跟注再看一張的高牌。第二手，BB 先過，BTN 可以拿中等牌力一起過。這次要追的是 BTN 選擇下注、BB 又願意跟的那些牌。',
      '翻牌的 BB 拿 8☘️7☘️，已經是頂對加雙頭順和同花聽牌，約 93% 直接打。拿 K☘️Q☘️ 只有約三分之一先打。兩手都能在 9☘️ 成花，從過牌那邊能找到它們的機會卻很不一樣。',
      '換成 20bb，BTN 開 2bb，翻牌改打 1.8bb，跟完都是 9.1bb。BB 主動打過再開一槍，和被動跟完再搶先下注，仍然差了 50% 以上。',
      '改成 50bb，大盲在同樣的翻牌約 98% 過牌。BTN 打 2bb 或 3.35bb 被跟，轉 9☘️ 大盲主動領打都不到 1.2%。這兩條線是大盲先跟注、再有機會領打，不能用來推論大盲自己在翻牌先下注後，會多常打第二槍。',
    ],chart:chart('9☘️ 發出，BB 全範圍主動下注頻率',()=>[20,30].flatMap(d=>[
      [d+'bb 先打',bet(led(d))],[d+'bb 先跟',bet(called(d,low))]]),
      '先打、先跟都指 BB 在翻牌的角色。30bb 即使只比兩條線都有的轉牌 1.9bb，K high 花打這一注相對過牌也從多 0.027bb 變成少 0.115bb。','raise')},
    {title:'先把 43 也算進順子裡',paragraphs:[
      '9☘️ 落下來，很容易先找哪邊有更多 8。任一張 8 都能做出至少 9 高順，T8 還可以排到 T。但拿 43 從翻牌就有 7 高順，這批牌並沒有因為 9 出來就消失。',
      '30bb 的 BB 翻牌先打被跟，光是沒成花的 43 就占轉牌範圍約 3.35%。換成翻牌過牌跟注，只剩 0.67%。算圖時把雙梅花先歸到同花，剩下的 8 和 43 再歸到順子，避免一手算兩次。',
      '這裡還沒指定任何人的底牌。每個組合除了要能走到這一步，還要配得到一手不撞牌的對手。把所有合法對局加權後，哪邊有更多順子和同花，恰好隨著翻牌角色對調。',
    ],chart:chart('30bb，順子或同花各占自己範圍多少？',()=>[lead,called(30,low)].flatMap((id,i)=>[
      ['BB '+(i?'跟':'打'),share(id,1,made)],['BTN '+(i?'打':'跟'),share(id,0,made)]]),
      'BB 先打時約三分之一成順或成花。先跟時反而是 BTN 較多。同樣對上 T❤️8❤️，4🔷3🔷 的 7 高順落後，4☘️3☘️ 卻已經成花，44 張河牌全都能贏。')},
    {title:'拿到同花順，怎麼反而希望 BTN 主動下注？',paragraphs:[
      '只留 BB 翻牌先打、BTN 跟注這條線。30bb 拿 8☘️7☘️，五張梅花從 5 連到 9，誰也反超不了。轉牌竟然有 99.8% 過牌。換到 20bb，同一手同花順幾乎每次打 5bb。',
      '20bb 若打 5bb 被跟，河牌剩 11.2bb，底池 19.1bb。30bb 若打 5.2bb 被跟，河牌剩 20.8bb，底池 19.9bb。兩次都能在兩街內打完，光看還剩多少錢，解釋不了這麼大的頻率差。',
      '比較行動的 EV。20bb 打 5bb 比過牌多約 0.035bb。30bb 過牌只比打 1.9bb 多約 0.004bb，差距小到可能受收斂誤差影響。不過若硬把 20bb 的打法搬過來打 5.2bb，會比過牌少約 0.147bb。',
    ],chart:chart('BB 翻牌先打被跟，成花後繼續打幾成？',()=>[20,30].flatMap(d=>[
      [d+'bb K high 花',bet(led(d),'KcQc')],[d+'bb 同花順',bet(led(d),'8c7c')]]),
      '30bb 真正接近過牌的是小注。只看「下注或過牌差不多」，很容易連需要另算的半池注也一起放過。','raise')},
    {title:'兩手都拿走兩張梅花，留下的跟注對象一樣嗎？',paragraphs:[
      '固定 BB 拿 K☘️Q☘️，BTN 就不可能拿 K☘️T☘️ 或 Q☘️J☘️。換成 BB 拿 8☘️7☘️，這兩手高花都回來了，反倒是 Q🔷8☘️ 這種有順子又能補花的牌被拿掉。',
      '從 BTN 跟完翻牌的整個範圍中，扣掉和 BB 撞牌的組合，依原本的到達權重重新算比例。拿同花順的時候，對方的同花反而更多，沒成花的順子則少了約 4%。',
      '拿 K high 花，現在有機會向 T❤️8❤️ 收費。河牌再出一張梅花，對手拿順子可能就不敢再跟注了，拿 A☘️J🔷 的人又可能反超。拿同花順則有條件讓對手免費補到一手願意放更多錢的牌。',
    ],chart:chart('30bb，固定 BB 底牌後，BTN 成花和成順的比例',()=>['KcQc','8c7c'].flatMap((c,i)=>{
      const part=buttonGiven(lead,c),name=i?'同花順':'K high 花';
      return [[name+' 對花',part(flush)],[name+' 對順',part(straight)]];
    }),'BB 拿 K☘️Q☘️，BTN 的同花以上約有 10.35 組。其中 5.21 組 A high 同花和 0.23 組同花順已經領先。第一列超過一半的牌，反而是 BB 怕遇到的。'),
        riverStudy:{board:nodes[lead].board,seats:['BB','BTN'],hands:[['KcQc','KcQd','Kc6d'],['AcJd','Th8h','Js9s']],initial:'8c'}},
    {title:'只有一張 K☘️，另一張牌決定要不要打',paragraphs:[
      '先把 K☘️ 留著，Q☘️ 改成 Q🔷。現在只有 K high，遇到 A☘️J🔷 就落後。BB 約 89% 下注，最常打 5.2bb。換成 K☘️6🔷，雖然還能追同一門花，卻全部過牌。',
      '拿一對 6 已經贏 A high，也贏對手不少帶一張梅花的高張。下注把它們打掉，留下 J♠️9♠️、A♠️7❤️ 這些更好的牌，並不划算。改成 KQ，能讓 A high 放棄就有額外收益。這是用來評估下注的假設，沒有推定對手一定棄牌。',
      '一對 6 也有例外。6❤️2❤️ 沒有梅花，遇到另一個 6 常輸踢腳，反而約九成打 5.2bb。遇到這種牌，先問免費看河牌值多少。K☘️6🔷 放棄過牌的代價，比另外兩手選錯方向的代價大得多。',
    ],chart:chart('30bb，最佳下注尺寸比過牌多賺多少？',()=>['KcQd','Kc6d','6h2h'].map(c=>
      [boardText(c),betGain(lead,c)]),
      '6❤️2❤️ 翻牌只有 11.9% 先打。即使轉牌在這裡幾乎全打，翻牌拿到這手時更常遇到的，還是先過牌之後的決定。',null,'bb')},
    {title:'拿 K☘️6🔷 打小，真的能打掉哪些更強的牌？',paragraphs:[
      '先把價格固定在轉牌 1.9bb。K☘️Q🔷 有 24% 選它，K☘️6🔷 在原解裡則完全不打。假設兩手都用這個尺寸，BTN 面對同一批下注，光看棄牌率幾乎分不出差別。',
      '把 BTN 放棄的每一手牌暫時翻回來，發完河牌。如果 BB 拿 K high，對這批棄牌只能分到約 45%。換成一對 6，卻能拿到約 86%。同樣只讓對手棄牌約六分之一的牌，K high 搶回來的底池多得多。',
      '還有一手適合拿來檢查價格。A☘️J🔷 遇到 1.9bb 完全不棄牌，跟了 69%，其餘加注。前面只是假設 A high 可能棄牌，遇到有 A☘️、還能追最大同花的這一手，就得把它留在繼續打的那一邊。',
      '用前面的河牌圖對照。K☘️Q🔷 對 A☘️J🔷 只剩五張 K 或 Q 能獨贏，K☘️6🔷 卻已經領先，能贏 28 張。這兩組手牌都帶 K☘️，願不願意讓對方免費看河牌，起點差很多。',
    ],chart:chart('BB 小注 1.9bb，對手棄牌多少？這些牌原本有多難贏？',()=>['KcQd','Kc6d'].flatMap(hero=>{
      const {fold}=fixedReply(tiny,hero);
      return [[boardText(hero)+' 對手棄',pct(fold.share)],[boardText(hero)+' 對棄牌',pct(fold.equity)]];
    }),'「對棄牌」是假設雙方不再下注，BB 對 BTN 原本會棄牌的牌有多少攤牌勝率。對手真的棄牌時，當然是 BB 拿整池。',['fold','call','fold','call'],'%',0)},
  ],
  transfer:'50bb 在同一張翻牌，BB 還要用這套先打被跟的頻率嗎？',
  resolution:'50bb 的 BB 翻牌約 98% 過牌。BTN 打 2bb 或 3.35bb 被跟後，轉牌 BB 主動下注都不到 1.2%。這兩筆是翻牌跟注方的資料，不能拿來替 50bb 翻牌先打的那一方填答案。',
  rule:'先重建兩家從翻牌留下來的順子、同花，再固定自己兩張牌，找還會跟注的組合。若選擇等待，想清楚下一張牌可能讓誰反超，又會讓誰更願意放錢。',
};

const probeLesson={
  id:'turn-depth-probe',title:'翻牌雙過，轉牌面對 20% 底池，為什麼 J high 能跟，Q high 卻要棄牌？',
  tags:[...tags,'翻牌雙過','小注防守','隱含賠率'],
  spectrum:probe,focus:'JTo',nodeIds:[
    probe,...depths.map(d=>checked(d,low)),...depths.flatMap(d=>[flop(d,low),flop(d,low)+'-X']),
  ],
  holding:'JhTd',
  intro:'30bb，BTN 開 2.1bb，BB 跟注。翻牌 7🔷6☘️5☘️，兩邊都過。轉牌 9☘️，BB 在 5.7bb 裡打 1.15bb。BTN 拿 J❤️T🔷 每次都跟注，換成 Q🔷J❤️ 卻有 99.5% 棄牌。',
  question:'兩手都沒梅花。JT 能靠一張 8 補成大順，應該是它的攤牌權益比較高吧？',
  feedback:'結果剛好相反。先回到翻牌，看看 BB 過牌時保留多少強聽牌。接著把 BTN 固定在同一個位置，算一遍兩手牌各自靠哪幾張河牌贏。',
  sections:[
    {title:'BTN 同樣過一半，BB 怎麼差了這麼多？',followCombo:'JhTd',paragraphs:[
      '20、30、50bb，BTN 開到 2、2.1、2.3bb，都是大盲防守。翻牌等 BB 過牌，三桌 BTN 過牌的頻率都在 50% 到 52% 之間。只看這個數字，轉牌似乎可以放在一起學。',
      '現在往前多看一步。BB 在翻牌願意先過牌的比例，從 20bb 的 48%，到 30bb 的 70%，再到 50bb 的 98%。例如 8☘️7☘️，20bb 一律先下注，50bb 卻有 97.6% 留在過牌範圍。',
      '因此發出 9☘️，50bb 的 BB 有機會帶著同花順走到這裡。20bb 的同一組牌早在翻牌就往另一條線走了。只用 BTN 過牌的頻率估計轉牌誰強，很容易漏掉先行動的這一邊。',
    ],chart:chart('翻牌雙過後，BB 在 9☘️ 上的下注頻率',()=>byDepth(d=>bet(checked(d,low))),
      '從 20bb 到 30bb，BB 的轉牌下注反而少了一點，到 50bb 才明顯跳高。要找出差別，得把兩家剩下的牌放在一起看。','raise')},
    {title:'試著畫一條線，把高權益的牌挑出來',paragraphs:[
      '先停在 9☘️ 剛發出來。把 BB 每種底牌和 BTN 所有能同時發出的牌配對，算出這手牌對整個範圍的攤牌權益。挑出至少有八成權益的那一群，看它們占 BB 幾成。換到 BTN 再做一次。',
      '30bb，這段牌 BTN 稍多。50bb 則換成 BB 多出 13%。這些牌可以主動向較弱的牌收費，像是 BB 拿 A☘️8☘️ 已經成花，50bb 約 78% 會打，30bb 只有約 23%。',
      '八成是方便比較選的分界。試著往下移到七成五，50bb 的 BTN 從 7.8% 回到 17.7%，BB 從 21.1% 變成 22.1%。BTN 有一批牌剛好卡在原來那條線下方，兩家的差距很容易被畫得特別大。',
    ],chart:chart('攤牌權益至少八成的牌，各占自己範圍多少？',()=>[30,50].flatMap(d=>[1,0].map(side=>
      [d+'bb '+(side?'BB':'BTN'),share(checked(d,low),side,r=>r.equity>=.8)])),
      '50bb 大盲在兩條分界上都領先，領先多少卻差很多。要判斷是否能打薄價值，還要問哪些較弱的牌會跟注。')},
    {title:'回到 30bb，只看 BB 打 1.15bb 的那群牌',paragraphs:[
      '這一注包含 8❤️2❤️ 這種順子，也有 9❤️3❤️ 的頂對和 K🔷2☘️ 的 K high 加小梅花聽牌。站到 BTN，拿 Q🔷J❤️ 有時還能贏沒中的低張。拿 J❤️T🔷 則連部分 Q high 都贏不了。',
      '跟完底池剛好 8bb。假設不用再跟注，兩手只要能拿回 1.15bb，也就是 14.375%，就可以跟。分別固定手上的兩張牌，把 BB 會用這個尺寸下注的牌留著，QJ 的攤牌權益還多了將近 2%。',
      '現在指定對手拿 8❤️2❤️。牌堆裡還有三張 8，任何一張都會讓五張公共牌排成順子。QJ 只能平分，JT 卻能用 7、8、9、T、J 排出更大的順子，三張都獨贏。',
    ],chart:chart('BTN 面對 20% 底池，跟注回本線和攤牌權益',()=>[
      ['回本線',callPrice(probe).required],...['QdJh','JhTd'].map(c=>[boardText(c),pct(equity(probe,c))])],
      '指定 8❤️2❤️ 時，JT 對這手順子比較有機會。把 BB 所有會打小注的牌放回來，QJ 反而領先。兩次比較的對手不同。'),
        riverStudy:{board:nodes[probe].board,seats:['BTN','BB'],hands:[['QdJh','JhTd','QcJh'],['8h2h','Ac8d','8c2c']],initial:'8s'}},
    {title:'一張能獨贏的 8，還有機會多拿一些價值',paragraphs:[
      '先讓兩邊跟完就過到攤牌。QJ 按權益分回 8bb 再扣 1.15bb，可以多賺約 0.40bb。JT 約賺 0.24bb。把河牌後續決定放回來，QJ 跟注意願消失，JT 跟注的 EV 反而升到約 0.59bb。',
      '河牌若來 8♠️，BB 拿 A☘️8🔷 只能用公共牌的順子。BTN 拿 QJ 連下注被跟也只能平分，拿 JT 則有機會向想跟注平分的牌拿價值。評估隱含賠率時，要把補到順子後還能多贏的籌碼算進來。',
      '河牌若來 8☘️，同一手 A☘️8🔷 會成花，JT 就輸了。兩家底牌攤開後，44 張河牌裡，JT 對這手只剩兩張能贏。對方換成 8☘️2☘️，已經成花，JT 連一張都沒有。',
    ],chart:chart('QJ 和 JT 跟注的收益，算進河牌後怎麼變？',()=>compareCalls(probe,['QdJh','JhTd']),
      '原解把沒中、被迫棄牌、補到後再做價值下注等結果都算進去了。指定幾張河牌能解釋獲利的途徑，不能據此分配每一筆收益。',null,'bb')},
    {title:'多給 QJ 一張梅花，再決定一次',paragraphs:[
      '保留 J❤️，把 Q🔷 改成 Q☘️。現在河牌來第四張梅花，有機會贏到原本贏不到的底池。對 8❤️2❤️，牌堆裡還有九張梅花，包含 8☘️，張張能獨贏。剩下的 8♠️ 和 8🔷 則一人分一半。',
      '遇到 A☘️8🔷，這些梅花又都不管用。碰到 8☘️2☘️ 反而還有機會，因為第四張梅花能讓 Q high 花反超小花。要記得扣掉 7☘️，對手用 8☘️ 湊成同花順。',
      '對整個小注範圍，Q☘️J❤️ 約 47% 跟注，剩下都加注。J❤️T☘️ 則每次都跟注。兩手都有梅花，JT 又多了靠 8 收費的可能，留在跟注裡的價值依然很高。',
    ],chart:chart('把一張方塊換成梅花，跟注相對棄牌的 EV',()=>['QdJh','QcJh','JhTd','JhTc'].map(c=>
      [boardText(c),callGain(probe,c)]),
      'Q☘️J❤️ 加到 3.8bb 只比跟注多約 0.008bb，可能受收斂誤差影響。先別把有梅花的 QJ 也棄掉，才是這次最有價值的調整。',null,'bb')},
    {title:'把整個小注範圍放回來，每張 8 一樣值錢嗎？',paragraphs:[
      '先發一張 8♠️。把大盲會用 8♠️ 下注的牌從範圍裡拿掉，剩下每手都按實際打 1.15bb 的比例計算。JT 做出 J high 順，除非對手有同花或也是 JT，否則能拿走整池。QJ 卻頂多用公共牌的順子平分，還要輸給任何一張 T。',
      '算完這一張，JT 可以分到約 95% 的底池，QJ 只剩約 36%。換成 8☘️，多了一整批只帶一張梅花就能贏兩手牌的對手。JT 這次能分到六成，QJ 只有兩成多。',
      '這就說明為什麼算總勝率時 JT 輸，偏偏在這幾張河牌上優勢特別大。拿去練習時，找出一張你打算補到以後再收費的牌。試著把它換種花色，然後問一次，能向同一批牌收嗎？',
    ],chart:chart('BB 打了 1.15bb，指定一張河牌，BTN 能分走多少？',()=>{
      const bets=jointDeal(probe).find(p=>p.pos==='BB').rows;
      return ['8s','8c'].flatMap(card=>['QdJh','JhTd'].map(hero=>[
        boardText(card)+'　'+hero[0]+hero[2],pct(shareOnEight(hero,card,legalReplies(hero,bets)))
      ]));
    },'每一列都先固定 BTN 手上的牌和一張河牌。沒有預設河牌一定有人下注，平手算半池。','call','%',0)},
  ],
  transfer:'如果 BB 的翻牌過牌範圍留了更多兩張梅花，看到 9☘️ 就要少跟 JT 嗎？',
  resolution:'還要看這些花有多少會打 1.15bb。若多出的花全用其他尺寸，面對小注時就不能全算進去。若它們取代小注裡的弱牌，沒梅花的 JT 會更常遇到連出 8 都贏不了的對手。',
  rule:'比較兩手接近跟棄邊界的牌，找出各自靠什麼拿回底池。再選一張關鍵河牌，問自己補到後只能平分、能獨贏，還是有機會再下一筆價值注。',
};

export const depthTurnLessons=[priceLesson,leadLesson,probeLesson];
