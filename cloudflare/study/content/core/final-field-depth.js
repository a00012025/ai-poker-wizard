import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {actionOverlap} from '../../action-overlap.js';
import {opening,versus,ev,combos,points} from '../final/seat-evidence.js';

const positions=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const opens=positions.map(s=>'t17311-'+s);
const chipTen=positions.map(s=>'ft-8065-'+s);
const calls=positions.map(s=>'t17311-BB-'+s+'-jam');
const first=opens[0],last=opens.at(-1),defend='t17311-BB-BTN',back='t17311-BTN-BB3-jam';
const earlyBlind='t17311-BB-UTG';
const bySeat=(keys,action,hand)=>keys.map((k,i)=>[positions[i],rate(k,action,hand)]);

const ten={
  id:'core-final-depth-ten',topic:'final_table',unit:'final-table',
  title:'決賽桌只剩 10bb，ATo 為什麼在 UTG 每次都開到 2bb，到了 BTN 卻全部直接推？',
  aim:'沿著六個位置找出開池和全下的分界，換到大盲看哪些牌願意跟注，再把 AT 換成同花',
  ...opening(17311,0,7,'ATo','jam',['千人賽','對稱碼量','10bb','ATs','BB','跟注全下',...positions.slice(1)],
    [...opens,...calls,defend,back,earlyBlind,...chipTen],{[defend]:'A6o',[back]:'ATs'}),
  holding:'AsTd',
  intro:'千人賽剩最後八人，每人 10bb。你在 UTG 拿 A♠️T🔷，每次都只開到 2bb。把方塊 T 換成黑桃，兩張點數完全一樣，卻變成每次都直接推。',
  question:'如果同花讓 AT 更適合全下，把位置移到 BTN，還會看到一樣的結果嗎？',
  feedback:'到了 BTN，ATo 每次都推，ATs 卻大約三次裡有兩次開池。先把位置一格一格往後移，看看哪些牌開始願意跟你打光，哪些牌只會在你開池時加回來。',
  sections:[
    {
      title:'兩種打法都能偷到 2.5bb',
      paragraphs:[
        '小盲 0.5bb、大盲 1bb，還有全桌的前注合計 1bb。七家都棄牌，一次就能讓原本的 10bb 多四分之一。開到 2bb 可以拿到這筆錢，推 10bb 也可以。',
        '差別在於有人繼續打的時候。你開池，大盲補 1bb 就能看翻牌，也有機會加回來。你推了，大盲得再放 9bb 才能跟，跟輸就拿第八名。'
      ],
      chart:chart('UTG 的四組同花 AT、十二組不同花 AT，分別怎麼開？',()=>['ATo','ATs'].flatMap(h=>[
        [h+' 開池',rate(first,'R2',h)],[h+' 推',rate(first,'R10',h)]
      ]),'兩手都是全部開池。只看哪幾手會玩，會把這個差別整個漏掉。',['raise','jam','raise','jam'])
    },
    {
      title:'前面每多一家棄牌，身後少一個能讓你出局的人',
      paragraphs:[
        '坐在 UTG，身後有七家。坐在 BTN，只剩兩盲。大家一樣深，每一家只要願意跟，都可能讓你出局。越晚輪到你，推 10bb 要過的人越少。',
        '千人賽這張桌，兩個碼量相同的玩家打光，先不算桌上的盲注和前注，獎金壓力讓打平所需的勝率比五成多約 13.13%。這個差額叫風險溢價。從 UTG 移到 BTN，兩人之間的風險溢價沒有變。'
      ],
      chart:chart('棄牌到自己，全部手牌有多少直接推 10bb？',()=>bySeat(opens,'R10'),
        '從 UTG 到 BTN，每往後一個位置都多推。開 2bb 的比例卻一直在約 7% 到 9% 之間。','jam')
    },
    {
      title:'ATo 從哪個位置開始想推？',
      paragraphs:[
        'UTG 先蓋牌，現在輪到 UTG+1。剛才完全不推的 ATo，已經有四成多直接推。再往後一個位置到 LJ，大約四次有三次推。',
        '走到 HJ，整體全下率繼續增加，ATo 的全下率卻從約 77% 回到 74%。比較兩種打法的 EV，這兩個位置都只差約 0.001。實戰不需要為了這 3% 分成兩套記法。'
      ],
      chart:chart('只看 ATo 這十二組，各位置有多常直接推？',()=>bySeat(opens,'R10','ATo'),
        '從 CO 開始就是全部直接推。再往前看，UTG+1 到 HJ 的 ATo 都還會用到 2bb。','jam')
    },
    {
      title:'現在坐到大盲，手上也拿 ATo',
      paragraphs:[
        '先換個方向。前面有人推 10bb，其他人全棄牌到大盲。你再補 9bb，最後底池有 21.5bb。只算 Chip EV，9 ÷ 21.5，跟注需要約 42% 的權益。推的人換了位置，價格一樣。',
        'UTG 推，大盲拿 ATo 全部棄牌。換成 HJ 推，大盲的跟注率就升到約 44%。面對 CO 和 BTN，大盲拿 ATo 每次都跟注。從 UTG 到 BTN，全下頻率從 6.88% 升到 40.84%，大盲拿 ATo 更有機會遇到自己領先的牌。'
      ],
      chart:chart('大盲拿 ATo，面對哪一家全下會跟注？',()=>bySeat(calls,'C','ATo'),
        '同樣是 HJ，上一張圖的 74% 是他拿 ATo 推。這張的 44% 是大盲拿 ATo 面對 HJ 全下的跟注率。','call')
    },
    {
      title:'回到開池方。推了被跟注，對手的牌變弱多少？',
      paragraphs:[
        'UTG 推時，大盲的 AJo 和 KQs 全部棄牌，AQo 才全部跟注。BTN 推時，連 A8o、A9o、KQs 都會跟。拿著 ATo，當然比較想對上後面這一批。',
        '把手上的 A 和 T 從對方的跟注範圍扣掉。對 UTG 的推，大盲還能拿出約 51 組跟注。對 BTN 的推，大約有 119 組。兩個位置都一樣，拿 ATo 跟 ATs 擋掉的數量幾乎相同，差在同花帶來的攤牌勝率。'
      ],
      chart:chart('固定大盲的跟注範圍，假設拿 AT 推，被跟注時估計能贏多少？',()=>['UTG','BTN'].flatMap((s,i)=>
        ['ATo','ATs'].map(h=>[s+' '+h,versus(i?calls.at(-1):calls[0],h,'C','eq')])),
      'UTG 的 ATo 在原解只開池。這裡借用大盲對 UTG 全下的跟注範圍試算，平手各半，沒有推估其他人棄掉哪些牌。')
    },
    {
      title:'開池的比例差不多，留下來的還是同一批牌嗎？',
      paragraphs:[
        'UTG 開 2bb 約 101 組，BTN 約 114 組。乍看之下好像只多放進一手不同花牌就夠了。把 169 格逐格比一次，結果只有約三十組重疊。',
        'AA、KK、QQ 和 AKs 在兩個位置都全開池，光這四手就占二十二組。其他地方換得很兇。UTG 的 ATo、KQo 到 BTN 全改推。BTN 的 K5o、T4s 卻有九成以上都開池，UTG 原本根本不玩。'
      ],
      chart:chart('把 UTG 和 BTN 開到 2bb 的牌疊起來，每一部分有幾組？',()=>{
        const {common,lost,added}=actionOverlap(nodes[first],nodes[last],'raise');
        return [['兩邊都有',common],['只在 UTG',lost],['只在 BTN',added]].map(([s,v])=>[s,+v.toFixed(2)]);
      },'同一手若有時推、有時開池，取兩邊開池組數較少的部分算重疊，多出的才算在其中一邊。','raise',combos)
    },
    {
      title:'BTN 留下 ATs，想讓誰推回來？',
      paragraphs:[
        '假設小盲棄牌。BTN 推 10bb，大盲的 A6o、A5s 都會棄牌。先開到 2bb，這兩手卻幾乎每次都反推。你拿 ATs 開池，就有機會讓踢腳比較差的 A 主動打光。',
        '真遇到大盲反推，BTN 用 ATs 全部跟注，用 K5o、T4s 全部棄牌。這就是這段開池範圍的兩端，一端希望對手繼續加，一端先試著花 2bb 收走底池，遇到全下就停。這種選牌方式接近極化。'
      ],
      chart:chart('大盲的兩手小 A，面對 BTN 不同開法會不會打光？',()=>['A6o','A5s'].flatMap(h=>[
        [h+' 跟注全下',rate(calls.at(-1),'C',h)],[h+' 反推',rate(defend,'R10',h)]
      ]),'輪到 BTN 面對反推時，ATs 還有約 2.68 組。ATo 一開始就每次全下，根本不會遇到這次反推。',['call','jam','call','jam'])
    },
    {
      title:'哪一個差異最值得先記？',
      paragraphs:[
        '把全下的 EV 減掉開 2bb 的 EV。負的代表開池比較好，正的代表直接推比較好。先看 UTG，兩個花色版本一正一負，這裡值得分開學。',
        '到了 BTN，ATo 推明顯比較好。ATs 的兩種打法卻只差 0.00001，解裡開池比較多，並不表示每次推都是錯。'
      ],
      chart:chart('同桌同位置，推 10bb 比開到 2bb 多多少 EV？',()=>[first,last].flatMap(k=>['ATo','ATs'].map(h=>[
        nodes[k].actor+' '+h,gap(k,h,'R10','R2')
      ])),'圖上的單位取自這場獎金解，不能讀成贏了幾個大盲。接近零的差距也可能落在收斂誤差內。',null,ev)
    },
    {
      title:'同樣多冒 8bb 的風險，多逼走幾手牌？',
      paragraphs:[
        '把手上的 ATo 固定。假設後面棄牌到大盲，從 UTG 開到 2bb，大盲約有 82% 會棄牌。改成全下 10bb，大盲約有 96% 會棄牌。多放 8bb，棄牌率高了約 14%。',
        '換成 BTN，開到 2bb，大盲約棄牌 65%，直接推則約棄牌 90%。同樣多放 8bb，這次棄牌率高了約 26%。更重要的是，真的被大盲跟注時，ATo 的權益也從約 27% 提高到約 42%。'
      ],
      chart:chart('開池方拿 ATo，只剩大盲待決定時，估計他有多常棄牌？',()=>[
        ['UTG 開池',earlyBlind],['UTG 推',calls[0]],['BTN 開池',defend],['BTN 推',calls.at(-1)]
      ].map(([label,k])=>[label,versus(k,'ATo','F','share')]),
      '沿用大盲面對每種開法的策略，假設 ATo 兩種都用。先扣掉手上的牌，沒有算其他人的棄牌偏好。UTG 身後另外還有六家要過，BTN 只多小盲一家。','fold')
    },
    {
      title:'獎金壓力會讓六個位置都少推嗎？',
      paragraphs:[
        '把八個人都留在原位，每人一樣 10bb，開池一樣有 2bb 和全下兩個選項。先只算籌碼 EV（Chip EV）。UTG 推約 12.5%，BTN 推約 33.5%。',
        '加回決賽桌的獎金，UTG 只剩約 6.9% 推，BTN 卻升到約 40.8%。沿著座位算過去，前面五個位置都少推，只有最後的 BTN 多推。'
      ],
      chart:chart('同一位置，千人賽決賽桌的全下率減掉 Chip EV 的全下率',()=>positions.map((s,i)=>[
        s,+(rate(opens[i],'R10')-rate(chipTen[i],'RAI')).toFixed(2)
      ]),'每個人都怕出局，兩盲也一樣。數後面還有幾家，同時要想他們願意拿哪些牌跟注最後的 10bb。','jam',points)
    },
    {
      title:'BTN 多推了，怎麼反而把 ATs 拿出來？',
      paragraphs:[
        '只算籌碼時，從 UTG 到 BTN 的 ATs 全部直接推。換到決賽桌，前面三個位置還是全部直接推。到 HJ 剩七成，CO 剩四成多，BTN 只剩三成多。',
        'ATo 恰好從另一端開始調整。只算籌碼，UTG 有六成多會推，但開池和全下只差 0.0002bb。換算獎金，推已經比棄牌差，開池卻還能賺。這才是前面那張每次都開到 2bb 的圖最值得記的地方。'
      ],
      chart:chart('把整體的全下率換成一手牌，哪幾格調整最明顯？',()=>[[0,'ATo'],[3,'ATo'],[4,'ATs'],[5,'ATs']].flatMap(([i,h])=>[
        [positions[i]+' '+h+' 籌碼',rate(chipTen[i],'RAI',h)],[positions[i]+' '+h+' 決賽桌',rate(opens[i],'R10',h)]
      ]),'BTN 整段範圍多推，ATs 卻更常開到 2bb，等對手反推再跟注。要找能誘到哪些比自己弱的牌，回頭看大盲的 A6o 和 A5s。','jam')
    }
  ],
  transfer:'如果大盲面對 BTN 開池，會把 A6o、A5s 都棄牌，ATs 還適合留在開池裡嗎？',
  resolution:'原本可以誘到的兩批反推消失了，先看對方還會拿什麼打光。連小對子和兩張高牌也改成棄牌，花 2bb 偷盲會比較容易。只拿「誘不到弱 A」這一點，還不能決定整段開池範圍要怎麼改。',
  rule:'短碼開池先數後面還有幾家。再分別想一次，全下會被誰跟注，開池會被誰反推。特別找出只肯反推、卻不肯跟注全下的那幾手，再決定想拿什麼牌讓它們留下來。'
};



const chosen=['UTG','HJ','BTN'];
const routes=['t17574','t17190'];
const openingIds=chosen.flatMap(s=>routes.map(t=>t+'-'+s));
const otherIds=chosen.flatMap(s=>['ft-19083-'+s,'ft-19420-'+s]);
const chipIds=chosen.flatMap(s=>['ft-7930-'+s,'ft-7798-'+s]);
const replies=chosen.flatMap(s=>routes.map(t=>t+'-BB-'+s));
const byPair=(keys,read)=>keys.map((id,i)=>[chosen[Math.floor(i/2)]+' '+nodes[id].depth+'bb',read(id)]);
const lowBig='t17574-BB-BTN',highBig='t17190-BB-BTN',facingNine='t17190-BTN-BB3';

const position={
  id:'core-final-depth-position',topic:'final_table',unit:'final-table',
  title:'全桌從 25bb 變成 35bb，為什麼 BTN 多開約 150 組，UTG 卻開得更少？',
  aim:'把 UTG、HJ 和 BTN 排在一起。從大盲怎麼分配棄牌、平跟和反推，看出哪些位置最能利用多出來的 10bb',
  ...opening(17574,3,7,'98s','raise',['千人賽','200 人賽','對稱碼量','25bb','35bb','UTG','BTN','BB','K7o','同花連張'],
    ['t17574-HJ',...openingIds.filter(k=>k!=='t17574-HJ'),...replies,facingNine,...otherIds,...chipIds],
    {[lowBig]:'K6s',[highBig]:'K6s',[facingNine]:'K7o'}),
  holding:'9c8c',
  intro:'千人賽決賽桌，八個人各 25bb。前三家棄牌到 HJ，你拿 9☘️8☘️，直接棄牌。每人再多給 10bb，這手幾乎每次都開 2bb。坐晚兩格到 BTN，同樣的變化居然也出現在 K♠️7🔷。',
  question:'如果是因為 35bb 比較容易偷到盲注，那大盲應該更常蓋牌。實際上呢？',
  feedback:'面對 BTN 開池，大盲的棄牌率從約四成降到約兩成，BTN 反而更願意拿 K7o 開池。接下來看大盲多玩的牌，哪些拿來平跟，哪些用來再加注。',
  sections:[
    {
      title:'先固定開池尺寸',
      paragraphs:[
        '兩桌都剩八人，名次獎金相同，每一個人都是全桌籌碼的八分之一。兩桌也都能只開到 2bb。開池的人在這幾個位置幾乎沒用到直接推。',
        '先各拿一手能看出分界的牌。HJ 的同花連張選 98s，因為再大一格的 T9s 在 25bb 就全開。到了 BTN，98s 兩桌也都全開，要再換到比較弱的不同花 K，差異才看得出來。'
      ],
      chart:chart('同一個位置，同一手牌，開到 2bb 的頻率',()=>[
        ['HJ 25bb・98s',rate('t17574-HJ','R2','98s')],['HJ 35bb・98s',rate('t17190-HJ','R2','98s')],
        ['BTN 25bb・K7o',rate('t17574-BTN','R2','K7o')],['BTN 35bb・K7o',rate('t17190-BTN','R2','K7o')]
      ],'兩手都是幾乎從零加到全開。98s 只有四組，K7o 有十二組，對整段範圍的影響已經差了三倍。','raise')
    },
    {
      title:'輪到越後面，多出來的 10bb 越好用嗎？',
      paragraphs:[
        'UTG 從約 16.4% 降到約 15.9%。中間的 HJ 增加約 1.6%。到了 BTN，一次增加約 11%，換算起來差不多有一百五十組。',
        '把後面還有誰寫下來。BTN 只剩兩盲，進翻牌一定最後行動。HJ 後面的 CO、BTN 都可能跟進來，讓 HJ 翻後得先表態。UTG 又多了三家有位置的對手。'
      ],
      chart:chart('三個位置，整段範圍有多少開到 2bb？',()=>byPair(openingIds,k=>rate(k,'R2')),
        '這裡的百分比都以輪到自己、前面全部棄牌為前提。前位的牌比較少有機會獨自跟大盲交手。','raise')
    },
    {
      title:'先排除一個解釋，盲注有沒有比較好偷？',
      paragraphs:[
        '先讓開池方後面的玩家都棄牌到大盲。三個位置開到 2bb，大盲的價格一樣，只要再補 1bb，就可以看 5.5bb 的翻牌。',
        '如果 35bb 開得寬，只因為大盲比較常棄牌，那應該在 BTN 那一組看得最清楚。結果大盲的棄牌率反而少了 20%。'
      ],
      chart:chart('只剩大盲還沒行動，面對這一家開池有多常棄牌？',()=>byPair(replies,k=>rate(k,'F')),
        '這張圖只回答大盲的選擇。要算開池直接拿下底池的機會，還得知道前面每一家怎麼回應。','fold')
    },
    {
      title:'原本棄牌的那些組合，現在改跟注還是全下？',
      paragraphs:[
        '看 BTN 那兩列。25bb 大盲有約 13% 直接推，35bb 直接推幾乎不見了。加到一個較小的尺寸，從約 7% 增加到 11%。也就是說，連兩種加注合起來都變少了。',
        '平跟卻從約 41% 增加到 69%。身後只剩這一家，對方選平跟，BTN 就可以帶著位置看翻牌，不用再承受另一家加注。'
      ],
      chart:chart('還是大盲，面對 2bb 有多常直接推？',()=>byPair(replies,k=>rate(k,'R'+nodes[k].depth)),
        '先看 UTG 那兩列。大盲原本就很少推，35bb 甚至略多一點。不能把 BTN 的經驗套給最前位。','jam')
    },
    {
      title:'大盲拿 AKo，為什麼還會對 UTG 推 35bb？',
      paragraphs:[
        '面對 UTG，35bb 的大盲拿 AKo 幾乎全部直接推。手上的 A 擋掉三組 AA，K 也擋掉三組 KK。UTG 的開池範圍裡還有不少中對子，對上 AKo 也有接近一半的勝率，直接推可以逼它們考慮要不要打光。',
        '換成 BTN 開池，AKo 每次都只加到 9bb。這次對方連 K7o 都能拿來開。要讓這一手棄牌，9bb 已經夠了，還有機會讓對方拿別的牌繼續打。下一步直接去看，BTN 拿 K7o 會怎麼回應。'
      ],
      chart:chart('只看大盲的 AKo，面對誰開池會直接推？',()=>byPair(replies,k=>rate(k,'R'+nodes[k].depth,'AKo')),
        '35bb 面對 HJ，AKo 有約 55% 加到 9bb，其他平跟。大盲對 UTG 全下 35bb 時，現有資料還看不到 UTG 會拿哪些口袋對跟注。','jam')
    },
    {
      title:'K7o 多開的那十二組，靠什麼留下來？',
      paragraphs:[
        '固定大盲面對 BTN 的打法，先把 K7o 擋掉的牌扣掉。25bb 時，大盲拿 K6s 每次反推。35bb 時，K6s 改成每次平跟。兩個人都配到 K，這次是 K7o 的踢腳稍微大一點。',
        '真碰到大盲加到 9bb，35bb 的 BTN 拿 K7o 全部棄牌。這手能開，並不需要它還能跟著去打 3bet 底池。',
        '同一桌 35bb，K7o 從 BTN 開到 2bb 比棄牌多約 0.004。移到 HJ 卻比棄牌少約 0.021。每個人的籌碼都沒變，HJ 還得面對有位置的 CO、BTN，不能只憑大盲會跟進多少弱 K 決定要不要開。'
      ],
      chart:chart('假設 BTN 持有 K7o，大盲各個動作還剩多少？',()=>[
        ['棄牌','F'],['平跟','C'],['全下',null]
      ].flatMap(([label,code])=>[lowBig,highBig].map(k=>[
        nodes[k].depth+'bb '+label,versus(k,'K7o',code||'R'+nodes[k].depth,'share')
      ])),'25bb 的 K7o 在原解沒開，此處假設它也開 2bb。其餘是大盲加到 6bb 或 9bb。只扣兩張底牌，沒有推估其他人的棄牌。',['fold','fold','call','call','jam','jam'])
    },
    {
      title:'回到 HJ，98s 能開，往前還能移幾格？',
      paragraphs:[
        '沿著同一張 35bb 的桌子往前移。坐在 BTN，98s 開池的 EV 比棄牌多約 0.032。回到 HJ，還是值得開，卻只多約 0.004。坐到 UTG，變成比蓋牌少約 0.005。',
        '再把 35bb 的 HJ 往下一格試。87s 每次都棄牌，再小一點的 76s 還有約三成會開。開池的 EV 跟蓋牌分別只差 0.0004 和不到 0.00001。實戰可以把這兩手一起當邊界，先分清楚 98s 在 HJ 跟 UTG 的差別。'
      ],
      chart:chart('拿 98s 開 2bb，和同一桌直接棄牌相比',()=>byPair(openingIds,k=>gap(k,'98s','R2','F')),
        '表內是獎金解的 EV，先看在自己的位置有沒有跨過零。三個位置裡，只有 HJ 從負轉正。','raise',ev)
    },
    {
      title:'換一套獎金結構，哪個位置也會放寬？',
      paragraphs:[
        '換成 200 人賽，最後八人仍然對稱碼量。兩家打光的風險溢價從千人賽的 13.13% 變成 13.74%。這兩套獎金結構不同，不能只用報名人數解釋差異。',
        '三個位置一樣可以開到 2bb。從 25bb 加到 35bb，UTG 的開池率少了約 1.8%，HJ 增加約 1.5%，BTN 增加約 12%。幅度不一樣，但三個位置調整的方向都跟千人賽相同。'
      ],
      chart:chart('200 人賽，棄牌到自己，有多少牌會開池？',()=>byPair(otherIds,k=>+(100-rate(k,'F')).toFixed(2)),
        '這次把所有開法加起來。25bb BTN 還有約 0.03% 直接推。剛才大盲的防守用的是千人賽，不能直接當成這一桌的回應。','raise')
    },
    {
      title:'只算籌碼時，BTN 也多開這麼多牌嗎？',
      paragraphs:[
        '回到同一桌的 Chip EV 解。BTN 的開池率從約 45% 升到 51%，只多約 6%。兩張決賽桌多開的幅度都接近這個數字的兩倍。',
        '可以倒過來看。200 人賽 BTN 在 25bb，開池率比只算籌碼低約 10%。到了 35bb，差距已經縮到約 4%。'
      ],
      chart:chart('從 25bb 到 35bb，同一席的總開池頻率改變多少？',()=>chosen.flatMap((s,i)=>[
        ['籌碼',chipIds],['200 人',otherIds]
      ].map(([label,keys])=>[s+' '+label,+(rate(keys[i*2],'F')-rate(keys[i*2+1],'F')).toFixed(2)])),
      '每一列都只在同一個計算方式下換深度。HJ 兩列恰好幾乎相同，這次幅度相差最多的是 BTN。',null,points)
    },
    {
      title:'真正容易開錯的是 25bb 那一桌',
      paragraphs:[
        '只算籌碼，25bb 的 HJ 拿 98s 每次開，BTN 拿 K7o 也有九成以上開。換到兩場決賽桌，HJ 拿 98s、BTN 拿 K7o 都直接棄牌。',
        '再加深到 35bb，兩場的 HJ 都把 98s 開回來，BTN 也把 K7o 開回來。如果平常習慣拿這兩手開池，先把八人各 25bb 的決賽桌單獨記下來。'
      ],
      chart:chart('八人都拿 25bb，這兩手開到 2bb 的比例',()=>[['98s',2],['K7o',4]].flatMap(([h,i])=>[
        [h+' 籌碼',rate(chipIds[i],'R2',h)],[h+' 千人',rate(openingIds[i],'R2',h)],[h+' 200 人',rate(otherIds[i],'R2',h)]
      ]),'98s 固定在 HJ，K7o 固定在 BTN。圖裡只比較第一步，不需要假設三桌大盲會用同一套牌跟。','raise')
    }
  ],
  transfer:'換到 35bb，只要身後沒有大碼，拿 K7o 坐在 HJ 也能開嗎？',
  resolution:'這一桌沒有任何人比 HJ 深，但每一家都能讓他出局。HJ 拿 K7o 開 2bb 比棄牌少約 0.021，到了 BTN 才多約 0.004。先數有幾家翻後對你有位置，再估大盲有多少牌只想平跟。',
  rule:'想知道變深以後哪個位置可以多開，先把價格對齊。看身後還有誰對你有位置，再把大盲的平跟、非全下 3bet 和全下分開比較。遇到更多平跟和遇到更多反推，對打算開池的邊緣牌是兩件不同的事。'
};

export const finalDepth=[ten,position];
