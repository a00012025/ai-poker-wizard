import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';

const pair=['c20-BTN-Jh8h8d-X-vs-R1p1','c30-BTN-Jh8h8d-X-vs-R1p15','c50-BTN-Jh8h8d-X-vs-R1p2'];
const mono=['c20-BTN-Ks7s2s-X-vs-R1p1','c30-BTN-Ks7s2s-X-vs-R1p15','c50-BTN-Ks7s2s-X-vs-R1p2'];
const larger='c30-BTN-Ks7s2s-XB',rare='c20-BTN-Jh8h8d-X-vs-R1p8';
const prices=[mono[1],larger];
const depth=id=>nodes[id].depth+'bb';
const round=v=>+v.toFixed(2);
const pc=v=>+(100*v).toFixed(1);
const sum=(items,pick)=>items.reduce((s,r)=>s+pick(r),0);
const raise=row=>sum(row.freq.slice(2),x=>x);
const raisedMass=rows=>sum(rows,r=>r.reach*raise(r));
const oneRank=(rank,except)=>({combo:[a,,b]})=>a!==b&&(a===rank||b===rank)&&
  !except.includes(a)&&!except.includes(b);
const king=oneRank('K','72');
const flush=({combo:[,s,,t]})=>s==='s'&&t==='s';
const draw=({combo:[a,s,b,t]})=>a!==b&&![a,b].some(rank=>'K72'.includes(rank))&&
  (s==='s')!==(t==='s');

// byClass measures P(raise | class). Once BTN's cards are specified,
// composition instead asks P(class | raise, BTN combo).
function byClass(ids,groups){
  return groups.flatMap(([name,member])=>ids.map(id=>{
    const group=suitDecisions(id).filter(member);
    return [name+' '+depth(id),pc(raisedMass(group)/sum(group,r=>r.reach))];
  }));
}

function composition(hero){
  const groups=[['頂對',king],['單黑桃高牌',draw],['同花',flush]];
  return groups.flatMap(([name,member])=>[mono[0],mono[2]].map(id=>{
    const rows=legalReplies(hero,suitDecisions(id));
    return [name+' '+depth(id),pc(raisedMass(rows.filter(member))/raisedMass(rows))];
  }));
}

const raises=(id,hands)=>hands.map(h=>[boardText(h),pc(raise(suitDecision(id,h)))]);
const choices=[['棄牌','fold'],['跟注','call'],['加注','raise']];
const actionColors=choices.flatMap(([,key])=>[key,key]);
const wagers=['1.15bb','1.9bb'];
const byPrice=(name,value)=>prices.map((id,i)=>[name+' '+wagers[i],value(id)]);

function callChanges(hero){
  const before=legalReplies(hero,suitDecisions(mono[1]));
  const changes=before.map(({combo,reach,freq})=>reach*(suitDecision(larger,combo).freq[1]-freq[1]));
  const less=sum(changes,d=>Math.min(0,d)),more=sum(changes,d=>Math.max(0,d));
  return [['減少的跟注',round(less)],['增加的跟注',round(more)],['合計',round(less+more)]];
}

function evidence(id,combo,ids){
  const nodeIds=[...new Set([id,...ids].flatMap(k=>[nodes[k].parent,k]))];
  return {replyStudy:{id,combo},nodeIds,focus:handClass(combo),spectrum:nodes[id].parent};
}

export const pairedResponseLessons=[
  {
    id:'reply-jack-eights',title:'J❤️8❤️8🔷，碼量變淺，大盲怎麼更常加注也更常棄牌？',
    tags:['Chip EV','20bb','30bb','50bb','BTN','BB','SRP','QQ','疊牌面','過牌加注'],
    ...evidence(pair[0],'QsQc',pair),
    intro:'8 人桌，棄牌到 BTN，他開池，大盲跟。翻牌 J❤️8❤️8🔷，大盲過牌，BTN 打 20% 底池左右。50bb 時，大盲有將近四成會跟這筆小注。把起始碼量換成 20bb，跟注不到兩成了。',
    question:'少掉的那兩成，原本是哪些牌？現在選擇棄牌，還是加注？',
    feedback:'先把大盲拿到的牌分成兩堆。K☘️9🔷 要考慮投入這些籌碼能不能看到攤牌。Q🔷J☘️ 已經有 J 和 8 兩對，要考慮現在加注，還能向哪些較弱的牌拿價值。這兩手都減少跟注，接下來卻往不同方向走。',
    sections:[
      {title:'跟得起翻牌，為什麼還是要放棄？',paragraphs:[
        '20、30、50bb，BTN 分別開到 2、2.1、2.3bb。到了翻牌，底池依序是 5.5、5.7、6.1bb，下注 1.1、1.15、1.2bb。三次價格很接近，兩家翻前帶進來的牌和 BTN 用來打小注的牌都會變。',
        '先看大盲整個範圍，把所有尺寸的加注合計。從 50bb 換到 20bb，棄牌多了約 9%，加注多了約 11%。中間的 30bb 也吻合這個方向，跟注剩 29.7%。',
        '大盲拿 K☘️9🔷，50bb 有 67% 跟注，跟的 EV 是 0.034bb。到 20bb 剩下 30.9% 攤牌權益，假設跟完直接發到河牌，只需要 1.1 除以 7.7，約 14.3% 就夠了。實際的跟注 EV 卻是負 0.040bb，幾乎全部棄牌。',
        '試著想一下轉牌發 9。你贏過了沒中的高牌，原本領先你的 J 和 8 卻還是領先。就算轉牌什麼都沒發，K high 偶爾能贏，碰到第二槍也很難把那一份贏回來。只算翻牌這一次的價格，就漏掉了後面還要做的決定。',
      ],chart:chart('面對 20% 底池小注，大盲少跟的部分去了哪裡？',()=>choices.flatMap(([name],i)=>
        [pair[2],pair[0]].map(id=>[depth(id)+' '+name,pc(i===2?sum(nodes[id].actions.slice(2),a=>a.freq):nodes[id].actions[i].freq)])),
        '如果只看到大盲放棄更多牌，很容易以為 BTN 可以放心多打。還要估計被加注的代價，尤其手裡拿的是捨不得丟、又不適合跟大注的牌。',actionColors)},
      {title:'加注多出來的部分，光靠三條夠嗎？',paragraphs:[
        '先把拿到葫蘆的 J8、JJ 和拿到四條的 88 分出去。剩下帶 J 的牌記作 Jx，帶 8 的牌都是三條。看這兩類牌各自有多常加注，三條在三種碼量都很積極，但變化更大的是 Jx。',
        '還要把原本的組合數乘回去。一手牌只有一半會走到大盲過牌，面對下注又只有一半會加，最後就貢獻四分之一組。50bb 約 91 組 Jx 有 19 組加注，20bb 約 110 組就有 64 組加注。三條拿來加注的分量則從約 41 組增加到 54 組。',
        '選最常見的加注尺寸，假設 BTN 跟注。50bb 加到 4bb，底池 14.1bb，後手還有三倍底池。20bb 加到 3.65bb，底池 12.8bb，後手只剩 14.35bb。同樣想拿 QJ 向較弱的 J 和聽牌拿價值，20bb 這桌只剩約一個底池可以打。50bb 那桌要是再遇到大注，能輸掉的籌碼更多。',
      ],chart:chart('大盲拿到這一類牌，有多少比例直接加注？',()=>
        byClass(pair,[['Jx',oneRank('J','8')],['三條',oneRank('8','J')]]),
        '20bb 時三條加注得更勤，實際加注的 Jx 卻比三條多。想像 BTN 看到的範圍，別漏掉每一類牌原本有幾組。','raise')},
      {title:'K9 加注有什麼好處？J8 已經是葫蘆，為什麼願意等？',paragraphs:[
        '同樣是 20bb，把 K☘️9🔷 換成 K☘️9❤️。要連發兩張紅心才有同花，還能擋掉 BTN 的 Q❤️9❤️ 和 A❤️9❤️。BTN 拿這兩手同花聽牌，翻牌打小注的機率都超過九成。拿走 9❤️，對方就少了兩手加注後還能繼續的聽牌。',
        'Q🔷J☘️ 加注的理由不同。BTN 拿 J🔷T☘️ 有七成多會打這筆小注，假設他跟加注，QJ 對它有 68.9% 攤牌權益。換成 K🔷T♠️，BTN 幾乎每次都下注。若他棄牌，就放棄了 16.9% 的攤牌權益，其中一個反超機會是轉牌補到 K。這裡已知 BTN 怎麼下注，面對加注會跟或棄是兩個不同的假設。',
        'Q🔷J☘️ 雖然加注 96%，跟注和加到 3.65bb 只差約 0.005bb，求解精度就可能影響排序。J☘️8♠️ 已經是葫蘆，還各擋一張 J 和 8，對面少了願意跟大注的牌。大盲平跟，還能讓 BTN 的高牌和聽牌有機會再下一注。這手跟注比加到 3.65bb 多賺約 0.22bb。',
      ],chart:chart('20bb，大盲這四手牌的加注率',()=>raises(pair[0],['Kc9d','Kc9h','QdJc','Jc8s']),
        'K☘️9❤️ 加到 3.65bb 和跟注的 EV 也只差 0.004bb。真正值得留意的是換一張花色，連跟注都從虧損變成有利可圖。','raise')},
      {title:'換到 BTN 拿 QQ，被加注還贏哪些牌？',followCombo:'QsQc',paragraphs:[
        '20bb，固定 BTN 拿 Q♠️Q☘️ 打 1.1bb，先扣掉大盲所有用到這兩張 Q 的組合。大盲的加注範圍還有約 59 組 Jx、51 組三條。前面那手積極加注的 Q🔷J☘️ 也還在，但碰上你的 QQ 只剩 9.4% 權益。',
        '假設大盲原本會棄的牌全都看到河牌，對上 Q♠️Q☘️ 平均只能分到約 6% 的底池。QQ 更值得注意的收益在於有人願意跟注，甚至有落後的牌主動加注。原解這手打小注比過牌多賺約 0.10bb。',
        '把 Q♠️ 換成 Q❤️，大盲少了 Q❤️T❤️ 這類會積極加注的同花聽牌。大盲拿兩張紅心加注的組數從約 36 組降到 28 組，被加注率從 35.4% 降到 33%。不過兩種 QQ 對加注範圍的權益都還有六成多。加注包含好幾個尺寸，決定下一步仍要分開看價格和各尺寸的組成。',
        '再看 50bb。即使大盲少拿 Jx 加注，Q♠️Q☘️ 打 1.2bb，對加注範圍仍有約 63.5% 權益。大盲的 K☘️9❤️ 就有將近一半會加注。少遇到較弱的成牌，也要看替換進來的是三條還是沒中對的牌。',
      ],chart:chart('20bb，兩種 QQ 對大盲跟注和加注範圍的攤牌權益',()=>['QsQc','QhQc'].flatMap(h=>
        ['call','raise'].map((branch,i)=>[boardText(h)+(i?' 被加':' 被跟'),pc(replyEquity(pair[0],h)[branch].equity)])),
        '若實戰對手拿 Jx 通常只跟，常用三條和強聽牌加注，你拿 QQ 遇到加注時，原本能贏的 Jx 就少了。這時要重新估計 QQ 對加注範圍的勝率。')},
    ],
    rule:'面對疊牌面的過牌加注，先問對方會不會拿頂對加注，想向哪些較弱的牌拿價值。拿超對還能贏過這群頂對，拿 K high 卻只能盼對方在用更小的高牌或聽牌詐唬。',
    transfer:'回到 50bb，大盲帶 J 的牌少加這麼多，Q♠️Q☘️ 對加注範圍的權益會掉到一半以下嗎？',
    resolution:'還有 63.5%。例如 K☘️9❤️ 在 50bb 也有約一半會加注。帶 J 的牌往跟注移，其他拿來反擊的牌也會跟著變，單看一種成牌推不出整體權益。',
  },
  {
    id:'reply-monotone-kicker',title:'K♠️7♠️2♠️，大盲拿頂對和同花，哪一種更常加注？',
    tags:['Chip EV','20bb','30bb','50bb','BTN','BB','AQo','KQo','SRP','同花面','過牌加注'],
    ...evidence(mono[2],'AhQd',mono),
    replayFrom:mono[0],holding:'Kc9s',focusByNode:{[mono[0]]:'K9o'},
    intro:'把翻牌換成 K♠️7♠️2♠️。仍然是 8 人桌，BTN 開池，大盲跟。大盲過牌，BTN 打 20% 底池左右。20bb 時大盲有 16.3% 加注，50bb 還有 13.4%。整體只差約 3%，拿到 K☘️9♠️ 卻從全部加注變成幾乎全部跟注。',
    question:'碼量加深，頂對很少加注了，大盲還有哪些牌能把加注率撐在一成以上？',
    feedback:'先想想轉牌發第四張黑桃會怎樣。K☘️9♠️ 可能反超一手現在贏它的 K，卻也可能開始輸給原本落後的 Q♠️3☘️。從翻牌就把底池造大，兩手牌未來想遇到的狀況很不一樣。',
    sections:[
      {title:'看起來差不多的加注率，裡面換了哪些牌？',paragraphs:[
        '20、30、50bb 分別開到 2、2.1、2.3bb，到了翻牌打 1.1、1.15、1.2bb。只看這一張同花面。大盲拿一張 K，另一張沒配到牌面，就算頂對。手上兩張都是黑桃，翻牌就有同花。',
        '逐手依照翻前跟進來、翻牌過牌的比例加權。20bb 的頂對有約 94 組，其中近 36 組拿去加注。同花有 37 組，只有約 10 組加注。到了 50bb，頂對仍有約 87 組，拿去加注的卻不到 3 組，同花反倒有約 18 組加注。',
        '50bb 假設大盲加到 4bb，BTN 跟，底池變成 14.1bb，後手還有 43.7bb。拿頂對想靠加注多拿一點價值，得先想好後面兩街遇到大注怎麼辦。已經成花的牌，尤其是大同花，才比較有機會繼續拿價值。',
      ],chart:chart('同一類牌裡，大盲有多少拿來加注？',()=>byClass(mono,[['頂對',king],['同花',flush]]),
        '到了 30bb，已經換成同花的加注率比較高。頂對和同花各自能承受的底池大小不同，下一步再看同樣的頂對，哪一張踢腳特別有用。','raise')},
      {title:'同一張 9，能幫助加注拿價值，也可能讓你跟注',paragraphs:[
        '20bb 的 K☘️9❤️ 對 BTN 的小注範圍有 66.2% 攤牌權益，換成 K☘️9♠️ 就有 78%。9♠️ 先擋掉了 BTN 的 A♠️9♠️、Q♠️9♠️。這兩手同花原本各有六成多會打小注。',
        '再看 BTN 的 K🔷8❤️ 和 K🔷J☘️，兩手都超過一半會打 1.1bb。面對大盲加到 3.65bb，BTN 的 K🔷8❤️ 全部跟注，K🔷J☘️ 約 65% 跟、34% 直接全下。大盲拿 K☘️9♠️ 對前者有 89.1% equity，遇到踢腳更好的 K🔷J☘️ 也有 48.2%，轉牌來張小黑桃就能反超。加到 3.65bb 比跟注多賺約 0.067bb。',
        '麻煩在 BTN 的 Q♠️J☘️ 也一路跟到 3.65bb。同樣發一張小黑桃，這次換你拿小花輸給大花。50bb 的 K☘️9♠️ 只剩 1.4% 加注，甚至比 K☘️9❤️ 的 3.4% 還低。兩手跟與加到 4bb 的差距都不到 0.01bb，別把這個微小的排序當成選牌標準。',
      ],chart:chart('20bb，大盲拿到這四手，面對 1.1bb 有多常加注？',()=>raises(mono[0],['Kc9h','Kc9s','As7h','As5s']),
        '換成 A♠️7❤️，中對加上最大同花聽牌，跟注比加到 3.65bb 多約 0.18bb。連已經拿到最大同花的 A♠️5♠️ 也幾乎全部跟注。讓較小的黑桃留下，真發出第四張黑桃，還有機會再向較小的同花拿價值。','raise')},
      {title:'BTN 拿 A high，看到加注最想遇到誰？',followCombo:'AhQd',paragraphs:[
        '換到 BTN，固定手牌 A❤️Q🔷。大盲不可能再拿到這兩張牌，把衝突的組合刪掉。現在把所有加注的牌放在一起，看每一類在裡面占多少。單黑桃未成對指手上恰好一張黑桃，兩張不同點數，都沒配到牌面。',
        '20bb 時，頂對占了大盲加注的將近三成。A❤️Q🔷 面對 3.65bb 約有 61% 跟注，面對 5.35bb 卻約 99% 棄牌。大盲只有約 0.3% 選後一個尺寸，實戰先看對 3.65bb 的防守。50bb 時，頂對剩下 2.5%，沒配到牌的單黑桃占了四成多。最有意思的是，這些單黑桃實際拿去加注的分量，兩邊都只有約 41 到 42 組。其他牌少加了，它們占的比例就提高了。',
        '例如 50bb 的 Q♠️3☘️ 有 81.7% 加注。這手能逼 A high 考慮棄牌，就算被跟，轉牌再出黑桃還有機會補成大同花。就算沒帶黑桃，Q☘️J🔷 也有近兩成加注。A❤️Q🔷 目前都領先，碰到一對 K 可就完全不同了。',
      ],chart:chart('BTN 拿 A❤️Q🔷，大盲每 100 次加注有多少來自這三類牌？',()=>composition('AhQd'),
        '其餘還有兩對、三條、較小的對子和其他沒配到的牌。50bb 時，已經成花的牌占比也提高了。要估計 A high 遇到加注還有多少權益，成花和聽花得一起看。','raise')},
      {title:'同一個對手少拿 K 加注，為什麼 AQ 高興，KQ 卻吃虧？',paragraphs:[
        '大盲拿 K🔷9♠️ 加注，A high 需要追，踢腳 Q 的頂對卻能向它拿價值。這一層牌從加注移到跟注，對兩手牌的影響剛好相反。要算清楚，還得重做一次阻擋牌計算。換成 BTN 拿 K☘️Q🔷，大盲就不能有 K☘️9♠️，但仍然可以有 K🔷9♠️。',
        '算完發現，K☘️Q🔷 在 50bb 面對加注，只遇到約 1.7% 頂對，卻有將近兩成是同花。它打小注被跟還有 66.4% 權益，被加注就降到 53.5%。A❤️Q🔷 相反，被跟只有 30.1%，被加注卻有 37.6%。',
        '50bb 的 A❤️Q🔷 有 66.4% 打 1.2bb，比過牌多約 0.028bb。這包含直接拿下底池和後面各街的收益。圖裡只比較發到河牌誰會贏，能說明 A high 沒有想像中那麼差，還不足以回答大盲加到哪個尺寸該跟。',
        '還是 50bb，BTN 改拿 A♠️Q🔷 打 1.2bb。被加注的機會只從 14.1% 降到 13.2%，對加注範圍的權益卻從 37.6% 提高到 66.2%。A♠️ 擋住對手的最大同花，自己還能靠下一張黑桃反超不少已經成花的牌。',
      ],chart:chart('BTN 打小注被加，兩手牌分別還有多少攤牌權益？',()=>['AhQd','KcQd'].flatMap(h=>
        mono.map(id=>[boardText(h)+' '+depth(id),pc(replyEquity(id,h).raise.equity)])),
        '面對同樣的加注，一手牌主要想抓沒中的高牌，另一手還能贏對手主動加注的頂對。先想清楚自己靠哪一群牌獲利，再判斷對手少加注帶來的影響。')},
    ],
    rule:'同花面先看加注範圍裡還有多少會被自己踢腳壓住的頂對。再發一張同花色的牌，檢查哪些原本能贏的組合會反過來贏過你。',
    transfer:'50bb，BTN 把 A❤️ 換成 A♠️，還是打 1.2bb。最大的改變會是大盲不太敢加注嗎？',
    resolution:'被加注率只從 14.1% 降到 13.2%，對加注範圍的權益卻從 37.6% 提高到 66.2%。手裡的 A♠️ 除了擋住對方最大的同花，還讓自己有機會在第四張黑桃發出來時反超已經成花的牌。',
  },
  {
    id:'reply-same-call',title:'兩種下注都被跟 52.4%，大盲到底換掉了哪些牌？',
    tags:['Chip EV','30bb','20bb','BTN','BB','SRP','T9o','下注尺寸','同花面','拒絕權益'],
    ...evidence(mono[1],'Ts9d',[...prices,pair[0],rare]),
    holding:'Ts9d',
    intro:'8 人桌 30bb，BTN 拿 T♠️9🔷 開到 2.1bb，大盲跟。翻牌 K♠️7♠️2♠️，大盲過牌。底池 5.7bb，這手牌有 67.6% 打 1.15bb，另外 21.6% 打 1.9bb。兩個尺寸打出去，大盲跟注率算到小數第一位，居然都是 52.4%。',
    question:'多花 0.75bb，跟注率幾乎沒動。是不是原本會跟的牌都照跟，只有一些打算加注的牌改成棄牌？',
    feedback:'大盲手裡的 A☘️5🔷 就是第一個反例。面對 1.15bb 有九成跟注，換成 1.9bb 全部棄牌。光這一手就已經少掉一些跟注了，那是誰把它補回去的？',
    sections:[
      {title:'先把兩次拿來比較的牌對齊',followCombo:'Ts9d',paragraphs:[
        '大盲翻前的跟注範圍裡，Q♠️T♠️ 在這張翻牌會中同花，K☘️9🔷 會中頂對。BTN 拿 T♠️9🔷，這兩手就都不可能出現。扣完衝突的牌，兩個尺寸面對的都是同樣的 820 種大盲底牌。依照它們有多少比例走到翻牌過牌這一步，加起來約 722 組。',
        '大盲面對 1.15bb，跟完底池 8bb。如果保證接下來都過牌，再跟注 1.15bb 只需要約 14.4% 權益就能回本。換成 1.9bb，跟完底池 9.5bb，門檻提高到 20%。',
        '光看圖，棄牌多出來的 6.4%，剛好跟加注少掉的部分一樣。可是一手牌可以既有跟注又有加注，另一手則在跟注和棄牌之間猶豫。要知道誰換了打法，得回到同一組花色才看得出來。',
      ],chart:chart('BTN 拿 T♠️9🔷，打兩種尺寸各會遇到多少棄牌、跟注和加注？',()=>
        choices.flatMap(([name,branch])=>byPrice(name,id=>pc(replyEquity(id,'Ts9d')[branch].share))),
        '這是從 BTN 手上兩張牌往外看的結果。若連 T♠️ 和 9🔷 都還沒扣，大盲面對 1.9bb 的整體跟注率約 53%，兩個問題的分母不同。',actionColors)},
      {title:'把少掉和增加的跟注分兩邊算',paragraphs:[
        '先算 A☘️5🔷。它有約 37% 會沿著這條路走到大盲過牌。面對小注，跟注貢獻是 0.37 乘上 90.1%，約 0.33 組。面對大一點的下注，跟注變成零。這一筆記在減少的那邊。',
        '再看 K☘️J🔷。它有 95% 走到這裡，跟注從 42.7% 提高到 83.4%。這次算出來是 0.95 乘上兩個比例的差，多了約 0.39 組。一手頂對多出來的跟注，就足夠抵銷剛才那手 A high。',
        '把每一組都算過，兩個尺寸的跟注總量才從 378.28 組變成 378.58 組。中間卻有三十多組的跟注分量減少，也有三十多組補進來。若只看淨變化，這兩件事就一起消失了。',
      ],chart:chart('從 1.15bb 改打 1.9bb，大盲跟注分量的增減',()=>callChanges('Ts9d'),
        '一手牌有時只把跟注減少一成，這裡只算少掉的那一成。圖上減少 30.47 組，並不代表剛好有三十手牌從全部跟注變成全部棄牌。',null,' 組')},
      {title:'下注大一點，為什麼連同花都更願意跟？',paragraphs:[
        '先看退出去的 A☘️5🔷。它對兩個下注範圍的攤牌權益從 33.3% 升到 34.5%，跟注 EV 卻從賺 0.017bb 變成虧 0.205bb。這手沒有黑桃，轉牌即使來張 A♠️，補到頂對的同時也讓對方所有帶黑桃的牌成花。',
        'K☘️J🔷 的跟注變多，來自加注從 57.3% 降到 16.6%。Q♠️J♠️ 也一樣。它本來就成花，BTN 願意多放 0.75bb，現在只跟也能把底池帶到 9.5bb，還保留對方轉牌繼續拿弱牌下注的機會。',
        '要小心因果關係。BTN 選的下注尺寸變了，拿來下注的牌也不同。K☘️J🔷 和 Q♠️J♠️ 對兩個尺寸，各自比較跟注和最常用的加注，EV 差都不到 0.003bb。這種微小差距可能受求解精度影響。比較有把握的是，大盲在較大的底池裡只跟，仍然有能力拿出非常強的牌。',
      ],chart:chart('大盲拿同樣兩張牌，面對兩個尺寸的跟注率',()=>['Ac5d','KcJd','QsJs'].flatMap(h=>
        byPrice(boardText(h),id=>pc(suitDecision(id,h).freq[1]))),
        '回到 BTN 的 T♠️9🔷，被跟注時的權益從 47.4% 降到 45.9%。跟注總數看起來一樣，原本有機會抽贏的 A high 少了，補進來的 Q♠️J♠️ 還會讓你在第四張黑桃出現時落後。','call')},
      {title:'多逼走幾手牌，值不值得再加 0.75bb？',paragraphs:[
        '大盲拿 Q☘️J🔷，面對 1.15bb 只有 13% 棄牌，面對 1.9bb 全部棄牌。固定這手 Q high，把剩下 45 張牌任取兩張發完，平手各算一半。對上 T❤️9🔷，它有 75.6% 權益。換成能抽花的 T♠️9🔷，同一手 Q high 只剩 48.1%。逼走它，兩種 T9 得到的好處完全不同。',
        '把大盲棄牌的機率，乘上那群牌假設看到河牌能分到的底池比例。T♠️9🔷 打小注，大盲約 32.6% 棄牌，這群牌原有約 29% 權益，兩者相乘約 9.47%。這樣能比較哪一手牌從逼人放棄權益得到較多幫助。',
        '但這筆帳沒有扣掉自己多花的錢，也沒算遇到加注怎麼辦。T❤️9🔷 看起來逼走最多權益，打 1.9bb 被跟後卻只剩 19.5%。原解算完後面各街，T♠️9🔷 打 1.15bb 比打 1.9bb 多賺約 0.01bb，T❤️9🔷 也只多約 0.02bb。',
        '20bb 開到 2bb，J❤️8❤️8🔷 上 BTN 也拿 T♠️9🔷。打 1.1bb，大盲有約 18.6% 跟注，打 1.8bb 反而有約 20.8%。不過 BTN 的整個範圍只有約 1.3% 用後一個尺寸，手上這組 T9 更只有 0.5%。這個例外說明跟注率未必隨尺寸下降，實戰仍先練常遇到的價格。',
      ],chart:chart('把大盲棄牌的權益攤回整個範圍，兩種 T9 各剝奪多少？',()=>['Ts9d','Th9d'].flatMap(h=>
        byPrice(boardText(h),id=>{
          const {fold}=replyEquity(id,h);
          return round(100*fold.share*(1-fold.equity));
        })),
        '沒有黑桃的 T9，更需要對手棄牌比自己大的高牌。有黑桃的 T9 被跟還能抽花，對手棄牌帶來的好處就小得多。圖上比較的是權益差距，不能直接當成下注的 EV。',null,' 個百分點')},
    ],
    rule:'比較兩種下注尺寸，先找一手被逼到跟棄邊界的弱牌，再找一手原本會加注、現在只跟的強牌。兩手都找得到，轉牌就要重新估計對手跟注範圍裡還有多少強牌。',
    transfer:'同一手 T♠️9🔷，改看 20bb 的 J❤️8❤️8🔷。下注從 20% 底池加到約 33% 底池，大盲的跟注率也幾乎不動嗎？',
    resolution:'BTN 開到 2bb，大盲跟，翻牌過牌。打 1.1bb 被跟 18.6%，打 1.8bb 卻被跟 20.8%。不過 BTN 整體只有約 1.3% 打後一個尺寸，T♠️9🔷 更只用約 0.5%。這個例子提醒我們，加大下注不見得讓跟注率下降。要決定這張牌面該怎麼打，還是要先看常用的尺寸。',
  },
];
