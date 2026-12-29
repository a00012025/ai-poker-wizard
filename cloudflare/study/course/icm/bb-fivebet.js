import {versus} from '../../content/core/defence-ranges.js';
import {comparison} from '../../lesson-comparison.js';
import {range,handsTable,actionsTable,replyCounts} from './comparison.js';
import {defence,depthGuide} from './native-depth.js';

const seats=['CO','BTN'];
const both=(ids,step)=>ids.map(id=>id+'-'+step);
const first=i=>seats.map(s=>defence(50,s,'R2p1')[i]);
const bb=first(4);
const face=both(bb,'R12p5');
const decision=both(face,'R25'),called=both(decision,'R50');
const other=both(face,'R50');
const earlyBlind=first(2),earlyOpen=both(earlyBlind,'R12p5');
const earlier=both(earlyOpen,'R25');
const matchup=['對 CO','對 BTN'];
const all=[...earlier,...decision];
const dates=['18% · CO','18% · BTN','15.2% · CO','15.2% · BTN'];

function outcome(hand){
  return [hand,called.flatMap(id=>[versus(id,hand,'F').share,versus(id,hand,'C').eq])];
}

export const bigBlindFive=depthGuide('icm-bb-fivebet',bb[0],'As4h',{
  unit:'core-icm-threebet',
  title:'50bb 面對 4bet，大盲該拿哪些牌反推？從 CO 換到 BTN 看 A4o',
  tags:['50bb','BB','CO','BTN','4bet','5bet','阻擋效應','A4o','76s'],
  intro:'千人賽剩 152 人，全桌 50bb。CO 開到 2.1bb，BB 拿 A4o 加到 12.5bb，CO 再加到 25bb。大盲通常會棄牌。把開池的人換成 BTN，前面的尺寸都一樣，大盲反而幾乎每次都推。是哪一段範圍變了？',
  sections:[
    {title:'先看大盲原本拿什麼牌加到 12.5bb',paragraphs:[
      '對 CO 或 BTN，BB 拿 K5o、A4o 都會有一部分 3bet。這兩手牌都能擋到強牌，卻很難在沒位置的情況下跟注 4bet。要不要拿去反推，得先看對方願不願意棄牌。',
      '整體看起來兩個位置幾乎沒有差別。面對 25bb，BB 約六成棄牌、四成全下，平跟不到 1%。但只看已經 3bet 的 A4o，對 CO 約 6% 全下，對 BTN 卻約 96%。K5o 呢？兩邊都棄牌。',
    ],range:range('把大盲的第一次加注和最後的反推分開看',[...bb,...decision],
      ['對 CO 開池','對 BTN 開池','對 CO 4bet','對 BTN 4bet'],'A4o'),
    comparison:handsTable('已經加到 12.5bb 的牌，面對 25bb 有多常推？',decision,matchup,
      ['AA','AKs','A5o','A4o','K5o','76s'],'jam','每一格只算 BB 先前選擇 3bet 的部分。',1)},
    {title:'兩種 4bet，先把拿去直接全下的強牌扣掉',paragraphs:[
      '輪到 CO 面對 12.5bb。AA 每次都加到 25bb，AKs 約九成也這樣打。換到 KK，幾乎每次都只跟，AKo 則幾乎每次直接推。估計大盲反推以後會遇到哪些牌，KK 和 AKo 的組數在這裡都已經很少了。',
      'BTN 也用 KK 平跟，不同的地方是有約 5% 的 AKo 會加到 25bb。雖然只占一小部分，但 AKo 原本有 12 組，最後還能留下約 0.6 組。這些牌遇到大盲全下，會怎麼回應？',
    ],range:range('開池方先面對 12.5bb，再看加到 25bb 遇到全下的範圍',[...face,...called],
      ['CO 遇到 3bet','BTN 遇到 3bet','CO 遇到全下','BTN 遇到全下'],'AKs',1),
    comparison:handsTable('面對 12.5bb，哪些會再加到 25bb？',face,seats,
      ['AA','KK','AKs','AKo','A9o','A8o','A4o'],'raise','只看 25bb 這個尺寸，直接全下的部分另計。')},
    {title:'拿著 A4o，打掉了誰？被跟注時又怕誰？',paragraphs:[
      '先看 CO。BB 全下，CO 主要拿 AA、AKs 跟注。BB 手上有一張 A，對手的 AA 從 6 組剩 3 組，AKs 也從 4 組剩 3 組。再乘上 AKs 加到 25bb 的頻率，約剩 2.65 組。',
      '同一張 A 也會擋到你想打掉的牌。CO 拿 A9o 加到 25bb 的部分原本約 5.2 組，考慮 BB 手上的 A 以後只剩 3.9 組。A4o 還會擋到對手拿 A4o 詐唬。算阻擋效應，跟注和棄牌的兩邊都要扣。',
      '再換成 BTN。原本決定拿來跟注的 AKo 約有 0.6 組，扣完剩 0.44 組。A4o 遇到 AKo 雖然被壓制，還可以靠一對 4 贏。遇到 AA，就算翻到一張 4 也不夠。對 BTN，BB 拿 A4o 預估能打掉的比例略高，被跟注時的勝率也從約 16% 升到 17%。',
    ],comparison:comparison('BB 推回去，手上的兩張牌會改變什麼？',
      ['BB 手牌','CO 棄牌','被跟注時的勝率','BTN 棄牌','被跟注時的勝率'],()=>['A4o','A5o','K5o','76s'].map(outcome),
      '剩 152 人。用對手已加到 25bb 的組合加權，扣掉 BB 手牌，沒有再估計前面棄牌的花色和點數。勝率包含平分底池的份額。這兩項能解釋方向，計算 ICM 的 EV 還要考慮不同結果對獎金的影響。',
      {after:2,columnColors:['fold','call','fold','call']})},
    {title:'頻率差了將近九成，兩種打法的 EV 差多少？',paragraphs:[
      '以棄牌為 0，大盲拿 A4o 全下，對 CO 的 EV 約是 −0.057，對 BTN 則是 +0.019。兩邊剛好落在 0 的兩側。這些是 GTO Wizard 顯示的 ICM EV，不能當成贏了或輸了幾個大盲。接近打平時，混合頻率也可能受到收斂誤差影響。',
      '換成 K5o，你擋得到 AK，卻擋不到最想避開的 AA。對 CO 被跟注時只剩約 15% 的勝率，讓對手棄牌的機會也比 A4o 少。它可以拿來打掉開池範圍裡較好的 Kx，遇到 4bet，這個理由就不成立了。',
      '換成 76s，雖然沒有擋到 AA 和 AK，但 A9o、A8o 這些會棄牌的組合也都還在。被跟注時還有接近三成的勝率。不過從第一張圖回頭看，原本 4 組 76s 只有約 0.34 組會加到 12.5bb。走到這一步幾乎都推，一開始大多仍然平跟。',
    ],range:range('BB 先面對開池，再看已經 3bet 的 76s 遇到 25bb 怎麼打',[...bb,...decision],
      ['CO 開池','BTN 開池','CO 4bet','BTN 4bet'],'76s',2)},
    {title:'如果開池方直接推 50bb 呢？',paragraphs:[
      '把決定權交回開池方。CO 和 BTN 都會拿絕大部分 AKo 直接全下。這時大盲得把最後 37.5bb 跟進去，A4o 和 76s 都棄牌。即使面對 25bb 時願意反推，少了讓對手棄牌的機會，也不代表可以跟注全下。',
      '真正可以跟的牌少到什麼程度？對 CO，BB 主要拿 AA、KK 和 AK 跟注。對 BTN 多了 QQ。不過這裡的 QQ 只算最初加到 12.5bb 的約 1.5 組，其他 QQ 在前面就已經決定平跟了。',
    ],range:range('輪到大盲，對照 4bet 到 25bb 和直接全下',[...decision,...other],
      ['CO 25bb','BTN 25bb','CO 全下','BTN 全下'],'A4o'),
    comparison:actionsTable('4bet 尺寸改變，大盲多常棄牌？',[...decision,...other],
      ['CO 25bb','BTN 25bb','CO 全下','BTN 全下'],[['棄牌','fold'],['跟注','call'],['再推','jam']],
      '只看大盲先前已經 3bet 的範圍。面對全下只能跟注或棄牌。')},
    {title:'換到 BTN 拿 AA，怎麼讓大盲的 A4o 願意打光？',paragraphs:[
      '大盲拿 KK、AKo，遇到 25bb 會反推，遇到 50bb 也會跟。扣掉 BTN 手上的兩張 A，這裡兩手各有六組。BTN 不管選哪個尺寸，這十二組牌都願意打光。',
      '再看 A4o。BTN 直接推，BB 每次棄牌。BTN 先加到 25bb，BB 的 A4o 卻有約 1.4 組會反推，這時候 AA 當然跟注。把 A2o 和 65s 也算進去，光是這三手就多了約 4.7 組願意打光的牌。',
      'BTN 的 AA 每次都選 25bb。這樣比直接推多約 0.348 獎金 EV，也比平跟多約 0.105。拿強牌選加注尺寸，先看哪些較弱的牌兩個尺寸都會繼續，再看留下反推的機會，能不能讓對手多投入籌碼。',
    ],range:range('BTN 面對 12.5bb 再加注，BB 拿 A4o 怎麼回應？',[decision[1],other[1]],['BTN 加到 25bb','BTN 推 50bb'],'A4o',1),
    comparison:replyCounts('BTN 拿 AA，大盲有幾組牌願意打光？','AA',['KK','AKo','A2o','A4o','65s'],
      [['反推 50bb',decision[1],'R50'],['跟注全下',other[1],'C']],
      '第一欄是 BTN 加到 25bb，第二欄是 BTN 直接全下。已扣掉兩張 A，只算大盲先前加到 12.5bb 的部分。',1)},
    {title:'再往前推到剩 180 人，K5o 還是一定棄牌嗎？',paragraphs:[
      '先看 BTN 拿 KK 面對 12.5bb 怎麼打。剩 152 人，KK 每次平跟。剩 180 人，KK 卻每次加到 25bb。這時候 BB 手上的 K，除了能擋到 AK，還能讓 BTN 拿來 4bet 的 KK 從 6 組減到 3 組。',
      '看起來是個可以拿 K5o 反推的好機會。不過 BB 一開始面對 BTN 開池，這手牌約 95% 平跟。剩下不到 5% 加到 12.5bb 的部分，遇到 25bb，才有約七成願意把籌碼幾乎全推進去。',
      '如果 BTN 一開始直接 4bet 全下，BB 的 K5o 還是棄牌。擋到 KK 有助於增加自己反推時對手棄牌的機會，輪到你考慮跟注全下時，K5o 就只能靠攤牌贏。',
    ],range:range('剩 18%，KK 走哪條線？BB 的 K5o 還剩幾組？',
      [...earlyOpen,...earlyBlind,...both(earlyOpen,'R50')],
      ['CO 遇 3bet','BTN 遇 3bet','BB 對 CO','BB 對 BTN','CO 推後 BB','BTN 推後 BB'],'KK'),
    comparison:handsTable('兩個階段，KK、JJ 和 AK 有多常 4bet 到 25bb？',[...earlyOpen,...face],dates,
      ['KK','JJ','AKo','AKs'],'raise','剩 18%，同樣是 KK，CO 有約四成 4bet 到 25bb，BTN 則每次都加到 25bb。')},
    {title:'剩 180 人，差 0.1bb 有什麼不同？',paragraphs:[
      '較早的階段，BB 面對 25bb 還會加到 49.9bb。以 CO 開池為例，大盲約 17% 加到 49.9bb，另有 19% 全下。只看紫色的全下，會漏掉將近一半願意投入幾乎所有籌碼的牌。',
      '對 CO 來說，遇到 49.9bb 可以再把最後 0.1bb 推進去，遇到 50bb 只能跟注或棄牌。拿 AA 幾乎每次都會投入最後的籌碼，但在兩張圖上，看到的會分別是全下和跟注。',
      '比較這兩條線，直接看 CO 有多常棄牌最清楚。兩邊都是約 44%。剩 152 人再遇到 50bb，CO 約 53% 棄牌。回去看跟注範圍，前面還有 TT、JJ 和 KK，越靠近泡沫，KK 多半早在遇到 3bet 時就已經平跟了。',
    ],range:range('從 BB 怎麼反推，看到 CO 和 BTN 是否願意打光',
      [...earlier,...both(earlier,'R49p9'),...both(earlier,'R50')],
      ['BB 對 CO','BB 對 BTN','CO 遇 49.9bb','BTN 遇 49.9bb','CO 遇 50bb','BTN 遇 50bb'],'AA',1),
    comparison:actionsTable('BB 遇到 25bb，剩 0.1bb 和直接全下要一起看',all,dates,
      [['棄牌','fold'],['跟注','call'],['加到 49.9bb','raise'],['全下','jam']],
      '剩 15.2% 時，這兩個位置的解都沒有 49.9bb 這個選項。')},
  ],
  rule:'遇到 4bet，先看強牌分到平跟、4bet 和直接全下各有多少。想拿 Ax 反推，再看它同時擋到哪些跟注和棄牌。兩邊都接近打平時，回頭找 K5o 能不能擋到對手的 KK，再比較 76s 被跟注時有多少勝率。這兩個判斷都能用在其他位置。',
});
