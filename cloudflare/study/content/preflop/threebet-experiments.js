import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {available,classSize} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {equityWithout,percent,versus} from '../core/defence-ranges.js';
import {showdownRates} from '../../runout.js';
import {onFlop} from './flop-showdown.js';

export const nineOrEight={
  title:'同樣面對 12bb 全下，把 K8o 換成 K9o 呢？',
  paragraphs:[
    'BTN 拿 K9o 約有一半開到 2bb。走到這裡，跟注全下比棄牌少賺 0.006bb，已經接近打平。K8o 卻少賺 0.551bb。換了一張踢腳，原本壓住兩手的 KJo 還是壓住兩手，差別可能出在哪裡？',
    '把大盲的 A8o 拿出來。小盲棄牌以後，大盲拿 A8o 全部直接推。BTN 拿 K8o，扣掉一張 8，還有九組 A8o。假設 BTN 拿 K8o 在翻前跟注全下，翻出 8♠️5🔷2☘️，兩家都中頂對，K 踢腳卻輸給 A。換成 K9o，大盲的 A8o 雖然回到十二組，但 K 和 9 都有機會讓 BTN 反超。',
    '對方也會拿 A9o 壓制 K9o。兩種情況看起來很對稱，差在 A9o 只有 34% 直接推。扣掉 K9o 上的 9，九組乘 34% 只剩約三組。再遇到全部直接推的 88，K9o 有兩張高牌，K8o 卻只有 K 比對方的對子大。',
    '比較兩張相鄰的踢腳，可以先問對方哪個點數會整批放進這個尺寸。這次 A8o 和 A9o 差很多。若對手習慣把 A9o 也全部直接推，就得重新數一次兩邊被壓制的組合。',
    '同樣 12bb，KJs 跟注全下比棄牌多賺約 1.94bb。四組 KJs 中，約四分之三一開始就選擇全下，只有約 1.06 組會開到 2bb。這個跟注收益，只適用在 KJs 已經開到 2bb 再遇全下時。'
  ],
  chart:chart('指定大盲手牌，BTN 跟注全下後能分到多少底池？',()=>
    ['A8o','A9o','88'].flatMap(bb=>['K8o','K9o'].map(h=>{
      const {kept}=versus('c12-BB-BTN',h,'RAI');
      return [h+' 對 '+bb,percent(kept.find(x=>x.name===bb).eq)];
    })),
    '每列只模擬兩手牌攤牌，平分各算一半。三種對手出現的次數不同，還有其他會推的牌，判斷最後能不能跟注全下仍要看整段範圍。',null,'%',2)
};

export const moreThrees={
  title:'假如 BTN 特別愛拿小對子推，A9o 和 KJo 哪手先能跟注全下？',
  paragraphs:[
    '小盲已經棄牌了，現在大盲需要約 36.6% 勝率。如果 BTN 把 33 翻給大盲看，模擬到攤牌，平手各算一半，KJo 約有 48.3%，A9o 約有 46.7%。兩手都能跟注全下。為什麼看不到底牌的時候就得棄牌？',
    '以 KJo 為例，知道對方是 33，跟注全下比棄牌多賺約 71.5 × 48.3% − 26.2 = 8.33bb。換成對手實際的反推範圍，KJo 跟注全下反而比棄牌少賺 0.421bb。大盲得同時承擔對上 AK、大對子的損失，不能只挑 33 來算。',
    '假設接下來遇到十次反推，九次仍照原解的範圍，一次指定是 33。KJo 在那九次平均每次少拿 0.421bb，加上指定那次多拿的約 8.33bb，攤回十次，跟注全下反而平均多賺約 0.46bb。',
    'A9o 在原解跟注全下少賺 1.142bb，碰到 33 能賺的也只有約 7.19bb。同樣換掉十分之一，還是不夠。這正是小對子能否打掉兩張高牌的限制。對手一旦開始拿 KJo 跟注全下，33 少了直接收池的機會，得多跟一手接近五五波的牌攤牌。'
  ],
  chart:chart('大盲拿兩張高牌，跟注全下比棄牌多賺多少？',()=>{
    const id='br-c35-BB-BTN-R8.8-RAI';
    const pot=nodes[id].pot+26.2;
    const {kept}=versus('c35-BB-BTN','33','R8.8');
    return ['A9o','KJo'].flatMap(h=>{
      const original=gap(id,h,'C','F');
      const againstPair=pot*(1-kept.find(x=>x.name===h).eq)-26.2;
      return [[h+' 原解',original],[h+' 試算',+(.9*original+.1*againstPair).toFixed(3)]];
    });
  },'試算是在指定十次裡額外換掉一次。原解的九次裡也可能有 33。這裡用單一對局測試跟注對範圍變動有多敏感，沒有重新求解。','call','bb',2)
};

export const afterFlat={
  title:'真的把五張牌發完，ATo 會輸給 T9s 嗎？',
  paragraphs:[
    '先固定 40bb。小盲加到 7.8bb，大盲棄牌。假設 HJ 跟完，翻後一路過牌。移除 HJ 的底牌，再按小盲每手牌加到 7.8bb 的組合數加權，模擬到攤牌，平分各算一半。ATo 約能拿到 44%，T9s 只有約 35%。',
    '回到 HJ 剛要跟注的地方，還要補 5.5bb，跟完底池 17.6bb。ATo 平跟和棄牌的 EV 相同，所以平均拿回剛補進去的 5.5bb，相當於翻牌底池的 31.25%。T9s 跟注比棄牌多賺 0.212bb，平均拿回 5.712bb，相當於 32.45%。這次反而是 T9s 多了一點。',
    '兩次比較差在翻後能不能下注。假設翻出 8♠️7🔷2☘️，ATo 對 KQ 還領先。小盲下注，HJ 卻不知道自己遇到 KQ、AK 還是大對子。拿 T9s，即使目前落後 KQ，轉牌有四張 J、四張 6 能做成順子，還可能有 T 或 9 可以反超。這些牌讓它面對下注有更多繼續的理由。',
    '把跟注後的平均淨回收除以一路過牌能拿到的錢，就能估計勝率實現率。這裡 ATo 約七成，T9s 約九成三。這個比例把之後的下注收益和損失都算進去了，不能把沒拿到的部分一律算成被迫棄牌。',
    '到 50bb，雖然 T9s 跟注要補的金額占最後底池的比例比 35bb 更高，平跟仍能多賺約 0.37bb，HJ 每次都跟。兩家跟完各有 40.8bb，HJ 又有位置，能從有利的翻牌拿到更多價值。'
  ],
  chart:chart('以翻牌底池為分母，兩手牌分別能拿回多少？',()=>{
    const id='br-d40-HJ-SB-2-R7.8-F';
    return ['ATo','T9s'].flatMap(h=>[
      [h+' 都過牌',percent(versus('d40-HJ-SB-2',h,'R7.8').eq)],
      [h+' 原解',percent((5.5+gap(id,h,'C','F'))/(nodes[id].pot+5.5))]
    ]);
  },'原解把跟注比棄牌多賺的錢加回跟注額，再除以 17.6bb。這是扣掉之後投入的籌碼後，平均能分回多少，跟攤牌勝率有別。')
};

function switchAceKicker(hero,moved){
  const {weight,won,kept}=versus('c50-BB-BTN',hero,'RAI');
  // Change BB's frequencies before accounting for BTN's two cards.
  const take=moved*available(hero,'AQo')/classSize('AQo');
  const add=moved*available(hero,'AJo')/classSize('AJo');
  const eq=h=>kept.find(r=>r.name===h).eq;
  return percent((won-take*eq('AQo')+add*eq('AJo'))/(weight-take+add));
}

export const exchangeBroadways={
  title:'大盲多推幾組 AJo，兩手牌就會換位置嗎？',
  jamExample:'先看少了 AQo 的影響。把手牌從 KQs 換成 JTs 比一次',
  paragraphs:[
    '還記得大盲的 AQo 有約 5.46 組推，AJo 只有約 1.92 組嗎？現在假設對手少推兩組 AQo，多推兩組 AJo。其他推牌不動，也先不考慮少推的牌會去哪裡。',
    '拿 JTs，剛好一張 J 擋掉四分之一的 AJo，所以少遇到兩組 AQo，實際上只多遇到一組半 AJo。換成 KQs，這次擋到的是 AQo，少遇到的只剩一組半，多遇到的 AJo 卻有兩組。兩個分母都要重算。',
    '按剩下的組合數加權模擬，平手各算一半。換兩組之後，JTs 的勝率還領先一些。改成換四組，KQs 就反過來領先。可以先用下面的試算只把 AQo 拿掉，看看少了壓住自己的對手，跟同時多遇到一批壓住 JTs 的牌，差別在哪裡。',
    '這個實驗用來比較哪手受影響更大。原解 KQs 跟注全下只比棄牌少 0.024bb，換算回攤牌勝率約 46.97%，跟表裡重新加權的 45.80% 有落差。模擬沒有還原其他人可能放棄的牌，組合權重也有精度限制。實戰不能光靠這個差距，斷定要多推到第幾組 AJo 才夠跟注全下。'
  ],
  chart:chart('固定 50bb，把大盲的 AQo 換成 AJo，BTN 對全下的估計勝率',()=>
    [0,2,4].flatMap(moved=>['JTs','KQs'].map(h=>[
      h+(moved?' 換 '+moved+' 組':' 原範圍'),switchAceKicker(h,moved)
    ])),
    '圖中每換一組都同時少一組 AQo、多一組 AJo，再扣掉 BTN 的底牌。互動試算只做移除，能單獨看到少碰到 AQo 的影響。',null,'%',2)
};

export const blindTraps=(sizes,sizeNames)=>({
  title:'只把 AA 和 KK 拿掉，JJ 被跟以後還差多少？',
  paragraphs:[
    '把 HJ 手上的兩張 J 扣掉。大盲原本加到 9.3bb，遇到推約有 37 組牌會跟，AA 和 KK 就占十二組。大盲原本加到 14bb，遇到推也有約 35 組牌會跟，裡面卻沒有 AA 和 KK。',
    '想知道這十二組有多重要，先讓兩邊都不拿 AA 和 KK 跟注全下。14bb 那邊的牌完全不動。9.3bb 那邊少掉約三分之一，被跟注時剩下的牌就重新分配比例。'
  ],
  chart:chart('大盲已經跟注全下，HJ 的 JJ 對跟注範圍的估計權益',()=>
    sizes.flatMap((id,i)=>{
      const calls=versus(id+'-RAI','JJ','C');
      return [[sizeNames[i]+' 原本',percent(calls.eq)],[sizeNames[i]+' 少 AA、KK',equityWithout(calls,['AA','KK'])]];
    }),
    '原本差了約 14%，這次剩不到 1%。大盲加到 14bb 後會跟注的 99、TT 當然重要，只數這兩手卻會漏掉大部分的差距。這裡只試算被跟注的結果，沒有改動解裡推跟平跟的 EV。')
});

export const jackKicker=threeBet=>({
  title:'KJ 中了頂對，真的都希望對手少拿 AK、KQ 嗎？',
  paragraphs:[
    '固定 HJ 加到 8bb，LJ 拿 K♠️J♠️ 跟。翻牌 K☘️7🔷2❤️，兩家都中頂對時，AK 和 KQ 的踢腳都比我們大。扣掉手牌和公共牌，HJ 還有約 9.84 組這樣的牌。只對它們跑完轉河，KJ 約有 13% 權益。',
    '現在只把公共牌的 K☘️ 換成 J☘️，KJ 一樣是頂對。留給 HJ 的 K 從兩張變三張。AK、KQ 也跟著變成約 14.76 組，這次卻連一對都沒有。拿 KJ 跟這一批牌比，反而能分回約 84%。'
  ],
  chart:chart('LJ 拿 K♠️J♠️，假設不再下注，對 HJ 3bet 的牌能分回多少？',()=>
    ['Kc7d2h','Jc7d2h'].flatMap(b=>{
      const label=b[0]+'72';
      return [[label+' 原本',onFlop(threeBet,'R8',b,'KsJs')],
        [label+' 少 AK、KQ',onFlop(threeBet,'R8',b,'KsJs',['AKs','AKo','KQs','KQo'])]];
    }),
    '兩張翻牌都把 HJ 加到 8bb 的每手牌平均分配到不同花色。拿掉 AK 和 KQ，K72 上的頂對多分回 8.2%，J72 上反而少約 3.4%。想比較平跟能留下哪些好打的牌，先分開想自己中哪一張。')
});

export const queenSuits=raise=>({
  title:'兩手都中頂對，只換兩張公共牌的花色',
  paragraphs:[
    'LJ 加到 21bb。HJ 原本拿 K♠️Q🔷 會棄牌，K♠️Q♠️ 會跟注。為了比較，先假設兩手都跟注。翻牌 K☘️9♠️2♠️，手上是兩張黑桃，就算對面拿 AK，還有機會用一張黑桃反超。',
    '現在換成 K☘️9❤️2❤️。兩手都是頂對 Q 踢腳，手上即使有兩張黑桃，轉河連發兩張黑桃也湊不到五張。回到整段範圍，同花的那手還能多贏多少？'
  ],
  chart:chart('HJ 的兩種 KQ，各自對 LJ 加到 21bb 的整段範圍',()=>
    [['兩黑桃','Kc9s2s'],['兩紅心','Kc9h2h']].flatMap(([label,b])=>
      [['KQo','KsQd'],['KQs','KsQs']].map(([name,h])=>[label+' '+name,onFlop(raise,'R21',b,h)])),
    '翻牌兩張黑桃，KQs 的權益比 KQo 高約 11.4%。改成兩張紅心，兩手幾乎一樣。這裡平均分配每一手 4bet 的花色，跑完轉河，沒有替 KQo 求一個翻後策略。')
});

export const aceOfSpades={
  title:'如果 LJ 剛好拿了 A♠️，哪一種黑桃反而不能來？',
  paragraphs:[
    '回到 K☘️9♠️2♠️。你拿 K♠️Q♠️，LJ 拿 A☘️K🔷，還有九張黑桃能幫你做同花。把他的 A 換成黑桃，剩八張。除了能補成同花的黑桃少一張，還可能怎麼輸？',
    '假設轉牌先發 6♠️，你已經反超。河牌再發 4♠️，桌上變成四張黑桃，LJ 用 A♠️ 做出更大的同花。這種連發兩張黑桃的配法有二十八種，只有 J♠️ 和 T♠️ 這一種例外。這兩張會讓你用 K♠️Q♠️ 做出 K 高同花順。'
  ],
  chart:chart('K☘️9♠️2♠️，HJ 拿 KQ 對兩種 AK 的攤牌權益',()=>
    [['KQs','KsQs'],['KQo','KsQd']].flatMap(([name,h])=>
      [['A☘️','AcKd'],['A♠️','AsKd']].map(([a,v])=>[name+' 對 '+a+'K🔷',percent(showdownRates('Kc9s2s',h,[v])[0])])),
    '換自己拿 K♠️Q🔷，非得連發兩張黑桃才會成花。LJ 有 A♠️ 時，連這一條路都被封住了。看聽牌除了數還有幾張，再問一次，連續來兩張到底幫到誰？')
};
