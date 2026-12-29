import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {changesByHand} from '../final/field-evidence.js';
import {ev,points,pressure,versus,edges} from './final-figures.js';

const first='f17214-BTN',second='f17213-BTN',third='ft-1334-BTN';
const chip15='f7941-BTN',chip20='f7949-BTN';
const againstTwo='ft-7949-BTN-SB-R2',againstShove='ft-7949-BTN-SB-RAI';
const small='ft-17213-BTN-SB-R2',sbCall='ft-17213-BTN-SB-R25',bbCall='ft-17213-BTN-BB-R25';
const tags=['千人賽','Chip EV','非對稱碼量','BTN','SB','BB','25bb','開池'];
const reference=[first,second,third,chip15,chip20];

// A hand that only changes raise sizes stays inside the opening range.
const openingDelta=(from,to,hands)=>changesByHand(from,to,'fold',hands).map(([hand,x])=>[hand,-x]);

function risks(reverse){
  const value=(table,other)=>reverse?pressure(table,other,5):pressure(table,5,other);
  return [['SB 15bb',value(17214,6)],['SB 20bb',value(17213,6)],
    ['SB 30bb',value(1334,6)],['BB 45bb',value(17214,7)]];
}

const edge={
  slug:'button-edge',focus:'A6o',tags:[...tags,'A3o','A5o','A6o','Q9o','RFI'],
  nodeIds:reference,
  rotation:{id:'t17214',hero:5,villain:6,metric:'rp'},
  strategyStudy:'strategy/t17214/5/6/BTN/A6o/raise',
  title:'小盲多了 5bb，BTN 的 A6o 怎麼反而開得更多？',
  aim:'小盲從 15bb、20bb 換成能淘汰你的 30bb，對照雙向風險溢價和進出開池範圍的牌',
  holding:'As6d',
  intro:'千人一般賽剩最後八人，前面五家棄牌。你在 BTN 拿 A♠️6🔷，有 25bb，大盲有 45bb。小盲是全桌最短的 15bb 時，這手牌約三次開一次。換到另一桌，小盲有 20bb，A6o 卻開到四次裡有三次。',
  question:'跟小盲打光，輸了從剩 10bb 變成只剩 5bb。這時候還適合多偷盲嗎？',
  feedback:'先把問題問完整。小盲要冒多少風險來抵抗？BTN 多開的牌有幾組？同一手 A6o 在兩桌的開池和棄牌，到底差多少 EV？這三件事可以分開查。',
  sections:[
    {
      title:'先看這 320bb 分別坐在哪裡',
      paragraphs:[
        '第一桌從 UTG 到 CO 依序有 20、50、35、30、100bb。加上你和兩盲的 25、15、45bb，你排第六。這八疊籌碼重新排過，讓 100bb 去 UTG，20bb 進小盲，最短的 15bb 坐 HJ。原本 HJ 的 30bb 移到 CO，UTG+1 和 LJ 對調。輪到你時，最短的那家已經棄牌了。',
        '第三桌，100bb 留在 UTG，後面四家依序是 15、35、20、50bb，小盲換成 30bb。現在兩個比你短的都已經棄牌。只要跟任一盲位打光，輸了就拿第八名。拿第一桌和第三桌比，BTN 對小盲的風險溢價（RP）會增加多少？'
      ],
      chart:chart('BTN 單獨對上這一家，風險溢價有多少？',()=>risks(false),
        '假設雙方各拿有效籌碼單挑，不算底池原本的錢。跟 15bb 對賭，BTN 需要約 55.5% 勝率才能打平。遇到 30bb，門檻已經超過 61%。',null,points)
    },
    {
      title:'小盲還能等誰先出局？',
      paragraphs:[
        '同樣一場對賭，換算小盲這邊。15bb 輸了出局，20bb 輸了也出局。不過 20bb 後面還排了一家 15bb。保住這 20bb，就有機會等那家先打光，自己往上爬一名。把這個機會也算進去，小盲抵抗的代價跟著上升。',
        '到了 30bb，情況又變了。小盲輸給 BTN 還有 5bb，換 BTN 要擔心被淘汰。對照上下兩張圖，哪一桌開始輪到 BTN 要求的額外勝率比較高？'
      ],
      chart:chart('反過來看，各家單獨對 BTN 的風險溢價',()=>risks(true),
        '小盲從 20bb 到 30bb，自己這邊只從 9.51% 變成 9.57%。這時 BTN 對他的要求已經超過 11%。三桌的 BTN 和 BB 彼此對賭，兩個方向的 RP 都沒變。',null,points)
    },
    {
      title:'先把直接推和開到 2bb 加回去',
      paragraphs:[
        '回到前兩桌。小盲從 15bb 換成 20bb，BTN 和小盲彼此打光的風險溢價都比第一桌高。BTN 也可以只放 2bb，等對方決定，再看要不要冒剩下 23bb 的風險。所以要找整個開池範圍，先把所有主動加注的牌放在一起算。',
        '先算一個極端的例子。兩盲都棄牌時贏 2.5bb，只要有人跟或反推，就當作損失 2bb。只算籌碼，兩盲都棄牌的機會超過 2 ÷ 4.5，約 44.4%，就有利潤。實際上 A6o 還有位置，對手平跟後也有機會贏。拿打光的 RP 去加在這個偷盲門檻上，就把兩種風險混在一起了。',
        '前兩桌各有一份只算籌碼 EV 的解，也就是 Chip EV。八個位置的籌碼逐一對齊，看看打到決賽桌少開多少，再看第三桌的開池頻率排在哪裡。'
      ],
      chart:chart('棄牌到 BTN，全部開池占手牌多少？',()=>[
        ['15bb・Chip EV',chip15],['15bb・決賽桌',first],['20bb・Chip EV',chip20],['20bb・決賽桌',second],['30bb・決賽桌',third]
      ].map(([label,id])=>[label,+(100-rate(id,'F')).toFixed(2)]),
        '左邊是小盲碼量。前兩桌到了決賽桌都少開約 11%。第三桌的兩盲都能淘汰 BTN，開池頻率卻是三桌裡最高的。','raise','%',2)
    },
    {
      title:'先挑一手真的從開池變成棄牌的弱 A',
      paragraphs:[
        '先看小盲 15bb 和 20bb。A3o 在這兩桌的 Chip EV 都用 2bb 開池，到了決賽桌全部棄牌。這種牌最適合先拿來畫界線。接著沿著同一排看，A5o 和 A7o 兩桌都全開，偏偏夾在中間的 A6o 還得在開池和棄牌之間選。',
        '拿 A5o 和 A6o 比，如果對面也是一張 A，6 有機會靠踢腳贏 5。但翻牌來 2♠️3❤️4☘️，A5o 已經是順子，A6o 還要等一張 5。兩種價值出現在不同的牌局裡，光看踢腳大小，很容易把這一排排錯。'
      ],
      chart:chart('小盲 15bb，BTN 開到 2bb 比棄牌多多少 EV？',
        ()=>edges(first,'R2',['A3o','A5o','A6o','A7o']),
        'A3o 也有機會湊成 A 到 5 的順子，仍然得棄牌。這個例子只能說明小 A 之間有什麼差別，判斷開池要把整個範圍和後續打法一起算進去。','raise',ev)
    },
    {
      title:'第二桌多開了哪些牌？',
      paragraphs:[
        '從 A3o 往上看一格。第一桌的 A4o 只有約 2% 會開，實戰幾乎可以把它和 A3o 放一起。換到第二桌，已經有約三分之一會開。A6o 的主要行動也從棄牌變成開池。',
        '這兩手牌在兩桌都沒有直接推。它們多放一次 2bb，就實際多拿一手牌進場。等一下看到其他手牌從全下改成開池，算法就不同了。'
      ],
      chart:chart('同一手牌換桌，BTN 開到 2bb 的頻率',()=>[
        ['A4o・15bb',rate(first,'R2','A4o')],['A4o・20bb',rate(second,'R2','A4o')],
        ['A6o・15bb',rate(first,'R2','A6o')],['A6o・20bb',rate(second,'R2','A6o')]
      ],'A6o 的開池率高了 40.24%。換成整個 BTN 範圍，這一格能讓開池頻率多多少？','raise')
    },
    {
      title:'A6o 和 T7s 都多開了約四成，影響差多少？',
      paragraphs:[
        'A6o 有 12 組不同花的組合。12 乘上 40.24%，約多了 4.83 組。T7s 從 61.92% 開到 99.95%，頻率的差距很接近。可是同花只有四組，多出來的只有 1.52 組。',
        '把 169 格都這樣算一遍，第二桌約多開了 12.1 組，也有約 1.9 組原本會開的退了出去。兩邊抵銷，淨增加約 10.2 組。除以全部 1,326 組，總開池率剛好多了約 0.77%。'
      ],
      chart:chart('小盲從 15bb 換成 20bb，BTN 開池組合的增減',
        ()=>openingDelta(first,second,['A6o','A4o','T7s','Q9o']),
        '單看 A4o 和 A6o，合計就多了約 8.67 組。Q9o 則往回走，兩桌開池頻率約 48% 和 38%。',null,' 組')
    },
    {
      title:'A6o 開池頻率翻倍，棄牌會損失很多嗎？',
      paragraphs:[
        '先看 A6o。開到 2bb 相對棄牌的 EV 從略低變成略高，跟頻率變化的方向一致。但兩桌差距都在小數點後第四位。再看 Q9o，第二桌開得更少，開池相對棄牌的 EV 卻也從負變正。',
        '混合策略裡，兩個都會用到的行動，EV 通常很接近。求解收斂和顯示精度都可能影響最後幾位。這裡的 GTOW EV 是同一份決賽桌解內的數值，不能當成輸掉幾個大盲。'
      ],
      chart:chart('分別在兩桌算一次，開到 2bb 的 EV 減掉棄牌 EV',()=>[
        ['A6o・15bb',gap(first,'A6o','R2','F')],['A6o・20bb',gap(second,'A6o','R2','F')],
        ['Q9o・15bb',gap(first,'Q9o','R2','F')],['Q9o・20bb',gap(second,'Q9o','R2','F')]
      ],'想先修正一個習慣，可以先改掉把 Chip EV 的 A3o 照搬到決賽桌。A6o 到底多開幾次，留到確認盲位怎麼反擊再調整。','raise',ev)
    },
    {
      title:'小盲換成 30bb，這次多開的是哪些牌？',
      paragraphs:[
        '第二桌多開不少 A4o 和 A6o。第三桌從 31.56% 再開到 32.51%，很自然會往 A3o 猜。結果 A3o 幾乎都棄牌，A4o 從 34% 退回 4% 左右。A6o 倒是和上一桌很接近，仍有約 74% 會開。',
        '把注意力移到 9 這個踢腳。Q9o 從約 38% 開到 73%，J9o 從幾乎不開，到三次開一次。這兩手都是不同花，各有 12 組。只看這兩格，就多了快八組。'
      ],
      chart:chart('小盲從 20bb 換成 30bb，BTN 開池組合的增減',
        ()=>openingDelta(second,third,['Q9o','J9o','44','A6o','A4o']),
        '整桌約增加 16.4 組，退出 3.8 組，淨增約 12.6 組。記成小盲變深就多開弱 A，帶到第三桌剛好會調錯方向。',null,' 組')
    }
  ],
  transfer:'兩盲現在都能淘汰你，為什麼開池頻率還能繼續上升？',
  resolution:'展開「換一桌，BTN 怎麼打？」選兩盲 30/45bb。這一桌的開池全部只放 2bb，沒有一手先推 25bb。願意先投入 2bb 和願意打光，調整方向可以相反。這三桌還同時換了其他人的座位，前五家拿什麼牌棄牌到 BTN 也可能改變，不能把差異全部歸給小盲。',
  rule:'先把開池和全下加起來，找出真的進出範圍的牌。再看每手有幾組，開池和棄牌各值多少。兩桌只差一點點的總開池頻率，可能已經換掉好幾組常拿到的牌。'
};

const size={
  slug:'button-size',focus:'KJs',tags:[...tags,'KJs','AJo','KTs','AQo','A8o','阻擋','全下'],
  nodeIds:[...reference,againstTwo,againstShove,small,sbCall,bbCall],
  focusByNode:{[againstTwo]:'A8o',[againstShove]:'A8o',[small]:'A8o',[sbCall]:'A8o',[bbCall]:'KQs'},
  rotation:{id:'t17214',hero:5,villain:7,metric:'rp'},
  strategyStudy:'strategy/t17214/5/7/BTN/KJs/jam',
  title:'BTN 25bb，為什麼 KJs 不推了，AJo 卻推得更勤？',
  aim:'比較開到 2bb 和直接全下，看推 25bb 能打掉哪些牌，又會少向哪些牌拿價值',
  holding:'KsJs',
  intro:'千人賽最後八人，前面五家棄牌。你在 BTN 拿 K♠️J♠️，有 25bb，BB 有 45bb。小盲 15bb 的那桌，KJs 約三次推兩次。換到小盲 20bb 的那桌，KJs 一次都不推。現在把手上的 K♠️ 換成 A❤️，AJo 的變化剛好反過來。',
  question:'KJs 從全下範圍消失，有多少組跟著退回棄牌？',
  feedback:'一組都沒有。兩桌的 KJs 和 AJo 都百分之百開池。要解釋這兩手牌為什麼會換打法，得先知道另一個選項開到 2bb，會讓對手拿哪些牌繼續。',
  sections:[
    {
      title:'先確認是哪些牌在分這兩種尺寸',
      paragraphs:[
        '兩桌用同一批籌碼，BTN 和 BB 的位置、碼量都沒變。第一桌最短的 15bb 在小盲。第二桌的 15bb 移到 HJ，原本在 UTG 的 20bb 換去小盲，另外幾家也換了座位。以下用小盲的碼量分辨這兩桌。',
        '把開池拆成兩個尺寸。小盲有 20bb 的那桌，BTN 開到 2bb 的比例增加約 1.4%，直接推的比例減少約 0.64%。兩個加起來，整體多開了約 0.77%。'
      ],
      chart:chart('輪到 BTN，兩種尺寸各占全部手牌多少？',()=>[
        ['15bb・開 2bb',rate(first,'R2')],['15bb・全下',rate(first,'R25')],
        ['20bb・開 2bb',rate(second,'R2')],['20bb・全下',rate(second,'R25')]
      ],'第一桌直接推占所有手牌的 1.84%。如果只看 BTN 有開池的那些牌，約每 17 次才有一次全下。',['raise','jam','raise','jam'])
    },
    {
      title:'很少直接推，為什麼 KJs 還能推六成多？',
      paragraphs:[
        '剛才是發到什麼都算。現在只留下發到 KJs 的時候。第一桌每 100 次拿到 KJs，大概有 66 次直接推，另外 34 次開到 2bb。第二桌 100 次全部開到 2bb。',
        'AJo 在第一桌大概九次推一次，第二桌接近一半。看到整體全下頻率下降，如果每手原本會推的牌都少推一點，AJo 就會調反。'
      ],
      chart:chart('指定手牌之後，BTN 有多常直接推？',()=>[
        ['KJs・15bb',rate(first,'R25','KJs')],['KJs・20bb',rate(second,'R25','KJs')],
        ['AJo・15bb',rate(first,'R25','AJo')],['AJo・20bb',rate(second,'R25','AJo')]
      ],'KJs 少推的組合數，夠抵銷 AJo 多推的組合嗎？','jam')
    },
    {
      title:'少掉的 KJs 還不夠，多出來的 AJo 要放哪裡？',
      paragraphs:[
        'KJs 只有四組，原本 65.91% 會推，全拿掉大約少 2.64 組。AJo 有 12 組，直接推的頻率高了 37.3%，大約就增加 4.48 組。光看這兩手，第二桌應該推得更多才對。',
        '把其他牌也攤開來看。AQo 從約 38% 直接推降到 10%，QTs 和 JTs 也少推很多。整副全下範圍從約 24.34 組縮到 15.82 組，AJo 卻從裡面的約 6% 變成約 37%。'
      ],
      chart:chart('換到小盲 20bb 那桌，各手牌增減了幾組全下？',
        ()=>changesByHand(first,second,'jam',['AQo','KJs','QTs','JTs','AJo']),
        'AQo 和 AJo 都能擋到 AA 和 AK，移動的方向卻不同。要靠阻擋解釋一手牌，還得說清楚擋到的是對手的跟注，還是原本會棄掉的牌。','jam',' 組')
    },
    {
      title:'拿 A8o 的小盲，遇到兩種尺寸各會怎麼打？',
      paragraphs:[
        '先把小盲 20bb 這桌的籌碼原樣放進 Chip EV 解。接下來兩張圖只算籌碼，等一下換回決賽桌，看看哪些牌會改變打法。',
        'BTN 開到 2bb，SB 有 20bb，拿 A8o 幾乎每次都反推。這樣打，BTN 有機會把已經放進去的 2bb 留下來棄牌。反過來，BTN 先推，SB 拿 A8o 跟注就一定得攤牌，大約五次才跟一次。把 8 換成 9，遇到這兩種尺寸卻都願意打光。兩個尺寸各自代表的 BTN 範圍也不同。'
      ],
      chart:chart('Chip EV，20bb 小盲面對開池時反推、面對全下時跟注',()=>[
        ['A8o 反推',rate(againstTwo,'RAI','A8o')],['A8o 跟注全下',rate(againstShove,'C','A8o')],
        ['A9o 反推',rate(againstTwo,'RAI','A9o')],['A9o 跟注全下',rate(againstShove,'C','A9o')]
      ],'KJs 很樂意看 A8o 棄掉一張比 K 大的牌。AJo 則有機會讓被自己壓制的 A8o 主動把 20bb 推進來。讓同一手牌棄牌，對這兩手的價值不一樣。',['jam','call','jam','call'])
    },
    {
      title:'他真的跟了，哪手牌比較能打？',
      paragraphs:[
        '先固定剛才小盲的跟注策略。BTN 拿 AJo，光是 AA 就從六組剩三組，AQ 從 16 組剩 12 組。拿 KJs 則會擋到 KK 和 KQ。兩手牌都能把 AK 從 16 組減到 12 組。要比誰擋得多，把每手牌剩下的組合數乘上它的跟注率，再加總。',
        '只移除 BTN 的兩張牌，小盲能跟的比例估計是對 AJo 約 15.1%，對 KJs 約 16.4%。接著只保留會跟的組合，用各組的權重平均攤牌勝率。這裡先忽略前五家棄牌透露的資訊，也不根據大盲最後棄牌去修正小盲的牌。'
      ],
      chart:chart('Chip EV，用 20bb 小盲的跟注全下的範圍估算 BTN 單挑勝率',()=>['AJo','KJs','KTs','AQo'].map(hand=>
        [hand,versus(againstShove,hand,'C')]),
        '假設只有小盲跟注，5bb 退回 BTN。兩人各出 20bb，加上大盲和前注共 42bb。BTN 這一次要拿回自己的 20bb，約需 47.6% 勝率。這還沒算兩家都棄牌時贏的 2.5bb。'),
    },
    {
      title:'換回決賽桌，被跟注時的勝率怎麼反過來了？',
      paragraphs:[
        '同樣的小盲 20bb，現在 A8o 遇到開池一次都不推，約三成加到 5bb，其餘棄牌。BTN 先推，A8o 全部棄牌。原本 AJo 可以引出來的反推，到了決賽桌已經少掉一批。',
        '固定決賽桌的跟注全下的範圍，分別放進 AJo 和 KJs 試算。小盲會跟注全下的 AQo，遇到 AJo 還剩九組，遇到 KJs 有 12 組。AJo 雖然擋掉三組，被 AQo 跟到卻只有約 26% 勝率。換成 KJs，光是翻到 K 或 J 就有機會超前，對 AQo 約有 41%。'
      ],
      chart:chart('決賽桌，BTN 單獨對上各盲位跟注全下的範圍的估計勝率',()=>[
        ['AJo 對 SB',versus(sbCall,'AJo','C')],['KJs 對 SB',versus(sbCall,'KJs','C')],
        ['AJo 對 BB',versus(bbCall,'AJo','C')],['KJs 對 BB',versus(bbCall,'KJs','C')]
      ],'大盲這一欄限定小盲已棄牌。KJs 在這桌沒推，這裡是假設兩盲照原來的牌跟，試算它推了會遇到什麼。即使兩邊被跟注時的勝率都比 AJo 高，KJs 還是全開池。')
    },
    {
      title:'被跟只是其中一種結果，還要比什麼？',
      paragraphs:[
        'AJo 還有擋牌的好處。把兩張底牌移除，估計小盲跟注的比例，對 AJo 約 4.71%，對 KJs 約 5.24%。換個方向想，BTN 拿 KJs 開到 2bb，小盲棄牌後，大盲的 KTo、J9o 都有超過九成五會平跟。翻到 K 或 J，BTN 有機會靠踢腳贏，還有位置。兩個打法能賺的地方不一樣。',
        '同一手牌，把全下的 EV 減掉開到 2bb 的 EV。小盲 15bb 時，KJs 最常推，顯示的 EV 反而是開池略高，差 0.00049。這種小落差可能來自求解還沒完全收斂。到了第二桌，開池的優勢就明顯得多。'
      ],
      chart:chart('決賽桌，直接推比開到 2bb 多多少 EV？',()=>[
        ['KJs・15bb',gap(first,'KJs','R25','R2')],['KJs・20bb',gap(second,'KJs','R25','R2')],
        ['AJo・15bb',gap(first,'AJo','R25','R2')],['AJo・20bb',gap(second,'AJo','R25','R2')]
      ],'AJo 兩桌的差距分別只有 0.00011 和 0.00001。全下比例變了 30% 多，選到另一個尺寸的代價仍然很小。這裡各自在原解內相減，單位也跟 Chip EV 的 bb 不同。','jam',ev)
    },
    {
      title:'先把開池遮住，KJs 和 KTs 誰推得比較賺？',
      paragraphs:[
        '先把開到 2bb 的選項遮住，沿用原解對手的打法。在小盲 20bb 那桌，KJs 推出去的 EV 有 0.07795，KTs 只有 0.069。照這個順序排，應該要先拿 KJs 推。',
        '再把 2bb 放回來。J 這張踢腳讓全下多賺約 0.009，讓開池多賺的卻有約 0.022。結果 KJs 全部開池，KTs 還有約 76% 直接推。'
      ],
      chart:chart('小盲 20bb，兩手牌都用棄牌當零點',()=>[
        ['KTs 開 2bb',gap(second,'KTs','R2','F')],['KTs 全下',gap(second,'KTs','R25','F')],
        ['KJs 開 2bb',gap(second,'KJs','R2','F')],['KJs 全下',gap(second,'KJs','R25','F')]
      ],'同花 K 裡，KJs 推得比 KTs 賺，卻更願意放棄全下。拿一手牌去推的成本，還包括原本開池能賺到的那一份。',['raise','jam','raise','jam'],ev)
    },
    {
      title:'把 KTs 上面和下面的牌翻出來看',
      paragraphs:[
        '小盲 20bb 時，把同花 K 按踢腳從 Q 排到 8。KTs 的上面兩手全開 2bb，下面兩手也全開 2bb。唯一大量全下的，剛好在中間。',
        '不同花的 A 也能找到相似的結構。AKo 和 ATo 全開池，中間的 AQo 和 AJo 會混推。這兩排都能看到去極化的全下範圍。最強的一端像 AA、KK 留在小尺寸，有機會讓對方反推。下面還有能開 2bb、卻不想冒 25bb 風險的牌。',
        '回到小盲 20bb 那桌。大盲還是 45bb，BTN 有約 49% 的 AJo 直接推，AQo 卻只推 10%。這裡 AQo 推和開到 2bb 的 EV 只差約 0.00009。拿到被跟注時勝率更好的牌，保留對手用較弱的 A 反推也更有價值。'
      ],
      chart:chart('決賽桌，BTN 拿到不同的同花 K 有多常全下？',
        ()=>['KQs','KJs','KTs','K9s','K8s'].map(hand=>[hand,rate(second,'R25',hand)]),
        '口袋對又有不同的邊界。44 約三成二會棄牌、四成二開池、兩成六直接推。遇到這種牌，就要把棄牌也放回來，三個選項一起比。','jam')
    },
    {
      title:'小盲有 30bb，剛才拿去推的牌還開嗎？',
      paragraphs:[
        '再換一次座位。這桌最短的兩家 15bb 和 20bb 已經棄牌，小盲有 30bb，大盲一樣 45bb。兩盲都棄牌仍然只贏 2.5bb。原本只被小盲跟到，輸了還有 10bb 或 5bb，現在輸了就出局。',
        'BTN 仍然可以選擇推 25bb，實際上 169 格沒有一格用到。上一桌會混推的 AJo、KTs、A2s 現在都全開 2bb。AJo 和 KTs 直接推還比棄牌好，A2s 連這一關都沒過。'
      ],
      chart:chart('兩盲都能淘汰 BTN，直接推比開到 2bb 多多少 EV？',
        ()=>edges(third,'RAI',['AJo','KJs','KTs','A2s'],'R2'),
        '同樣是零次全下，理由還可以再拆。AJo 全下比棄牌多 0.09435，開池多 0.10975。A2s 全下比棄牌少 0.01042，開池卻多 0.02161。','jam',ev)
    }
  ],
  transfer:'回到小盲 20bb 那桌，AQo 被跟注時的勝率比 AJo 好，就該推得比 AJo 多嗎？',
  resolution:'在研究工具展開「換一桌，BTN 怎麼打？」選兩盲 20/45bb，手牌從 AJo 換成 AQo。這桌 AQo 約一成直接推，AJo 卻接近一半。點進對照桌看 EV，AQo 直接推和開到 2bb 也只差 0.00009。要是沒有先比較開池，光看被跟勝率，三手大牌就會排錯好幾次。',
  rule:'先想開池能引來誰反推，自己直接推又能逼掉誰。接著比被跟注時的勝率。最後把同一手牌的兩個 EV 放一起，才看得出少用哪個尺寸比較可惜。'
};

export const buttonLessons=[edge,size];
