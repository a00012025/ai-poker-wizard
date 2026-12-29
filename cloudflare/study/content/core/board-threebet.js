import nodes from '../../data.js';
import {callDifference} from './board-showdown.js';
import {chart} from '../../lesson-chart.js';
import {replyEquity} from '../../reply-equity.js';
import {suitDecision} from '../../suit-decisions.js';
import {dealEquity,percent,portion,rate,scene} from './board-measures.js';

const rainbow='hj3-Ks7d2h-X',mono='hj3-Ks7s2s-X';
const quarter=rainbow+'-vs-R3p8',tenth=mono+'-vs-R1p5';
const queens=[['Q♠️Q☘️','QsQc'],['Q❤️Q☘️','QhQc']];
const matchup={depth:30,pot:'3bet',opener:'HJ',defender:'BTN',role:'ip'};

function threeSuits(){
  return scene('three_ip','three-suits',mono,'QsQc',[rainbow,tenth,quarter],{
    replayFrom:rainbow,title:'3bet 到 6.3bb，為什麼三黑桃只打 10% 底池？',
    aim:'先比較雙方的強牌，再看哪些弱牌會跟小注，以及 QQ 被加注時還有多少權益',
    tags:['30bb','3bet','HJ','BTN','同花面','小注','過牌加注'],
    matchup:{...matchup,family:'mono'},
    focusByNode:{[tenth]:'ATo',[quarter]:'ATo'},
    holding:'QsQc',
    intro:'30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌底池 15.1bb，後手 23.7bb，HJ 過牌。BTN 拿 Q♠️Q☘️。先發 K♠️7🔷2❤️，再換 K♠️7♠️2♠️，看看這對 Q 怎麼打。',
    question:'同一手 QQ，多了聽花，怎麼反而把最常打的尺寸從 3.8bb 縮到 1.5bb？',
    feedback:'先不看自己的 QQ。彩虹面誰最常有高權益的牌？換成三黑桃，那些原本只是一手同花連張的牌，現在到了勝率圖的哪一端？',
    sections:[
      {title:'翻前同花牌留下來的效果，要到這裡才看得見',paragraphs:[
        'HJ 面對 3bet，拿 AK 每次都全下，卻有一些同花連張能跟。翻到彩虹 K high 牌面，BTN 有頂對頂踢腳，HJ 少了這一手。看至少八成權益的牌，BTN 約四手就有一手，HJ 約二十手才有一手。',
        '換成三黑桃，HJ 平跟留下來的同花牌有一部分已經成花。扣掉公共牌、兩邊手牌互相不能重複，過牌後 HJ 有兩張黑桃的機會約 8.5%，BTN 只有約 3.1%。',
        'BTN 的平均權益仍有 56.6%，但如果只看權益超過八成的強牌，雙方的占比已經很接近。這時拿頂對下注，尺寸越大，越要留意對手繼續的牌裡，有多少已經領先頂對。'
      ],chart:chart('HJ 過牌後，各自權益至少 80% 的比例',()=>[
        ['彩虹 BTN',portion(rainbow,'BTN',r=>r.equity>=.8)],['彩虹 HJ',portion(rainbow,'HJ',r=>r.equity>=.8)],
        ['三黑桃 BTN',portion(mono,'BTN',r=>r.equity>=.8)],['三黑桃 HJ',portion(mono,'HJ',r=>r.equity>=.8)]],
        '彩虹面強牌集中在 BTN，三黑桃上雙方這一段只差 1.14%。')},
      {title:'下注 1.5bb，哪些較弱的牌會跟注？',paragraphs:[
        '彩虹面 BTN 約 84% 打 3.8bb，三黑桃面卻只有約 9% 選這個尺寸。看一手 HJ 很常面臨選擇的牌，A♠️T☘️。彩虹面對 3.8bb 幾乎全部棄牌，三黑桃面對 1.5bb 卻幾乎都繼續。',
        'A♠️T☘️ 已經有最大同花聽牌，本來就有理由留下來。更有意思的是 8🔷8☘️。它沒有黑桃，也只是一手比 K 小的口袋對，面對 1.5bb 卻幾乎全部跟注。BTN 拿 QQ 可以讓這些較弱的成牌跟注。',
        '1.5bb 跟了以後，轉牌底池 18.1bb，後手還有 22.2bb。轉牌打半池又被跟，到河牌只剩 13.15bb，底池已經有 36.2bb。即使翻牌從這麼小的尺寸開始，強牌一樣來得及打光。'
      ],chart:chart('K72，BTN 選 1.5bb 的比例',()=>[
        ['彩虹',rate(rainbow,'R1.5')],['三黑桃',rate(mono,'R1.5')]],
        '三張公共牌的點數、翻前行動和底池大小都沒變，光換花色，最常見的下注就換了。','raise')},
      {title:'現在把 Q♠️ 換成 Q❤️',paragraphs:[
        '回到三黑桃。Q♠️Q☘️ 對 HJ 過牌範圍有約 75% 權益，Q❤️Q☘️ 只剩 56%。兩手都能贏 88，差別在那一大群手裡還有一張黑桃的牌。',
        '遇到 8♠️8☘️，第四張黑桃會讓兩手牌都成花，帶 Q♠️ 的 QQ 仍然領先。換成紅心 Q，對手卻能靠任何一張黑桃反超。更重要的是，拿著 Q♠️，對手現在不可能已經拿 Q♠️J♠️ 這種成花。',
        '沒有黑桃的 QQ 也想向聽牌收費。可是如果下注常被回加，又沒有好辦法繼續，過牌直接拿一張轉牌的價值就升高了。'
      ],chart:chart('K♠️7♠️2♠️，兩種 QQ check back 的比例',()=>queens.map(([tag,h])=>
        [tag,rate(mono,'X',h)]),'只換一張手牌的花色，過牌率從約一成變成四成多。','call')},
      {title:'小注以後遇到反擊，兩手牌還差多少？',paragraphs:[
        '固定 BTN 打 1.5bb。拿 Q♠️Q☘️，HJ 平跟約 49%，加注約 25%。換成沒黑桃的 Q❤️Q☘️，被加注的比例也約 26%。看到反擊的機會差不多，問題是遇到反擊還能拿回多少。',
        '只對 HJ 加注的牌，帶黑桃的 QQ 有約 58% 權益，沒有黑桃只剩約 34%。這裡包括各種加注尺寸，最多的是加到 7.45bb。真要決定是否繼續，還得把實際遇到的尺寸單獨拿出來算。',
        '回到一開始，下注尺寸先受整段範圍牽動，同一個小注裡要留哪些牌，就可以靠這種比較細分。即使兩手 QQ 都想讓 88 跟注，承受加注的能力仍然差很多。',
        '換成有頂對和最大同花聽牌的 A♠️K🔷，BTN 約 95% 只打 1.5bb。就算被 HJ 加注，對整段加注仍有約 79% equity。手上的 A♠️ 擋住了最大的同花，下張再出黑桃，自己也能繼續拿價值。'
      ],chart:chart('BTN 打 1.5bb，只對 HJ 加注範圍的權益',()=>queens.map(([tag,h])=>
        [tag,percent(replyEquity(tenth,h).raise.equity)]),
        '分母是扣掉 BTN 兩張手牌後，HJ 願意過牌加注的組合。這裡還有後續行動，權益不等於跟注 EV。')},
      {title:'加到 7.45bb 的，是剛才那些同花嗎？',paragraphs:[
        '假設 BTN 拿的是 Q❤️Q☘️。HJ 還可以有 Q♠️J♠️，已經成花。這手面對 1.5bb 卻有約 99% 只跟。再往上看，A♠️J♠️ 也有約 99% 只跟。例如 HJ 拿 A♠️J♠️ 時，轉牌再來黑桃，BTN 只要有一張黑桃也能成花，河牌就可能再跟注一次。',
        '再找一手很常加到 7.45bb 的牌。K❤️Q♠️ 目前是頂對，帶著一張大黑桃，能向踢腳較小的 Kx 拿價值，轉牌發黑桃也很有機會打下去。A♠️T☘️ 只有 A high，卻有機會補成最大同花，也分了四成左右走這條路。',
        '現在 BTN 把 Q❤️ 換成 Q♠️，再想一次。對手少了 Q♠️J♠️，這主要影響平跟。加注裡少掉的卻有 K❤️Q♠️。要知道一張黑桃擋住了什麼，還得分清楚對手拿那些牌，是要跟還是要加。'
      ],chart:chart('三黑桃，HJ 面對 1.5bb 加到 7.45bb 的比例',()=>[
        ['K❤️Q♠️','KhQs'],['A♠️T☘️','AsTc'],['Q♠️J♠️','QsJs'],['A♠️J♠️','AsJs']
      ].map(([label,h])=>[label,rate(tenth,'R7.45',h)]),
        '這次先從 HJ 的位置看。每一列都是拿到這手牌時，單獨選 7.45bb 的機會。','raise')}
    ],
    rule:'3bet 底池遇到同花面，先看跟進來的同花牌集中在哪邊。小注能留住哪些較差的口袋對，被加注時手裡的黑桃又多了哪些繼續的理由，分兩步決定。',
    transfer:'如果換成 A♠️K🔷，同樣打 1.5bb，還會很擔心 HJ 加注嗎？',
    resolution:'這手對加注範圍仍有約 79% 權益，能贏一些更差的 K，還擋住最大的同花。它約 95% 選 1.5bb，跟沒黑桃的頂對相比，有更多轉牌可以繼續拿價值。'
  });
}

const connected='hj3-Th8d7c',jam=connected+'-vs-RAI';
const high=[['A♠️K🔷','AsKd'],['A♠️J🔷','AsJd']];

function threePrice(){
  return scene('three_ip','three-price',jam,'AsJd',[connected,connected+'-X'],{
    title:'翻牌面對 23.7bb 全下，AJ 能跟注，AK 卻要棄牌？',
    aim:'用對方真正會全下的牌重算權益，找出高牌能跟到哪一手',
    tags:['30bb','3bet','HJ','BTN','單缺口','領打','全下','底池賠率'],
    matchup:{...matchup,family:'gap1'},
    focusByNode:{[connected]:'ATo'},
    holding:'AsJd',
    intro:'30bb，HJ 開 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 T❤️8🔷7☘️，底池 15.1bb。這次 HJ 沒有過牌，直接推 23.7bb。BTN 手裡是 A♠️J🔷，一對都沒有。',
    question:'如果這裡 A♠️K🔷 都不值得跟注，AJ 還有什麼理由跟？',
    feedback:'要先確認 AJ 真的會進到這裡。面對 HJ 開池，BTN 的 AJo 約一成才選 3bet 到 6.3bb。文末報表看的是 HJ 過牌後 BTN 能打多少。這一課則沿著 HJ 直接推的那一條路，來算 BTN 的跟注成本。',
    sections:[
      {title:'跟注 23.7bb，需要多少勝率？',paragraphs:[
        'HJ 推完，桌上有 15.1 加 23.7，一共 38.8bb。BTN 如果跟，再放 23.7bb，最後是 62.5bb。跟注要拿回 23.7 除以 62.5，也就是 37.92%。',
        '這次跟了就會攤牌。拿自己的兩張牌，去對 HJ 真的會推 23.7bb 的那一段，算完所有轉河牌，平手各分一半，結果可以直接跟價格比較。',
        'A♠️J🔷 夠，A♠️K🔷 反而差一點。要解釋這個排序，先看看 HJ 會拿哪些牌全下。'
      ],chart:chart('面對 HJ 全下，兩手 A 高的權益和跟注成本',()=>[
        [high[0][0],percent(dealEquity(jam,high[0][1]))],['跟注門檻',percent(23.7/(nodes[jam].pot+23.7))],
        [high[1][0],percent(dealEquity(jam,high[1][1]))]],
        '這裡用未四捨五入的權益計算。AK 比門檻低約 0.67%，AJ 則高約 3.86%。')},
      {title:'HJ 推的牌裡，有多少最大順？',paragraphs:[
        'HJ 在這個翻牌約 83% 過牌，直接推約 11%。J9s 四組最大順卻全部過牌。先把這件事分開，HJ 能拿到 J9s，和 HJ 推進來還有多少 J9s，是兩個不同的問題。',
        '最大的一塊是 ATo。這手有頂對，卻有很多不想看到的轉牌。全下能打掉兩張高牌，還可能讓踢腳較小的 Tx 或順子聽牌跟注。另一大塊是 AJo，自己有 A high，再來一張 9 就能做成 J high 的順子。',
        '還有 K9s 在 6 或 J 都能做順。這些沒中對的牌，讓 BTN 只拿 A high 也有機會現在就領先。圖上的比例是 HJ 推完、還沒指定 BTN 手上兩張牌的平均。'
      ],chart:chart('HJ 已經全下，這幾手各占全下範圍多少？',()=>['ATo','AJo','K9s','J9s'].map(key=>
        [key,portion(jam,'HJ',r=>r.key===key)]),
        'ATo 和 AJo 加起來超過四成。只把全下想成兩對以上，連最常碰到的牌都會漏掉。')},
      {title:'AJ 多出的那張 J，怎麼改變跟注結果？',paragraphs:[
        '如果對面是 AT，AK 想靠一張高牌反超，轉牌 A 會讓對方變成兩對。換 AJ，除了 J 以外，來 9 就可以把 7、8、9、T、J 連起來。在對方有一對的時候，這個差距很有用。',
        '對上 K9，AJ 現在領先，卻不能把所有 J 都當成好牌。J 會補給 K9 一條順。反過來，對上 AJo，AK 原本有踢腳優勢，AJ 則常會平分。要把這些方向不同的效果按組數加權，才能判斷整筆跟注。',
        '拿未四捨五入的權益乘上 62.5bb，再扣掉 23.7bb。拿 A♠️J🔷 跟注，比棄牌多賺約 2.41bb。換成 A♠️K🔷 跟注，卻比棄牌少賺約 0.42bb。兩手牌的權益差了 4.53%，乘上這麼大的底池，跟注的 EV 就差了將近 3bb。',
        '拿 Q♠️J☘️，補到 9 甚至是 Q 高順，對 HJ 的全下卻只有約 32.6% equity，全部棄牌。遇到 HJ 拿 A high 或 K high 推，原本 AJ 還可能平分或領先，Q high 卻要另外追牌。兩手都缺同一張 9，沒有補到時差得更多。'
      ],chart:chart('跟注相對棄牌的 EV',()=>high.map(([tag,h])=>
        [tag,suitDecision(jam,h).ev[1]]),
        '翻前那 6.3bb 已經在底池裡，現在只扣這次跟注要補的 23.7bb。',null,'bb',2)},
      {title:'把 AK 換成同花，有沒有機會跨過去？',paragraphs:[
        '翻牌有紅心、方塊和梅花。A☘️K☘️ 可以靠連續兩張梅花成花，A♠️K♠️ 沒有這個後門。換花色也會一起拿掉 HJ 不同的同花組合，不能只多算一種跑牌就結束。',
        '這裡 A☘️K☘️ 跟注只多約 0.006bb，A♠️K♠️ 幾乎剛好打平。A❤️K❤️ 則約少 0.033bb，即使解裡多半跟注，這麼小的差距也可能受收斂誤差影響。',
        '實戰先記住，這幾組 AKs 都在跟注和棄牌的邊界。假如對手比解裡少推 A high，多推最大順，這些差一點點的組合最需要重新評估。'
      ],chart:chart('同花 AK 面對全下，跟注相對棄牌的 EV',()=>[
        ['A☘️K☘️',suitDecision(jam,'AcKc').ev[1]],['A♠️K♠️',suitDecision(jam,'AsKs').ev[1]],
        ['A❤️K❤️',suitDecision(jam,'AhKh').ev[1]]],
        '看清楚單位。這幾手最大落差還不到 0.04bb，遠小於上一張圖兩手不同花 A 高的差距。',null,'bb')},
      {title:'這將近 3bb 的差距，主要是從頂對身上賺來的嗎？',paragraphs:[
        '回到 A♠️K🔷 和 A♠️J🔷。先把手裡兩張牌扣掉，兩手遇到的全下都有約 46% 是頂對。只對這批頂對，AK 約有 18% 權益，AJ 卻還有約 31%。兩手都沒達到 37.92% 的跟注門檻，AJ 卻能少輸不少。',
        '換成對 AJo，方向完全反過來。拿 AK 還有約 71% 權益，拿 AJ 只剩一半。更麻煩的是，自己拿了 J🔷，HJ 的 AJo 從約 3.63 組減到 2.82 組，連這種能平分的牌也變少了。',
        '兩家手牌和翻牌都固定，剩 45 張牌，轉河不分先後有 990 種組合。每遇到一手牌，就把 990 種都算完，拿平均分到的底池扣掉 23.7bb，再乘上遇到這手牌的機會。比較兩手的差距，換 AJ 對頂對少輸約 3.62bb，對 AJo 卻也少賺了 3.50bb，兩項幾乎抵銷。',
        '還差在哪裡？原本的 K🔷 會擋掉 K🔷9🔷，換成 J🔷 以後，K9s 從約 1.66 組回到 2.34 組。AJ 對 K9s 仍有約 62% 權益。此外，遇到 86s、66 這些已經有一對的牌，AJ 也能靠一張 9 反超。把剩下的牌全部放回去，才看得出那將近 3bb 從哪裡來。'
      ],chart:chart('拿 A♠️J🔷 取代 A♠️K🔷，對每一群牌多賺多少？',()=>
        callDifference(jam,'AsKd','AsJd',['頂對','AJo','K9s','其餘手牌'],
          key=>key.includes('T')?0:key==='AJo'?1:key==='K9s'?2:3),
        '正值代表 AJ 跟注較有利。兩手各自扣掉擋住的牌再加權，四列合計約 2.83bb。',null,'bb',2)}
    ],
    rule:'面對超過底池的全下，先算最後底池，再把對手會慢打的強牌扣掉。兩手高牌的差別，要分別看現在領先哪些詐唬、落後成牌時能靠什麼反超。',
    transfer:'Q♠️J☘️ 一樣有一張 9 補順，甚至能做出更大的順，也能跟嗎？',
    resolution:'它只剩約 32.6% 權益，全部棄牌。最直接的差別在那些推進來的 A high 和 K high，原本 AJ 還能平分或領先，換成 Q high 就要另外追牌。'
  });
}

export function threebetLessons(){
  return [threeSuits(),threePrice()];
}
