import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

const [sb,bb,open,hj]=['SB','BB','UTG+1','HJ'].map(s=>'sq60-early-jam-'+s);
const button=nodes[sb].parent;
const seats=[sb,bb,open,hj];
const tags=['翻前','Chip EV','60bb','擠壓','跟注全下','UTG+1','HJ','BTN'];
const remaining=id=>nodes[id].depth-({SB:.5,BB:1,'UTG+1':2.3,HJ:2.3})[nodes[id].actor];
const fromSeat=read=>seats.map(id=>[nodes[id].actor,read(id)]);
const profit=(id,h)=>gap(id,h,'C','F');
const callBySeat=h=>fromSeat(id=>profit(id,h));
const facing=h=>versus(button,h,'RAI');

export const lastCall={
  id:'squeeze-deep-field-last-call',title:'BTN 推 60bb，大盲 AKo 要棄，開池的 UTG+1 怎麼能跟？',
  focus:'AKo',holding:'AsKd',tags:[...tags,'SB','BB','AKo','TT','JJ'],
  nodeIds:[bb,sb,open,hj,button],
  intro:'每人 60bb。UTG+1 開到 2.3bb，HJ 平跟，CO 棄，BTN 推滿 60bb。小盲棄牌，你在大盲拿 A♠️K🔷。你還有 59bb 要跟，UTG+1 和 HJ 都沒回應。',
  question:'如果你改坐 UTG+1，兩盲都棄牌，手上還是 A♠️K🔷，可不可以跟？再把同一手移到原本平跟的 HJ，等所有人都棄給你，差多少？',
  feedback:'小盲和大盲拿 AKo 都棄，開池者和原來平跟的 HJ 卻都跟。拿 TT 更有意思。UTG+1 和 HJ 要補的一樣多，卻只有 HJ 跟。',
  sections:[
    {title:'四次都看著同一個 67.1bb 底池',paragraphs:[
      '從 BTN 推完開始。兩筆 2.3bb、兩盲與前注 2.5bb，加上他剛推進去的 60bb，合計 67.1bb。每次都讓前面的人棄牌，輪到你時底池金額不動。',
      '小盲放過 0.5bb，還要補 59.5bb。大盲已放 1bb，補 59bb。大盲前注在底池裡，不抵這一輪的跟注。UTG+1 和 HJ 都放過 2.3bb，只要再跟 57.7bb。'
    ],chart:chart('BTN 全下後，一路棄到你，現在要再跟多少？',()=>fromSeat(remaining),
      '每列各看一次。第二列表示小盲已棄，最後一列則是兩盲和開池者都棄，沒有把前一列的跟注放進下一列。','call','bb')},
    {title:'先假設只跟 BTN 單挑',paragraphs:[
      '若大盲跟，後面兩家都棄，最後共爭 126.1bb。要拿回 59bb，打平約需 46.79%。UTG+1 補 57.7bb，若 HJ 棄，最後 124.8bb，打平約需 46.23%。',
      '但 UTG+1 跟完，HJ 還能再跟。假設他也跟，前面 67.1bb 再加兩筆 57.7bb，變成三家爭 182.5bb。這時拿 TT 對兩個人能分到多少，就跟原來的單挑不同。'
    ],chart:chart('假設只剩 BTN 和你打光，四個位置各需要多少單挑權益？',()=>
      fromSeat(id=>percent(remaining(id)/(nodes[id].pot+remaining(id)))),
      '只有最後一列確定是單挑。前三列後面依序還有三家、兩家、一家，不能光用這個價格決定。')},
    {title:'A♠️K🔷 擋住了哪些全下牌？',paragraphs:[
      'BTN 這裡直接推的比例只有約 0.55%。要找他拿什麼推，先看 AKo、JJ 和 QQ。AA、KK、AKs 都加到 8.2bb，沒有推。連 TT 也只在平跟和加到 8.2bb 之間選。',
      'AKo 理論上有十二組，按逐手權重換算，約 5.352 組直接推。你拿 A♠️K🔷，剩三張 A 乘三張 K，再扣掉紅心和梅花兩組同花，還能有七組不同花。原本 5.352 組乘七除以十二，剩約 3.122 組。',
      'JJ、QQ 沒被擋到，合計約 1.89 組。你最常看到的是跟自己同點數的 AKo，兩家平均各分一半。遇到兩種對子，則只有約 43% 權益。'
    ],chart:chart('你拿 AKo，BTN 推 60bb 的三種手牌各剩幾組？',()=>
      ['AKo','JJ','QQ'].map(h=>[h,round(combinations(button,'RAI',[h],'AKo'))]),
      '這是保留逐手權重後的組數。AKo 的全下比例顯示約 44.78%，逐手比例和總組數都有四捨五入，直接乘十二會稍有不同。',null,' 組')},
    {title:'估出 47.43%，大盲怎麼還是棄？',paragraphs:[
      '把每種對戰的單挑權益按剩下的組數加權，AKo 對 BTN 約有 47.43%。看起來連小盲需要的 47% 都過了。這個估法只把你和 BTN 的牌配對，每種對戰抽樣 25 萬次，平手各半。',
      '實際在小盲，跟比棄牌少約 1.86bb。換大盲，也少約 1.42bb。你面對的局勢還包括前兩家可能跟進來，UTG+1 原本就有全部的 AA 和 KK 可以開池。',
      '換 UTG+1，跟反而多約 0.57bb。再換 HJ，輪到你以前連開池者都棄牌了，跟多約 1.37bb。各家棄牌也會改變剩餘牌張的分布，不能把這段差額全算成少了幾家行動。'
    ],chart:chart('同一手 AKo，在四個位置跟注全下比棄牌多賺多少？',()=>callBySeat('AKo'),
      '每一列都採用當下原解，保留尚未行動的人可能跟注的結果。只有 HJ 那一列一定和 BTN 單挑。','call','bb')},
    {title:'同樣補 57.7bb，TT 卻只在最後一家跟',paragraphs:[
      '改拿 T♠️T🔷，對方的 AKo 還有約 5.35 組。這些牌對你有兩張高牌，你仍有約 56.88% 權益。若遇到 JJ 或 QQ，權益掉到約 18%。',
      '以同樣的單挑估計，TT 約有 46.78%。在 UTG+1 已經高過剛才的 46.23%，原解跟卻少約 0.51bb。換到 HJ，跟多約 1.17bb。'
    ],chart:chart('換成 TT，兩盲、開池者和原平跟者各自跟注的 EV，相對於棄牌',()=>callBySeat('TT'),
      'UTG+1 和 HJ 都放過 2.3bb，無法用成本解釋這 1.68bb 的差異。也不能拿 HJ 在開池者棄牌後的策略，當成開池者跟完他也這樣跟。','call','bb')},
    {title:'換成 AKs，第四列怎麼不見了？',paragraphs:[
      '回到大盲。把 K🔷 換成 K♠️，跟注從少約 1.42bb 變成多約 1.85bb。你能做同花，還讓 BTN 的 AKo 少了一組可能的花色，從七種剩到六種。',
      '若你想換到 HJ 試同一手，得先查 HJ 面對 UTG+1 開到 2.3bb 的決定。他拿 AKs 沒有平跟，這條路根本走不到剛才的 57.7bb。'
    ],chart:chart('先確認 AKs 能走到這一輪，再比跟注全下比棄牌多賺多少',()=>
      [sb,bb,open].map(id=>[nodes[id].actor,profit(id,'AKs')]),
      '大盲和小盲都能跟。原本平跟者的 AKs 沒有第四筆跟注收益，也不能補上一個零。','call','bb')},
    {title:'拿 JJ，不必再讓對手保留六組 JJ',paragraphs:[
      '你在大盲拿 J♠️J🔷。BTN 的 JJ 只剩 J❤️J☘️，按 25.5% 推，只有 0.255 組。QQ 仍有約 0.36 組，AKo 還有約 5.35 組。',
      '同樣的方法估，JJ 的單挑權益約 54.18%。回到原解，四個位置跟注都多賺至少約 5.68bb。這次就算在第一個回應的座位，也有很明顯的跟注理由。'
    ],chart:chart('拿 JJ 跟 BTN 全下，各位置相對棄牌的 EV',()=>callBySeat('JJ'),
      'TT 和 JJ 都不擋 AKo，但 JJ 少遇到一大批壓著自己的 JJ，還能和剩下的那一組平均各分一半。','call','bb')}
  ],
  transfer:'你在 HJ，UTG+1 先跟了 BTN 的全下。你拿 TT 也補 57.7bb，多賺的是剛才那 1.17bb 嗎？',
  resolution:'不能這樣算。剛才輪到 HJ 的前提是 UTG+1 棄牌。現在三家會爭 182.5bb，得重算兩位對手能同時拿什麼牌，還有你在三人底池分到多少。',
  rule:'決定是否跟全下之前，先問跟完還有誰能進來。只有你能結束行動，才可以直接用最後底池和要補的金額算確定的攤牌門檻。'
};

const smallPairs=['66','77','88','99','TT'];
const everyPair=read=>smallPairs.map(h=>[h,read(h)]);

export const lowPairs={
  id:'squeeze-deep-field-low-pairs',title:'最後只剩 HJ，拿 66 跟八成，77 怎麼只跟半成？',
  focus:'66',holding:'6s6d',tags:[...tags,'66','77','88','99','TT'],
  nodeIds:[hj,button,nodes[button].parent],
  intro:'全桌 60bb。UTG+1 開到 2.3bb，你在 HJ 拿 6♠️6🔷 跟，CO 棄，BTN 推滿。兩盲和 UTG+1 都棄牌，只剩你。現在底池 67.1bb，還要跟 57.7bb。',
  question:'這手你願意跟注全下嗎？若願意，換成 7♠️7🔷，有沒有理由突然改棄？',
  feedback:'原解拿 66 有 84.39% 跟，77 卻只跟 5.58%。往上看，88 又跟 67.54%，99 再掉到 12.9%。不需要硬背這個順序，先查對面有哪些對子，真的會讓你升一級就反超。',
  sections:[
    {title:'從 66 到 99，沒有一路變得更想跟',paragraphs:[
      '先記兩件事。第一，這是你已經平跟 2.3bb，最後一家決定要不要跟 BTN 的全下。第二，BTN 只有約 0.55% 直接推。這麼少見的情況，先看錯一次的代價，再決定要不要花時間。',
      '你補完是 124.8bb，打平要分回約 46.23%。換成 77 或 88 也不會改變門檻。一直換到 TT，才看到一手每次都跟的牌。'
    ],chart:chart('UTG+1 已棄，原先平跟的 HJ 面對 BTN 直接推 60bb，各有多常跟？',()=>everyPair(h=>rate(hj,'C',h)),
      '每一列都以這手牌已經走到最後一次決定為準。換一手較大的對子，跟注比例可能往上，也可能往下。','call')},
    {title:'有 84.39% 跟，六組都能拿來乘嗎？',paragraphs:[
      '回到 UTG+1 最初開池時。HJ 的 66 只有 82% 平跟，六組先乘 82%，約 4.92 組。最後跟全下有 84.39%，再乘一次才是約 4.15 組。',
      '換 77，HJ 最初有 86% 平跟，先留下 5.16 組，比 66 還多。等到 BTN 推、前面三家棄，這批 77 卻只會拿約 0.29 組跟到底。'
    ],chart:chart('先平跟 2.3bb 再跟全下，HJ 五手對子各留下幾組？',()=>
      everyPair(h=>round(combinations(hj,'C',[h]))),
      '用每手走到這裡的組數乘最後跟注頻率，尚未指定 BTN 的兩張牌。前面開池和平跟的條件都已固定。',null,' 組')},
    {title:'兩手跟注率差了近八成，收益差多少？',paragraphs:[
      '66 跟比棄牌多約 0.061bb。77 跟則少約 0.035bb。兩手每次跟的差距不到 0.1bb。換成 88 和 99，跟注的收益又各在打平線兩邊。',
      '拿 66 改成每次棄，錯過約 0.06bb 的跟注優勢。拿 TT 每次棄卻會放掉約 1.17bb。若練習時間有限，先確認你打不打得出 TT 的跟注。'
    ],chart:chart('HJ 跟最後 57.7bb，和棄牌比多賺多少？',()=>everyPair(h=>profit(hj,h)),
      '前四手的原解仍有混合，細微差距可能受求解收斂與四捨五入影響。TT 的 1.172bb 已經是明顯更高的收益。','call','bb')},
    {title:'換高一級的對子，會多贏哪一手？',paragraphs:[
      '如果 BTN 常拿 77 推，你拿 66 會落後，換 88 就領先。問題是這桌 BTN 自己拿 77 只平跟。真正直接推的只有 AKo、JJ 和 QQ，從 66 換到 99，都一組沒擋到。',
      '你拿 66 對 AKo 約有 55% 權益，碰到 JJ 約 18.96%，碰到 QQ 約 19.43%。把對方約 5.35 組 AKo、1.53 組 JJ 和 0.36 組 QQ 一起算，約有 45.62%。',
      '換成你拿 99，對 AKo 約 55.24%，對 JJ 和 QQ 分別約 18.32% 和 18.87%。兩手面對這批牌，結果很靠近。'
    ],chart:chart('只看 HJ 和 BTN 的兩手底牌，按加權組數估計 HJ 能分到多少？',()=>everyPair(h=>percent(facing(h).eq)),
      '每種對戰抽樣 25 萬次，平手各半。沒依其餘六人的棄牌資訊調整。前四列全低於 46.23%，和前面的原解 EV 對不上。')},
    {title:'能不能從原解收益反推權益？',paragraphs:[
      '這次可以。因為你跟完確定單挑，也不會再下注。拿 66 跟比棄多約 0.061bb，表示平均分到約 57.761bb。除以 124.8bb，約有 46.28%。',
      '拿 77 則是 57.7bb 減 0.035bb，再除以 124.8bb，約 46.21%。兩手都離 46.23% 很近。即使跟注率差了將近 79 個百分點，兩個權益也只差約 0.08 個百分點。',
      '前面的單挑估計沒有考慮那些棄掉的底牌。這裡還有逐手權重四捨五入、抽樣與求解誤差。能確定的是估計落差會影響接近打平的決定，不能單靠這幾個數字判斷每一項各占多少。'
    ],chart:chart('用最後一次跟注的原解 EV 反推 HJ 平均能分回的底池比例',()=>
      everyPair(h=>percent((remaining(hj)+profit(hj,h))/(nodes[hj].pot+remaining(hj)))),
      '這是由已四捨五入的 EV 換算出的近似值。若換到 UTG+1 決定，後面還有 HJ，不能照樣用固定的 124.8bb 反推。')},
    {title:'只多推一點 AKo，兩手都可能越過門檻',paragraphs:[
      '先假設 BTN 拿 AKo 每次都推，其他牌照舊。66 和 99 遇到兩張高牌的機會一起上升，單挑估計分別約 50.09%、50.21%。',
      '小改一點就好。把 AKo 從原本的 44.78% 推調到 50%，兩手各約 46.36% 和 46.39%。原本略低於門檻的單挑估計，現在都略高了。',
      '再試另一個假設。讓 AKo 回到原來的打法，單獨把 QQ 的全下比例調成零。只拿掉約 0.36 組，66 就有約 46.99%，99 約 47.03%。這麼窄的全下範圍，少量大對子就能改變估計。'
    ],jamShift:{id:button,code:'RAI',hero:['66','99'],hands:['AKo','QQ','JJ','TT']}},
    {title:'把 99 換 JJ，這次真的擋到對手的牌',paragraphs:[
      'TT 還是沒擋到對方任何全下牌。升到 J♠️J🔷，原本約 1.53 組會推的 JJ 只剩約 0.255 組。碰上這手牌，兩人平均各分一半。你的單挑估計從約 46.78% 升到 54.18%。',
      '再升到 QQ。這時候對方的 JJ 六組都能發，約 1.53 組推，你平均對它有 81.97% 權益。你真正超過對方會推的某一手，最後跟注收益就大幅增加。'
    ],chart:chart('同樣在 HJ 補 57.7bb，TT、JJ、QQ 的跟注收益',()=>
      ['TT','JJ','QQ'].map(h=>[h,profit(hj,h)]),
      '這桌 HJ 最初有 36% 的 QQ 只跟 2.3bb，約 2.16 組能走到這裡。換成 KK 則一開始就沒有平跟。','call','bb')}
  ],
  transfer:'假設你很確定這位 BTN 也會拿 TT 直接推，拿 99 能因為點數比較大就比 66 更放心嗎？',
  resolution:'不能只看點數。兩手都輸 TT。若只把 BTN 的 TT 從不推調到每次推，兩手的單挑估計一起降到約 33.58% 和 33.15%，離跟注所需的 46.23% 很遠。',
  rule:'口袋對升一級，先找你跨過了哪一手會全下的牌。若答案是沒有，細小的收益差距不值得背成固定的跟注順序。'
};
