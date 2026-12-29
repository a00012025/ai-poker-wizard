import {evidence,rates} from './figures.js';

const unit='core-pko-bubble';
const stages=['180 人','160 人','152 人'];
const near=['k10204','k11996','k11969'];
const early=['k11587-BB-CO-jam','k11587-BB-BTN-jam'];
const coPush=near.map(k=>k+'-BB-CO-jam');

export const effective={
  nodeIds:['k11587-BB-CO-jam'],focus:'K8o',holding:'Ks8d',
  id:'core-pko-effective',unit:'core-pko-open',
  sources:['ko-bubble-ace','bubble-hunt-twenty','bubble-hunt-fives-out','early-prize-cutoff-twos','ko-cutoff-catch'],
  title:'大盲只剩 15bb，CO 推 20bb 和 BTN 推 15bb，跟注條件差在哪？',
  intro:'千人 PKO 剩 750 人。CO 有 40bb、BTN 20bb、SB 10bb、BB 15bb。前面棄牌到 CO，他推到 20bb，兩家棄牌。BB 拿 K8o，棄牌。另一次 CO 也棄牌，BTN 推到 15bb，SB 棄牌。BB 同樣拿 K8o，這次每次都跟。',
  sections:[
    {title:'為什麼 20bb 和 15bb 的價格一樣？',paragraphs:[
      'CO 有 40bb，身後最多籌碼的是 20bb 的 BTN，所以推到 20bb。BTN 和 SB 棄牌後，BB 最多只能投入 15bb。CO 多出的 5bb 會退回去。BB 已經放了 1bb，再補 14bb，最後底池是 15 加 15，加上 SB 和 ante，共 31.5bb。',
      'BTN 推到 15bb 也是一樣。兩次 BB 都要投入剩下的 14bb，光看底池需要約 44.4% equity。BB 贏了，第一手的 CO 還有 25bb，第二手的 BTN 還有 5bb。兩次都沒有賞金，跟注下限的差別得從對手用了哪些牌推開始找。',
      'CO 後面還有三家，約 16% 直接推。BTN 後面只剩兩盲，直接推的範圍約 51%。雖然輪到 BB 時兩次都是單挑，CO 決定要不要推的時候，還得考慮 20bb 的 BTN 會不會跟。',
    ],range:{label:'剩 750 人，兩個位置直接推到身後最大碼的上限',ids:['k11587-CO','k11587-BTN'],labels:['CO 推 20bb','BTN 推 15bb'],hand:'K8o',after:0}},
    {title:'怎麼知道範圍變寬，對哪類手牌最有幫助？',paragraphs:[
      'BB 拿 K8o，對 CO 的推牌估計約 42% equity，換成 BTN 升到約 49%。拿 98s，兩邊卻都只有約 43%。K8o 相差 7%，98s 卻幾乎沒變。',
      '在這兩段全下範圍裡找 K7o、K6o 和 87s。CO 三手都不推，BTN 卻三手都推。兩家都中 K，K8o 的踢腳贏前兩手。兩家都中 8，K8o 也能壓制 87s。換成 98s，雖然一樣能壓制 87s，對上 K7o、K6o 卻連高牌都落後。結果 K8o 只跟 BTN，98s 兩邊都棄。',
      '注意另一條行動線。BTN 只開到 2bb，BB 自己推，對手可以再挑牌。K8o 對 BTN 直接推的範圍約有 49%，對 BTN 開池再跟注全下的範圍卻只約 36%。跟注全下和自己推，不能用同一段對手範圍算。',
    ],range:{label:'同樣再補 14bb，BB 的跟注範圍',ids:early,labels:['對 CO','對 BTN'],hand:'K8o',after:0},
    chart:evidence('core-pko-effective',3,'BB 的 K8o、98s 對兩段 open jam 的估計 equity','CO 和 BTN 都比 BB 深，兩個跟注都沒有賞金可拿。',1)},
    {title:'越接近錢圈，CO 推得更多，為什麼 BB 卻跟得更少？',paragraphs:[
      '剩 180 人、160 人、152 人，CO 直接推的頻率從約 2.5% 到 4.9%，最後到 8%。BB 跟注卻從約 17% 降到 14%。這次 BB 仍是 15bb，身旁的 SB 只有 10bb。跟輸就出局，這個結果在接近最低獎金時格外重要。',
      '剩 180 人，BB 的 44、55、66 面對 CO 全下都跟。到剩 152 人，44、55 都棄，66 才跟。QJs 同樣從跟注變成棄牌，KTs 卻三次都跟。CO 增加了推牌，BB 並沒有把整段跟注範圍一起往外放。',
    ],range:{label:'BB 面對 CO 直接推，換剩餘人數比較',ids:coPush,labels:stages,hand:'55',after:0},
    comparison:rates('接近泡沫，CO 先推，其他兩家棄牌後輪到 BB',coPush,stages,
      [['CO 推','jam',null,near.map(k=>k+'-CO')],['BB 跟','C'],['BB 55 跟','C','55'],['BB KTs 跟','C','KTs']],'前兩列比較兩個位置的整段範圍，後兩列只看 BB 拿到指定手牌的跟注頻率。',1)},
    {title:'55 和 KTs 的勝率排序，還要把前面六家棄牌算進來',explains:['bubble-hunt-twenty','bubble-hunt-fives-out'],
      paragraphs:[
      '剩 152 人，先用兩家底牌估計，BB 拿 55 對 CO 推牌有 58.8% equity，KTs 只有 57.2%。回頭看原解，55 跟注比棄牌低約 0.047 獎金 EV，KTs 卻高約 0.17。怎麼反而是勝率較低的牌能跟？',
      '從 UTG 到 HJ 的四家已棄牌，BTN、SB 也都沒跟。這六家會棄的牌有自己的分布，會影響 CO 比較可能拿哪些牌，也會改變剩下公牌的分布。先依照這六家棄牌的機率，重算 CO 每組牌會出現多常，55 的估計 equity 少約 0.69%。再扣掉六家棄掉的牌，從剩下的牌發公牌，又少約 1.51%。',
      '最後 55 約 56.6%，KTs 約 57.8%，先後順序換了。這是按照各家的棄牌資訊估算，仍要回到原解看獎金 EV。遇到這種差距，先檢查勝率估算用了哪些條件，再判斷數字是否真的矛盾。',
    ],chart:evidence('bubble-hunt-fives-out',6,'剩 152 人，計入另外六家已棄牌的資訊，BB 對 CO 推牌的估計 equity','只看單挑牌力，沒有把 ICM 或賞金換算成勝率。',1)},
    {title:'BB 領不到 BTN 的賞金，跟注範圍為什麼還會變？',explains:['ko-bubble-ace'],paragraphs:[
      '固定剩 152 人，這次換 BTN 推 15bb。一般賽 BB 的 A5s 全棄，PKO 卻全跟。拿 A5s 對兩段全下範圍的估計 equity，一般賽約 58.6%，PKO 反而只有約 57%。',
      '再看 PKO 的原解。A5s 跟注比棄牌高約 0.23 獎金 EV，A4s 高約 0.07，A2s 卻低約 0.10。這一手 BB 贏了，BTN 還有 5bb。比較兩種賽制時，要一起考慮獎金結構和出局的代價。不能因為 PKO 多跟了 A5s，就在底池裡加上一筆拿不到的賞金。',
    ],range:{label:'剩 152 人，BTN 推到 15bb，BB 的跟注範圍',ids:['t11601-BB-BTN-jam','k11969-BB-BTN-jam'],labels:['一般賽','PKO'],hand:'A5s',after:0}},
    {title:'到了決賽桌，CO 只推約 1.6%，44 卻又能跟',explains:['ko-cutoff-catch','early-prize-cutoff-twos'],
      paragraphs:[
      '決賽桌的 CO 這段推牌，約有 5.58 組 22、1.87 組 33、3.71 組 KQo 和四組 JTs。BB 的 44 能壓制兩個較小的口袋對，對兩張高牌也有機會保持領先。44 跟注比棄牌多約 0.26 獎金 EV，33 卻只在打平附近。',
      '同樣的現象在比賽前半段就看得到。剩 750 人，22 面對 CO 全下能跟。剩 500 人，22 跟注已經略低於棄牌，33 跟注仍高約 0.41。要估小對子的價值，先找有幾組更小的對子選擇這個尺寸。',
    ],chart:evidence('ko-cutoff-catch',1,'決賽桌 CO 40bb，直接推到 20bb 的部分組合','BB 只有 15bb。這四手只列出有助於判斷 44 的對手牌，並非全部推牌。')},
  ],
  rule:'大盲比開池者短，先扣掉多出的籌碼，再看當初對手要推過幾家。需要更精確地判斷時，找出自己能壓制的組合、誰還有出局風險，以及估算勝率時有沒有考慮其他人已經棄牌。',
};

const opens=['k10233','k9828','k12063','k12471','k17128'];
const last=['50 人','24 人','16 人','8 人'];
export const shortCutoff={
  nodeIds:['k10233-CO'],focus:'ATo',holding:'AsTd',
  id:'core-pko-cutoff',unit,sources:['ko-cutoff-pairs','ko-cutoff-defence','pko-field-ten-eight','endgame-table-wheel-two',
    'endgame-table-blind-king','@late-prize-fours'],
  title:'身後有三個短碼，CO 該直接推，還是開到 2bb 讓對手反推？',
  intro:'千人 PKO 進圈後剩 100 人。CO 有 40bb，身後 BTN 20bb、SB 10bb、BB 15bb。拿 ATo 幾乎每次直接推到 20bb。換成決賽桌，座位和籌碼一樣，ATo 卻每次都開到 2bb。兩次 CO 都有機會淘汰身後任何一家，對手願意繼續的牌和打光的獎金風險卻會變。',
  sections:[
    {title:'先看整體，少掉的全下去了哪裡？',paragraphs:[
      '剩 100 人，CO 直接推約 11%，開到 2bb 約 28%，合計約 39%。到最後兩桌，直接推剩 4%，最小加注約 32%。決賽桌只推約 1.6%，開到 2bb 卻增加到 39%。',
      '所以從百人到決賽桌，CO 願意入池的牌還稍微增加，變化主要在尺寸。拿 ATo，剩 50 人每次推，24 人約一半推，16 人只剩約 2.5%，決賽桌都改成開到 2bb。',
      '身後三家最深只有 20bb，CO 就算打光輸掉，也至少還有 20bb。但直接推，對手只能選擇現在願意拿哪些牌跟注到攤牌。開到 2bb，則有機會讓他平跟一手原本會棄掉的牌，或先把籌碼推回來。',
    ],range:{label:'CO 40bb，逐步接近決賽桌',ids:opens.slice(1).map(k=>k+'-CO'),labels:last,hand:'ATo',after:0},
    chart:evidence('core-pko-cutoff',0,'CO 直接推到 20bb 的頻率，從百人到決賽桌','這五個階段都是 BTN 20bb、SB 10bb、BB 15bb。按所有輪到 CO 先行動的手牌計算。',1)},
    {title:'對手跟進來時，ATo 想看到哪些牌？',paragraphs:[
      '只看前兩家棄牌、輪到 BB 的情況。剩 50 人時，CO 的 ATo 對 BB 平跟 2bb 的範圍，估計有 64% equity。直接推被 BB 跟，降到約 49%。決賽桌兩個數字則是 64% 和 45%。',
      'ATo 會壓制 BB 的弱 Ax 和較弱的 Tx。例如剩 50 人時，BB 的 T9s 面對 2bb 每次平跟，面對 CO 直接推就每次棄牌。把對手的跟注成本從 1bb 拉到 14bb，這些牌會更難留下來。遇到更好的踢腳，即使中 A 還可能多跟注一兩次。推滿有機會直接打掉兩張活牌，卻也會少掉一部分能向弱牌拿價值的機會。',
      '再看 BB 面對 2bb 的回應。剩 50 人和決賽桌，整體反推都約 18%，KJo 卻從約 89% 推變成只跟。決賽桌的 BB 拿 KJo 願意跟 2bb，遇到 CO 直接推卻每次棄牌。整體平跟從約 58% 降到 33%，這手反而留在平跟裡。要判斷自己想怎麼開池，必須拆開這兩個範圍。',
    ],range:{label:'CO 只開到 2bb，BB 的 KJo 會怎麼打？',ids:opens.slice(1).map(k=>k+'-BB-CO'),labels:last,hand:'KJo',after:0},
    chart:evidence('core-pko-cutoff',4,'CO 拿 ATo，對 BB 兩種跟注範圍的估計 equity','開池指 BB 平跟 2bb，推指 BB 跟注到有效 15bb。這裡沒計入 BB 棄牌或反推的結果，不能當成整個開池的 EV。',1)},
    {title:'22 還有理由先推，77 卻更願意最小加注',explains:['ko-cutoff-pairs'],paragraphs:[
      '剩 16 人，CO 的 22、33 每次直接推，44、55 約七成，77 卻都不推。BB 拿 33 遇到 CO 全下會棄牌，拿 44 就願意跟。換成 CO 只開到 2bb，BB 的 33 幾乎每次反推到 15bb。CO 拿 22 直接推，能打掉領先自己的 33。CO 拿 77，反而希望這手 33 主動把籌碼放進來。',
      'CO 推被 BB 跟注，22 估計約有 41% equity，77 約有 51%。更適合全下的 22，被跟時反而較弱。回到原解，22 推比最小加注多約 0.043 獎金 EV，77 推少約 0.012。44、55 兩個動作都很接近。',
      '這也提醒我們，CO 推的時候還要過 BTN 和 SB。上面只挑 BB 的 33，具體說明能打掉什麼。不能只用這一手對決解釋整段開池 EV。',
    ],range:{label:'最後兩桌，CO 先入池，BTN 和 SB 都棄了，BB 的 33 怎麼打？',ids:['k12471-BB-CO','k12471-BB-CO-jam'],labels:['CO 開 2bb','CO 直接推'],hand:'33',after:0}},
    {title:'大盲真的推回來，CO 願意拿哪些牌補 13bb？',paragraphs:[
      '還是剩 16 人這桌。CO 先開到 2bb，BB 推到 15bb。CO 約 43% 跟注。77 六組都先開到 2bb，也每次都跟注，跟比棄牌多約 1.06 獎金 EV。就連 44 和 55，只要一開始選了 2bb，也每次都跟。',
      '回頭看 44 和 55，各有約七成一開始就推到 20bb，能遇到這次反推的只剩約 1.78 和 1.55 組。至於 22 和 33，開池時已經全部直接推，在這張圖找不到它們。這和真的開到 2bb、遇到反推每次都棄的 K8o、Q9o 不同。',
    ],range:{label:'CO 開到 2bb，面對 BB 推 15bb',ids:['course-pko-co-bb-15'],labels:['CO 對反推'],hand:'77',after:0}},
    {title:'這個判斷能帶回前位嗎？',explains:['late-prize-fours'],paragraphs:[
      '可以先看身後最深的對手。這桌 UTG 有 45bb，身後還有 50bb 的 UTG+1。剩 50 人時，UTG 拿 44 只開約 5%，UTG+1 卻每次都開。換到 UTG+1，身後少了一家，最重要的是再也沒人能淘汰自己。即使如此，身後還有六個人，不能直接拿 CO 面對三個短碼的範圍來開。',
      '不同類型的牌也會往不同方向走。剩 24 人到 16 人，UTG 的 A2s 從約 18% 增加到 84%，55 卻從約 4.47 組降到 2.07 組。A2s 可以擋住 AA、AK，能做最大同花。55 要讓對手放棄兩張高牌，單靠 2bb 未必做得到。',
      'BB 的回應也在變。UTG 開到 2bb，BB 的 K5o 從約 93% 平跟降到每次棄牌。但 77 仍每次推。對手少跟弱牌，不保證你拿小對子就一定適合增加開池。',
    ],range:{label:'最後三桌與兩桌，UTG 開到 2bb 的牌',ids:['k12063-UTG','k12471-UTG'],labels:['24 人','16 人'],hand:'A2s',after:0}},
    {title:'泡沫期和進圈後，別只用「大碼可以多開」解釋',explains:['pko-field-ten-eight','late-prize-aces','late-prize-king-ten'],
      paragraphs:[
      '把時間往前拉。接近泡沫，UTG 拿 T8s 在剩 180 人只開約 22%，剩 152 人每次開。98s 也從約 8% 增到每次開。但 87s 到剩 152 人只開約 38%，開池和棄牌的 EV 仍幾乎相同。',
      '再看進圈後剩 50 人，BB 有 15bb。UTG 開到 2bb，KTs 幾乎每次都推，ATo 卻不推。換成 UTG+1 或 LJ 開池，反而是 ATo 每次推，KTs 幾乎都平跟。KTs 對 UTG 推只比跟多約 0.003 獎金 EV，對 UTG+1 推也只比跟少約 0.002。',
      '更值得留意的是 ATo 對 HJ 推比跟多約 0.056。對 UTG，KK 每次推，比跟多約 0.133。到了 AA，超過 99% 平跟，推反而比跟少約 0.041。例如對手開池的 A5s，KK 如果能讓他棄牌，就不用擔心翻牌發 A 被反超。換成 AA，反而希望他留下來中一對 A。面對不同位置，能靠平跟保留多少弱牌，也會影響短碼打光的順序。',
    ],chart:evidence('pko-field-ten-eight',1,'同一桌 45bb 的 UTG，接近泡沫時開到 2bb 的頻率','身後還有 50bb 的 UTG+1，這次沒有 CO 身後三家都很短的條件。')},
  ],
  rule:'身後都是短碼，先把「想打掉比自己好的牌」和「希望較弱的牌繼續玩」分開。決賽桌前的 22 和 ATo 會選不同尺寸。換到前位，還得把能淘汰自己的大碼放回去考慮。',
};
