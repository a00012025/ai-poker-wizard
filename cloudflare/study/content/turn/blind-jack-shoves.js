import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {dealLesson} from '../../lesson-study.js';
import {showdownRates} from '../../runout.js';
import {replyPercent} from '../../reply-equity.js';
import {matchups,step} from '../flop/ring-single-study.js';
import {equity,faces,gain,mass,pct,price,range,rate,riverShares,round,share,weightedEquity} from './seated-evidence.js';
import {answers,replyMass,shoveResult} from './turn-responses.js';
import {twoFlops,eights,afterEight} from './blind-jack-lines.js';

const tags=['Chip EV','30bb','SB','BB','轉牌','J97','過牌加注','全下'];
const start=[...twoFlops.slice(3),eights[1],afterEight[1]];
const six=afterEight[1]+'-vs-R6',three=afterEight[1]+'-vs-R3';
const large=six+'-vs-R13p9',other=three+'-vs-R12p9';
const jammed=id=>id+'-vs-RAI',jam=jammed(large),second=jammed(other);
const board=nodes[large].board,ten=c=>c.includes('T');
const pair=['JsJd','8h8d'],hands=['KdTh',...pair,'9s8d'];
const againstT=['Ts6d','Td9h'],jacks=pair[0];

function pushVsFlat(id,h){
  const {won,showdown,total}=shoveResult(jammed(id),h);
  return [['對手棄牌',round(won,3)],['對手跟注',round(showdown,3)],
    ['全下合計',round(total,3)],['改成平跟',gain(id,h,'C','F',3)]];
}

function replyCount(id,h,action,keep){
  return round(replyMass(id,h,action,keep),3);
}

const sets=dealLesson(large,jacks,[...start,six,jam],{
  id:'blind-jack-jam-sets',title:'順子都跟注，暗三條為什麼還要推？',
  tags:[...tags,'JJ','88','暗三條'],
  intro:'30bb 盲位戰。小盲開到 3.5bb，你在大盲跟。翻牌 J❤️9🔷7☘️，小盲過牌，你打 2bb，他跟。轉牌 8♠️，小盲又過牌。你打半池 6bb，他加到 13.9bb。',
  question:'你拿 J♠️J🔷。小盲有一張 T 就已經贏你。你會補 7.9bb 看河牌，還是把剩下的 18.5bb 都推進去？',
  feedback:'先把自己換到小盲。你加到 13.9bb，還剩 10.6bb。如果大盲推回來，拿著一張 T，會願意棄牌嗎？',
  rule:'過牌加注把底池做大以後，先算全下被跟時還有多少權益，再把對手棄牌時贏到的底池加回來。最後還要跟平跟比較，才能知道全下有沒有多賺。',
  transfer:'如果對手拿 77、88、99 都只會跟注你原本的 6bb，從來不過牌加注，你拿 JJ 全下，被跟注後還會像原解這麼舒服嗎？',
  resolution:'原本你能向更小的暗三條拿價值。少了這些牌，對方願意跟注全下的順子占比會變高。跟注和全下原本只差 0.14bb，這時值得重看兩條路。',
  sections:[
    step('面對加注，先把手上的牌依權益排一次',[
      '小盲加到 13.9bb，底池來到 31.9bb。補 7.9bb，跟完底池 39.8bb。如果河牌都過牌，只要接近 20% 權益就夠。',
      '從 KT、JJ、88 一路看到 98，四手都超過這個數字。KT 遙遙領先，兩手暗三條排中間，98 最後。'
    ],'大盲對上小盲整個加注範圍的權益',()=>
      faces(hands,h=>pct(equity(large,h))),
      '平跟後還有 10.6bb 能打，這個門檻只能先估個大概。'),
    step('真正推回去的，是中間那兩手',[
      '大盲面對加注，整體只有 1.85% 再全下。K🔷T❤️ 幾乎都平跟，9♠️8🔷 也一樣。兩手暗三條卻每次都推。',
      '如果你把全下想成要打掉一部分比自己強的牌，會很難解釋這兩手暗三條。先固定 JJ，看看小盲能棄掉哪些牌。'
    ],'大盲打 6bb 被加到 13.9bb，各有多常全下？',()=>
      faces(hands,h=>rate(large,h,'RAI')),
      '這裡只算已經拿這手牌打了 6bb，現在面對加注的時候。','%','jam'),
    step('一手 Tx 也打不掉',[
      '扣掉你的兩張 J，小盲還有 12.73 組帶 T 的順子，全都跟注。棄牌裡比較常見的是 KQ 和 A9。它們現在都輸給你，但 KQ 還有四張 T 可以反超。',
      '另外接近 2.89 組跟注沒有 T，裡面有 65、暗三條，甚至有 Q6。先從你最常撞到的 Tx 開始算。'
    ],'大盲拿 J♠️J🔷 全下，小盲有幾組跟注和棄牌？',()=>
      [ten,c=>!ten(c)].flatMap((keep,i)=>['C','F'].map((a,j)=>[
        (i?'沒有 T':'有 T')+(j?' 棄牌':' 跟注'),replyCount(jam,jacks,a,keep)])),
      '沒有 T 仍然可能是順子，65 就是例子。',' 組'),
    {...step('同樣輸給順子，暗三條有十張可以贏，兩對只有四張',[
      '先讓小盲拿 T♠️6🔷。你有 JJ，剩下一張 J 能補四條，三張 9、三張 8、三張 7 都能補葫蘆。另外三張 T 也能平分。',
      '改拿 98，剩下兩張 9 和兩張 8 能贏，前面三張 T 一樣能平分。',
      '再假設小盲拿 T🔷9❤️。這手在原解每次都只跟 6bb，這裡借來看他拿走一張 9 有什麼影響。你拿 JJ 或 98 都少一張 9 能補成葫蘆，兩手的權益差距還是一樣大。'
    ],'對手都是 J 高順，JJ 和 98 能分到多少？',()=>
      matchups(board,[jacks,'9s8d'],...againstT),
      '河牌先選 7🔷。JJ 成了葫蘆，98 還是兩對。接著試一張 T，看兩家怎麼分底池。'),
      riverStudy:{board,seats:['BB','SB'],hands:[[jacks,'9s8d'],againstT],initial:'7d'}},
    step('JJ 和 88 都有十張，差別在哪？',[
      '如果對手是 65 或 T6，兩手暗三條確實一樣有十張能補強。差別出現在小盲也有暗三條時。',
      '你拿 JJ，對方能拿 77、88、99 跟注。你拿 88，原本最多的那批 88 一組也沒剩，對上 99 也只剩最後一張 8 能反超。'
    ],'大盲推回去，小盲還有多少組 77、88、99 跟注？',()=>
      pair.flatMap(h=>['77','88','99'].map(k=>[handClass(h)+' 對 '+k,replyCount(jam,h,'C',c=>handClass(c)===k)])),
      '兩張 8 都在你手上，牌面還有一張 8，小盲手上最多剩一張。',' 組'),
    step('被跟注後有三成權益，夠不夠？',[
      '大盲已經打了 6bb，這次再投入 18.5bb。對方跟注後，底池一共 61bb。單看被跟的時候，要有 18.5 ÷ 61，也就是 30.33% 權益，才能把新投入的籌碼賺回來。',
      'JJ 超過這條線，88 只差一點。兩對 98 還差得遠。'
    ],'大盲全下被跟的權益',()=>
      faces([jacks,pair[1],'9s8d'],h=>replyPercent(shoveResult(jam,h).call.equity)),
      '這裡先跟棄牌比較。全下要贏過平跟，還有下一步。'),
    step('拿 JJ，兩種結果都賺錢',[
      '小盲約 26.77% 棄牌，你拿走 31.9bb，這部分平均貢獻 8.54bb。剩下小盲跟注的時候，33.67% 乘上 61bb，再扣掉 18.5bb，還能賺約 2.04bb。',
      '把後面這筆乘上小盲的跟注頻率，平均又多了 1.49bb。兩部分加起來約 10.03bb。回頭看平跟也有 9.89bb，原來全下只多賺一點。'
    ],'J♠️J🔷 的全下 EV 是怎麼算出來的？',()=>pushVsFlat(large,jacks),
      '前兩列都已經乘過發生頻率，相加就是第三列。最後一列是平跟之後連河牌也算進去的 EV。','bb'),
    step('拿 88，被跟稍微吃虧，合計仍然可以推',[
      '拿 88 全下被跟，平均少了 0.23bb。乘上被跟的頻率，這部分是負的 0.17bb。可是對方棄牌的時候，平均能貢獻 8.52bb。',
      '所以全下還有 8.35bb，比平跟多 0.10bb。拿暗三條推回去，既用得到對手棄牌的好處，也用得到被跟時還有不少牌能贏的特性。'
    ],'8❤️8🔷 的全下 EV 和平跟相比如何？',()=>pushVsFlat(large,pair[1]),
      '不能因為被跟時小虧就刪掉這個選項，還要看現在能直接贏幾次。','bb'),
    step('那最有權益的 KT 呢？',[
      'KT 推回去被跟還有六成以上權益。問題是，平跟可以留下對方用來詐唬的牌，又不用擔心 KQ 在河牌補到一對就贏你。平跟本身很賺。',
      '兩手暗三條每次全下，KT 幾乎每次平跟，實際上這四手牌改選另一個動作，最大只差約 0.15bb。不需要把頻率的落差想成同樣大的 EV 損失。'
    ],'大盲全下比平跟多賺多少？',()=>
      faces(hands,h=>gain(large,h,'RAI','C',3)),
      'KT 的兩個選擇只差 0.017bb，這種小差距也可能受求解收斂誤差影響。','bb')
  ]
});

const sixDraw='Qh6d',draws=['Ah9s','KdQs',sixDraw,'Qh5c'];
const twoJams=(label,read)=>[jam,second].map((id,i)=>[(i?'打 3bb':'打 6bb')+' '+label,read(id)]);
const threshold=id=>pct(price(id).due/price(id).final);
const straightOuts=['JsJd','KsTc'];

const queenDraw=dealLesson(jam,sixDraw,[...start,six,large,three,other,second],{
  id:'blind-jack-queen-draw',title:'面對全下，A9 跟 KQ 都棄牌，Q6 卻有六成多跟注？',
  tags:[...tags,'Q6o','Q5o','雙卡順','底池賠率'],
  intro:'30bb，小盲開到 3.5bb，大盲跟。翻牌 J❤️9🔷7☘️，小盲過牌跟注 2bb。轉牌 8♠️，底池 12bb。小盲過牌，大盲打 6bb，小盲加到 13.9bb，大盲全下到 24.5bb。',
  question:'輪到你在小盲，還要跟 10.6bb。A❤️9♠️ 已經有一對，K🔷Q♠️ 有兩張高牌加卡順，Q❤️6🔷 連一對都沒有。哪一手最接近可以跟注？',
  feedback:'大盲可以拿暗三條、兩對打光。把他的牌先固定成 JJ，逐張數完能贏的河牌，再把 JJ 換成 KT。看完這兩次，你會知道差別在哪。',
  rule:'面對全下，先扣掉對上對方這個範圍沒用的 outs，再把平分折半。剩一張河牌時，有時候多數出一種點數，就能讓原本只有 Q 高的牌比一對更接近跟注門檻。',
  transfer:'如果你很確定對手在這裡只會拿 KT 或 QT 推回來，Q6 還能照原來的頻率跟嗎？',
  resolution:'不能。河牌發 5 雖然能成順，還是輸給這兩手牌。河牌發 T，對上 KT 可以贏，對上 QT 也只能平分。就算對方全是 KT，三張 T 只值 6.82%，離門檻還很遠。',
  sections:[
    step('面對大盲再推，兩手 Q 高反而跟得最多',[
      '小盲加到 13.9bb 的牌裡，先挑出 A❤️9♠️、K🔷Q♠️、Q❤️6🔷 和 Q❤️5☘️。大盲推到 24.5bb，還要補 10.6bb。A9 已經有一對，KQ 有兩張高牌，兩手卻都棄牌。換成 Q6 和 Q5，連一對都沒有，反而有六成多會跟注。',
      '拿 Q6 跟注，你希望對手翻開哪一手牌？先從看起來很強的暗三條開始。'
    ],'已經加到 13.9bb，現在有多常跟注全下？',()=>
      faces(draws,h=>rate(jam,h,'C')),
      '每一列都先固定小盲有這兩張牌，而且已經選擇過牌加注。','%','call'),
    {...step('對上 JJ，河牌出 A 或 9 都救不了 A9',[
      '河牌出 A，A9 只有兩對。出 9 呢？你補到三條，對方也湊到了葫蘆。最後只剩四張 T 讓牌面成順，能分走一半底池。',
      'KQ 能靠四張 T 湊出 K 高順。Q6 除了四張 T 能成 Q 高順，還有四張 5 能用手上的 6 湊出 9 高順。Q5 則是等四張 T 或四張 6。'
    ],'大盲亮出 J♠️J🔷，小盲各有多少權益？',()=>
      matchups(board,draws,jacks),
      '先選 9☘️，看看 A9 補到三條的結果。再試 5♠️ 和 6♠️，分別是哪手牌追上？'),
      riverStudy:{board,seats:['SB','BB'],hands:[draws,[jacks]],initial:'9c'}},
    {...step('對手從 JJ 換成 KT，八張能贏的牌只剩三張',[
      '對手換成 K♠️T☘️。你拿 Q❤️6🔷，河牌出 5，確實補到了順子。問題是，他從轉牌就有 J 高順，你補的只有 9 高順。',
      '要反超，你得等一張 T。對手手上已經有一張，只剩三張。算自己的 outs 之前，先確認成牌之後打不打得贏。'
    ],'拿 Q❤️6🔷，分別對上暗三條和 J 高順',()=>
      matchups(board,[sixDraw],...straightOuts),
      '先留在 5♠️，輪流切換大盲的牌。接著再換 T♠️。'),
      riverStudy:{board,seats:['SB','BB'],hands:[[sixDraw],straightOuts],initial:'5s'}},
    step('把暗三條和順子都放回去，看看跟注需要多少',[
      '小盲跟 10.6bb，最後底池 61bb，需要 17.38% 權益。對上 JJ 的八張 outs 剛好略高於門檻，對上 KT 則完全不夠。',
      '大盲推回來的牌有不少 J8、JJ、99 和 88。把它們跟 Tx 以及其他組合照原本的頻率加權，Q6 剩 17.32%。'
    ],'面對大盲整個全下範圍，誰最接近跟注門檻？',()=>[
      ...faces(draws,h=>pct(equity(jam,h))),['跟注門檻',threshold(jam)]
    ],'這次已經全下，後面沒有下注，能直接拿權益和門檻比較。'),
    step('跟六成多，代表這手牌跟注很賺嗎？',[
      'Q6 其實比門檻還低一點點。用 61bb 乘上沒四捨五入的權益，再扣掉 10.6bb，跟注比棄牌少約 0.03bb。這個差距可能受求解收斂誤差影響。',
      '如果把 A9 當成比 Q6 更好的跟注，差距就大了。這組 A9 跟注要少賺約 5bb。平常拿到一對會比 Q 高安心，這裡正好相反。'
    ],'面對全下，小盲跟注比棄牌多賺多少？',()=>
      faces(draws,h=>gain(jam,h,'C','F',3)),
      '不需要背 Q6 跟注的百分比。先記得為什麼它還有機會跟，A9 卻差那麼遠。','bb'),
    step('大盲改打 3bb，你加到 12.9bb，也被推回來',[
      '把轉牌倒回去，這一次大盲打四分之一池，你加到 12.9bb。兩家翻前和翻牌打法都一樣，大盲還是推到 24.5bb。',
      '你拿同一手 Q6。大盲這次用來推的順子少了很多，兩對占比很高。那些能讓你贏過兩對的 5 更常派得上用場，權益升到 18.77%。'
    ],'大盲第一注換小，小盲也少加 1bb，Q6 遇到的 Tx 和自己的權益怎麼變？',()=>[
      ...twoJams('對方有 T',id=>share(range(id,sixDraw),r=>ten(r.combo))),
      ...twoJams('Q6 權益',id=>pct(equity(id,sixDraw)))
    ],'前兩列是大盲推回來的牌裡有多少帶 T，後兩列才是 Q6 的權益。兩個下注尺寸一起變，不能只歸因於大盲第一注。'),
    step('還要多跟的 1bb，比權益多出來的部分更重要',[
      '小盲加到 13.9bb，遇到大盲推到 24.5bb，還要再跟 10.6bb。只加到 12.9bb，就得再補 11.6bb。兩次跟完都是 61bb，第二次的門檻剛好多了 1 ÷ 61。',
      '換算是 1.64%。Q6 的權益只增加約 1.45%，還是追不上。'
    ],'面對兩種全下，小盲實際要有多少權益？',()=>
      twoJams('門檻',threshold),
      '已經加進去的籌碼決定這次還差多少。比較門檻時，別把前面投入的算第二次。'),
    step('權益提高，跟注反而從六成多降到不到三成',[
      '第一桌小盲拿 Q6 跟 67.1%，第二桌只跟 27.4%。如果只看對方推回來的範圍變弱，很容易推論成自己也要多跟。',
      '這兩個百分比本身沒有告訴你，跟錯一次會損失多少。最後再看一次 EV。'
    ],'Q❤️6🔷 遇到全下，有多常跟注？',()=>
      twoJams('跟注',id=>rate(id,sixDraw,'C')),
      '兩列的 6bb 和 3bb 都是大盲在轉牌的第一注。','%','call'),
    step('最後回到桌上，哪一個判斷最值得花時間？',[
      '兩次跟注的 EV 都略低於棄牌。這兩個決策都在邊界附近。實戰裡，對方拿兩對和暗三條推得多不多，就可能決定這兩手牌該跟還是該棄。',
      '還有一件更容易判斷的事。看到對手偏好拿順子打光，就先把河牌出 5 那四張重新算一次。這個變化，遠比記住原解兩種跟注頻率重要。'
    ],'Q6 跟注比棄牌多賺多少？',()=>
      twoJams('跟注',id=>gain(id,sixDraw,'C','F',3)),
      '同一手牌換了兩個價格，所需權益和實際權益都要跟著重算。','bb')
  ]
});

const isoStart=[...twoFlops.slice(0,3),eights[0],afterEight[0]];
const isoBet=afterEight[0]+'-vs-R3',iso=isoBet+'-vs-R8p95',isoJam=jammed(iso);
const jackPairs=['Jd9s','Jd7s'],isoHands=['KdTh',jacks,...jackPairs];
const callerPairs=['8h7d','9c8d'],eightySevens=['8d7d','8h7s'],toCompare=['Jd9s','Jc7h','AsJc'];
const isoTags=[...tags,'隔離加注','兩對','阻擋效應'];
const holding=key=>c=>handClass(c).startsWith(key);

// Four suits are already on board. Compute each 87 call against Jd9s
// so the counterfactual changes exactly one response, preserving SB reach.
function removeCalls(){
  const h=jackPairs[0],{total,fold,call}=shoveResult(isoJam,h);
  const only87=answers(isoJam,h).filter(r=>holding('87')(r.combo));
  const eq=showdownRates(board,h,only87.map(r=>r.combo));
  const calls=only87.map((r,i)=>({reach:r.reach*r.freq[1],equity:eq[i]}));
  const pot=nodes[iso].pot,extra=nodes[isoJam].pot-pot;
  const net=price(isoJam).final*calls.reduce((v,r)=>v+r.reach*r.equity,0)/mass(calls)-extra;
  const adjusted=total+(pot-net)*mass(calls)/(fold.mass+call.mass);
  return {pot,net,total,adjusted};
}

// Keep the original check-raises. At showdown a T on the board can
// split the pot against KT but still loses to QT.
function onlyTCalls(){
  const rows=riverShares(iso,jackPairs[0]),calls=rows.filter(r=>ten(r.combo));
  const chance=mass(calls)/mass(rows),pot=nodes[iso].pot;
  const net=price(isoJam).final*weightedEquity(calls)-(nodes[isoJam].pot-pot);
  return (1-chance)*pot+chance*net;
}

function isoBreakEven(h){
  const rows=riverShares(isoJam,h);
  const two=r=>holding('J9')(r.combo)||holding('J7')(r.combo);
  const strong=rows.filter(two),rest=rows.filter(r=>!two(r));
  const behind=weightedEquity(strong),other=weightedEquity(rest);
  const {due,final}=price(isoJam);
  return {behind,other,actual:mass(rest)/mass(rows),needed:(due/final-behind)/(other-behind)};
}

const jackPush=dealLesson(iso,jackPairs[0],[...isoStart,isoBet,isoJam],{
  id:'blind-jack-jack-push',title:'大盲拿 J9 推回去，最希望哪一手更弱的兩對跟注？',
  tags:[...isoTags,'J9o','J7o'],
  focusByNode:{[eights[0]]:'87o',[isoBet]:'87o',[isoJam]:'87o'},
  intro:'30bb，小盲 limp，大盲加到 3.5bb，小盲跟。翻牌 J❤️9🔷7☘️，小盲過牌跟注 2bb。轉牌 8♠️，大盲在小盲過牌後打 3bb，這次小盲加到 8.95bb。',
  question:'你是大盲，手上有 J🔷9♠️。面前有一個 23.95bb 的底池，你可以補 5.95bb，或把剩下的 21.5bb 全推。要是你推，會想讓對手把 87 也棄掉嗎？',
  feedback:'有人會覺得兩對推回去當然希望對手棄牌，畢竟被跟常撞到順子。這次把跟注範圍裡的 87 單獨拿出來，看看少了這幾組，答案會怎麼變。',
  rule:'全下有機會直接贏走底池，但對手多棄一手牌，未必對你有利。要先比較他棄牌時你贏多少，以及他拿這手牌跟注時你平均能贏多少。',
  transfer:'小盲仍用同一批牌加到 8.95bb，但遇到全下只拿有 T 的牌跟，其他都棄。大盲拿 J🔷9♠️ 還想推嗎？',
  resolution:'改成平跟。扣掉你的 J 和 9，小盲加注的牌裡約 50.21% 有 T。就算另外將近一半都棄牌，全下也只賺約 4.64bb，低於平跟的 5.15bb。要是小盲連原本會加注的兩對也改成平跟，這兩個 EV 就都得重算。',
  sections:[
    step('先問平跟能得到什麼',[
      '底池 23.95bb，再跟 5.95bb，跟完是 29.9bb，兩家各剩 15.55bb。拿 KT 可以留下不少詐唬，拿 JJ 也有很多機會補到葫蘆。',
      'J9 和 J7 就比較尷尬。對著小盲整個過牌加注範圍，權益都在 48% 左右。河牌如果再被打半池，還得判斷對方有多少詐唬。'
    ],'小盲加到 8.95bb，大盲還有多少權益？',()=>
      faces(isoHands,h=>pct(equity(iso,h))),
      'J9 跟 J7，目前只差不到 0.1%。'),
    step('大盲再推整體不到 1%，這組 J9 卻推了 99.8%',[
      '大盲拿 K🔷T❤️ 和 J♠️J🔷 都跟注。換成 J🔷9♠️ 幾乎每次推。J🔷7♠️ 也會推，頻率卻少了一大截。',
      '99.8% 的分母是手上剛好這兩張牌、一路選了前面的動作、現在又遇到這個加注。整個大盲範圍在這裡只推 0.89%。'
    ],'看到過牌加注，這四組牌各有多常推回去？',()=>
      faces(isoHands,h=>rate(iso,h,'RAI')),
      '現在拿來比的是各一組花色，不能推論所有 J9、J7 都照這個頻率打。','%','jam'),
    step('J9 全下，跟 J7 相比，幾乎沒有多打掉任何牌',[
      '大盲拿 J9 推，小盲約有 43% 棄牌。大盲改拿 J7，小盲還會多棄一點。兩手牌都打不掉任何一組 Tx。',
      '那 J9 的好處在哪？被跟注時，J9 的權益高了近 1%。先看看有哪些比你弱的牌跟注。'
    ],'大盲推回去，小盲多常棄牌？被跟注時大盲還有多少權益？',()=>
      jackPairs.flatMap(h=>{
        const {fold,call}=shoveResult(isoJam,h);
        return [[handClass(h)+' 對方棄牌',replyPercent(fold.share)],
          [handClass(h)+' 被跟權益',replyPercent(call.equity)]];
      }),
      '第一個百分比以小盲整個加注範圍為分母，第二個只看願意打光的牌。'),
    step('你擋到的，是對手原本比較常跟的那一手嗎？',[
      '小盲願意跟注全下的兩對，87 比 98 多。你拿 J9 擋到一張 9，他就少了一些 98。你拿 J7，擋掉的是他比較常跟注的 87。',
      '少掉的組合要分開看。拿 J9 比拿 J7 多留下約 0.24 組 87，少留下約 0.07 組 98。'
    ],'小盲拿 87、98 跟注全下的組合數',()=>
      ['87','98'].flatMap(k=>jackPairs.map(h=>[handClass(h)+' 對 '+k,replyCount(isoJam,h,'C',holding(k))])),
      '這些牌得先 limp 跟注、翻牌過牌跟注、轉牌過牌加注，最後還得跟注全下。一開始的組數不能直接搬過來。',' 組'),
    {...step('兩對撞兩對，共用一個點數會差多少？',[
      '你拿 J9，小盲拿 87。河牌出 8 或 7，他可以靠四張牌反超你。改拿 J7，兩家都有一張 7。河牌出 7，你的葫蘆比較大，他只剩兩張 8 能贏。',
      '對手拿 98 時剛好相反。你拿 J9，河牌出 9 不怕。你拿 J7，河牌出 9 就會輸。'
    ],'固定小盲也有兩對，兩手 Jx 各有多少權益？',()=>
      matchups(board,jackPairs,...callerPairs),
      '先發一張 7❤️，再發一張 9❤️，注意哪一家跟著也補到葫蘆。'),
      riverStudy:{board,seats:['BB','SB'],hands:[jackPairs,callerPairs],initial:'7h'}},
    step('J9 被跟的時候虧很多，整體卻能推',[
      '小盲棄牌的時候，你贏 23.95bb。乘上 42.92%，這一部分平均能賺 10.28bb。',
      '小盲跟注時，你只剩 20.61% 權益。61bb 乘上這個比例，扣掉你要放進去的 21.5bb，每次被跟約虧 8.93bb。再乘上被跟頻率，這一部分平均要扣掉 5.10bb。'
    ],'J🔷9♠️ 的全下跟平跟，平均各賺多少？',()=>pushVsFlat(iso,jackPairs[0]),
      '加總之後，全下只比平跟多約 0.04bb。現在只改一種牌的打法，看看這個優勢夠不夠大。','bb'),
    step('只看小盲拿 87 的時候，大盲希望他跟注嗎？',[
      '你拿 J9 對上 87 有 86.36% 權益。小盲跟注時，你平均能賺 61 × 86.36% − 21.5，約 31.18bb。',
      '這裡算的是大盲希望 87 怎麼回應。從小盲的角度看，拿 8❤️7🔷 面對大盲整個全下範圍只有約 22.2% 權益，低於跟注需要的 25.5%。原解仍有 71% 跟注。大盲只用不到 1% 的牌再全下，遇到這麼少見的情況，別直接照抄跟注頻率。',
      '如果對手棄牌，你拿到 23.95bb，反而少了 7.23bb。前面算出被跟時平均虧 8.93bb，是因為跟注範圍裡有大量順子。只留下 87，結果完全不同。'
    ],'小盲確定拿 87，J9 全下的兩種結果',()=>{
      const {pot,net}=removeCalls();
      return [['小盲棄牌',pot],['小盲跟注',round(net,3)]];
    },'對手拿到 87 只是其中一小部分，有多常發生也要算。','bb'),
    step('讓原本跟注的 87 全部棄牌',[
      '小盲其他牌都照原本的打法，只有原本跟注的 87 改成棄牌。你拿 J9 全下的 EV 下降了約 0.36bb。原本領先平跟的 0.04bb，抵不過這個變化。',
      '再試一次，讓小盲拿到有 T 的順子才跟注全下。這回除了 87，連 98 也會棄牌。算被跟注時的權益，還要把不同的順子分開看。河牌來 T，你遇到 KT 能平分，遇到 QT 卻輸給 Q 高順。'
    ],'只改小盲最後一次跟注，J9 的選擇怎麼變？',()=>{
      const {total,adjusted}=removeCalls();
      return [['原本全下',round(total,3)],['87 改棄牌',round(adjusted,3)],['只拿 Tx 跟',round(onlyTCalls(),3)],['原本平跟',gain(iso,jackPairs[0],'C','F',3)]];
    },'兩次試算都保留小盲加到 8.95bb 的範圍，只改他面對全下的回應。大盲平跟後會遇到的牌和打法都不變。','bb'),
    step('回到桌上，先決定有哪些牌值得留在平跟裡',[
      'J9 幾乎每次都推，J7 只有三成多推。但這兩手全下跟平跟的差距都不到 0.05bb，可能受收斂誤差影響。真正要留意的反而是前面的 KT 跟 JJ。',
      'KT 平跟能留下小盲大量的詐唬，對手再打的時候也常能繼續。把 KT 當成順子就一律推，這一手平均要少賺約 1.70bb。'
    ],'大盲推回去比平跟多賺多少？',()=>
      faces(isoHands,h=>gain(iso,h,'RAI','C',3)),
      '比較加注的價值時，記得跟自己原本能賺多少比。','bb')
  ]
});

const compare87=(label,read)=>eightySevens.map(h=>[handClass(h)+' '+label,read(h)]);
const calls87=dealLesson(isoJam,eightySevens[0],[...isoStart,isoBet,iso],{
  id:'blind-jack-seven-block',title:'河牌已經不可能成花，手上的 7 是方塊還是黑桃，為什麼還有差？',
  tags:[...isoTags,'87s','87o','收斂誤差'],
  focusByNode:{[twoFlops[1]]:'J9o',[afterEight[0]]:'J9o',[iso]:'J9o'},
  intro:'30bb 小盲 limp，大盲加到 3.5bb，小盲跟。翻牌 J❤️9🔷7☘️，小盲過牌跟 2bb。轉牌 8♠️，小盲再過牌。大盲打 3bb，小盲加到 8.95bb，大盲全下到 24.5bb。',
  question:'你在小盲拿 8🔷7🔷，再跟 15.55bb 就能攤牌。四張公共牌四種花色，換成 8❤️7♠️，對上大盲的全下範圍應該會一樣吧？',
  feedback:'對手如果確定是 J9，這兩組 87 的權益的確一樣。難的是，大盲打到這一步，有多少組 J9，又有多少組 J7？',
  rule:'四種花色都在牌面上，花色仍會透過前面幾次決策影響組合數。遇到很少發生的全下，先驗算價格和權益，再決定哪些頻率值得參考。',
  transfer:'同樣是最小兩對，對手願意拿更多 AJ 推回來，你會先把哪一組加進跟注？',
  resolution:'只增加原本這批較弱牌的比重，8❤️7♠️ 比較接近能跟。若是多加幾組特定花色的 AJ，要先重新扣除底牌，再看大盲整個全下範圍的比例。',
  sections:[
    step('看到跟注頻率，先別急著照著做',[
      '大盲面對這個過牌加注，只有 0.89% 會再全下。這時小盲要補 15.55bb。拿 8🔷7🔷 和 8❤️7♠️ 都是最小兩對，兩手都常常跟注。',
      '這條路很少發生，先做一件事確認這些跟注到底賺不賺。兩家只要打光，就沒有河牌下注要考慮，正好可以直接算。'
    ],'大盲推回來，小盲兩組 87 各有多常跟注？',()=>
      faces(eightySevens,h=>rate(isoJam,h,'C')),
      '接下來 87s 指 8🔷7🔷，87o 指 8❤️7♠️。比較的是兩組特定花色。','%','call'),
    step('兩組都低於門檻，差距卻不太一樣',[
      '跟 15.55bb，跟完底池 61bb，最低需要 25.49% 權益。8❤️7♠️ 還差不到 1%。8🔷7🔷 卻差了 3% 以上。',
      '這就有兩個問題。為什麼原解有這麼多跟注？為什麼兩組 87 差了 2.6%？先處理能夠逐手驗算的第二個問題。'
    ],'面對全下，兩組 87 的權益距離門檻多遠？',()=>[
      ...faces(eightySevens,h=>pct(equity(isoJam,h))),['跟注門檻',threshold(isoJam)]
    ],'門檻相同。差別只能從兩組牌對上大盲還有多少權益去找。'),
    {...step('固定對手的兩張牌，花色果然沒有影響',[
      '對方拿 J9，河牌 8 或 7 都能讓你反超。對方拿 J7，河牌發 7，你成了 7 帶 8 的葫蘆，他卻是 7 帶 J，你還是輸。',
      '如果大盲拿的只是 AJ，方向又反過來了。你現在就領先，河牌只要躲過 A、J 和 9，至少能分到一半。'
    ],'兩組 87 各對上同一組 J9、J7 和 AJ',()=>
      matchups(board,eightySevens,...toCompare),
      '拿 8🔷7🔷 時先選 7♠️。再換到 8❤️7♠️，原本那張 7 不能發了，改試 7🔷。'),
      riverStudy:{board,seats:['SB','BB'],hands:[eightySevens,toCompare],initial:'7s'}},
    step('拿走一張 7，拿掉的 J7 卻不一樣多',[
      '大盲手上仍能拿到的 J9 組數完全一樣。但你拿 7🔷 時，對方還有接近 0.10 組 J7 推回來。你拿 7♠️ 時，對方只剩約 0.064 組。',
      '怎麼連一組都不到？每次都要把他拿這組牌翻前加注、翻牌打 2bb、轉牌打 3bb，最後再推回來的頻率乘進去。過去每一步累積的差異，到現在還在。'
    ],'扣掉小盲的 87，大盲拿來全下的 J7 和 J9 各有幾組？',()=>
      ['J7','J9'].flatMap(k=>compare87('對 '+k,h=>round(mass(range(isoJam,h).filter(r=>holding(k)(r.combo))),5))),
      '拿著 7♠️，會多擋掉一些常走這條路的 J7。J9 兩張牌都沒被拿走。',' 組'),
    step('只差 0.035 組，對整個全下範圍影響多大？',[
      '如果大盲有幾十組牌全下，少掉 0.035 組 J7 的影響有限。偏偏你拿 8🔷7🔷 時，他推回來的所有牌加起來只有約 0.21 組。',
      '把最常見的兩種更大兩對 J9、J7 放在一起。你拿方塊那組時，大盲有 83% 是這兩種牌。換成另一組，降到不到八成。'
    ],'大盲全下的牌裡，有多少是 J9 或 J7？',()=>
      faces(eightySevens,h=>pct(1-isoBreakEven(h).actual)),
      '換成 8❤️7♠️，最不想遇到的 J7 占比下降，對你有利的其他牌占比也跟著提高。'),
    step('把剩下的牌分成兩邊，各算一次權益',[
      '對上 J9 和 J7，你大約只能分到 11%。對上其餘的牌，主要是 AJ 和其他只有一對的 Jx，你平均可以拿到 77% 左右。',
      '小盲拿 8❤️7♠️，第一組裡面 J7 比較少，權益也略高。同時，第二組的比重又更高。兩個變化都對你有利。'
    ],'小盲分別對上 J9、J7 這一組和其餘手牌，權益各是多少？',()=>[
      ...compare87('對 J9 或 J7',h=>pct(isoBreakEven(h).behind)),
      ...compare87('對其餘牌',h=>pct(isoBreakEven(h).other))
    ],'第二組包含大盲其餘所有全下組合，沒有假定每一手都是詐唬。'),
    step('除了 J9 和 J7，大盲還要推多少其他牌，87 才能跟？',[
      '以 8🔷7🔷 為例。假設對手只拿 J9 和 J7 推，你有 11.09%。如果其中 10% 改成大盲原本會推的其他牌，你的權益就能從 11.09% 提高到約 17.70%。',
      '從 11.09% 要升到 25.49%，還差約 14.4%。用這個差距除以兩組權益差，其他牌需要占 21.78% 才夠。原解只有 16.74%。'
    ],'其餘牌目前占多少？要升到多少才夠跟？',()=>
      eightySevens.flatMap(h=>{
        const {actual,needed}=isoBreakEven(h);
        return [[handClass(h)+' 實際',pct(actual)],[handClass(h)+' 所需',pct(needed)]];
      }),
      '假設各組內的組合比例不變，只改變兩組相對的比重。'),
    step('再回來看一開始的跟注頻率',[
      '拿 8🔷7🔷 跟注，61bb 乘上約 22.156%，扣掉 15.55bb，平均虧約 2.035bb。8❤️7♠️ 也虧約 0.445bb。直接算出的結果和原解列出的跟注 EV 一致。',
      '會不會是算漏了大盲很少拿來全下的牌？固定小盲拿 8🔷7🔷，大盲全下的牌裡有 64 種花色組合，一共約 0.213 組。如果只留權重達 0.005 組的十種牌，會算出只有約 11.1% 權益。把另外 54 種都算回去，每一組逐一發完 44 張河牌，才得到剛才的 22.156%。',
      '所以即使把這些牌全算進來，兩手 87 仍然都不到跟注門檻。跟注頻率雖高，在大盲目前的全下範圍下，棄牌的 EV 仍然比較高。這種罕見分支可能受收斂程度影響，光看這份解沒辦法確認成因。',
      '實戰中更值得觀察的是，大盲會不會真的把一對 J 推回來。假如他拿 Jx 通常都平跟，剩下打光的牌只會讓 87 更難跟。'
    ],'固定大盲目前的全下範圍，小盲跟注比棄牌多賺多少？',()=>
      faces(eightySevens,h=>gain(isoJam,h,'C','F',3)),
      '這個例子只用來檢查低頻分支與花色差異。其他 87 的花色組合仍要分別計算。','bb')
  ]
});

export const jackShoves=[sets,queenDraw,jackPush,calls87];
