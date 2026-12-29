import nodes from '../../data.js';
import {classes} from '../../hand-classes.js';
import showdown from '../../showdown.json' with {type:'json'};
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus,equityWithout} from '../core/defence-ranges.js';
import {example,byDepth,open} from '../core/rfi-evidence.js';
import sample from './short-open-folds.json' with {type:'json'};

const id=d=>open(d,'UTG+1');
const last=d=>open(d,'BB-UTG+1');
const refs=ds=>ds.flatMap(d=>[id(d),last(d)]);
const win=(d,h)=>sample.hands[h][d].win;
const rounded=x=>+x.toFixed(3);
const shove=(d,h)=>gap(id(d),h,'RAI','F');
// Conditional on UTG having folded and UTG+1 holding h. The residual
// includes everyone who continued, including multiway showdowns.
const freePot=(d,h)=>win(d,h)*nodes[id(d)].pot;
const rest=(d,h)=>shove(d,h)-freePot(d,h);
const ifCalled=(d,h)=>rest(d,h)/(1-win(d,h));
const against=(h,v)=>showdown.matrix[classes.indexOf(h)][classes.indexOf(v)]/100;
const together=(ds,hs,read)=>ds.flatMap(d=>hs.map(h=>[d+'bb '+h,read(d,h)]));
const pair=['22','K9o'];
const step=read=>together([4,5],pair,read);
const short=[2,3,4,5,6,7,8,9];
const tags=['Chip EV','翻前','UTG+1','BB','open jam','短碼'];

const twos={
  id:'short-open-twos',title:'4bb 推 K9o，5bb 卻改推 22。多出來的 1bb 用在哪裡？',
  ...example('UTG+1',5,'22',refs([4,5,6,7,8,9])),holding:'2s2d',
  tags:[...tags,'22','K9o','4bb','5bb','7bb','9bb'],
  intro:'八人桌，前注合計 1bb，UTG 棄牌。你在 UTG+1 拿 2♠️2🔷，身後還有六個人。這桌每人 5bb，盲注和前注合起來就有你一半的籌碼。',
  question:'如果再少 1bb，這手 22 應該更想推嗎？',
  feedback:'只剩 4bb，22 每次都棄牌。多 1bb，反而每次都推。先拿同一個位置的 K9o 來比，你會看到完全相反的調整。',
  rule:'短碼全下，分開算兩筆。沒人跟時贏到的盲注和前注，足以補上有人跟時的損失嗎？再看多推 1bb，這兩筆各改變多少。',
  transfer:'如果最重要的是讓後面六家都棄牌，為什麼不把 22 全下的最佳時機記成 9bb？',
  resolution:'9bb 比 7bb 更容易直接拿下底池，但 22 被跟注時平均多虧約 0.73bb。算回每次推，9bb 反而比 7bb 少賺約 0.10bb。',
  sections:[
    {title:'先看兩手牌在哪裡交換順序',paragraphs:[
      '4bb，UTG+1 拿 K9o 全下多賺約 0.04bb，22 卻虧約 0.04bb。全桌一起加深到 5bb，K9o 全下虧約 0.11bb，22 卻賺 0.07bb。',
      '4bb 的開池範圍約 31%，5bb 縮到約 27%。如果把 5bb 想成「原來那 31% 拿掉幾手最差的牌」，就會漏掉剛加進來的 22。'
    ],chart:chart('UTG+1 直接推，比棄牌多賺多少？',
      ()=>step(shove),'這兩桌只能選全下或棄牌。每兩列比較同一個深度。',null,'bb')},
    {title:'多推 1bb，大盲的跟注門檻提高多少？',paragraphs:[
      '如果前五家都棄牌，大盲遇到 4bb 全下，補 3bb 爭 9.5bb，打平只要約 31.6%。換成 5bb，補 4bb 爭 11.5bb，門檻提高到約 34.8%。',
      '大盲的跟注範圍從約 66% 縮到 42%。像 Q8o，原本每次跟，現在每次棄牌。不過這張圖要等行動走到大盲才適用。'
    ],chart:chart('只剩大盲，面對 UTG+1 全下有多常跟？',
      ()=>byDepth([4,5],d=>rate(last(d),'C')),
      '先看大盲所有手牌的策略，還沒有固定 UTG+1 拿哪兩張。','call')},
    {title:'你拿 22 推，有多常看到六家都棄牌？',paragraphs:[
      '大盲一個人有將近六成會棄牌，離六家都棄還很遠。5bb 拿 22 推，從 LJ 一路棄到 BB 的機會只有約 13.6%。同一桌換成 K9o，增加到約 17%。',
      'K9o 拿走一張 K，像 AK 和 KQ，對手就各少了四組。拿 22 就沒有這個好處。不過兩手牌從 4bb 到 5bb，都比原本更容易直接拿下底池。'
    ],chart:chart('已知 UTG 棄牌、UTG+1 的手牌，後面六家都棄牌的機率',
      ()=>step((d,h)=>percent(win(d,h))),
      '每手抽樣 480 萬次。固定起手牌，不重複發牌，按 UTG 和後面六家的棄牌頻率加權。這四個估計的 95% 抽樣誤差約在正負 0.05% 內。')},
    {title:'先把沒人跟的那一筆算出來',paragraphs:[
      '每次沒人跟，你都贏 2.5bb。4bb 拿 22 推，有約 4.88% 直接拿下，平均每次推就有 4.88% × 2.5，約 0.12bb 來自這一項。',
      '加深到 5bb，這一筆增加到約 0.34bb。換成 K9o 更漂亮，從約 0.17bb 增加到 0.42bb。如果只看這一項，K9o 更有理由推。'
    ],chart:chart('沒人跟的底池，平均每次全下貢獻多少？',
      ()=>step((d,h)=>rounded(freePot(d,h))),'分母包含全部全下的次數。有人跟的那一次，這一項就記零。',null,'bb')},
    {title:'把另一筆放回來，才看得出 K9o 怎麼了',paragraphs:[
      '5bb 拿 22 推，整體賺 0.07bb。扣掉沒人跟貢獻的 0.34bb，得到約 −0.27bb。這就是所有被跟注的結果，攤回每一次全下的平均值。',
      '同樣拿 K9o 推，沒人跟貢獻約 0.42bb，整體卻虧約 0.11bb，表示另外一筆虧約 0.53bb。K9o 比 22 更容易讓對手棄牌，卻補不回有人跟時多出的損失。'
    ],chart:chart('只看有人跟的結果，平均每次全下貢獻多少？',
      ()=>step((d,h)=>rounded(rest(d,h))),
      '用原解的全下 EV 扣掉上一張圖的估計。包括單挑和多人攤牌。這一筆加回上一筆，就是第一張圖。',null,'bb')},
    {title:'真的被跟注時，平均一次虧多少？',paragraphs:[
      '前一張圖每次推都算進分母。現在只想看有人跟的那些次數。5bb 的 22 約有 86.4% 至少被一家跟注，把 −0.27bb 除以 86.4%，約等於 −0.31bb。',
      '4bb 的時候，被跟注一次，K9o 平均還比 22 少虧一點。到了 5bb，K9o 被跟一次平均虧約 0.64bb，已經超過 22 的兩倍。'
    ],chart:chart('至少一家跟注時，UTG+1 平均每次的淨收益',
      ()=>step((d,h)=>rounded(ifCalled(d,h))),
      '用前一張圖除以被跟注的機率。這是由全下 EV 和棄牌機率反推的估計，沒有假設只會被大盲跟。',null,'bb')},
    {title:'拿 K9o，哪些跟注最不希望看到？',paragraphs:[
      '對手拿 K6o，K9o 還有約 69% 權益。換成 AKo，兩個人都中 K 也贏不了踢腳，只剩約 24%。遇到 A9o 也只有約 26%。',
      '22 反而不怕這兩手，單挑都還有約 53%。它最怕的是 99 這種更大的口袋對。當對手連 Q8o 這些牌都開始棄，卻還是會跟 AK、A9，兩手牌受到的影響就會不同。'
    ],chart:chart('只發給兩家，22 和 K9o 對上同一手牌的權益',
      ()=>['AKo','A9o','99'].flatMap(v=>pair.map(h=>[h+' 對 '+v,against(h,v)])),
      '每一組起手牌配對抽樣 25 萬次，平手各分一半。這幾手用來說明哪種牌會壓制你。要估計整桌的結果，還得知道各手牌跟注的頻率。')},
    {title:'22 從 5bb 開始推，之後一路更好嗎？',paragraphs:[
      '從 5bb 到 7bb 確實越推越賺，到了 8bb 開始下降。9bb 雖然還是每次推，卻只比棄牌多賺約 0.04bb。',
      '實戰如果只記 22 都能推，會以為五個深度一樣有把握。其實 9bb 已經比 7bb 接近棄牌很多。'
    ],chart:chart('小口袋對 22 從 5bb 推到 9bb 的 EV',
      ()=>byDepth([5,6,7,8,9],d=>shove(d,'22')),'都是 UTG+1，六家還沒行動。','jam','bb')},
    {title:'對手明明更常棄，怎麼賺得更少？',paragraphs:[
      '7bb 推 22，大約 29% 沒人跟。到了 9bb，已經有約 39% 直接拿下。多出來的 10%，每次贏的還是那 2.5bb。',
      '被跟注時卻是拿 9bb 去打。從 7bb 到 9bb，平均被跟一次的損失從約 0.81bb 增加到 1.54bb。下次覺得「多推兩個盲注應該能打掉更多牌」，把這筆代價也算回去。',
      '把有人跟注和沒人跟注合在一起看，UTG+1 推 22 在 7bb 賺 0.137bb，9bb 只剩 0.035bb。讓對手更常棄牌，平均每次推反而少賺 0.102bb。'
    ],chart:chart('UTG+1 拿 22 推，後面六家都棄牌的機率',
      ()=>byDepth([7,9],d=>percent(win(d,'22'))),
      '固定對手在各自碼量的策略。抽樣估計的是無人跟注的機率，文中 EV 來自該桌的原解。')}
  ]
};

const suited=['98s','T8s'];
const headsUp=(d,h)=>versus(last(d),h,'C');
const dominatedTens=['ATs','ATo','KTs','KTo'];
const nine={
  id:'short-open-nine',title:'UTG+1 的 98s，怎麼 5bb 棄牌，7bb 又拿回來推？',
  ...example('UTG+1',7,'98s',refs(short)),holding:'9c8c',
  tags:[...tags,'4bb','5bb','7bb','9bb','98s','T8s','同花連張'],
  intro:'有效籌碼 7bb，前注合計 1bb。UTG 棄牌，你在 UTG+1 拿到 9☘️8☘️。前幾次研究這個位置，發現 5bb 的 98s 每次棄牌。',
  question:'7bb 要多冒兩個盲注的風險，為什麼還想推？把 9☘️ 換成 T☘️ 會更好嗎？',
  feedback:'7bb 的 98s 每次推，T8s 只有約一成推。T8s 其實比較容易打掉所有人。兩手牌的差別，要從有人跟進來時找。',
  rule:'同花牌多了一點牌力，可能也多了幾種被壓制的情況。先找對手會拿什麼 T 和 9 跟注，再想自己希望哪一張成對。',
  transfer:'大盲從跟 KTo 變成棄 KTo，98s 對大盲跟注範圍的優勢會完全消失嗎？',
  resolution:'9bb 的大盲已經棄 KTo，還是會用 KTs 和 AT 跟注。98s 在單挑估計裡約有 38.76%，T8s 約 38.25%，仍有一點差距。',
  sections:[
    {title:'先看 98s 進進出出的深度',paragraphs:[
      '全桌 4bb，98s 每次都推。換成 5bb，全部棄牌。到 6bb 又有約四分之三會推，從 7bb 到 9bb，每次都推。',
      '如果把這條線記成「5bb 特別不能推」，實戰很容易在最不重要的地方花最多時間。先看推和棄牌到底差多少。'
    ],chart:chart('UTG+1 拿 98s 直接全下的比例',
      ()=>byDepth(short.slice(2),d=>rate(id(d),'RAI','98s')),'桌上八人籌碼一起調整，UTG 每次都已棄牌。','jam')},
    {title:'從每次棄牌到每次都推，全下的收益差多少？',paragraphs:[
      '5bb 推會虧約 0.013bb，7bb 推會賺約 0.022bb。來回只差 0.035bb。至於 6bb 和 9bb，推比棄只多了 0.001 和 0.002bb，已經小到可能受收斂誤差影響。',
      '比較好記的方式，是從 4bb 開始把這手 98s 當開池邊界。再選一手牌驗證，手上的 9 換成 T，會不會比較想推？'
    ],chart:chart('同一手 98s，全下比棄牌多賺多少？',
      ()=>byDepth(short.slice(2),d=>shove(d,'98s')),
      '這裡用每一次輪到 UTG+1 拿 98s 的 EV，沒有乘上全下頻率。',null,'bb')},
    {title:'只有 2bb 或 3bb，確實是 T8s 更好',paragraphs:[
      '只剩 2bb，兩手推都能賺超過 0.2bb，T8s 多賺約 0.026bb。改成 3bb，T8s 也還小贏。',
      '3bb 時不管拿哪一手，後面六家都棄牌的機率不到 0.3%。幾乎每次推都得攤牌。大盲連 98o 都願意跟，這時候你拿 T8s，對方和你一起中 8，會很希望自己多那一點踢腳。'
    ],chart:chart('UTG+1 直接推 2bb 和 3bb，兩手牌各賺多少？',
      ()=>together([2,3],suited,shove),'沒人跟的機率另以六家的棄牌策略估算。全下 EV 直接取自原解。','jam','bb')},
    {title:'到了 7bb，哪手比較容易直接拿下？',paragraphs:[
      '7bb，98s 約有 30.2% 能讓後面六家都棄牌，T8s 約有 30.7%。也就是說，T8s 還是比較常不用攤牌就贏。',
      '大盲會用 AT、KT 跟。手裡有一張 T，確實會擋掉一部分。但多打掉這些牌，值多少？'
    ],chart:chart('UTG+1 推 7bb，六家全棄的機率',
      ()=>together([7],suited,(d,h)=>percent(win(d,h))),
      '每手抽樣 480 萬次，先扣除手上的兩張牌，再按 UTG 和身後六家的棄牌頻率加權。各自的 95% 抽樣誤差約正負 0.05%。')},
    {title:'多贏到約 0.01bb，到了攤牌又少掉多少？',paragraphs:[
      '沒人跟就贏 2.5bb。把這筆攤回每次全下，T8s 約賺 0.767bb，比 98s 多約 0.011bb。',
      '再從整體全下 EV 反推有人跟的那一筆。T8s 在這裡少了約 0.033bb，已經足夠把剛剛那點優勢吃掉。兩筆合起來，98s 賺 0.022bb，T8s 剛好打平。'
    ],chart:chart('每次推 7bb，兩種結果各貢獻多少？',
      ()=>[freePot,rest].flatMap((f,i)=>suited.map(h=>[h+(i?' 有人跟':' 沒人跟'),rounded(f(7,h))])),
      '分母是每一次全下。有人跟的損益包含多人攤牌，並非每次被跟注都只虧這麼多。',null,'bb')},
    {title:'先單獨看最後一個決定的人',paragraphs:[
      '假設前五家都棄牌，只看大盲會用哪些牌跟。4bb 面對大盲的跟注範圍，T8s 約有 45.9% 權益，比 98s 高約 1%。',
      '改成 7bb，大盲跟注率從約 66% 縮到約 27%，T8s 現在只剩約 39.5% 權益，反而低於 98s 的 40.1%。要找原因，可以看 T 和 9 各自還能遇到誰。'
    ],chart:chart('只和大盲跟注的牌單挑，兩手牌各有多少權益？',
      ()=>together([4,7],suited,(d,h)=>percent(headsUp(d,h).eq)),
      '依照大盲的跟注頻率加權並扣掉衝突牌。這張圖沒有模擬其他人棄掉的牌，不能直接拿來算整桌全下 EV。')},
    {title:'大盲先把哪些 9 丟掉？',paragraphs:[
      '4bb 大盲會跟 K9o、Q9o。你拿 98s，這些都是你不想在 9 高翻牌遇到的牌。7bb 這兩手大盲都棄了，KTo 卻留著。',
      '這對 98s 很有幫助。T8s 不但少了能用 T 反超 K9o、Q9o 的機會，還是可能撞上 KTo。'
    ],chart:chart('大盲面對 UTG+1 全下，這三手有多常跟？',
      ()=>['K9o','Q9o','KTo'].flatMap(h=>[4,7].map(d=>[d+'bb '+h,rate(last(d),'C',h)])),
      '同一手大盲底牌先看 4bb 再看 7bb。K9s 和 Q9s 仍會跟注。','call')},
    {title:'手上的 T 有時候很難幫到你',paragraphs:[
      '對手拿 KTo，T8s 中 T 對方也會中，而且踢腳更大。98s 中 9 或 8 都可能反超。單挑 KTo，98s 約有四成權益，T8s 只剩三成一。',
      '換成 ATo 也很像。光看起手牌的兩張點數，會覺得 T 比 9 好。知道對手手裡剛好有一張 T，就會想要其他點數。'
    ],chart:chart('固定大盲的一手牌，98s 和 T8s 對它各有多少權益？',
      ()=>['ATo','KTo'].flatMap(v=>suited.map(h=>[h+' 對 '+v,against(h,v)])),
      '每一組對戰抽樣 25 萬次。這裡看的是五張公牌發完後的結果。')},
    {title:'不過 T8s 也擋掉了八組跟注',paragraphs:[
      '大盲面對 7bb 會跟所有 AT 和 KT，合起來有 32 組。拿 98s，這 32 組都在。拿 T8s，AT 和 KT 各少四組。',
      '少撞八組是好處。還會遇到的 24 組，卻比拿 98s 的時候難打。要分辨哪個影響比較大，可以先把這一整段拿掉看看。'
    ],chart:chart('扣掉 UTG+1 的底牌，大盲還剩幾組 AT 和 KT 會跟？',
      ()=>suited.map(h=>[h,rounded(headsUp(7,h).kept.filter(v=>dominatedTens.includes(v.name)).reduce((s,v)=>s+v.w,0))]),
      '同花和不同花都計入。只針對大盲，沒有把其他人手裡的牌當成已知。','call',' 組')},
    {title:'如果大盲跟注的牌裡沒有 AT 和 KT 呢？',paragraphs:[
      '只把這四種牌拿掉，其他跟注不動。98s 對剩下的牌有約 40.14% 權益，T8s 也有約 40.11%。原本將近 0.6% 的差距，幾乎都消失了。',
      '所以在 7bb 這一桌，當你想把 98s 換成 T8s，記得檢查對方用來跟注的 Tx。它們能讓你的阻擋效應變好，也可能讓你被跟時少贏。'
    ],chart:chart('7bb 面對大盲跟注，拿掉 AT 和 KT 前後的權益',
      ()=>[false,true].flatMap(drop=>suited.map(h=>[h+(drop?' 拿掉後':' 原範圍'),drop?equityWithout(headsUp(7,h),dominatedTens):percent(headsUp(7,h).eq)])),
      '這是固定其他條件的試算，沒有重新求解。最後兩個數字很接近，不適合用來排高下。')}
  ]
};

const aces=['A5o','A6o','A7o'];
const weakAces=['A2o','A3o','A4o','A5o','A6o'];
const afterSeven=['LJ','HJ','CO','BTN','SB'].map(s=>'d7-UTG+1-'+s+'-2jam');
const six={
  id:'short-open-six',title:'UTG+1 剩 7bb，可以推 A5o 和 A7o，怎麼跳過了 A6o？',
  ...example('UTG+1',7,'A6o',[...refs([7,8,9]),...afterSeven]),holding:'As6d',
  tags:[...tags,...aces,'7bb','8bb','9bb','踢腳','阻擋效應'],
  intro:'八人桌，全桌 7bb，UTG 棄牌。你在 UTG+1 拿 A♠️6🔷，身後還有六家。要記住能推到哪一手不同花的 Ax，先從 A7o 往下找。',
  question:'如果 A7o 和 A5o 都可以推，A6o 也可以一起推嗎？',
  feedback:'這一桌，原解剛好跳過 A6o。拿這三手牌全下，讓六家都棄牌的機率卻幾乎一樣。先別急著用 A5o 可以做順子解釋，看看哪些人跟進來的時候，A5o 真的會比 A6o 好。',
  rule:'記不同花 Ax 的邊界，從 A8o、A7o 往下比，另外檢查 A5o。對手會跟很多更好的 Ax 時，能用兩張牌一起做小順子有幫助。對手開始拿小踢腳的 Ax 跟，踢腳的價值又會增加。',
  transfer:'9bb，A5o 已經棄牌，A5s 呢？如果把 5 再換成 2？',
  resolution:'9bb，A5s 全下仍然賺約 0.30bb。A2s 也還有約 0.10bb。記住不同花 Ax 的邊界後，同花牌要另外看。',
  sections:[
    {title:'先確認 A6o 的差距有多少',paragraphs:[
      'A7o 推比棄多賺約 0.11bb。往下一格，A6o 已經虧了約 0.03bb。再往下一格，A5o 反而賺 0.04bb。',
      '這三手的策略都很乾脆，A7o 和 A5o 每次推，A6o 每次棄牌。最容易記錯的地方，就是把「從 A5o 開始」當成所有更大的 A 都能推。'
    ],chart:chart('UTG+1 拿三種不同踢腳的 A，推 7bb 賺多少？',
      ()=>together([7],aces,shove),'三手都和棄牌比，已把前注和盲注算進底池。',null,'bb')},
    {title:'先排除一個很合理的猜測',paragraphs:[
      '既然拿 A 能擋住對手一些跟注，會不會手上的 5 剛好也擋掉了比較多牌，讓其他人更容易棄牌？',
      '按各家跟注範圍試算，三手推都有約 35% 可以直接拿到 2.5bb。A5o 和 A6o 的估計只差約 0.01%，差距小於抽樣誤差。'
    ],chart:chart('UTG 已經棄牌，UTG+1 推以後六家都棄牌的機率',
      ()=>together([7],aces,(d,h)=>percent(win(d,h))),
      '每手抽樣 480 萬次，先固定底牌，再依照 UTG 和後面六家的棄牌策略加權。95% 抽樣誤差約正負 0.05%。')},
    {title:'原來 A6o 被跟一次要多虧約 0.1bb',paragraphs:[
      'A5o 約有 35.1% 直接贏到 2.5bb，這部分平均每次推貢獻約 0.88bb。全下總共只賺 0.04bb，表示另外約 65% 有人跟的時候，平均一次要虧約 1.29bb。',
      '換成 A6o，同樣算一次，約虧 1.39bb。要找的差別，應該在有人願意跟注的時候。'
    ],chart:chart('至少一家跟注時，UTG+1 每次平均賺賠多少？',
      ()=>together([7],aces,(d,h)=>rounded(ifCalled(d,h))),
      '全下 EV 先扣掉沒人跟時的貢獻，再除以有人跟的機率。這是反推值，包含多人攤牌。',null,'bb')},
    {title:'只看大盲，剛好會得出相反的結論',paragraphs:[
      '前面都棄到大盲，他面對 7bb 全下有約 27% 會跟。扣除手上的 A 和踢腳，三手各自都會遇到 305 組跟注。',
      '只把這些牌拿來跟你單挑，A6o 的估計權益約 43.2%，還高於 A5o 的 42.9%。如果用大盲這一家來解釋為什麼不推 A6o，就會卡在這裡。'
    ],chart:chart('只跟大盲會跟注的牌單挑，UTG+1 有多少權益？',
      ()=>together([7],aces,(d,h)=>percent(headsUp(d,h).eq)),
      '單挑試算會扣除你的兩張牌，沒有算其他六家棄掉哪些牌，也不代表實際有人跟注時的總收益。')},
    {title:'把大盲前面的五家放回來',paragraphs:[
      '輪到 LJ，他後面還有五個人，跟注比大盲緊得多。只和 LJ 願意跟的牌單挑，A5o 權益約 33.9%，A6o 約 33.2%。順序換過來了。',
      '往 HJ、CO、BTN 和小盲一路看，每次都是 A5o 稍高。這五家的範圍裡，有一個跟大盲很不一樣的地方。他們都不會拿 A2o 到 A6o 跟這個全下。'
    ],chart:chart('分開看六家裡的前五家，A5o 和 A6o 各有多少權益？',
      ()=>afterSeven.flatMap(k=>aces.slice(0,2).map(h=>[nodes[k].actor+' 跟，'+h,percent(versus(k,h,'C').eq)])),
      '每次都先讓中間的人棄牌，取輪到這一家的跟注範圍，再假設只跟他單挑。各家不能直接取平均。')},
    {title:'遇到更大的 A，6 這張踢腳好在哪裡？',paragraphs:[
      '對手拿 AJo，翻牌來 A，5 和 6 兩張踢腳都不夠大。換成 2♠️3☘️4❤️，A5o 用兩張底牌湊成順子，A6o 還少一張 5。',
      '對上 AT、AJ、AK 這幾手不同花的 A，A5o 的權益都略高。對手越少拿小踢腳的 A 跟進來，6 比 5 大這件事就越難幫你贏一個底池。'
    ],chart:chart('對方拿更好的 Ax，這兩手各有多少單挑權益？',
      ()=>['ATo','AJo','AKo'].flatMap(v=>aces.slice(0,2).map(h=>[h+' 對 '+v,against(h,v)])),
      '每種對戰抽樣 25 萬次。牌面舉例用來看兩張底牌怎麼一起用，所有公牌都發完才算攤牌結果。')},
    {title:'回頭找大盲跟了什麼',paragraphs:[
      '大盲每一次都跟 A2o 到 A6o。你拿 A6o，對上 A5o 你的踢腳領先。反過來你拿 A5o，遇到 A6o 的單挑權益只剩約 42%。',
      '這一段小踢腳的 A，究竟夠不夠讓兩手牌交換順序？可以把它們暫時從大盲的跟注範圍裡移除。'
    ],chart:chart('前面五家都棄牌，大盲有多常拿這些牌跟注 7bb？',
      ()=>weakAces.map(h=>[h,rate(last(7),'C',h)]),'同樣拿這五手，LJ 到小盲面對 UTG+1 直接推都會棄牌。','call')},
    {title:'只少這五手，結果就反過來',paragraphs:[
      '原本對大盲，A6o 小贏。只拿掉 A2o 到 A6o，其他跟注都保留，A5o 的權益變成約 41.4%，反而略高於 A6o 的 40.9%。',
      '這個比較能回答的是「大盲多跟的這些牌，會不會改變兩手牌的相對權益」。如果真的遇到這樣的對手，他多棄牌讓你直接拿下底池的機會也會改變，那就得重新算全下 EV。'
    ],chart:chart('只和大盲單挑，拿掉 A2o 到 A6o 前後的權益',
      ()=>[false,true].flatMap(drop=>aces.slice(0,2).map(h=>[h+(drop?' 拿掉後':' 原範圍'),drop?equityWithout(headsUp(7,h),weakAces):percent(headsUp(7,h).eq)])),
      '每兩列比較相同的大盲範圍。這是移除指定手牌後的試算。')},
    {title:'再深一點，還需要記這個例外嗎？',paragraphs:[
      '8bb，A5o 推也開始虧了。A7o 剛好打平，約 35% 直接推。到了 9bb，A7o 也不推，A8o 則還能賺約 0.03bb。',
      '所以在這個位置，7bb 會讓你多推 A5o，8bb 開始只要專心看 A7o 和 A8o 的分界。A6o 確實比 A5o 更早退出範圍，到了這兩個深度卻都一樣棄牌。'
    ],chart:chart('8bb 和 9bb，UTG+1 推不同花 Ax 賺多少？',
      ()=>together([8,9],[...aces,'A8o'],shove),'8bb 和 9bb 也能開到 2bb，這四手都沒有選這個尺寸。',null,'bb')},
    {title:'最後把花色換回來',paragraphs:[
      '9bb，A5o 推虧 0.131bb，A5s 卻能賺約 0.30bb。就算只剩一張 2 當踢腳，A2s 全下也比 A8o 賺。',
      '拿同花 A，有機會兩張牌一起做出最大的同花。對上更大的 A，翻到一張 A 以後，還多了一些不用贏踢腳就能拿下底池的方式。實戰記邊界，記得把同花和不同花分開。'
    ],chart:chart('UTG+1 剩 9bb，這四手全下各賺多少？',
      ()=>together([9],['A2s','A5s','A5o','A8o'],shove),'比較全下和棄牌。這四手都沒有拿去開到 2bb。',null,'bb')}
  ]
};

export const shortOpen=[twos,nine,six];
