import {chart} from '../../lesson-chart.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,five,progression} from './bubble-charts.js';

const tags=['ICM','Chip EV','泡沫期','BTN','對稱碼量','30bb','3bet','4bet','25% left','18%','16%','15.2%'];
const sbTables=[7979,9648,10237,11594,11564];
const facing=sbTables.map(t=>'cold-'+t+'-BTN-back');
const returning=sbTables.map(t=>'cold-'+t+'-BTN-catch');
const decide=facing.at(-1),call=returning.at(-1);
const suited=['QJs','KJs','JTs','AQs'];

const queenJack={
  topic:'icm_threebet',id:'core-bubble-queen-jack',title:'小盲加到 6bb，BTN 的 QJs 為什麼比 KJs 還常推？',
  aim:'固定 3bet 尺寸，用對手的跟注全下的範圍和自己的平跟 EV 比較四手同花牌',
  tags:[...tags,'SB','4bet jam'],focus:'QJs',
  pressurePreset:{track:'equal',remaining:152,hero:5,villain:6},
  nodeIds:[...facing,...returning,'cold-11564-BTN-SB','cold-11564-BTN-jam-back'],
  focusByNode:{...Object.fromEntries(returning.map(id=>[id,'AA'])),'cold-11564-BTN-jam-back':'AJo'},
  intro:'千人賽，八個人都是 30bb。BTN 拿 QJs 開到 2bb，SB 加到 6bb，BB 蓋。你有位置，再補 4bb 就能看翻牌。只算籌碼，QJs 幾乎每次都跟。剩 250 人，這手牌卻幾乎每次都推回去。',
  question:'同樣面對小盲加到 6bb，為什麼要把一手很好打翻後的牌拿去推 30bb？',
  feedback:'先看推牌能讓對方蓋多少，再看真的被跟，還剩幾成勝率。接著多算一筆很容易漏掉的成本。決定全下的那一刻，你也把原本能靠平跟拿到的 EV 一起放棄了。',
  sections:[
    {title:'先固定這一筆 4bb',paragraphs:[
      '小盲已經放到 6bb，BTN 放了 2bb，大盲棄牌的 1bb 跟前注也留在裡面。現在底池 10bb，補 4bb 後是 14bb。兩家還各有 24bb，BTN 有機會在翻後最後決定要不要再放錢。',
      '剩 250 人時，BTN 較少平跟，跟只算籌碼的平跟率相差 31.5%。小盲沒有換尺寸，整段 3bet 的組成卻會隨階段改變。這張圖從 BTN 已經開池的手牌算起，看到的是這些牌還願意跟多少。',
      '同一時間，直接推的比例由約 15% 升到 23%。再加到 12bb 的也多了約 4%。兩個動作加起來，還不到原本少跟的數量，剩下那一段是棄牌的。'
    ],chart:progression('BTN 已經開到 2bb，遇到 SB 加到 6bb 的平跟率',facing,id=>rate(id,'C'),
      '剩 18% 的平跟最少。到錢圈前，跟注回升到約 29%。要查 QJs 有沒有跟著回來，得單獨拿這手看。','call')},
    {title:'一樣是 suited broadway，四手想留下的對手不同',paragraphs:[
      '剩 152 人，QJs 仍有約 95% 直接推。KJs 約六成，JTs 跟 AQs 卻都選擇平跟。先看為什麼 KJs 有理由跟。',
      '還沒看 BTN 的底牌，小盲用 KJo 加到 6bb 的約有六組，拿 QJo 加的約有七組。現在你拿 K♠️J♠️。KJo 的 K 和 J 都被擋掉一張，十二種拿法只剩六種。QJo 只少了一張 J，還有九種。',
      '乘回小盲各自的加注率，KJo 剩約三組，QJo 卻有約 5.2 組。假設翻牌 J、8、2，你跟前者踢腳一樣，還贏過後者。把手上的 K♠️ 換成 Q♠️，KJo 就從三組左右增加到約 4.4 組，這次反而是你輸踢腳。',
      '再看 AQs。小盲加到 6bb 的 AJo 遇到反推約八成棄牌，ATo 每次都棄牌。BTN 拿 AQs 平跟，兩家都中 A 時就有機會向這些牌拿價值。JTs 則能在 9、8、2 這種翻牌靠兩頭聽順繼續。這裡想比較的是平跟除了等一張高牌，還有哪些方式把底池贏下來。'
    ],chart:chart('剩 15.2%，BTN 面對 6bb，直接推 30bb 的比例',()=>suited.map(h=>[h,rate(decide,'R30',h)]),
      'QJs 夾在 KJs 和 JTs 之間，卻最常全下。照高張大小排序，剛好會把最值得看的例外跳過去。','jam')},
    {title:'現在換小盲，哪些牌真的會被打掉？',paragraphs:[
      'BTN 直接推，SB 已經加到 6bb，還要補 24bb。先假設不知道 BTN 的兩張牌，只看小盲原本準備繼續的比例。只算籌碼還有超過一半會跟注，剩 152 人已經不到三成。',
      '小盲剛才用來 3bet 的 KQo、KJo、A4o、A5o，在這裡幾乎都不跟注。拿 QJs 推，可以趕走比自己大的 K high、A high，甚至是兩家一起中 Q 或 J，自己容易輸踢腳的手牌。',
      '小盲已經用 QQ 或 JJ 加到 6bb，碰到反推就會跟注。BTN 拿 QJs，兩種口袋對的實體組合都從六組減到三組。算進小盲原本有些 JJ 只會平跟開池，QJs 估計擋掉約三組會跟注全下的 QQ、約 2.7 組會跟注全下的 JJ。',
      '同一張 Q 也會擋到原本準備棄牌的 QJo、KQo。兩邊都扣完，估計小盲對 QJs 蓋約 73.3%，對 KJs 蓋約 73.9%。單比這一項，KJs 還略多。'
    ],chart:progression('SB 已經 3bet 到 6bb，面對 BTN 全下的跟注率',returning,id=>rate(id,'C'),
      '五次都是再補 24bb。跟注全下的牌逐步減少，讓 BTN 多了一個直接把底池收走的機會。','call')},
    {title:'最後要比的是全下和平跟差多少',paragraphs:[
      '拿走跟底牌衝突的組合，估計 QJs 被跟注時有 31.7% 攤牌勝率，KJs 約 31%。兩手被跟都很難受。只差這麼一點，要怎麼判斷哪一手更適合推？',
      '先看 KJs，小盲蓋牌多一點，推的 EV 也確實較高，約 0.242。QJs 推只有約 0.201。但 KJs 平跟能拿到約 0.238，QJs 平跟約 0.192。把自己可以選的另一個動作扣掉，推的額外好處才是 QJs 稍大。',
      '兩手最後的差距都很小，混合比例可能受收斂誤差影響。比較明顯的界線是 JTs 跟 AQs，推比平跟少了約 0.056 和 0.048 個獎金 EV 單位。兩手都以平跟為主，理由卻不相同。'
    ],chart:chart('剩 15.2%，BTN 直接推減平跟的 EV',()=>suited.map(h=>[h,gap(decide,h,'R30','C')]),
      '正數代表推較好，負數代表跟較好。別把 KJs 推的 EV 比 QJs 高，解讀成 KJs 更需要推。',null,' GTOW EV')},
  ],
  transfer:'小盲改成直接推 30bb，BTN 還能用 QJs 擋住 QQ、JJ 當成跟注理由嗎？',
  resolution:'還是會擋住牌，但小盲推的範圍已經換了。這手的 QQ、JJ 本來多半只加到 6bb，現在看到全下，更要留意 AQo 跟 KJs。你也沒有再讓他蓋牌的機會。小盲加到 6bb 時，BTN 拿 QJs 有 94.51% 會推。小盲先推 30bb，大盲棄牌後，BTN 拿 QJs 卻每次都棄牌。',
  rule:'要比較兩手誰更需要推，把每手推的 EV 減掉它自己平跟的 EV，再比差額。'
};

const bb=five('equal','BTN-BB3','ap-7979-BTN-BB-R2-R7.5');
const even=bb.at(-1),near='t11617-BTN-BB3';
const big='i15-BB-BTN',cover='t11617-BB-BTN';
const caught='ap-11564-BTN-BB-R2-R10-R30',covered='ap-11617-BTN-BB-R2-R10-R32';

const pairs={
  topic:'icm_threebet',id:'core-bubble-pair-ladder',title:'大盲加到 10bb，BTN 拿 99 推、QQ 跟、KK 推、AA 又跟？',
  aim:'從大盲的極化範圍，拆開口袋對想趕走的牌、想留下的牌和被跟注時的勝率',
  tags:[...tags,'BB','非對稱','32bb','34bb'],focus:'99',
  approachStudy:'approach/equal/BTN-BB3/152/99/call/chip',
  pressurePreset:{track:'equal',remaining:152,hero:5,villain:7},
  nodeIds:[even,...bb.slice(0,-1),big,caught,cover,near,covered],
  focusByNode:{[big]:'JJ',[caught]:'QQ',[cover]:'JJ',[near]:'QQ',[covered]:'JJ'},
  intro:'千人賽剩 152 人，八家各 30bb。BTN 開到 2bb，小盲蓋，大盲加到 10bb。輪到你拿一對 9。平跟以後底池 21.5bb，兩邊各剩 20bb。只要對手翻牌推一次，這手就可能得全部打完。',
  question:'如果 99 已經值得推，那些比它更大的口袋對，要一路跟著推到 AA 嗎？',
  feedback:'把 99、QQ、KK、AA 排成一排，推和跟的順序剛好交錯。這次先退回去看大盲為什麼會放到 10bb，再來判斷這些對子各自想讓哪一批牌繼續。',
  sections:[
    {title:'先把大盲加注的價格寫清楚',paragraphs:[
      'Chip EV 和剩 250 人這兩桌，大盲都加到 7.5bb，BTN 要再跟 5.5bb。剩 180、160 人時，大盲加到 8bb，要再跟 6bb。剩 152 人時，大盲加到 10bb，跟注就要再放 8bb。',
      '先固定中間兩次都加到 8bb，99 平跟的比例從約 23% 回到約 52%。更接近泡沫時，這手反而跟得更頻繁。等到剩 152 人，99 幾乎每次都推。這次除了獎金壓力，還得一起考慮大盲加注的尺寸。',
      '大盲加到 8bb 時，平跟完兩家各剩 22bb，底池 17.5bb。再多加 2bb，跟完剩 20bb，底池已經比後手大。想像翻牌是 K♠️7🔷2☘️。大盲推 20bb，還不到一個底池。現在你願意拿 99 跟注全下嗎？'
    ],chart:progression('全桌 30bb，BTN 拿 99 對大盲非全下 3bet 的平跟率',bb,id=>rate(id,'C','99'),
      '中間兩次價格相同，最後一次換成 10bb。不能把最後那一次少跟的幅度，全算在距離錢圈又近了八個人。','call')},
    {title:'平跟最想看到哪一類牌繼續？',paragraphs:[
      '固定剩 152 人，看大盲的 10bb。AA、KK、AKo 幾乎都加，99、TT、JJ 卻幾乎全平跟開池。往下找還有 A2o、74o、Q2o。中間的牌多半用來跟，強牌和部分弱牌一起加，這就是極化。',
      '99 面對 A2o 或 Q2o，現在領先，對手還有一張高牌可以反超。推回去拿下 13.5bb，不必再應付翻牌出現高張後的大注。AA 看同一批牌卻很樂意讓它們進來。就算對手中一對 A 或 Q，自己通常還是領先。',
      '看原解的差額，99 推比跟多約 0.016，AA 反而是跟比推多約 0.116。AA 留下弱牌的好處很明顯。中間的 QQ 和 KK，還得再算一筆打光時會遇到誰。'
    ],chart:chart('全桌 30bb，BTN 直接推減平跟的 EV',()=>['99','QQ','KK','AA'].map(h=>[h,gap(even,h,'R30','C')]),
      '先看最外側的兩手，再看中間。QQ 跟 KK 只差一級，卻連哪個行動較好都換了方向。',null,' GTOW EV')},
    {title:'QQ 和 KK 推回去，誰能收到更差牌的跟注？',paragraphs:[
      '先拿 QQ。大盲的 A2o、74o、Q2o 面對全下都放掉。會跟進來的有 AA、KK，還有十六組左右的 AK。遇到 AK 還稍微領先，遇到更大的口袋對卻只剩兩張 Q 有機會直接反超。',
      '換成 KK，大盲能有的 AK 從十六組降到八組。其中一張高牌又變成跟你同點數的 K。AK 想靠中一對逆轉你，主要得中 A。大盲先拿去加注的 QQ 也會跟注，這筆錢現在是你大幅領先。',
      '把對手會跟的每手牌都算回來，KK 被跟注時估計有 57% 攤牌勝率，QQ 只有 41%。QQ 也很能靠全下拿走眼前底池，但平跟還有機會把那些對自己威脅有限的牌一起留下。'
    ],chart:chart('大盲先加到 10bb，面對 BTN 推回來，實際跟注全下的加權組數',()=>['AA','KK','QQ','AKs','AKo'].map(h=>[
      h,handCombos(caught,h,'C')]),
      '先看還不知道 BTN 底牌時的組成。大盲拿 JJ 在前一步每次都平跟，所以這裡沒有 JJ。QQ 有約四組半，AKo 有十二組。','call',' 組')},
    {title:'有效籌碼多 2bb，原本平跟的 JJ 回來了',paragraphs:[
      '換到另一桌，BTN 32bb，BB 34bb，其他六家的籌碼也跟著換了。還是剩 152 人，BTN 開到 2bb，大盲一樣加到 10bb。先去查大盲拿 JJ 在做什麼。',
      'JJ 約九成加到 10bb，遇到 BTN 推回 32bb 也會跟注。這次 QQ 推回去，就多了約五組自己大幅領先的牌願意跟。加上 AQ 也多了一些，被跟的估計勝率從約 41% 回到約 49%。',
      '再回到 BTN，QQ 從幾乎每次平跟，變成約一半推、一半跟。這時推比跟只多 0.00308 個獎金 EV 單位。兩桌的深度和後續代價同時改變，不能光用多出來的 JJ 解釋整個差額，卻可以拿它檢查原本的跟注理由還剩多少。'
    ],chart:chart('BTN 拿 QQ 反推，對 BB 跟注全下的範圍的估計攤牌勝率',()=>[
      ['30 對 30',against(caught,'QQ','C')],['32 對 34',against(covered,'QQ','C')]],
      '兩次都面對加到 10bb。這次改變的是哪幾手願意先 3bet 再跟注全下。跟注方只多一類口袋對，就值得重看。')},
  ],
  transfer:'大盲很常拿 JJ 甚至 TT 做大 3bet，但被推就蓋，你會把它當成第二桌嗎？',
  resolution:'先把這些對子放進他會加注的部分，跟注全下的部分仍然沒有它們。拿 QQ 直接推，雖然更常當場贏下底池，卻會打掉這批口袋對。平跟就能讓它們留到翻後。兩條路都變了，不能只看到對手多 3bet 就把 QQ 推得更勤。',
  rule:'口袋對遇到大 3bet，先分出更小的對子有多少會加注，再找哪些還會跟注全下。這兩步少算一步，結論就可能相反。'
};

export const bubbleReraises=[queenJack,pairs];
