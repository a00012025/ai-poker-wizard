import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';

const ace=['c50-BTN-Ah6d4h-X-vs-R1p2','c50-BTN-Ah6d4h-X-vs-R2'];
const jack=['c20-BTN-Jh9d7c-X-vs-R1p8','c20-BTN-Jh9d7c-X-vs-R3'];
const size=id=>nodes[id].line[1].split('-').at(-1).slice(1);
const round=(v,n=2)=>+v.toFixed(n);
const percent=(v,n=1)=>round(v*100,n);
const sum=rows=>rows.reduce((v,r)=>v+r.reach,0);

function example(id,other,combo){
  const spectrum=nodes[id].parent;
  return {spectrum,nodeIds:[spectrum,id,other],focus:handClass(combo),replyStudy:{id,combo}};
}

// From the BB seat, the price selects the BTN range. Given a specific BB
// hand, count only compatible BTN reaches, not both marginals of the deal.
function composition(ids,bb,groups){
  return groups.flatMap(([name,keep])=>ids.map(id=>{
    const bets=legalReplies(bb,jointDeal(id).find(p=>p.pos==='BTN').rows);
    return [size(id)+' '+name,percent(sum(bets.filter(r=>keep(r.key)))/sum(bets))];
  }));
}

// From the BTN seat, the BB check range is the same at both prices. The
// selected classes are fully present in the suit export at each decision.
function responseMass(id,hero,key,action){
  const rows=legalReplies(hero,suitDecisions(id,key));
  const codes=nodes[id].actions;
  return rows.reduce((s,r)=>s+r.reach*r.freq.reduce((a,f,i)=>
    a+(codes[i].code.startsWith(action)?f:0),0),0);
}

function decisions(ids,combos,measure){
  return combos.flatMap(c=>ids.map(id=>[
    boardText(c)+' 對 '+size(id),measure(suitDecision(id,c),nodes[id].actions),
  ]));
}

function callGain({ev},actions){
  const value=code=>ev[actions.findIndex(a=>a.code===code)];
  return round(value('C')-value('F'),3);
}

function raiseRate({freq},actions){
  return percent(freq.reduce((v,f,i)=>v+(actions[i].code.startsWith('R')?f:0),0));
}

function shove(id,combo){
  return replyEquity(id,combo).actions.find(a=>a.code==='RAI');
}

export const betBoundaryLessons=[
  {
    id:'boundary-tens',title:'A high 牌面拿 TT 多打 0.8bb，趕走哪六組 K9？',
    tags:['Chip EV','BTN','BB','50bb','SRP','TT','K9o','下注尺寸','後門花'],
    ...example(ace[0],ace[1],'ThTd'),
    holding:'ThTd',
    intro:'50bb，BTN 拿 T❤️T🔷 開到 2.3bb，大盲跟。翻牌 A❤️6🔷4❤️，大盲過牌，底池 6.1bb。這手 TT 有 47% 打 1.2bb、48% 打 2bb。兩種大小都很常用。',
    question:'如果想向大盲的 K high 拿價值，多下注 0.8bb 會讓哪些牌不再跟注？',
    feedback:'大盲拿 K♠️J☘️，兩個尺寸都跟注。把 J 換成 9，拿 K♠️9🔷，面對 1.2bb 幾乎每次都跟注，面對 2bb 卻全部棄牌。再把 K 換成紅心，大盲又會跟注。',
    sections:[
      {title:'先找出這 0.8bb 真正影響到的牌',followCombo:'ThTd',paragraphs:[
        '固定 BTN 的兩張 T，把大盲用到它們的底牌拿掉。面對 1.2bb，大盲棄牌約 197 組。改成 2bb，大約棄牌 248 組。多出來的五十組左右，哪一手占最多？',
        '從 K9o 開始。不同花有十二種搭配，翻前有些會換個打法。每種約有 97.6% 走到這裡，合計 11.71 組。遇到 1.2bb 幾乎全留下。面對 2bb，有一張紅心的六種全部跟注，另外六種全部棄牌。',
        '拿同樣的算法逐手比較，增加棄牌最多的就是 K9o。看到底牌換了一張紅心，先別急著把所有 K high 都照這樣分。大盲的 KJo 十二種花色，兩個尺寸全部跟。',
      ],chart:chart('BTN 拿 T❤️T🔷 從 1.2bb 改打 2bb，大盲多棄幾組？',()=>
        ['K9o','98o','J5o','Q5o'].map(k=>[k,round(responseMass(ace[1],'ThTd',k,'F')-responseMass(ace[0],'ThTd',k,'F'))]),
        'K9 來一張 K 就有機會反超 TT。98 即使轉牌中 9，還在 TT 後面。兩種牌都能逼走，對保護 TT 的幫助卻不同。','fold',' 組')},
      {title:'坐到大盲，打大了，K9 的勝率反而上升',paragraphs:[
        '現在只知道自己拿 K♠️9🔷。剛才的 TT 是對手可能有的其中一手。要判斷能不能跟，得把 BTN 每手牌用這個尺寸的比例都算進來。',
        '有一批牌特別討厭。像 KQ、KJ、KT，大家都沒配到時 K9 輸踢腳，轉牌來 K 還是輸。扣掉大盲的兩張牌後，這批 K high 在 1.2bb 裡約有 25 組，到了 2bb 只剩約 11 組。',
        '反過來看，Q high、J high，還有 K8 這類目前輸給 K9 的牌，組數也變少，占比卻提高了。因為這次整個下注範圍從約 281 組縮到 230 組。把每一手都發到河牌，K♠️9🔷 的權益從 38.6% 升到 40.8%。',
      ],chart:chart('大盲拿 K♠️9🔷，兩群牌各占 BTN 下注範圍多少？',()=>composition(ace,'Ks9d',[
        ['較大 K high',k=>/^K[QJT]/.test(k)],
        ['輸給 K9',k=>!/[A64]/.test(k)&&k[0]!==k[1]&&!/^K[QJT9]/.test(k)],
      ]),'「輸給 K9」看的是當下誰領先。像 7❤️5❤️ 雖然還是 7 高，已經有雙頭順和同花聽牌，還有兩張牌能追。')},
      {title:'有四成權益，為什麼連 2bb 都不跟注？',paragraphs:[
        '如果跟注後就能攤牌，補 2bb 爭取 10.1bb，只要 19.8% 權益就能打平。但兩人跟完還各有 45.7bb。轉牌來 2☘️，對手再下注，K high 得再跟注一次，才有機會等到河牌的 K 或 9。',
        '若轉牌是 2❤️，K♠️9🔷 一張紅心都沒有，碰到對手兩張紅心，連補一對都追不上。換成 K❤️9🔷，河牌再來紅心就有一手很大的同花。再回頭數一次，BTN 打 2bb 的兩張紅心從約 17.73 組減到 14.16 組。',
        '同一張 K❤️，既擋掉對手一部分同花聽牌，也多給自己一批值得繼續的轉牌。換成 K🔷9❤️ 也有後門花，但跑出四張公共牌紅心，9❤️ 還會輸給更高的紅心。它跟注 2bb 比棄牌多賺約 0.25bb，沒有 K❤️ 那麼多。',
      ],chart:chart('把後兩街算進去，大盲跟注比棄牌多賺多少？',()=>decisions(ace,['Ks9d','Kh9d'],callGain),
        '沒紅心的 K9 雖然對大注的攤牌權益更高，實際跟注卻從小賺變小虧。要判斷能不能跟注，還得看哪些河牌真的看得到。',null,'bb')},
      {title:'對手也能把價格加回來',paragraphs:[
        '坐回 BTN，手上是 T❤️T🔷。打 2bb，被大盲加注的機會比打 1.2bb 少了約 4%。要是少掉的都是兩對，TT 會好打很多。拆開看，少的卻有一批是聽牌。',
        '像 7♠️5🔷，來 8 或 3 都能成順。大盲面對小注，約一半過牌加注，面對 2bb 則有六成平跟。換成 6♠️4☘️，已經是兩對，兩次都加注。',
        '扣掉兩張 T，所有加注從約 134 組減到 107 組。64o 在裡面還是將近七組，占比就提高了。TT 對加注那一群的攤牌權益也從 59.1% 降到 57.4%。後面還有籌碼，不能用這個數字直接決定要不要跟對手的加注。',
      ],chart:chart('大盲過牌加注的牌裡，75o 和 64o 各有幾組？',()=>['75o','64o'].flatMap(k=>
        ace.map(id=>[k+' 對 '+size(id),round(responseMass(id,'ThTd',k,'R'))])),
        '看到對方少加注，也要看少的是哪一邊。拿 7❤️5❤️ 同時同花聽牌、順子聽牌，兩個價格都還是幾乎全加。','raise',' 組')},
      {title:'逼走 K high，TT 和 Q high 誰比較開心？',paragraphs:[
        '只看雙方手上的牌。大盲拿 K♠️9🔷，對 T❤️T🔷 發完兩張牌，能分走約 12%。對上 Q♠️J🔷，卻能分走 75%。同一手牌現在棄牌，TT 放棄了向它下注拿價值的機會，QJ 則直接拿下一個原本落後的底池。',
        '把所有棄牌都放回來發到河牌，算出大盲平均能分到多少，再乘上棄牌率。這樣就能用整個大盲範圍當分母，比較兩筆下注各讓對方放棄多少權益。',
        '回到 TT，對手多棄了一些牌，被跟的權益卻從約 69% 降到 66%。兩個尺寸的 EV 只差約 0.002bb，收斂誤差就可能改變排序。實戰裡，認得哪一段 K high 還願意跟注，比把這兩個尺寸排出先後更有用。',
      ],chart:chart('換一手 BTN 底牌，大盲因棄牌放棄多少攤牌權益？',()=>['ThTd','QsJd'].flatMap(c=>
        ace.map(id=>{
          const {fold}=replyEquity(id,c);
          return [boardText(c)+' 打 '+size(id),percent(fold.share*(1-fold.equity))];
        })),'QJ 打 2bb 被跟，還有約 27% 權益。若大盲肯拿更多 K high 跟注，這筆詐唬會比 TT 的薄價值下注更難受。',null,' 個百分點')},
    ],
    rule:'有攤牌價值的牌想加大下注，先找一手剛好會被趕走的差牌。再想它需要補哪幾張才能反超，值不值得為了不讓它看轉牌，放棄原本收得到的小注。',
    transfer:'若大盲連 K♠️J☘️ 面對 2bb 都棄牌，還能照原解估計 TT 的收入嗎？',
    resolution:'這手在原解兩次都跟，拿 TT 對它有約 77% 權益。若對手只在 1.2bb 肯跟注，小注就多了一個向 K♠️J☘️ 拿價值的理由。至於該不該把 TT 全改打小，還得看他怎麼處理一對 A 和加注的聽牌。',
  },
  {
    id:'boundary-queen-ten',title:'J97 拿 QT 打大一點，為什麼反而更常被推？',
    tags:['Chip EV','BTN','BB','20bb','SRP','QTs','雙頭順','過牌加注','跟注門檻'],
    ...example(jack[1],jack[0],'QsTs'),
    holding:'QsTs',
    intro:'20bb，BTN 拿 Q♠️T♠️ 開到 2bb，大盲跟。翻牌 J❤️9🔷7☘️，大盲過牌，底池 5.5bb。你聽 K 跟 8，現在過牌可以免費看一張。想下注的話，有機會讓一手比 Q 高的牌棄牌嗎？',
    question:'先把大盲的牌翻開兩手。一手 K♠️8❤️，一手 7♠️6🔷。打 1.8bb 和打 3bb，能讓哪一手棄牌？',
    feedback:'1.8bb 兩手都不棄牌，換成 3bb，兩手幾乎都會棄牌。看起來打大很划算。先算這次加大下注能得到什麼，再看對方把哪些牌留在手上反擊。',
    sections:[
      {title:'一手 K high 跟一手底對，哪手比較想趕走？',paragraphs:[
        '大盲拿 K♠️8❤️，現在贏你的 Q high。轉牌若來 T，你補到一對，他卻能用手上的 8 做成順子。把兩張牌發完，大盲能分走約 65% 的底池。換成底對 7♠️6🔷，目前也領先你，發完只剩約 49%。',
        '兩手牌在翻牌都贏你，後面能分到的錢卻不一樣。再看它們遇到兩種下注各怎麼做。K♠️8❤️ 對 1.8bb 有四分之一還會加回來，對 3bb 直接棄牌。7♠️6🔷 面對小注幾乎全部跟注，改成 3bb，跟注的 EV 也剛好掉到零以下。',
        '把其他花色一起算進來，扣掉 BTN 這兩張牌，大盲多棄了約 60 組。單是 K8o 就多棄 11.66 組，76o 多棄 8.73 組。只看手上的聽牌有幾張能中，會漏掉一大塊現在就能贏的底池。',
      ],chart:chart('大盲跟注相對於棄牌，能多賺多少？',()=>decisions(jack,['Ks8h','7s6d'],callGain),
        '這裡大盲面對的是 BTN 用這個價格下注的所有牌。剛才的 65% 和 49%，才是單獨對上 Q♠️T♠️ 時的結果。',null,'bb')},
      {title:'大盲的 76 是被更多順子嚇跑的嗎？',paragraphs:[
        '拿 7♠️6🔷，最怕碰到 T8。這手已經成順，現在補一張 7 做成三條，還是輸。先算 BTN 有多少 T8 真的拿來打 3bb。',
        '每一組 T8 都要乘上翻前開到 2bb 的比例，再乘上翻牌選這個尺寸的比例。打 1.8bb 的範圍有約 4.4 組 T8，打 3bb 的只剩 0.24 組。底對面對較大的下注，碰到順子的機會反而小很多。',
        '看有 J 的牌，方向就反過來。手上有一張 J，已經贏過底對。拿 76 最希望看到的兩張高牌也未必好對付，像 QT 就有雙頭順。跟注 1.8bb 爭取 9.1bb，跟注 3bb 爭取 11.5bb，對手不需要常常有順子，就能讓底對不好跟。',
      ],chart:chart('固定大盲拿 7♠️6🔷，這兩群牌占 BTN 下注範圍多少？',()=>composition(jack,'7s6d',[
        ['順子 T8',k=>k.startsWith('T8')],['有 J',k=>k.includes('J')],
      ]),'有 J 的牌包含頂對、兩對和三條。大盲拿 76，這三種都領先自己。要判斷底對的處境，這群牌比只數最大順更有用。')},
      {title:'兩對只跟，頂對怎麼還在加？',paragraphs:[
        '這次大盲拿 J♠️9☘️，中了最大的兩對。面對 1.8bb，幾乎每次加注，面對 3bb 卻每次只跟。拿走一張 J、一張 9，也拿走了一些原本會跟注的頂對和中對。',
        '跟 3bb 以後，轉牌底池已經有 11.5bb，後手只剩 15bb。假設轉牌再打半池被跟，河牌只剩 9.25bb 要放進 23bb。想打光來得及，還能讓 BTN 拿沒中的牌繼續打。',
        '換成 J♠️8🔷，有頂對，來 T 就能成順。手裡的 8 會擋到 T8，但對上更好的 J 很怕踢腳。若對方是 KQ，現在加注能讓他為兩張高牌跟卡順跟注，或者讓他直接放棄。這裡看到的是大盲的加注，KQ 會用哪些花色跟注小尺寸加注，還得看下一步。',
      ],chart:chart('同樣拿一張 J，大盲過牌後的總加注率',()=>decisions(jack,['Js9c','Js8d'],raiseRate),
        '對 3bb，J♠️8🔷 加到 6.8bb 比平跟多約 0.34bb。J♠️9☘️ 用同樣尺寸反而比跟注少約 0.06bb。弱一點的牌有時更想現在下注向對手拿價值。','raise')},
      {title:'加注少了，還得看他加到多大',followCombo:'QsTs',paragraphs:[
        '回到 BTN 拿 Q♠️T♠️。手上這張 T♠️ 會擋住大盲的順子。大盲翻前平跟進來的 T8 只有十二組不同花，扣完剩九組，面對 3bb 全部只跟。這次就算沒被加注，也還是可能碰到最大順。',
        '像 J♠️8🔷，面對 1.8bb 幾乎都加到 6.8bb，對 3bb 有四分之一直接推。再看所有不同花 KJ，全下的分量從不到一組增加到三組多。這些牌讓 QT 面對的決定變得很不一樣。',
        '打 3bb，被加到 6.8bb，可以考慮補 3.8bb 看轉牌。被推就得現在決定要不要花 15bb 看完兩張。把所有過牌加注算在一起，比打 1.8bb 少碰到約三十組加注。只看其中的全下，方向卻反了。',
      ],chart:chart('BTN 拿 Q♠️T♠️，下注後遇到加注和全下的機會',()=>jack.flatMap(id=>[
        [size(id)+' 被加',percent(replyEquity(id,'QsTs').raise.share,2)],
        [size(id)+' 被推',percent(shove(id,'QsTs').share,2)],
      ]),'全下的機會增加到約三倍，但打 3bb 一百次也只遇到兩三次。這條路值得把價格算準，還不足以單獨決定翻牌打多大。',['raise','jam','raise','jam'])},
      {title:'Q 高加雙頭順，遇到全下差多少？',paragraphs:[
        '你打 3bb，大盲推 18bb。跟完是原本的 5.5bb 加上兩份 18bb，一共 41.5bb。補 15bb，需要約 36.14%。只跟大盲推進來的牌比，Q♠️T♠️ 的攤牌權益比門檻少了約 0.11%。',
        '換成 Q❤️T❤️，牌面有 J❤️，連來兩張紅心還有機會成花。為了分清楚是擋到的牌不同，還是這條後門花有用，先把大盲用到這四張 Q、T 的牌全部拿掉，只跟兩手都能遇到的全下組合比。',
        '剩下同樣約 15.77 組，黑桃有 36.78%，紅心有 39.52%。即使面對同一批底牌，兩手仍差了約 2.75%。回到實戰，只扣自己兩張牌，要用圖裡各自的完整範圍。',
        '回到 BTN 決定要不要打 3bb 的時候。Q♠️T♠️ 有約 36% 過牌、11% 打 3bb。大注能打掉不少 K8 和 76，被跟時的權益卻從小注的 49% 降到約 47%，還可能被推。整體算下來，打 3bb 比過牌少約 0.013bb，這點差距也可能受收斂誤差影響。',
      ],chart:chart('BTN 打 3bb 遇到全下，換一種花色能不能跟注？',()=>[
        ['打平門檻',percent(15/41.5,2)],
        ...['QsTs','QhTh'].map(c=>[boardText(c),percent(shove(jack[1],c).equity,2)]),
      ],'按這批全下手牌算，黑桃跟注比棄牌少賺約 0.05bb，紅心跟注比棄牌多賺約 1bb。這是把全下範圍發完的試算，沒有把它當成 BTN 實際跟注的頻率。')},
    ],
    rule:'拿聽牌想多打一點，先找出有機會被趕走的好牌，再看對手留下來反擊的牌會加到多少。後手越短，越需要在下注以前就把跟注全下的價格算一次。',
    transfer:'大注確實讓很多 K8 和 76 棄牌，Q♠️T♠️ 還需要過牌嗎？',
    resolution:'原解這手約 36% 過牌，只有 11% 打 3bb。大注被跟的權益從小注的 49% 降到約 47%，還得處理全下。打 3bb 比過牌少約 0.013bb，差距很小，求解精度也可能影響排序。免費看轉牌本來就有價值。',
  },
];
