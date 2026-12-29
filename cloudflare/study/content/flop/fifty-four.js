import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {showdownRates} from '../../runout.js';
import {reportFor} from '../../links.js';
import {spr} from '../../matchups.js';
import {caller,count,group,range,round,topPair} from './short-report-study.js';
import {checkdown,fifty,hearts,line,opponent,sizing,twoPlus} from './fifty-study.js';

const wheel=['LJ','HJ'].map(seat=>line('UTG',seat,'4bet','run'));
const middle=['HJ','CO','BTN'].map(seat=>line('UTG+1',seat,'4bet','small'));
const high=middle.slice(1).map(m=>({...m,family:'broad'}));
const price=high[1];
const table=(board,hero,filter)=>middle.map(m=>[opponent(m),checkdown(m,board,hero,filter)]);

// This one-street counterfactual changes only the BTN's calling rule.
// Reuse each legal deal across both policies without rounding intermediate EVs.
let outcomes;
function payouts(){
  if(outcomes)return outcomes;
  const route=reportFor(caller(price)),pot=route.potBb,bet=pot*spr(route);
  const board=group(price).board;
  const score=hero=>{
    const rows=range(price,'BTN',board,hero);
    const shares=showdownRates(board,hero,rows.map(r=>r.combo));
    const total=rows.reduce((sum,r)=>sum+r.weight,0);
    function outcome(call){
      let mass=0,won=0;
      rows.forEach((r,i)=>{
        if(!call(r))return;
        mass+=r.weight;
        won+=shares[i]*r.weight;
      });
      const equity=won/mass,called=mass/total;
      const paid=equity*(pot+2*bet)-bet;
      return {share:round(100*equity),rate:round(100*called),paid:round(paid),
        ev:round(called*paid+(1-called)*pot),free:round(equity*pot)};
    }
    const strong=r=>twoPlus(r)||topPair(r,board);
    return {all:outcome(()=>true),pair:outcome(strong),both:outcome(r=>strong(r)||hearts(r)),
      draws:outcome(hearts)};
  };
  return outcomes={AK:score('AsKd'),AQ:score('AcQs'),KK:score('KcKs'),pot};
}
const shares=key=>['AK','AQ','KK'].map(h=>[h,payouts()[h][key].share]);

export const fiftyFour=[
  fifty('wheel',wheel,'A5s',{
    title:'4bet 底池翻出 432，誰帶得進來 A5s？',
    tags:['三連張','小順','同花聽牌','阻擋牌'],
    lead:{board:'4d3h2h',hero:'UTG'},
    intro:'50bb，UTG 開到 2.3bb，LJ 加到 6.9bb。輪回 UTG，再加到 16bb，LJ 跟。翻牌 4🔷3❤️2❤️，底池 34.5bb，各剩 34bb。翻前想到 A5s 很適合拿來 4bet，現在順子都發出來了，UTG 能有幾組？',
    question:'四種花色都沒被擋住，會不會還是跟注的人多很多？',
    feedback:'LJ 到翻牌還有約一組半 A5s。UTG 四組加在一起不到 0.2 組。換成 HJ 來加注，座位挪了一格，UTG 留下的 A5s 又少了一半以上。',
    sections:[
      {title:'一張 432，兩個開池後的對手',paragraphs:[
        '先看整體，UTG 對 LJ 約打 89%，對 HJ 約打 90%。三連張單獨抽出來，A 可以當最小的 1，也可以當最大的那張。先分出去同花面，剩 48 類、720 種翻牌，按組合加權以後兩桌都少打了一成左右。',
        '接下來只留 4🔷3❤️2❤️。對 LJ，UTG 打 78.06%。換 HJ 打 79.88%。別急著把兩桌合併成同一套打法。看起來三連張遇上兩組對手，總下注頻率都很接近，但會讓超對難受的牌是從哪來的？',
        '65 是這張翻牌最大的順子。UTG 拿 65s 不開。LJ 拿到也棄牌，HJ 偶爾平跟，兩家都不會加到 6.9bb。這就把最大的順子排除了，下一手才輪到 A5。'
      ],chart:chart('UTG 延續下注，三連張平均和同一張 432',()=>['bet','exampleBet'].flatMap((field,i)=>wheel.map(m=>[
        opponent(m)+(i?' 432':' 三連'),group(m)[field]])),
        '把兩桌的牌面和尺寸都固定。要看哪一手壓住 AA，可以直接往前查最後一次加注和跟注。','raise')},
      {title:'LJ 跟注率 100%，怎麼只剩一組半？',paragraphs:[
        '四種同花 A5 都能發到 LJ 手上。可是他面對 UTG 開池，只有 37.6% 會加到 6.9bb。四乘 37.6%，已經變成 1.504 組。面對 16bb 全部跟注，也只能把這 1.504 組留下來。',
        '換 HJ 更容易算錯。先拿 33.6% 做 3bet，剩 1.344 組。再拿約 81.55% 跟 4bet，剩約 1.10 組。要是從四組直接乘跟注率，會算成正確組數的將近三倍。',
        'UTG 自己四組都開，對 LJ 卻只有 4.8% 加到 16bb，其餘全部跟注。改對 HJ 更只有 2.2% 會加。留下來的牌都能擋住對手的 AA，但翻前根本不需要把四組同花都拿去 4bet。'
      ],chart:chart('432 上每家 A5s 的實際組數',()=>[false,true].flatMap(i=>wheel.map(m=>[
        (i?'':'對 ')+opponent(m)+(i?' 跟':' 加'),
        count(range(m,i?opponent(m):'UTG','4d3h2h'),r=>r.hand==='A5s')])),
        '公共牌都沒用到 A 和 5。四個數字之間的差，全是在翻前就決定的。',null,' 組')},
      {title:'先把最強兩手口袋對也看完',paragraphs:[
        'LJ 和 HJ 遇到 16bb，KK 六組全下。換 AA，LJ 卻有 91.4% 只跟，HJ 有 88.4% 跟。只看見對方跟注就把兩手一起拿掉，會少估五組以上的 AA。',
        '慢打一手 AA，有機會讓對方拿原本面對全下會棄掉的牌再跟一街。KK 要是等到翻牌，還有 A 這張麻煩牌。這是兩手牌的取捨，實際差多少可以翻回 EV 查。',
        'LJ 的 AA 跟比推多 0.014bb，這種小差距要留意收斂誤差。KK 推比跟多 0.359bb。對 HJ，KK 這個差距拉到 0.605bb。複盤時更值得先查哪一種慢打？'
      ],chart:chart('兩家遇到 16bb，各自只跟幾組',()=>['AA','KK'].flatMap(h=>wheel.map(m=>[
        opponent(m)+' '+h,handCombos(caller(m),h,'C')])),
        '對面跟進來的超對還有 AA。UTG 拿 KK 看見三張小牌，並沒有只輸順子。','call',' 組')},
      {title:'UTG 拿 AK，紅心是擋到哪些牌？',paragraphs:[
        '把對手固定成 LJ。UTG 手上拿 A♠️K🔷，LJ 還有約 1.65 組兩張紅心，包括 A❤️5❤️，這手已經順子，還能追同花順。',
        '把 A♠️ 換成 A❤️，這批牌只剩 0.724 組。三張剩下的 A 各能配一張同花 5，所以 LJ 的 A5s 總量仍然約 1.13 組。擋到同花聽牌，並沒有比剛才多擋一組順子。',
        '再把 K🔷 換成 K❤️，連紅心的 KJ、KT 都不見了。LJ 剩的紅心幾乎只有 QJ 和 JT。這幾手已經很少，補成同花還可能輸給你。'
      ],chart:chart('UTG 指定一組 AK，LJ 還有幾組紅心聽牌',()=>[
        ['沒有紅心','AsKd'],['紅心 A','AhKs'],['兩張紅心','AhKh']
      ].map(([label,h])=>[label,count(range(wheel[0],'LJ','4d3h2h',h),hearts)]),
        '自己只有紅心 A 必須再來兩張紅心才能成花。拿兩張紅心則只差一張。','call',' 組')},
      {title:'兩張高牌也可能比 KK 分得多',paragraphs:[
        '扣完自己和公共牌，對 LJ 的每手合法底牌跑完 990 種轉河牌，平手各算一半，再依翻前組數加權。A❤️K❤️ 這一手拿到約 66%，比 K♠️K☘️ 還高將近 7%。',
        '只挑 LJ 剛才留下的 AA 看，紅心 AK 還有約 41.5%，黑桃梅花 KK 只剩 8.4%。前者除了等同花，跑出 5 還有機會靠共用的小順平分底池。',
        '如果換 LJ 有 A5s，兩手牌的權益分別是 39.85% 和 3.75%。這時才看得出手上的兩張紅心，在已經落後的時候還能做多少事。',
        '把 LJ 換成 HJ，UTG 拿 A❤️K❤️ 還有約 67.8% equity，K♠️K☘️ 約 60.3%。兩手都比對 LJ 多分一些底池，順序卻沒換。先確認 HJ 的 AA 和 A5s 也會留在跟注裡，就比較容易理解紅心 AK 能追過哪些原本領先它的牌。'
      ],chart:chart('UTG 對 LJ 全部跟注牌，免費看到攤牌的權益',()=>[
        ['AK 無紅心','AsKd'],['AK 紅心 A','AhKs'],['AK 兩紅心','AhKh'],['KK 無紅心','KsKc']
      ].map(([label,h])=>[label,checkdown(wheel[0],'4d3h2h',h)]),
        '固定對面還沒回應下注的範圍。拿這個勝率估被全下跟注的結果，會讓已經棄掉的牌也算進來。')},
      {title:'兩桌總量接近，尺寸卻有交換',paragraphs:[
        '翻回整組三連張，UTG 對 HJ 比對 LJ 多打不到 2%。拆開才發現，超過 40% 底池的下注多了 4% 以上，小注則減少了 2% 以上。',
        '一開始底池 34.5bb，假設先打 25% 底池被跟，轉牌底池約 51.75bb，後面約 25.38bb，已經只剩半池。拿 AA 想打光，不必從翻牌就打得很大。',
        '這份報表只到 UTG 先行，沒有指定 AK 或 AA 自己採用哪一個尺寸。要研究大注，先把對手翻前只跟的 AA、順子和紅心聽牌找齊，才有辦法估被跟注時的代價。'
      ],chart:chart('三連張，UTG 各尺寸占全範圍的比例',()=>sizing(wheel,opponent),
        '小注以 40% 底池為界。圖中比較三連張平均，前面拆解的 432 只占其中一小部分。','raise')}
    ],
    transfer:'對手改成 HJ，紅心 AK 和黑桃梅花 KK 的順序會翻過來嗎？',
    resolution:'按各自能查到的翻前組合加權，A❤️K❤️ 有 67.76%，K♠️K☘️ 有 60.30%。兩手都比對 LJ 多分一些底池，順序沒變。先看對手的 AA 和 A5s，換了位置還是兩手都能留下來。',
    rule:'先把 3bet 和跟 4bet 的頻率接起來，再扣自己手上的花色。最強的成牌有多少，和落後時還能怎麼贏，分別算一次。'
  }),
  fifty('middle',[middle[2],middle[0],middle[1]],'TT',{
    title:'同樣在 873 拿 TT，為什麼碰到 CO 比 BTN 更難打？',
    tags:['低張散面','慢打','超對','全下'],
    lead:{board:'8h7d3h',hero:'UTG+1'},holding:'TcTs',
    intro:'50bb，UTG+1 開到 2.3bb，BTN 加到 6.9bb。UTG+1 拿 T☘️T♠️ 加到 16bb，BTN 跟。翻出 8❤️7🔷3❤️。把 3bet 的人換成 HJ、CO 各打一遍，三桌底池都是 34.5bb，後面都剩 34bb。',
    question:'對手原本坐得越後面，這一對 T 會越舒服嗎？',
    feedback:'先讓對手拿翻前跟注的全部牌看到攤牌，TT 最喜歡碰 HJ，最怕碰 CO。整組低張散面，UTG+1 對 HJ 幾乎全打，對 CO 卻要過牌約三成。先把兩家可能有的暗三條攤開來。',
    sections:[
      {title:'總共只差四次下注，挑出低張卻差了二十九次',paragraphs:[
        '把 TT 拿來 4bet 是三桌都能走的路。面對 HJ、CO、BTN，UTG+1 拿 TT 加到 16bb 的比例依序是 62.5%、53%、45.5%。三桌平跟與加到 16bb 的 EV 最多差 0.003bb，要留意收斂誤差。',
        '先照所有翻牌的組合數加權。對 HJ，UTG+1 平均打 88.59%。換到 CO 降到 84.53%，BTN 又回到 87.36%。光看這三個數字，複盤可能先挑別的題目。',
        '現在只留三張都比 T 小的散面，去掉疊牌面、同花面和已經能成順的翻牌。剩 112 類、1,680 種，對 HJ 打到 98.59%，對 CO 只有 69.92%。BTN 剛好落在中間。',
        '8❤️7🔷3❤️ 這張，UTG+1 對 BTN 打 82.10%。先把三家都請到同一張牌面上，查這手牌會碰到哪些很難打贏的組合。接下來的組數和攤牌計算都固定 873。'
      ],chart:chart('UTG+1 在低張散面，對各家下注多少',()=>middle.map(m=>[opponent(m),group(m).bet]),
        '只比 HJ 和 BTN 會看漏 CO。這三個位置在翻前最後都只補了 9.1bb。','raise')},
      {title:'88 每家都跟，留下來的三條卻不一樣',paragraphs:[
        '先看加到 6.9bb 的那一步。面對 UTG+1，從最後一次跟注前剩下的 88 往回推，HJ 約用 23% 做 3bet，CO 約 34.6%，BTN 約 29.6%。這批 88 遇到 16bb 通通跟，後面這個 100% 就不需要再乘了。',
        '拿 CO 舉例。8❤️ 已經發出，還有三種 88。三乘 34.6% 是 1.038 組。同樣算 77 得到 0.348 組。87s 有黑桃和梅花兩組，剩下原來 0.304 組的一半。33 走不到這裡。',
        '加起來只有約一組半，但 CO 扣掉三張公共牌就剩不到二十八組，兩對以上占到 5.58%。HJ 和 BTN 則分別只有 2.32% 和 3.71%。'
      ],chart:chart('873 上，三位跟注方的兩對和暗三條',()=>middle.map(m=>[
        opponent(m),count(range(m,opponent(m),'8h7d3h'),twoPlus)]),
        '8 和 7 的花色不同，兩個點數各擋掉一種同花組合。這裡沿用最後一個決策的組數，和前一步顯示的頻率相乘可能有小幅尾差。','call',' 組')},
      {title:'自己拿 TT，對手的組成又換了一次',paragraphs:[
        '剛才還沒扣 T☘️ 和 T♠️。對手能有的 TT 從六種花色搭配減成一種，原本拿紅心的 J 和 T 的同花聽牌卻完全沒被擋住。最麻煩的 88 和 77 也都還在。',
        '對每一手合法底牌，發完 990 種轉河牌，平手分一半，再把翻前的混合組數乘回去。對 HJ 這手 TT 有 53.53%，換 CO 只剩 48.22%。對上 BTN 也不到一半。',
        '順便換成 A♠️K🔷 看一次。三桌依序約 45%、39%、42%，碰到 CO 仍然最吃力。這讓人想查，能不能單靠剛才多出來的幾組兩對和暗三條，解釋整個差距？'
      ],chart:chart('T☘️T♠️ 對三家翻前跟注牌的權益',()=>table('8h7d3h','TcTs'),
        '對 HJ 和 CO 差 5.31%。TT 的兩張牌沒變，接下來只調整參與計算的對手牌。')},
      {title:'試著拿掉兩對以上，差距還剩多少？',paragraphs:[
        '先假設三桌都不發給對手 88、77 和 87s，其他手牌照原本比例分配。這是檢查某批牌影響力的試算。沒有更改翻前策略，也沒有重算下注。',
        '拿掉這些牌以後，對 HJ 多分到 1.10%，對 CO 則多了 2.20%。兩桌的權益差距從 5.31% 縮小到 4.21%，只縮小了 1.10%。',
        '下一步回到翻前最強的口袋對。三家都會拿六組 AA 加到 6.9bb，又都拿六組 AA 跟 16bb。這一手每桌都有，還值得另外拆嗎？'
      ],chart:chart('各自扣掉兩對以上，TT 再跑一次',()=>table('8h7d3h','TcTs',r=>!twoPlus(r)),
        '剩下的牌當中，仍然有超過 TT 的口袋對。公共牌很小，不能直接把那一批牌從比較裡劃掉。')},
      {title:'六組 AA 放進多窄的範圍？',paragraphs:[
        '扣掉 TT 和三張公共牌，原本三家依序剩 27.40、25.90、27.54 組。CO 的分母最小，六組 AA 占比最高。此外 CO 跟到翻牌的 QQ 約 2.94 組，HJ 只有約 2.36 組。兩家翻前沒拿去推的 JJ 也不一樣多。',
        '沿用前一步的假設，再把 AA 也扣掉。TT 對三家的權益一起往上跳了約 12% 到 13%。CO 和 BTN 這次差不到 0.1%，HJ 跟 CO 仍然差了將近 4%。',
        '所以 AA 可以讓 TT 從一手對不少牌領先的超對，變成對整個範圍連一半都拿不到。可是要解釋 HJ 和 CO 的差距，還得找更小的口袋對、沒中的高張和同花聽牌。拿掉一手影響很大的牌，跟找出兩桌不同的原因，是兩道題。',
        '輪到 UTG+1 自己，873 上沒中對的 A high 也從對 HJ 的約 34%，增加到對 CO 的 39%、對 BTN 的 43%。算這一段時，別把所有 Ax 都放進去。對 BTN 有約 14% 的 A3s 會加到 16bb，扣掉 3❤️，留下的 0.42 組都是底對。'
      ],chart:chart('兩對以上已經移除，再移除 AA 後 TT 的權益',()=>table('8h7d3h','TcTs',r=>!twoPlus(r)&&r.hand!=='AA'),
        '這次只改拿來攤牌的組合。真要把 AA 改成翻前全部直接推，其他牌有沒有跟著改，仍然需要重新求解。')}
    ],
    transfer:'只看三家跟注範圍的強度，就能把 UTG+1 對 HJ 多打的將近三成全解釋完嗎？',
    resolution:'還要看 UTG+1 自己。873 上，UTG+1 的 4bet 範圍裡，沒中一對的 A high 對 HJ 約占 34%，對 CO 約 39%，對 BTN 約 43%。例如對 BTN 有 14% 的 A3s 會加到 16bb。扣掉 3❤️，剩下的 0.42 組都中了底對。如果直接把所有 Ax 加起來，就會把這些牌也算成 A high。',
    rule:'看到中間位置出現例外，先固定同一手牌，再減掉你懷疑的組合重算。重點是兩桌的差距縮了多少。'
  }),
  fifty('price',[price,high[0]],'AQo',{
    title:'AK 推完，多了一批聽牌跟注，為什麼權益上升卻少賺？',
    tags:['多高張','頂對','同花聽牌','全下 EV'],
    focusByNode:{'d50-UTG+1-BTN-3':'AKo','d50-UTG+1-CO-3':'AKo'},
    lead:{board:'AhQd3h',hero:'UTG+1'},holding:'AsKd',
    intro:'50bb，UTG+1 開到 2.3bb，BTN 加到 6.9bb。UTG+1 再加到 16bb，BTN 跟。翻牌 A❤️Q🔷3❤️，底池 34.5bb，後面只剩 34bb。手上拿 A♠️K🔷，假設現在就推，想不想讓 BTN 拿紅心聽牌跟？',
    question:'自己對那一批聽牌有接近六成權益，還有理由希望他棄牌嗎？',
    feedback:'先看一下真實報表的下注分配。接下來的全下是另外做的試算，固定 BTN 的牌，一次只改一條跟注條件。這樣可以分開看，對方多跟進來，改變了哪些收入。',
    sections:[
      {title:'CO 和 BTN 翻前都跟到 16bb',paragraphs:[
        '先把 BTN 換成 CO，另一桌也跟到 16bb。只看至少兩張 T 以上、沒有疊牌面、同花面或現成順子的多高張。這組 280 類、4,200 種翻牌按組合加權，UTG+1 對 CO 打 97.38%，對 BTN 打 96.18%。',
        '不超過 40% 底池算小注。換成 BTN，超過 40% 底池的下注從 15.50% 增到 24.57%。這些尺寸合在一起，還不知道裡面有多少是全下。',
        '回到這一張 A❤️Q🔷3❤️，UTG+1 對 BTN 總共打 96.20%。接下來只取這兩家的翻前範圍，另外算如果推了會怎樣。'
      ],chart:chart('多高張面，UTG+1 各尺寸占全範圍多少',()=>sizing(high,opponent),
        '同樣幾乎都打，換了跟注的人，卻有接近一成範圍從小注移開。','raise')},
      {title:'假設一路過牌，AK 能分到多少底池？',paragraphs:[
        '指定 A♠️K🔷。先挑一手邊緣牌。BTN 拿 65s 只有 5% 會加到 6.9bb，遇到 16bb 卻全部跟注。桌上三張和自己兩張都沒擋到它，四乘 5%，有 0.2 組能看到這張翻牌。',
        '照這個算法，把能查到跟注頻率的手牌逐一扣掉公共牌和自己的兩張牌，BTN 合計約 18.14 組。每一組都發完 990 種轉河牌，平手各分一半，再用翻前組數加權。',
        '如果兩邊一路過牌，這手 AK 可以分到 65.48%。乘上現在的 34.5bb，約 22.59bb。對照用 A☘️Q♠️，頂兩對可以拿到約 26.79bb。',
        '免費攤牌只是比較的起點。真實牌局中，過牌還可能被下注，自己也可以等到後面再拿價值。這個數字和解裡的過牌 EV 不能直接畫上等號。'
      ],chart:chart('三手牌分別對 BTN 的全部跟注牌，過到河牌的權益',()=>shares('all'),
        'KK 沒有擋住任何 A。這手牌的 43.21% 有多少來自對方現在就會棄牌的牌？')},
      {title:'先假設只有頂對以上會跟注',paragraphs:[
        '第一個假設很簡單。BTN 遇到 34bb 全下，有一對 A、兩對或暗三條就跟，其他全部棄牌。拿 AK 時，對方還有約 3.23 組一對 A，加上 4.24 組兩對以上，合計約 7.48 組。',
        '被跟注時，AK 只剩 38.25%。換 AQ，自己多擋一張 Q，對面的 QQ 從約 1.48 組降到約 0.49 組。原來贏過 AK 的 AQ 現在也常常只能跟你平分。這手被跟注時還有 62.72%。',
        '換 K☘️K♠️，頂對以上全都領先你，被跟的權益只剩 7.51%。這就是為什麼不能直接拿對全部範圍的勝率，乘上全下以後的底池。'
      ],chart:chart('假設 BTN 只拿頂對以上跟注，被跟注時還能分多少',()=>shares('pair'),
        '三手牌擋住的組合不同。每換一次手牌，都要重新算對方的跟注量和自己被跟後的權益。')},
      {title:'被跟還有賺，不代表比免費攤牌賺得多',paragraphs:[
        '兩家都推完，最後底池 34.5 加上兩份 34，一共 102.5bb。AK 被跟能拿約 38.25%，再扣掉自己現在放進去的 34bb，這條路平均多約 5.20bb。翻前放的錢已經在底池，不用再扣一次。',
        '對手棄牌的時候，整個 34.5bb 都拿走。把剛才兩條路合起來，41.21% 乘 5.20，加上 58.79% 乘 34.5，這次推的 EV 約 22.43bb。比剛才免費攤牌還少 0.16bb。',
        '手上是 AQ 就完全不同。只有頂對以上跟注時，從 26.79bb 提高到約 33.03bb。兩手牌都能贏過較差的 Ax。AQ 還能向另一批牌拿價值，遇到這些牌，AK 卻會輸或只能平分。'
      ],chart:chart('同一個跟注條件下，從現在起平均拿回多少',()=>['AK','AQ'].flatMap(h=>{
        const result=payouts()[h];
        return [[h+' 免費',result.all.free],[h+' 推',result.pair.ev]];
      }),'假設對手只拿頂對以上跟，AK 和 AQ 的增減方向就已經不一樣了。',[null,'jam',null,'jam'],'bb')},
      {title:'再讓兩張紅心也跟',paragraphs:[
        '第二個假設只改一件事。BTN 原本願意跟的牌通通留下來，再加入兩張紅心的組合。A❤️ 和 3❤️ 已經在桌上，因此這些新增的牌都沒有頂對。',
        '先找剛才的 65s。四種花色只有 6❤️5❤️ 會跟注，所以只多了 0.05 組。再加上 K❤️Q❤️ 的中對加同花聽牌、K❤️J❤️ 的卡順加同花聽牌等，總共新增 1.606 組。A♠️K🔷 對這一批牌有 57.99%。',
        '所以被跟的權益從 38.25% 提高到 41.74%，看起來很值得高興。還有一個數字也變了。原來可以直接拿走 34.5bb 的機會，從 58.79% 降到 49.94%。'
      ],chart:chart('拿 AK，BTN 增加跟注後哪兩個比例變高？',()=>{
        const {pair,both}=payouts().AK;
        return [['原跟注率',pair.rate],['新跟注率',both.rate],['原被跟權益',pair.share],['新被跟權益',both.share]];
      },'前兩列看對手跟了幾次，後兩列只看那些被跟的底池。',['call','call',null,null])},
      {title:'這一手要跟對方棄牌時的收入比',paragraphs:[
        '只看新增的紅心聽牌。對手原本棄牌，收 34.5bb。現在對手跟，拿約 57.99% 乘 102.5，再扣 34，平均收 25.44bb。這些牌每多一組牌跟注，反而少賺 9.06bb。',
        '這些牌占 BTN 跟進翻牌的 8.85%。拿 9.06bb 乘 8.85%，整手全下的 EV 約少 0.80bb。被跟的平均權益變好，對手直接放棄的那筆錢卻少得更多。',
        '複盤遇到這類問題，可以先說出想讓哪手牌跟，再算這手如果直接棄牌，自己能得到什麼。這個試算沒有讓 BTN 根據你的全下範圍重選，也沒有比較小注和過牌的後續。它只回答這批牌從棄牌改跟，對同一次全下的影響。',
        '也可以直接算出希望對方跟注的門檻。讓跟注時的收益剛好等於對方棄牌時的 34.5bb，需要（34.5 ＋ 34）÷ 102.5，約 66.83% 權益。超過這個比例，才會更希望這手牌跟注。這跟自己全下要多少權益才能打平，是兩道不同的問題。'
      ],chart:chart('紅心聽牌改跟，分別看這批牌和整手全下',()=>{
        const {pot,AK}=payouts();
        return [['紅心棄牌',pot],['紅心跟',AK.draws.paid],['只拿頂對以上跟注',AK.pair.ev],['聽牌也跟注',AK.both.ev]];
      },'前兩列只看這批聽牌。回到全部牌，AK 全下的 EV 從 22.43bb 降到 21.62bb。兩筆 EV 在圖上各自四捨五入，先相減再四捨五入約差 0.80bb。',['fold','call','jam','jam'],'bb')}
    ],
    transfer:'同樣推 34bb，對新增跟進來的牌要有多少權益，才會更希望他跟？',
    resolution:'讓被跟注時的收入等於直接收下的底池。權益乘 102.5 再扣 34，要等於 34.5，解出約 66.83%。這是對手從棄牌改跟對你的影響。至於全下本身值不值得，還是要跟其他可選行動比。',
    rule:'替對手增加一手跟注牌，就同時少一手能立刻收池的牌。先算這兩條路差多少，再乘上這手牌真的會出現的比例。'
  })
];
