import {combinations} from '../../content/preflop/field-squeeze-evidence.js';
import {comparison} from '../../lesson-comparison.js';
import {actionsTable,handsTable,range} from './comparison.js';
import {defence,defend,depthGuide,opening} from './native-depth.js';

const stages=['剩 25%','剩 15.2%'];
const endpoints=ids=>[ids[1],ids[4]];
const btn=endpoints(opening(20,'BTN'));
const bb=endpoints(defence(20,'BTN'));
const six=bb.map(id=>id+'-R6');
const paid=six.map(id=>id+'-R20');
const jam=bb.map(id=>id+'-R20');

export const facingThree=depthGuide('icm-button-threebet-20',btn[1],'AsJd',{
  unit:'core-icm-threebet',
  title:'泡沫前 BTN 遇到 BB 3bet，為什麼面對 6bb 少棄牌，面對全下反而要多棄？',
  tags:['20bb','BTN','BB','平跟','3bet','3bet jam','4bet jam','AJo','A5s','QQ','AA','極化'],
  intro:'千人賽，全桌 20bb。BTN 開到 2bb，SB 棄牌。從剩 250 人打到剩 152 人，遇到 BB 直接推，BTN 的棄牌頻率從 72% 增加到 81%。如果只記得泡沫期要打緊一點，BB 改成加到 6bb，你很可能會把原本該跟的牌一起棄掉。',
  sections:[
    {title:'先看 BB 把哪些牌分給 6bb',paragraphs:[
      'BB 有兩個 3bet 尺寸。直接全下可以讓很多有 equity 的牌棄牌。加到 6bb，BTN 則有機會平跟，或反過來推 20bb。把 QQ、AJo 和 A6o 放在一起看，會比較容易理解 BB 怎麼分配。',
      '剩 25% 時，QQ、JJ 幾乎每次都加到 6bb，AJo 每次都全下。剩 15.2% 時，QQ、JJ 各有約 96% 和 77% 直接推，AJo 卻幾乎都改成平跟。原本會用 6bb 拿價值的一部分牌，現在跑到全下範圍裡了。',
      '再看 6bb 留下來的牌。還有 AA、KK、AKs，也還有 A6o、K2o、Q5o。像 A6o 會擋到 AA 和 AK，直接打掉 KTo、QJo 就很有價值。被推時，卻很難贏過 BTN 願意打光的那批牌。BB 這個尺寸一邊有強牌，一邊有準備棄牌的詐唬，中間少了不少原本會加注的對子。',
    ],range:range('BB 面對 BTN 最小加注，先點 QQ、AJo，再點 A6o',bb,stages,'QQ'),
    comparison:actionsTable('BTN 開到 2bb，BB 怎麼回應？',bb,stages,defend,
      '非全下的 3bet 都加到 6bb。BB 兩個尺寸的頻率都下降，卻有一部分強牌更常全下。',1)},
    {title:'遇到 6bb，BTN 多跟的牌從哪裡來？',paragraphs:[
      'BTN 只要再跟 4bb，底池就會有 13.5bb，雙方各剩 14bb，翻後還有位置。拿 T9s 可以在很多翻牌繼續。即使遇到很不利的牌面，也有機會保留 14bb。換成對手直接推，就得現在決定要不要再放 18bb。',
      '從剩 25% 到剩 15.2%，BTN 平跟從約 13% 增加到 30%，棄牌只從 53% 降到 48%。不過 BTN 一開始開到 2bb 的牌也從約 485 組減到 447 組。想知道多出來的平跟原本怎麼打，得回到範圍圖逐手對照。',
      '先看 QQ、JJ、AJs 和 AJo。剩 25% 時，這四手牌在這裡全部 4bet jam。剩 15.2% 時，光這四手就多出約 17 組平跟。再往下看 98s，它原本幾乎每次都棄牌，現在也有三成多會跟。平跟範圍同時多了原本會推的強牌，以及翻後還有機會做成順子、同花的邊緣牌。',
      'KTo、QJo 仍然幾乎每次都棄。它們擊中頂對時常會輸給 BB 的強 K 或強 Q，想靠聽牌繼續，也少了同花這個機會。即使知道對方有詐唬，也得考慮自己翻後能贏到哪些底池。',
    ],range:range('BTN 面對 6bb，觀察平跟增加的區域',six,stages,'AJo',1),
    comparison:actionsTable('先開到 2bb 的牌，遇到 BB 加到 6bb 怎麼打？',six,stages,
      [['棄牌','fold'],['平跟','call'],['4bet jam','jam']],'到這裡的牌已經經過一次篩選。沒有開到 2bb 的牌，在圖裡會留空。')},
    {title:'QQ 原本會推，為什麼現在想跟？',paragraphs:[
      '剩 25% 時，BTN 拿 QQ 推比跟多約 0.049 獎金 EV。到了剩 15.2%，反而是平跟多約 0.102。前面看到 BB 把一部分強牌改成直接推。要知道 QQ 少賺在哪裡，還要看看對手加到 6bb 之後，願意跟注全下的牌。',
      '再看 AA。兩個階段遇到 6bb 都平跟。對方拿著 K2o，就算翻到一張 K 也還是落後。保留這些牌，既有機會讓對手繼續詐唬，也能在他中一對時拿價值。',
      '這不代表所有強牌都改成平跟。KK 仍然很常推，AK 也會推。KK 可以向部分 AK 拿價值，也不想每次都讓對手看到有 A 的翻牌。實戰要先找出，自己再加注以後，對方還剩哪些比你差的牌願意跟注。',
    ],comparison:handsTable('面對 6bb，哪些牌會 4bet jam？',six,stages,['AA','KK','QQ','JJ','AJo','A5s'],'jam',
      '光看 KK 和 QQ，會以為弱一點的牌就不推。看到 A5s，才發現這個全下範圍還有另一種用途。')},
    {title:'BB 還是會拿 JJ 跟注，QQ 為什麼少了那麼多價值？',paragraphs:[
      '如果只點開 BB 面對全下的範圍圖，看 JJ 和 TT，兩個階段都是每次跟注。這裡容易漏掉一件事。要先拿這兩手牌加到 6bb，才有機會跟。',
      '剩 25% 時，JJ 六組全都加到 6bb，TT 還有約兩組。到了剩 15.2%，JJ 和 TT 大多已經改成直接推，兩手合計不到一組會先加到 6bb。AA、KK 卻還留了約 11 組。你拿 QQ 再推，原本希望他跟注的對子少了七組，贏你的對子卻只少了不到一組。',
      '這也是為什麼光看對手棄牌率會得到相反的印象。BB 面對 4bet jam，整體棄牌率從約 55% 增加到 67%。能打掉更多牌對詐唬很有用。QQ 卻可以平跟，把 A6o、Q5o 這些原本會被你打掉的牌留到翻後。',
    ],range:range('BB 先加到 6bb，BTN 推 20bb。兩個階段的 JJ 都怎麼回應？',paid,stages,'JJ'),
    comparison:comparison('BTN 拿 QQ，BB 有幾組牌先加到 6bb 再跟注全下？',['賽程','AA、KK','JJ、TT','AK'],()=>
      paid.map((id,i)=>[stages[i],[['AA','KK'],['JJ','TT'],['AKo','AKs']].map(hands=>
        combinations(id,'C',hands,'QQ'))]),
      '按 BB 加到 6bb 和接著跟注的頻率算組數，扣掉 BTN 的 QQ。只列這三類牌，沒有推估其他人棄了什麼。',{unit:'組',after:1})},
    {title:'同一手 A5s，能拿來推，卻不能跟注全下',paragraphs:[
      'BTN 拿 A5s 遇到 6bb，兩桌幾乎每次都推。手上的 A 讓 BB 的 AA 從 6 組減為 3 組，AK 從 16 組減為 12 組。BB 棄牌時，可以直接拿下已經有 9.5bb 的底池。被跟的時候，對上 KK 還有機會中 A，也可能靠順子或同花反超。',
      '如果 BB 先推，上面最重要的好處就沒了。沒辦法再打掉任何一手牌，還得面對那些從 6bb 改成全下的 QQ 和 JJ。兩桌的 A5s 都棄牌。KJs 則從剩 25% 時幾乎每次都跟，到剩 15.2% 時全部棄牌。',
      '最後回到 AJo。剩 152 人時，BTN 拿到這手牌，約 75% 直接 open jam，另外約 25% 開到 2bb。只有後面這部分才會出現在圖裡。面對 6bb 幾乎都平跟，遇到全下卻有約 97% 願意跟注。BB 的兩個尺寸會帶來不同的對手範圍，判斷 AJo 能不能打光，也得分開看。',
    ],range:range('BTN 先開到 2bb，再面對 BB 全下 20bb',jam,stages,'KJs'),
    comparison:handsTable('第一個決定，BTN 有多常拿這些牌開到 2bb？',btn,stages,['QQ','AJo','A5s','KJs'],'raise',
      '這四手沒開到 2bb 的部分都直接 open jam。遇到 3bet 時看到的頻率，只適用於先開到 2bb 的那一部分。',2)},
  ],
  rule:'泡沫前遇到 3bet，先看對手把哪些價值牌分給全下，哪些留在較小的尺寸。能平跟時，考慮留下對方的詐唬、利用位置拿價值。想 4bet jam 時，先找比自己差的跟注，再看能打掉哪些牌。對手已經全下，就只剩下跟注能不能賺的問題。',
});
