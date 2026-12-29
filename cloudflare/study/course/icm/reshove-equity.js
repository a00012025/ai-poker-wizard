import stats from './symmetric-returns.json' with {type:'json'};
import finishes from './reshove-finishes.json' with {type:'json'};
import {comparison} from '../../lesson-comparison.js';
import {range,share} from './comparison.js';
import {depthGuide} from './native-depth.js';

const button='ic-11571-BTN',cutoff='ic-11571-CO';
const buttons=['ic-9634-BTN',button],cutoffs=['ic-9634-CO',cutoff],seats=[button,cutoff],hands=['77','88','AJo'];
const decisions=ids=>ids.map(id=>stats[id].decision);
const record=stats[button].hands;
const dealt=h=>record[h].steps.at(-1);
const labels=['剩 25%','剩 15.2%'];
const payouts=finishes.BUBBLE152PT;

export const reshoveEquity=depthGuide('icm-twenty-call-equity',button,'7s7d',{
  unit:'core-icm-threebet',
  title:'泡沫前面對全下，為什麼 BTN 更願意用 AJo 跟注，卻常棄掉 77？',
  tags:['20bb','BB','BTN','CO','77','88','AJo','3bet jam','棄牌效應','平分底池'],
  intro:'千人賽打到剩 152 人，前 150 名有獎金，全桌 20bb。BTN 開到 2bb，SB 棄牌，BB 全下。把 BB 的全下範圍放進勝率計算器，77 有 60.4% equity，AJo 只有 56.9%。光看這兩個數字，應該會先跟 77。但這手牌有兩個地方很容易少算。',
  evidence:[...Object.values(stats).flatMap(s=>s.folds)],
  sections:[
    {title:'先分清楚，哪些 AJo 會遇到這次全下',paragraphs:[
      '剩 250 人時，BTN 拿到 77 和 AJo 都會開到 2bb。剩 152 人時，77 幾乎沒變，AJo 卻有 75.5% 直接 open jam。只有另外約四分之一的 AJo 會開到 2bb，讓 BB 有機會再推。',
      '接下來看的都是已經開到 2bb 的牌。BB 全下，BTN 要再跟 18bb，跟注後底池是 41.5bb。剩 250 人時，77、88 和 AJo 都會跟注。剩 152 人時，88 還是幾乎每次都跟，77 的跟注頻率卻只剩 6.9%。',
    ],range:range('先看 BTN 拿 AJo 有多常開到 2bb',buttons,labels,'AJo'),
    comparison:comparison('BTN 已經開到 2bb，遇到 BB 全下有多常跟注？',['手牌',...labels],
      ()=>hands.map(h=>[h,decisions(buttons).map(id=>share(id,'call',h)),'call']),
      'AJo 的 97.5% 只計算已經開到 2bb 的那一部分。',{after:1})},

    {title:'六家都棄牌，剩下的牌會多出哪些高張？',paragraphs:[
      '例如 UTG 拿到 AK，幾乎不會棄牌。拿到 72o，幾乎每次都棄。同樣看到 UTG 棄牌，7 跟 2 比 A 跟 K 更有可能已經被丟進去。前面五家再加上 SB 都棄牌，這個差異就有機會累積起來。',
      '先固定 BB 每種牌的全下頻率。第一欄用一般的方式，只扣掉 BTN 手上的兩張牌。第二欄再依照六家的棄牌範圍，調整 BB 拿到每一手牌的機率。到這一步，77 還有 59.9% equity，AJo 只有 56.5%，順序沒有改變。',
      '差別最大的是接下來要發的五張公共牌。舉例來說，77 對 K5o，翻出 K 很可能就落後，翻出 5 還是領先。剩下的牌裡高張比例增加，對 77 比較不利，對 AJo 卻可能是好事。把公共牌也一起算進去，77 從 59.9% 降到 57.4%，AJo 從 56.5% 升到 58.2%，兩手牌的順序才反過來。',
    ],comparison:comparison('剩 152 人，BTN 對 BB 全下範圍的 equity',['手牌','一般算法','調整 BB','計入棄牌'],
      ()=>hands.map(h=>[h,[record[h].base,record[h].base+dealt(h).composition,dealt(h).equity],'call']),
      '第一欄逐一計算所有可能的公共牌。後兩欄依六家的棄牌策略模擬，每手牌各 1,024 萬次。最後一欄的 95% 抽樣誤差約為正負 0.01%，沒有包含策略本身的誤差。',{after:1}),
    range:range('BB 對 BTN 的 3bet jam，可以從 K5o、A3o 跟 QQ 看起',buttons.map(id=>stats[id].jam),labels,'K5o',2)},

    {title:'AJo 贏下整個底池的機會比較低，出局的機會也比較低',paragraphs:[
      '把 equity 拆開來看。AJo 贏的機會只有 56.6%，比 77 略低。但 AJo 有約 3.1% 平分底池，77 只有 0.6%。例如對上 A3o，公共牌是 A♠️K🔷Q❤️Q☘️8🔷，兩邊都用 AAQQK。BB 的 AJo 在這裡會平跟，不需要兩邊都拿 AJo 才有機會平分。',
      '算籌碼的時候，平分一次跟一半機會贏、一半機會輸，平均拿回來的籌碼一樣多。現在平分會留下 20.75bb，輸掉卻連最低獎金都拿不到。這兩個結果對獎金的影響差很多。',
      '再拿 88 跟 AJo 比。88 的 equity 稍高，出局的機率也稍高，88 是 41.3%，AJo 是 40.3%。這兩手牌最後幾乎都跟注。遇到接近跟注邊界的牌，值得多看一次輸、贏、平分各佔多少。',
    ],comparison:comparison('相同的全下，三種結果分開看',['手牌','贏','平分','出局'],
      ()=>hands.map(h=>{const {win,split,loss}=dealt(h);return [h,[win,split,loss]]}),
      '每列合計約 100%。equity 等於贏的機率加上平分機率的一半。',{columnColors:['call','check','fold']}),
    range:range('BTN 面對這次全下，從 77 往上看一格 88',decisions(buttons),labels,'77',1)},

    {title:'多贏 20bb，能多換到多少進錢圈的機會？',paragraphs:[
      '先假設 BTN 棄牌，留下 18bb。用這場比賽其餘桌的碼量分布來算，剩 250 人時，18bb 最後進錢圈的機率約 66.8%。剩 152 人時，同樣留下 18bb，這個機率已經到 99.98%。',
      '所以在剩 152 人這一手，跟注贏了，最大的好處是更有機會打進前面的名次。進前 100 名的機率從 74.5% 提高到 95.8%。但只看能不能進錢圈，贏跟平分幾乎沒有差別。輸一次，這兩種機會就都沒了。',
    ],comparison:comparison('剩 152 人，BTN 在不同結果下的名次機率',['結果','前 27 名','前 100 名','前 150 名'],
      ()=>[['棄牌','fold'],['贏','win'],['平分','split'],['出局','loss']].map(([label,key])=>
        [label,[27,100,150].map(place=>payouts[key].top[place]),key==='loss'?'fold':'call']),
      '依該桌與場外碼量做 ICM 估算。最後一欄四捨五入後很接近，棄牌與平分仍各有約 0.016% 和 0.005% 的機會沒進錢圈。這張表只算名次機率。')},

    {title:'換成 CO 開池，AJo 還能跟嗎？',paragraphs:[
      '同樣剩 152 人，CO 也開到 2bb，BTN 和 SB 都棄牌。BB 對 BTN 有 10.9% 的牌直接推，對 CO 只剩 4.9%。先看 K5o 和 JTo，這兩手牌對 BTN 會全下，換成 CO 就少了這些 AJo 想遇到的對手。',
      '再看 AQ 和 AK。已知自己拿 AJo，又遇到 BB 全下，對方拿 AQ 或 AK 的機率從約 13% 增加到 20%。遇到這兩種牌，AJo 只剩約 26% equity。換成 CO，AJo 對整個全下範圍的 equity 掉到 55.3%，出局的機會升到 42.4%。',
    ],range:range('開池的位置不同，BB 直接推的範圍差在哪裡？',[...seats,cutoffs[0]].map(id=>stats[id].jam),['對 BTN','對 CO','25% 對 CO'],'JTo'),
    comparison:comparison('同一手 AJo 遇到 BB 全下',['開池者','遇到 AQ、AK','equity','出局'],
      ()=>seats.map(id=>{const h=stats[id].hands.AJo,t=h.steps.at(-1);
        return [id.endsWith('CO')?'CO':'BTN',[h.groups.aqAk.share,t.equity,t.loss]]}),
      '分母是自己持有 AJo 且 BB 已經全下的情況。計入兩個位置各自對應的六家棄牌範圍。',{after:1,columnColors:['raise','call','fold']})},

    {title:'把 AJo 放回 CO 的整段範圍',paragraphs:[
      '剩 25% 的時候，CO 跟 BTN 一樣，開到 2bb 後會用 AJo 跟注。越接近泡沫期，兩個位置的打法就越不一樣。剩 152 人時，CO 拿 AJo 還是每次開到 2bb，遇到全下卻每次棄牌。連 88 也只跟大約三分之二。',
      '所以從 BTN 往前移一個位置，先看 BB 還會用哪些更弱的牌全下。這些牌少了，再好的阻擋效應，也不一定能讓 AJo 跟注。拿 77 則要留意另一件事，越多家棄牌，對上兩張高牌時，不能直接沿用兩手牌單挑的勝率。',
    ],range:range('CO 的開池範圍',cutoffs,labels,'AJo'),
    comparison:comparison('CO 開到 2bb 後面對 BB 全下的跟注頻率',['手牌',...labels],
      ()=>hands.map(h=>[h,decisions(cutoffs).map(id=>share(id,'call',h)),'call']),
      'CO 拿到 AJo 的開池頻率沒變，變的是開池後遇到全下要怎麼打。',{after:1})},
    {title:'再淘汰兩人就進錢圈，跟注前要考慮什麼？',paragraphs:[
      '先把自己開到 2bb 的牌和 open jam 的牌分開，再去看對手的全下範圍。碰到像 77 和 AJo 這種接近的選擇，一手容易被公共牌上的高張反超，另一手碰到較小的 Ax 還有機會平分。要知道哪手牌更適合跟注，就得回頭看對手願意用多少小 Ax 和高張全下。',
    ],range:range('最後對照 CO 面對 BB 全下的跟注範圍',decisions(cutoffs),labels,'88')},
  ],
  rule:'泡沫前面對全下，先看對手還推哪些自己領先的牌。兩手牌 equity 接近時，多看平分和出局的機率。開池位置一換，這幾個數字都得重新比較。',
});
