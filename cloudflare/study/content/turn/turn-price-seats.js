import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies,replyLine} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';

const flopLead='c30-LJ-7d6c5c-vs-R1p9';
const lead=flopLead+'-C-9c-X-vs-R3p15',cbet='c30-LJ-7d6c5c9c-X-vs-R3p15';
const barrel='hj-7d6c5c-X-vs-R2p2-C-9c-X-vs-R3p65',late='hj-7d6c5c-X-X-9c-X-vs-R2p2';
const turn='hj3-7d6c5c-X-vs-R3p8-C-9c',quarter=turn+'-X-vs-R5p7',shove=turn+'-vs-RAI';
const aceFlop='hj3-Ad6s2h-X',aceBet=aceFlop+'-vs-R1p5';
const delayed=aceFlop+'-X-9c-X-vs-R3p8',second=aceBet+'-C-9c-X-vs-R4p5';
const co='f80-co-btn-7d6c5c-9c-X-vs-R16p7',coLate='f80-co-btn-7d6c5c-X-X-9c-X-vs-R11p1';
const low='f80-lj-sb-7d6c5c-X-X-9c-X-vs-R4p6',high='f80-lj-sb-Ad6s2h-X-X-9c-X-vs-R4p6';

const before=id=>nodes[id].parent;
const round=v=>+v.toFixed(3);
const pct=v=>+(100*v).toFixed(1);
const cards=(combos,read)=>combos.map(c=>[boardText(c),read(c)]);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const action=(id,c,code)=>pct(suitDecision(id,c).freq[index(id,code)]);
const betRate=(id,c)=>pct(suitDecision(before(id),c).freq[replyLine(id,nodes).index]);
const eq=(id,c,branch)=>pct(replyEquity(id,c)[branch].equity);
const share=(id,c,branch)=>pct(replyEquity(id,c)[branch].share);
const headsUp=(id,c,other)=>pct(showdownRates(nodes[id].board,c,[other])[0]);
const mass=rows=>rows.reduce((sum,v)=>sum+v.reach,0);

function callGain(id,c){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,'C')]-ev[index(id,'F')]);
}

// Fix the defender first. Each remaining bet is weighted by the bettor's
// own reach, not by its marginal probability over every possible defender.
function bets(id,held){
  const seat=jointDeal(id).find(r=>r.pos===nodes[before(id)].actor);
  return legalReplies(held,seat.rows);
}

function evidence(id,combo,other,...extra){
  const nodeIds=[...new Set([before(id),id,before(other),other,...extra])];
  return {nodeIds,replyStudy:{id,combo},spectrum:before(id),focus:handClass(combo)};
}

export const turnPriceSeats=[
  {
    id:'turn-price-seats-diamond',title:'大盲拿一對 7，為什麼留一張 J🔷 給 LJ 更好？',
    tags:['Chip EV','30bb','SRP','轉牌','LJ','BB','J7','後門花','阻擋'],
    ...evidence(lead,'KdJd',cbet,flopLead),
    intro:'30bb，LJ 開到 2.1bb，大盲跟。翻牌 7🔷6☘️5☘️，大盲拿 J❤️7❤️ 先打 1.9bb，LJ 跟。轉牌 9☘️，你過牌，LJ 在 9.5bb 裡打 3.15bb。翻牌的頂對現在只剩中對，對手有張 8 就成順，拿兩張梅花也成花了。',
    question:'把手上的 J❤️ 換成 J🔷，兩手都沒梅花，也都聽不到同花。拿哪一手比較容易抓到詐唬？',
    feedback:'先想一手 LJ 拿得到、翻牌願意跟注、轉牌又沒補到的牌。如果是 K🔷J🔷，你拿走 J🔷，就少了一手自己現在贏、而且河牌也很難被反超的牌。',
    sections:[
      {title:'先固定 7❤️，看三張 J 有什麼不同',paragraphs:[
        '現在跟 3.15bb，跟完底池 15.8bb。假設河牌雙方都過牌，攤牌拿回約兩成就夠了。這三手對 LJ 整個下注範圍都有 37% 以上，看起來還綽綽有餘。',
        '問題是雙方跟完各剩 22.85bb。河牌沒補到，LJ 再打，你還能不能把這 37% 拿回來？有些牌可以先跟注轉牌，再看河牌決定，有些在這裡已經很接近該放棄的邊界。',
        '紅心跟黑桃的 J 都跟了這一注，方塊的 J 卻幾乎全部棄牌。先排除一個解釋。J♠️7❤️ 是不同花，卻和 J❤️7❤️ 一起跟，差別顯然不在手牌有沒有同花。',
      ],chart:chart('大盲先打翻牌，轉牌過牌後跟 3.15bb 的比例',()=>cards(['Jh7h','Jd7h','Js7h'],c=>action(lead,c,'C')),
        'J🔷7❤️ 跟注比棄牌只少約 0.006bb，已很接近打平。實戰先找出較想保留的組合，比照搬這麼懸殊的頻率有用。','call')},
      {title:'方塊在翻牌多了一條贏法',followCombo:'KdJd',paragraphs:[
        '退回 7🔷6☘️5☘️。LJ 拿 K🔷J🔷，轉牌跟河牌如果連著來兩張方塊，就有同花。K❤️J❤️ 沒有這個機會，因為翻牌連一張紅心都沒有。面對大盲 1.9bb，兩組 KJ 的去留已經不同。',
        '同樣的事也發生在 QJ 身上。要數到現在這一手，得只留下當時選擇跟注的部分。翻牌就加注的 Q🔷J🔷 也得拿掉，那些牌會走到另一個底池。',
        '9☘️ 讓後門方塊落空。LJ 拿 K🔷J🔷，等到大盲轉牌過牌後，98.4% 打 3.15bb。翻牌多了一條贏法，讓這手牌有機會留到轉牌。現在那條路沒了，反而正好可以拿來詐唬。',
      ],chart:chart('回看翻牌，LJ 面對大盲先下注會跟幾成？',()=>cards(['KdJd','KhJh','QdJd','QhJh'],c=>action(flopLead,c,'C')),
        'K🔷J🔷 約 0.827 組跟進，當中約 0.814 組又選了這筆轉牌下注。K❤️J❤️ 翻牌沒有跟，轉牌自然也不會出現在這個位置。','call')},
      {title:'把會被你擋掉的牌攤開來數',paragraphs:[
        '固定 7❤️。大盲拿 J❤️，就把 LJ 所有含 J❤️ 的下注排除，再數剩下的牌裡有多少 J🔷。交換兩張 J 再算一次。兩次都不可能出現的 J❤️J🔷 自然會被排除。每手牌按它一路打到這裡的比例累加。',
        '留下 J🔷，LJ 就多了好幾手落空的高牌。以 K🔷J🔷 對 J❤️7❤️ 為例，河牌發 J，大盲有兩對。四張 8 都是平分，LJ 能單獨贏的只剩三張 K。',
        '當然，留 J🔷 也會留下 J🔷8🔷 這種已經成順的牌。把這一群含 J🔷 的下注全放回來，逐手發完 44 張河牌，大盲仍有 61.1% 權益。反過來只留含 J❤️ 的那群，大盲有 51.7%。',
        '這幾手方塊高牌夠不夠影響整體？大盲拿 J❤️7❤️，面對 LJ 這一注的權益約 38.32%。先假設對手少打 K🔷J🔷、Q🔷J🔷 和 J🔷T🔷，其他牌都照舊。這三手加起來約 1.62 組，只占下注的 2.6%。',
        '少了這三手，J❤️7❤️ 的權益掉到 37.02%，跟原本拿 J🔷7❤️ 的 37.11% 幾乎一樣了。原來只留下這幾組自己很常贏的牌，就足以拉開前面的權益差。這裡只試算攤牌，跟注後河牌怎麼打，還會影響 EV。',
        '反過來，對手拿 J🔷8🔷，大盲拿 J❤️7❤️，44 張河牌沒有一張能獨贏，連 8🔷 都在對方手上，只能等另外三張 8 平分。把大盲換成 J☘️7❤️，現在九張梅花都能贏，連本來平分的 8☘️ 也算進去。',
      ],chart:chart('換一張 J，LJ 哪一群下注得以保留？',()=>[
        ['留下 J🔷',round(mass(bets(lead,'Jh7h').filter(r=>r.combo.includes('Jd'))))],
        ['留下 J❤️',round(mass(bets(lead,'Jd7h').filter(r=>r.combo.includes('Jh'))))],
      ],'兩邊共有的下注沒畫進來。留下 J🔷 的那一群分量較大，又比較常輸給一對 7，兩個差別對抓詐都有利。',null,' 組'),
        riverStudy:{board:nodes[lead].board,seats:['BB','LJ'],hands:[['Jh7h','Jc7h'],['KdJd','Jd8d','JdTd']],initial:'8c'}},
      {title:'如果翻牌改成大盲過牌跟注呢？',paragraphs:[
        '這次還是 7🔷6☘️5☘️，改由 LJ 打 1.9bb，大盲跟。轉牌發同一張 9☘️，大盲過牌，LJ 同樣打 3.15bb。底池、跟注成本和剩下的籌碼都一樣。',
        '現在要找的是 LJ 會連打兩槍的牌。K❤️J❤️ 在上一手雖然不跟，這次卻能自己先下注。固定 7❤️ 再看只留下一張 J 的差別，含 J🔷 和含 J❤️ 的牌各占 LJ 當下合法下注範圍約 8.1% 和 7.7%，兩群已經相當接近。',
        '跟注的 EV 也幾乎重疊。換了誰先下注，連大盲自己的範圍也變了。先前拿 J❤️ 較好跟的經驗，在這條線上就不太能幫你挑牌了。',
      ],chart:chart('依翻牌先下注的位置，對照大盲跟注比棄牌多賺多少',()=>[lead,cbet].flatMap((id,i)=>
        ['Jh7h','Jd7h'].map(c=>[(i?'LJ':'BB')+' 先打 '+boardText(c.slice(0,2)),callGain(id,c)])),
        '比較兩種花色前，先確認對手是翻牌跟注後留下來的牌，還是自己選擇在轉牌下注。翻牌能拿來下注的牌，未必願意跟同一個價格。',null,'bb')},
    ],
    rule:'轉牌抓詐，先回想對手翻牌用什麼理由留下來。那個理由如果剛好落空，手上的踢腳就可能擋到一整群原本想抓的牌。',
    transfer:'回到大盲先打翻牌那手，換成 J☘️7❤️，轉牌跟注只有三成左右，也可以當成抓詐比較差的組合嗎？',
    resolution:'大盲其餘時間都加注，光加到 16.25bb 就有 68.2%。這張 J 讓河牌多了同花的可能，也排除一些對手已經成花的牌。跟注率降了，繼續打的比例仍然是百分之百。',
  },
  {
    id:'turn-price-seats-seven',title:'面對 BTN 第二槍，為什麼一對 7 比一對 9 好跟？',
    tags:['Chip EV','30bb','SRP','轉牌','HJ','BTN','T7s','J9s','JJ','outs'],
    ...evidence(barrel,'JsJd',late),
    intro:'30bb，HJ 開到 2.1bb，BTN 平跟，兩個盲位棄牌。翻牌 7🔷6☘️5☘️，HJ 過牌，BTN 打 2.2bb，HJ 跟。轉牌發 9☘️，HJ 再過牌，BTN 在 11.1bb 裡下了 3.65bb。',
    question:'你在 HJ，一手是剛中頂對的 J❤️9❤️，另一手是從頂對掉成中對的 T♠️7♠️。如果只能留一手，會怎麼挑？',
    feedback:'先讓 BTN 亮一手兩邊都打不贏的口袋對。既然兩手現在都落後，頂對的優勢暫時用不到。此時值得數的是，河牌發哪幾張你能把整個底池拿走。',
    sections:[
      {title:'把踢腳換掉，看看哪幾手一起跟',paragraphs:[
        '先拿 J❤️9❤️ 跟 K♠️9♠️ 比。頂對碰到對手也有 9，K 踢腳比較有機會贏。跟注相對棄牌，前者約少 0.010bb，後者約多 0.029bb。兩手很接近，跟注率卻差了 70% 以上。',
        '接著把 K 改成 T，再把 9 改成 7。這兩手跟注的 EV 都比棄牌高超過 1bb。少了一張高踢腳，甚至少了頂對的身分，反而不必為這個價格傷腦筋。',
        '共同點是那張 T。桌上已經有 6、7、9，補一張 8 就有 T high 順。要看出這個差別有多大，必須先分清楚河牌讓你成順，和河牌讓全桌都成順。',
      ],chart:chart('HJ 過牌後面對 3.65bb，各跟幾成？',()=>cards(['Jh9h','Ks9s','Ts9s','Ts7s'],c=>action(barrel,c,'C')),
        '先看踢腳相同的最後兩手。T9 和 T7 都幾乎每次都跟注。換成 J9，問題出在少了幾張能獨贏的河牌。','call')},
      {title:'如果對手有 JJ，河牌發 J 是誰補到？',followCombo:'JsJd',paragraphs:[
        'BTN 拿 J♠️J🔷 走到這裡，96.3% 打 3.65bb。對上這一手，J❤️9❤️ 補到 J 雖然有兩對，對手卻有三條。只有兩張 9 能獨贏。四張 8 把桌面湊成 9 高順，雙方都用公共牌，只能平分。',
        '換成 T♠️7♠️。三張 T 補兩對，兩張 7 補三條，四張 8 讓自己多用一張 T，順子比桌面大一級。合計九張能獨贏。平分算一半，44 張河牌裡，J9 相當於贏四張，T7 則能贏九張。',
        '再讓 BTN 拿 J🔷J☘️。8☘️、7☘️、T☘️ 都會給對手同花，T7 的九張 outs 只剩六張。J9 在 8☘️ 也分不到錢，只剩兩張獨贏和三張平分。固定 T♠️7♠️，所有 JJ 合計只占 BTN 這一注約 4.2%，這個例子先用來看懂 outs 怎麼數。',
        'JJ 只占這麼一點，遇到其他牌，8 還有這麼重要嗎？把 BTN 每一手打第二槍的牌都放回去，依照下注的組數加權。每組都發完 44 張河牌，分開算「河牌發 8」和「河牌發其他牌」。已經拿在 BTN 手上的 8 要先扣掉。',
        '只看發 8 的時候，J❤️9❤️ 有 28.8% 權益，T♠️7♠️ 卻有 69.8%。發其他牌，兩手分別是 37.3% 和 37.1%，幾乎一樣。碰上這一整段第二槍，T7 能在攤牌權益上超過頂對，靠的就是河牌那張 8。',
      ],chart:chart('對手一張梅花都沒有，或握有 J☘️，HJ 還有多少權益？',()=>['JsJd','JdJc'].flatMap((other,i)=>
        ['Jh9h','Ts7s'].map(c=>[handClass(c).slice(0,2)+(i?' 對帶花 JJ':' 對無花 JJ'),headsUp(barrel,c,other)])),
        '一張梅花的差別，T7 少三張本來能獨贏的牌，J9 只少半份。遇到聽牌很多的桌面，outs 最好逐張檢查。'),
        riverStudy:{board:nodes[barrel].board,seats:['HJ','BTN'],hands:[['Jh9h','Ts7s'],['JsJd','JdJc']],initial:'8c'}},
      {title:'跟注的人有得補，BTN 的 JJ 還想下嗎？',paragraphs:[
        '換到 BTN。J♠️J🔷 兩張都沒梅花，一旦 HJ 跟注，攤牌權益只剩 49.4%。光看這欄，很容易懷疑這筆錢到底跟誰收。剛才的 T7 會跟注，已經成花的 A☘️K☘️ 也有約四成選擇跟注。',
        '但 HJ 有四分之一直接棄牌。把這一群牌都發完河牌，JJ 平均拿走 82.8%，對手還有 17.2%。讓這些牌現在棄掉，就能收下它們原本有機會分走的部分。',
        '把過牌能拿到的價值、下注後被跟或被加注的後續一起算，這筆下注比過牌多約 0.089bb。至於要打多大，3.65bb 和更小的 2.2bb 只差約 0.005bb，兩個尺寸都能完成一部分保護。',
      ],chart:chart('固定 BTN 的 J♠️J🔷，對 HJ 各種回應有多少攤牌權益？',()=>[
        ['下注前',eq(barrel,'JsJd','total')],['對棄牌',eq(barrel,'JsJd','fold')],
        ['對跟注',eq(barrel,'JsJd','call')],['對加注',eq(barrel,'JsJd','raise')],
      ],'後三列分別只跟那一群牌比。JJ 對棄牌有 82.8% 權益，跟對手有多少比例會棄牌，是兩個不同的數字。')},
      {title:'翻牌都過，輪到 9 出頭了嗎？',paragraphs:[
        '把翻牌改成雙方過牌。轉牌 HJ 再過，BTN 在 6.7bb 裡下 2.2bb，跟剛才一樣約 33% 底池。這次拿 J❤️9❤️，對手連打兩槍的能力已經不重要，該問的是哪些牌願意等到這裡才打第一筆。',
        '例如 BTN 拿 T🔷9🔷，翻牌過牌，轉牌才下這個尺寸的約有 0.30 組。換成剛才連打兩槍的路線，同一手牌只剩不到 0.001 組。碰到這一手，J9 正好用得上較大的踢腳，T7 卻已經落後。這只是一個例子，把所有對手牌加回來，J9 和 T7 的權益排名也因此交換。',
        '兩手這次都幾乎每次都跟注。底池較小，河牌剩下的籌碼更多，雙方走到這裡的組合也都變過。能沿用的是數 outs 的方法，不能直接沿用上一手棄掉頂對的結論。',
        '再用剛才的分法驗算。翻牌雙過後，河牌發 8，J9 有 31.4%，T7 還是有 75.8%。改變答案的是其餘九成多的河牌。這時 J9 有 51.9%，T7 只有 44.7%。這一大批河牌差了 7%，足以把少數發 8 的優勢抵銷掉。',
      ],chart:chart('對 BTN 的整筆下注，HJ 兩手牌的權益如何變化？',()=>[barrel,late].flatMap((id,i)=>
        ['Jh9h','Ts7s'].map(c=>[(i?'延後打 ':'連打 ')+handClass(c).slice(0,2),pct(suitDecision(id,c).equity)])),
        '對連打兩槍的範圍，T7 多約 3%。對 delayed c-bet 的範圍，換成 J9 多約 3%。')},
    ],
    rule:'拿較小的對子，先找一手對方會下的更大對子。踢腳能不能補兩對、能不能拿比公共牌大的順子、哪些 outs 會給對手同花，逐一數過再排防守順序。',
    transfer:'把 T♠️7♠️ 的 T 換成 A，踢腳更大，面對第二槍是不是更穩？',
    resolution:'A♠️7♠️ 有 75.7% 跟注，跟注比棄牌只多約 0.002bb。T♠️7♠️ 則多約 1.16bb。兩手都常跟，真正值得保留的是即使價格或對手範圍稍有變動，仍比較有餘裕的那一手。',
  },
  {
    id:'turn-price-seats-low-card',title:'BTN 的 KT 多一張梅花，怎麼反而不想打小注了？',
    tags:['Chip EV','30bb','3bet','轉牌','HJ','BTN','KTo','半詐唬','全下'],
    ...evidence(quarter,'KsTh',shove),
    intro:'30bb，HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 7🔷6☘️5☘️，HJ 過牌跟了 3.8bb。轉牌 9☘️，底池 22.7bb，兩家剩 19.9bb。HJ 過牌，輪到 BTN 的 K♠️T❤️。',
    question:'要找一手打 25% 底池的詐唬，你會拿這組 KT，還是把 T❤️ 換成有機會補同花的 T☘️？',
    feedback:'先假設對方不想只跟，直接把 19.9bb 推回來。你最捨不得放棄哪一手？這個問題會影響第一筆 5.7bb 要不要打出去。',
    sections:[
      {title:'能免費看一張河牌，哪一手最受惠？',paragraphs:[
        '三組 KT 都能靠一張 8 做出比公共牌大的順子。不過 K♠️T❤️ 對 HJ 過牌範圍只有 13.4% 權益。換成 K♠️T☘️，除了一張 8，還有機會補到同花，權益約翻倍。',
        '如果只看被跟注後有沒有機會反超，帶梅花的牌很適合拿來下注。但 BTN 在後面，這裡過牌就一定可以看河牌。帶梅花的好處，過牌一樣享受得到。',
        'K♠️T❤️ 打 5.7bb 比過牌多約 0.031bb。K♠️T☘️ 打同一筆卻比過牌少約 0.511bb，過牌率高達 99.6%。這手如果簡化成有同花聽牌才繼續打，剛好把兩手用反了。',
      ],chart:chart('固定 HJ 已過牌，BTN 有幾成打 5.7bb？',()=>cards(['KsTh','KsTc','KcTh'],c=>betRate(quarter,c)),
        '同樣少打小注，K♠️T☘️ 幾乎全過，K☘️T❤️ 還有三成多直接推。先把大注的去處查清楚，再判斷是不是想免費看牌。','raise')},
      {title:'下注最想讓哪一手比 K high 好的牌棄掉？',paragraphs:[
        '讓 HJ 拿 A🔷T🔷。對上 K♠️T❤️，兩家都在等 8，河牌發 T 還是 A 踢腳大。K high 要單獨贏，只剩三張 K。四張 8 都平分，算下來 BTN 只有 11.4% 權益。',
        'HJ 卻不知道自己拿到這麼好的對手牌。他要對付的是 BTN 會下注的所有組合。A🔷T🔷 跟注比棄牌少約 0.80bb，幾乎不需要猶豫。換成 A🔷T☘️，跟注比棄牌多約 1.19bb，已經願意跟注。',
        '這裡還能看到一個阻擋上的好處。BTN 如果拿 T☘️，就排除了會跟的 A🔷T☘️，仍然留著會棄的 A🔷T🔷。光看這兩手對手牌，確實支持拿 T☘️ 下注。但這只算了幫忙的部分，還沒計入自己可能放棄多少權益。',
      ],chart:chart('面對 BTN 這一整批小注，HJ 拿 A high 時的棄牌率',()=>cards(['AdTd','AdTc','AhQd','AcQs'],c=>action(quarter,c,'F')),
        '同樣幾乎不棄牌，A🔷T☘️ 約 99.6% 跟注，A☘️Q♠️ 卻直接推回來。BTN 面對這兩手牌，看河牌的代價完全不同。','fold')},
      {title:'這筆小注讓對手棄牌多少贏面？',followCombo:'KsTh',paragraphs:[
        '固定 BTN 拿 K♠️T❤️，把會用到這兩張牌的 HJ 手牌移除，剩下的按走到這裡的比例和回應頻率加總。對手約 26% 棄牌、50% 跟注、24% 全下。',
        '只看棄牌的部分，假如讓雙方直接發完河牌，K high 平均只能拿兩成左右。打完這一注，卻能把整個底池收下。像 A🔷T🔷 這樣的牌，即使河牌發得不錯也很難贏過它，現在能讓它離開特別有價值。',
        '假設只要對手繼續就輸掉整筆下注，拿 5.7bb 搶 22.7bb，要約 20.1% 棄牌才打平。這手超過了，但那只是跟完全放棄相比。過牌仍有約 4.15bb 的 EV，所以這個算式不能單獨證明應該下注。',
      ],chart:chart('K♠️T❤️ 對 HJ 各群手牌，假設直接攤牌能拿回幾成？',()=>[
        ['下注前',eq(quarter,'KsTh','total')],['對棄牌',eq(quarter,'KsTh','fold')],
        ['對跟注',eq(quarter,'KsTh','call')],['對全下',eq(quarter,'KsTh','raise')],
      ],'直接攤牌時，連最肯棄的那一群都占上風。小注的用途之一，就是讓這些有攤牌價值的 A high 先退出。')},
      {title:'都要打光 19.9bb，為什麼跟注全下的價格不一樣？',paragraphs:[
        '若 HJ 在轉牌直接全下，BTN 要跟 19.9bb，跟完底池有 62.5bb。打平需要約 31.8% 權益，K♠️T❤️ 對這批全下牌只有 9.9%，所以 BTN 拿這手每次都棄牌。',
        '如果 HJ 先過牌，BTN 打了 5.7bb 才被推，當下要決定的是再跟注 14.2bb 能不能獲利。最後底池一樣大，但門檻降到 22.7%。對手多看了一次 BTN 的動作，拿來推的牌也換了一批。',
        '對這批過牌全下，K♠️T❤️ 只分到 9.2%。用未四捨五入的權益乘 62.5bb，再扣 14.2bb，補跟比現在棄牌少約 8.47bb。這是把全下範圍攤開後的試算，和第一種情況查到的 BTN 實際跟棄策略分開看。',
        '再拿兩手很少打 5.7bb 的 KT 試算。K♠️T☘️ 只有 0.4% 用這個尺寸，K☘️T❤️ 只有 0.9%。假設都打，逐一扣掉和兩張底牌衝突的組合，讓 HJ 按原本的方式推回來。',
        'K♠️T☘️ 對過牌全下有 20.8% 權益，補跟約虧 1.20bb。K☘️T❤️ 有 23.0%，補跟反而約賺 0.19bb。兩手都有同花聽牌，差別在哪？把手裡的梅花跟 HJ 會拿來推的梅花比一下。',
        'HJ 拿 K❤️Q☘️ 有約 57% 推。K♠️T☘️ 對這手牌只有六張河牌能贏，換成 K☘️T❤️ 就有十三張。可是對上 6❤️6🔷，兩組 KT 都只剩十一張。三張沒有梅花的 8 能成順，另外九張梅花要扣掉 7☘️，那張會讓對手補葫蘆。',
        '能跟注全下，就應該打第一筆嗎？K☘️T❤️ 打 5.7bb 仍比過牌少賺約 0.18bb。補跟有利只說明已經放了 5.7bb 以後該怎麼選，還得回頭和原本過牌就能看到河牌的 EV 比一次。',
      ],chart:chart('兩種全下，分別要多少權益、實際有多少？',()=>{
        const pot=nodes[turn].pot,stack=nodes[shove].pot-pot;
        const final=pot+2*stack,paid=nodes[quarter].pot-pot;
        return [['先推門檻',pct(stack/final)],['對先推',pct(suitDecision(shove,'KsTh').equity)],
          ['再推門檻',pct((stack-paid)/final)],['對再推',eq(quarter,'KsTh','raise')]];
      },'前一筆注會改變被推後要補的價格。決定要不要下第一筆時，仍要把那 5.7bb 算進自己的成本。'),
        riverStudy:{board:nodes[quarter].board,seats:['BTN','HJ'],hands:[['KsTh','KsTc','KcTh'],['AdTd','KhQc','6h6d']],initial:'Qc'}},
    ],
    rule:'在後面挑詐唬，先列出一手對方會棄掉的好牌，再問被加注時要放棄什麼。能擋住跟注的牌，也可能是最值得免費留到河牌的牌。',
    transfer:'如果把梅花放在 K 上，能直接把 K☘️T❤️ 當成全下牌嗎？',
    resolution:'這組約 31% 推、62% 過牌，兩者只差約 0.008bb。BTN 直接推，HJ 就不能再加注，代價是 BTN 一次投入 19.9bb。這裡看得到兩個選項的 EV，單靠這個差距還不足以把全下訂成固定打法。',
  },
  {
    id:'turn-price-seats-king-high',title:'讓 HJ 多棄一倍的牌，BTN 下注卻只比過牌多賺 0.04bb？',
    tags:['Chip EV','30bb','3bet','轉牌','HJ','BTN','K8s','delayed c-bet','詐唬'],
    ...evidence(delayed,'Kd8d',second,aceFlop,aceBet),
    intro:'30bb，HJ 開到 2.1bb，BTN 用 K🔷8🔷 加到 6.3bb，HJ 跟。翻牌 A🔷6♠️2❤️，HJ 過牌。這手有後門方塊，BTN 約三分之二打 1.5bb，三分之一過牌。這次兩條路都走一遍。',
    question:'兩次轉牌都發 9☘️，HJ 都過牌。假如 BTN 打 25% 底池，對手越容易棄牌，下注相對於過牌的優勢就越大嗎？',
    feedback:'先給兩次下注各找一個比較對象。要知道詐唬成功幾次，可以數對手的棄牌。要知道這個動作替自己多賺多少，得找回同一手牌原本過牌能賺的錢。',
    sections:[
      {title:'兩次都下 25% 底池，哪次最容易成功？',followCombo:'Kd8d',paragraphs:[
        '第一手翻牌雙方都過，底池還是 15.1bb，BTN 延後到轉牌才下 3.8bb。第二手翻牌小注被跟，底池變 18.1bb，轉牌的 4.5bb 是第二槍。比例很接近，跟完一邊還有 19.9bb，另一邊剩 17.7bb。',
        '固定手上這兩張方塊，HJ 面對 delayed c-bet，十次快有七次棄牌。連打兩槍，轉牌只能讓他棄三成多。這裡兩次都只數已經走到轉牌過牌的 HJ，第二手沒有把翻牌早就棄牌的牌算回來。',
        '有趣的是 BTN 拿 K🔷8🔷，第二槍反而有八成多選這個價格。延後打的那手，約三成另選 1.5bb，還有 22% 過牌。光看最容易讓對手棄牌的尺寸，會漏掉其他也能獲利的打法。',
      ],chart:chart('固定 K🔷8🔷，BTN 選這個尺寸和 HJ 棄牌的比例',()=>[
        ['延後打',betRate(delayed,'Kd8d')],['連打',betRate(second,'Kd8d')],
        ['對延後打棄',share(delayed,'Kd8d','fold')],['對連打棄',share(second,'Kd8d','fold')],
      ],'前兩列是 BTN 決定打多大，後兩列才是這筆注打出去後會遇到的棄牌。兩種頻率剛好往不同方向走。',['raise','raise','fold','fold'])},
      {title:'看起來一樣的兩手 K high，價值差在哪裡？',paragraphs:[
        '先只看翻牌都過的那一手。HJ 拿 K☘️Q❤️，轉牌有 99.5% 棄牌。換成 K❤️7❤️，也有 98.6% 棄牌。這兩手棄牌都讓 BTN 當下拿下 15.1bb 底池。',
        '假設河牌直接攤牌，碰到 KQ，我們拿 K8 得靠三張 8 才會贏。遇上 K7，輪到對方追三張 7。還有六張讓公共牌配到 6 或 2，雙方都用同一對，加上 A、K、9 三張踢腳，平分底池。',
        '回到有打 1.5bb 的那手，K☘️Q❤️ 在翻牌就全部棄牌，K❤️7❤️ 也幾乎全部棄牌，兩手都沒有跟注。到了轉牌再打，自然不能把它們算成第二槍趕走的牌。',
        '接著把 BTN 換成 Q🔷8🔷，讓 HJ 留著 K❤️7❤️。剛才六張會平分的 6 和 2，現在全都由對手靠 K 踢腳拿走。河牌只剩三張 Q 和三張 8 能讓我們贏。同樣把 K7 趕走，對 Q high 幫助大得多。',
      ],chart:chart('HJ 同樣棄牌，如果讓這兩手看到河牌，K🔷8🔷 能拿幾成？',()=>cards(['KcQh','Kh7h'],c=>headsUp(delayed,'Kd8d',c)),
        '讓 KQ 棄掉，可以直接拿走對方九成多的贏面。讓 K7 棄掉也能省下被反超或平分的風險，但能多拿的部分小得多。'),
        riverStudy:{board:nodes[delayed].board,seats:['BTN','HJ'],hands:[['Kd8d','Qd8d'],['KcQh','Kh7h']],initial:'6d'}},
      {title:'把整群棄牌放回來，結論還一樣嗎？',paragraphs:[
        '對手棄牌的時候，實際上不用開牌。為了比較這些棄牌的價值，可以把每一組按到達權重乘上棄牌率，再假設雙方都不加錢，把河牌發完。跟注的部分也用相同方法另外算。',
        '延後打出去，K8 對會棄的那群有四成左右的攤牌權益。連打兩槍，對會棄的那群只剩一成半。後者每趕走一手牌，平均能拿掉對方更多原有的贏面。',
        '把兩群裡面願意跟注的手牌拿來看，delayed c-bet 被跟反而只剩 4%。先讓一大群比較弱的牌離開，留下來跟的牌，對 K high 就相當不友善。',
        '如果要比較這兩次棄牌省下多少風險，把底池乘上棄牌率，再乘上對手棄牌時原本有的權益。延後打，15.1 × 68.4% × 59.2% 約 6.11bb。連打兩槍，18.1 × 33.04% × 84.89% 約 5.08bb。雖然第一種情況棄牌率高了一倍多，這一項只多約 1bb。',
        '固定翻牌雙過，把 K🔷8🔷 換成 Q🔷8🔷。棄牌率從 68.4% 變成 69.4%，幾乎沒動，但同樣的算法會得到約 8.67bb。差別在於對手棄牌的牌本來更常贏 Q high。這筆數字只估對手棄牌時少分走多少，還沒有算他繼續時我們可能賠多少。',
      ],chart:chart('對 HJ 的棄牌和跟注各自攤牌，K🔷8🔷 的權益',()=>['fold','call'].flatMap((k,j)=>
        [delayed,second].map((id,i)=>[(i?'連打':'延後打')+(j?' 被跟':' 對棄牌'),eq(id,'Kd8d',k)])),
        '這裡分別把各群牌當成全部。40.8% 代表 K8 對 delayed c-bet 所趕走的牌平均能分到多少，不能拿來當成原本就贏的手牌占比。')},
      {title:'過牌可以值多少錢？',paragraphs:[
        '延後打那手，假設 HJ 繼續時我們每次都放棄，單靠對手棄牌拿回的淨值也約有 9.12bb。算法是用棄牌率乘上 15.1bb，再扣掉其餘時候損失的 3.8bb。這樣看起來，下注很賺。',
        '接著把同一手的過牌放回來。原解過牌本來就值約 9.30bb，打了約 9.34bb，差距縮成 0.04bb。過牌後河牌還能再做一次決定，不能只拿現在的攤牌權益乘底池來替代它。',
        '連打的那手，下注雖然比較常被抵抗，卻比過牌多約 0.36bb。這個差額比較能回答當下該不該打。至於翻牌該走哪條路，還要算翻牌投入、立刻收池和被加注的結果，不能拿兩桌轉牌的數字倒推。',
      ],chart:chart('同一條線內，對照 K🔷8🔷 過牌和下注的 EV',()=>[delayed,second].flatMap((id,i)=>{
        const {from,index:k}=replyLine(id,nodes),{ev}=suitDecision(from,'Kd8d');
        const label=i?'連打':'延後';
        return [[label+' 過牌',round(ev[index(from,'X')])],[label+' 下注',round(ev[k])]];
      }),'先在各自的底池內相減。過牌價值高的那一手，即使一注趕走近七成對手牌，留給下注再多賺的空間仍然有限。',null,'bb')},
    ],
    rule:'一手牌有攤牌價值，先舉出一手會棄掉但比你大的牌，再舉一手會棄掉卻比你小的牌。看清兩群的分量，才知道自己為什麼要花這筆錢。',
    transfer:'同樣延後打 3.8bb，把 K🔷 降成 Q🔷，對手棄牌率只多 1% 左右，值得換牌來詐唬嗎？',
    resolution:'Q🔷8🔷 對棄牌的攤牌權益從 K8 的 40.8% 降到 17.2%，連 K❤️7❤️ 現在都領先你。下注比過牌多約 0.19bb。能讓原本很難贏的牌棄掉，對這手 Q high 更有幫助。',
  },
  {
    id:'turn-price-seats-club-rank',title:'同樣是 KJ 同花聽牌，梅花在 K 還是 J，能差到一手跟、一手棄牌嗎？',
    tags:['Chip EV','80bb','4bet','轉牌','CO','BTN','KJo','QQ','同花聽牌'],
    ...evidence(co,'QsQc',coLate),
    intro:'80bb，CO 開到 2.3bb，BTN 加到 8bb，CO 再加到 21bb，BTN 跟。翻牌 7🔷6☘️5☘️，CO 打 11.1bb 被跟。轉牌 9☘️，底池 66.7bb，雙方剩 47.9bb。CO 過牌，BTN 打 16.7bb。',
    question:'CO 一手 K☘️J🔷，一手 K🔷J☘️，都只有 K high。河牌來第四張梅花，兩手都能做成同花，還有必要分開學嗎？',
    feedback:'先找一張比 J 大、比 K 小的梅花。對方拿著 Q☘️ 的時候，河牌補花正好讓一手拿下底池，另一手卻可能再跟注一筆、輸給更大的同花。',
    sections:[
      {title:'先看跟注划不划算',paragraphs:[
        '跟 16.7bb，跟完底池 100.1bb。假如河牌不用再跟注，打平只需要 16.7% 左右。CO 拿 K☘️J🔷 對 BTN 這一注有 20.1% 權益，拿 K🔷J☘️ 也有 18.2%，看起來都夠。',
        '跟完還剩 31.2bb。河牌真發梅花，對手還可以用更大的花下注。河牌發其他花色，K high 也可能被迫放棄原本平分甚至領先的牌。這才是需要回頭查跟注 EV 的地方。',
        'K☘️J🔷 有 98.5% 跟注。K🔷J☘️ 剛好也有 98.5%，選的卻是棄牌。把兩手拿去跟注，對照各自在這裡直接棄牌的結果，相差約 2.39bb。',
      ],chart:chart('CO 跟 16.7bb，比現在棄牌多拿多少？',()=>cards(['KcJd','KdJc'],c=>callGain(co,c)),
        '兩手攤牌權益差不到 2%。真正跟進去，補到花能向哪些較弱牌拿價值、會不會再跟注一筆、輸給更大的同花，都會影響跟注的價值。',null,'bb')},
      {title:'看到一張梅花，誰在等，誰在怕？',paragraphs:[
        '先讓 BTN 拿 Q♠️Q☘️。CO 拿 K☘️J🔷，雙方底牌和公共牌亮完，未知的梅花還有八張，全都能贏。三張 K 也能反超，另外三張不是梅花的 8 會平分。44 張裡相當於贏 12.5 張。',
        'CO 換成 K🔷J☘️，八張梅花全讓對方贏。三張剩下的 K 裡，K☘️ 也會送給對方同花。只剩兩張 K 能贏，三張 8 能平分。K high 同花聽牌縮成相當於 3.5 張 outs。',
        '如果 BTN 改拿 A♠️A☘️，兩組 KJ 都只剩三張平分的 8。這時候把 J☘️ 升成 K☘️ 毫無幫助。能把兩手差距拉大的，是介於兩張聽牌之間的那張 Q☘️。',
        '接著把 BTN 每一手下注都算進來。每組牌依照打出 16.7bb 的分量加權，扣掉已經用在兩家底牌裡的梅花。河牌真的發梅花，K☘️J🔷 平均有約 68.0% 權益，K🔷J☘️ 則有 58.5%。河牌沒發梅花，兩手都只剩約 8.6%。',
        '再做一次比較，這次把所有帶 Q☘️ 的下注拿掉，其他牌不動。K☘️J🔷 對剩下的牌有 19.6%，K🔷J☘️ 有 18.7%。原本差快 2%，現在大約剩一半。那張夾在中間的梅花確實重要，另外還得算各自拿走了哪些 K 和 J。',
      ],chart:chart('固定對手的口袋對，交換 CO 的梅花位置',()=>['QsQc','AsAc'].flatMap((other,i)=>
        ['KcJd','KdJc'].map(c=>[boardText(c.includes('Kc')?'Kc':'Jc')+' 對 '+(i?'AA':'QQ'),headsUp(co,c,other)])),
        '對手有 Q☘️ 時，一次翻轉八張補花和一張中 K 的結果。對手有 A☘️ 時，這九張對兩手都沒用。'),
        riverStudy:{board:nodes[co].board,seats:['CO','BTN'],hands:[['KcJd','KdJc'],['QsQc','AsAc']],initial:'7c'}},
      {title:'BTN 的 QQ 願意讓這些聽牌跟注嗎？',followCombo:'QsQc',paragraphs:[
        '回頭查 BTN 這一注有沒有 Q♠️Q☘️。拿它走到這裡，99.6% 打 16.7bb。固定這手 QQ 排除衝突牌，被跟還有 60.4% 權益。比較麻煩的是 CO 約有 43% 直接推回來。',
        '把翻牌改成雙方過牌，轉牌 CO 一樣過，BTN 在 44.5bb 裡打 11.1bb。比例還是 25% 底池，CO 卻可以只加到 33.1bb，也能直接推。兩種加注合起來才約 17%，多數繼續打的牌都用跟注。',
        '翻牌有打過的那手，轉牌下注前只剩約 70% 底池的籌碼，CO 的加注選項只剩全下。BTN 的 QQ 對這群推回來的牌有 40.6% 權益，跟注 31.2bb 爭取 162.5bb 底池，只要 19.2% 就打平。這裡即使常被推，也有足夠的牌力應付。',
      ],chart:chart('BTN 固定 Q♠️Q☘️，對手怎麼回應 25% 底池？',()=>[coLate,co].flatMap((id,i)=>
        ['call','raise'].map((k,j)=>[(i?'有打':'雙過')+(j?' 加注':' 跟注'),share(id,'QsQc',k)])),
        '前兩列是在翻牌雙過後，後兩列是翻牌 CO 下注被跟。雙方到達範圍、剩餘籌碼和可選尺寸都變過，不能把全部差距歸給底池大小。',['call','raise','call','jam'])},
      {title:'只換掉另一張牌，剛才的結論還在嗎？',paragraphs:[
        '先把 K☘️J🔷 改成 K☘️J❤️。大梅花還在，但 J🔷J☘️ 又能出現在 BTN 手上。這組 JJ 約有 0.35 組會打 16.7bb。再把 K🔷J☘️ 改成 K♠️J☘️，放回去的則有約 0.31 組 K🔷K☘️。',
        '原先一手跟注、一手棄牌，換掉另一張牌，兩手竟然都以直接全下為主。這只是各舉一組被放回來的牌，還有其他組合也同時進出，光靠這兩組不能解釋整個推牌頻率。',
        '再看 EV。K♠️J☘️ 跟注和全下只差約 0.003bb。K☘️J❤️ 雖然常推，跟注在這份解裡還高約 0.13bb。頻率和 EV 排名不一致可能受到求解收斂影響，沒有必要硬替這個排序找理由。',
      ],chart:chart('同一筆 16.7bb，四種 KJ 分別有多少全下？',()=>cards(['KcJd','KdJc','KcJh','KsJc'],c=>action(co,c,'RAI')),
        '兩手帶 K☘️ 的牌跟注都比棄牌好，卻未必都拿來跟。把跟棄分界查完，再去看有沒有加注的空間。','jam')},
    ],
    rule:'評估單張同花聽牌，先找對手常有、點數恰好夾在兩張聽牌中間的那張花。算完補到以後贏不贏，再看手上另一張牌擋住哪些下注。',
    transfer:'如果把 Q♠️Q☘️ 這個例子直接當成整批下注，會高估多少差別？',
    resolution:'兩種 KJ 對這組 QQ 的權益相差約 20 個百分點。實際排除手牌後，所有帶 Q☘️ 的牌也只各占 BTN 這一注約 5%。算進 BTN 所有下注的牌後，兩手的權益差距就不到 2 個百分點。還要看河牌有哪些牌能跟第二注。',
  },
  {
    id:'turn-price-seats-jacks',title:'同樣只打十分之一池，小盲的 JJ 什麼時候從棄牌變成全下？',
    tags:['Chip EV','80bb','4bet','轉牌','LJ','SB','JJ','KK','小注'],
    ...evidence(low,'KhKd',high,'f80-lj-sb-Ad6s2h-X','f80-lj-sb-7d6c5c-X'),
    intro:'80bb，LJ 開到 2.3bb，小盲加到 10.3bb，LJ 再加到 22bb，小盲跟。翻牌兩家都過，轉牌 9☘️，小盲又過牌，LJ 在 46bb 裡下了 4.6bb。你在小盲拿 J♠️J❤️。',
    question:'翻牌如果是 A🔷6♠️2❤️，桌面很乾淨，跟注小注看看河牌應該還好。換成 7🔷6☘️5☘️，一張 8 成順、兩張梅花成花，反而敢把底池造大嗎？',
    feedback:'試著替 LJ 挑幾手翻牌願意過牌、轉牌才打的 4bet 手牌。AK 在第一桌已經有頂對，在第二桌卻可能連一對都沒有。桌面容易湊出哪些牌，還得配合兩家翻前帶進來的牌看。',
    sections:[
      {title:'看起來很便宜，能不能兩桌都跟？',paragraphs:[
        '跟 4.6bb，跟完底池有 55.2bb。只看這次價格，攤牌有 8.3% 權益就夠了。J♠️J❤️ 在 A high 桌面對上這筆小注有 17.3%，在三張梅花那桌有 47.9%。',
        '但跟完兩家還有 53.4bb，接近整個底池。小盲河牌得先說話，LJ 還有機會選擇哪些牌再打一次。假如河牌拿不到原本那一份，眼前的便宜就不一定占得到。',
        '查兩個決定各自的 EV。A high 桌 J♠️J❤️ 約 95% 棄牌，跟注比棄牌少 0.62bb。三梅花桌卻約 99% 跟注，兩桌翻前行動完全相同，差別是從哪裡來的？',
      ],chart:chart('小盲拿 J♠️J❤️，跟 4.6bb 比棄牌多賺多少？',()=>[
        ['A high 桌',callGain(high,'JsJh')],['三梅花桌',callGain(low,'JsJh')],
      ],'河牌若不用再跟注，兩桌的 JJ 都可以跟。現在只有一桌值得跟，先看看對面拿哪些牌打這麼小。',null,'bb')},
      {title:'小注裡的 AA、KK 和兩張高牌各占多少？',paragraphs:[
        '翻牌小盲過牌後，LJ 在 A high 桌只有約 9% 過牌，在低連張桌約 33%。兩次都看到過牌，代表的範圍已經很不同。現在還要再挑出轉牌拿來打 4.6bb 的部分。',
        '固定小盲的 J♠️J❤️，移除用到這兩張牌的組合。LJ 剩下的牌按到達這筆下注的比重相加，A high 桌約 0.51 組，三梅花桌約 1.19 組。即使一手牌很少走到這裡，也要把它的那一小部分算進去。',
        '拿三梅花那桌的 AK 來看。LJ 用 A🔷K🔷 打小注的有約 0.093 組，A☘️K☘️ 約 0.091 組。兩手幾乎一樣常出現，J♠️J❤️ 對前者卻有 34 張河牌能獨贏，四張 8 能平分，對後者連平分的機會都沒有。',
        '第一桌 AA 和 KK 就占了近六成。JJ 碰上前者，河牌中 J 也輸。碰上後者，只有兩張 J 能贏。第二桌則光 AK 和 AQ 就占四成多，多數還沒中對，JJ 已經有機會在河牌沒補到時贏下底池。',
        '真的把這批 AK、AQ 拆開，已經成花的占 LJ 小注約 7.7%，其餘約 36.0% 都還沒成對。JJ 對沒成花的這群有 76.7% 權益。假設把它們全抽掉，對剩餘下注的權益就從 47.9% 降到 31.7%。想判斷對手小注裡有多少弱牌，先數沒成花的那一批。',
      ],chart:chart('固定 J♠️J❤️，LJ 的 4.6bb 裡有哪些翻前大牌？',()=>[['AA','KK'],['AKs','AKo','AQs','AQo']].flatMap((keys,i)=>
        [high,low].map((id,j)=>{
          const rows=bets(id,'JsJh');
          return [(j?'三梅花 ':'A high ')+(i?'AK、AQ':'AA、KK'),pct(mass(rows.filter(r=>keys.includes(r.key)))/mass(rows))];
        })),
        'AK、AQ 包含同花和不同花。三梅花桌上 A☘️K☘️ 已經成花，仍在這一欄。要數真的還落後 JJ 的牌，這種組合得另外扣掉。',null,'%',2)},
      {title:'如果你在 LJ 拿 KK，小注想向哪些牌拿價值？',followCombo:'KhKd',paragraphs:[
        '先固定 K❤️K🔷。在 A high 桌，小盲連 J♠️J❤️ 都不太跟注。再往上找 Q♠️Q❤️，棄牌率還有約 61%，跟注和棄牌只差約 0.008bb。真的跟了以後，KK 對這批跟注牌只剩 47.3% 權益。',
        '轉到三梅花桌，小盲不只願意用沒梅花的 JJ 跟。連 A❤️K♠️ 這樣沒有一對、沒有梅花的牌也有 98.9% 跟注。這手 AK 河牌就算中 K，也追不過 LJ 的三條。',
        '被跟後，K❤️K🔷 還有約 73% 權益。這裡可以更清楚看出小注想收哪些牌的錢。不過小盲加注也增加到三成多，KK 仍有約 46% 過牌，會不會被反加同樣得考慮。',
      ],chart:chart('固定 LJ 的 K❤️K🔷，小盲怎麼回應 4.6bb？',()=>['fold','call'].flatMap((k,i)=>
        [high,low].map((id,j)=>[(j?'三梅花':'A high')+(i?' 跟':' 棄'),share(id,'KhKd',k)])),
        '這次固定了 KK，分母是剩下所有合法的小盲手牌。後兩列增加的跟注，正好包括前一節在 A high 桌不太肯跟注的 JJ。',['fold','fold','call','call'])},
      {title:'小盲的 J 放一張梅花，反加多了什麼保障？',paragraphs:[
        '三梅花桌把 J♠️J❤️ 換成 J❤️J☘️。面對 K❤️K🔷，原本只有兩張 J 能贏，四張 8 平分。多了 J☘️，兩張 J 還在，另有九張梅花都能贏。當中 8☘️ 原本只能平分，這次能自己拿走。',
        '再把對方換成 K❤️K☘️。這次梅花都讓對手贏，有 J☘️ 只多一張能補三條的 J，因為手上沒有 J☘️ 的時候，河牌發它剛好讓對手成花。把對手跟自己各換一次，就能看出拿 J☘️ 打大底池還怕哪些牌。',
        '看完整份解，小盲拿 J❤️J☘️ 有 37.5% 加到 22.8bb、56.1% 直接推 58bb。推比跟多約 0.28bb。拿掉梅花換成 J♠️J❤️，推卻比跟少約 2.35bb。就算看不到 LJ 跟注全下的明細，這兩手加注的代價已經很不一樣。',
      ],chart:chart('同是 JJ 碰上 KK，梅花在哪一邊？',()=>['KhKd','KhKc'].flatMap((other,i)=>
        ['JsJh','JhJc'].map((c,j)=>[(j?'有 J☘️':'無 J☘️')+(i?' 對 K☘️':' 對無花'),headsUp(low,c,other)])),
        '前兩列是對沒有梅花的 KK，後兩列是對帶 K☘️ 的 KK。拿到 J☘️ 也會移除對手所有帶 J☘️ 的牌，這兩組 KK 只用來看河牌怎麼影響輸贏。'),
        riverStudy:{board:nodes[low].board,seats:['SB','LJ'],hands:[['JsJh','JhJc'],['KhKd','KhKc','AdKd','AcKc']],initial:'8c'}},
    ],
    rule:'翻前打到 4bet，先看幾組常見大牌在這個桌面落在哪一層。能列出幾手比你小、還會跟注的牌，再決定要不要把一筆小注打成大底池。',
    transfer:'三梅花桌如果小盲拿到更大的 Q♠️Q☘️，也該像 J❤️J☘️ 一樣常推嗎？',
    resolution:'Q♠️Q☘️ 約 71% 加到 22.8bb，直接推只有 0.4%。這裡加到 22.8bb 比跟注多約 0.04bb，推反而少約 0.18bb。有大梅花可以支持加注，不代表要選最大的尺寸。',
  },
];
