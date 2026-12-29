import {actionsTable,evidence,handsTable,lesson,line,mixed,range,share,short,stages} from './comparison.js';
import {comparison} from '../../lesson-comparison.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';

const button=['as30-BTN','od-9765-CO-BTN','od-10246-CO-BTN','od-11623-CO-BTN','ai30-BTN'];
const vsCutoff=[
  ['BTN 32bb',[button[0],button[1],button[4]]],
  ['SB 36bb',['as30-SB','cold-9765-CO-SB','ai30-SB']],
  ['BTN 30bb',['cold-7979-CO-BTN','od-9648-CO-BTN','cold-11564-CO-BTN']],
  ['SB 30bb',['cold-7979-CO-SB','cold-9648-CO-SB','cold-11564-CO-SB']],
];

const defend=lesson('core-icm-open','core-icm-open',['approach-patterns-quarter','approach-near-late-button','approach-near-late-kicker'],
  'ai30-BTN','AsJs',{
  title:'有人開到 2bb，為什麼平跟少了，3bet 反而更多？',
  intro:'千人一般賽，CO 24bb 開到 2bb，BTN 有 32bb，後面是 SB 36bb、BB 34bb。打 Chip EV，BTN 有約 19% 的牌可以平跟。到了剩 25%，平跟只剩約 5%。這些牌都去哪了？先看三種碼量分布一共 63 種位置對抗，再回來看 BTN 的 AJs、AJo 和 66。',
  evidence:['ai30-BTN-sq-jam','ai30-SB-sq','s17657-CO','t11617-CO',...vsCutoff.flatMap(([,ids])=>ids)],
  sections:[
    {title:'剛到剩 25%，最一致的變化是少平跟',explains:['approach-patterns-quarter'],paragraphs:[
      '八人桌，前面有一家開到 2bb，開池者和你之間的人都棄牌。從 UTG+1 到 SB，身前分別有一到六個位置可能開池，合計 21 種對抗。先不算 BB，因為只有他跟注後就能結束翻前行動。全桌 30bb、碼量相近、兩盲都是短碼，各做一次，一共 63 種。',
      '從 Chip EV 到剩 25%，這 63 種全部少跟、多棄。有 57 種情況的非全下 3bet 頻率提高，前後相差超過 0.5%。可是把 3bet jam 也加進去，整體再加注變多的只剩 50 種。部分增加的 3bet，原本是直接全下。',
      '剩 15.2% 時，再跟同一桌的 Chip EV 比，平跟變少的只剩 45 種。另外 18 種反而更常平跟，光是全桌 30bb 就占了 11 種。等一下看 SB 面對 CO 的例子，就能看到平跟頻率怎麼從低於 Chip EV 變成高於 Chip EV。',
    ],chart:evidence('approach-patterns-quarter',0,'從 Chip EV 到剩 25%，63 種對抗裡各有幾種出現這個變化？',
      '這張圖只比 Chip EV 與剩 25%。每一組都固定開池和加注尺寸。第三列只算頻率上升且相差超過 0.5% 的情況。四列可能重疊，不能相加。',1)},
    {title:'回到 BTN，能蓋住 CO，卻蓋不住兩個盲位',paragraphs:[
      'CO 還有 24bb，BTN 即使跟他打光輸了，也還有 8bb。但 BTN 一平跟，底池已經 6.5bb，後面兩個盲位都有機會 squeeze，而且兩家都能讓 BTN 出局。BTN 跟了 2bb，還是可能在翻牌前被迫棄牌。',
      '剩 152 人，BTN 平跟約 2.4%，加到 4.5bb 約 13%，幾乎沒有直接全下。CO 的開池率從 Chip EV 的約 35% 降到不到 20%，BTN 面對的範圍本身也變強了。兩個階段可用的 3bet 尺寸也從 6bb 改成 4.5bb，比較時要一起考慮。',
    ],comparison:actionsTable('CO 最小加注，BTN 32bb 怎麼回應？',button,stages,
      [['平跟','call'],['3bet','raise'],['全下','jam'],['棄牌','fold']],
      'Chip EV、剩 25% 時 3bet 到 6bb。剩 18% 起用 4.5bb。')},
    {title:'AJo 幾乎全加，AJs 反而留下來平跟',paragraphs:[
      'AJo 和 AJs 一樣能擋住 AA、AK、JJ。差別是多了同花潛力以後，跟注看翻牌的好處增加了。遇到 CO 的 AQ、AK，除了靠 J 反超，AJs 還有機會做成最大的同花。在有位置的情況下，比較容易把還有勝率的牌打到下一街。',
      '看兩個選擇的獎金 EV。AJs 平跟比加到 4.5bb 多約 0.018 GTOW EV，AJo 平跟卻少約 0.015。兩手都可以拿來 3bet，拿 AJo 加注放棄的平跟價值比較少。',
      '原本 AJs 只占 BTN 平跟組合約 1.6%，到了剩 152 人已經占約 13%。它在兩端幾乎都全跟，變的是一起平跟的其他手牌少了很多。不要把一手牌在範圍裡的比重，當成拿到這手牌時採取行動的頻率。',
    ],range:range('固定 BTN，先選 AJs，再點對角線另一邊的 AJo',button,stages,'AJs')},
    {title:'BTN 拿 66 很少平跟，換到 SB 卻每次都跟',paragraphs:[
      '同樣 CO 開到 2bb，剩 152 人，BTN 的 66 有七成棄牌，只有約 15% 平跟。BTN 一旦平跟，SB 拿 55、66、77 分別約 89%、74%、29% 直接推到 34bb。BB、CO 棄牌以後，BTN 原本平跟的 66、JTs，連 AJs 都跟不了這一推。',
      '換成 BTN 棄牌，輪到 SB 的 66。這次只要補 1.5bb，身後只剩一個 BB，而且 SB 蓋住其他人。即使翻後沒位置，66 卻每次都跟。跟注便宜半個大盲，身後少了一個可能 squeeze 的人，又不用擔心輸掉這手就出局，這些都讓平跟比較有吸引力。',
      '把整個範圍放回來看。這桌 SB 的平跟率從剩 25% 時的 4.5% 回升到 9%，還是低於 Chip EV。換成全桌 30bb，SB 從 6.2% 回升到 18.1%，已經高過 Chip EV 的 12.6%。同一個賽段，BTN 在兩桌都沒有這種變化。',
      '全桌 30bb，剩 25% 時，SB 拿 TT 每次都 3bet。到了剩 15.2%，TT 約 86% 改成平跟，99 每次都平跟。連這些大多領先 CO 的牌也願意先看翻牌，不能把新增的平跟都當成邊緣牌。這兩個階段 SB 的 3bet 也從 6bb 換成 7bb，主動加注得多投入 1bb。',
    ],range:range('同一位 SB 36bb，BTN 的決定會怎麼改變他的 66？',['ai30-SB','ai30-SB-sq'],['BTN 棄牌','BTN 平跟'],'66',1),
    comparison:comparison('CO 開到 2bb，哪些位置的平跟率回到 Chip EV 以上？',['位置','Chip EV','剩 25%','剩 15.2%'],
      ()=>vsCutoff.map(([label,ids])=>[label,ids.map(id=>share(id,'call')),'call']),
      '前兩列是 CO 24bb 的原桌，後兩列是全桌 30bb。輪到 SB 之前，BTN 已經棄牌。每一列都跟自己的 Chip EV 比。',{after:2})},
    {title:'JTs 平跟從 98% 降到 4%，EV 差了多少？',explains:['approach-near-late-button','approach-near-late-kicker'],
      paragraphs:[
      'BTN 的 JTs 從剩 250 人平跟約 98%，到剩 180 人只剩約 4%。A6o 的 3bet 也從約 89% 降到 8%。兩手看起來都變了很多，當時選平跟或加注相對棄牌的獎金 EV，差距卻都不到 0.001。',
      '再往下看一格，A5o 的 3bet 反而從約 18% 增加到 55%。同樣能擋住 AA 和 AK，兩手在剩 250 人時合計約十三組 3bet，剩 180 人時還有約八組。想知道整段弱 A 少加了多少，不能只看 A6o 這一格。',
      '這桌的重點是 BTN 平跟從將近兩成降到個位數，AJs 卻還是能跟，AJo 則從多半跟注改成 3bet。像 JTs 和 A6o 這種剛好卡在邊界的混合，可能受到收斂誤差影響，照單一階段的頻率死背很難推到下一桌。',
    ],chart:evidence('approach-near-late-button',1,'BTN 拿 JTs 平跟，比直接棄牌多多少獎金 EV？',
      '每一列只比較同一階段的兩個行動。接近零時，頻率的大幅變化未必帶來同樣大的損失。')},
  ],
  rule:'面對開池，先看後面還有幾個人能讓你出局。平跟容易遇到 squeeze 時，留住有位置、同花潛力好、能向更差踢腳拿價值的牌。想用阻擋牌 3bet，優先挑那些改成平跟時相對沒那麼好打的組合。',
});

const price=['t11601-BB-BTN','t11601-BB-BTN-jam'];
const sizes=['開到 2bb','加到 15bb'];

const blind=lesson('core-icm-bb','core-icm-bb',[],'t11601-BB-BTN','7s7d',{
  title:'BB 剩 15bb，面對 BTN 的 2bb 和全下，為什麼要用兩條不同的界線？',
  intro:'千人賽剩 152 人，BTN 20bb，SB 10bb 棄牌，輪到 BB 15bb。面對 BTN 最小加注，44 幾乎每次都想推，77 和 88 卻只跟。BTN 一開始就加到 15bb，44、77 都棄牌，88 才跟。看到這兩張範圍圖，先別急著替口袋對排出一條全下標準。',
  evidence:['t11601-BTN-BB3-jam',...line(short,'BTN')],
  sections:[
    {title:'第一個決定，補 1bb 能換到什麼？',paragraphs:[
      'BTN 開到 2bb，底池有 4.5bb。你再補 1bb 就能結束翻前行動，翻牌底池 5.5bb，手上還有 13bb。只算籌碼而且之後不再下注，分到約 18% 就能打平。實際上翻牌後沒位置，遇到下注不一定能把原本的 equity 都實現出來。',
      '剩 152 人，BB 約 45% 平跟，約 4% 加到 4.5bb，另有約 10% 全下。平跟裡有 66 到 99、KQo、A9s，連 ATs 幾乎都跟。要挑出哪些牌值得全下，可以先問一件事。直接推，能打掉哪些對自己威脅最大的牌？',
      'BTN 有 20bb，BB 只有 15bb。從 BB 看，對 BTN 打光的風險溢價約 17.5%。平跟只要補 1bb，直接推卻要再放 14bb。冒著出局的風險多放 13bb，得看能讓哪些牌棄牌、又有多少較弱的牌會跟注。',
    ],range:range('BB 面對 BTN 兩種尺寸，先把焦點放在 77',price,sizes,'77')},
    {title:'44 想打掉兩張高牌，77 卻更願意讓它們留下',paragraphs:[
      '面對最小加注，22、33 和 44 幾乎全推，55 才開始混。例如 BTN 拿 76o 約 45% 會開到 2bb，碰上 BB 推回來就棄牌。如果 BB 只跟，翻牌發一張 7 或 6，44 就可能落後。換成 77，來 6 仍然領先，來 7 更是直接中 set。這兩組對戰各模擬 25 萬次，44 對 76o 約有 52% equity，77 卻有約 87%。同樣能打掉 76o，44 避免被反超的好處大得多。',
      '走回 BTN 這一步。BB 推 15bb，BTN 要補 13bb，約八成的最小加注範圍就棄了。KQo、A9o、A9s 都在裡面。77 當然也喜歡直接打掉它們，只是平跟的時候能贏的牌更多，沒有那麼急著結束牌局。',
      '44 推比平跟多約 0.013 GTOW EV，55 兩邊相差約 0.001，77 推反而比平跟少約 0.063。77 推比棄牌賺，平跟卻能賺得更多。',
    ],range:range('BTN 已開到 2bb，面對 BB 全下會留下哪些牌？',['t11601-BTN-BB3-jam'],['BB 推 15bb'],'A9o')},
    {title:'這次 BTN 一開始就加到 15bb',paragraphs:[
      '你手上剩下 14bb，跟完爭 31.5bb，純籌碼門檻約 44.4%。這次既沒有便宜看翻牌的選項，也沒辦法再打掉對手的兩張高牌。跟注就要攤牌，輸了會出局。',
      'BTN 直接加到 15bb 的範圍，和剛才加到 2bb 的牌差很多。剩 152 人，A2s、K9s、66 都在 15bb，AKo、88、99 卻都在 2bb。BB 的 77 對前一段全下範圍估計有約 63.7% equity，看起來比 44.4% 高出很多，原解卻已經不能跟。',
      '77 跟注比棄牌低約 0.142 GTOW EV。88 的估計 equity 比 77 高，兩手只差約 2%，跟注就比棄牌多約 0.155。這是這桌兩手牌的比較，沒有把獎金壓力當成一個可以直接加在底池賠率上的固定數字。',
    ],range:range('BTN 20bb 的兩段範圍，越靠近泡沫怎麼改？',line(short,'BTN'),stages,'88')},
    {title:'對手推得更寬，77 卻從每次都跟變成全部棄牌',paragraphs:[
      '把這桌時間往前拉。剩 180 人，77 對 BTN 加到 15bb 的牌估計只有約 59% equity，卻每次都跟。剩 160 人升到約 61%，已經不跟。剩 152 人升到約 64%，還是每次都棄。',
      'BTN 輸了還有 5bb，BB 輸了卻會出局。SB 雖然只剩 10bb，這手已經棄牌。BB 如果跟注輸掉，會比 SB 更早出局。對方能藉著你不願出局，把更多牌加到 15bb，你對這段範圍的單挑 equity 也就提高了。這個提高還不足以彌補出局的代價。',
    ],comparison:handsTable('BTN 直接加到 15bb，BB 有多常跟注全下？',line(short,'BB-BTN-jam'),stages,
      ['66','77','88','99','A9o','KQo'],'call','剩 18% 另有加到 14.9bb 的尺寸。這裡只看已經加到 15bb 的部分。')},
  ],
  rule:'面對最小加注，先看全下能打掉哪些有機會反超的牌，再和平跟的 EV 比較。面對直接全下，改看有多少勝率值得冒出局的風險。前一條線能推的最小對子，不能拿來當後一條線的跟注標準。',
});

const responses=['t11601-BTN-BB3','t11601-BTN-BB3-jam'];
const replySize=['3bet 到 4.5bb','全下 15bb'];

const reraise=lesson('core-icm-threebet','core-icm-threebet',[],'t11601-BTN-BB3','As9d',{
  title:'開池後被 3bet，A9o 可以再推 15bb，怎麼不能跟 15bb？',
  intro:'千人一般賽剩 152 人，BTN 20bb 拿 A9o 開到 2bb，SB 棄牌。BB 15bb 加到 4.5bb，BTN 有約 93% 會推回去。換成 BB 直接推 15bb，BTN 卻每次都棄牌。兩個選擇最後都可能多放 13bb，為什麼差這麼多？',
  evidence:['t11601-BTN','t11588-BTN','t11588-BTN-BB3'],
  sections:[
    {title:'BB 拿哪些牌直接推，哪些牌只加到 4.5bb？',paragraphs:[
      'BB 面對 BTN 的 2bb，約 4.3% 加到 4.5bb，約 10.2% 直接推。先看最強的牌。AA、KK 幾乎都在 4.5bb。再往下看，BB 也會把 K2o、K3o、A7o 的一部分加到 4.5bb。中間的 KQo 和 A9s 卻幾乎都只跟。',
      '這就是一段極化的 3bet。強牌願意讓 BTN 再推，另一端的牌拿來 3bet 可以打掉一些比自己好的牌，遇到全下就放掉。直接推的牌有 AJo、AQs，還有 22 到 44。兩個尺寸雖然都叫 3bet，留給 BTN 的決定很不一樣。',
      '扣掉和 BTN 手牌衝突的組合，A9o 對 BB 加到 4.5bb 的範圍估計有約 52.5% equity。對 15bb 則只剩 44.8%。看得到 AA、KK 在比較小的尺寸裡，還不代表整段範圍的平均牌力比較強。',
    ],range:range('BB 15bb 面對 BTN 最小加注，先看兩端的 AA 和 K2o',['t11601-BB-BTN'],['剩 15.2%'],'K2o')},
    {title:'BB 加到 4.5bb 以後，什麼牌會跟你打光？',paragraphs:[
      '此時底池有 8bb。BTN 推到 15bb，自己還留 5bb。BB 要補最後的 10.5bb，跟輸就出局。把風險溢價的方向換過來看，BB 對 BTN 約 17.5%，BTN 對 BB 只有約 6.4%。',
      'BB 拿 AA、KK、AKo 都跟，K2o、K3o、K8o、A7o 都棄牌。K8o 配到 K 或 8 都可能反超 A9o，單挑模擬 25 萬次還有約 36% equity。直接打掉 K8o 就能先拿下 8bb。',
      '先不看 BTN 底牌，在 BB 已經加到 4.5bb 的範圍裡，約 34% 願意跟到底。扣掉和 A9o 衝突的組合，估計降到約 30%。這張 A 擋掉一部分 AA、AK。雖然也會擋到會棄牌的小 A，整體效果仍然是降低被跟注的機會。',
      '但有七成機會直接贏，還不能說推一定比跟好。BTN 只要再補 2.5bb 就能有位置看翻牌。原解裡 A9o 推比平跟多約 0.009 GTOW EV，KQo 推反而少約 0.022。KQo 有機會在翻後向 K8o、K3o 這些牌拿價值，沒有那麼急著把它們打掉。',
      'BTN 改拿 AA，這些會棄牌的 Kx 就很值得留下來。翻出 K 高牌面，K8o 中頂對還可能多跟注你一兩次。AA 面對 4.5bb 每次都平跟，比推到 15bb 多約 0.157 GTOW EV。BB 很常棄牌，對 A9o 是好消息，對 AA 卻可能少拿一筆價值。',
    ],range:range('BB 已經加到 4.5bb，面對 BTN 加到 15bb',['ai15-4bet'],['BTN 推到 15bb'],'K2o',1),
    chart:chart('BTN 推到 15bb，比平跟 4.5bb 多賺多少？',
      ()=>['A9o','KQo','AA'].map(hand=>[hand,gap('t11601-BTN-BB3',hand,'R15','C')]),
      '正值代表推到 15bb 較好，負值代表平跟較好。只比較 BB 已加到 4.5bb 這條線。',null,' GTOW EV',3)},
    {title:'BB 直接全下，BTN 還能靠一張 A 做什麼？',paragraphs:[
      '這次底池有 18.5bb，BTN 要再跟 13bb 爭 31.5bb。只算籌碼，需要約 41.3% equity。A9o 對 BB 這段全下範圍估計有 44.8%，乍看還有得賺。',
      '跟輸以後 BTN 從 20bb 剩下 5bb，連原本只有 10bb 的 SB 都比你深。把獎金算進去，A9o 跟注比棄牌少約 0.424 GTOW EV，連 A9s 也少約 0.154。ATo 接近打平，ATs 和 AJo 才有較明顯的跟注價值。',
    ],range:range('BTN 已經開到 2bb，分開看兩條回應範圍',responses,replySize,'A9o')},
    {title:'剩 160 人到 152 人，BTN 整體反而少推',paragraphs:[
      '同樣 BB 加到 4.5bb，BTN 整體再推從約 38% 降到 29%。但 A9o 自己卻從約 58% 推到 93%。這裡同時有兩個變化，第一步 A9o 開到 2bb 的組合從約 9.6 組增到 12 組，第二步碰到 4.5bb 也更願意再推。',
      '哪些牌反而少推了？77、88 的變化正好相反。剩 160 人都很常再推，剩 152 人改成大多平跟。77、88 對 K2o、K3o 只需要擔心一張比自己大的 K，也不像 A9o 能擋掉 AA、AK。讓 K2o、K3o 留在底池，77、88 還能用位置優勢打翻牌。想拿 A9o 這種牌 4bet，則要看那張 A 能擋掉多少願意跟注全下的牌。',
    ],comparison:handsTable('BTN 面對 4.5bb，有多常再推到 15bb？',['t11588-BTN-BB3','t11601-BTN-BB3'],
      ['剩 16%','剩 15.2%'],['A9o','A9s','77','88','99'],'jam','只看已經開到 2bb，又遇到 BB 加到 4.5bb 的牌。')},
  ],
  rule:'先看 3bet 的人還能不能棄牌。能棄時，找哪些牌擋住跟注全下的組合，又不太想平跟。已經推完時，只剩下對方實際全下的範圍、跟注成本和打輸以後的處境。',
});

const smallBlind=['ai30-SB','ai30-SB-sq'];
const buttonAction=['BTN 棄牌','BTN 平跟'];

const squeeze=lesson('core-icm-squeeze','core-icm-squeeze',[],'ai30-SB-sq','JsTs',{
  title:'開池後多一家平跟，為什麼 SB 拿 JTs 想推，A9o 卻幾乎都棄？',
  intro:'千人賽剩 152 人，CO 24bb 開到 2bb。你在 SB 有 36bb，後面 BB 34bb。中間的 BTN 32bb 如果棄牌，JTs 每次平跟，A9o 幾乎都加到 5bb。這次 BTN 跟了 2bb，JTs 變成幾乎每次推 34bb，A9o 反而幾乎不玩了。多出來的兩個大盲，為什麼會讓兩手牌往相反方向走？',
  evidence:['ai30-BTN','as30-BTN','as30-SB-sq','as30-SB','ai30-BB-sq'],
  sections:[
    {title:'先把 squeeze 拆成兩種尺寸',paragraphs:[
      'BTN 棄牌時，SB 約 15% 加到 5bb，直接加到 34bb 不到 1%。BTN 平跟後，底池從 4.5bb 變成 6.5bb，SB 改用 7bb 和 34bb。兩種尺寸合計仍然約 16%，只是其中將近一半直接讓後面所有人面對全下。',
      '留意這一推最多會輸多少。BB 能跟到 34bb，BTN 只能跟到 32bb，CO 只有 24bb。SB 的籌碼比另外三家都多，就算輸了也至少還有 2bb。反過來，其他三家只要跟了，都有被淘汰的風險。',
    ],comparison:actionsTable('CO 最小加注，固定 SB 36bb 看 BTN 的決定',smallBlind,buttonAction,
      [['棄牌','fold'],['跟注','call'],['加到 5 或 7bb','raise'],['加到 34bb','jam']],
      '第一欄較小的 3bet 是 5bb，第二欄較小的 squeeze 是 7bb。')},
    {title:'多一家跟，先看平跟裡的強牌還剩多少',paragraphs:[
      '打 Chip EV，BTN 約 19% 平跟。拿 AA 約 87% 平跟，KK 約 69%，QQ 約 47%，乘上各自的六組，合計約 12 組。剩 152 人，平跟只剩約 2.4%。KK、QQ 都先 3bet，AA 也只剩約 0.5% 平跟，三手大對子加起來約 0.03 組。平跟變少，最強的牌反而幾乎都不在裡面。',
      '看 SB 推到 34bb 以後會發生什麼。BB 和 CO 都棄牌時，BTN 原本平跟的牌只有約 12% 會跟這一推。連 AJs、JTs、66 都棄牌，99 也只跟約 8%。原本平跟的這筆 2bb，有相當大的機會直接留在底池裡。',
      '這也是為什麼不能把打法直接搬到 Chip EV。那桌 SB 拿 JTs，BTN 棄牌時幾乎全推，BTN 跟注後只剩約兩成推。平跟範圍的強牌比例和各家願意承擔的風險都換了。',
    ],range:range('先看 BTN 面對 CO 開池，用哪些牌平跟？',['as30-BTN','ai30-BTN'],['Chip EV','剩 15.2%'],'AJs')},
    {title:'A9o 擋得住強牌，為什麼全下還是選 JTs？',explains:['core-icm-squeeze'],paragraphs:[
      '只拿 BTN 原本的平跟範圍來算，A9o 約有 40.5% equity，JTs 約 39.3%。可是推到 34bb 以後，真正願意跟的只剩其中一小段。面對那一段，A9o 約 27%，JTs 卻還有約 39%。',
      'A9o 雖然能擋住 AA、AK，碰到更好的 Ax 被跟時，往往只剩 9 能幫自己反超。JTs 對一些大 A 還有兩張活牌，加上同花和順子的機會。單獨對 CO 願意跟到底的範圍，JTs 也有約 32%，A9o 只有約 26%。',
      '這裡沒有把兩次單挑的數字加在一起。還有 BB 沒行動，也可能多家一起跟。先分開看，是為了找出哪一手在幾個常見的被跟情況裡都比較不吃虧。',
    ],chart:evidence('core-icm-squeeze',3,'SB 加到 34bb，分別對上 CO 或 BTN 跟注範圍的估計 equity',
      '每次只看其中一家跟到底的牌。BTN 這兩列要先有 BB 和 CO 棄牌。')},
    {title:'比較 7bb 和 34bb，最值得看 CO 的 88 和 AJs',paragraphs:[
      'SB 加到 7bb，BB 棄牌，CO 的 88 約 63% 會推，AJs 約 82% 會推。換成 SB 先加到 34bb，兩手竟然都棄牌。拿 JTs 直接推，可以打掉領先自己的對子，還有同樣中 J 就會被壓制的 AJs。',
      'SB 改拿 AA，最希望 CO 的 88 和 AJs 怎麼做？加到 7bb，這兩手牌願意自己推回 24bb，AA 就能向它們拿價值。直接加到 34bb 卻把兩手都打掉了。把 BB、CO、BTN 的其他回應也算進去，拿 AA 加到 7bb 比推多賺約 0.47 GTOW EV。換成 JTs，推比加到 7bb 多賺約 0.11。',
      '只比較兩種加注還不夠。SB 的 99 幾乎都加到 7bb，88 卻約 94% 跟著看翻牌。再往下，77 約三成推，66、55 更常推。拿 88 跟注比推多約 0.060 GTOW EV。JTs 剛好相反，推比跟注多約 0.036。即使都能讓 CO 棄掉 AJs，拿 88 放棄平跟的代價還是比較高。',
    ],range:range('SB squeeze，BB 棄牌，CO 怎麼回應？',['ai30-CO-sq','ai30-CO-sq-jam'],['面對 7bb','面對 34bb'],'88'),
    chart:chart('SB 加到 7bb 比加到 34bb 多賺多少？',
      ()=>['JTs','99','AA'].map(hand=>[hand,gap('ai30-SB-sq',hand,'R7','R34')]),
      '從 SB 尚未行動時算，包含 BB 繼續的情況。上方 CO 的回應圖只看 BB 已經棄牌的情況。',null,' GTOW EV',1)},
    {title:'換到 BB，補 1bb 就能看翻牌',paragraphs:[
      '如果 SB 先棄牌，BB 補 1bb 就能結束翻前行動，平跟約 32%，比 SB 跟著入池的 4% 多很多。剛才 SB 幾乎都棄的 A9o，現在 BB 約 76% 會跟。JTs 卻依舊幾乎全部推到 32bb。',
      '位置和價格改變後，能便宜看翻牌的牌增加很多。真正值得直接推的牌，仍要回頭看可以打掉什麼，以及被跟時還剩多少 equity。',
    ],range:range('CO 開池、BTN 跟注，兩個盲位各自輪到時怎麼選？',['ai30-SB-sq','ai30-BB-sq'],['SB 36bb','BB 34bb'],'JTs')},
  ],
  rule:'看到平跟，先查最強的牌有多少留在裡面。再找出開池者面對小尺寸會推、面對全下卻得棄的牌。拿 JTs 可以用全下打掉 88 和 AJs。拿 AA，讓對方願意用這兩手牌推回來才更賺。',
});

const bvb=lesson('core-icm-bvb-preflop','core-icm-bvb-preflop',[],'t11617-SB','As5s',{
  title:'泡沫期盲注戰，A5s 先 limp 和先加注，後面各要怎麼打？',
  intro:'千人賽剩 152 人，棄牌到 SB。SB 有 36bb，BB 有 34bb。小盲的 A5s 約四分之三先 limp，另外四分之一開到 4bb。BB 加注以後，一條路幾乎全部平跟，另一條路幾乎全部推到 34bb。同一手牌連對手都沒換，為什麼會差這麼多？',
  sections:[
    {title:'先看 SB 想用多少牌便宜看翻牌',paragraphs:[
      '這桌 SB 約 76% 先 limp，15% 開到 4bb，只有約 8% 直接棄牌。只補半個大盲，BB 過牌就能用很低的成本看翻牌。SB 能把這麼多牌放進 limp，還有一個條件。BB 加注的時候，不能只剩棄牌和勉強跟注。',
      '把範圍圖沿對角線往上看。77 每次 limp，QQ 約七成，AA 也約 85%。KK 卻只有約兩成。小盲只補到 1bb，範圍裡卻還有這麼多 AA，大盲就不能拿任何兩張牌都加注。',
      'A5s 有四種花色組合，平均約三組先 limp、一組先加注。兩個選擇只差約 0.00012 GTOW EV，幾乎打平。真正會拉開差距的，是後面那次加注要怎麼回應。',
    ],range:range('棄牌到 SB，固定 SB 36bb、BB 34bb',line(mixed,'SB'),stages,'A5s')},
    {title:'SB 先 limp，BB 加到 3bb，這兩個大盲值得補嗎？',paragraphs:[
      '小盲補到 1bb，大盲約 37% 會加到 3bb。現在底池 5bb，小盲補 2bb 就能爭 7bb。大盲這段加注範圍裡有一部分 K5o，也有不少其他 A high。拿 A5s 跟注可以保留比自己弱的牌。碰到不適合繼續的翻牌，面對下注再棄牌，整手也只投入了 3bb。',
      '看同一段範圍裡的 AA、KK 和 QQ。三手一旦先 limp，碰到 3bb 都再加到 10.5bb，願意讓 BB 繼續用強牌把底池打大。A5s 則每次只跟，再加到 10.5bb 比平跟少約 0.126 GTOW EV。這個差距就比第一步選 limp 或開池大得多。',
    ],range:range('SB 的兩種起手方式，分別遇到 BB 加注',['ai30-limp-iso','ai30-raise-3bet'],['Limp 遇 3bb','開 4bb 遇 9bb'],'A5s')},
    {title:'SB 先開到 4bb，再碰到 9bb',paragraphs:[
      '這次底池已經有 14bb，SB 補 5bb 會變成 19bb，兩家還能再打 25bb。BB 的 3bet 裡 AA、KK、QQ 都在，K4o、K5o 也各有約六成用來加注。很強的牌和一批加注後有機會棄牌的組合，都出現在同一個尺寸。',
      'SB 拿 A5s，BB 的 AA 從六組變成三組，AK 從十六組變成十二組，十二組 K4o 卻一組都沒擋掉。剛才 limp 遇到加注，讓 BB 棄牌能拿下 5bb。現在能拿下 14bb。小盲幾乎都推到 34bb，比平跟多約 0.026 GTOW EV。',
      '換成 AA，小盲約 54% 平跟，另外約 46% 加到 18bb，幾乎沒有直接推。為什麼 AA 不急著打掉 K4o？大盲拿 K4o 對 A5s 還有約三分之一的 equity，翻牌中 K 就有機會反超。小盲拿 AA 平跟到 9bb，卻能留下大盲用來 3bet 的 K4o，翻牌出 K 還有機會向頂對拿價值。',
    ],comparison:actionsTable('SB 再次做決定，平跟、再加注和全下各占多少？',['ai30-limp-iso','ai30-raise-3bet'],
      ['Limp 遇 3bb','開 4bb 遇 9bb'],[['棄牌','fold'],['平跟','call'],['再加注','raise'],['全下','jam']],
      '左欄再加到 10.5bb，右欄再加到 18bb。兩條路的全下最多都和 BB 打 34bb。',1),
    range:range('先看大盲用哪些牌加到 9bb，再看小盲的 AA 和 A5s 怎麼選',
      ['t11617-BB-SB','ai30-raise-3bet'],['BB 面對 4bb','SB 面對 9bb'],'AA',2)},
    {title:'換成 BB 拿 A5s，面對 limp 和開到 4bb 有什麼不同？',paragraphs:[
      '這次把 A5s 發給大盲。小盲 limp，底池 3bb。大盲可以過牌免費看翻牌，但 A5s 每次都加到 3bb。小盲面對這個尺寸約 35% 棄牌、59% 跟注、6% 再加到 10.5bb。',
      '小盲願意拿哪些較弱的牌跟注？扣掉大盲的 A5s，再算進小盲先 limp、再跟到 3bb 的頻率，還有約 7.5 組 K5o。兩家都只中一對 5，A5s 就靠踢腳領先。對小盲整段跟注範圍，A5s 估計有 56.4% equity，翻牌後還有位置。加注比過牌多約 0.008 GTOW EV。',
      '小盲開到 4bb，大盲拿 A5s 卻每次都跟。這次平跟已經要補 3bb，3bet 得加到 9bb。面對的是小盲主動開池的約 15%，其中還有剛才會推到 34bb 的那批牌。大盲加到 9bb 比平跟少約 0.075 GTOW EV。',
    ],range:range('大盲拿 A5s，面對小盲的兩種尺寸',['t11617-BB-limp','t11617-BB-SB'],['SB limp','SB 開到 4bb'],'A5s')},
  ],
  rule:'先看小盲選了哪個尺寸，再算對手棄牌時能拿下多少。小盲拿 A5s，limp 遇到 3bb，補 2bb 就能看翻牌。開到 4bb 遇到 9bb，底池已經有 14bb，才更值得利用手上的 A 反推。換成大盲拿 A5s，則要分清楚自己面對的是約 76% 的 limp，還是約 15% 的開池範圍。',
});

export const decisions=[defend,blind,reraise,squeeze,bvb];
