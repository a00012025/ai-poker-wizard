import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {boardText,events} from '../../notation.js';
import {handClass} from '../../hand-classes.js';
import {suitDecision} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';
import {replyLine} from '../../reply-weights.js';

const coBase='f80-co-btn-',ljBase='f80-lj-sb-';
const dry=coBase+'Ad6s2h-B',dryIP=ljBase+'Ad6s2h-B';
const nine=coBase+'Ad6s2h-9c-B',nineIP=ljBase+'Ad6s2h-9c-B';
const connected=coBase+'7d6c5c-B',connectedIP=ljBase+'7d6c5c-B';
const shove=coBase+'7d6c5c-9c-B',quarter=ljBase+'7d6c5c-9c-B';

const before=id=>nodes[id].parent;
const pot=id=>nodes[before(id)].pot;
const price=id=>nodes[id].pot-pot(id);
const round=(v,d=3)=>+v.toFixed(d);
const percent=(v,d=1)=>round(100*v,d);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const action=(id,c,code)=>percent(suitDecision(id,c).freq[index(id,code)]);
const betRate=(id,c)=>percent(suitDecision(before(id),c).freq[replyLine(id,nodes).index]);
const share=(id,c,k)=>percent(replyEquity(id,c)[k].share);
const equity=(id,c,k)=>percent(replyEquity(id,c)[k].equity);
const jammed=(id,c)=>replyEquity(id,c).actions.find(a=>a.code==='RAI');
const face=(cards,value)=>cards.map(c=>[boardText(c),value(c)]);
const foldTarget=id=>percent(price(id)/nodes[id].pot);

function gap(id,c){
  const {from,index:i}=replyLine(id,nodes),{ev}=suitDecision(from,c);
  return round(ev[i]-ev[index(from,'X')]);
}

// These heads-up pots start with equal stacks. Each completed street
// commits the last raise equally from both players, including preflop.
function facingJam(id){
  const n=nodes[before(id)];
  const streets=new Map();
  for(const a of events(n)){
    if(a.code.startsWith('R'))streets.set(a.street,Number(a.code.slice(1)));
  }
  const stack=n.depth-[...streets.values()].reduce((sum,v)=>sum+v,0);
  return {final:n.pot+2*stack,left:stack-price(id)};
}

function callGain(id,c){
  const {final,left}=facingJam(id);
  return round(final*jammed(id,c).equity-left,2);
}

function buttonCall(c){
  const {ev}=suitDecision(shove,c);
  return round(ev[index(shove,'C')]-ev[index(shove,'F')]);
}

function shoveParts(c){
  const {fold,call}=replyEquity(shove,c),bet=price(shove);
  const ifCalled=(pot(shove)+2*bet)*call.equity-bet;
  return [round(fold.share*pot(shove),2),round(call.share*ifCalled,2)];
}

function evidence(id,combo,...more){
  const nodeIds=[...new Set([id,...more].flatMap(i=>[before(i),i]))];
  return {replyStudy:{id,combo},nodeIds,spectrum:before(id),focus:handClass(combo)};
}

export const deepReplyLessons=[
  {
    id:'deep-reply-kings',title:'A high 翻牌打十分之一池，哪一家的 KK 更希望對手跟注？',
    tags:['Chip EV','80bb','4bet','CO','BTN','LJ','SB','KK','小注'],
    ...evidence(dry,'KsKc',dryIP),
    holding:'KsKc',
    intro:'80bb，翻前打到 4bet，翻牌 A🔷6♠️2❤️。翻前最後一次加注的是你，手上有 K♠️K☘️。這時候想用小注向對方較弱的牌拿價值，JJ 看起來就很適合跟注。牌面只有一張比 J 大的牌，花十分之一池看轉牌，似乎挺划算。',
    question:'如果對方真的拿 JJ，坐在 BTN 和坐在小盲，願意跟注的機會差多少？',
    feedback:'先把兩手牌排在一起看。第一手 CO 開到 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。第二手 LJ 開到 2.3bb，小盲加到 10.3bb，LJ 再加到 22bb，小盲跟。兩個開池方都拿這手 KK，翻牌都打十分之一池。',
    sections:[
      {title:'原本領先得比較多，被跟後還領先嗎？',followCombo:'KsKc',paragraphs:[
        '第一手 CO 先行動，底池 44.5bb，下注 4.45bb。第二手先等小盲過牌，LJ 在 46bb 裡打 4.6bb。小盲約有 95% 會過牌，先下注的那一小部分要從範圍中扣掉。',
        '固定手上的兩張 K，排除對手不可能拿到的組合。每次都把轉牌和河牌發完，平手各分一半，先看 KK 對所有可能底牌的攤牌權益，再只留下願意跟注的那一部分。',
        'LJ 一開始比 CO 多了 7% 以上，被跟之後反而少了 14% 以上。要解釋這個反轉，關鍵在於哪些比 KK 小的牌，會在這筆小注打出去之後消失。',
      ],chart:chart('K♠️K☘️ 對整體範圍和跟注範圍的攤牌權益',()=>['total','call'].flatMap((k,i)=>
        [dry,dryIP].map(id=>[nodes[before(id)].actor+(i?' 被跟':' 注前'),equity(id,'KsKc',k)])),
        '注前的分母包含會棄牌和會加注的牌。只看跟注時，這兩群都要先拿掉。LJ 的 KK 還有將近四成，並不能直接用來判斷這筆下注賠錢。')},
      {title:'從三分之二跟注變成六分之一，這些牌去了哪裡？',paragraphs:[
        'CO 拿 KK 打出去，BTN 約三分之二跟注。換成 LJ 打出去，小盲只跟六分之一。要是少掉的跟注全變成加注，兩次下注能直接收下底池的機會應該差不多。',
        '實際上，小盲的加注率高了近 15%，棄牌率也高了將近 35%。對上這手 KK，BTN 棄牌 18%，小盲卻棄牌 52.7%。',
        '把小盲所有棄牌都留到攤牌，KK 對它們有 92.4% 權益。這裡確實能讓不少牌放棄反超的機會，不過這一大群也正是 KK 希望能多拿價值的對象。',
      ],chart:chart('面對同樣比例的小注，誰願意繼續？',()=>['call','raise'].flatMap((k,i)=>
        [dry,dryIP].map(id=>[nodes[id].actor+(i?' 加注':' 跟注'),share(id,'KsKc',k)])),
        '兩個位置加注的分量差很多，KK 被加注後的權益卻很接近，分別是 36.6% 和 35.4%。加注變多，和加注範圍變強，可以分開驗證。',['call','call','raise','raise'])},
      {title:'把一對 J 和一對 T 從範圍裡挑出來',paragraphs:[
        'BTN 拿 J❤️J☘️ 或 T♠️T☘️，幾乎每次都跟。小盲拿 J❤️J☘️，十次有九次直接棄牌。換成 T♠️T☘️，幾乎連跟注都看不到。',
        '這兩手牌的差別不只在牌力。BTN 跟完，轉牌可以先看 CO 怎麼做。小盲跟完，轉牌還是得先行動。即使下一張沒出高牌，也要準備面對第二筆下注。兩邊翻前留下的牌也不同，不能把所有差距都歸給位置。',
        '現在把所有帶 A 的牌加回來。按每手到達這裡的比重和跟注頻率計算，BTN 約 32 組跟注裡有 13 組帶 A。小盲約 5.4 組裡就有 3.2 組帶 A。小盲有 A 的組合數比較少，占跟注的比例卻從四成提高到近六成。',
        '小盲拿 A❤️Q❤️ 約 97% 加到 22.8bb，拿 8❤️7❤️ 也約 97% 加到這裡。LJ 的 K♠️K☘️ 對前者只有 8% 權益，對後者卻有 89.6%。這兩手剛好落在加注範圍的兩端。一端拿好踢腳的頂對向 KK 拿價值，另一端只有後門紅心和後門順，想讓口袋對現在就棄牌。',
        '把小盲手上的 J❤️J☘️ 換成 Q♠️Q☘️，面對 LJ 的 4.6bb 也只跟約 13%，約 85% 棄牌。跟注比棄牌少約 0.016bb。連 QQ 都到了跟棄邊界，LJ 想用 KK 向口袋對收費，對象確實比 CO 少得多。',
      ],chart:chart('拿到這兩手口袋對，面對小注會跟幾成？',()=>['JhJc','TsTc'].flatMap(c=>
        [dry,dryIP].map(id=>[nodes[id].actor+' '+handClass(c),action(id,c,'C')])),
        '這次換到防守者的視角。拿 JJ 的人看不到對面的 KK，得對付的是整批用這個尺寸下注的牌。','call')},
      {title:'差牌不太跟注，LJ 還有理由下注嗎？',paragraphs:[
        '回到 LJ。K♠️K☘️ 約 81% 打這個尺寸。把棄牌直接收池、被加注如何應對、轉河牌後續怎麼打都算進去，小注的 EV 仍比過牌高約 0.23bb。',
        '別把兩手都常加注讀成出現機會各一半。A❤️Q❤️ 能走到翻牌過牌的分量約 0.73 組，8❤️7❤️ 約 0.17 組。兩手加注率幾乎一樣，真的被加到 22.8bb，光這組 AQ 就比那組 87 常見四倍多。',
        '把手牌換成 A❤️K❤️，小盲願意跟注的 A5、AT 這時成了被我們踢腳壓住的頂對。被小盲跟注還有約 82% 權益，被加注也有約 84%。當更多頂對選擇加注時，AK 還有機會向這一群牌多拿價值。',
      ],chart:chart('同一手牌在同一位置，小注比過牌多多少 EV？',()=>['KsKc','AhKh'].flatMap(c=>
        [dry,dryIP].map(id=>[nodes[before(id)].actor+' '+handClass(c).slice(0,2),gap(id,c)])),
        'CO 的 KK 另有約四成打 11.1bb，和打 4.45bb 只差 0.04bb 左右。這張圖比較的是小注和過牌，沒有替所有尺寸排名。',null,'bb')},
    ],
    rule:'當一手牌對整體範圍很強，被跟卻明顯變弱，先找兩手你想讓對手跟注的牌。看看它們是真的會跟注，還是連這麼小的注都不願意跟。',
    transfer:'如果小盲拿的是 Q♠️Q☘️，再升一級，會不會就能像 BTN 的 JJ 那樣常跟？',
    resolution:'小盲仍然只跟約 13%，棄牌約 85%。跟注和棄牌的 EV 只差約 0.016bb。這個比例對求解精度很敏感，值得記住的是連 QQ 在這條線上也已接近跟棄邊界。',
  },
  {
    id:'deep-reply-second-barrel',title:'K high 只剩 4% 勝率，為什麼還要打第二槍？',
    tags:['Chip EV','80bb','4bet','LJ','SB','CO','BTN','KJo','轉牌','詐唬'],
    ...evidence(nineIP,'KdJs',dryIP,nine,dry),
    holding:'KdJs',
    intro:'80bb，LJ 開到 2.3bb，小盲加到 10.3bb，LJ 用 K🔷J♠️ 再加到 22bb，小盲跟。A🔷6♠️2❤️，小盲過牌跟了 4.6bb。轉牌 9☘️，小盲再過。',
    question:'現在底池 55.2bb。河牌就算發 K 也打不贏一對 A，這手牌繼續下注，想讓哪些牌棄牌？',
    feedback:'小盲能過牌跟注到這裡的牌，還有一部分是口袋對。拿 88 來說，現在贏 K high，卻得面對 LJ 繼續打的許多頂對。先弄清楚這群牌有多少，再來算值得下多大尺寸讓它們棄牌。',
    sections:[
      {title:'9☘️ 沒幫到 KJ，對手的範圍又變了幾次？',followCombo:'KdJs',paragraphs:[
        '先停在翻牌。LJ 打十分之一池，被小盲跟注的那一刻，K🔷J♠️ 對跟注範圍還有 10.2% 攤牌權益。這個數字包含各種轉河牌，有些會讓 KJ 連續補到兩對或順子。',
        '指定轉牌 9☘️，這些機會已經消失。還要等小盲過牌，才輪到 LJ 做決定。小盲有約兩成會主動下注，扣掉這一批，KJ 對剩下的牌只剩 3.9%。',
        '同一手牌換成 CO 對 BTN，翻前打到 21bb，CO 在翻牌打 4.45bb 被跟，轉牌仍由 CO 先行動。兩邊看似都被跟了一次，CO 面對的範圍沒有再經過一次過牌篩選。',
      ],chart:chart('K🔷J♠️ 從翻牌被跟，到轉牌輪到自己時的權益',()=>[
        ...[dry,dryIP].map(id=>[nodes[before(id)].actor+' 被跟',equity(id,'KdJs','call')]),
        ...[nine,nineIP].map(id=>[nodes[before(id)].actor+' 轉牌',equity(id,'KdJs','total')]),
      ],'第一組還有兩張公共牌沒發，第二組只剩一張。要驗證 9☘️ 單獨造成多少影響，還得固定對手的範圍，不能直接把兩組數字相減。')},
      {title:'如果被跟或被加注都會輸，對手得棄牌幾成？',paragraphs:[
        'LJ 選擇打 13.8bb，也就是 25% 底池。先做個簡化，對手棄牌就贏下原本的 55.2bb，對手繼續就損失整筆 13.8bb，之後再也不贏錢。',
        '收下一次底池，剛好能付四次失敗的成本。所以五次裡只要成功一次，這筆詐唬就能打平。實際上，拿 K🔷J♠️ 時，小盲有 21.8% 會棄牌。',
        'CO 試的是另一個尺寸，在 53.4bb 裡打 5.35bb。只需要約 9.1% 棄牌率就能打平，實際拿到 12.9%。雖然 BTN 更常留下來，這次冒的風險也小很多。',
      ],chart:chart('如果繼續就輸掉下注，打平需要多少棄牌率？',()=>[nine,nineIP].flatMap(id=>{
        const seat=nodes[before(id)].actor;
        return [[seat+' 打平',foldTarget(id)],[seat+' 實際',share(id,'KdJs','fold')]];
      }),'按這個簡化算法，LJ 每次下注平均還有約 1.24bb，CO 約 2.22bb。這兩筆收益都以零為起點，還沒跟過牌比較。',[null,'fold',null,'fold'])},
      {title:'被趕走的牌，原本贏不贏 KJ？',paragraphs:[
        '小盲的 8♠️8☘️ 全部棄牌，Q♠️Q☘️ 約有一半會棄牌。兩手都領先 KJ。再看 BTN 棄牌的牌，雖然有 K❤️Q❤️ 這種踢腳更好的 K high，也有 K❤️T❤️ 和 J🔷T🔷，兩手就算免費看到河牌也多半輸給 KJ。',
        '小盲拿 Q♠️Q☘️ 為什麼這麼難決定？對上 K🔷J♠️，只怕三張 K，河牌發 J 還是口袋 Q 贏，能分到 93.2%。換成 LJ 拿 A❤️K❤️，卻只剩兩張 Q，權益 4.5%。這手 AK 有過半會打 13.8bb，KJ 也常打。',
        '換個角度，把所有會棄牌的牌都發完河牌，算對手原本有多少權益。小盲只棄牌約 0.89 組，卻是原本四組左右的兩成多，而且這一小群平均能分走近 90% 底池。',
        '同一個尺寸裡，KJ 和 AK 的分量差很多。A❤️K❤️ 到這一步還有約 0.46 組，K🔷J♠️ 只剩約 0.017 組。拿口袋對抓詐，得先問還有幾種沒中的高牌真能走到這裡。若把翻前很少拿來 4bet 的每種 KJ 都算滿，會高估自己能抓到的詐唬。',
        '如果把 J 換成 Q，CO 本來就比較常贏過 BTN 會棄牌的牌。小盲那邊仍有許多口袋對要趕走，KQ 也還是落後。這就是為什麼要把對手的棄牌拿出來比一次。',
      ],chart:chart('假設把對手原本會棄掉的牌發到攤牌，他平均能分多少底池？',()=>['KdJs','KdQc'].flatMap(c=>
        [nine,nineIP].map(id=>[nodes[id].actor+' 對 '+handClass(c).slice(0,2),percent(1-replyEquity(id,c).fold.equity)])),
        '這張圖看防守者的權益。小盲對 KJ 有 88.8%，意思是小盲願意棄牌的牌多半還贏 KJ。小盲的棄牌率仍然是 21.8%。')},
      {title:'最後才比較下注和過牌',paragraphs:[
        'LJ 過牌可以免費看河牌。除了偶爾反超，河牌也可能再得到詐唬的機會。原解算進這些選擇，過牌值約 4.75bb，現在打 13.8bb 值約 5.22bb。差額約 0.47bb。',
        '別忘了這是一條很窄的路。LJ 拿這組 KJ，翻前只有約 2% 的分量來到這個翻牌。再乘上翻牌打小注的 84%，轉牌剩約 1.7%。到了這裡，這個尺寸約占 47%，另有約 35% 打半池。',
      ],chart:chart('各自在轉牌打出剛才的尺寸，比過牌多多少 EV？',()=>['KdJs','KdQc'].flatMap(c=>
        [nine,nineIP].map(id=>[nodes[before(id)].actor+' '+handClass(c).slice(0,2),gap(id,c)])),
        'LJ 拿 KQ，對手棄牌 22.2%，比拿 KJ 時還多一點，下注相對過牌卻只多約 0.08bb。只按棄牌率挑詐唬，順序就排反了。',null,'bb')},
    ],
    rule:'安排第二槍時，先點名幾手現在贏你的牌，再估這個尺寸能不能讓它們棄牌。最後把過牌保留的攤牌和河牌下注機會也放進來比。',
    transfer:'如果小盲跟了 13.8bb，河牌補到 K，可以把自己當成有價值下注的一對嗎？',
    resolution:'小盲跟這筆錢的分量裡約八成帶 A。KJ 對整群跟注只剩 1.8% 攤牌權益。河牌指定為 K 還得重算一次。更值得先找的是，剛才那一批跟注裡，還有哪幾手比一對 K 小、又願意再跟注。',
  },
  {
    id:'deep-reply-backdoors',title:'翻牌只有兩張高牌，AK 面對全下能跟注嗎？',
    tags:['Chip EV','80bb','4bet','CO','BTN','LJ','SB','AKs','後門花','底池賠率'],
    ...evidence(connected,'AdKd',connectedIP),
    holding:'AdKd',
    intro:'80bb，CO 開到 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。翻牌 7🔷6☘️5☘️，CO 拿 A🔷K🔷 打 11.1bb，BTN 把剩下的 59bb 全部投入底池，全下。',
    question:'手上沒有一對，也沒有直接的同花聽牌。要是把兩張方塊換成兩張紅心，這筆跟注差多少？',
    feedback:'先把 BTN 的牌翻開，假設他拿的是 T♠️T☘️。轉牌 Q🔷、河牌 2🔷，方塊 AK 做成最大同花，紅心 AK 卻還是 A high。這種得連中兩張才成牌的機會，正是翻牌的後門花。',
    sections:[
      {title:'同樣拿 AKs，還有機會做成同花嗎？',followCombo:'AdKd',paragraphs:[
        '加上 7🔷，方塊 AK 已經有三張同花色。紅心 AK 在公共牌上找不到半張紅心，就算轉河牌都發紅心，加起來也只有四張。梅花 AK 則已經有四張，再發一張梅花就成花。',
        '這幾手不一定會從下注頻率上看出差別。CO 拿兩張方塊或兩張紅心，約一半都打 11.1bb。換到另一桌，LJ 開到 2.3bb，小盲加到 10.3bb，LJ 再加到 22bb，小盲跟，翻牌過牌。LJ 兩手也都有約一半打 4.6bb。',
        '剛才挑的 T♠️T☘️ 真的會全下嗎？在第一桌，BTN 約 92.5% 會全下。固定這一手，把 990 種轉河牌都攤開，平手算半次，方塊 AK 相當於贏 277 次，紅心 AK 只有 235 次。',
      ],chart:chart('CO 打 11.1bb 或 LJ 打 4.6bb 的頻率',()=>['AdKd','AhKh'].flatMap(c=>
        [connected,connectedIP].map(id=>[nodes[before(id)].actor+' '+boardText(c),betRate(id,c)])),
        '同一欄只看指定尺寸。下注頻率相近，只說明這兩手都會走到下一步。接下來能不能繼續，要另外算。','raise')},
      {title:'對方反擊，最常加到哪裡？',paragraphs:[
        '先固定 A🔷K🔷。BTN 抵抗 CO 的方式以跟注為主，約 62.5%。如果要加注，大部分直接全下，另有一小部分加到 33.1bb。',
        '小盲面對 LJ 的小注，卻更常先加注到 22.8bb。這時 LJ 還能選擇跟注、再全下或棄牌。如果小盲直接全下，LJ 才只剩下跟注或棄牌。',
        '以 T♠️T☘️ 為例，小盲約 57% 加到 22.8bb，約 39% 全下。同一手牌也會用不同尺寸加注，不能把所有加注的牌攪在一起，再用全下的價格算要不要跟。',
      ],chart:chart('拿 A🔷K🔷 下注後，對手如何分配加注？',()=>[connected,connectedIP].flatMap(id=>{
        const r=replyEquity(id,'AdKd'),size=id===connected?'33.1':'22.8';
        return [[r.actor+' '+size,percent(r.actions.find(a=>a.code==='R'+size).share)],[r.actor+' 全下',percent(jammed(id,'AdKd').share)]];
      }),'圖中的分母包含棄牌和跟注。兩個加注尺寸都以 bb 計，小盲另有不到 0.1% 加到 34.95bb，圖裡省略了這一小部分。',['raise','jam','raise','jam'])},
      {title:'扣掉已經投入的籌碼，還要補多少？',paragraphs:[
        '回到 CO。翻牌開打前兩邊各剩 59bb，CO 已經打了 11.1bb。BTN 全下後，只要補 47.9bb，跟注後的底池是 44.5 加上兩份 59，合計 162.5bb。打平需要 47.9 除以 162.5，約 29.48% 權益。',
        '只看 BTN 真正全下的牌，A🔷K🔷 有約 32.1%，A❤️K❤️ 約 29.6%。把各自的權益乘上最後的底池，再扣掉要補的 47.9bb，就能直接估算跟注比棄牌多多少。',
        'A❤️K🔷 只有約 29.0%，又往下掉了一點。換一張牌也會改變對方還能拿到的組合。所以對整個全下範圍的差額，包含後門花和阻擋效應兩部分。',
        '再看 A🔷K🔷。碰到 T♠️T☘️ 只有約 28% 權益，BTN 卻還會用 T☘️8☘️、K☘️9☘️ 這些聽牌全下。只算打不贏的超對，會低估 AK 對整個全下範圍的權益。',
        '只改對方的一個決定試試看。BTN 拿 K☘️9☘️ 有 99.6% 會全下，按到達頻率算，在 9.42 組全下牌裡占約 0.45 組。A❤️K❤️ 對它有 44.5% 權益。',
        '假設 K☘️9☘️ 改成只跟，其他牌照原來的比例全下。把這 0.45 組從全下裡扣掉再算，A❤️K❤️ 只剩 28.82%，跟注全下比棄牌少賺約 1.06bb。',
      ],chart:chart('CO 面對 BTN 全下，跟注相對棄牌的試算',()=>face(['AdKd','AhKh','AhKd','AcKc'],c=>callGain(connected,c)),
        '方塊和紅心相差約 4.1bb。紅心這手本身卻離打平很近，只要對手少用幾手聽牌全下，結論就有可能改變。',null,'bb')},
      {title:'換成小盲全下，為什麼連跟注門檻也變了？',paragraphs:[
        '剛才的試算沒有重算兩家的最佳策略，只換了對手的一手牌。實戰如果看過他拿超對全下，卻總把沒中對的同花聽牌留到轉牌，先把剛好貼著門檻的 AK 挑出來重估。',
        '第二桌雙方各剩 58bb，翻牌底池 46bb。LJ 只先放了 4.6bb，還要跟注 53.4bb，跟完底池 162bb。需要的權益提高到約 32.96%。',
        '拿 A☘️K❤️ 試一次。若看所有加注，似乎還有一點空間。但單獨留下全下那群牌，權益落在門檻邊上。兩次估算的權益相差不到 1%，放到 162bb 的底池，已經能差超過 1bb。',
      ],chart:chart('LJ 拿 A☘️K❤️，該拿哪個數字和門檻比？',()=>[
        ['所有加注',percent(replyEquity(connectedIP,'AcKh').raise.equity,2)],
        ['只看全下',percent(jammed(connectedIP,'AcKh').equity,2)],
        ['跟注門檻',percent(facingJam(connectedIP).left/facingJam(connectedIP).final,2)],
      ],'只看全下範圍，試算跟注約少 0.07bb。這麼小的差距宜當作邊界看待。這裡算的是攤牌損益，沒有反推出 solver 的實際跟注比例。')},
    ],
    rule:'遇到全下，先從對手所有加注裡留下真正全下的牌。接著算自己還要補多少，最後才檢查這手底牌有沒有一條容易漏看的成牌方式。',
    transfer:'既然拿 A🔷K🔷 對 T♠️T☘️ 只贏約 28%，為什麼對 BTN 的全下還能跟？',
    resolution:'BTN 也會拿 T☘️8☘️、K☘️9☘️ 等聽牌全下。AK 對這些牌目前仍領先，發完兩張後的權益也比對 TT 高。要跟注的是整個全下範圍，單挑一手超對會低估 AK 的機會。',
  },
  {
    id:'deep-reply-shove',title:'AJ 全下後被跟注只剩兩成權益，這次全下還值多少？',
    tags:['Chip EV','80bb','4bet','CO','BTN','AJo','轉牌全下','阻擋牌'],
    ...evidence(shove,'AhJc',connected),
    holding:'AhJc',
    intro:'80bb，CO 4bet 到 21bb，BTN 跟。7🔷6☘️5☘️，CO 打 11.1bb，BTN 再跟。轉牌 9☘️，底池 66.7bb，兩邊各剩 47.9bb。CO 拿 A❤️J☘️，現在有四張梅花，還差一張成花。',
    question:'CO 全下後，如果被跟注只有約兩成攤牌權益，靠什麼補回這個差額？',
    feedback:'把整手牌停在轉牌。只要 CO 全下，BTN 就只剩跟注或棄牌。這條線的好處是兩種結果都能直接換成籌碼，不必再猜河牌誰會打多少。',
    sections:[
      {title:'先換一次花色，看看兩種結果會不會一起變好',followCombo:'AhJc',paragraphs:[
        '拿 A❤️J☘️ 全下，BTN 棄牌約 28%。換成 A☘️J❤️，同樣是 A high 加一張梅花，BTN 卻多棄牌了將近 10%。即使被跟，第二手的權益也高了約 5%。',
        '看一手確定會跟注的牌。BTN 可以拿 A☘️Q❤️ 跟第一手。現在 Q 踢腳領先，河牌若來 2☘️，雙方都成花，還是 BTN 的 A high 同花贏。CO 改拿 A☘️，對手連這組牌都拿不到了。',
        '按到達轉牌的權重和跟注頻率計算，CO 拿第一手時，BTN 約 22.4 組跟注裡，有約 6 組帶 A☘️。換成第二手，這一批消失，同時也會放回原本被擋住的 A❤️ 和 J☘️。最後是整群牌一起改變。',
      ],chart:chart('同樣拿 AJ 全下，BTN 多常棄牌？被跟注時 CO 還剩多少？',()=>[
        ['J☘️ 對手棄牌',share(shove,'AhJc','fold')],['A☘️ 對手棄牌',share(shove,'AcJh','fold')],
        ['J☘️ 被跟',equity(shove,'AhJc','call')],['A☘️ 被跟',equity(shove,'AcJh','call')],
      ],'前兩行是 BTN 的棄牌率，後兩行是 CO 對跟注範圍的權益。前者決定可以直接收下底池幾次，後者用來算其餘幾次平均要付多少。',['fold','fold',null,null])},
      {title:'每次被跟注平均損失 14.8bb，每次全下都要承受這麼多嗎？',paragraphs:[
        '先算 A❤️J☘️。被跟後，最後的底池是 66.7 加上兩份 47.9，合計 162.5bb。把兩成左右的權益乘回去，平均拿回約 33.1bb。扣掉自己剛投入的 47.9bb，每次被跟注平均少約 14.8bb。',
        '問題是，只有約 71.6% 會被跟。把這筆損失乘上被跟注的機會，平均每次全下約損失 10.6bb。另一邊，對手棄牌時，自己投入的籌碼退回來，淨賺原本的 66.7bb。',
        '再把 66.7bb 乘上對手的棄牌率，平均每次全下，光靠對手棄牌就有約 19bb。兩筆相抵，這次全下仍有約 8.4bb EV。',
        '再看 CO 的 K❤️K☘️。被跟時只有約 45.6% equity，卻能從 162.5bb 分回約 74.1bb，扣掉新投入的 47.9bb 還賺約 26.2bb。因為原本就有 66.7bb 在底池，被跟這一項只要超過 47.9 ÷ 162.5，約 29.5%，就已經是正的。至於推有沒有比過牌好，還得把兩種選擇放在一起算。',
      ],chart:chart('每次用 AJ 全下，棄牌和跟注各貢獻多少？',()=>['AhJc','AcJh'].flatMap(c=>{
        const [folded,called]=shoveParts(c),suit=c==='AhJc'?'J☘️':'A☘️';
        return [[suit+' 對手棄牌',folded],[suit+' 被跟',called]];
      }),'每一行都已經乘上發生的機會，同一手牌的兩行可以直接相加。圖表從完整精度計算，拿顯示的一位小數百分比重算會略有差異。',null,'bb')},
      {title:'全下能賺 8.4bb，跟過牌比呢？',paragraphs:[
        'CO 也可以先過牌。BTN 如果下注，CO 再依照尺寸決定要不要繼續。若 BTN 選擇 check back，CO 就能免費看河牌。這些選擇都會影響過牌的 EV。',
        '直接取原解同一手牌、同一個決策點的 EV。A❤️J☘️ 過牌約值 8.41bb，全下約 8.38bb。A☘️J❤️ 全下可以拿到約 21.62bb，可是過牌也已經值約 21.60bb。',
        'A☘️ 讓全下好賺，也讓過牌後更有機會在河牌做成大同花。要判斷哪一手更需要現在出手，得看放棄過牌要捨掉多少。',
        '把 A❤️J☘️ 的問題倒過來問。固定每次被跟平均少 14.79bb，對手棄牌則贏下 66.7bb。想追上過牌的 8.41bb，棄牌率得有（14.79＋8.41）除以（14.79＋66.7），約 28.47%。實際約 28.43%，兩個數字近到幾乎分不出來。',
        '這個算法暫時固定跟注範圍的平均強度。真要調整，還要看移動的是哪一手。像 A🔷K🔷 目前約一半會棄牌，它若更常跟，少掉的是一手原本領先 AJ 的 A high，留下來跟的牌也同時變了。',
      ],chart:chart('把全下和過牌放在同一個起點比較',()=>['AhJc','AcJh'].flatMap(c=>{
        const id=before(shove),{ev}=suitDecision(id,c),suit=c==='AhJc'?'J☘️':'A☘️';
        return [['過牌','X'],['全下','RAI']].map(([label,code])=>[suit+' '+label,round(ev[index(id,code)],2)]);
      }),'兩種 AJ 各自的全下和過牌都只差幾百分之一個大盲。最高頻的動作未必剛好有最高 EV，這種微差可能來自求解收斂。',['call','jam','call','jam'],'bb')},
      {title:'把 J 升成 Q，還看得到相同現象嗎？',paragraphs:[
        '拿 A❤️Q☘️ 全下，對手棄牌約 28%。換成 A☘️Q❤️，棄牌率提高到約 36%，被跟後的權益也從 25% 提高到約 28%。這兩項仍然是拿 A☘️ 較好。',
        '可是回頭看 CO 的打法，這兩組 AJ 和 AQ 都是梅花落在較小那張牌時，更常直接全下。這四手的過牌價值都跟著花色改變，只看哪張牌擋到最多跟注，無法判斷哪一組更常全下。',
      ],chart:chart('已經走到轉牌，CO 用這四手牌全下的頻率',()=>face(['AhJc','AcJh','AhQc','AcQh'],c=>betRate(shove,c)),
        '翻牌時，A❤️J☘️ 約 41% 打 11.1bb，A☘️J❤️ 只有約 19%。圖上兩手各自以走到轉牌的分量為分母，沒有把翻牌打別的尺寸也算進來。','jam')},
    ],
    rule:'有阻擋效應的牌，也可能很值得保留。先算全下後兩種結果的加權收益，再和同一手牌過牌能留下多少價值比較。',
    transfer:'把 CO 的牌換成 K❤️K☘️，被跟注時還有 45.6%，不到一半。跟注這一項對全下的貢獻還是負的嗎？',
    resolution:'這次是正的。被跟注時平均分到約 74.1bb，扣掉新投入的 47.9bb 還多約 26.2bb。原本的底池夠大，被跟注時的權益只要超過約 29.48%，這一項就轉正了。',
  },
  {
    id:'deep-reply-bluff-catch',title:'同樣顯示 29.5% 權益，為什麼有的跟注一半，有的幾乎每次都跟注全下？',
    tags:['Chip EV','80bb','4bet','BTN','CO','AQo','AJo','跟注全下','底池賠率'],
    ...evidence(shove,'KhKc',connected),
    replayFrom:shove,holding:'AhQc',focusByNode:{[shove]:'AQo'},
    intro:'80bb，CO 4bet 到 21bb，BTN 跟。7🔷6☘️5☘️，CO 打 11.1bb，BTN 再跟。轉牌 9☘️，CO 往 66.7bb 的底池全下 47.9bb。你在 BTN 拿 A❤️Q☘️，跟注後的底池是 66.7 + 47.9 × 2 = 162.5bb。用 47.9 除以 162.5，打平需要約 29.48% 權益。如果畫面只顯示 29.5%，能確定跟注有賺嗎？',
    question:'BTN 拿 A❤️Q☘️，看到自己的攤牌權益是 29.5%。如果把 Q 換成 J，這手還能跟注全下嗎？',
    feedback:'先算跟注的成本。跟完底池 162.5bb，跟注需要 47.9bb，打平的權益約 29.48%。一個顯示到小數第一位的 29.5%，可能剛好落在門檻的任何一邊。',
    sections:[
      {title:'先讓 CO 亮出一手 K❤️K☘️',followCombo:'KhKc',paragraphs:[
        '這組 KK 在轉牌約一半會全下。先假設真的碰到它，拿 BTN 的三種 AQ 來比較。翻牌時，這三手面對 11.1bb 都有九成八以上跟注，所以走到同一張轉牌相當合理。',
        '翻開雙方底牌，連同四張公共牌，一共知道八張，河牌還有 44 種可能。A☘️Q❤️ 可以靠剩下三張 A 反超。梅花已經看見五張，剩下八張，來任何一張都能做成比 K high 更大的同花。',
        '再來一張非梅花的 8，桌面自己連成順子，兩家平分。這三張各算半次，加上剛才的三張 A 和八張梅花，合計相當於贏 12.5 次。現在只把梅花換到 Q 上，河牌出梅花就改成 K high 同花獲勝，連 A☘️ 都救不了你。只剩兩張乾淨的 A，外加三次平分，相當於贏 3.5 次。',
      ],chart:chart('退回翻牌，BTN 這三手 AQ 多常跟 11.1bb？',()=>face(['AcQh','AhQc','AhQd'],c=>action(connected,c,'C')),
        '翻牌跟注機會幾乎相同，轉牌碰到同一手 KK，光是把梅花換個位置，44 張河牌就少了相當於九次獲勝的機會。','call','%',0)},
      {title:'先不看 K❤️K☘️ 這手牌，重新算一次',paragraphs:[
        '實戰看不到那兩張 K。就算是 A☘️Q❤️，剛才 12.5 除以 44 也只有約 28.4%，只對著那手 KK 仍然不夠跟。接下來要把 CO 會拿來全下的其他牌都放回來。',
        '例如 CO 的 K🔷Q☘️，走到轉牌幾乎每次都全下。拿 A☘️Q❤️ 時，現在就贏這手 K high，河牌發梅花還能做成 A high 同花。拿 A❤️Q☘️ 時，這一組對手底牌卻被手上的 Q☘️ 擋掉了。',
        '直接看 BTN 面對全下的決策，這裡已經把 CO 拿到不同底牌的比重、翻牌下注頻率和轉牌全下頻率都納入。A☘️Q❤️ 來到 37.6%，沒有梅花的 A❤️Q🔷 只有約 21%，中間的 A❤️Q☘️ 剛好貼著門檻。',
      ],chart:chart('面對 CO 整個全下範圍，BTN 還有多少權益？',()=>face(['AcQh','AhQc','AhQd'],c=>percent(suitDecision(shove,c).equity)),
        '上方互動圖固定 CO 的一手牌，看 BTN 整群怎麼回應。這張圖換了分母，固定 BTN 的一手牌，看它對 CO 所有全下手牌能分到多少。')},
      {title:'顯示的權益相同，實際跟注成本差多少？',paragraphs:[
        '再挑兩手。BTN 的 J♠️J❤️、A❤️Q☘️ 和 A🔷K🔷 都顯示 29.5%，跟注比例卻依序是 86%、約 97% 和約 50%。這時候拿顯示值直接乘回去，會把三手算成一模一樣。',
        '改看原解的跟注 EV 減掉棄牌 EV。因為跟完不再有下注，這個差額加回 47.9bb，再除以 162.5bb，可以估計各自隱含的攤牌權益。',
        '三手依序約 29.51%、29.51%、29.46%。多留一位小數就看得出來，第三手落在門檻下方一點點。至於前兩手為什麼還有 10% 的頻率差，這麼小的 EV 差不足以給出唯一解釋。',
        '再看跟、棄各占一半的 A🔷K🔷。CO 全下的是 K❤️K☘️，BTN 只剩 8% 權益。若全下的是 A♠️Q☘️，BTN 就有 69.3%，靠踢腳領先，只要躲開對手的反超機會。後者是這手 AK 很想看到的半詐唬，原解裡有 97.8% 會全下。',
      ],chart:chart('同樣顯示 29.5%，跟注比棄牌多多少 EV？',()=>face(['JsJh','AhQc','AdKd'],buttonCall),'這幾手相差不到 0.1bb，混合頻率也可能受求解收斂影響。實戰複盤更值得優先找的是下一組，換一張牌就差十幾個大盲。',null,'bb')},
      {title:'把 Q 降成 J，哪一手還有餘裕？',paragraphs:[
        'BTN 拿 A☘️J❤️ 約有 31.3% 權益，足夠全部跟注。A❤️J☘️ 卻降到 20.2%，全部棄牌。兩手在翻牌分別有 100% 和約 92% 跟注，轉牌走到這裡都不稀奇。',
        '再移掉最後一張梅花。A❤️J♠️ 對全下只剩 13%，而且翻牌只有約 8% 跟注。這次既要改轉牌決定，也該往前檢查，自己是不是在翻牌就讓太多沒後門花的 AJ 跟了進來。',
        '實戰遇到很少拿單張梅花的 A high 全下的對手，先考慮把沒帶梅花、只靠踢腳抓詐的 AK 收緊。自己有 A☘️ 時還能補到大花，但也會拿掉一批可能拿來詐唬全下的牌，不能沿用同一個調整幅度。',
      ],chart:chart('BTN 拿 AJ，面對轉牌全下，跟注全下比棄牌多多少 EV？',()=>face(['AcJh','AhJc','AhJs'],buttonCall),'手上有 J☘️，碰到更大的單張梅花，河牌成花也會輸。例如 CO 拿 A♠️Q☘️ 全下，A❤️J☘️ 現在輸踢腳，河牌補到梅花也追不回來。',null,'bb')},
    ],
    rule:'跟注全下時，把補價和整個全下範圍放在一起看。離門檻很近才去檢查顯示精度，離得很遠就先找是哪一類原本以為能贏的牌其實贏不了。',
    transfer:'若 CO 留了一半籌碼在後面，還能用跟注 EV 加回補價，除以底池，推回攤牌權益嗎？',
    resolution:'河牌還有下注時，跟注 EV 已包含被迫棄牌或再下注的可能。這個倒推方法只適用於跟完就攤牌、後面不再有決策的情況。',
  },
  {
    id:'deep-reply-rejam',title:'小注有利，被全下後卻得棄牌，這兩件事衝突嗎？',
    tags:['Chip EV','80bb','4bet','LJ','SB','KQo','轉牌小注','阻擋牌','過牌全下'],
    ...evidence(quarter,'KhQc',connectedIP),
    holding:'KhQc',
    intro:'80bb，LJ 開到 2.3bb，小盲加到 10.3bb，LJ 再加到 22bb，小盲跟。翻牌 7🔷6☘️5☘️，小盲過牌跟了 4.6bb。轉牌 9☘️，小盲過牌，LJ 拿 K❤️Q☘️。',
    question:'這手 K high 常在 55.2bb 裡打 13.8bb。如果明知道面對全下只能棄牌，這筆小注靠誰獲利？',
    feedback:'先拿另一手 K☘️Q❤️ 來比。兩手都只有一張梅花，拿 K☘️ 的那手成花還更大。照理說它比較不怕被跟，但實際更常打這筆錢的，卻是拿 Q☘️ 的那一手。',
    sections:[
      {title:'兩手 KQ 從哪裡開始打得不一樣？',followCombo:'KhQc',paragraphs:[
        '回到翻牌。LJ 拿 K❤️Q☘️ 約 51% 打 4.6bb，拿 K☘️Q❤️ 約 53%。轉牌發出第三張梅花以後，小盲有約 96% 再過牌，這時兩手 KQ 的選擇開始拉開。',
        '拿 Q☘️ 的那手約七成打 25% 底池，其他時候幾乎都打 5.5bb 的小注。拿 K☘️ 的那手，25% 底池只剩三成多，另有約 36% 直接過牌。',
        '把小盲跟注的牌留下來，兩手對這一群的權益只差 1%。光憑被跟後的攤牌價值，還看不出為什麼兩手的下注比例差了 40%。',
      ],chart:chart('LJ 多常打 13.8bb？被跟以後有多少攤牌權益？',()=>[
        ['Q☘️ 下注',betRate(quarter,'KhQc')],['K☘️ 下注',betRate(quarter,'KcQh')],
        ['Q☘️ 被跟',equity(quarter,'KhQc','call')],['K☘️ 被跟',equity(quarter,'KcQh','call')],
      ],'小盲跟完，兩邊都還剩 39.6bb。後兩行假設直接發完河牌比大小，河牌如果還有人下注，真正拿到的籌碼會再變。',['raise','raise',null,null])},
      {title:'小盲的兩種 AQ，一手會棄牌，一手會跟注',paragraphs:[
        '先找一手小盲願意放掉的牌。A❤️Q❤️ 在翻牌幾乎全部跟注，轉牌面對 13.8bb 約有 91% 棄牌。這手 A high 現在領先 K high，讓它放棄有實際價值。',
        '再找一手會留下來的牌。小盲的 A☘️Q☘️ 翻牌約一半跟注，轉牌已經成花，走到這裡每次都跟注。LJ 拿 K❤️Q☘️，剛好擋住這一手，同時保留 A❤️Q❤️。換成 K☘️Q❤️，擋掉的卻是會棄牌的 A❤️Q❤️。',
        '把其他牌也算進去。LJ 拿 Q☘️ 時，小盲棄牌的同花 AQ 約有 2.05 組。LJ 拿 K☘️ 時只剩約 1.34 組。兩邊剛好差了約 0.71 組，和 A❤️Q❤️ 走到這裡的分量乘上棄牌率相符。',
      ],chart:chart('LJ 換一張梅花，小盲多常棄牌或全下？',()=>['fold','raise'].flatMap((k,i)=>
        ['KhQc','KcQh'].map(c=>[(c==='KhQc'?'Q☘️':'K☘️')+(i?' 面對全下':' 對手棄牌'),share(quarter,c,k)])),
        '拿 Q☘️ 時，不只讓小盲多棄牌，碰到全下的機會也低了一點。AQ 能解釋一部分棄牌來源，其他阻擋效應和河牌打法仍然要一起算。',['fold','fold','jam','jam'])},
      {title:'真的面對全下，現在還要補多少？',paragraphs:[
        '小盲可以拿 9♠️9❤️ 的三條或 9🔷8🔷 的順子全下。兩手走到這裡幾乎都全下。反過來，剛才那手 A☘️Q☘️ 卻全部跟注。所以接下來要算的是 KQ 對小盲全下範圍的權益。',
        '轉牌開始各剩 53.4bb。打出 13.8bb 以後，小盲全下到 53.4bb，LJ 只要再補 39.6bb。跟完底池 162bb，門檻約 24.44%。拿 Q☘️ 的 KQ 有約 20.4%，拿 K☘️ 則有約 21.7%，兩手都不夠。',
        '這次若改拿 A☘️J❤️，對全下有約 24.8%，剛好越過門檻。把梅花換到 J 上，又只剩約 19.6%。例如小盲拿 A☘️Q🔷 約有 74% 全下。面對這手牌，A❤️J☘️ 等到梅花也追不回來。換成 A☘️J❤️，小盲連這組 AQ 都拿不到。',
        'A☘️J❤️ 這一跟有多薄？小盲的 A❤️4❤️ 還沒成順，走到這裡約有 0.051 組，其中 28% 會全下。乘完約 0.0145 組，只占 1.76 組全下組合的百分之一不到。',
        '偏偏 A☘️J❤️ 對 A❤️4❤️ 有 85.2% 權益。假設只把這一手改成跟注，其他牌照原來全下，重算後 AJ 的權益就降到 24.32%，跟注全下比棄牌少約 0.20bb。',
      ],chart:chart('小盲全下，LJ 補 39.6bb 比棄牌多賺多少？',()=>face(['KhQc','KcQh','AhJc','AcJh'],c=>callGain(quarter,c)),
        '這筆試算從小盲全下後開始，已經投入的 13.8bb 不再扣一次。拿 A☘️ 的 AJ 只高出門檻一點，若對手少用一些弱牌全下，決定也可能改變。',null,'bb')},
      {title:'如果面對全下就棄牌，先前的小注還值得打嗎？',paragraphs:[
        '這個試算只改一手牌，用來衡量這一跟多容易受對手打法影響。若實戰很少看到小盲拿這類弱 A 詐唬全下，先重估剛好能跟注全下的 AJ。至於原本打算下注後遇到全下就棄牌的 KQ，要另看對手拿哪些更好的 A high 放棄。',
        '回到還沒下注的時候。K❤️Q☘️ 打 13.8bb 約值 19.92bb，過牌約值 19.09bb。原解把對手棄牌、跟注和全下都算進去，這個尺寸仍然比過牌多約 0.83bb。',
        '同一手若改打 5.5bb，約值 19.84bb。兩種下注的 EV 只差約 0.08bb。實戰最值得先修正的地方，是不要因為怕被全下，就把一手很適合讓對方棄牌的 A high 直接過牌。',
      ],chart:chart('退回小盲過牌時，打 13.8bb 相對過牌的 EV 差',()=>face(['KhQc','KcQh','AhJc','AcJh'],c=>gap(quarter,c)),
        '能跟注全下的 A☘️J❤️，下注和過牌幾乎等值。無法跟注的 K❤️Q☘️，反而最有理由下注。兩張圖的起點不同，數字不用相加。',null,'bb')},
    ],
    rule:'計畫一筆小注時，先找它能趕走的領先牌。再替被跟注和被全下各準備一個決定。面對全下時願意棄牌，也可以是原本下注計畫的一部分。',
    transfer:'小盲拿 A❤️Q❤️，明明顯示還有約三成攤牌權益，為什麼連 25% 底池也常棄牌？',
    resolution:'跟完還要在河牌先行動。原解的跟注 EV 比棄牌低約 0.02bb，已在混合邊界。若直接用三成乘上跟完的底池，就等於先假定往後都能免費攤牌，會高估這次跟注。',
  },
];
