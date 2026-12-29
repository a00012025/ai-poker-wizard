import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handEV} from '../../frequency.js';
import {showdownRates} from '../../runout.js';
import {rate} from '../../third-weights.js';
import {versus,percent} from '../core/defence-ranges.js';
import {showdown} from './deep-family.js';
import {lesson} from './sb25-study.js';
import {caller,count,equity,group,portion,range,round,topPair} from './short-report-study.js';

const cutoff={depth:80,pot:'4bet',opener:'CO',defender:'SB',role:'oop',family:'king'};
const hijack={...cutoff,opener:'HJ'};
const both=[hijack,cutoff];
const four=m=>nodes[caller(m)].parent;
const price=m=>nodes[caller(m)].line[0].split('-').at(-1);
const routes={
  series:'sb-four',also:[hijack],extra:both.map(m=>nodes[four(m)].parent)
};
const focusAt=(node,hand)=>Object.fromEntries(both.map(m=>[node(m),hand]));
const reply=(hand,action)=>versus(caller(cutoff),hand,action);
const aces=['ATo','AQo'];
const q='Qh4d3c',t='Th4d2c';
const pair=(m,opponent,h,keep)=>[q,t].map((board,i)=>
  [m.opener+(i?' T42':' Q43'),equity(m,opponent,board,h,keep)]);
const threshold=m=>100*(m.depth-Number(price(m).slice(1)))/(2*m.depth+2);

const aceTen=lesson('ace-ten',cutoff,'ATo',{
  ...routes,extra:[...routes.extra,...both.map(m=>caller(m)+'jam')],
  focusByNode:{...focusAt(caller,'TT'),...focusAt(m=>caller(m)+'jam','KTs')},
  title:'80bb，CO 拿 ATo 會 4bet，AQo 怎麼全部跟注了？',
  tags:['再加注','阻擋效應','機會成本','單 K / Q'],
  intro:'80bb，你在 CO 開到 2.3bb，小盲加到 10.3bb，大盲棄牌。你想選幾手有 A 的牌，和 AA、KK 一起加到 22bb。先把 ATo 和 AQo 放在旁邊比較。',
  question:'兩手都有一張 A，AQo 牌力好很多，被跟也會比較舒服。那拿哪一手加回去比較划算？',
  feedback:'這裡 AQo 全部跟注，ATo 反而有將近一成加到 22bb。先別急著說是 T 比 Q 更會擋牌。把你原本可以做的事也列出來，就會看到一個更大的差別。',
  sections:[
    {title:'加回去以前，你本來打算怎麼玩？',paragraphs:[
      '你已經放了 2.3bb，現在補 8bb 就能拿到位置看翻牌。這個價格，AQo 每次都跟注。ATo 約有四成半會跟注，另有四成半直接棄牌。',
      '如果挑 AQo 加注，小盲棄掉哪些你原本很想留在底池的牌？小盲加到 10.3bb 的 AJo，面對你加到 22bb，將近九成會棄牌。翻牌出 A，拿 AQ 原本有機會靠踢腳贏他一個大底池。拿 AT 就剛好反過來。'
    ],chart:chart('CO 面對小盲的 10.3bb，兩手各有多少跟注和非全下 4bet？',()=>aces.flatMap(h=>[
      [h+' 跟注',rate(four(cutoff),'C',h)],[h+' 加到 22bb',rate(four(cutoff),price(cutoff),h)]
    ]),'ATo 剩下的 45% 棄牌。兩手在這裡都不直接推 80bb。',['call','raise','call','raise'])},
    {title:'要把平跟換成加注，放棄了多少 EV？',paragraphs:[
      '這裡只比較同一手牌跟注和 4bet 的 EV 差，翻前已經放下去的 2.3bb 兩邊都一樣。',
      'ATo 跟和加，差 0.001bb。棄牌也在附近，這一點落差可能只是求解還沒完全收斂。AQo 如果放棄平跟，改加到 22bb，少了約 0.15bb。',
      '假設實戰只注意到「AQo 加注能賺兩個多大盲」，就會忽略平跟能賺更多。這就是機會成本。你選了一個能獲利的打法，還是要把它和自己放棄的那個打法拿來比。'
    ],chart:chart('同一手牌平跟和加注，各值幾個大盲？',()=>aces.flatMap(h=>[
      [h+' 跟注',handEV(four(cutoff),h,'C')],[h+' 加到 22bb',handEV(four(cutoff),h,price(cutoff))]
    ]),'這張圖看每一對長條之間的距離。ATo 的兩條都在零附近。',['call','raise','call','raise'],'bb')},
    {title:'ATo 有沒有特別擅長擋掉小盲的全下？',paragraphs:[
      '兩手都拿走一張 A。小盲的 AKo 在這裡全部直接推，十二組先各少三組。再來比較 T 和 Q 各自拿走什麼。',
      '小盲的 TT 有約 5.11 組加到 10.3bb，其中約 74% 會再推，合計 3.78 組。你拿一張 T，就把六種口袋 T 裡的三種拿走，平均少遇到 1.89 組推。',
      'QQ 則是六組全部加到 10.3bb，其中 71.5% 會推。你拿一張 Q，同樣擋掉一半，反而少遇到約 2.15 組。'
    ],chart:chart('CO 加到 22bb，這兩張牌各擋掉幾組小盲的全下？',()=>[
      ['ATo 擋 AKo','ATo','AKo'],['AQo 擋 AKo','AQo','AKo'],
      ['ATo 擋 TT','ATo','TT'],['AQo 擋 QQ','AQo','QQ']
    ].map(([name,h,pair])=>[name,round(reply(h,'RAI').blocked.find(r=>r.name===pair).w,3)]),
      '只看幾手已經能發現，拿 T 沒有特別大的優勢。還得把同時擋到的棄牌和跟注算回去。','jam',' 組',2)},
    {title:'擋掉一些全下，也會擋掉一些棄牌',paragraphs:[
      '小盲拿 AJo、KQo、JTs 也可能加到 10.3bb，遇到 4bet 又放棄。你拿 A 擋到 AJo，拿 Q 擋到 KQo，拿 T 擋到 JTs。這些牌越少，你靠一次加注直接拿走底池的機會也越少。',
      '把小盲每一手照翻前加注和回應的比重分好，扣掉你拿走的牌，再除以剩下的總組數。不管拿 ATo 或 AQo，小盲都有約三分之一棄牌、四分之一全下。兩手的差距都不到 1%。'
    ],chart:chart('你加到 22bb，小盲有多常棄牌或全下？',()=>['F','RAI'].flatMap(code=>
      aces.map(h=>[h+(code==='F'?' 對手棄牌':' 對手全下'),percent(reply(h,code).share)])),
      '兩手拿到的棄牌率很接近。其他玩家的棄牌沒有翻開，這裡只依照手上已知的牌重算小盲的組合。',['fold','fold','jam','jam'])},
    {title:'假設小盲加到 80bb，還能跟嗎？',paragraphs:[
      '你已經放了 22bb，還要補 58bb。兩家各 80bb，加上大盲和前注，最後有 162bb。58 除以 162，約要 35.8% 才夠跟。',
      '拿小盲會推的牌來試算，ATo 有 32% 多。AQo 就算走到這裡，也只有約 35%。再回頭想想，AQo 明明能靠平跟賺得很好，為什麼要把自己送進可能棄牌這麼多權益的局面？',
      'ATo 加回去也不能只靠對手蓋牌。冒 19.7bb 去拿當下的 14.6bb，假設遇到任何抵抗就把這筆錢全輸掉，平均要打掉約 57% 才能回本。剛才只算到三分之一。小盲平跟以後怎麼打，就變得很重要。'
    ],chart:chart('面對小盲的全下，攤牌權益離跟注門檻還有多遠？',()=>[
      ...aces.map(h=>[h,percent(reply(h,'RAI').eq)]),['跟注門檻',round(threshold(cutoff))]
    ],'AQo 在這桌沒有選擇加到 22bb。這一列是假設你改加，沿用小盲原本推的牌來估算。',null,'%',1)},
    {title:'換成 HJ 開池，AQo 還是全部跟注嗎？',paragraphs:[
      '還是 80bb 開到 2.3bb，小盲一樣加到 10.3bb。換成 HJ，這回可以加到 21.3bb。AQo 開始拿一成左右加回去，ATo 只剩 3.5%。',
      'ATo 如果直接平跟，HJ 這裡的 EV 是負 0.713bb，於是九成多棄牌，少數拿來加注。AQo 跟和加則都在 1.4bb 左右，分一些出去加注，原本要放棄的差價也跟著消失了。',
      '換開池位置時，小盲的 3bet 從約 12% 縮到約 10%，4bet 的價格也不同。可以確認的是這兩桌平跟各值多少。只拿一張 T 或 Q 的阻擋效應，解釋不了選牌方向為什麼會倒過來。'
    ],chart:chart('只看非全下 4bet，兩個位置分別選哪一手？',()=>both.flatMap(m=>
      aces.map(h=>[m.opener+' '+h,rate(four(m),price(m),h)])),
      '每一列都從輪到開池方面對 10.3bb 時開始算，已經排除了大盲繼續的情況。','raise')},
    {title:'如果小盲只跟，ATo 靠什麼繼續？',paragraphs:[
      '固定你拿 A♠️T🔷。兩桌都真的有這條路，所以可以把對手跟 4bet 的牌保留下來，分別發 Q❤️4🔷3☘️ 和 T❤️4🔷2☘️。',
      '在 Q43 上，你連四成權益都不到。換成 T42，兩桌都有七成以上。小盲平跟的牌裡有一些 KT、JT、T9。這幾手原本比 A high 弱，翻到一對 T，反而更有理由跟注。',
      '如果開池的人翻前就全下，兩桌的小盲拿 KTs、JTs、T9s 全部棄牌。判斷一手牌適不適合小 4bet，可以從對手會留下的這些牌，一路往回想到你有多想保留平跟。'
    ],chart:chart('A♠️T🔷 對小盲跟 4bet 的牌，直接發完轉河牌能分到多少？',()=>both.flatMap(m=>
      pair(m,'SB','AsTd')),
      '兩張牌面都先固定你的底牌，再從小盲跟注的範圍扣掉撞牌的組合。這是攤牌權益，和對手面對下注願意跟幾次要分開看。')}
  ],
  transfer:'如果對手的 KQo 習慣只跟開池，很少加到 10.3bb，你拿 Q 擋到棄牌的代價會怎麼變？',
  resolution:'這批 KQo 本來會 3bet 再棄牌。現在第一步就不加注，你拿 Q 就少擋到這批會棄牌的組合。至於整體 4bet 好不好賺，還要看對手拿什麼牌補回原本的 KQo。',
  rule:'選 4bet 的牌，可以先比平跟能賺多少，再看加注會打掉誰、擋掉誰，以及對手平跟以後還剩哪些牌肯跟注。'
});

const jacks=lesson('jacks',{...cutoff,family:'jack'},'JJ',{
  ...routes,replayFrom:caller(cutoff),focusByNode:focusAt(four,'ATo'),
  title:'小盲拿 JJ，T42 上有超對，怎麼還不如 Q43？',
  tags:['超對','單 K / Q','單 J / T','領打'],
  holding:'JsJc',
  intro:'你在小盲，80bb 拿 J♠️J☘️。CO 開到 2.3bb，你加到 10.3bb，大盲棄牌。CO 加到 22bb，你跟。翻牌前底池已經 46bb，兩家還各有 58bb。',
  question:'發 T❤️4🔷2☘️，三張都比你的 J 小。發 Q❤️4🔷3☘️，多一張 Q 壓著你。你比較想看到哪一張？',
  feedback:'如果只問現在誰領先，先找對手有幾張 Q。如果想知道發完轉牌跟河牌能分多少，還得看他拿了多少能追上你的 T。這桌兩張翻牌差不到 1%，還是 Q high 那張略好。',
  sections:[
    {title:'先確認小盲拿 JJ 進 4bet 底池常不常見',paragraphs:[
      'CO 開池，小盲的 JJ 都會加到 10.3bb，面對 22bb 時有 65% 跟，剩下的全部直接推。把 JJ 換成 QQ，仍然都加到 10.3bb，這回卻只有 28.5% 跟。',
      '換成 HJ 開池，面對 21.3bb，JJ 平跟約六成，QQ 平跟九成。兩桌 JJ 都有很多機會看到翻牌，旁邊陪著它走到這裡的 QQ 卻差了三組多。',
      '翻前平跟的範圍會換，4bet 的範圍也會換。現在先把小盲固定成同一手 J♠️J☘️，只讓開池的人換位置。'
    ],chart:chart('小盲已經 3bet，對面再加價，拿 JJ 和 QQ 各有幾成跟？',()=>['JJ','QQ'].flatMap(h=>
      both.map(m=>[h+' 對 '+m.opener,rate(caller(m),'C',h)])),
      'JJ 和 QQ 各有六組。對 HJ，QQ 帶了 5.43 組到翻牌。對 CO 只帶 1.71 組。','call')},
    {title:'先算雙方一路過牌時的勝率',paragraphs:[
      '假設兩家都不再下注。把開池方加到 21.3bb 或 22bb 的牌留下來，按翻前的比重分到各個花色，再扣掉兩張 J 和桌上三張公共牌。',
      '對 HJ，Q43 上 JJ 只有 42% 權益，換到 T42 增加到 49%。對 CO，在 T42 也差不多是 49%。奇怪的是 Q43 上，對 CO 竟然還多一點。',
      '要把這兩桌分開，先想一個更小的問題。拿同樣的兩張 J，現在對手手裡到底有多少頂對？'
    ],chart:chart('J♠️J☘️ 對上開池方的非全下 4bet 範圍',()=>both.flatMap(m=>pair(m,m.opener,'JsJc')),
      '這裡直接發完所有可能的轉牌和河牌，平手各分一半。HJ 和 CO 的牌都還沒經過翻牌下注的篩選。')},
    {title:'拿到頂對的人，兩桌剛好倒過來',paragraphs:[
      'HJ 在 Q43 上有 AQo、KQo 和少量 QTs。這些 Q 讓你的 JJ 直接落後。到了 T42，HJ 很少拿 T，拿到頂對的機會從 15% 多降到 4% 多。',
      'CO 在 Q43 上，AQo 已經全部留在翻前跟注。剩下能中頂對的只有 KQo、Q9s 和 Q8s。三手加起來只有 0.6 組。到了 T42，CO 只靠一手 ATo 就有 0.855 組頂對。',
      '0.855 組怎麼來？十二組 ATo 有 9.5% 加到 22bb，剩 1.14 組。翻牌出現 T❤️，四種 T 少一種，乘上四分之三。你的兩張 J 都不會再擋到它。'
    ],chart:chart('你拿 J♠️J☘️，對面每一百手裡面有幾手是頂對？',()=>both.flatMap(m=>[q,t].map((board,i)=>
      [m.opener+(i?' T42':' Q43'),portion(range(m,m.opener,board,'JsJc'),r=>topPair(r,board))])),
      '只算底牌裡有一張 Q 或 T，配成單一頂對的手牌。超對和暗三條分開算。')},
    {title:'對手翻到一對 T，JJ 明明還是領先啊？',paragraphs:[
      '有沒有頂對，影響的未必是現在的輸贏。先把 CO 的手翻開，假設就拿 A♠️T🔷。Q43 上 JJ 有約 85% 權益。T42 上 JJ 還是領先，卻只剩 78%。',
      '在 T42，來一張 T，AT 就是三條。在 Q43，只發一張 T 還不夠。反過來，HJ 如果拿 A♠️Q🔷，Q43 上你只有約 9% 權益，T42 上卻有約 74%。',
      '也就是說，有些牌會讓你現在就從贏變輸，有些牌則是多了幾張反超你的機會。前者每一組影響很大，後者只要組數夠多，也會改變兩張翻牌原本很接近的結果。'
    ],chart:chart('固定 J♠️J☘️，讓對手只拿一手牌',()=>[['AT','AsTd'],['AQ','AsQd']].flatMap(([label,k])=>
      [q,t].map((board,i)=>['對 '+label+(i?' T42':' Q43'),showdown(board,'JsJc',k)])),
      '圖裡看 JJ 的權益。AQ 這一組來自 HJ 的 4bet，CO 的 AQo 僅跟注，沒有進這個底池。')},
    {title:'把 ATo 拿掉，真的會換順序嗎？',paragraphs:[
      '先用剛才 CO 的範圍，只移除 ATo。其他牌照原本的相對比重再分一次。這時 JJ 在 Q43 上剩約 44%，在 T42 上約 46%。順序換回來了。',
      '再把 HJ 的 AQo 拿掉。Q43 上 JJ 變好一點，T42 上反而變差一點。原本差 7% 以上，現在只差不到 2%。',
      '這是檢查一手牌影響有多大的方法。真正把對手翻前的 ATo 或 AQo 全改成跟注，他很可能拿別的牌補回去。現在暫時不補，才看得出是哪一手在拉開差距。'
    ],chart:chart('對手其他手牌不變，移除一手後重算 JJ 的攤牌權益',()=>[
      ...pair(cutoff,'CO','JsJc',r=>r.hand!=='ATo'),...pair(hijack,'HJ','JsJc',r=>r.hand!=='AQo')
    ],'前兩列拿掉 CO 的 ATo，後兩列拿掉 HJ 的 AQo。兩桌改的是不同手牌。')},
    {title:'翻牌還有一個地方沒固定',paragraphs:[
      'Q43 到 T42，除了 Q 換成 T，最小的 3 也換成了 2。會不會剛好是那張小牌，讓原本很小的差距出現了？',
      '讓 CO 把 ATo 拿回來，先固定 43，再固定 42。兩次都只換最上面那張牌。J♠️J☘️ 每次在 Q high 面都略好一點。',
      '八十個大盲打到這裡，不到 1%不值得靠記憶分開打。值得記住的是，同樣拿著 JJ，對手拿什麼牌 4bet，能讓你對超對和中對的直覺失準。'
    ],chart:chart('對 CO，把 43 或 42 固定住，只改 Q 和 T',()=>[
      ['Q43',q],['T43','Th4d3c'],['Q42','Qh4d2c'],['T42',t]
    ].map(([label,board])=>[label,equity(cutoff,'CO',board,'JsJc')]),
      '四張翻牌都是用同一個翻前範圍試算。補進來的 T43 和 Q42 只拿來比攤牌權益。')},
    {title:'回頭看小盲整段範圍，會不會先打？',paragraphs:[
      '80bb 對 CO，Q❤️4🔷3☘️ 上小盲領打約 23%，T❤️4🔷2☘️ 只有 1.6%。整組單 K、單 Q 和單 J、單 T 的翻牌，也有同樣的差別。',
      '對 HJ，兩組翻牌卻反了過來。前面看到 HJ 帶進來的 AQ、KQ 比較多，小盲翻到 Q 時就得多考慮一些踢腳好的頂對。小盲自己還能拿到的 QQ、JJ、TT 也會跟著變。',
      '這些是找原因的起點。報表給的是整段範圍的行動。JJ 只有一手，單靠它在兩張翻牌上不到 1% 的差距，推不出該領打的次數，更推不出 JJ 自己應該打幾次。'
    ],chart:chart('換開池位置，小盲在兩組翻牌各多常先打？',()=>both.flatMap(m=>['king','jack'].map(family=>
      [m.opener+(family==='king'?' 單 K / Q':' 單 J / T'),group({...m,family}).bet])),
      '兩家翻前都還有籌碼留到翻牌。這張圖不包含小盲 5bet 全下的情況。','raise','%',2)}
  ],
  transfer:'CO 4bet 的牌裡如果有一部分 ATo 改成 AQo，JJ 在 Q43 上會先遇到什麼變化？',
  resolution:'原本可以領先的 A high 變成對方的頂對。到了 T42，AQ 有兩張比 J 大的高張可以追，AT 則多了兩張能湊三條的 T。可以先對照單手的差距，再乘上真正換掉的組數。',
  rule:'翻出超對先看你贏哪些牌，再看它們有幾張牌可以超車。遇到小幅的反轉，固定另一張公共牌和翻前範圍分開檢查。'
});

const run={...cutoff,family:'run'},board='7h6h5d';
const strong=r=>r.category>=2;
const pairs=[['AA','AsAc'],['99','9s9c'],['88','8s8c']];
const facing=(m,keep)=>pairs.map(([label,h])=>[m.opener+' '+label,equity(m,'SB',board,h,keep)]);

const eights=lesson('eights',run,'88',{
  ...routes,focusByNode:focusAt(caller,'98s'),
  title:'765 上，拿 88 和 99 都擋掉一半順子，還差在哪？',
  tags:['三連','超對','順子聽牌','阻擋效應'],
  lead:{board:'7h6h5d',hero:'CO'},
  intro:'80bb，CO 開到 2.3bb，小盲加到 10.3bb，大盲棄牌，CO 加到 22bb，小盲跟。底池 46bb，翻牌 7❤️6❤️5🔷。假設你在 CO，手裡有一對比公共牌大的口袋對。',
  question:'對面如果有順子，拿 88 和 99 都可以少碰到不少組。有沒有哪一手，真碰到大牌時還比較敢繼續？',
  feedback:'遇到小盲的兩對以上，8♠️8☘️ 能分到約 36%，9♠️9☘️ 約 28%，A♠️A☘️ 只剩 16%。如果讓小盲拿翻前跟進來的所有牌都陪你打，最好的牌又換回 AA。先看看這兩種比較各自留下了誰。',
  sections:[
    {title:'先確認 88 和 99 真的會出現在這裡',paragraphs:[
      '面對小盲 3bet，CO 的 88 和 99 幾乎都平跟，只有 1% 到 1.5% 加到 22bb。換成 HJ 開池，兩手也都只有 1.5% 加到 21.3bb。',
      '所以從開池方的角度，一般拿 88 遇到這個加注，最常練的局面還是平跟之後怎麼打。把它放到 4bet 底池來看，可以另外練一件事。遇到一段很強的範圍時，手上的超對有多少種贏法？'
    ],chart:chart('面對小盲 3bet，開池方還會拿幾成 88、99 小 4bet？',()=>both.flatMap(m=>
      ['88','99'].map(h=>[m.opener+' '+h,rate(four(m),price(m),h)])),
      '每一列只算開池方輪到自己決定時的選擇。後面還要小盲跟，兩家才會看到這張翻牌。','raise')},
    {title:'先把 98、84、43 找出來',paragraphs:[
      '765 上，98 是九高順，84 是八高順，43 是七高順。這兩桌都打到 4bet，開池方三手都沒有。小盲只有 98s。',
      '面對 CO，小盲拿 98s 有 48% 加到 10.3bb，被加到 22bb 以後全部跟。四組乘上 48%，就是 1.92 組最大順子。76s、65s，還有少量的 77、66 也會一路跟進來。',
      'CO 有 77 和 66，可以翻到暗三條。可是光這兩手，在翻前就很少加到 22bb，扣完公共牌加起來只剩 0.09 組。'
    ],chart:chart('7❤️6❤️5🔷，兩家各有幾組兩對以上？',()=>both.flatMap(m=>[m.opener,'SB'].map(seat=>
      [seat==='SB'?'小盲對 '+m.opener:seat,count(range(m,seat,board),strong)])),
      '尚未指定底牌。面對 HJ，小盲也有 98s、76s、65s 和 77。HJ 自己的兩對以上只剩少量 77。',null,' 組')},
    {title:'如果兩家一路過牌，哪手超對分得最多？',paragraphs:[
      '先保留小盲翻前跟 22bb 的每一手。扣完公共牌，約六成還沒中對。這裡面有不少 AQ、KJ、AT。看到 765，它們原本可以靠高張贏 88 或 99，卻很難靠中一對贏 AA。',
      '所以你拿 A♠️A☘️ 仍然有七成以上權益。8♠️8☘️ 和 9♠️9☘️ 都在六成附近，但 88 已經比 99 多了 2% 以上。'
    ],chart:chart('CO 拿這三手，對小盲全部跟注範圍的攤牌權益',()=>facing(cutoff),
      '這次先讓兩家都不再下注。接著把對手沒中對的高牌排除，看看哪一個差距會放大。')},
    {title:'如果小盲有 98s，拿走一張 8 和一張 9 有沒有差？',paragraphs:[
      '你拿 8♠️8☘️，對面少了黑桃和梅花兩組 98s。換成 9♠️9☘️，少的剛好也是這兩組。把翻前的權重算進來，兩次都剩 0.96 組。',
      '拿 AA，對方一組也沒少。這件事可以解釋 AA 比較常撞到順子。可是既然 88、99 留給小盲的順子一模一樣，還差在哪裡？',
      '只對小盲的 98s，黑色 88 和黑色 99 都留下方塊與紅心兩組，兩手都只剩約 7.5% equity。兩手超對真正拉開差距的地方，是碰到那些已經領先你、卻還沒成順的牌。'
    ],chart:chart('固定 CO 手裡的超對，小盲還有幾組 98s？',()=>pairs.map(([h,k])=>
      [h,count(range(cutoff,'SB',board,k),r=>r.hand==='98s')]),
      '因為桌上沒有 8 或 9，四種花色原本都能發給小盲。現在剩下的是方塊和紅心。',null,' 組')},
    {title:'先讓小盲拿兩對，然後再換成暗三條',paragraphs:[
      '對面拿 7♠️6♠️。你拿 88，來一張 4 或 9 就成順。你拿 99，只能等 8 直接成順。兩手都有機會中暗三條，或讓桌上的 5 配對，把對方的小兩對變成輸家。',
      '如果對面拿 7♠️7☘️，現在來 5 反而會讓他變葫蘆。你需要的是做成更大的暗三條，或是補成順子。這一次多出的四張 outs 又值多少？',
      '兩次都大約多 10%。這個差距來自撞上兩對或暗三條以後，88 比 99 多一頭可以補。真撞到 9🔷8🔷，兩手都只剩約 8% 權益。'
    ],chart:chart('發完轉牌跟河牌，三手超對對上這兩種強牌各能分到多少？',()=>[
      ['76','7s6s'],['77','7s7c']
    ].flatMap(([label,v])=>pairs.map(([h,k])=>[h+' 對 '+label,showdown(board,k,v)])),
      '一張轉牌補到順子也未必能贏到底。對手河牌還可能做成葫蘆，或是公共牌自己連成順子讓兩家平分。')},
    {title:'對方只拿兩對以上，差距有多大？',paragraphs:[
      '把小盲翻前跟進來的牌縮到兩對以上，依照原本的組數和花色重新加權。CO 的 88 對這一段還有 35.9%，99 已經不到三成，AA 只有約 16%。',
      '換成 HJ 加到 21.3bb。小盲的 98s 有三成多會 3bet，跟進來的順子少了一點。HJ 拿 88 對小盲的兩對以上可以分到約 39%，99 約 31%，AA 約 18%。順序沒有變。',
      '如果只想知道某一手牌被強牌加注以後好不好繼續，這一步很有用。如果要決定實戰跟不跟，還得把對手的聽牌和可能打太薄的牌放回去。'
    ],chart:chart('只對小盲的兩對以上，還有多少攤牌權益？',()=>both.flatMap(m=>facing(m,strong)),
      '先挑出一群已經成牌的對手來試算。這裡沒有假設小盲的實際下注範圍只剩下這些牌。')},
    {title:'小盲有這麼多好牌，翻牌會不會搶先打？',paragraphs:[
      '回到翻牌剛發下來。7❤️6❤️5🔷 上，小盲對 HJ 和 CO 都是大約六次打一次。雖然兩對以上很多，還是有八成多先過牌。',
      '小盲手裡還有六成左右沒中對，開池方則是將近四成拿著超對。小盲拿頂端的牌可以把底池造大，也需要留一些好牌在過牌以後，才能應付對手後續的下注。',
      '下次看到手上有超對，先想對手沒中對的那些牌會怎麼打。真的被加注，才把注意力移到你擋掉哪些大牌，以及碰到剩下的大牌還有幾種贏法。'
    ],chart:chart('只看 7❤️6❤️5🔷，小盲多常領打？',()=>both.map(m=>
      ['對 '+m.opener,group({...m,family:'run'}).exampleBet]),
      '兩桌都能查到同一張翻牌。圖裡小盲的先打頻率包含各種尺寸，沒有單獨指出哪手超對會跟。','raise','%',2)}
  ],
  transfer:'既然拿 88 可以擋掉一半順子，對手只剩 98s 時，88 是不是也比 99 好很多？',
  resolution:'兩手都只留下方塊和紅心的 98s。把這兩組加權後，這兩副黑桃梅花的口袋對都只有約 7.5%。剛才差很多的地方，是碰到那些已經贏你、卻還沒有順子的牌。',
  rule:'擋掉一手強牌，和碰到強牌以後多幾張能贏的牌，要分開算。前者改變你會遇到誰，後者改變遇到以後的勝算。'
});

const redDraw=r=>!strong(r)&&r.combo[1]==='h'&&r.combo[3]==='h';
const shove=r=>strong(r)||redDraw(r);
const pocketAces=[['A♠️A☘️','AsAc'],['A❤️A☘️','AhAc']];
const compareAces=(fn,label='')=>pocketAces.map(([name,h])=>[label+name,fn(h)]);

// Only the draw fraction changes in this hypothetical all-in. Use every
// unrounded runout equity, and never treat the scenario as a reported wager.
function drawTest(m,h){
  const rows=range(m,'SB',board,h).filter(shove);
  const scores=showdownRates(board,h,rows.map(r=>r.combo));
  let strongMass=0,strongWins=0,drawMass=0,drawWins=0;
  rows.forEach((r,i)=>{
    if(strong(r)){
      strongMass+=r.weight;
      strongWins+=r.weight*scores[i];
    }else{
      drawMass+=r.weight;
      drawWins+=r.weight*scores[i];
    }
  });
  const target=threshold(m)/100;
  const needed=(strongMass*target-strongWins)/(drawWins/drawMass-target);
  return {
    count:round(needed,3),fraction:percent(needed/drawMass),
    twoThirds:percent((strongWins+drawWins*2/3)/(strongMass+drawMass*2/3))
  };
}

const hearts=lesson('hearts',run,'AA',{
  ...routes,focusByNode:focusAt(caller,'ATs'),
  title:'AA 多一張紅心，怎麼對兩群牌都變好，加起來反而變差？',
  tags:['三連','聽同花','阻擋效應','跟注門檻'],
  lead:{board:'7h6h5d',hero:'CO'},
  intro:'80bb，CO 開到 2.3bb，小盲加到 10.3bb。大盲棄牌，CO 加到 22bb，小盲跟。翻牌 7❤️6❤️5🔷。你在 CO 拿 AA，現在把其中一張 A 換成紅心。',
  question:'假設小盲會拿兩對以上和紅心同花聽牌推，你比較想拿 A♠️A☘️，還是 A❤️A☘️？',
  feedback:'拿紅心，遇到兩對以上比較好，遇到同花聽牌也比較好。可是讓這兩群牌一起推，反而是沒有紅心的 AA 比較好跟。把對手的牌分開數一次，就知道差在哪裡了。',
  sections:[
    {title:'先只看小盲已經有兩對以上的牌',paragraphs:[
      '翻牌底池 46bb，雙方還有 58bb。這一篇先做一個練習，假設小盲挑一部分牌直接推。我們可以自己決定把哪些牌放進去，找出哪些組合會讓跟注的 EV 從正變負。',
      '先看翻前跟進來的全部牌。你拿 A♠️A☘️ 有約 72% 權益，拿 A❤️A☘️ 還多了 4%。把範圍縮到兩對以上，兩手剩下的權益都少很多，紅心那組仍然比較好。',
      '如果轉河連發兩張紅心，A❤️ 有機會做成最大的同花。遇到順子、暗三條、兩對，原本靠一對 A 已經打不贏，現在多了一種追上去的方法。'
    ],chart:chart('對小盲整段平跟範圍、只對兩對以上，各有多少權益？',()=>[
      ...compareAces(h=>equity(cutoff,'SB',board,h),'全部 '),
      ...compareAces(h=>equity(cutoff,'SB',board,h,strong),'兩對以上 ')
    ],'兩組 AA 都沒擋到小盲的 98s、76s、65s、77 和 66。兩對以上那一段，對手能拿到的牌完全相同。')},
    {title:'對手拿兩張紅心，哪一組 AA 比較好？',paragraphs:[
      '讓小盲拿 K❤️Q❤️，所以他能用轉牌或河牌再一張紅心做成同花。你拿 A♠️A☘️，有 62% 左右權益。改成 A❤️A☘️，增加到約 68%。',
      '你拿走一張他可以等的紅心。即使轉牌先讓他做成同花，河牌再來一張紅心，你還有機會做成更大的同花。',
      '把小盲所有拿兩張紅心、還沒做成兩對以上的牌都放進來。拿 A❤️ 的那組依然有比較好的勝算。兩種比較都是帶 A❤️ 的組合權益較高。'
    ],chart:chart('先對 K❤️Q❤️，再對整群聽紅心的牌',()=>[
      ...compareAces(h=>showdown(board,h,'KhQh'),'對 KQ '),
      ...compareAces(h=>equity(cutoff,'SB',board,h,redDraw),'對同花聽牌 ')
    ],'9❤️8❤️ 已經有順子，放在前面的強牌裡。這裡只保留還沒到兩對的同花聽牌，兩邊各算一次就夠了。',null,'%',2)},
    {title:'先不要算勝率，數一數小盲手上還有幾組牌',paragraphs:[
      'A♠️A☘️ 沒有擋到任何兩張紅心。小盲翻前可能拿 A❤️Q❤️、A❤️J❤️、A❤️T❤️ 跟進來，也有 A❤️9❤️、A❤️8❤️ 和一些更小的同花 A。',
      '如果紅心 A 在你手上，這些牌一次全消失。兩對以上還是 5.17 組，同花聽牌卻從 7.35 組減到 4.28 組。',
      '原本同花聽牌比較多，現在換成兩對以上比較多。要算推進來的時候你能贏多少，就不能把前面兩個勝率直接相加除以二。'
    ],chart:chart('拿走不同花色的 A，小盲兩群牌各剩多少組？',()=>[
      ...compareAces(h=>count(range(cutoff,'SB',board,h),strong),'兩對以上 '),
      ...compareAces(h=>count(range(cutoff,'SB',board,h),redDraw),'同花聽牌 ')
    ],'把每一組照翻前 3bet 和跟 4bet 的比重保留。光是 A❤️T❤️ 就占約 0.97 組。',null,' 組')},
    {title:'現在讓兩群牌一起推',paragraphs:[
      '拿 A♠️A☘️，約 59% 的時候遇到同花聽牌，剩下 41% 遇到兩對以上。前者你有約 58% 權益，後者只有約 16%。乘上各自出現的比重，平均能分到約 41%。',
      '拿 A❤️A☘️，遇到同花聽牌的比例掉到約 45%。即使你對兩群牌的權益都提高，加權以後卻只剩約 39%。',
      '改成 HJ 開池，加到 21.3bb，讓小盲照同一個條件推。兩組 AA 的順序也一樣，只是差距更小。'
    ],chart:chart('兩對以上全部直接推，其他有兩張紅心的也全部直接推，AA 能分多少？',()=>both.flatMap(m=>
      compareAces(h=>equity(m,'SB',board,h,shove),m.opener+' ')),
      '這是一個假設的全下範圍。報表能查到小盲在這張牌面多常先打，沒有說他拿這兩群牌全部打光。')},
    {title:'怎麼分辨是擋到對手，還是自己多了 outs？',paragraphs:[
      '回到 CO。先讓你繼續拿 A♠️A☘️，但把小盲所有帶 A❤️ 的同花聽牌暫時拿掉。你的 outs 一張都沒增加，變的是對手會推的組合。',
      'AA 的權益從約 41% 降到 35%。這時再把你的 A♠️ 換成 A❤️，對手的牌都不變，權益回升到約 39%。',
      '所以這張紅心幫自己多爭到 4% 以上，卻因為把對面比較好打的那群牌拿掉，先損失了 5% 以上。兩件事方向相反。'
    ],chart:chart('分兩步換牌，先排除對手的紅心 A，再給自己',()=>[
      ['原本 A♠️A☘️',equity(cutoff,'SB',board,'AsAc',shove)],
      ['先拿掉對手 A❤️',equity(cutoff,'SB',board,'AsAc',r=>shove(r)&&!r.combo.includes('Ah'))],
      ['最後拿 A❤️A☘️',equity(cutoff,'SB',board,'AhAc',shove)]
    ],'中間那列只是把幾手牌從對手會推的範圍排除。紅心 A 仍然可能出現在公共牌上。')},
    {title:'如果對手的同花聽牌只挑一部分推呢？',paragraphs:[
      'CO 要跟 58bb，最後爭 162bb，需要 35.8% 權益。先固定小盲的兩對以上全部推，再假設每一手同花聽牌都用相同比例推。要多少同花聽牌加進來，才剛好夠跟？',
      '先算 A♠️A☘️。碰到 5.17 組強牌，每組離門檻差約 20%。碰到同花聽牌，每組能多賺約 22%。把前面的缺口加起來，再除以每組同花聽牌能補多少，需要約 4.65 組。',
      '換 A❤️A☘️，兩邊的勝算都比較高，所以只需要 3.05 組。可是剛才數過，對手手裡剩下的同花聽牌也少了。'
    ],chart:chart('要達到 CO 跟注門檻，小盲最少得加幾組同花聽牌進來？',()=>compareAces(h=>drawTest(cutoff,h).count),
      '這裡讓每組同花聽牌用相同比例推，所以縮小數量時，同花聽牌彼此之間的比例沒有改變。',null,' 組')},
    {title:'需要的組數比較少，占剩下的比例反而比較高',paragraphs:[
      'A♠️A☘️ 要 4.65 組，對手有 7.35 組可以選，約要讓其中的 63% 全下。A❤️A☘️ 要 3.05 組，卻只剩 4.28 組可以選，需要約 71%。',
      '拿 HJ 那桌來對照。對手兩對以上的組數比較少，兩組 AA 都只需要四成左右的同花聽牌進來。換一個開池位置，連我們在意的臨界值都會改。'
    ],chart:chart('對手的同花聽牌至少要推幾成，這兩手 AA 才夠跟？',()=>both.flatMap(m=>
      compareAces(h=>drawTest(m,h).fraction,m.opener+' ')),
      '圖裡的百分比只除以對手剩下的同花聽牌。HJ 要跟 58.7bb，跟注門檻也稍微提高到約 36.2%。','jam')},
    {title:'假設每一手同花聽牌剛好推三分之二',paragraphs:[
      '三分之二，剛好落在 CO 剛才那兩個門檻中間。A♠️A☘️ 約有 36.3% 權益，高過需要的 35.8%。A❤️A☘️ 剩 35.1%，反而略低於門檻。換成 HJ，兩組都過得去。',
      '實戰只要小盲改成特別喜歡推有順子機會的同花聽牌，或是拿一部分兩對過牌，這兩個接近的結果就可能改變。沒有對手怎麼選牌的依據，不能照著這個假設棄牌 AA。',
      '能帶走的是這個檢查順序。先把對面願意推的強牌和聽牌分開，看看你手上的花色讓哪一邊少得更多。再看同一群對手還在的時候，這張花色到底幫了自己多少。'
    ],chart:chart('同花聽牌推三分之二，AA 面對全下能分多少？',()=>both.flatMap(m=>
      compareAces(h=>drawTest(m,h).twoThirds,m.opener+' ')),
      '比較的是假設條件下的攤牌權益。CO 那兩列離門檻都很近，很適合拿來檢查自己的估計是否夠精確。',null,'%',2)}
  ],
  transfer:'小盲如果根本不拿 A high 同花聽牌推，你還希望自己沒有紅心嗎？',
  resolution:'如果他保留其他同花聽牌和所有兩對以上，兩組 AA 面對的牌就相同。這時 A♠️A☘️ 約 35%，A❤️A☘️ 約 39%，有紅心的那組重新領先。',
  rule:'看阻擋牌，先分清楚兩個作用。它讓你碰到的對手改變，也可能讓你碰到同一手牌時有更多贏法。兩邊都算過，才知道哪一個影響大。'
});

export const smallBlindFour=[aceTen,jacks,eights,hearts];
