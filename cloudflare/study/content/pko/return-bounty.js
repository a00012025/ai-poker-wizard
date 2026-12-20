import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';

// Each pair lists the ordinary payout first. The earlier 152-player SB
// decision is reused by both the opening tree and the three-seat panel.
const co250=['cold-9765-CO-','cold-9370-CO-'];
const co152=['cold-11617-CO-','cold-11943-CO-'];
const btn160=['cold-11623-BTN-','cold-11964-BTN-'];
const sb152=['ai30-SB','cold-11943-CO-SB'];
const pkCO=co152[1],pkBTN=btn160[1];
const ev=' GTOW EV';
const pct=v=>+(100*v).toFixed(2);
const compare=(ids,label,read)=>ids.map((id,i)=>[(i?'PKO ':'一般 ')+label,read(id)]);
const gain=(id,h)=>gap(id,h,'C','F');
const facing=(id,h,code)=>opposition(nodes[id],h).find(r=>r.code===code);
const shove=(id,h)=>facing(id,h,'R34');
const button=(id,h)=>facing(id+'back',h,'R32');
const coPush=h=>facing(pkCO+'back',h,'R24');
const bigAces=['AKs','AKo','AQs','AQo'];

function subset(range,hands){
  const rows=range.kept.filter(r=>hands.includes(r.name));
  const weight=rows.reduce((w,r)=>w+r.w,0);
  return {
    share:pct(weight/range.weight),
    equity:pct(rows.reduce((s,r)=>s+r.w*r.eq,0)/weight),
  };
}

export const returnBounty=[
  {
    id:'return-bounty-live',title:'小盲推到 34bb，為什麼大盲的 88 多接，AQo 卻少接？',
    tags:['翻前','PKO','ICM','剩 25%','CO','SB','BB','AQo','88','邊池'],
    focus:'AQo',thirdStudy:'third/9370/CO-jam-BB/AQo/model/9765',
    nodeIds:[co250[1]+'jam-BB',co250[0]+'jam-BB',...co250.map(id=>id+'SB'),
      'p25-CO','i25a-CO',...co152.map(id=>id+'jam-BB'),...sb152],
    intro:'千人賽剩 250 人。CO 有 24bb，開到 2bb。BTN 蓋，36bb 的小盲推到 34bb。你坐大盲，剛好有 34bb，要再拿 33bb 才能跟。這次比較一般賽和累進賞金賽（PKO），八個位置的籌碼都一樣。',
    question:'一般賽拿 AQo 幾乎全接，拿 88 幾乎全蓋。換成 PKO，會不會兩手都值得打光？',
    feedback:'有一個人能讓你贏到賞金，卻還沒決定要不要進來。至於已經把你蓋住的小盲，就算被你贏走 34bb，也還有 2bb。先把這兩個對手分開。',
    sections:[
      {title:'大盲一跟，這手牌還沒結束',paragraphs:[
        '桌上有小盲的 34bb、CO 的 2bb、大盲和前注各 1bb，共 38bb。如果你補了 33bb，CO 棄牌，最後是 71bb，贏了也沒有賞金。假如 CO 也接，還會再放進 22bb。',
        '這時 93bb 分成兩池。三家各出 24bb，另加桌上原有的 1bb 前注，主池有 73bb。另外 20bb 只有兩個盲位能爭。如果 CO 贏主池、大盲贏邊池，大盲還是拿不到 CO 的賞金。大盲要贏下主池淘汰 CO，才有這筆收入。',
        '看大盲整體，跟注只從約 4.8% 增加到 5.4%。把 88 和 AQo 分開看，才發現兩手往相反方向移動。這裡每一列都是已經輪到大盲，又剛好拿到這手牌的跟注率。',
      ],chart:chart('CO 尚未回應，大盲跟小盲全下的比例',()=>['88','AQo'].flatMap(h=>
        compare(co250,h,id=>rate(id+'jam-BB','C',h))),
        'CO 的賞金折算約 3.67bb，不進籌碼池。大盲跟進後，CO 的回應尚未收錄，不能用大盲棄牌後的跟注率替代。','call')},
      {title:'小盲很少推，偏偏推的是不同的牌',paragraphs:[
        '小盲也可以跟注或加到 6.5bb。直接推到 34bb 的比例，一般賽約 0.10%，PKO 約 0.12%。把每手牌走到這裡的組數乘上全下率，再相加，全部只有約 1.38 組和 1.61 組。少數牌換個打法，就能改變這一整批全下。',
        '固定大盲拿 AQo，先把和這兩張牌衝突的組合拿掉。一般賽碰上小盲的 KQs、QJs，兩家都中 Q 時大盲往往有更好的踢腳。到了 PKO，這兩手在小盲的全下裡都找不到了。',
        '再看 44 到 99。一般賽這一段不到兩成，換成 PKO 卻超過一半。AQo 遇到的牌從有機會壓住踢腳的高牌，換成翻牌還沒發就落後的口袋對。',
      ],chart:chart('大盲拿 AQo，小盲的全下裡各占幾成？',()=>[
        ['四手同花',['KQs','KJs','KTs','QJs']],['44～99',['44','55','66','77','88','99']],
      ].flatMap(([label,hands])=>compare(co250,label,id=>subset(shove(id+'SB','AQo'),hands).share)),
        '四手同花指 KQs、KJs、KTs、QJs。兩桌分別用排卡後剩下約 1.13 組和 1.48 組全下當分母，其他牌沒有列在圖上。')},
      {title:'同一批口袋對，88 想看到哪幾手？',paragraphs:[
        '大盲手上的牌換成 88，小盲的 44、55、66、77 都還在，這時候 88 對這一段估計有 81% 的攤牌權益。小盲也會推 88，不過你已經拿走兩張 8，六種花色組合只剩一種。',
        '把小盲全下的每一手都加回來。88 對小盲的勝率只多了不到一個百分點，AQo 卻少了五個多百分點。兩手相對強弱的順序已經交換，但單靠這張圖，還解釋不了 88 為什麼多接快一整手。',
        '大盲要冒出局的風險，後面的 CO 也可能加入。這裡的單挑試算只回答牌力遇到哪一段比較吃虧。真正拿來決定要不要付 33bb 的，還得看大盲在這個位置跟注和棄牌的錦標賽期望值。',
      ],chart:chart('暫時只看兩個盲位，大盲對小盲全下的估計權益',()=>['88','AQo'].flatMap(h=>
        compare(co250,h,id=>pct(shove(id+'SB',h).eq))),
        '每對起手牌用 25 萬次合法配牌與公牌試算，平手各分一半。沒有模擬 CO 的決策，也沒有把其他人蓋掉的暗牌從牌堆移走。')},
      {title:'同一位置再往泡沫走，AQo 還是少接嗎？',paragraphs:[
        '剩 250 人時，兩桌 AQo 跟注的 EV 都比蓋牌高，但 PKO 只高約 0.10 個獎金 EV 單位。一般賽的 88 則只高約 0.03，跟注率卻很低。小盲直接推的路線實在很少走到，頻率和 EV 排序有落差，可能受到求解收斂影響。',
        '換成剩 152 人，八家籌碼、開池和推的大小都一樣。一般賽的 AQo 只接約 2%，PKO 約 47%。這次換成 PKO 接得更多。除了小盲推的牌變了，CO 怎麼開、整場其他桌的籌碼和獎金結構也都得重新考慮。',
        '實戰若看到對方把小口袋對通通拿去跟注，卻常拿 KQ 直接推，AQo 想碰到的牌就回來了。這是調整方向。要知道大盲能不能跟得更寬，還要估原開池者拿哪些牌會跟進來。',
      ],chart:chart('大盲拿 AQo，跟注 EV 減去棄牌 EV',()=>[co250,co152].flatMap((pair,i)=>
        compare(pair,i?'152 人':'250 人',id=>gain(id+'jam-BB','AQo'))),
        'GTOW EV 是解庫的錦標賽期望值單位。正負號看同一桌的跟棄差，兩桌相減得不到賞金價格。',null,ev)},
    ],
    rule:'面對蓋住自己的全下，先確認唯一能淘汰的人還在不在。把對手的同花高牌和口袋對分開數，再看自己的牌最希望哪一群多一點。',
    transfer:'如果大盲改拿 99，PKO 的小盲願意推 88，對你有什麼好處？',
    resolution:'六組 88 都還有機會出現，按小盲推的比例約有 0.31 組。對上這一手，從拿 88 時雙方各約一半的贏面，變成拿 99 時自己有約 82%。這桌大盲拿 99 全接，跟比棄高約 3.33 GTOW EV。',
  },
  {
    id:'return-bounty-refund',title:'拿不到小盲的賞金，CO 的 KQs 為什麼從全蓋變成幾乎全接？',
    tags:['翻前','PKO','ICM','泡沫','CO','SB','BB','KQs','有效碼量'],
    focus:'KQs',thirdStudy:'third/11943/CO-jam-back/KQs/model/11617',
    nodeIds:[pkCO+'jam-back',co152[0]+'jam-back',...co152.map(id=>id+'jam-BB'),
      ...sb152,'k11943-CO','t11617-CO'],
    intro:'千人賽剩 152 人，你在 CO 有 24bb，拿 K♠️Q♠️ 開到 2bb。BTN 蓋，小盲有 36bb，推到 34bb。34bb 的大盲蓋掉，現在你關門。',
    question:'畫面上底池已經有 38bb，你要再付 22bb。如果把 22 除以 60，算出來的門檻為什麼太低？',
    feedback:'小盲推到 34bb，是因為大盲還在後面。輪到 CO，大盲已經放棄，桌上沒有任何人能再跟到 34bb。這個差額會影響你在爭多少錢，也決定誰能拿賞金。',
    sections:[
      {title:'多出來的 10bb 要先退回去',paragraphs:[
        '底池裡的小盲 34bb，只有 24bb 能和你配對。未被跟到的 10bb 退還，CO 再補 22bb，最後是兩家各 24bb，加上大盲和前注各 1bb，合計 50bb。只看籌碼需要 44% 權益，比剛才算的 36.7% 高了七個多百分點。',
        '小盲原本還留著 2bb，加上退回來的 10bb，輸了也有 12bb。換成 CO，輸掉這手就出局。PKO 這一把能拿賞金的是小盲。CO 不能把小盲頭上折算約 5.55bb 的賞金加進底池。',
        '兩種賽制的 CO 拿四組 KQs 都開到 2bb，現在付的價格也一樣。一般賽碰到這次全下，四組全部放棄。換成 PKO，幾乎四組都接。解釋這個變化，得從小盲的手牌找起。',
      ],chart:chart('大盲已蓋，CO 用整個開池範圍和單手 KQs 各接多少？',()=>[
        ...compare(co152,'整體',id=>rate(id+'jam-back','C')),
        ...compare(co152,'KQs',id=>rate(id+'jam-back','C','KQs')),
      ],'整體只多約八個百分點，KQs 卻幾乎整手換邊。前兩列只看當初開到 2bb 的牌，後兩列再限縮到 KQs。','call')},
      {title:'小盲少推 KJs，為什麼弱 K 反而更常出現？',paragraphs:[
        '假設小盲是 KJs 或 KTs。兩家都中 K，你的 Q 踢腳就能壓住他。這兩手是 KQs 很想看到的牌。一般賽小盲有約 87% 拿 KJs 推，PKO 只剩約 50%，乍看對你不利。',
        '小盲拿 KTs 全下的比例卻從約 23% 提高到 42%。你拿 K♠️，兩種同花 K 都各只剩三組。按實際頻率加總，KJs 和 KTs 確實從約 3.29 組減到 2.77 組。接下來還得看其他手牌少了多少。',
        '排除 K♠️Q♠️ 後，小盲所有推牌從 8.53 組縮到 5.52 組。光 A4s、A5s 就少了約 1.57 組。兩手弱 K 占整批全下的比例反而升到一半。組數變少，遇到全下時撞上它們的機會卻變高。',
      ],chart:chart('固定 CO 的 KQs，兩組牌各占小盲全下的多少？',()=>[
        ['KJs、KTs',['KJs','KTs']],['A4s、A5s',['A4s','A5s']],
      ].flatMap(([label,hands])=>compare(sb152,label,id=>subset(shove(id,'KQs'),hands).share)),
        'KQs 對兩手弱 K 約有 71% 權益，對兩手小 A 只有約 43%。把被移走的 A 高算進去，才能判斷少了幾組弱 K 有沒有吃虧。',null,'%',2)},
      {title:'換一手 88，剛才消失的牌又變得可惜了',paragraphs:[
        '對 88 而言，A4s、A5s 都只有一張比 8 大的牌。換成 KJs、KTs，兩張都能反超。剛才 KQs 樂見的變化，換成口袋對可能就不討喜了。',
        '把小盲所有全下組合加回去，各自移除和 CO 手牌衝突的組合。KQs 在 PKO 的估計單挑權益多了約兩個百分點，88 卻少了三個百分點。這裡每對起手牌用 25 萬次合法配牌和公牌估算，沒有重建已棄牌的暗牌。',
        '回到跟注決定，88 竟然也從不到 2% 跟變成約 76% 跟。一般賽的 88 明明有近六成權益，原解跟注比棄牌還少約 0.26 個獎金 EV 單位。打光出局和翻倍對名次獎金的影響不同，44% 那條線很難直接拿來選牌。',
      ],chart:chart('大盲已蓋，CO 對小盲全下範圍的估計攤牌權益',()=>['KQs','88'].flatMap(h=>
        compare(sb152,h,id=>pct(shove(id,h).eq))),
        '換成 PKO，88 跟注只比蓋牌多約 0.028 GTOW EV。能確認的事是兩手都更常接，其中一手的攤牌權益反而下降。')},
      {title:'連 KQo 都可以跟了嗎？',paragraphs:[
        '還是剩 152 人的 PKO。把 K♠️Q♠️ 改成 K♠️Q❤️，兩手都擋一張 K 和一張 Q。對手能推的 KJs、KTs 都各剩三組，整批全下也都約 5.52 組。',
        'KQo 對這批牌的估計權益卻只剩 53.9%。例如碰上 AQo，兩家都中 Q 還是輸踢腳，原本 KQs 多了兩張底牌一起做成同花的機會。對這手 AQo，KQs 約有 29.5%，KQo 約有 25.4%。',
        '結果 KQo 只跟約 9%。旁邊的 AJo 和 ATs 也有類似分界，後者的踢腳更小，卻更常跟。兩手的 EV 都離打平不遠，遇上不同的小盲，這部分最值得重新估。',
      ],chart:chart('只看 PKO 的 CO，跟注 EV 減去棄牌 EV',()=>['KQs','KQo','AJo','ATs'].map(h=>
        [h,gain(pkCO+'jam-back',h)]),
        '同花能讓接近邊界的牌換邊。GTOW EV 是這個決定的獎金期望值單位，不能直接讀成多賺幾個大盲。',null,ev)},
    ],
    rule:'面對蓋住自己的全下，先退掉多出的籌碼，再看哪些原本贏你的 A 高變少了。即使拿不到賞金，對方願意推的牌和自己輸掉籌碼的代價都可能跟著賽制變。',
    transfer:'能不能把這兩桌 KQs 的跟棄差額相減，當成自己在 PKO 得到的賞金價值？',
    resolution:'這一手 CO 的直接淘汰收入是零。兩桌固定的是八家籌碼和剩餘人數，桌外分布、獎金結構和小盲策略仍有差別。要單獨量出賞金的影響，還要固定那些條件重新求解。',
  },
  {
    id:'return-bounty-ace',title:'小盲拿 ATo 比 AJo 更常加到 6bb，為什麼被推卻只有 AJo 接？',
    tags:['翻前','PKO','ICM','剩 16%','BTN','SB','BB','ATo','AJo','4bet'],
    focus:'ATo',thirdStudy:'third/11964/BTN-catch/ATo/model/11623',
    nodeIds:[pkBTN+'catch',btn160[0]+'catch',...btn160.flatMap(id=>[id+'SB',id+'BB',id+'back']),
      'cold-11943-BTN-catch','cold-11617-BTN-catch','cold-11943-BTN-SB','cold-11617-BTN-SB'],
    intro:'千人賽剩 160 人。PKO 的 BTN 有 32bb，開到 2bb。你在小盲有 36bb，大盲還有 34bb。AJo 和 ATo 都能跟注，也都能加到 6bb。',
    question:'如果已經知道 BTN 全下時，AJo 可以跟、ATo 要放掉，該把哪一手放進小 3bet 的範圍比較多？',
    feedback:'先想像 BTN 根本沒有推。他可能把一手原本還有機會贏你的牌直接蓋掉，也可能帶著更小的踢腳付錢看翻牌。加到 6bb 的價值，有一部分在這些結果裡。',
    sections:[
      {title:'先加注和再接推，分別從哪一群牌算？',paragraphs:[
        '小盲第一次輪到時，ATo 的十二組有 84% 加到 6bb，大約十組。AJo 有三分之一先跟，只剩不到八組走小 3bet。兩手都能加注，但 ATo 加到 6bb 比平跟只多 0.00024 GTOW EV，沒有必要把 84% 當成非守不可的比例。',
        '加完還要經過大盲。他約 91% 棄牌，其餘會加到 12bb 或直接推到 34bb。這裡只沿著大盲蓋掉，BTN 再推到 32bb 的那條路往下看。',
        '現在剩下的 AJo 全接，ATo 卻全蓋。這個全接只限當初加到 6bb、又真的看到 BTN 推的 AJo。前面平跟的那四組左右，根本沒有遇到這個決定。',
      ],chart:chart('PKO 小盲先加到 6bb，再面對 BTN 全下，各選了幾成？',()=>[
        ...['ATo','AJo'].map(h=>[h+' 加注',rate(pkBTN+'SB','R6',h)]),
        ...['ATo','AJo'].map(h=>[h+' 接推',rate(pkBTN+'catch','C',h)]),
      ],'加到 6bb 時，兩家都有可能直接棄牌。最後一輪只能選擇攤牌或放棄，因此小 3bet 比例高的手，未必也是接推的主力。',['raise','raise','call','call'])},
      {title:'同樣中一對，誰會把較差踢腳帶到翻牌？',paragraphs:[
        '看對面的 BTN。KTo 幾乎都蓋，KJo 卻有九成多跟。小盲拿 AJo，如果翻牌兩家都中 J，KJo 願意付錢進來對你很有利。拿 ATo 想在一張 T 上收 KTo 的錢，往往還沒看到翻牌，對方已經離開。',
        '再看 BTN 也拿一張 A 的情況。拿 ATo 會跟這筆加注，拿 AJo 卻約七成推回來。所以小盲拿 AJo 還有機會讓 ATo 付錢。小盲拿 ATo，一旦看到全下，反而得防對方帶進來的 AJo。',
        '這也解釋了為什麼值得把平跟列入比較。加到 6bb 能先讓 KTo 放棄反超的機會，平跟則可能讓他繼續拿著較差的 T。大盲是否會加入、翻後小盲又得先行動，都會改變留下他的價值。',
      ],chart:chart('大盲棄牌後，BTN 怎麼回應小盲的 6bb？',()=>[
        ['KTo 蓋',rate(pkBTN+'back','F','KTo')],['KJo 跟',rate(pkBTN+'back','C','KJo')],
        ['ATo 跟',rate(pkBTN+'back','C','ATo')],['AJo 推',rate(pkBTN+'back','R32','AJo')],
      ],'每列都從 BTN 已經開到 2bb 的那手牌起算。KTo 和 KJo 在跟注範圍的差別，會改變小盲想從哪種頂對收錢。',['fold','call','call','jam'])},
      {title:'踢腳只大一級，接推時差在哪裡？',paragraphs:[
        '小盲拿 A♠️T🔷，BTN 還能有九組不同花 AJ。把小盲的 T🔷 換成 J🔷，三張 A 配三張 J 有九種，扣掉兩組同花，只剩七組不同花。乘上對手約七成的推牌率，原本約 6.30 組，現在剩 4.90 組。',
        '影響更大的是撞上這一手時誰領先。ATo 對 AJo 估計只有 27% 權益，小盲自己也拿 AJo 就是各半。當然，BTN 推 KTs 時反而是 ATo 更有利。單挑勝率要把所有牌都放回去，才知道踢腳帶來多少差別。',
        '和同樣剩 160 人的一般賽相比，固定小盲拿 AJo，BTN 全下裡的 AK、AQ 從約 19% 增到 26%。小盲能壓住踢腳的 KJ、QJ 則從約 13% 降到 3%。PKO 的這次全下，對兩手牌都比較難打。',
      ],chart:chart('小盲對 BTN 推 32bb 的整個範圍，估計攤牌權益',()=>['ATo','AJo'].flatMap(h=>
        compare(btn160,h,id=>pct(button(id,h).eq))),
        '兩桌都先加到 6bb。各自扣掉小盲的兩張牌，用每對起手牌 25 萬次模擬的權益加權，沒有把棄牌者的暗牌納入。',null,'%',2)},
      {title:'對手更難打，AJo 怎麼反而全接？',paragraphs:[
        '跟注要補 26bb，最後是 66bb 的底池，單算籌碼需要 39.4%。兩種賽制的 ATo、AJo 都超過這條線。可是小盲棄牌還有 30bb，跟了輸掉只剩 4bb，接近錢圈時這筆代價不能忽略。',
        'PKO 的小盲能淘汰 BTN。對方的賞金折算約 4.97bb，能增加贏下全局的價值，籌碼底池仍是 66bb。這兩桌的桌外碼量和獎金結構也不一樣，無法把 EV 的變化全算在這筆賞金上。',
        '一般賽的 AJo 約 21% 接，跟棄只差約 0.002 個獎金 EV 單位。換成 PKO，AJo 的跟注明顯優於蓋牌，ATo 卻仍少約 0.25。多了一個淘汰機會，兩手恰好分在跟棄邊界的兩側。',
      ],chart:chart('小盲補 26bb，跟注 EV 減去棄牌 EV',()=>['ATo','AJo'].flatMap(h=>
        compare(btn160,h,id=>gain(id+'catch',h))),
        'GTOW EV 是這份解的獎金期望值單位。一般賽 AJo 靠近打平，這個決定更容易受對方少推幾組 KJ、QJ 影響。',null,ev)},
    ],
    rule:'替小 3bet 挑牌時，把對手會直接蓋、會跟你看翻牌、會推回來的三群分開。拿 AJo 想留下的 KJo，未必會出現在接全下的那一關。',
    transfer:'只剩 152 人時，一般賽的 AJo 也幾乎全接。能說越靠近泡沫，小盲越該放寬嗎？',
    resolution:'剩 152 人的一般賽，小盲先加到 7bb，AJo 只有約 22% 走這條路。推回來要補 25bb。PKO 還是先加到 6bb，AJo 約 63% 走到這裡，要補 26bb。兩邊最後都常接，前面選進來的牌和當下價格卻不一樣。',
  },
  {
    id:'return-bounty-connectors',title:'小盲擋掉八組大 A，為什麼 AJo 還比 JTs 更難接 24bb？',
    tags:['翻前','PKO','ICM','泡沫','CO','SB','BB','AJo','JTs','阻擋效應'],
    focus:'AJo',thirdStudy:'third/11943/CO-catch/AJo/model/11617',
    nodeIds:[pkCO+'catch',co152[0]+'catch',...co152.flatMap(id=>[id+'back',id+'BB']),
      ...sb152,'k11943-CO','t11617-CO'],
    intro:'千人賽剩 152 人，CO 有 24bb，開到 2bb，BTN 蓋。你在小盲有 36bb，加到 5bb，34bb 的大盲棄牌，CO 推回 24bb。這是 PKO。你還有 31bb，跟注只要補 19bb，小盲是唯一有機會拿賞金的人。',
    question:'手上的 A 可以擋到 AA、AK、AQ，拿 AJo 應該比拿 JTs 更高興看到這次全下嗎？',
    feedback:'這張 A 擋住的牌，得先確認會不會推到 24bb。再看那些沒擋乾淨、還在對手範圍裡的大 A，你遇到它們有幾張牌可以用。',
    sections:[
      {title:'CO 拿 AA，為什麼不必急著推？',paragraphs:[
        '小盲加到 5bb，大盲已經蓋了。CO 可以只補 3bb，帶著 19bb 到翻牌，還能在小盲後面行動。直接推當然有機會立刻贏，但也會讓不少更差的牌現在就離開。',
        '像小盲的 A5s，如果走了加到 5bb 這條路，看到全下就蓋了。CO 拿 AA 選擇跟注，至少能把這手 A5s 留到翻牌。原解的 AA 全跟，KK 也幾乎都跟。反而 QQ、JJ 幾乎都推。',
        '所以小盲拿 A，不管本來能排除幾組 AA，現在這份全下範圍裡都沒有 AA 可以再扣。還有分量的，是 AK、AQ。這兩手無論同花或不同花，都幾乎整手推。',
      ],chart:chart('大盲蓋後，CO 拿到這些牌有多少推到 24bb？',()=>['AA','KK','QQ','AKo','AQo'].map(h=>
        [h,rate(pkCO+'back','R24',h)]),
        '這是已經開池、遇到小盲 5bb 的 CO。AA 不推不代表小盲可以放心打翻牌，反而是平跟範圍還留著這六組大牌。','jam')},
      {title:'八組大 A 消失了，還有二十四組要對付',paragraphs:[
        '小盲拿 J♠️T♠️，CO 的 AK、AQ 各有十六種花色配法，合計三十二組。小盲改拿 A♠️J🔷，每手都少了一張 A 可以配，變成十二組加十二組。這是 AJo 的確有用的地方。',
        '但剩下的二十四組碰上 AJo，發出一張 A，雙方中對，對手踢腳都比較大。JTs 發到一張 J 或 T 都有機會領先，還能靠順子和同花贏。光對這批 AK、AQ，估計攤牌權益就差了十四個百分點。',
        'JTs 也會阻擋口袋對。JJ 和 TT 原本各有六組，現在各剩三組。不過碰上 QQ，JTs 只有約 18% 權益。把 CO 的其他推牌放回來，原本十四個百分點的差距縮到約一個半。',
      ],chart:chart('小盲對 AK、AQ 這一段，以及對整批推牌的估計權益',()=>[
        ...['AJo','JTs'].map(h=>[h+' 對大 A',subset(coPush(h),bigAces).equity]),
        ...['AJo','JTs'].map(h=>[h+' 對全部',pct(coPush(h).eq)]),
      ],'拿 JTs 時，大 A 約占對手全下的一半。拿 AJo 時，還有約 42%。各組依實際推牌比例加權，單挑估算用每對起手牌 25 萬次配牌，未重建棄牌者的暗牌。')},
      {title:'只差一點權益，就足以改變跟棄嗎？',paragraphs:[
        '底池有 CO 的 24bb、小盲的 5bb、大盲和前注共 2bb。小盲再補 19bb，最後是 50bb。只算籌碼要 38% 權益。JTs 約 37.6%，連這個門檻都還差一點，解卻全接。',
        '這次小盲跟輸仍剩 12bb，跟贏能淘汰 CO。CO 的賞金折算約 3.97bb，沒有進到 50bb 的籌碼池裡。單挑模擬也沒有重現整桌的棄牌資訊，不能把差的那一點勝率直接當成賞金抵掉的成本。',
        '真正決定跟棄的是同一桌原解的 EV。AJo 跟比棄少約 0.064，JTs 卻多約 0.096。把 AJo 的兩張換成同一個花色，AJs 約有 39.5% 權益，連跟注的優勢都超過了 JTs。',
      ],chart:chart('小盲已加到 5bb，補 19bb 跟注比棄牌多多少？',()=>['AJo','JTs','AJs','KJs'].map(h=>
        [h,gain(pkCO+'catch',h)]),
        '圖上是 GTOW EV，解庫的錦標賽獎金期望值。這個結果只適用於小盲確實有拿來加到 5bb 的組合。',null,ev)},
      {title:'說 JTs 全接，為什麼實際只接了一組多？',paragraphs:[
        '倒回第一次行動。小盲拿到四組 JTs，約 68% 先跟 CO 的開池，只有 32.35% 加到 5bb。因此真的拿到這條線上的 JTs，全接也只有約 1.29 組。這裡算的是小盲自身留下多少牌，還沒乘對手選擇全下的機會。',
        '換成同桌籌碼、同樣剩 152 人的一般賽，小盲的 JTs 和 AJs 都直接平跟。到了 CO 推回來這一步，找不到這兩手，不能讀成它們看到全下就棄牌。兩桌都能比較的 AJo，則都是加小後遇到推就蓋。',
        '這兩份解用相同大小的 3bet，分配進來的牌已經不同。桌外籌碼分布和獎金結構也有差別。要把 PKO 的接推策略用在自己的牌局，最好先確認平常的小 3bet 有沒有包含這些同花牌。',
      ],chart:chart('回到第一個決定，小盲面對 CO 開池有多常加到 5bb？',()=>['AJo','JTs'].flatMap(h=>
        compare(sb152,h,id=>rate(id,'R5',h))),
        '一般賽的 JTs 是在這裡選擇平跟。PKO 的 JTs 加到 5bb 和跟注只差 0.00024 GTOW EV，兩個打法都有保留的理由。','raise')},
    ],
    rule:'接全下時，一張 A 能拿掉多少大牌只是第一步。還要看被擋掉的牌是否真的全下，留下的那些牌會不會讓自己的 A 中對還輸。',
    transfer:'如果對方平常更常把 QQ 留在平跟，其他推牌分量不變，JTs 會更難接嗎？',
    resolution:'按這個假設，JTs 對 QQ 只有約 18% 權益，遠低於對整個範圍的約 38%。少遇到 QQ，單挑勝率反而提高。若對方把 AA、KK 改放進全下，得把換進來的手牌一起重算。',
  },
];
