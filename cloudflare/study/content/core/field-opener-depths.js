import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {byDepth,callEV,equity} from './rfi-evidence.js';
import {percent,versus,equityWithout} from './defence-ranges.js';
import {round} from '../preflop/field-squeeze-evidence.js';

const seats=['UTG+1','LJ','HJ','CO','BTN'];
const bySeat=read=>seats.map(p=>[p,read(p)]);
const reRaise=(p,d=30)=>'d'+d+'-UTG-'+p+'-2';
const back=p=>'d30-UTG-'+p+'-3';
const button={
  25:'br-d25-UTG-BTN-2-R6.1-F-F',30:back('BTN'),
  35:'br-d35-UTG-BTN-2-R6.6-F-F',40:'br-d40-UTG-BTN-2-R6.8-F-F',
  50:'d50-UTG-BTN-3',60:'br-d60-UTG-BTN-2-R7.5-F-F',
  80:'d80-UTG-BTN-3',100:'br-d100-UTG-BTN-2-R8-F-F'
};
const afterJam=d=>d===30||d===50?'d'+d+'-UTG-BTN-4jam':button[d]+'-RAI';
const early='UTG+1';
const tags=['翻前','Chip EV','UTG','BTN','3bet','4bet'];
const suitedFive='A5s';
const switchSeats=[early,'BTN'];

const jack={
  slug:'return-jack',topic:'threebet',focus:'AJo',
  title:'30bb，後位更少加到 6.3bb，UTG 的 AJo 怎麼反而更常跟？',
  aim:'固定 6.3bb 的價格，分清楚對手多常加注，以及真正加注的範圍裡有哪些 A',
  tags:[...tags,'30bb','35bb','40bb','50bb','60bb','UTG+1','LJ','HJ','CO','AJo','KQo'],
  nodeIds:[back(early),...seats.slice(1).map(back),...seats.map(p=>reRaise(p)),...[35,40,50,60].map(d=>button[d])],
  focusByNode:Object.fromEntries(seats.map(p=>[reRaise(p),'ATo'])),
  holding:'AsJd',
  intro:'UTG 拿 A♠️J🔷 開到 2.1bb。坐在左手邊的 UTG+1 加到 6.3bb，其他人都棄牌，輪回 UTG，AJo 全部棄牌。換成 BTN 加到一樣的 6.3bb，AJo 卻每次都跟注。',
  question:'聽到這裡，很容易猜 BTN 加到 6.3bb 的範圍比較寬。真的有比較寬嗎？',
  feedback:'先看每一個位置拿到牌之後，多常選擇這個尺寸。接著再把 UTG 的 AJo 放回去，看真正會打到哪些牌。',
  sections:[
    {
      title:'這個尺寸，越後面用得越少',
      paragraphs:[
        '8 人桌，每人 30bb，固定 UTG 開池。依序把 3bet 的人換成 UTG+1、LJ、HJ、CO、BTN。輪到這個人時，前面只有 UTG 入池。',
        '先只算加到 6.3bb。這樣五個位置面對的是同一筆開池，UTG 也都會收到同樣的價格。',
        'UTG+1 有 5.14% 加到 6.3bb，到了 BTN 只剩 4.20%。BTN 還有 1.08% 會直接推，平跟也從 UTG+1 的 4.35% 增加到 14.66%。把全下也算進 3bet，BTN 約有 5.28%，比 UTG+1 的 5.14% 還高。真正變少的是加到 6.3bb 的牌。'
      ],
      chart:chart('面對 UTG 開到 2.1bb，各位置加到 6.3bb 的比例',()=>bySeat(p=>rate(reRaise(p),'R6.3')),
        '每列都是輪到該位置時的全範圍。只算非全下 3bet，沒有把全下加進來。','raise')
    },
    {
      title:'輪回 UTG，便宜的部分在哪裡？',
      paragraphs:[
        '其他人都棄牌，現在底池有 10.9bb。UTG 只要再補 4.2bb，就能看 15.1bb 的翻牌。兩家各剩 23.7bb，UTG 翻後先行動。這幾個條件五次都一樣。',
        '如果只看加注頻率，越少加注好像就應該越尊重。把五桌 UTG 整體平跟的比例放在一起，方向卻是反過來的。',
        '面對 BTN 的加注，UTG 比遇到 UTG+1 加注時更常平跟，頻率相差約 16%。原本會推的一小段改跟，更多是把面對前位會棄掉的牌留了下來。要找原因，就要先看是哪一類牌得到比較好的對手。'
      ],
      chart:chart('其他人都棄牌，UTG 面對各位置 6.3bb 的平跟率',()=>bySeat(p=>rate(back(p),'C')),
        'UTG 面對 UTG+1 棄牌 37.58%，面對 BTN 只棄牌 23.54%。價格沒有變。','call')
    },
    {
      title:'先拿 AJo 試著找分界',
      paragraphs:[
        'UTG 拿 AJo，最怕哪幾手大牌？對方有 AQ 或 AK，翻到一張 A，很容易兩家一起中對，自己的 J 卻不夠大。',
        '如果對手的加注範圍多了一批 AT，情況就調過來。現在同樣翻到 A，比較有機會向踢腳較差的牌拿價值。',
        '從 HJ 開始，AJo 有一小部分平跟，到了 CO 已經跟超過一半，碰到 BTN 則全部跟。先拿這個順序當線索，再去看剛才想到的 AQ 和 AT 有沒有真的換位。'
      ],
      chart:chart('UTG 拿 AJo，被加到 6.3bb 之後跟多少',()=>bySeat(p=>rate(back(p),'C','AJo')),
        '這裡剩下的部分全部棄牌。UTG 的 AJo 沒有拿去回推。','call')
    },
    {
      title:'加注範圍裡，AQo 少了，ATo 多了',
      paragraphs:[
        '先比兩端。UTG+1 拿 AQo，七成多會用 6.3bb。拿 ATo，這個尺寸完全不出現。到了 BTN，AQo 只剩兩成多，卻拿了一半的 ATo 來加注。',
        'AQo 和 ATo 都是不同花的十二組牌。即使總加注量只少一點，光是這兩手怎麼分，就足以讓 UTG 拿 AJo 時的處境很不一樣。',
        'UTG+1 加注後，還有六家沒表態。換成 BTN 加注，只剩兩盲還沒行動，後面再有人拿到強牌的機會少了，也比較有空間拿一部分較弱的不同花 A 主動加注。'
      ],
      chart:chart('拿到 AQo 或 ATo，有幾成選擇加到 6.3bb',()=>switchSeats.flatMap(p=>
        ['AQo','ATo'].map(h=>[p+' '+h,rate(reRaise(p),'R6.3',h)])),
        '這次每列從對手拿到指定牌型開始算。要知道 UTG 的 AJo 受益多少，還得放回其他手牌。','raise')
    },
    {
      title:'如果 BTN 沒有拿 ATo 加注呢？',
      paragraphs:[
        '先假設兩家直接攤牌，分別按 UTG+1 和 BTN 加到 6.3bb 的組合數估算。UTG 拿 AJo，對 UTG+1 加注的範圍有 38.02% 權益，換成 BTN 提升到 43.42%。',
        '現在把 BTN 所有的 ATo 拿走，其他手牌權重保持原樣，剩下的重新算成百分比。再拿 KQo 做同樣的比較。',
        'AJo 的權益下降約 3.3%，KQo 卻只掉約 0.3%。對手少了一手 AT，最可惜的是原本能壓住它踢腳的 AJ。這能解釋為什麼面對 BTN，AJo 全部跟注，KQo 還有四成多棄牌。',
        '這裡只移除指定手牌，沒有替 BTN 重新選擇拿什麼來加注。估算已扣除 UTG 的兩張牌，沒有加入其他人的棄牌資訊和翻後下注。'
      ],
      chart:chart('UTG 面對 BTN 的 6.3bb，拿掉 ATo 前後的攤牌權益',()=>['AJo','KQo'].flatMap(h=>{
        const g=versus(reRaise('BTN'),h,'R6.3');
        return [[h+' 原範圍',percent(g.eq)],[h+' 去掉 ATo',equityWithout(g,['ATo'])]];
      }),'比較同一手的前後兩列。兩手都會遇到較少的 A，受影響的程度差很多。')
    },
    {
      title:'有 43% 權益，平跟怎麼只多賺一點？',
      paragraphs:[
        'UTG 補 4.2bb，成本占跟完底池的 27.81%。如果跟完就能攤牌，43% 的確很夠用。',
        '實際跟完還有 23.7bb。翻牌沒中，面對下注有時得放掉自己的權益。中了一對 A，還可能在落後 AK、AQ 時繼續跟注。這些都會影響平跟的價值。',
        '面對 UTG+1 的再加注，平跟明顯吃虧。換 HJ 或 CO 再加注，平跟與棄牌的 EV 幾乎一樣。即使面對 BTN 每次都跟，也只比棄牌多賺 0.012bb。遇到這種邊界，不需要把 19%、65% 當成穩定的分界點，混合頻率也可能受收斂影響。'
      ],
      chart:chart('UTG 拿 AJo 跟到 6.3bb，比棄牌多賺多少',()=>bySeat(p=>callEV(back(p),'AJo')),
        '相對於現在棄牌，前面已經放的 2.1bb 不會再多扣一次。','call','bb')
    },
    {
      title:'對手固定在 BTN，多帶一些籌碼再看一次',
      paragraphs:[
        '30bb 碰到 BTN 的 6.3bb，AJo 這次選擇全部跟注。加深到 40bb，開池改成 2.3bb，BTN 加到 6.8bb，AJo 還是大多數跟。',
        '50bb BTN 加到 6.9bb，AJo 平跟和棄牌的 EV 幾乎相同，已經有約兩成改加到 16bb。60bb BTN 加到 7.5bb，平跟開始有比較清楚的損失。',
        '所以實戰遇到一個比較少加注的 BTN，先想他少掉的是 AQo，還是 ATo 這種會被自己壓住的牌。再確認深度。假如連 ATo 都沒在加，原本這一點平跟的優勢，就更不值得放心套用。'
      ],
      chart:chart('UTG 拿 AJo 只面對 BTN，平跟相對於棄牌的 EV',()=>byDepth([30,35,40,50,60],d=>callEV(button[d],'AJo')),
        '由淺到深，BTN 分別加到 6.3、6.6、6.8、6.9、7.5bb。每桌都用該深度原本的解。','call','bb')
    }
  ],
  transfer:'假設兩個對手都只有 5% 會 3bet，一個人幾乎不拿 ATo，一個人拿了一半。UTG 拿 AJo 時，先想自己希望哪一個人坐在後面。',
  resolution:'這五個位置加到 6.3bb 的比例越來越低，UTG 的跟注卻增加。AJo 最喜歡看到的轉變，是對手加注時少掉 AQo，換進 ATo。',
  rule:'同樣大小的 3bet，先看自己的牌會壓到誰，又會被誰壓住。只看對手多常加注，很容易把平跟的方向看反。'
};

const mid=[25,30,35,40,50];
const nonAllIn={50:'R16',60:'R16.9',80:'R20.9',100:'R21'};

// Sensitivity only. Fix A5s at 30% when called and keep both blinds and
// 1bb of antes in the pot. The observed aggregate fold rate is not an input.
function needed(d,target){
  const id=button[d];
  const lose=nodes[afterJam(d)].pot-nodes[id].pot-.30*(2*d+2.5);
  return percent((lose+target)/(nodes[id].pot+lose));
}

const five={
  slug:'return-five',topic:'threebet',focus:suitedFive,
  title:'UTG 的 A5s 從 25bb 一路推到 40bb，50bb 的 BTN 更常棄牌，怎麼反而不推？',
  aim:'把全下被跟的代價、能拿到的棄牌和保留平跟的價值放在一起比較',
  tags:[...tags,'25bb','30bb','35bb','40bb','50bb','60bb','80bb','100bb','A5s','AQo'],
  nodeIds:[button[40],...mid.filter(d=>d!==40).map(d=>button[d]),...mid.map(afterJam),
    'd50-UTG-BTN-4',button[60],button[80],button[100]],
  focusByNode:{...Object.fromEntries(mid.map(d=>[afterJam(d),'AQo'])),'d50-UTG-BTN-4':'AQo'},
  holding:'Ad5d',
  intro:'UTG 拿 A🔷5🔷 開到 2.3bb，BTN 加到 6.8bb，兩盲都棄牌。40bb，UTG 有九成多直接推。加深到 50bb，BTN 只多加了 0.1bb，A5s 卻全部改成平跟。',
  question:'是 BTN 有更多牌會跟注全下，讓 UTG 不敢全下了嗎？',
  feedback:'先挑一手會被 A5s 逼到難決定的牌。再算一下，讓這手牌棄牌，增加的棄牌率夠不夠彌補多投入的籌碼。',
  sections:[
    {
      title:'從 25bb 開始，先確認 A5s 真的走得到這裡',
      paragraphs:[
        '這幾桌的 UTG，四組 A5s 都會先開池。25bb、30bb 開到 2.1bb，35bb 開到 2.2bb，40bb 和 50bb 開到 2.3bb。',
        'BTN 加到 6.1、6.3、6.6、6.8、6.9bb。只看 BTN 選了非全下 3bet、兩盲都棄牌，這時候 UTG 的 A5s 有多少會直接推？',
        '25bb 到 35bb 全部推，40bb 還有 94.5%。到 50bb，解裡可以平跟，也可以加到 16bb，A5s 卻全選平跟。先看前面這些全下在向哪類手牌施壓。'
      ],
      chart:chart('UTG 拿 A5s，面對 BTN 的非全下 3bet 直接推多少',()=>byDepth(mid,d=>rate(button[d],'RAI',suitedFive)),
        '五桌小盲和大盲都已經棄牌。現在只需過 BTN 這一關。','jam')
    },
    {
      title:'如果 BTN 是 AQo，什麼時候開始棄牌？',
      paragraphs:[
        'UTG 拿 A5s，碰到 AQo 跟注，即使翻到 A，踢腳還是落後。要是能讓 AQo 棄牌，就能直接拿下原本很難靠一對 A 贏到的底池。',
        '25bb BTN 已經放了 6.1bb，再跟注要補 18.9bb。最後兩家各 25bb，加上大小盲和前注 2.5bb，總共 52.5bb，門檻是 36%。',
        '30bb 要補 23.7bb 打 62.5bb，門檻升到 37.92%。這時 BTN 的 AQo 跟注比棄牌少 0.032bb，已經在分界附近。往後幾桌，跟注全下的損失一路擴大。',
        '這裡 BTN 在對付的是 UTG 全部推進來的牌。它如果知道對方剛好只有 A5s，當然不會做出相同決定。'
      ],
      chart:chart('BTN 拿 AQo，跟注 UTG 的 4bet 全下比棄牌多賺多少',()=>byDepth(mid,d=>callEV(afterJam(d),'AQo')),
        '25bb 的 AQo 還能跟注。從 30bb 開始，這份解裡的 AQo 都會棄牌。','call','bb')
    },
    {
      title:'A5s 能打掉 AQo，直接推就一定划算嗎？',
      paragraphs:[
        '40bb，UTG 如果不推，還可以跟 4.5bb 看翻牌。50bb 只要跟 4.6bb。A5s 能做堅果同花，也有機會用 A 做成最小的順子。平跟本來就有價值。',
        '所以要把推的 EV 減去平跟的 EV。前四桌雖然幾乎都推，每次多賺的錢其實都不到 0.03bb。',
        '50bb 如果直接推，會比跟少賺 0.338bb。這個差比前面大得多。看起來 BTN 的 AQo 更不願意跟注，怎麼 UTG 推的價值反而掉下來？'
      ],
      chart:chart('UTG 的 A5s 推比跟多賺多少',()=>byDepth(mid,d=>gap(button[d],suitedFive,'RAI','C')),
        '接近零時，混合比例容易受求解收斂影響。50bb 的平跟優勢比較清楚。',null,'bb')
    },
    {
      title:'BTN 的確更常棄牌',
      paragraphs:[
        '看完 AQo，再把 BTN 加進來的其他牌放回去。這時先把 UTG 的兩張牌蓋住，看 BTN 面對完整 4bet jam 範圍，有多少真的會棄牌。',
        '40bb，BTN 已經棄掉超過一半的牌。50bb 時棄得更多，兩桌的棄牌率相差約 3.6%。從 25bb 到 50bb，一路都在增加。',
        '但每次讓 BTN 棄牌，40bb 的 UTG 收到 11.6bb，50bb 收到 11.7bb。對手棄牌時只多拿 0.1bb。被跟注時，自己放進去的卻多了整整 10bb。'
      ],
      chart:chart('UTG 全下，BTN 從自己的非全下 3bet 裡棄牌多少',()=>byDepth(mid,d=>rate(afterJam(d),'F')),
        '這是 BTN 整體的回應。實際拿 A5s 會移除部分組合，不能直接把圖上的比例當成這一手拿到的棄牌率。','fold')
    },
    {
      title:'試算一次，多帶 10bb 需要多少額外棄牌？',
      paragraphs:[
        '先做一個算術練習。假設兩桌 A5s 被跟注時都能分回最後底池的 30%，固定這一項，單獨看多帶 10bb 的代價。',
        '40bb 還要放 37.7bb，最後底池 82.5bb。分回三成是 24.75bb，所以被跟一次平均少 12.95bb。BTN 棄牌時可以拿下 11.6bb。要讓推和棄牌打平，BTN 的棄牌率得有 12.95 ÷（12.95＋11.6），約 52.75%。',
        '50bb 同樣算法，被跟一次平均少 16.95bb。要和棄牌打平，已經需要 59.16% 的棄牌。再把平跟本來能賺的錢加進去，門檻還要提高。',
        '這個假設下，想追上平跟，兩桌需要的棄牌率相差約 5.25%。這只是說明為什麼多拿一些棄牌仍可能不夠。實際被跟的權益和阻擋效應會跟著兩套範圍變動。'
      ],
      chart:chart('假設被跟注時權益固定 30%，需要的棄牌率',()=>[40,50].flatMap(d=>[
        [d+'bb 與棄牌打平',needed(d,0)],[d+'bb 與平跟打平',needed(d,callEV(button[d],suitedFive))]
      ]),'追上平跟時，40bb 還要多賺 0.483bb，50bb 要多賺 0.231bb。這兩列是試算門檻，實際棄牌率還要看對手如何回應。')
    },
    {
      title:'回到 50bb，能不能只加到 16bb？',
      paragraphs:[
        'UTG 已經開到 2.3bb，加到 16bb 要再投入 13.7bb。這筆加注也能趕走一些牌。BTN 的 AJo 和 KQo 面對 16bb 都會棄牌，原本很怕全下的 AQo 卻有約 98% 會跟。',
        '因此用較小尺寸 4bet 和直接推，能趕走的牌不同。看 UTG 的 A5s 怎麼在這三個選項裡分配。',
        '加到 16bb 仍然比棄牌多賺 0.206bb。平跟已經能賺 0.231bb，直接推卻連棄牌都比不上。這手牌在 50bb 全部選擇跟注，最先該注意的是推的代價，跟注和加到 16bb 的差距小得多。'
      ],
      chart:chart('50bb UTG 拿 A5s，三個選項各比棄牌多賺多少',()=>['C','R16','RAI'].map((c,i)=>
        [['跟到 6.9bb','加到 16bb','推 50bb'][i],gap(button[50],suitedFive,c,'F')]),
        '平跟保留了翻後的價值，4bet 也能爭取到部分棄牌。',['call','raise','jam'],'bb')
    },
    {
      title:'再加深，A5s 會重新開始加注',
      paragraphs:[
        '60bb、80bb 和 100bb，A5s 都不直接推了。保留後手的 4bet 卻一路增加，到了 100bb 有超過三分之一會加到 21bb。',
        '這幾桌 A5s 平跟和 4bet 的 EV 彼此只差 0.003bb 以內。手上這張 A 可以減少一部分強 A，平跟還保留做堅果花的機會，所以兩邊都有合理的用途。',
        '看到深碼的 A5s 出現在 4bet 範圍，先把尺寸看清楚。40bb 拿它推到底，和 100bb 拿它加到 21bb，留給對手的選項、自己下一次還要面對的決定都不同。'
      ],
      chart:chart('UTG 拿 A5s，用非全下 4bet 的比例',()=>byDepth([50,60,80,100],d=>rate(button[d],nonAllIn[d],suitedFive)),
        '四桌的 4bet 尺寸依序是 16、16.9、20.9、21bb，其餘 A5s 都平跟。','raise')
    }
  ],
  transfer:'想拿同花小 A 反推，先找出能打掉哪些踢腳更大的 Ax。再看要多冒多少風險，並把平跟本來能賺的 EV 也算進去。',
  resolution:'40bb 加深到 50bb，BTN 真的蓋得更多。UTG 拿 A5s 被跟注時的風險也增加，直接推從略贏平跟變成少賺 0.338bb。',
  rule:'全下多拿到多少棄牌，要和被跟的代價一起看。手上還能平跟，就把平跟也當成要超過的門檻。'
};

const hundred={
  'UTG+1':'br-d100-UTG-UTG+1-2-R8-F-F-F-F-F-F',
  LJ:'x-MTTGeneral-100.0-R2.3-F-R8-F-F-F-F-F',
  HJ:'x-MTTGeneral-100.0-R2.3-F-F-R8-F-F-F-F',
  CO:'br-d100-UTG-CO-2-R8-F-F-F',BTN:button[100]
};
const reply=p=>(hundred[p].startsWith('x-')?'br-':'')+hundred[p]+'-R21';

const queen={
  slug:'return-queen',topic:'threebet',focus:'AQo',
  title:'100bb，UTG 和 BTN 都有 AQo。加到 8bb，再加到 21bb，誰留下的組合多？',
  aim:'一手牌換兩個位置看，分清楚輪到自己時跟了幾成，以及前一步究竟帶進多少組',
  tags:[...tags,'100bb','UTG+1','LJ','HJ','CO','AQo','AQs','KQo'],
  nodeIds:[...seats.map(p=>hundred[p]),...seats.map(p=>reRaise(p,100)),...seats.map(reply)],
  holding:'AhQs',
  intro:'UTG 開到 2.3bb，UTG+1 加到 8bb。後面都棄牌，UTG 拿 A❤️Q♠️ 有四分之三會棄牌。把 3bet 的人移到 BTN，價格還是 8bb，UTG 卻只棄牌 19%。',
  question:'UTG 如果加到 21bb，換成對手拿 AQo，哪個位置會留最多 AQo 進翻牌？',
  feedback:'一手牌分兩次看。先看 UTG 的 AQo 該怎麼回應 8bb，再換到對面，從他第一次拿到 AQo 開始算。',
  sections:[
    {
      title:'誰加到 8bb，UTG 最常棄牌？',
      paragraphs:[
        '從 UTG+1 到 BTN，五個位置都能對 UTG 加到 8bb。實際加注的比例也很接近，最低 5.50%，最高 5.83%。',
        '前面那次開池已經放了 2.3bb。現在平跟要補 5.7bb，最後會有 18.5bb，兩家各剩 92bb。UTG 翻後都得先行動。',
        '越靠近 BTN，UTG 的 AQo 越少棄牌。加注尺寸和整體加注率都差不多，為什麼回應可以差這麼多？'
      ],
      chart:chart('UTG 拿 AQo，面對各位置 8bb 的棄牌率',()=>bySeat(p=>rate(hundred[p],'F','AQo')),
        '每一列剩下的 AQo 都分在平跟和加到 21bb，沒有直接推 100bb。','fold')
    },
    {
      title:'同樣 5% 到 6%，換進了哪些牌？',
      paragraphs:[
        'UTG+1 拿 AQo，有 56.5% 加到 8bb，AJo 卻只有 2.5%。到了 BTN，AQo 降到 12%，AJo 反而有 27%。如果 UTG 拿 AQo，當然希望對手有更多 AJ。',
        '把 UTG 的兩張牌扣掉，其他手牌照各位置加到 8bb 的比例加權。先假設可以直接發到河牌，看看 UTG 的 AQo 在哪幾桌比較舒服。',
        '從 UTG+1 到 BTN，AQo 的攤牌權益提高約 3.8%。這裡只比較兩邊手牌碰在一起的結果，沒有把其餘玩家的棄牌、翻後位置和下注算進去。'
      ],
      chart:chart('UTG 的 AQo 對各位置 8bb 範圍，估算攤牌權益',()=>bySeat(p=>equity(reRaise(p,100),'AQo','R8')),
        '對 BTN 甚至稍微超過一半。能不能把權益轉成收益，還要看翻後怎麼打。')
    },
    {
      title:'隔壁的 AQs 和 KQo 呢？',
      paragraphs:[
        '跟注到 8bb 以後，還有將近五個底池的錢。UTG 拿 AQo，如果翻牌出 A，遇到 AK 仍會輸踢腳。沒有中對時，也少了直接用兩張底牌聽堅果花的機會。',
        '把 Q 換成同花，AQs 平跟比棄牌多賺超過 1.5bb。反過來把 A 降到 K，KQo 即使面對 BTN，平跟還是會虧。',
        '夾在中間的 AQo，對五個位置平跟和棄牌的 EV 差都沒有超過 0.001bb。第一張圖的棄牌率從 75% 降到 19%，看起來很驚人，真正的邊界其實非常窄。'
      ],
      chart:chart('UTG 跟到 8bb 比棄牌多賺多少',()=>switchSeats.flatMap(p=>
        ['AQs','KQo'].map(h=>[p+' 加，'+h,callEV(hundred[p],h)])),
        '只換一個花色條件或一級高牌，平跟的價值就能從明顯正值走到負值。','call','bb')
    },
    {
      title:'UTG 也會拿 AQo 再加到 21bb',
      paragraphs:[
        'UTG 拿 A 和 Q，能減少對手出現 AA、QQ 和 AK 的組合。遇到 8bb 的再加注，除了平跟和棄牌，也可以再加到 21bb，爭取直接拿下底池。',
        '原本越靠近 BTN 越少棄牌的 AQo，大部分回到平跟。加到 21bb 的比例也從 4.5% 一路增加到 18.5%。',
        '這五桌加到 21bb，相對於棄牌也都差不到 0.002bb。AQo 平跟、棄牌或再加注的 EV 都很接近，具體比例可能受求解收斂影響。'
      ],
      chart:chart('UTG 拿 AQo，收到 8bb 再加到 21bb 的頻率',()=>bySeat(p=>rate(hundred[p],'R21','AQo')),
        '到這裡為止，AQo 一直都在 UTG 手上。接著把這手牌交給原本加到 8bb 的人。','raise')
    },
    {
      title:'換手了。現在有幾組 AQo 會收到 21bb？',
      paragraphs:[
        '把 UTG 的手牌蓋住。這一次指定 UTG+1 拿 AQo，或是指定 BTN 拿 AQo。兩個位置拿到牌時，都有十二組可以分配。',
        'UTG+1 有 56.5% 先加到 8bb，粗算會有 6.78 組。BTN 只有 12% 先加，留下約 1.44 組。先跟 2.3bb 的 AQo，都不會走到現在這個決定。',
        '把求解資料在下一步實際留下的權重列出來。上一輪顯示的百分比有取位，乘回十二組和這裡可能會有一點差距。'
      ],
      chart:chart('各位置先加到 8bb，遇到 21bb 時帶來幾組 AQo',()=>bySeat(p=>nodes[reply(p)].hands.AQo.reach),
        '這裡計算每個位置自己的範圍權重，還沒有指定 UTG 的兩張底牌。',null,'組')
    },
    {
      title:'同樣再補 13bb，BTN 拿 AQo 幾乎都跟注',
      paragraphs:[
        'UTG 再加到 21bb，這次輪到有位置的人決定。跟 13bb 之後，底池有 44.5bb，兩家各剩 79bb，翻牌時只剩大約 1.78 個底池。',
        '如果只看這一步，BTN 的 AQo 幾乎全部跟注。UTG+1 則是大部分放棄。前面選擇先加到 8bb 的人，現在收到的 UTG 回應範圍也不同。',
        '這裡有一個很容易弄反的地方。跟注比例越高，就代表預期會在翻牌看到越多 AQo 嗎？回到上一張圖，每個位置手上可以拿來跟的組數並不相同。'
      ],
      chart:chart('各位置的 AQo 已加到 8bb，再平跟 21bb 的比例',()=>bySeat(p=>rate(reply(p),'C','AQo')),
        '只統計平跟 21bb。有些牌還會再加一次，那些組合先不計入。','call')
    },
    {
      title:'把這兩個比例接起來，最多的是 LJ',
      paragraphs:[
        'BTN 帶進來約 1.44 組，跟了 96.67%，最後約有 1.39 組。UTG+1 帶進來約 6.79 組，即使只跟 27.03%，最後還有約 1.84 組。',
        '中間的 LJ 有 6.12 組加到 8bb，收到 21bb 約四成跟。兩個數字相乘，保留約 2.41 組，反而是五個位置中最多的。',
        '這些是各家在自己範圍裡分給這條行動線的組數。要問翻牌實際遇到 AQo 的機率，分母還要換成對方全部平跟 21bb 的組合，並扣掉自己的底牌和公共牌。'
      ],
      chart:chart('各位置兩次行動之後，平跟 21bb 的 AQo 權重',()=>bySeat(p=>{
        const n=nodes[reply(p)];
        return round(comboWeight('AQo',n.hands.AQo,n.actions.findIndex(a=>a.code==='C')));
      }),'跟注率最高的是 BTN，沿著這條線留下最多組 AQo 的是 LJ。','call','組')
    },
    {
      title:'拿 AQo 面對 21bb，哪個位置平跟明顯比棄牌有利？',
      paragraphs:[
        'UTG+1 到 CO，AQo 跟 21bb 和棄牌都只差 0.003bb 以內。BTN 則是跟注比棄牌多賺 0.112bb。最後一個位置的平跟有比較清楚的 EV 支持。',
        '拿這個結果回頭看前面的兩張圖，就能分開三個問題。輪到自己時最值得跟的是誰？自己的範圍裡還有幾組能跟？看翻牌時，有多常會遇到這手牌？',
        '第一個問題看 EV。第二個問題沿著前面的行動算組合。第三個問題才需要把翻牌時對手留下的所有手牌放回來。'
      ],
      chart:chart('原本 3bet 的人拿 AQo，跟 21bb 相對於棄牌',()=>bySeat(p=>callEV(reply(p),'AQo')),
        '前四個位置都很接近，BTN 平跟的價值比較明顯。','call','bb')
    }
  ],
  transfer:'下次看到一手牌面對 4bet 幾乎全部跟注，先回到上一步找它有沒有大量 3bet。上一輪很少加注的牌，這一輪就算全部跟注也可能只有一兩組。',
  resolution:'100bb UTG 拿 AQo，對後位的 8bb 比較願意繼續。換成對手拿 AQo 跟注 21bb，BTN 的跟注率最高，卻只帶了約 1.39 組進翻牌，LJ 有約 2.41 組。',
  rule:'沿每一個位置自己的行動算權重。前一步留下的組數，才是下一步能分配的起點。'
};

export const openerDepths=[jack,five,queen];
