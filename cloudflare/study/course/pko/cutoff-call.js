import {evidence,rates} from './figures.js';

const last=['9765','9370','11617','11943'].map(n=>'response-'+n+'-last');
const blind=['cold-9765-CO-SB','cold-9370-CO-SB'];
const big=['9765','9370','11617','11943'].map(n=>'cold-'+n+'-CO-jam-BB');
const stages=['一般 250 人','PKO 250 人','一般 152 人','PKO 152 人'];

export const cutoffCall={
  nodeIds:['response-9370-last'],focus:'JJ',holding:'JsJd',
  id:'cutoff-three-identity',unit:'core-pko-open',sources:['cutoff-three-side','cutoff-three-queen'],
  title:'兩盲都打到 34bb，為什麼 CO 在一般賽跟 AKo、PKO 卻跟 JJ？',
  intro:'千人賽剩 250 人，CO 有 24bb，開到 2bb。BTN 棄牌，SB 有 36bb，推到 34bb，BB 也跟到 34bb。現在輪到你，底池已經有 71bb，你還要補 22bb。一般賽和 PKO 的 CO 都只跟約 7.8%。比例幾乎一樣，選的牌卻有一個很大的差別。',
  sections:[
    {title:'先把贏不到的 20bb 拿掉',paragraphs:[
      'CO 如果跟注，桌上一共 93bb。你最多只能投入 24bb，主池是三家各 24bb 和 1bb 前注，共 73bb。兩盲各多放的 10bb 是他們單獨爭的邊池。單看籌碼，跟注需要約 30.1% equity。',
      'CO 是最短的一家，即使贏下主池也拿不到兩盲的賞金。SB 輸了還有 2bb，BB 最後 10bb 則是跟 SB 爭邊池。兩種賽制的 CO 都面對相同的 22bb 跟注價格。',
      '把各自的跟注範圍攤開。一般賽 JJ 幾乎全棄，AKo 有約 86% 跟。PKO 則是 JJ 每次都跟，AKo 只剩約 5% 跟。QQ 和 AKs 兩桌幾乎都跟。關鍵在 JJ 和 AKo 對著兩個盲位各自是什麼牌力。',
    ],range:{label:'剩 250 人，CO 面對兩盲一起打到 34bb',ids:last.slice(0,2),labels:['一般賽','PKO'],hand:'JJ',after:1}},
    {title:'小盲用什麼牌直接推？先留意這是很少出現的尺寸',paragraphs:[
      '這兩桌 SB 主要加到 6.5bb，直接推到 34bb 都只有約 0.1%。一般賽的 KQs 有約 6% 用這個尺寸、QJs 約 3%。PKO 的 KQs、QJs 幾乎都不直接推，反而多了部分 44 和 88。',
      '拿 JJ，對手多了 44 和 88，有很高的機會不用進步就贏。換成 AKo，對上 KQs 本來可以靠踢腳贏，遇到 88 通常需要發出 A、K 或另外做成更強的牌。',
      '先讓 BB 棄牌看差別。只跟 SB 打光，JJ 的估計 equity 從約 62% 增到 72%，AKo 卻從約 67% 降到 59%。這時候只需要跟一位對手打，兩手都還能跟，但誰比較有利已經反過來了。',
    ],range:{label:'BTN 棄牌，SB 面對 CO 的最小加注',ids:blind,labels:['一般賽','PKO'],hand:'88',after:0},
    chart:evidence('cutoff-three-identity',2,'假設 BB 棄牌，CO 單挑 SB 全下範圍的估計 equity','BB 棄牌，SB 多出的 10bb 會退還。單挑底池為 50bb。',1)},
    {title:'大盲真的跟了，為什麼 JJ 還能留下來？',explains:['cutoff-three-identity'],paragraphs:[
      'BB 拿 88，在一般賽只有約 2% 會跟，PKO 卻幾乎每次跟。再看 99，也從約 17% 跟變成每次跟。AQo 剛好相反，從幾乎全跟降到約 53%。JJ 很喜歡碰到的兩手對子，同時出現在 BB 的跟注裡。',
      '算進 BB 之後，CO 拿 JJ 在一般賽平均分到約 36.5% 主池，PKO 約 40.5%。AKo 從約 37.4% 降到 33.8%。PKO 的 JJ 跟注比棄牌高約 1.30 獎金 EV，AKo 低約 0.23。',
      '把 AKo 改成 AKs，PKO 的主池 equity 增到約 36.8%。以未四捨五入的數字計算，兩手相差約 2.94%，乘回 73bb，大約多分到 2.14bb。對手如果也有 AK，能做成同花就有機會從原本的平分變成獨贏。',
    ],range:{label:'SB 推 34bb，輪到大盲，CO 還沒有回應',ids:big.slice(0,2),labels:['一般賽','PKO'],hand:'88',after:0},
    chart:evidence('cutoff-three-identity',3,'兩盲各投入 34bb，CO 在三人主池的估計 equity','這次要同時贏過兩位盲位。只拿 JJ 對 SB 的勝率來看，會高估跟注的價值。',1)},
    {title:'換到大盲，拿 99 比 88 多贏的籌碼從哪裡來？',explains:['cutoff-three-side'],paragraphs:[
      '現在只看 PKO。CO 願意跟進來的範圍很強，88 和 99 都常常輸給更大對子。如果已經三家打光，BB 拿 88 獨贏主池的機會約 20%，拿 99 也只有約 21%。',
      '還有一種結果要算進來。CO 獨贏主池，BB 只贏 20bb 邊池。BB 拿 88，這種結果約占所有三人攤牌的 36%，換成 99 就增到 46%。你拿 88 時，SB 的 88 只剩一組，還很可能跟你平分。你拿 99，SB 的六組 88 都有可能出現，這次你領先很多。',
      '也要記得，真正面對 SB 全下時 CO 還沒回應。CO 棄牌的底池只有兩人，BB 拿 88 平均收回的籌碼扣掉跟注後多約 7.4bb，99 則多約 14.3bb。不能只拿少數三家打光的結果來決定 BB 要不要跟。',
    ],chart:evidence('cutoff-three-side',4,'三人攤牌，CO 獨贏主池、BB 獨贏邊池占多少？','分母是全部三人攤牌。只要贏過 SB，BB 即使輸給 CO，仍能保住 20bb。')},
    {title:'到了泡沫前，QQ 平均多賺 9bb，還是可能要棄',paragraphs:[
      '籌碼和位置相同，改成剩 152 人。SB 主要的 3bet 尺寸變成 5bb，直接推仍不到 1%。如果兩盲都打光，一般賽 CO 的 QQ 平均分到 43.1% 主池，約 31.47bb。扣掉現在要補的 22bb，平均多約 9.47bb。',
      '真正發牌，QQ 約 56% 直接出局，平分的機會不到 2%。棄牌還有 22bb，兩盲繼續打，甚至可能有人先出局。一般賽 QQ 跟注比棄牌低約 0.64 獎金 EV。PKO 的 QQ 則高約 1.00，JJ 和 AKs 都已經低於棄牌。',
      '這裡的數據只適合拿來理解範圍怎麼改。SB 直接推的頻率很低，實戰如果對手把原本加到 5bb 的 AA 和 KK 一起拿去推，CO 的勝率和跟注界線都要重估。',
    ],range:{label:'CO 同一手 QQ，固定位置和籌碼，換賽制與剩餘人數',ids:last,labels:stages,hand:'QQ',after:0},
    comparison:rates('兩個盲位都已投入 34bb，CO 跟注的頻率',last,stages,
      ['QQ','JJ','AKs','AKo'].map(h=>[h,'C',h]),'部分低頻行動的頻率和 EV 排序可能有收斂誤差。先看清楚哪些牌的 EV 差足夠大。',1)},
  ],
  rule:'最短碼拿不到賞金，仍然要看兩個對手為了賞金怎麼選牌。拿 JJ 先找更小的對子，拿 AK 先找被你壓制的高牌。最後只算自己有資格贏的主池，別把兩盲的邊池拿來降低跟注門檻。',
};
