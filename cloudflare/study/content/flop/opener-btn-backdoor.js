import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {showdownRates} from '../../runout.js';
import {boardText} from '../../notation.js';
import {round,range,mass,gain} from '../turn/seated-evidence.js';
import {dealEquity,percent,rate} from '../core/board-measures.js';

const first='hj-QhQd6h',stab=first+'-X',hj=stab+'-vs-R1p35',btn=first+'-vs-R1p35';
const clubs='Ac5c',diamonds='Ad5d',hearts='Ah5h';
const suits=measure=>[clubs,diamonds,hearts].map(h=>[boardText(h),measure(h)]);

function stopped(h){
  const call=nodes[hj].pot-nodes[stab].pot;
  return round((nodes[hj].pot+call)*dealEquity(hj,h)-call,3);
}

// Condition on a hypothetical fixed turn by removing both cards of the
// hero and any opponent holding the turn. No turn strategy is assumed.
function turnShare(h,card){
  const rows=range(hj,h).filter(r=>!r.combo.includes(card));
  const scores=showdownRates(nodes[hj].board+card,h,rows.map(r=>r.combo));
  return percent(rows.reduce((sum,r,i)=>sum+r.reach*scores[i],0)/mass(rows));
}

function called(h){
  const stabRate=mass(range(hj,h))/mass(range(first,h));
  return round(rate(first,'X',h)*stabRate*rate(hj,'C',h)/100);
}

export const openerButtonBackdoor=dealLesson(hj,clubs,[first,stab,btn],{
  id:'opener-btn-backdoor',
  title:'QQ6 只要 14% 就能跟？為什麼 A5 有 37% 權益還是蓋了？',
  tags:['ChipEV','30bb','SRP','HJ','BTN','高疊對','後門同花','底池賠率'],
  matchup:{depth:30,pot:'SRP',opener:'HJ',defender:'BTN',role:'oop',family:'pairHigh'},
  intro:'30bb，HJ 拿 A☘️5☘️ 開到 2.1bb，BTN 平跟，兩個盲位都蓋掉。翻出 Q❤️Q🔷6❤️，底池 6.7bb。HJ 過牌，BTN 打 1.35bb。現在花 1.35bb 可以爭取 9.4bb 的底池，只要贏 14.4% 就能跟嗎？',
  question:'對上 BTN 打這個尺寸的範圍，A☘️5☘️ 有約 37% 權益。這麼便宜的價格，怎麼會幾乎全部棄牌？',
  feedback:'先想像跟完這一注，轉牌來一張 3🔷，對手再打一次。拿 A☘️5☘️ 和 A🔷5🔷，哪一手比較有機會走到河牌？',
  sections:[
    {title:'先把三種 A5s 送到同一個決定',paragraphs:[
      '翻前 HJ 拿 A5s 全部開，BTN 面對 HJ 拿 A5s 也全部平跟。翻牌兩張紅心、一張方塊。兩張紅心的 A5 現在就有同花聽牌，兩張方塊需要轉牌和河牌連來方塊，兩張梅花已經做不成同花。',
      'HJ 先行，梅花 A5 約 99% 過牌，方塊 A5 卻只過約三成。後門同花給了方塊 A5 一個先打的理由。有些轉牌即使沒中對，仍然可以帶著聽牌考慮下一注。',
      '先只看三手都選擇過牌，而且 BTN 剛好打 1.35bb 的時候。接下來每一手都面對相同價格。'
    ],chart:chart('翻牌剛發下來，HJ 拿 A5s 先過牌的頻率',()=>suits(h=>rate(first,'X',h)),
      '這個比例決定後面那次跟注有多常出現。先留著，等算完跟注再用。','call')},
    {title:'先算一個只在攤牌時成立的價格',paragraphs:[
      'HJ 跟進去的 1.35bb，除以跟完的底池 9.4bb，約 14.4%。假設這裡就是最後一筆投入，兩家一定攤牌，分到底池的比例只要超過這個數字，跟注就比棄牌好。',
      '現在從 BTN 翻前平跟的牌裡，留下看到 HJ 過牌後會打 1.35bb 的部分，拿這三手分別去比。連沒有同花機會的 A☘️5☘️ 都超過 37%。',
      '這手牌會贏一些沒中對的 KJ、T9，也會在 A 落下時贏過部分口袋對。可惜翻牌這一注只能買到一張轉牌。'
    ],chart:chart('HJ 面對 1.35bb，把兩張公牌直接發完的權益',()=>suits(h=>percent(dealEquity(hj,h))),
      '方塊比梅花只多約 2.8 個百分點。對照跟注期望值，看看這一點攤牌差距夠不夠解釋。')},
    {title:'如果對手答應不再下注，這次跟注值多少？',paragraphs:[
      '先做個對照。假設兩家跟完都必須過到底，用剛才的權益乘 9.4bb，再扣掉現在要付的 1.35bb。梅花 A5 的跟注比直接棄牌多賺約 2.16bb。',
      '讓兩家照原來的解繼續打，梅花 A5 的跟注卻比棄牌少約 0.11bb。選擇加到 4.45bb 也少約 0.10bb，最後約 99.5% 棄牌。換成方塊，跟注比棄牌多約 0.30bb。',
      '這兩種算法的差距，包含後續自己和對手所有行動的影響。光靠一組期望值，沒辦法把它全部歸給某一張轉牌或某一種下注。可以先挑兩張轉牌，找一個看得見的原因。'
    ],chart:chart('現在跟注比棄牌多賺多少？',()=>[clubs,diamonds].flatMap(h=>[
      [boardText(h)+' 過到底',stopped(h)],[boardText(h)+' 繼續打',gain(hj,h,'C','F',3)]
    ]),'翻前已經投入的 2.1bb 兩邊都一樣，這裡只比較眼前的決策。',null,'bb')},
    {title:'轉牌都來一張 3，先換花色看看',paragraphs:[
      '保留 BTN 剛才的小注範圍，再排除和手牌、指定轉牌撞到的組合。固定轉牌是 3☘️，兩手 A5 對這批牌都還有約四成權益。梅花 A5 手裡雖然有兩張梅花，公牌只有一張梅花，已經來不及了。',
      '改成 3🔷，梅花 A5 仍然不到四成。方塊 A5 卻跳到約五成。Q🔷、3🔷 加上自己兩張方塊，現在再來一張方塊就成花。',
      '如果面對第二注，原本想蓋的 A 高牌，這時多了一種能反超三條的機會。這裡固定的是翻牌下注的對手，還沒有根據轉牌下注篩選第二次，不能拿五成直接去跟任何尺寸。'
    ],chart:chart('固定一張轉牌，再把每一組對手剩下的 44 張河牌發完',()=>['3c','3d'].flatMap(t=>
      [clubs,diamonds].map(h=>[boardText(t)+' · '+boardText(h),turnShare(h,t)])),
      '這張圖是用翻牌解推算的攤牌權益。沒有假設 3☘️ 或 3🔷 上任何一方實際怎麼下注。')},
    {title:'有九張方塊，碰到三條真的有九張能贏嗎？',paragraphs:[
      '固定對方拿 K☘️Q♠️。這手牌在 BTN 翻前約 91% 平跟，翻牌看到 HJ 過牌，約 78% 會打 1.35bb。現在公牌 Q❤️Q🔷6❤️3🔷，A☘️5☘️ 已經一張能贏的河牌都沒有。',
      '換成 A🔷5🔷，還有九張方塊沒看到。先扣掉 6🔷，公牌兩對，對方用 Q 做成葫蘆。再扣掉 K🔷，對方用手裡那張 K 和公牌的 K 做成一對，配上三條 Q 也是葫蘆。最後能贏的是七張。',
      '把對方的 K☘️ 換成 A♠️，河牌已經不可能再發 A🔷 讓對手補葫蘆，因為就在自己手裡。兩家都還是三條 Q 對同花聽牌，卻多了一張能贏的河牌。'
    ],chart:chart('轉牌 3🔷，明確指定兩家手牌，44 張河牌有幾張能贏？',()=>[
      [clubs,'KcQs'],[diamonds,'KcQs'],[diamonds,'AsQs'],[diamonds,'JsJh']
    ].map(([h,v])=>[boardText(h)+' 對 '+boardText(v),Math.round(44*showdownRates(nodes[hj].board+'3d',h,[v])[0])]),
      '遇到 JJ 還能靠三張 A 反超，但 J🔷 會讓 JJ 變成葫蘆。九張方塊少一張，再加三張 A，一共十一張。',null,' 張',2)},
    {title:'方塊 A5 有七成跟注的時候，從哪裡開始算？',paragraphs:[
      '回到翻牌。面對 1.35bb，A🔷5🔷 約 70% 跟注，剩下約三成加注。別忘了，這手牌一開始只有 29.7% 會過牌。',
      '拿掉手裡的 A🔷5🔷，BTN 在看到過牌時約 58% 打 1.35bb。把這三步乘起來，一百次拿到這手牌走到這張翻牌，最後過牌再跟這個尺寸只有十二次左右。',
      '紅心 A5 面對小注只多跟了六個百分點左右，但第一步已經常過牌得多。從翻牌一開始算，過牌跟到這個尺寸的次數就差了將近九次。'
    ],chart:chart('只問現在跟不跟，和從頭算過牌再跟，各有多常發生？',()=>[
      ['方塊 · 遇到小注',rate(hj,'C',diamonds)],['紅心 · 遇到小注',rate(hj,'C',hearts)],
      ['方塊 · 從頭算',called(diamonds)],['紅心 · 從頭算',called(hearts)]
    ],'兩家沒下注、BTN 改打其他尺寸、HJ 主動下注，都不會走到這次跟注。','call')},
    {title:'坐到 BTN，一樣的梅花 A5 也要蓋嗎？',paragraphs:[
      '改成 HJ 翻牌直接打 1.35bb，換 BTN 拿 A☘️5☘️。相同底池和價格，這次對上 HJ 先下注的牌，攤牌權益反而只有約 31%，棄牌率卻從接近全部降到 56%。',
      '有位置，轉牌如果對手過牌，可以過回去直接看到河牌。換回 HJ，自己過牌以後，能不能免費看到下一張仍然要等 BTN 決定。兩次面對的下注範圍也不同，所以不能把差額全部算成位置的價值。',
      'BTN 這手牌跟注只比棄牌多約 0.015bb，差距很小，可能受解算收斂誤差影響。實戰不用為這個混合比例煩惱，先辨認哪幾種花色連轉牌的同花聽牌都拿不到。'
    ],chart:chart('同一手 A☘️5☘️，分別面對對手打 1.35bb',()=>[
      ['HJ 權益',percent(dealEquity(hj,clubs))],['BTN 權益',percent(dealEquity(btn,clubs))],
      ['HJ 棄牌',rate(hj,'F',clubs)],['BTN 棄牌',rate(btn,'F',clubs)]
    ],'兩條行動都從 6.7bb 的底池開始。一條是 HJ 先過牌，另一條是 HJ 直接下注。')}
  ],
  rule:'面對小注，先算跟注價格，再列出哪幾張轉牌能讓你跟得下第二注。換花色時，記得扣掉成花卻讓對手補到葫蘆的河牌。',
  transfer:'如果在這張 QQ6，1.35bb 剛好是對手最後的籌碼，14.4% 就真的夠了嗎？',
  resolution:'假設仍是單挑 ChipEV、底池和下注大小相同，跟下去確定不再有下注，那就可以用這條門檻。對手只剩 1.35bb 時，翻前與翻牌會用的牌也可能不同，必須拿新的全下範圍重算權益。'
});
