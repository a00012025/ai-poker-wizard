import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {against,opponentGroup} from '../core/bubble-charts.js';
import {combos,ev} from '../final/seat-evidence.js';
import {both,step} from '../final/prize-open-evidence.js';
import {comparison} from './prize-comparisons-evidence.js';

const opened=['i25a-SB','p25-SB'],threeBet=['i25a-BB-SB','p25-BB-SB'];
const back=['bi25a-R3-R7.5','bp25-R3-R7.5'];
const big=back.map(id=>id+'-R15'),last=big.map(id=>id+'-R34');
const short=big[1]+'-R33.9',again=short+'-R34';
const hands=['ATo','KQo','KQs'];
const arrived=id=>+nodes[id].hands.ATo.reach.toFixed(2);

function canShove(id,hero,h){
  const range=opponentGroup(id,hero,'R34');
  const kept=range.kept.find(row=>row.name===h);
  return +(kept?.w??0).toFixed(2);
}

export const bountyBlindCall=[
  comparison('last-nineteen','ATo','AsTd',[
    last[1],last[0],...opened,...threeBet,...back,...big,short,again
  ],'call',['盲戰','SB','BB','36bb','34bb','4bet','5bet jam','KQo','KQs','跟注全下'],{
    title:'小盲同樣補 19bb，怎麼 ATo 勝算變低，反而每次都跟？',
    intro:'千人賽剩 250 人，前面六家都棄牌。你在小盲有 36bb，拿 A♠️T🔷 開到 3bb。大盲有 34bb，加到 7.5bb。你再加到 15bb，他推滿 34bb。現在換你決定，還要不要再放 19bb？',
    question:'同一桌、同一條行動線，一般賽拿 ATo 幾乎每次都棄牌，PKO 卻全跟。是因為大盲在賞金賽推得更寬，讓你的牌比較容易贏嗎？',
    feedback:'恰好相反。面對 15bb，大盲推滿 34bb 的比例從約 43% 降到 38%，ATo 對這次全下的估計權益也從約 34% 降到 30%。先把跟注後兩個人各自可能拿到的東西算清楚。',
    focusByNode:{[big[0]]:'K5o',[big[1]]:'K5o',[threeBet[0]]:'K5o',[threeBet[1]]:'K5o'},
    sections:[
      step('贏的時候，誰能淘汰誰？',[
        '兩場從 UTG 到大盲，八家依序有 22、26、28、38、24、32、36、34bb。小盲已放 15bb，大盲放 34bb，加上 1bb 前注，底池 50bb。補 19bb 爭 69bb，單算籌碼需要約 27.54% 權益。',
        '你棄牌還有 21bb，跟輸剩 2bb，兩種結果都還能繼續打。你若獨贏，大盲就出局。這桌兩盲的賞金都折合約 6.12bb，只有你有機會在這一手拿到對方的賞金。',
        '大盲推滿 34bb 後，小盲整體跟注率從一般賽約 60.47% 升到 PKO 約 69.52%。ATo 和 KQo 的差距比整體大得多。KQs 卻兩場都跟，接下來要看這三手各自有幾組能走到這裡。'
      ],'小盲已加到 15bb，遇到大盲推 34bb 的跟注率',both(last,hands,(id,h)=>rate(id,'C',h)),
      '每列只算小盲拿這手牌，先開到 3bb 又加到 15bb 的部分。先前選擇補盲或只跟到 7.5bb 的牌，都不會遇到這個決定。','%','call'),
      step('同樣十二組 ATo，差距先出現在開池',[
        '一般賽的 ATo 約 16.9% 開到 3bb，剩 2.03 組。PKO 約 82.84% 開到 3bb，剩 9.94 組。兩場都可以補半盲，這兩個動作的 EV 各自只差不到 0.0003。精細頻率可能受收斂影響。',
        '等大盲加到 7.5bb，兩邊的 ATo 都有約兩成再加到 15bb。最後跟棄表裡，一般賽有 0.4104 組 ATo，PKO 有 2.0436 組。第二步的比例這麼像，組數仍差約五倍。',
        '換一手 KQo，第一步一般賽約 38% 開池，PKO 約 94%。第二步用 15bb 的比例也從約 5% 增到 34%。最後等著決定是否跟注全下的 KQo，從 0.23 組變成 3.83 組。'
      ],'小盲拿 ATo，開到 3bb 和再加到 15bb 各留下幾組？',()=>back.flatMap((id,i)=>{
        const name=i?'PKO':'一般賽';
        return [[name+' 開到 3bb',arrived(id)],[name+' 再加到 15bb',arrived(last[i])]];
      }),'直接讀小盲下次輪到時的到達組數，還沒扣大盲的底牌。用四捨五入的頻率乘回去，尾數可能略有差異。',combos,'raise'),
      step('大盲的 34bb，哪一場比較好打？',[
        '固定小盲的底牌，把大盲先加到 7.5bb、再推到 34bb 的每手牌按組數加權，扣掉撞牌的組合。每種對戰用 25 萬次單挑攤牌抽樣估計權益，平手各分一半，沒考慮前六家棄牌的資訊。',
        '大盲加到 7.5bb 後，一般賽約 183 組、PKO 約 169 組有下一步明細。拿前一步的頻率核對，一般賽約 0.11 組、PKO 約 0.04 組沒列到。這是用已知範圍估出來的權益，精度有限。',
        '三手對 PKO 這次全下的權益都比較低。一般賽 ATo 約 33.58%，已經高過籌碼門檻，原解卻幾乎全棄。光靠底池賠率，還沒算出從 21bb 掉到 2bb 對名次獎金有多傷。'
      ],'小盲三手牌對大盲推滿 34bb 的估計攤牌權益',both(big,hands,(id,h)=>against(id,h,'R34')),
      '這張圖只看已推到 34bb 的大盲。PKO 還有加到 33.9bb 的選項，兩個尺寸的牌要分開數。'),
      step('大盲的 K5o 在哪一步變少？',[
        '一般賽的大盲約 35.54% 用 K5o 加到 7.5bb，留下 4.26 組。遇到 15bb，約 85.76% 推，合計約 3.66 組。小盲的 ATo 不擋 K5o，對它還有約 65% 權益。',
        '換成 PKO，大盲只有約 0.41 組 K5o 加到 7.5bb。這些牌遇到 15bb 只會跟或棄，沒有一組推回來。換成 TT，一般賽約有 2.24 組先加到 7.5bb，PKO 則是六組都加到 7.5bb。這些 TT 遇到 15bb，兩場都幾乎每次反推。',
        '也有對你有利的變化。你拿 ATo，對手推回來的 AJo 從約 6.26 組減到 1.74 組。這手壓住你的踢腳，少遇到它很好，只是合計所有變化後，ATo 的權益仍下降。'
      ],'小盲拿 ATo，大盲有幾組先加到 7.5bb 再推 34bb？',both(big,['K5o','TT','AJo'],(id,h)=>canShove(id,'ATo',h)),
      'TT 在 PKO 加到 7.5bb 有六組。扣掉你手上的 T🔷，只剩三組。這裡已經把這張 T 的影響算進去。',combos,'jam'),
      step('拿到賞金的機會，值不值得再補 19bb？',[
        '先在各自的賽制裡，把跟注和棄牌的獎金 EV 放在一起比。一般賽 ATo 跟比棄少 0.11232，PKO 卻多 0.37846。前者幾乎都棄，後者每次都跟。獎金結構、對手推的範圍和可用尺寸都換了，兩個差額再相減，算不出一筆賞金值多少。',
        '把 69bb 的底池和折合約 6.12bb 的賞金分開算。平手能分到 34.5bb，卻沒有淘汰大盲。估計能拿回多少籌碼，用 69bb 乘上 equity。再看額外的賞金價值，才用 6.12bb 乘上獨贏的機率。',
        '一般賽的 KQo 跟比棄少 0.06061，卻仍有 12.69% 跟。這手只有約 0.23 組能走到這裡，頻率和 EV 未必都已收斂。更值得先分清的是 KQs，兩場跟注都明顯勝過棄牌。'
      ],'大盲推滿 34bb，小盲跟注的獎金 EV 減去棄牌 EV',both(last,hands,(id,h)=>gap(id,h,'C','F')),
      '每列的零都代表當下棄牌。一般賽的 KQo 和 KQs 都拿著 K 和 Q，面對這一批全下，換成同花多了約 3.57% 攤牌權益。',ev),
      step('把 T🔷 換成 9🔷，還有同樣的賞金可拿',[
        '這次只看 PKO。A9o 加到 15bb 還有約 2.61 組。拿走一張 9，確實把大盲的 99 擋掉一半，卻把剛才擋住的三組 TT 全放回來。',
        '為什麼一樣擋一半，結果差這麼多？TT 六組都先加到 7.5bb，後來幾乎全推。99 卻只有約 1.94 組先加到 7.5bb，其中又只有約 47% 願意推滿 34bb。你拿到 9，只少碰到約 0.45 組這樣的 99。',
        '連同其他牌一起算，A9o 的估計攤牌權益約 28.43%，跟注 EV 卻比棄牌低 0.04323，原解約 99.99% 棄牌。除了阻擋，踢腳也變小了。兩手都能爭同一筆賞金，跟注的結果仍然分開。'
      ],'PKO 大盲推滿 34bb，換小盲底牌後還有幾組 TT 和 99？',()=>['TT','99'].flatMap(h=>
        ['ATo','A9o'].map(hero=>[hero+' 對 '+h,canShove(big[1],hero,h)])),
      '每組先固定大盲的對子，再換小盲的踢腳。你拿 T，少遇到約三組 TT。拿 9，卻只少遇到約 0.45 組 99。',combos,'jam'),
      step('大盲若只加到 33.9bb，ATo 怎麼只跟約 46%？',[
        '這裡換成大盲加到 33.9bb，手上還有 0.1bb。你拿 ATo 可以補 18.9bb 看翻牌，讓大盲保留最後 0.1bb，也可以把他推到全下。原解的 ATo 有 45.7% 平跟，另外 54.3% 推到 34bb。',
        '你推到 34bb，大盲再補 0.1bb 就能爭 69bb，原解全部跟注。小盲拿 ATo 平跟和再推的 EV 只差 0.00008，別把這個比例看得太精確。兩個尺寸下，ATo 都沒有棄牌。',
        '換成 KQo，約 46% 平跟、54% 推。這一桌若把平跟率當成願意繼續打的比例，就會漏掉一半以上的 KQo。'
      ],'PKO 大盲加到 33.9bb，小盲如何繼續？',()=>['ATo','KQo'].flatMap(h=>[
        [h+' 平跟',rate(short,'C',h)],[h+' 推到 34bb',rate(short,'R34',h)]
      ]),'這次只看大盲加到 33.9bb 的分支。大盲推滿 34bb 時，小盲無法再加注，才可以直接拿跟注率當作繼續的比例。','%',['call','jam','call','jam'])
    ],
    transfer:'你拿 ATo，對手這次直接推滿 34bb。因為他有時也會加到 33.9bb，就把兩個尺寸的牌混在一起估勝率，可以嗎？',
    resolution:'先看 AJo。大盲已經加到 7.5bb，又遇到 15bb，會把部分 AJo 分到 33.9bb。你拿 ATo，兩種尺寸裡分別還有約 1.45 組和 1.74 組 AJo。這次看到 34bb，只把後面 1.74 組放進全下範圍。',
    rule:'先確認這一手能淘汰誰，再把對手每種尺寸的範圍分開。跟注價格一樣，拿到賞金的條件和對手留下的牌仍會影響決策。'
  })
];
