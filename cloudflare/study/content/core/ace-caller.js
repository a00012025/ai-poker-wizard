import {chart} from '../../lesson-chart.js';
import {caller,count,portion,range} from '../flop/short-report-study.js';
import {family,rate} from './board-measures.js';

const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const spot=(opener,depth=80)=>({depth,pot:'SRP',opener,defender:'BB',role:'ip',family:'aceDry'});
const pair=['LJ','BTN'].map(p=>spot(p));
const depths=[...pair.map(m=>spot(m.opener,50)),...pair];
const blind=m=>range(m,'BB','Ah6d3c');
const withAce=r=>r.hand.includes('A');
const offsuit=read=>['AQo','AJo'].flatMap(h=>pair.map(m=>[h+' 對 '+m.opener,read(m,h)]));

export const aceCaller={
  id:'core-ace-caller',topic:'ip_blinds',matchup:pair[0],focus:'AJo',
  title:'單 A 彩虹，LJ 權益比 BTN 高，下注頻率怎麼反而低了約 18 個百分點？',
  aim:'把小注跟大注分開看，再回到翻前數大盲平跟的 AQo 和 AJo',
  tags:['翻牌','Chip EV','SRP','LJ','BTN','BB','50bb','80bb','單 A 彩虹','延續下注'],
  nodeIds:[...pair,...depths.slice(0,2)].map(caller),
  intro:'80bb，你在大盲拿到 A♠️J🔷。前面的人開到 2.3bb，其他人都蓋了。開池的是 LJ，你很常會跟。換成 BTN 開，同一手牌反而比較常 3bet。這個翻前的選擇，和對方在 A high 牌面能不能一直下小注，有什麼關係？',
  question:'假如兩次都只跟，翻牌都是 A❤️6🔷3☘️。你知道自己有頂對，開池的人要怎麼估計你有多少 A？',
  feedback:'先站到開池方的位置。他看不到你的牌，只知道你剛才有機會 3bet，最後選了跟注。',
  sections:[
    {title:'大盲過牌，哪個位置最常接著過？',paragraphs:[
      '先把碼量和價格固定。六個位置都是開到 2.3bb，只有大盲平跟，底池 6.1bb。選一組翻牌，只有一張 A，另外兩張都不到 T，三張不同花，沒有對子，也還沒有人能做成順子。這一組有 22 種點數組合。',
      '大盲在這組牌面幾乎全過。輪到開池方，從 UTG 移到 LJ，下注頻率從 84% 一路降到 71%。再往後移，到了 BTN 卻打到將近 90%。',
      '為什麼值得停在 LJ？因為 LJ 這組翻牌平均有 59.85% 的權益，BTN 只有 58.08%。只看誰比較容易贏到攤牌，會把下注頻率的高低猜反。'
    ],chart:chart('80bb，大盲過牌後的延續下注頻率',()=>seats.map(p=>[p,family(spot(p)).bet]),
      '最低點在 LJ。從這裡往後移三個位置，下注頻率回升了 18.48 個百分點。','raise','%',2)},
    {title:'多出來的下注，準備跟誰打大底池？',paragraphs:[
      '先把下注切成兩段。底池 6.1bb，下 2bb 約 33% 底池，算在 40% 底池以內。圖上每一列都用輪到這個玩家的全部手牌當分母，兩種尺寸加起來就是前一張圖的總下注頻率。',
      'BTN 下小注的頻率高出 21.59 個百分點，比總下注的差距還大。剩下超過 40% 底池的部分，反而是 LJ 的下注頻率高出 3.11 個百分點。',
      '假設你拿一手過牌就一定輸的牌，打 2bb，對手只要跟注或加注，你就不再爭這個底池。對方只要棄掉 2 ÷ 8.1，約 24.7%，這一注就能打平。當然，很多牌過牌也能贏。真正在比較的，是花 2bb 能趕走哪些還有勝算的牌，還要扣掉自己原本過牌能賺的部分。'
    ],chart:chart('同一組翻牌，兩種尺寸各打多少？',()=>[
      ...pair.map(m=>[m.opener+' 小注',family(m).small]),
      ...pair.map(m=>[m.opener+' 超過四成',+(family(m).bet-family(m).small).toFixed(2)])
    ],'先找哪些牌適合便宜地打一下。把尺寸一起放大，方向就錯了。','raise','%',2)},
    {title:'回到大盲，AJo 是怎麼走到翻牌的？',paragraphs:[
      '面對 LJ，拿 AJo 有 88% 平跟。換成 BTN，平跟只剩 36.5%，其餘都 3bet。AQo 更明顯，對 LJ 還有 44% 平跟，對 BTN 已經全部拿去加注。',
      'BTN 開得寬，大盲拿這些牌加注時，有機會讓較弱的 A 或兩張高牌多跟注，也能直接收走底池。跟著這兩手牌看，翻前越常選擇把底池造大，翻牌出 A 時，平跟的範圍裡就越少這些好踢腳。',
      '不過，大盲對 BTN 平跟的總量從約 54% 增加到 63%。跟得更多，怎麼還能說他的 A 變少？'
    ],chart:chart('大盲拿這手牌，翻前有多少會只跟？',()=>offsuit((m,h)=>rate(caller(m),'C',h)),
      '已經 3bet 的 AQo 和 AJo，到了單次加注底池不能再算一次。','call')},
    {title:'翻出一張 A，先從十二組扣到九組',paragraphs:[
      '把翻牌固定在 A❤️6🔷3☘️。原本四張 A 各能配三張不同花的 J，共十二組 AJo。現在 A❤️ 在桌面上，只有另外三張 A 可用，剩下九組。AQo 也是九組。',
      '所以對 LJ，光是這兩手就留下 9 × 44% 加 9 × 88%，合計 11.88 組。對 BTN 只剩 9 × 36.5%，約 3.29 組。這些小數代表照翻前頻率加權後的份量。',
      '你手上那一組 A♠️J🔷 當然還在。對手做決定時看不到它，他要考慮的是每一組 AJo 有多常走到這裡。'
    ],chart:chart('A❤️6🔷3☘️，大盲平跟後留下的好踢腳',()=>offsuit((m,h)=>count(blind(m),r=>r.hand===h)),
      '公共牌兩桌都扣掉同一張 A。兩桌差的八組多，來自翻前的分配。',null,' 組',2)},
    {title:'如果把小踢腳也放回去呢？',paragraphs:[
      '把 A2o 到 A9o、同花 A，甚至 AA 都放回來。兩家的範圍各自扣掉三張公共牌，按翻前選這條路的頻率加權，再把所有含 A 的手牌除以各自的總組數。這一步還沒指定任何人的底牌，也還沒用翻牌過牌去篩一次。',
      '大盲對 LJ 約有 110 組帶 A 的牌，對 BTN 約 90 組。同時，全部平跟的牌卻從約 628 組增加到 740 組。分子變小，分母變大，遇到 A 的比例就從 17.54% 降到 12.12%。',
      '換到開池方看，BTN 自己含 A 的比例也比 LJ 低。兩邊都少了 A，所以還要看其他牌。像 96o 大盲對 LJ 全部棄牌，對 BTN 卻全部跟注。這手翻到 6，手上多了一對。大盲對 BTN 多跟進來的 Q6o 也有一對，換成 Q7o，最大的底牌是 Q，還沒中對。不能把少掉的頂對直接算成多出來的棄牌。'
    ],chart:chart('固定 A❤️6🔷3☘️，兩家各有多少牌含 A？',()=>[
      ...pair.map(m=>[m.opener+' 開池',portion(range(m,m.opener,'Ah6d3c'),withAce)]),
      ...pair.map(m=>['大盲對 '+m.opener,portion(blind(m),withAce)])
    ],'可以確認大盲有好踢腳的頂對少了。至於中對、底對和高牌怎麼防守，還得把下注尺寸放回來看。',null,'%',2)},
    {title:'這個位置差，換到 50bb 還剩多少？',paragraphs:[
      '兩個位置還是開到 2.3bb，平跟後還是 6.1bb。50bb 大盲拿 AQo 對 BTN 約 55% 加到 9.8bb，另外約 45% 直接推，沒有平跟。對 LJ 卻還有約 15% 平跟。這次大盲過牌，LJ 和 BTN 在單 A 彩虹面卻都很接近全打。',
      '差別之一是後手。50bb 翻牌剩 47.7bb，約 7.8 個底池。80bb 剩 77.7bb，約 12.7 個底池。後面能放進去的籌碼越多，遇到過牌加注、後兩街被迫再決定的代價也會變。兩個深度的翻前範圍和可用尺寸同時在變，這組數字沒辦法單獨量出其中一項的影響。',
      '回到桌上，先看大盲的強 A 翻前去了哪裡，再找他多跟進來的弱牌在這張翻牌中了什麼。兩個問題都回答完，才有辦法判斷，自己那手沒中對的牌花 2bb，究竟在爭取什麼。'
    ],chart:chart('單 A 彩虹，大盲過牌後各打多少？',()=>depths.map(m=>[m.depth+'bb '+m.opener,family(m).bet]),
      '同樣從 LJ 換到 BTN，50bb 的下注頻率只高出 3.23 個百分點，80bb 卻高出 18.48 個百分點。','raise','%',2)}
  ],
  transfer:'對手拿 AQo、AJo 面對 BTN 也喜歡只跟，你還會直接套用 80bb 的小注頻率嗎？',
  resolution:'先固定其他牌不動，把這兩手的平跟率換成對 LJ 的比例。A63 上，大盲多了約 8.6 組好踢腳頂對。拿沒中對、又沒擋到這些 A 的牌，原本預期對方會蓋的比例就值得重估。要調低多少，還要看他拿 6x 和弱聽牌遇到小注怎麼打。',
  rule:'從報表找出多打的尺寸，再從翻前找出對手少了哪些強牌、多了哪些邊緣牌。最後用同一張翻牌檢查，那些邊緣牌有沒有理由繼續。'
};
