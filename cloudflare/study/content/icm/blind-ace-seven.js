import {gap} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {percent} from '../core/defence-ranges.js';
import sample from './short-blind-folds.json' with {type:'json'};

const main=['77','A7s','A9o','88'];
const other=['KJs','QJs','66'];
const duo=main.slice(0,2);
const show=(hands,read)=>hands.map(h=>[h,percent(read(sample.hands[h]))]);
const after=(hands,k)=>show(hands,v=>v.steps.at(-1)[k]);
const edge=hands=>hands.map(h=>[h,gap(sample.decision,h,'C','F')]);
const points=' 個百分點';
const ev=' GTOW EV';

export const blindAceSeven={
  id:'blind-four-ace-seven',title:'大盲拿 77 比 A7s 更常贏，怎麼反而要棄牌？',
  tags:['翻前','ICM','非對稱','泡沫','BTN','BB','15bb','77','A7s','A9o','平手','棄牌效應'],
  focus:'A7s',holding:'As7s',
  pressurePreset:{track:'far',remaining:152,hero:7,villain:5},
  nodeIds:[sample.decision,sample.jam,...sample.folds],
  intro:'千人賽剩 152 人。BTN 有 20bb，前面都棄牌，他加到 15bb。小盲 10bb 棄牌。你在大盲有 15bb，拿 A♠️7♠️，還要再補 14bb。把這手牌跟 77 放在一起看，你比較想跟哪一手？',
  question:'如果你選 77，理由是「對上會推這麼寬的人，一對 7 已經領先很多牌」，這個判斷哪裡可能漏算？',
  feedback:'77 的確更常一個人拿走整個底池。但 A7s 更不容易在這手出局。先看為什麼把兩家的範圍放進勝率計算機，會得到跟原解不同的順序。',
  sections:[
    {title:'先把最容易猜錯的兩組牌放在一起',paragraphs:[
      '大盲跟 77，EV 比棄牌低約 0.14。跟 A7s 則略高於棄牌。要確定這有沒有可能只是兩手太接近，再拿 A9o 跟 88 一起看。',
      '77 換成 88，跟注優勢差了將近 0.30。A9o 的跟注 EV 甚至和 88 非常接近。光知道自己拿的是口袋對子、同花 A 或不同花 A，很難判斷哪一手能跟。',
    ],chart:chart('BTN 開到 15bb，大盲跟注減掉棄牌的 EV',()=>edge(main),
      '四手裡只有 77 棄牌。A7s 剛好在能跟的那一側，A9o 跟 88 的優勢就比較明顯。',null,ev)},
    {title:'只算兩家手牌，77 看起來應該排第二',paragraphs:[
      '先照平常驗牌的方式算。大盲拿 77，就從 BTN 的牌裡扣掉這兩張 7。BTN 會開到 15bb 的所有組合，按各自的頻率加權，再把所有可能的五張公牌發一遍。平手算一半。',
      '這樣算出來，77 約有 63.7% 的 equity，贏過 A7s，也贏過 A9o。這裡完整列舉公牌，和前一篇用預先整理好的兩兩勝率表相比，尾數會差一點。',
    ],chart:chart('暫時忽略其他六家的棄牌，大盲對 BTN 的單挑 equity',()=>show(main,v=>v.base),
      '77 領先 A7s 約 3.6 個百分點。差距比一般四捨五入大得多。','call')},
    {title:'其實還知道六件事',paragraphs:[
      'UTG、UTG+1、LJ、HJ、CO 都棄牌了。BTN 開到 15bb 之後，小盲也棄牌。雖然不知道他們手上拿什麼，但如果拿到很強的牌，這六家不太可能剛好都棄牌。',
      '所以要問兩個問題。第一，已知這些人都棄牌，BTN 比較可能拿什麼？第二，假設 BTN 的牌也確定了，接下來比較容易發出哪些公牌？',
      '先看第一個。BTN 的 22 到 66 幾乎都會開到 15bb。77 很喜歡遇到這些口袋對子。但其他人棄掉的牌裡會有很多小牌，BTN 湊成小對子的機會也跟著改變。',
    ],chart:chart('大盲分別拿 77 和 A7s，BTN 開到 15bb 的牌裡有多少口袋對子？',()=>duo.flatMap(h=>{
      const p=sample.hands[h].groups.pairs;
      return [[h+'・只看兩人',percent(p.baseShare)],[h+'・六家棄牌',percent(p.share)]];
    }),'大盲拿 77 時，對手拿口袋對子的機會從約 6.7% 降到 5.3%。這張圖包含所有口袋對子，沒有把 77 到 AA 排除。','raise','%',2)},
    {title:'只改 BTN 的組合，夠不夠解釋這個反轉？',paragraphs:[
      '把 BTN 各組牌的機率調整好，公牌先照原本的方式隨機發，暫時不去管其他人可能棄掉哪些牌。這樣可以單獨看「對手手牌分布改變」的影響。',
      '77 確實受傷，少了約 0.58 個百分點。A7s 則幾乎沒有變。可是剛才兩手差了約 3.6 個百分點，光這一項還差得遠。',
    ],chart:chart('單獨調整 BTN 的手牌分布，大盲的 equity 改變多少？',()=>after(main,'composition'),
      '88 和 77 方向很像。A9o 多了一點 equity，幅度仍然不到半個百分點。',null,points)},
    {title:'把其他人棄掉的十二張牌也從牌堆拿走',paragraphs:[
      '想像大盲拿 77，BTN 拿兩張比 7 大的牌。前面棄掉的牌越偏向小牌，剩下的高牌就相對越多。BTN 的兩張高牌比較容易配到對子，大盲原本領先的 77 就更容易被反超。',
      '這個效果不只出現在某一組對戰。現在固定剛才調整過的 BTN 手牌分布，再把每次抽到的十二張棄牌都拿走，從剩下的牌堆發公牌。看完所有對戰的平均，差距比剛才大很多。',
    ],chart:chart('已調整 BTN 的手牌，再考慮牌堆組成，大盲的 equity 改變多少？',()=>after(main,'runout'),
      '77 少了約 2.30 個百分點，A7s 多了約 1.13 個百分點。兩手光因公牌分布就拉近約 3.43 個百分點。',null,points)},
    {title:'現在 A7s 才剛好超過 77',paragraphs:[
      '77 從 63.73% 扣掉兩部分，剩約 60.86%。A7s 從 60.12% 增加到約 61.27%。原本 77 領先，現在 A7s 略高。這就是常聽到的 bunching 在這一桌造成的差別。',
      '這裡用原解的六個棄牌範圍和 BTN 加注範圍，每手模擬 1,024 萬次，再用另一種抽牌方式交叉核對。四手最終 equity 的 95% 抽樣誤差都在約 0.02 個百分點內。原解只提供決策，這組試算用來檢查其中一種解釋。',
    ],chart:chart('把六家棄牌都考慮進去，大盲的單挑 equity 估計值',()=>after(main,'equity'),
      '77 已經低於 A7s 和 A9o。相較之下，88 的 equity 也下滑，但剩下的仍足以讓它排在四手裡面第一。','call')},
    {title:'A7s 的 equity 比較高，就代表比較常贏嗎？',paragraphs:[
      '把三種結果攤開。拿 77，約 60.4% 能獨贏。換成 A7s，反而只剩約 58.1%。A7s 的優勢來自打平的機會高出很多。',
      '例如 BTN 拿 A🔷8☘️。這桌他拿 A8o 約有 57% 開到 15bb。你在大盲拿 A♠️7♠️，翻前輸他一級踢腳。公牌發出 K♠️K🔷Q❤️Q☘️3🔷，兩家都用桌上的兩對配手上的 A，8 和 7 都用不到，底池平分。77 對上兩張高牌，平手就很少見。',
      '這手最大的差別在於，輸了會出局，平手還有十幾個大盲。算籌碼時，平手可以當成拿回一半底池。比賽裡，拿回半池的獎金期望不能直接當成贏下整池的一半。',
    ],chart:chart('大盲跟注後，獨贏、平手和出局各有多常發生？',()=>duo.flatMap(h=>{
      const v=sample.hands[h].steps.at(-1);
      return [[h+' 獨贏',percent(v.win)],[h+' 平手',percent(v.split)],[h+' 出局',percent(v.loss)]];
    }),'A7s 比 77 少了約 2.35 個百分點的獨贏，卻多了約 5.53 個百分點的平手。兩個效果加在一起，出局率低了約 3.18 個百分點。',['call','raise','fold','call','raise','fold'])},
    {title:'如果只挑比較不會出局的牌，也會選錯',paragraphs:[
      'A7s 跟 A9o 的出局率非常接近，跟注 EV 卻是 A9o 明顯比較高。因為 A9o 獨贏約 60.9%，比 A7s 多了快 3 個百分點。',
      '再看 88。它比兩手 A 都稍微容易出局，但獨贏率接近 63%。能不能多贏幾次完整的 31.5bb，仍然會影響這手牌的價值。',
    ],chart:chart('拿這四手牌跟注，分別有多少機會被淘汰？',()=>after(main,'loss'),
      'A9o 較不容易出局，88 較常獨贏。兩手各有優勢，最後的跟注 EV 幾乎相同。','fold')},
    {title:'換成 KJs 和 QJs，能不能沿用同一個方向？',paragraphs:[
      '兩手都是同花大牌，考慮六家棄牌後，公牌這部分都對它們有利。但是 KJs 本來就比 QJs 高了接近四個百分點。兩手都變好，起點還是有差。',
      '把 66 也放進來。它和 77 一樣，公牌分布改變之後少了超過兩個百分點的 equity。算到最後，66 反而跟 QJs 比較接近。',
    ],chart:chart('同樣考慮六家棄牌後，這三手的 equity',()=>after(other,'equity'),
      'KJs 約 61.8%，QJs 和 66 都只有 58% 左右。光記得棄牌效應對兩張高牌有利，還不足以決定要跟到哪裡。','call')},
    {title:'回到實際的跟注邊界',paragraphs:[
      'KJs 的跟注優勢只比 A7s 多一點，QJs 跟 66 都明顯虧損。同花、連張和一對都有價值，只是對手直接開到 15bb，大盲跟注就直接攤牌，沒辦法再靠翻後的下注讓對手棄牌。',
      '如果你在另一桌遇到同樣的牌，先看前面棄牌的人數，再看 BTN 會不會把這麼多小對子、弱 Ax 和同花牌都放進大尺寸。對手少推哪一類牌，會影響 77、A7s 和 KJs 的順序。',
    ],chart:chart('最後核對原解，大盲跟注相對於棄牌的 EV',()=>edge(other),
      'KJs 會跟，QJs 和 66 都棄牌。這條邊界屬於剩 152 人、BTN 20bb 能淘汰兩盲的這張桌子。',null,ev)},
  ],
  rule:'看到小對子的單挑 equity 很高，先問這個數字有沒有考慮前面棄掉的牌。接近泡沫，再把平手拆出來看，不要把「比較常獨贏」當成「比較不容易出局」。',
  transfer:'如果已經把 BTN 的口袋對子比例從 6.7% 修正到 5.3%，還可以直接用剩下 48 張牌隨機發公牌嗎？',
  resolution:'這樣只算到對手範圍的變化。77 最大的差距在公牌，還會再少約 2.30 個百分點。忽略這一步，就會把 77 和 A7s 的順序排反。',
};
