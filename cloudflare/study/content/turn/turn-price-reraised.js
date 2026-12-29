import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {planReplay} from '../../replay-motion.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {answers} from './turn-responses.js';

// Compare BB vs BTN after both put in 4.5bb on the flop. The first
// contrast fixes the turn and price but reverses the flop bettor.
const aceBet='c30-BB3-Ad6s2h-B-C-9c-X-vs-R2p7',aceCheck='c30-BB3-Ad6s2h9c-X-vs-R2p7';
const lowBet='c30-BB3-7d6c5c-B-C-9c-X-vs-R2p7',lowCheck='c30-BB3-7d6c5c9c-X-vs-R2p7';
const small='hj3-Ad6s2h-X-vs-R1p5-C-9c-X-vs-R4p5';
const club='hj3-7d6c5c-X-vs-R3p8-C-9c-X-vs-R5p7';
const bbJam='c30-BB3-7d6c5c-B-C-9c-vs-RAI',hjJam='hj3-7d6c5c-X-vs-R3p8-C-9c-vs-RAI';
const prior=id=>nodes[id].parent;
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const round=(x,d=2)=>+x.toFixed(d);
const pct=(x,d=1)=>round(x*100,d);
const rate=(id,c,code)=>pct(suitDecision(id,c).freq[index(id,code)]);
const faces=(cards,read)=>cards.map(c=>[boardText(c),read(c)]);
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const share=(rows,match)=>pct(mass(rows.filter(match))/mass(rows));
const flopBettor=(check,bet,what,read)=>[
  ['BTN 打'+what,read(check)],['BB 打'+what,read(bet)],
];

function lesson(id,combo,...others){
  const nodeIds=[id,...others].flatMap(k=>[prior(k),k]);
  return {nodeIds,spectrum:prior(id),focus:handClass(combo),replyStudy:{id,combo}};
}

function gain(id,c,code,alternative){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,code)]-ev[index(id,alternative)],3);
}

// Fix the bettor's cards first. Rarely checked hands below the display
// cutoff still contribute when the opponent raises after checking.
function shovedOver(id,c){
  const jam=index(id,'RAI');
  return answers(id,c).map(r=>({key:handClass(r.combo),reach:r.reach*r.freq[jam]}));
}

// The caller already put in the small bet. Only the remaining chips
// are at stake. Use the all-in response alone, never pooled raises.
function callGain(id,c){
  const {hero,actions}=replyEquity(id,c);
  const bet=nodes[id].pot-nodes[prior(id)].pot;
  const {seats,pot}=planReplay(nodes[prior(id)]).steps.at(-1);
  const stack=seats.find(s=>s.name===hero).behind;
  return round(actions.find(a=>a.code==='RAI').equity*(pot+2*stack)-(stack-bet));
}

// Now hold BTN's cards fixed. The shove has already happened, so the
// bettor's reach in this child includes the probability of shoving.
function facing(id,c){
  const [button,shover]=jointDeal(id);
  return {equity:button.rows.find(r=>r.combo===c).equity,range:legalReplies(c,shover.rows)};
}

function shoveParts(id,c){
  const {fold,call}=replyEquity(id,c);
  const pot=nodes[prior(id)].pot,bet=nodes[id].pot-pot;
  return [round(fold.share*pot),round(call.share*((pot+2*bet)*call.equity-bet))];
}

function riverWins(aces){
  const calls=['Ts9s','Qs9s','ThTd'];
  const rates=showdownRates(nodes[bbJam].board,aces,calls);
  return calls.map((c,i)=>[boardText(c),round(44*(1-rates[i]))]);
}

export const turnPriceReraised=[
  {
    id:'turn-price-reraised-queens',title:'A 高牌面拿 QQ 打小注，遇到全下要先看翻牌是誰打的',
    tags:['Chip EV','30bb','3bet','BTN','BB','轉牌','過牌加注','QQ'],
    ...lesson(aceBet,'QsQc',aceCheck),
    focusByNode:{[aceBet]:'KK',[aceCheck]:'KK'},
    holding:'QsQc',
    intro:'30bb。BTN 拿 Q♠️Q☘️ 開到 2.1bb，大盲加到 8.2bb，BTN 跟。翻牌 A🔷6♠️2❤️，一家打 4.5bb，另一家跟。轉牌 9☘️，大盲過牌。BTN 在 26.9bb 裡打了 2.7bb，大盲突然把剩下的 17.3bb 全推進來。',
    question:'如果只記得翻牌兩家各放了多少錢，會少掉哪個決定跟棄的線索？',
    feedback:'把翻牌補回去。大盲先打、BTN 跟的那桌，QQ 對全下範圍還有七成勝率。大盲先過，等 BTN 下注才跟的那桌，同一手 QQ 卻只剩兩成多。先從比較常遇到的大盲先打看起。',
    sections:[
      {title:'大盲轉牌過牌，留下比較多 JJ 還是 KK？',paragraphs:[
        '翻前大盲拿 KK 都會加到 8.2bb，JJ 約三分之一走這條路，其他直接推。翻牌再看兩個例子，K♠️K☘️ 有 96.4% 打 4.5bb，J🔷J☘️ 只有 55.4%。照這個速度篩下去，KK 應該比 JJ 常見。',
        '可是 BTN 跟完，9☘️ 一發，大盲拿 K♠️K☘️ 有 97% 繼續打 6.7bb。現在我們看到的是過牌，這手 KK 只剩一點點。反過來看，J🔷J☘️ 有一半以上會停下來。',
        '把每種花色都算進來，走到大盲過牌這一步，KK 只剩約 0.22 組，JJ 反而有 0.69 組。一開始每種組合都算一組，之後每經過一個決定，就乘上大盲拿它走這條路的比例。',
      ],chart:chart('大盲翻牌先打，轉牌過牌的頻率',()=>faces(['JdJc','KsKc','AsAc'],c=>rate(prior(prior(aceBet)),c,'X')),
        'A♠️A☘️ 也會過近一半。看到大盲過牌，可以先把一大批 KK 扣掉，卻還不能把暗三條一起扣掉。','call')},
      {title:'小注打出去，最強的牌有沒有急著加注？',paragraphs:[
        '換到大盲這邊。拿 K♠️5🔷 只有 K high，剩一張河牌也湊不成順，大盲幾乎每次都棄牌。換成 9❤️8❤️，剛中了一對 9，只要跟 2.7bb 就能看河牌，大盲每次都跟注。',
        'A♠️A☘️ 更有意思。手上拿走兩張 A，BTN 能拿頂對跟注的機會就少了很多。這時讓 BTN 有機會在河牌再下注，能繼續向一些現在不願意跟注全下的牌拿價值。這手暗三條幾乎都跟。',
        'J🔷J☘️ 卻幾乎都推。大盲看不到 BTN 的 QQ，得考慮整批打小注的牌。推可以逼兩張高牌放棄反超機會，也會碰到比自己好的牌。這手牌跟和推的 EV 只差約 0.01bb，不宜把推當成唯一合理的選擇。',
      ],chart:chart('面對 BTN 的 2.7bb，各取一個常用動作',()=>[
        ['K♠️5🔷 棄',rate(aceBet,'Ks5d','F')],['9❤️8❤️ 跟',rate(aceBet,'9h8h','C')],
        ['A♠️A☘️ 跟',rate(aceBet,'AsAc','C')],['J🔷J☘️ 推',rate(aceBet,'JdJc','RAI')],
      ],'AA 留在跟注裡，JJ 卻進了全下。拿 QQ 的人可能更喜歡看到對方推，這在只看加注大小時很難想像。',['fold','call','call','jam'])},
      {title:'換成 BTN 在翻牌下注，轉牌還常被推嗎？',followCombo:'QsQc',paragraphs:[
        '第二桌大盲翻牌先過。這張牌面大盲整體只有約 1.1% 會這樣做，是很少見的打法。BTN 拿 Q♠️Q☘️ 也只約一成會打 4.5bb。大盲跟，轉牌再過，BTN 依然可以打 2.7bb。',
        '現在固定 BTN 的兩張 Q，先排除大盲拿不到的牌。大盲翻牌過牌跟注那桌，這次很少棄牌，約八成都跟。兩桌看起來分得很開，唯獨遇到全下的機會只差不到 1%。',
      ],chart:chart('按翻牌下注者分組，轉牌大盲怎麼回應 QQ？',()=>['fold','raise'].flatMap((k,i)=>
        flopBettor(aceCheck,aceBet,i?'・推':'・棄',id=>pct(replyEquity(id,'QsQc')[k].share))),
        '在少見那桌，若只保留到達比例至少 0.5% 的底牌，大盲的範圍按組合數加權後只剩 48.5%。圖中把所有正權重組合都算回來。',['fold','fold','jam','jam'])},
      {title:'兩桌都約八次推一次，推的到底是哪些牌？',paragraphs:[
        '把大盲真的推下去的牌集中起來。每組牌原本有多少分量，還要乘上它的全下率。最後才除以全部直接推組合，這樣得到的才是面對全下以後，撞到 JJ 或 KK 的機會。',
        '在大盲先打那桌，光 JJ 就占了將近四成。換到大盲過牌跟注那桌，J🔷J☘️ 翻牌只有 0.9% 會先過。後面再經過跟注、過牌、全下，整批 JJ 在全下裡已經不到 1%。',
        'KK 的占比則往另一個方向走。大盲翻牌過牌跟注以後，K♠️K☘️ 在轉牌約九成會再過牌。假如大盲翻牌主動打 4.5bb，這手 KK 到轉牌卻有 97% 繼續打 6.7bb。翻牌改成過牌跟注，就有更多 KK 能在轉牌過牌後全下。',
        '先固定大盲先打翻牌。大盲拿 J🔷J☘️ 推，Q♠️Q☘️ 有 42 張河牌能贏。換成 K♠️K☘️，馬上反過來，只剩兩張 Q 能贏。碰到 A♠️A☘️ 更麻煩，河牌就算來 Q，我們的三條還是比較小。',
        '不過，整個差距都能用 JJ 解釋嗎？假設大盲翻牌先下注那桌，轉牌從全下移走全部 JJ，其他牌照舊。QQ 的權益從 70.5% 降到 54.6%，還是遠高於另一桌。再去數大盲全下裡帶 A 的牌，翻牌先下注那桌只占 13.8%，翻牌過牌跟注那桌卻占了 47.9%。',
        '所以看到對手拿 JJ 只跟小注，不用急著把自己的 QQ 也改成棄牌。還要看他平常拿頂對、兩對和暗三條怎麼打。有多少會在轉牌過牌，以及過牌後有幾手會全下反擊？',
      ],chart:chart('大盲全下後，JJ 和 KK 各占幾成？',()=>['JJ','KK'].flatMap(hand=>
        flopBettor(aceCheck,aceBet,'・'+hand,id=>share(shovedOver(id,'QsQc'),r=>r.key===hand))),
        '大盲翻牌先打，轉牌過牌後全下的牌裡還有不少輸給 QQ 的 JJ。翻牌改成過牌跟注，再看到轉牌過牌全下，就要重算 JJ 和 KK 各剩幾組。'),
        riverStudy:{board:nodes[aceBet].board,seats:['BTN','BB'],hands:[['QsQc','QhQd'],['JdJc','KsKc','AsAc']],initial:'Js'}},
      {title:'底池賠率沒變，跟注的價值差了多少？',paragraphs:[
        'BTN 已經打了 2.7bb，還要補 14.6bb。兩家都放完，底池是 61.5bb。14.6 除以 61.5 約 23.7%，這是跟注剛好打平所需的攤牌權益。',
        '每組對手牌都還有 44 張合法河牌可以發，平手各分一半。算完整批全下，翻牌 BTN 打的那桌，QQ 有 22.4%。換成大盲打的那桌，QQ 有 70.5%。乘上 61.5bb，再扣掉現在要補的金額，就知道跟注比棄牌多多少。',
      ],chart:chart('Q♠️Q☘️ 跟注全下相對於棄牌的 EV',()=>flopBettor(aceCheck,aceBet,'',id=>callGain(id,'QsQc')),
        '前一桌只差約 1.3% 就能跟。後一桌即使讀牌有些誤差，跟注仍有很大空間。兩個判斷需要的把握程度不同。',null,'bb')},
    ],
    transfer:'實戰遇到習慣拿 JJ 過牌跟注的大盲，先想這會改變哪一群牌的組成。',
    resolution:'從全下裡移走能贏的 JJ，留下的全下會更難跟。若他連翻牌的過牌範圍也比這裡寬很多，就要從那一步重新估，尤其別直接套用那條只占 1.1% 的路線。',
    rule:'先找出上一街誰投入了多少籌碼，再找出這一街哪些強牌先下注離開。最後才用剩下的全下範圍算跟注。',
  },
  {
    id:'turn-price-reraised-diamonds',title:'後門方塊沒來，K high 怎麼靠十分之一池讓 A high 棄牌？',
    tags:['Chip EV','30bb','3bet','BTN','BB','轉牌','後門花','小注'],
    ...lesson(lowBet,'KdJd',lowCheck),
    focusByNode:{[lowBet]:'AKs',[lowCheck]:'AKs'},
    holding:'KdJd',
    intro:'BTN 拿 K🔷J🔷，翻牌 7🔷6☘️5☘️，跟了大盲的 25% 底池。轉牌 9☘️，大盲過牌。後門方塊沒了，手上只剩 K high。就算河牌來 8，也只是讓公共牌自己成順。',
    question:'這手牌在 26.9bb 裡打 2.7bb，有哪些現在贏它的牌願意棄牌？',
    feedback:'A♠️K♠️ 和 A❤️Q❤️ 都在名單裡。不過只要把翻牌下注的人換成 BTN，這兩手 A 高幾乎就都留下來了。從 KJ 剛到翻牌的時候看，會比較容易理解兩桌的差別。',
    sections:[
      {title:'到了轉牌，哪些同花 KJ 還在？',paragraphs:[
        '有效籌碼 30bb。BTN 開到 2.1bb，大盲加到 8.2bb，BTN 的同花 KJ 約 97% 跟注。翻牌底池 17.9bb，大盲打 4.5bb。這時同花 KJ 裡有現成的梅花聽牌，也有一手可以靠連續兩張方塊成花。',
        'K❤️J❤️ 在翻牌看不到一張紅心，發完兩張也湊不夠五張，直接棄牌。K🔷J🔷 還能保留後門，四次約有三次跟。等到 9☘️ 出來，後門方塊已經沒了，但這批錯過的牌已經進了轉牌範圍。',
        '換成大盲翻牌過牌，K🔷J🔷 約九成過牌，只有 6.4% 打 4.5bb。兩桌都能找到 K🔷J🔷，走大盲先打那桌卻常見得多。這會連帶改變大盲拿 A high 時，覺得 BTN 有多少沒中的牌。',
      ],chart:chart('大盲先打 4.5bb，BTN 的翻牌跟注率',()=>faces(['KdJd','KhJh','KcJc'],c=>rate('c30-BB3-7d6c5c-B',c,'C')),
        '9☘️ 讓一手成了 K high 同花，一手留在 K high。這兩手翻牌都常跟注，轉牌能耐受的反擊卻差很多。','call')},
      {title:'一樣花 2.7bb 看河牌，為什麼 A 高一桌跟一桌棄？',paragraphs:[
        '兩桌轉牌都是大盲過牌，BTN 打 2.7bb。先坐到大盲的位置拿 A♠️K♠️。此時只知道對手打了這個尺寸，不能假定他剛好是那手沒中的 KJ。',
        '排除自己手上的 A♠️ 和 K♠️。翻牌 BTN 先打那桌，他打轉牌小注的牌裡，約 27% 還沒成對、沒順也沒花。換成大盲先打那桌，只剩約 21%。單獨一手 K🔷J🔷 比較常見，全部能被 A high 壓住的散牌加起來反而比較少。',
        '假設不再下注，A♠️K♠️ 的攤牌權益約從 24.3% 變成 21.6%。跟這筆錢還可能在河牌面對第二筆。大盲翻牌先下注那桌，轉牌跟注相對棄牌只差 0.006bb，跟棄已經非常接近。看到高棄牌率，不能解讀成跟注成本很大。',
      ],chart:chart('依翻牌下注者區分，大盲在轉牌棄掉 A 高的頻率',()=>['AsKs','AhQh'].flatMap(c=>
        flopBettor(lowCheck,lowBet,'・'+c[0]+c[2],id=>rate(id,c,'F'))),
        '圖中的 AK 是 A♠️K♠️，AQ 是 A❤️Q❤️。兩手都沒梅花，河牌即使再發梅花，自己也成不了同花。直接套用到有 A☘️ 的組合會漏掉這條出路。','fold')},
      {title:'回到 K🔷J🔷，省下的那些跟注去了哪裡？',followCombo:'KdJd',paragraphs:[
        '現在才把 K🔷 和 J🔷 從大盲能拿的牌裡拿掉。翻牌由大盲先打，現在大盲約 37.5% 棄牌，跟注只剩 29.5%。連原本有攤牌價值的 A high 也會放棄，這才讓一手 K high 有機會直接拿下底池。',
        '翻牌換 BTN 先打，大盲這次還會跟 53.5%。像 T♠️9♠️，翻牌過牌跟注，轉牌剛好中頂對，約 99% 會再跟。打到這些牌上面，K🔷J🔷 很難指望對手現在放棄。',
        '把最想打掉的高牌分出來。固定 BTN 拿 K🔷J🔷，大盲翻牌先下注那桌，轉牌約 3.99 組棄牌中，沒有梅花的 AK、AQ 就有 1.77 組，占 44.4%。換到 BTN 先打那桌，同一批牌只占大盲棄牌約 4.2%。',
        '為什麼特別想讓這幾手棄牌？碰到 A♠️K♠️，河牌發 K，對手也有一對 K，踢腳還是 A。K🔷J🔷 只剩三張 J 能獨贏，四張 8 能平分。對手換成 A❤️Q❤️，才多出三張 K。這些本來很難贏的牌，打十分之一池就有機會讓它們先走。',
        '反過來拿 K☘️J☘️。對方的 A♠️K♠️ 沒有一張河牌能反超。明明是同一筆棄牌，方塊那手拿走了對方大部分的贏面，梅花那手卻連一次被反超的風險都沒省下來。',
      ],chart:chart('固定 K🔷J🔷，大盲面對小注的回應',()=>['fold','raise'].flatMap((k,i)=>
        flopBettor(lowCheck,lowBet,i?'・推':'・棄',id=>pct(replyEquity(id,'KdJd')[k].share))),
        '棄牌多了 20% 以上，全下卻只多兩個多。這手小注能打得更積極，主要差別在於更多牌直接棄牌。',['fold','fold','jam','jam']),
        riverStudy:{board:nodes[lowBet].board,seats:['BTN','BB'],hands:[['KdJd','KcJc'],['AsKs','AhQh','Ad8s']],initial:'8c'}},
      {title:'小注很有效，碰到全下又該怎麼做？',paragraphs:[
        '大盲先打那桌，轉牌 A🔷8♠️ 已經成順，過牌後面對小注都推。A♠️A🔷 沒有梅花，走到這裡也約 99% 會推。前一手讓 KJ 很難追，後一手連河牌單中 K 或 J 都贏不了。',
        '現在還要補 14.6bb，跟完底池 61.5bb，需要約 23.7% 的攤牌權益。K🔷J🔷 對兩桌的全下都只有一成多。大盲翻牌先打那桌，硬跟會比棄牌少拿約 7.35bb。',
        '同一桌換成 K☘️J☘️，對全下還有九成權益。即使在一手強牌可以舒服跟注全下的場合，另一手打小注的牌也完全可以在被推時放手。',
      ],chart:chart('被大盲推回來，兩組 KJ 各剩多少攤牌權益？',()=>[
        ...flopBettor(lowCheck,lowBet,'・方塊',id=>pct(replyEquity(id,'KdJd').raise.equity)),
        ['BB 打・梅花',pct(replyEquity(lowBet,'KcJc').raise.equity)],
      ],'決定要不要詐唬，要算對手棄牌、跟注和加注三種結果。真的遇到全下，就只看自己對上全下範圍的勝率夠不夠跟。')},
      {title:'把過牌也能贏的部分算回去',paragraphs:[
        '假設對手只要不棄牌，我們就輸掉整筆下注，冒 2.7bb 的風險去搶 26.9bb，只需要約 9.1% 棄牌就能打平。兩桌都超過了，為什麼翻牌 BTN 打的那桌還要混過牌？',
        '因為這個打平點只拿零當基準。翻牌 BTN 打的那桌，K🔷J🔷 現在過牌也有 4.09bb EV。打 2.7bb 約 4.03bb，兩邊接近。大盲先打那桌，過牌約 9.22bb，小注卻到 10.67bb。',
      ],chart:chart('轉牌打 2.7bb 比過牌多拿多少？',()=>[
        ...flopBettor(lowCheck,lowBet,'・方塊',id=>gain(prior(id),'KdJd','R2.7','X')),
        ['BB 打・梅花',gain(prior(lowBet),'KcJc','R2.7','X')],
      ],'大盲先打那桌，方塊約 95% 打這個尺寸，梅花卻約 82% 過牌。已經很強的牌有本錢等河牌，現在下注未必能多向較弱牌拿價值。',null,'bb')},
    ],
    transfer:'實戰翻牌帶著後門跟注，轉牌沒中，先找出兩手自己想打掉、而且對手真的會帶過來的牌。',
    resolution:'如果預期對手連沒有梅花的 AK、AQ 都會再跟，這個小注就少了一大批有價值的棄牌。即使預期棄牌率超過 9.1%，也要把過牌保留的攤牌價值和河牌能否繼續施壓算進來。',
    rule:'先估對手棄掉多少領先你的牌，再把下注和過牌的 EV 放在一起看。被全下能不能跟，另外算一次。',
  },
  {
    id:'turn-price-reraised-small-raise',title:'HJ 過牌加到 13.45bb，為什麼不乾脆推完？',
    tags:['Chip EV','30bb','3bet','HJ','BTN','轉牌','過牌加注','JJ'],
    ...lesson(small,'JsJh'),
    focusByNode:{[small]:'44'},
    holding:'JsJh',
    intro:'30bb，HJ 開到 2.1bb，BTN 拿 J♠️J❤️ 加到 6.3bb，HJ 跟。翻牌 A🔷6♠️2❤️，HJ 過牌，BTN 在 15.1bb 裡打 1.5bb 被跟。轉牌 9☘️，HJ 再過。BTN 打 4.5bb，HJ 加到 13.45bb。',
    question:'HJ 加完只剩 8.75bb。如果把這個加注一律換成全下，哪幾手牌會最先覺得不划算？',
    feedback:'先看 HJ 的 4🔷4☘️。這麼小的一對，約三成會加到 13.45bb，卻完全不會直接全下。要理解它怎麼用這個尺寸，先找出翻牌跟注後留下的強牌，以及轉牌還會跟注的中間牌。',
    sections:[
      {title:'翻牌只打 1.5bb，哪些暗三條會慢打？',paragraphs:[
        'BTN 面對 HJ 開池，JJ 約一半平跟、一半加到 6.3bb。反過來，HJ 面對這次加注，JJ 直接推，AA 卻有約 86% 平跟。從一開始，雙方願意翻後再打的大對子就不一樣。',
        '翻牌 HJ 已經過牌，碰上這個十分之一池，整體約三成加注。可是 A♠️A☘️ 有九成只跟，6❤️6🔷 更有將近 97% 跟。兩種暗三條都很完整地走到了轉牌。',
        '反倒是 4🔷4☘️ 和 8❤️7❤️，還沒看到 9☘️ 就各有接近一半加注出去了。只看翻牌的加注率，很容易把剩下的強牌估得太少。',
      ],chart:chart('翻牌面對 1.5bb，HJ 只跟的比例',()=>faces(['AsAc','6h6d','4d4c','8h7h'],c=>rate('hj3-Ad6s2h-X-vs-R1p5',c,'C')),
        '小注讓不少牌有能力繼續。其中一部分強牌願意讓 BTN 再打一次，正好能在轉牌替加注提供足夠的價值牌。','call')},
      {title:'BTN 拿 JJ 再打一筆，哪些比它差的牌會跟？',paragraphs:[
        '轉牌發 9☘️，底池 18.1bb，HJ 過牌。J♠️J❤️ 有 67.3% 打 4.5bb。這筆錢想收的是沒中 A、卻還能贏過 BTN 高張的那批牌。',
        'T❤️T🔷 可以抓兩張高牌，K☘️6☘️ 還有一對 6。兩手都很常跟。9❤️8❤️ 只要翻牌願意跟注到這裡，轉牌中了 9 也幾乎不走。但它在翻牌只跟 10.8%，實際能收的組合就少得多。',
        '5❤️5☘️ 沒這麼舒服。河牌即使沒再出高張，對手也能用一對 6 或一對 9 攤牌贏它，現在約八成放棄。只把這些口袋對統稱為「比 JJ 小的牌」，會高估自己能收到的跟注。',
      ],chart:chart('HJ 面對 4.5bb，誰願意跟注這一注？',()=>faces(['ThTd','Kc6c','9h8h','5h5c'],c=>rate(small,c,'C')),
        '只看真正跟下來的牌，J♠️J❤️ 有 67.3% 攤牌權益。這和它選擇打 4.5bb 的頻率剛好都顯示 67.3%，兩個分母完全不同。','call')},
      {title:'遇到加注，先問還有沒有下一筆',followCombo:'JsJh',paragraphs:[
        '把 J♠️J❤️ 從 HJ 的可用底牌扣掉，再依每手牌走到這裡的比例計算。BTN 大約四次會被加注一次。如果把所有加注都當成全下，就會以為四次得有一次決定要不要打光。',
        '實際上，幾乎所有加注都停在 13.45bb。BTN 要補的是 8.95bb，跟完底池 45bb，雙方各剩 8.75bb。即使河牌只剩一個不到 20% 底池的全下，對一手想抓詐的 JJ 也還是另一筆錢。',
        '對這批加注，JJ 如果直接攤牌有約 31% 權益。8.95 除以 45 約 19.9%，是假設河牌不再下注的打平點。若河牌下注會讓原本能贏的牌棄牌，或讓我們向更好的牌再跟注，就不能只憑這兩個比例決定現在跟。',
      ],chart:chart('固定 BTN 的 J♠️J❤️，HJ 四種回應各占多少？',()=>replyEquity(small,'JsJh').actions.map((a,i)=>
        [['棄牌','跟注','加到 13.45','全下 22.2'][i],pct(a.share,2)]),
        '少數真的推到 22.2bb 的情況，BTN 要補 17.7bb，打平點約 28.3%。這個價格只適用於最後一列。',['fold','call','raise','jam'])},
      {title:'從最強的三條，往下找到想詐唬的牌',paragraphs:[
        'A♠️A☘️ 和 6❤️6🔷 到了轉牌，都頻繁加到 13.45bb。只要對手跟，河牌留下的籌碼很容易再放進去。想打光，不必每次都靠現在一次推完。',
        '8❤️7❤️ 現在有 6、7、8、9，雙頭順。河牌 5 或 T 都能成順，現在加注有機會讓一對先走，被跟也還有改善空間。換成 4🔷4☘️，只剩一張河牌，連順子都湊不出來。',
        '這兩手弱牌有個共同點。假設 BTN 這次只跟，兩手都還保有河牌主動下注的機會。只跟 4.5bb 的話，就得先考慮自己的攤牌價值和河牌再被打的風險。',
        '固定 BTN 拿 J♠️J❤️。HJ 加到 13.45bb 的約 10.29 組牌裡，AA、99、66 合計約 4.33 組，占 42.1%。桌上雖然有 2，HJ 走到轉牌時已經沒有 22。JJ 對這三種暗三條合計只有 2.5% 權益。把它們先放到旁邊，對剩下的牌卻有 51.7%。抓詐的價值取決於對手還留了多少能贏的牌給你。',
        '把 HJ 的 44 和 87 分別放進去。JJ 對 44 只怕兩張 4，對 87 則怕八張 5 或 T。BTN 換成 A❤️K❤️，對這兩手牌能贏的張數居然都沒變。遇到 6❤️6🔷，JJ 還有兩張 J，頂對頂踢腳卻一張都沒得追。這只是固定底牌的對照，換成 AK 還會擋掉對方一部分 AA。',
      ],chart:chart('面對 4.5bb，HJ 加到 13.45bb 的比例',()=>faces(['AsAc','6h6d','8h7h','4d4c'],c=>rate(small,c,'R13.45')),
        '4🔷4☘️ 沒有直接的順子聽牌，仍然會進入加注。翻牌能留下多少 AA、66，會影響這個尺寸能容納多少詐唬。','raise'),
        riverStudy:{board:nodes[small].board,seats:['BTN','HJ'],hands:[['JsJh','AhKh'],['4d4c','8h7h','6h6d']],initial:'Jd'}},
      {title:'想簡化策略，先算 44 改推要多冒多少風險',paragraphs:[
        '拿 4🔷4☘️ 來看，棄牌是零，跟注和加到 13.45bb 只差約 0.03bb。這兩個動作接近，沒必要從細小差距硬推哪個一定比較好。',
        '改推卻比棄牌少 1.27bb。為了搶同一個 22.6bb，現在要一次冒 22.2bb 的風險，還放棄了看河牌後再選擇要不要多投那 8.75bb 的彈性。即使兩個動作都叫加注，換掉尺寸的成本也不能忽略。',
        '先做一個不計 outs 的試算，假設對手只要繼續，這次加注的錢就全部拿不回來。加到 13.45bb，得讓對方棄掉 13.45 ÷（22.6 ＋ 13.45），約 37.3%。推到 22.2bb，門檻提高到 49.6%。',
        '多冒這筆風險，能再打掉哪些牌？假設 HJ 過牌加到 13.45bb，BTN 已經會棄掉所有 K high，直接全下就不會多打掉任何一手 K high。要找的是 BTN 願意再跟 8.95bb，卻會棄給全下的牌。這裡沒有 BTN 面對兩個尺寸的逐手策略，不能把打平門檻當成實際棄牌率。',
      ],chart:chart('HJ 拿 4🔷4☘️，各動作比棄牌多拿多少？',()=>[
        ['跟注',gain(small,'4d4c','C','F')],['加到 13.45',gain(small,'4d4c','R13.45','F')],['全下',gain(small,'4d4c','RAI','F')],
      ],'這是同一手牌在原本策略裡改選動作的差距。若整個範圍一起改成只推或跟，BTN 也會調整，整套策略的損失還要另外求解。',null,'bb')},
    ],
    transfer:'遇到轉牌加注後只剩幾個盲注，先把「現在要跟注多少」和「河牌還可能再跟注多少」分開。',
    resolution:'拿強牌時，看加小一點能不能讓對手多跟幾手，並且讓自己在河牌仍有機會打光。拿弱牌時，先找原本靠便宜價格才有辦法加注的組合，簡化尺寸時最該留意它們。',
    rule:'兩條路都能打光籌碼，並不代表兩條路都適合同一批詐唬。',
  },
  {
    id:'turn-price-reraised-club',title:'QQ 拿走一張梅花，擋到詐唬反而更敢跟注全下？',
    tags:['Chip EV','30bb','3bet','HJ','BTN','轉牌','阻擋牌','同花聽牌','QQ'],
    ...lesson(club,'QsQc',hjJam),
    focusByNode:{[club]:'98s',[nodes[hjJam].parent]:'98s'},
    intro:'30bb。HJ 開到 2.1bb，BTN 加到 6.3bb，HJ 跟。翻牌 7🔷6☘️5☘️，HJ 過牌跟了 3.8bb。轉牌 9☘️，HJ 再過。這次把 BTN 的兩手 QQ 放在一起，固定第一張是 Q♠️，第二張輪流放 Q🔷 和 Q☘️。',
    question:'拿 Q☘️ 會擋掉一些想過牌全下的梅花聽牌，為什麼這手 QQ 仍然比較想下注？',
    feedback:'先看 HJ 哪些牌會推，再數 QQ 被迫攤牌時能贏的河牌。阻擋牌改變遇到某手牌的機會，聽牌則改變遇到它以後的結果。兩個效果可能指向相反的方向。',
    sections:[
      {title:'翻牌只差一個後門花，轉牌下注頻率就從兩成拉到九成',paragraphs:[
        'BTN 的 QQ 翻前約 36% 加到 6.3bb，其他平跟。翻牌兩手都是超對，只有 Q♠️Q☘️ 能靠連續兩張梅花成花。底池 15.1bb，打 3.8bb 的頻率已經差了 20% 以上。',
        'HJ 跟注，9☘️ 發出來，現在有一張 8 就有順子，手上兩張梅花就已經成花。兩手 QQ 仍然都只有一對。BTN 在 22.7bb 裡打 5.7bb，一手超過九成，另一手不到四分之一。',
        'Q♠️Q🔷 約 67% 過牌，保留免費看河牌的機會。單看被跟這條路，它其實還有 53.5% 攤牌權益。問題是 HJ 還可以把剩下的 19.9bb 一次推進來。',
      ],chart:chart('兩手 QQ 各有多常打 25% 底池？',()=>[
        ['翻牌・有梅花',rate('hj3-7d6c5c-X','QsQc','R3.8')],['翻牌・沒梅花',rate('hj3-7d6c5c-X','QsQd','R3.8')],
        ['轉牌・有梅花',rate(prior(club),'QsQc','R5.7')],['轉牌・沒梅花',rate(prior(club),'QsQd','R5.7')],
      ],'轉牌兩列都已經走完翻牌下注、跟注。若想估算一開始拿 QQ 有多常連打兩街，還得把前面的行動機會乘回去。','raise')},
      {title:'HJ 已經過牌，還留下哪些順子？',paragraphs:[
        '翻牌面對 3.8bb，HJ 拿 9❤️8❤️ 和 T❤️8❤️ 都是跟注。到了 9☘️，前者有 9 高順，後者是 T high 順。HJ 可以直接推，9❤️8❤️ 約四成會這麼做，T❤️8❤️ 卻一次也沒用這個選項。',
        '現在只看過牌之後。BTN 打 5.7bb，9❤️8❤️ 幾乎都推，T❤️8❤️ 也有八成多推。前面 HJ 沒直接下注，完全不代表比較大的那種順子已經離開。',
        '還要把暗三條放回來。6❤️6🔷 翻牌有 99.7% 只跟，轉牌有 78% 過牌，面對這筆 5.7bb 卻全部直接推。順子多的牌面，能靠河牌成葫蘆的牌也會積極反擊。',
      ],chart:chart('HJ 拿紅心順子，直接推或過牌後再推各有多常？',()=>[
        ...['9h8h','Th8h'].map(c=>[handClass(c)+' 先推',rate(prior(hjJam),c,'RAI')]),
        ...['9h8h','Th8h'].map(c=>[handClass(c)+' 過牌推',rate(club,c,'RAI')]),
      ],'後兩列的分母只有已經過牌又遇到下注的情況。想估同一手牌整體推了幾次，不能把上下兩個百分比直接相加。','jam')},
      {title:'拿走 Q☘️，確實少碰到一批半詐唬',paragraphs:[
        '面對 5.7bb，HJ 拿 AJ 的三種花色搭配有三種打法。拿 A❤️J🔷 沒梅花，每次都棄牌。拿 A❤️J☘️，約 96% 跟注。把梅花換到 A 上，拿 A☘️J🔷 就每次都推，河牌再來一張梅花就能湊成 A 高同花。',
        'K❤️Q☘️ 也會拿來推。BTN 持有 Q☘️ 時，這一組和其他拿 Q☘️ 的 KQ 就不可能出現。可是把手上的 Q🔷 換掉，也同時放回了 K☘️Q🔷。要知道淨效果，得把兩個方向都算進去。',
        '把 HJ 每組不同花 KQ 的到達量乘上全下頻率後加總。BTN 拿 Q♠️Q🔷 時約有 1.07 組，換成 Q♠️Q☘️ 剩 0.65 組。對 QQ 來說，確實少掉了一些自己現在領先的牌。',
      ],chart:chart('HJ 過牌後拿高張，面對 5.7bb 會怎麼做？',()=>[
        ['A❤️J🔷 棄',rate(club,'AhJd','F')],['A❤️J☘️ 跟',rate(club,'AhJc','C')],
        ['A☘️J🔷 推',rate(club,'AcJd','RAI')],['K❤️Q☘️ 推',rate(club,'KhQc','RAI')],
      ],'同樣一張梅花，搭在哪張牌上面也有差。尤其是 A☘️ 會讓 BTN 拿不到任何 A high 同花，自己又保有河牌改善的機會。',['fold','call','jam','jam'])},
      {title:'對手是確定的順子，一張梅花能多救回多少？',paragraphs:[
        '先把對手固定成 T❤️8❤️。雙方手牌和四張公共牌都知道以後，還有 44 張河牌。Q♠️Q🔷 河牌中 Q 仍然輸，來 8 也只能讓公共牌成 9 高順，對手有 T，還是贏。',
        '換成 Q♠️Q☘️，場上三張梅花，手裡一張，對手沒有。剩下九張梅花每張都能反超。光是對上這一組順子，攤牌權益就從零變成 9 除以 44。',
        '對手改成 9❤️8❤️，河牌發 8 就能用公共牌的順子平分。沒梅花的 QQ 有三張可以平分，等於贏 1.5 張。有 Q☘️ 時，8☘️ 已經算在九張能贏的裡面，只能再加兩張平手。',
        '再讓 HJ 拿 6❤️6🔷。這時要先從九張梅花扣掉 7☘️，因為桌面配對，對手有葫蘆。河牌來 Q❤️、Q🔷，則換成我們有更大的三條。合起來十張能贏，另外三張不帶梅花的 8 能平分。',
      ],chart:chart('44 張河牌裡，贏一張算一，平分算半張',()=>['Th8h','9h8h'].flatMap(other=>
        ['QsQc','QsQd'].map(c=>[other[0]+'8・'+(c==='QsQc'?'有梅花':'沒梅花'),
          round(44*showdownRates(nodes[club].board,c,[other])[0])])),
        '這兩個例子刻意固定對手沒梅花。如果對面已經是 A high 同花，單憑一張 Q☘️ 等不到更高的同花，不能每次都加九張。',null,'張'),
        riverStudy:{board:nodes[club].board,seats:['BTN','HJ'],hands:[['QsQc','QsQd'],['Th8h','9h8h','6h6d']],initial:'7c'}},
      {title:'最後回到整批過牌全下，哪手 QQ 能跟注全下？',followCombo:'QsQc',paragraphs:[
        'BTN 打 5.7bb 後，兩手遇到全下的機會都在 23% 左右。還要補 14.2bb，最終底池 62.5bb，需要 22.72% 攤牌權益。',
        '固定 Q♠️Q☘️，對所有全下有 33.0%，即使擋掉一些半詐唬，仍有很大跟注空間。Q♠️Q🔷 只有 22.2%，略低於打平點。若對手比這裡多推幾手沒成的聽牌，後一手就很容易改變決定。',
        '需要多推多少？先固定 BTN 拿 Q♠️Q🔷。HJ 拿 K❤️Q☘️，原本約 57% 推，約 43% 跟。這組牌走到這裡約有 0.58 組，真的推進去約 0.33 組。QQ 對這手有 30 張獨贏、3 張平分，約 71.6% 權益。',
        '假設 HJ 只把這一手改成全部直接推，其他牌不動。原本全下約 14.09 組，平均權益 22.2%，現在多 0.25 組有 71.6% 權益的對手牌。重新加權，Q♠️Q🔷 補跟從虧 0.32bb 變成賺約 0.22bb。光是多推約 0.15 組這種牌，就能跨過打平點。',
        '同一個調整對 Q♠️Q☘️ 完全沒有影響，對手本來就拿不到這一組 KQ。實戰看到某個對手特別愛把同花聽牌推回來，先核對自己有沒有擋住那幾手，再決定哪種超對值得多跟。',
        '回頭看下注本身。Q♠️Q☘️ 打 5.7bb 比過牌多約 0.27bb。Q♠️Q🔷 這兩個動作幾乎打平。跟注全下多拿的 6.41bb 只有實際走到被推時才適用，不能直接當成這次下注能賺到的 EV。',
      ],chart:chart('面對 HJ 過牌全下，跟注比棄牌多拿多少？',()=>faces(['QsQc','QsQd'],c=>callGain(club,c)),
        '第二手靠近跟棄邊界，最值得檢查對手的半詐唬。第一手即使對到價值牌，還有不少河牌能救回底池。',null,'bb')},
    ],
    transfer:'下次在三張同花的轉牌拿到一手帶同花聽牌的超對，先挑兩手對方會推的強牌，實際數一遍河牌。',
    resolution:'對順子、暗三條、更高的同花，這張牌能救回的比例都不一樣。再把被擋掉的半詐唬扣回去，才知道手上這張花色對跟注是加分還是扣分。',
    rule:'阻擋改變對手能拿什麼，聽牌改變自己對上那些牌還能贏多少。兩件事要分開算。',
  },
  {
    id:'turn-price-reraised-shoves',title:'同一張 9☘️ 面對全下，AA 怎麼從八成勝率掉到三成多？',
    tags:['Chip EV','30bb','3bet','BTN','BB','HJ','轉牌','全下','AA'],
    ...lesson(bbJam,'KsKh',hjJam),
    replayFrom:bbJam,holding:'AsAd',focusByNode:{[bbJam]:'AA',[nodes[hjJam].parent]:'98s'},
    intro:'30bb，BTN 拿 A♠️A🔷 開池，跟注大盲的 3bet。翻牌 7🔷6☘️5☘️，大盲打四分之一池被跟，轉 9☘️ 直接全下。AA 沒有梅花，就算河牌再來一張 A，還是輸給順子。把大盲換成 HJ，改成 BTN 是 3bet 的人，面對全下還有多少較弱的牌可以贏？',
    question:'如果全下的人分別是大盲和 HJ，AA 還能贏過哪些想讓你跟注的牌？',
    feedback:'大盲那桌有一整批 KK，HJ 那桌連一組都沒有。兩桌都是 30bb 的 3bet 底池，但 BTN 一桌跟了別人的加注，另一桌自己加注。先從這個差別往下看。',
    sections:[
      {title:'哪一桌的 KK 能走到翻牌？',paragraphs:[
        '第一桌 BTN 開 2.1bb，大盲加到 8.2bb，BTN 跟。第二桌 HJ 開 2.1bb，BTN 加到 6.3bb，HJ 跟。兩桌 BTN 都有機會拿著 AA，對手願意翻後再打的牌卻不一樣。',
        '大盲拿 KK 都加到 8.2bb，拿 66 則翻前直接推。HJ 拿 KK 面對 6.3bb 直接推，拿 66 反而每次都跟注。也就是說，這次 AA 在一桌會碰到比它小的超對，另一桌卻要防翻牌中的暗三條。',
        '接著大盲打 4.5bb 被跟，底池 26.9bb，剩 17.3bb。HJ 那桌是 BTN 打 3.8bb 被跟，底池 22.7bb，剩 19.9bb。轉牌都是對方先推，第二桌的全下占底池的比例更大。',
      ],chart:chart('翻前拿這手牌，選擇指定路線的機會',()=>['KK','66'].flatMap(hand=>[
        ['BB 加・'+hand,pct(nodes['c30-BB-BTN'].hands[hand].freq[index('c30-BB-BTN','R8.2')])],
        ['HJ 跟・'+hand,pct(nodes['d30-HJ-BTN-3'].hands[hand].freq[index('d30-HJ-BTN-3','C')])],
      ]),'大盲加注和 HJ 跟注，分別是進入兩個翻牌的條件。各列從自己拿到該手牌開始算，不能把四列加起來當成範圍。',['raise','call','raise','call'])},
      {title:'兩桌都有 98，為什麼一桌幾乎看不到順子？',paragraphs:[
        '拿 9❤️8❤️ 回放。大盲翻前約 98% 加到 8.2bb，幾乎不會缺這手牌。但翻牌只有 4.4% 打到 4.5bb，轉牌再直接推的比例只有 0.3%。大部分的 98 早就去了別的路線。',
        'HJ 的 9❤️8❤️ 面對翻牌 3.8bb 每次都跟注，轉牌約 41% 直接推。這次由對手決定翻牌下注尺寸，HJ 只要跟注，就有機會在 9☘️ 出現後先推。',
        '固定 BTN 的 A♠️A🔷，排除撞牌，再用對手一路走到全下的分量計算。大盲推的牌裡 KK 占近六成，帶 8 的只占約 2%。HJ 推的牌有將近四成帶 8，另有約 17% 是暗三條。',
      ],chart:chart('BTN 拿 A♠️A🔷，這兩類牌占全下多少？',()=>[
        ...[bbJam,hjJam].map((id,i)=>[i?'HJ・KK':'BB・KK',share(facing(id,'AsAd').range,r=>r.key==='KK')]),
        ...[bbJam,hjJam].map((id,i)=>[i?'HJ・有 8':'BB・有 8',share(facing(id,'AsAd').range,r=>r.combo.includes('8'))]),
      ],'只看「翻前有沒有 98」會高估大盲這次的順子。要等它選完翻牌尺寸，再看轉牌是直接推還是留給過牌加注。')},
      {title:'AA 都能跟，KK 也一樣嗎？',paragraphs:[
        '對大盲要補 17.3bb，最後分 61.5bb，打平點約 28.1%。對 HJ 要補 19.9bb，最後分 62.5bb，要 31.84%。先把這兩條線放好，再看自己的攤牌權益。',
        'A♠️A🔷 對大盲超過八成，跟注比棄牌多 33.34bb。對 HJ 只有 35.5%，但還是能多 2.32bb。少了這麼多比 AA 小的超對，這次能否跟注就更依賴 HJ 的半詐唬量。',
        '改成 K♠️K🔷，面對大盲時，很多原本輸給 AA 的 KK 都被自己擋住了，對手的 AA 卻不再受阻擋。面對 HJ 更接近邊界，跟注和棄牌只差不到 0.01bb，已經小到不宜用來推斷純跟或純棄。',
        '再做個比較。固定 A♠️A🔷，先從大盲的全下裡移除全部 KK。權益從 82.3% 降到 71.9%，還比對上 HJ 高很多。換到 HJ 那桌，暫時移除所有帶 8 的牌，權益從 35.5% 升到 55.5%。連暗三條也拿掉，就升到 73.5%。',
        '兩邊留下來的牌仍然不同，這個試算只用來定位差距。少了 KK 會少碰到一大批 AA 能贏的牌，另一邊還多了很多 AA 幾乎贏不了的牌。只看到 HJ 沒有 KK，還解釋不完這 40% 以上。',
        '回到大盲那桌。對 K❤️K🔷，A♠️A🔷 只怕兩張 K，四張 8 平分。改成對 K❤️K☘️，能獨贏的河牌從 38 張減到 30 張。即使已經知道比自己小的超對很多，還要看裡面有多少帶梅花。',
      ],chart:chart('BTN 兩手沒梅花的超對，面對全下的勝率',()=>['AsAd','KsKd'].flatMap(c=>
        [bbJam,hjJam].map((id,i)=>[handClass(c)+' 對 '+(i?'HJ':'BB'),pct(facing(id,c).equity)])),
        'KK 換成 K♠️K☘️，對 HJ 的權益就回到 43.4%。靠近打平點時，能否在河牌反超，比只記住自己有超對更有用。'),
        riverStudy:{board:nodes[bbJam].board,seats:['BTN','BB'],hands:[['AsAd','Th9h'],['KhKd','KhKc']],initial:'8c'}},
      {title:'倒過來看，大盲為什麼會拿 KK 推進 AA？',followCombo:'KsKh',paragraphs:[
        '現在換到推的人。大盲拿 K♠️K❤️，並不知道 BTN 有沒有 AA。推下去，J♠️9♠️ 幾乎都棄，T❤️9❤️ 卻會跟。當然還有已經成順的 98 和更強的 AA 也肯跟注。所有跟注的牌合起來，KK 只剩 28.7% 權益。',
        '換到 HJ，K☘️Q♠️ 目前只有 K high，卻能靠梅花反超一部分成牌。它先推時，BTN 的 A♠️K♠️ 會棄，8♠️8☘️ 則一定跟。這手 KQ 對跟注範圍還有 22.1%。',
        '判斷推的效果時，要區分兩個價格。大盲和 HJ 都會在有人棄牌時直接拿走原本的底池。有人跟時，才需要看各自能分回多少，夠不夠抵掉這次推出去的錢。',
      ],chart:chart('分別固定大盲的 KK 和 HJ 的 KQ，BTN 怎麼回應？',()=>[[bbJam,'KsKh','對 KK'],[hjJam,'KcQs','對 KQ']].flatMap(([id,c,label])=>{
        const {fold,call}=replyEquity(id,c);
        return [[label+' 棄',pct(fold.share)],[label+' 跟',pct(call.share)]];
      }),'HJ 推的 KQ 被跟以後比較辛苦，卻能讓更多牌棄掉。要比較這兩個效果，就把它們換成同一個單位。',['fold','call','fold','call'])},
      {title:'用跟和棄兩個結果，把全下的 EV 算回來',paragraphs:[
        '大盲的 KK 被跟，平均分回 61.5bb 的 28.7%，扣掉跟注方需要投入的 17.3bb，還小有盈餘。再乘上被跟的機率，約貢獻 0.26bb。加上對方棄牌帶來的 7.65bb，整體約 7.92bb。',
        'HJ 的 KQ 被跟，平均分回 62.5bb 的 22.1%，抵不過 19.9bb。乘上跟注率，這一段約負 3.63bb。好在棄牌貢獻 9.16bb，合計仍有 5.53bb。',
        '兩個數字都能對回原解的全下 EV。不過大盲拿這手 KK 過牌有 7.93bb，HJ 拿這手 KQ 過牌也有 5.54bb。兩手牌全下都有正 EV 值，和過牌相比卻都非常接近。',
      ],chart:chart('已乘上各自機率，兩種結果各貢獻多少？',()=>[[bbJam,'KsKh','KK'],[hjJam,'KcQs','KQ']].flatMap(([id,c,h])=>{
        const [fold,call]=shoveParts(id,c);
        return [[h+' 對手棄',fold],[h+' 對手跟',call]];
      }),'圖中兩列相加才是一手牌的全下 EV。分項各自四捨五入，直接相加可能差 0.01bb。',null,'bb')},
    ],
    transfer:'實戰看到前面直接推，先找對方手上有哪些強牌其實輸給你，再看它們會不會真的走到這裡。',
    resolution:'大盲的 KK 和 HJ 的順子是兩個方向相反的例子。這兩桌同時換了翻前角色、尺寸、翻牌行動和剩餘籌碼，不能把 AA 的勝率落差單獨歸給位置。',
    rule:'拿著跟注的牌，固定自己的阻擋牌重新數對手的全下。拿著全下的牌，改看對手的跟棄分配，再和過牌比較。',
  },
  {
    id:'turn-price-reraised-kickers',title:'轉牌跟注全下，為什麼 T9 比 Q9 甚至 TT 都好？',
    tags:['Chip EV','30bb','3bet','BTN','BB','轉牌','頂對','超對','阻擋牌'],
    ...lesson(bbJam,'AsAd'),
    replayFrom:bbJam,holding:'Ts9s',focusByNode:{[bbJam]:'T9s'},
    intro:'30bb，BTN 開到 2.1bb，大盲加到 8.2bb，BTN 跟。翻牌 7🔷6☘️5☘️，大盲打 4.5bb 被跟。轉牌 9☘️，大盲在 26.9bb 裡推 17.3bb。BTN 拿 T♠️9♠️，只有頂對，踢腳也不大，卻可以很乾脆地跟。',
    question:'把 T♠️ 換成 Q♠️，甚至把整手牌換成超對 T❤️T🔷，跟注的價值怎麼反而下降了？',
    feedback:'先用大盲的一手 AA 把河牌數清楚。T 能讓某些所有人都成順的河牌變成自己獨贏，9 又能讓幾張原本沒用的牌變成兩對。這兩種好處剛好在 T9 上面同時出現。',
    sections:[
      {title:'翻牌三手高張都跟，超對卻差點沒留下來',paragraphs:[
        '翻牌 7🔷6☘️5☘️，大盲打 4.5bb。BTN 的 T♠️9♠️ 可以靠一張 8 湊成 T high 順。Q♠️9♠️ 和 K♠️9♠️ 也都能靠一張 8 湊順，只是成了 9 高順。這三手牌面對這個尺寸都只跟。',
        '反過來看 T❤️T🔷，現在有超對，來 8 還能成順。對上兩張高牌，直接加注可以讓對方現在就決定要不要繼續跟注。原解約 55% 推，另有近四成加到 13.4bb，只剩 5.6% 跟。',
        '所以到了轉牌，拿 TT 跟一次的機會本來就少。接下來要比較的是，真的走到這一步，哪手牌值得再放 17.3bb？不能因為 TT 在範圍裡比較少，就推論它比較弱。',
      ],chart:chart('翻牌面對大盲 4.5bb，BTN 平跟的比例',()=>faces(['Ts9s','Qs9s','Ks9s','ThTd'],c=>rate('c30-BB3-7d6c5c-B',c,'C')),
        '這三手同花 9 都有一張 8 成順的可能。9☘️ 一發，三手都中頂對，原本那張 8 的用途卻變了。','call')},
      {title:'假設大盲是 A♠️A🔷，河牌來 8 誰能獨贏？',followCombo:'AsAd',paragraphs:[
        '先拿 T♠️9♠️。河牌出剩下兩張 9 會中三條，出剩下三張 T 會中兩對，另外四張 8 都讓自己拿 6 到 T 的順子，贏過大盲用公共牌湊出的 5 到 9。合計九張贏牌。',
        '換成 Q♠️9♠️，兩張 9 和三張 Q 照樣能贏。四張 8 卻都只能用公共牌的順子，等於只贏兩張。算起來從九張掉到七張。在 44 張河牌裡，光這一項就差了約 4.5%。',
        'T❤️T🔷 的四張 8 都能獨贏，可是另外只有兩張 T 能中三條。河牌發 9，公共牌成對，兩家都有兩對，大盲的 AA 還是比較大。合計只剩六張。',
      ],chart:chart('對 A♠️A🔷，44 張河牌裡能拿回幾張？',()=>riverWins('AsAd'),
        'TT 換成 T9，少拿一張 T 就多一張 T 可以中兩對，手上的 9 又讓剩下兩張 9 可以中三條。三張就是這樣多出來的。',null,'張')},
      {title:'假設對方有 A☘️，剛才數的 outs 還剩幾張？',paragraphs:[
        '先做一個只看比牌的假設。把大盲的 A♠️A🔷 換成 A❤️A☘️，現在河牌第四張梅花會讓大盲成花。T♠️9♠️ 的 T☘️ 和 8☘️ 都不能再算，剩下七張。9☘️ 已經在公共牌上，兩張能中三條的 9 都還能用。',
        'Q♠️9♠️ 少了 Q☘️，8☘️ 也從平分變成輸，合計少一張半。T❤️T🔷 呢？能中三條的 T 只剩 T♠️ 有用，再加三張非梅花的 8，只有四張。',
        '同樣是牌面出現第四張梅花，對手手上有沒有梅花會改變我們的出路。看到三張梅花就先扣掉所有梅花，會低估第一個例子裡三手牌的勝算。',
        '現在去核對大盲真正推的牌，帶 A☘️ 的三組 AA 居然一組都沒有。A❤️A☘️ 有約 76% 打 6.7bb，其餘大多過牌。上面的假設適合用來練習算 outs，拿它去估全下裡的 AA，反而會高估對手補花的機會。',
        '下面換成大盲確實會推的 K❤️K🔷 和 K❤️K☘️。BTN 這三手牌對前者分別能拿到九、七、六張的價值，對後者是七、五張半、四張。剛才學的數法可以沿用，差別在 K❤️K🔷 約六成推，K❤️K☘️ 卻只約 6% 推，兩邊不能各算一半。',
      ],chart:chart('假設對手拿 A❤️A☘️，平分算半張',()=>riverWins('AhAc'),
        '三手牌都沒有梅花。面對這一組 AA，T9 仍比 TT 多三張贏牌，因為剛剛被劃掉的 T☘️ 和 8☘️ 兩手都有。',null,'張'),
        riverStudy:{board:nodes[bbJam].board,seats:['BTN','BB'],hands:[['Ts9s','Qs9s','ThTd'],['AsAd','KhKc','KhKd']],initial:'8c'}},
      {title:'那 K9 呢？它也只能跟公共牌平分',paragraphs:[
        '如果只看剛才那兩組 AA，K♠️9♠️ 和 Q♠️9♠️ 能贏的張數一樣。實戰不能先指定大盲有 AA，還要把他真的會推的其他牌放回來。',
        '大盲拿 K♠️K❤️ 在這裡約 74% 推。只要 BTN 手上有 K♠️，這組 KK 就不可能出現，另外兩組帶 K♠️ 的 KK 也一併消失。Q♠️ 當然也能擋 QQ，可是大盲原本用來推的 KK 比 QQ 多得多。',
        '固定 Q♠️9♠️ 時，大盲的全下裡有約 39% 是 KK，QQ 只占約 1%。改拿 K♠️9♠️，KK 降到約 17%。還要小心，雖然少碰到 KK，真的遇到剩下的 KK，河牌中 K 卻是對方中三條。',
      ],chart:chart('BTN 換一張踢腳，大盲全下裡的 KK 占多少？',()=>faces(['Ts9s','Qs9s','Ks9s'],c=>
        share(facing(bbJam,c).range,r=>r.key==='KK')),
        '阻擋牌影響整個全下範圍的比例。少碰到 KK 也會讓其他牌的占比上升，最後還得把每一組能贏的河牌重新加權。')},
      {title:'把每手牌帶回真正的跟棄邊界',paragraphs:[
        '這裡需要跟注 17.3bb，跟完底池 61.5bb，約 28.13% 就能打平。T♠️9♠️ 對整批全下有 31.6% 權益，K♠️9♠️ 約 31%。兩手靠不同的理由，最後都高過打平點。',
        'Q♠️9♠️ 只有 27.7%，很接近，卻剛好不夠。T❤️T🔷 更低，只有 26.5%。原解裡兩手幾乎都棄。從 Q9 換到 T9，能不能把原本平分的河牌變成獨贏，已經足以左右決定。',
        '把這個判斷拿去跟全部直接推的牌核對。逐組扣掉用在底牌裡的 8，單看河牌發 8，T9 和 TT 的權益都有約 92%，Q9 卻只有約 46%。只看其他河牌，T9 有 25.6%，Q9 有 25.9%，兩手幾乎一樣。TT 則只有約 20%。',
        '所以 T9 贏過 Q9，關鍵確實在河牌的 8。T9 贏過 TT，卻是在其他河牌多出了中兩對和三條的機會。兩種比較各有原因，把它們都歸到一張 T 身上，下一手就很難用。',
        '大盲如果少用沒有梅花的超對推，改用更多已成的同花，剛才拿 T9 數出的兩對、三條和順子都救不回來。跟注表上這個次序就要重算。',
      ],chart:chart('BTN 面對全下，跟注比棄牌多拿多少？',()=>faces(['Ts9s','Qs9s','Ks9s','ThTd'],c=>gain(bbJam,c,'C','F')),
        'Q9 差不到 0.5% 就能跟，對手多一點詐唬就可能改變決定。T9 的優勢則要看大盲保留多少一對在全下裡。',null,'bb')},
    ],
    transfer:'下次在只缺一張就能讓公共牌成順的轉牌，先把那張牌想像發出來。',
    resolution:'自己能補成更強的牌嗎？剩下幾張會讓對方成花？如果最大宗的價值牌是超對，最後再數一次中兩對和中三條的牌，別照目前的牌力次序決定跟棄。',
    rule:'要抓的是對方全下範圍裡最常遇到的牌。先數獨贏和平分的河牌，再看自己擋掉了哪些對手牌。',
  },
];
