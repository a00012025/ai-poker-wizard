import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {chart,afterSetup} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {madeCategory} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {duels,matchups} from '../flop/ring-single-study.js';
import {equity,faces,gain,mass,pct,price,range,rate,riverShares,round,weightedEquity} from './seated-evidence.js';
import {direct,first} from './blind-ten-lines.js';
import {fixedReply,replyMass} from './turn-responses.js';

const flop=first+'-vs-R6',lead=direct+'9s',small=lead+'-vs-R2';
const back=small+'-vs-R9p9';
const board='Th8d7c9s',raise='R9.9';
const tags=['Chip EV','30bb','SB','BB','SRP','轉牌','順子'];
const turn=(hero,theirs,initial)=>({board,seats:['BB','SB'],hands:[hero,theirs],initial});
function section(title,paragraphs,label,build,insight,colors=null,unit='%'){
  return {title,paragraphs,chart:chart(label,build,insight,colors,unit,afterSetup(paragraphs))};
}
const bigBlind=(cards,action)=>faces(cards,h=>rate(small,h,action));
const justCall=h=>suitDecision(small,h).ev[nodes[small].actions.findIndex(a=>a.code==='C')];
function noRiverBet(h){
  const {due,final}=price(small);
  return equity(small,h)*final-due;
}
const queen='QhJh',king='KcJc',ace='AcJc',nine='Jc9h',seven='Jc7s';
const top=[queen,king],redraws=['Jd2d','KsJs','Qd6c','KsQs'];
function held(id,pos,rank){
  const player=jointDeal(id).find(p=>p.pos===pos);
  return round(mass(player.rows.filter(r=>r.key.startsWith(rank))),3);
}

// Against QJ the only losses on this rainbow turn are a king-high
// straight or a full house / quads. None of those four groups can chop.
function queenRisk(){
  const all=riverShares(small,queen);
  const lose=keep=>{
    const rows=all.filter(keep);
    return mass(rows)/mass(all)-weightedEquity(rows,all);
  };
  const losses=[lose(r=>r.key.startsWith('KJ')),lose(r=>r.key.startsWith('KQ')),
    lose(r=>madeCategory(board,r.combo)===3),lose(r=>madeCategory(board,r.combo)===2)];
  const loss=losses.reduce((s,x)=>s+x),eq=weightedEquity(all);
  const tied=2*(1-loss-eq);
  return {losses,shares:[1-loss-tied,tied,loss,eq]};
}

const queenHigh=dealLesson(small,queen,[lead,flop,first,'c30-BB-SB','c30-SB'],{
  id:'blind-nine-queen',title:'底池才 22bb，大盲拿最大順只跟，怎麼能賺到 32bb？',
  holding:queen,
  tags:[...tags,'QJs','KJs','慢打','河牌'],
  focusByNode:{[lead]:'QJo',[first]:'QJo'},
  intro:'30bb，小盲開到 3.5bb。你在大盲拿 Q❤️J❤️ 跟注。翻牌 T❤️8🔷7☘️，小盲打 6bb，你跟注。轉牌 9♠️，底池 20bb，小盲只打 2bb。你還有 20.5bb。',
  question:'你已經是 Q 高順，牌面四種花色都有。小盲打這麼小，現在就加到 9.9bb，能不能多向另一手順子拿一點價值？',
  feedback:'只跟 2bb，原解的 EV 約 32.19bb，加注反而少約 1.49bb。先別把慢打的理由說成河牌一定安全。有兩種高牌能讓對手補到更大的順，兩對也還有機會反超。',
  sections:[
    section('比你小一級的順子，卻幾乎都加注',[
      '你拿 Q❤️J❤️，最好的五張是 8、9、T、J、Q。換成 K☘️J☘️，K 還用不上，只能從 7 排到 J。兩手翻牌都跟 6bb，轉牌都補到順，碰到 2bb 卻分開打了。',
      '拿 Q❤️J❤️ 每次都跟，K☘️J☘️ 卻有將近 99% 加到 9.9bb。兩手都不直接推。先把最大的那手拿出來，看看如果只跟，你到底留給對手多少機會。'
    ],'小盲先打 2bb，大盲拿 Q 高順和 J 高順各選什麼動作？',
    ()=>top.flatMap(h=>[[boardText(h)+' 跟',rate(small,h,'C')],[boardText(h)+' 加注',rate(small,h,raise)]]),
    '兩家起始都是 30bb。跟注進河牌，底池 24bb，兩人各剩 18.5bb。',['call','raise','call','raise']),
    section('先把花色攤開。小盲手裡能有你的 Q❤️J❤️ 嗎？',[
      '重新發牌，暫時把你的兩張底牌放回去。拿 QJs 的小盲翻前每次只補到 1bb，這次他開到 3.5bb，能留下的是不同花的 QJ。例如 Q❤️J♠️，翻牌約三成打 6bb，到了 9♠️，約九成打 2bb。',
      '換到大盲，QJs 和 QJo 翻前都是跟注，十六種花色搭配面對翻牌 6bb 又全部跟。小盲打出 2bb 的時候，你卻有完整的十六組可以拿來跟。',
      '這十六組在原解都沒有加到 9.9bb。站在小盲那邊，聽到大盲說跟注，還不能把最大順排除。'
    ],'分別看兩家的 QJ。大盲跟到轉牌，小盲打 2bb 前後各有幾組？',
    ()=>[['大盲到轉牌',held(lead,'BB','QJ')],['小盲到轉牌',held(lead,'SB','QJ')],['小盲打 2bb',held(small,'SB','QJ')]],
    '各自按翻前和翻牌的行動頻率計算。這是還沒有看見任何一方底牌時的組數。',[null,null,'raise'],' 組'),
    {...section('河牌都是 Q，為什麼一個平分、一個輸掉？',[
      '回到你拿 Q❤️J❤️。小盲若是 J🔷2🔷，轉牌還輸你。河牌來 Q♠️，他用公牌的 Q 和手上的 J，也排到 Q 高順。剩下三張 Q 都只讓他平分。',
      '小盲改拿 K♠️J♠️，同樣發 Q♠️，他可以從 9 排到 K。你手上有 Q，偏偏沒有 K，三張原本平分的河牌全部改成他獨贏。',
      '把最後一張改成 J☘️，再試 Q🔷6☘️ 和 K♠️Q♠️。這回小盲只要手上有 Q 就能和你平分，還拿著 K 就能贏你。'
    ],'固定大盲 Q❤️J❤️，只換小盲打 2bb 的兩張牌。發完河牌各能分到多少？',
    ()=>duels(board,queen,...redraws),
    '前兩列在看剩下三張 Q，後兩列在看剩下三張 J。打開河牌逐張換，就能看到兩家各用了哪五張。'),
      riverStudy:turn([queen],redraws,'Qs')},
    section('最常讓你整池輸掉的，竟然是兩對',[
      '小盲若拿 9❤️9🔷，手上是暗三條。河牌 T、8、7 各三張能讓他補成葫蘆，最後一張 9☘️ 還有四條。換成 T☘️9☘️，只剩兩張 T 和兩張 9 能贏。',
      '暗三條有十張河牌能反超，兩對只有四張。但你有多常碰到它們？扣掉 Q❤️J❤️，小盲打 2bb 的約 28.76 組裡，暗三條只有約 0.18 組，兩對卻有約 3.87 組。',
      '把 3.87 除以 28.76，再乘四張除以 44 張。你因為兩對補成葫蘆而輸掉整池的機率約 1.22%。這一項比另外三項合起來還大。'
    ],'小盲已打 2bb，大盲拿 Q❤️J❤️。各種反超占全部攤牌的比例',
    ()=>queenRisk().losses.map((x,i)=>[['KJ 中 Q','KQ 中 J','暗三條反超','兩對反超'][i],pct(x)]),
    '四列都用小盲整段下注範圍當分母。已經按每種拿牌和下注的機率加權，連不到 0.005 組的牌也算進來。'),
    section('所以只跟，河牌要讓他贏走多少？',[
      '剛才四種輸法加起來約 2%。這還不是你少拿的全部。有時兩家都拿 QJ，什麼河牌都平分。有時你領先，小盲靠最後一張和你一樣大。',
      '平分約占 4.63%，你只拿一半。約 93.37% 獨贏加上一半的平分，權益約 95.68%。如果把 95.68% 當成獨贏率，就會以為輸掉整池的機會有 4% 以上。'
    ],'只比較攤牌。小盲所有能打 2bb 的牌，對上大盲 Q❤️J❤️',
    ()=>queenRisk().shares.map((x,i)=>[['大盲獨贏','平分','小盲獨贏','大盲權益'][i],pct(x)]),
    '前三列是不同結果。最後一列把平分的一半算給大盲，不能再加到前三列。'),
    section('如果跟了以後河牌都過牌，最多也只能賺 22bb',[
      '你跟 2bb，底池剛好是 24bb。假設河牌兩個人都過牌，你拿回 24bb 的 95.68%，再扣現在放進去的 2bb，大約賺 20.96bb。即使每次都贏，也只賺 22bb。',
      '但原解的跟注 EV 是 32.19bb，竟然比兩家都過牌多出約 11.23bb。就算換成 K☘️J☘️，跟注的 EV 也超過 22bb。這兩個數字已經告訴你，河牌還有籌碼會進來。'
    ],'大盲跟 2bb，河牌都過牌和保留後續下注，各能賺多少？',
    ()=>top.flatMap(h=>[[boardText(h)+' 都過牌',round(noRiverBet(h),3)],[boardText(h)+' 原解',round(justCall(h),3)]]),
    '兩種算法都從你面對 2bb 的這一刻開始，翻牌和翻前投入的部分不再扣一次。',null,'bb'),
    section('光看這一次跟注的 EV，還能推回一個下限',[
      '先給自己最樂觀的結果。只要小盲河牌沒再放籌碼，你就賺滿 22bb。只要他再放籌碼，你就一次贏光他的 18.5bb。即使這樣算，要多拿到 32.19 減 22 的 10.19bb，對方也要有至少約 55% 的機會再放籌碼。',
      '實際上有時你拿不到整池，有時小盲只下一小注。他河牌有再放籌碼的機會還可能更高。但他主動打、過牌後跟注，甚至先下注再棄牌，都可能讓你多賺。單靠這個下限分不出來是哪一種。'
    ],'假設每次都拿滿，大盲跟完以後，小盲至少要有多常在河牌再放籌碼？',
    ()=>faces(top,h=>pct((justCall(h)-nodes[small].pot)/18.5)),
    '先從原解跟注的 EV 扣掉眼前 22bb，再除以河牌剩下的 18.5bb。這是推算的下限，不能當成小盲河牌的下注頻率。'),
    section('同樣擔心對方追上，哪一手更值得馬上加注？',[
      'Q❤️J❤️ 加到 9.9bb，比跟注少約 1.49bb。直接推 20.5bb 更少約 2.27bb。你很少被反超，跟注後又常能在河牌多贏籌碼，現在急著把底池打大有代價。',
      '換成 K☘️J☘️，加到 9.9bb 比跟注只多約 0.019bb。雖然加注快到百分之百，這麼小的 EV 差仍要留意收斂誤差。兩手看起來都很少混合，實戰做錯時損失卻差很多。'
    ],'大盲改成加到 9.9bb 或直接推 20.5bb，比跟注多賺多少？',
    ()=>top.flatMap(h=>[[boardText(h)+' 加注',gain(small,h,raise,'C',3)],[boardText(h)+' 推',gain(small,h,'RAI','C',3)]]),
    '每一列都和同一手只跟 2bb 的 EV 比。兩個加注尺寸都保留對方原本的回應。',null,'bb')
  ],
  transfer:'小盲拿 Q♠️J🔷，你拿 Q❤️J❤️。河牌發 K☘️，兩家都升級成 K 高順。換成桌面配對，誰有機會獨贏？',
  resolution:'誰都沒有。兩人手上的點數一樣，轉牌四種花色都有，最後一張也不可能讓其中一家做成同花。四十四張河牌全部平分。',
  rule:'拿大牌想現在加注，先把河牌會輸掉整池的情況和平分拆開算。再看只跟後還能贏多少，免得把河牌有機會多賺的那一注也打掉。'
});

const jackTen='JcTs',withoutKing=[ace,nine,seven],withKing=[king,...withoutKing];
const twoHands=['Td9d','Tc7d'],sameJack=['QsJd','Jd2d'];
const twoPair=r=>madeCategory(board,r.combo)===2;
const trips=r=>madeCategory(board,r.combo)===3;
const count=(cards,keep)=>round(mass(range(small,cards).filter(keep)),3);

// Isolate one possible response. Both players invest 7.9 more than if BB
// just called. Use the pre-raise distribution of the small blind's hands.
function twoPairCalls(hero){
  const rows=riverShares(small,hero),pairs=rows.filter(twoPair);
  const chance=mass(pairs)/mass(rows);
  const value=7.9*(2*weightedEquity(pairs)-1);
  return {chance:pct(chance),extra:round(value,3),average:round(value*chance,3)};
}

function twoPairReply(h){
  const keep=combo=>madeCategory(board,combo)===2;
  const call=replyMass(back,h,'C',keep),jam=replyMass(back,h,'RAI',keep);
  const total=call+jam+replyMass(back,h,'F',keep);
  return [[boardText(h)+' 遇跟',pct(call/total)],[boardText(h)+' 遇推',pct(jam/total)]];
}

const clubs=dealLesson(small,seven,[lead,flop,first,back],{
  id:'blind-nine-clubs',title:'兩手都是 J 高順，拿著 7♠️ 讓人少一張反超，反而不加注？',
  holding:seven,
  tags:[...tags,'J7o','J9o','AJs','KJs','阻擋效應','兩對'],
  focusByNode:{[lead]:'T9s',[first]:'T9s',[back]:'T9s'},
  intro:'你在大盲拿 J☘️7♠️，兩家起始 30bb。小盲開到 3.5bb，你跟注。翻牌 T❤️8🔷7☘️，你跟了小盲的 6bb。轉牌 9♠️，小盲打 2bb，底池來到 22bb。',
  question:'假設小盲有 T☘️7🔷，你手上的 7♠️ 剛好讓他少一張河牌補成葫蘆。這個好處，值得現在加到 9.9bb 嗎？',
  feedback:'大盲拿 J☘️7♠️ 每次跟注。把 7♠️ 換成 A☘️，對方多了一張反超的機會，你卻幾乎每次加注。先把另一手很常加注的 KJ 放進來一起看。',
  sections:[
    section('留著 J☘️，換掉另一張',[
      'K☘️、A☘️、9❤️ 和 7♠️，四張現在都用不上。你只要手上的 J☘️，再加上桌面四張，都是 7 到 J 的順子。對上小盲打 2bb 的牌，四手的攤牌權益還都在 81% 到 83% 之間。',
      '翻牌就有最大順的 J☘️9❤️，現在只比你手上的 J☘️7♠️ 多不到 1% 的加注。從 A☘️J☘️ 換成 J☘️9❤️，加注率卻大幅下降，兩手相差將近 99%。難道有 A 或 K 都能讓你的順子再升一級？'
    ],'同樣拿 J☘️ 面對 2bb，大盲有多常加到 9.9bb？',
    ()=>bigBlind(withKing,raise),
    '先固定同一張 J，讓四手都拿走小盲同樣多的 QJ。用這個尺寸加注的頻率以各自走到轉牌的手牌為分母。','raise'),
    {...section('河牌發 Q，K 可以獨贏，A 只能平分',[
      '小盲打 2bb 的牌裡，扣掉你的 J☘️，還有約 1.13 組 QJ。挑一組 Q♠️J🔷。你拿 K☘️J☘️，河牌發 Q，從 9 排到 K，原本落後的牌反而贏了。換成 A☘️J☘️，沒有 K，順子只能和他一樣排到 Q。',
      '換成小盲拿 J🔷2🔷。你有 K，四張 Q 全都能讓你獨贏。有 A，連一張能獨贏的牌也沒有。兩手的差別在河牌發 Q 時才看得見。',
      '所以 KJ 確實比其他三手多了一個好處。但 AJ 也很常加注，就不能只用這個理由解釋。'
    ],'小盲拿 Q♠️J🔷 或 J🔷2🔷，大盲 KJ 和 AJ 各有多少權益？',
    ()=>matchups(board,[king,ace],...sameJack),
    '小盲已經拿走一張 Q 的時候只剩三張 Q。大盲拿 AJ 對 J2，四十四張河牌都平分。'),
      riverStudy:turn([king,ace],sameJack,'Qh')},
    {...section('改看你能向哪些兩對拿價值',[
      '小盲拿 T🔷9🔷，桌面已經有 T❤️ 和 9♠️。你若拿 A☘️J☘️，怕的是 T♠️、T☘️、9❤️、9☘️。換成 J☘️9❤️，拿走一張 9，原來四張能贏你的牌只剩三張。',
      '小盲改拿 T☘️7🔷，一樣有四張能補成葫蘆。光擋住 9 沒有用。要改拿 J☘️7♠️，才會讓他少掉那張 7♠️。',
      '兩組對手都沒拿 J。河牌若來剩下三張 J 之一，大家都可以用公牌的 J 高順。你少輸一張，就從 37 張獨贏變成 38 張，平分仍是三張。'
    ],'大盲拿 AJ、J9 或 J7。每一手先對 T🔷9🔷，再對 T☘️7🔷',
    ()=>matchups(board,withoutKing,...twoHands),
    '每次固定兩個人的牌，還沒問小盲平常拿這兩手打 2bb 有多頻繁。'),
      riverStudy:turn(withoutKing,twoHands,'9h')},
    section('擋掉一張河牌，也擋掉小盲本來能拿的兩對',[
      '把小盲手裡的牌重新蓋起來。你拿 A☘️J☘️，對手可以有 T♠️9❤️、T☘️9❤️、T🔷9❤️。你換成 J☘️9❤️，這三組全都不可能了。還少掉一些 98、97，也只剩 9🔷9☘️ 這一組暗三條。',
      '把開池、翻牌 6bb 和轉牌 2bb 都算進去，小盲的 T9 從約 2.05 組減到 1.58 組。兩對合計少掉約 0.69 組。你拿 J☘️7♠️，反而是 T7 從約 0.57 組縮到約 0.28 組。'
    ],'小盲打 2bb，扣掉你的兩張底牌，對方還有幾組兩對或暗三條？',
    ()=>withoutKing.flatMap(h=>[[boardText(h)+' 兩對',count(h,twoPair)],[boardText(h)+' 暗三條',count(h,trips)]]),
    '少掉三種花色不等於少掉三整組。像 T♠️9❤️ 這種牌只有一部分會一路打到這裡。',null,' 組'),
    section('你拿 AJ，還會擋到一些不是兩對的牌',[
      '如果你擋掉的是一手 A☘️T☘️，對方減少的是一對 T。兩對的組數沒變，卻占了更高的比例。要算你多常遇到兩對，分母得放進小盲其他所有能打 2bb 的牌。',
      'AJ 對面有約 30.78 組，其中約 3.87 組兩對。J9 對面約 30.36 組，兩對約 3.18 組。和 J7 比也是一樣，拿 AJ 最容易碰到兩對。'
    ],'你在大盲，已經看到小盲打 2bb，對方是兩對的機會',
    ()=>faces(withoutKing,h=>twoPairCalls(h).chance),
    '這裡還沒加注。數字代表打 2bb 的牌有多少是兩對，還不能拿來當作兩對跟你加注的頻率。'),
    section('先做一個練習。讓每手兩對都願意跟到 9.9bb',[
      '假設你只跟以後兩家都過牌。若你加到 9.9bb，碰到兩對就一定被跟，河牌也都過牌。比起你只跟 2bb，你和小盲各自多投入 7.9bb。',
      '你獨贏就多賺 7.9bb，輸了多虧 7.9bb，平分時沒有影響。拿 AJ 對這些兩對有 87.5% 權益，多進來的 15.8bb 可以分到 13.825bb，扣掉自己多放的 7.9bb，增加 5.925bb。',
      'J9 面對同一類牌平均約有 89% 權益。剛才擋掉一張 9，讓幾手兩對少了補成葫蘆的機會。只挑被兩對跟的時候算，J9 從加注賺到的額外籌碼最多。'
    ],'假設小盲拿兩對都跟注，河牌雙方都過牌。每次遇到兩對，加到 9.9bb 比跟 2bb 多賺多少？',
    ()=>faces(withoutKing,h=>twoPairCalls(h).extra),
    '每列只對上小盲的兩對。加到 9.9bb 被跟，底池是 39.8bb，跟 2bb 只有 24bb。',null,'bb'),
    section('乘回遇到兩對的機會，順序就倒過來了',[
      'AJ 是 5.925bb 乘約 12.57%，每次碰到 2bb，這一項平均貢獻約 0.745bb。J9 是 6.162bb 乘約 10.47%，平均反而只帶來約 0.645bb。',
      '再試 J☘️T♠️。這次連 T9、T8 和 T7 都會擋到。照剛才的假設算，兩對貢獻約 0.655bb，跟 J7 很接近。實際上，你覺得 JT 也會每次都只跟嗎？'
    ],'仍假設所有兩對都跟。平均每次面對小盲的 2bb，光是兩對能讓加注多賺多少？',
    ()=>faces([...withoutKing,jackTen],h=>twoPairCalls(h).average),
    '把另外幾類對手的影響暫時放在一旁。這一項可以拆出阻擋的兩種作用，不能代替整個加注的 EV。',null,'bb'),
    section('實際加到 9.9bb，哪一手兩對會推回來？',[
      '你拿 A☘️J☘️。加到 9.9bb，對手拿 T☘️7🔷，確實每次都跟。可是他拿 T🔷9🔷，只有約三分之二跟，剩下三分之一直接推到 20.5bb。',
      '再看他所有的兩對。沒有一手棄牌，約 31% 會推。你換成 J☘️9❤️，擋到一些會推的 T9，碰到兩對時對手推回來的機會降到約 27%。',
      'J☘️7♠️ 在原解一次也不加注。圖裡這兩列是讓你改打一次 9.9bb，讓小盲沿用這個尺寸的回應，再扣掉你手裡的 J☘️ 和 7♠️。'
    ],'已知小盲有兩對。大盲加到 9.9bb，小盲有多常跟注或全下？',
    ()=>[...withoutKing,jackTen].flatMap(twoPairReply),
    '每兩列只看一手大盲的牌。分母是小盲打過 2bb 的兩對，不含一對、暗三條和順子。',
    ['call','jam','call','jam','call','jam','call','jam']),
    section('回到原解，JT 竟然有將近一半會加注',[
      '大盲拿 J☘️T♠️，約 49% 加到 9.9bb，J☘️7♠️ 卻一次也不加。剛才只比兩對，沒算一對、小順、更大的順子，也沒讓兩家在河牌繼續下注。',
      '你拿 J7，加注比跟注少約 0.137bb。換成 JT，只少約 0.017bb。KJ 小幅領先，AJ 多賺約 0.049bb。差距很小的幾手要留意收斂誤差，尤其別把 JT 接近一半的加注當成一定要做到的比例。'
    ],'原解讓小盲自己決定怎麼回應。大盲加到 9.9bb，比只跟多賺多少？',
    ()=>faces([...withKing,jackTen],h=>gain(small,h,raise,'C',3)),
    '比較同一手牌的兩種打法。前面假設小盲的兩對都跟注、河牌不再下注，這些兩對讓 J7 和 JT 加注各多賺約 0.66bb。完整算完，兩手加注都比跟注少賺。',null,'bb')
  ],
  transfer:'K☘️J☘️ 改成 K🔷J☘️。兩手面對 Q♠️J🔷 都有三張 Q 能獨贏，是否一定都是加到 9.9bb 比較賺？',
  resolution:'兩手都很常加注。K☘️J☘️ 加注比跟注多約 0.019bb，K🔷J☘️ 反而少約 0.008bb。這次兩手都很接近，不值得只憑正負號，替兩張 K 發明不同的理由。',
  rule:'手裡一張牌讓對手少一次反超，也可能讓他更少拿到願意跟你加注的牌。先算遇到他時有多好，再乘回遇到他的機會。'
});

const low='6h5h',made='9c6c',spades='6s5s',bottom=[low,made,spades];
const payer=['Td6d','Qd6c','AsTs','QsQh'];
const hasJack=r=>r.key.includes('J');
const lowStraight=r=>!hasJack(r)&&r.key.includes('6');

function foldOrCall(){
  const rows=riverShares(small,low);
  const {due,final}=price(small);
  return payer.flatMap(h=>{
    const p=rows.find(r=>r.combo===h).points/44;
    const extra=9.9-due;
    return [[boardText(h)+' 棄',round(final*(1-p),3)],[boardText(h)+' 跟',round(extra*(2*p-1),3)]];
  });
}

const six=dealLesson(small,low,[back,lead,flop,first],{
  id:'blind-nine-six',title:'65 補到最小的順子，加到 9.9bb 想讓誰跟？',
  holding:low,
  tags:[...tags,'65s','96s','平分','跟注門檻'],
  focusByNode:{[lead]:'Q6o',[first]:'Q6o',[back]:'Q6o'},
  replyStudy:{id:back,combo:low},
  intro:'30bb，你在大盲拿 6❤️5❤️，跟了小盲開到 3.5bb 的加注。翻牌 T❤️8🔷7☘️，小盲打 6bb，你跟注。轉牌 9♠️，你補到 T 高順。小盲打 2bb，底池 22bb。',
  question:'這張牌讓你成順，可是牌面上不可能有更小的順子跟你加注。你要多放 7.9bb，加到 9.9bb，想遇到哪幾手牌？',
  feedback:'碰到另一個人也有 6，你可能希望他棄牌。碰到一對 T，你可能很想讓他跟。要弄懂差別，先找一手牌，翻牌已經比你領先很多，轉牌卻被你趕上。',
  sections:[
    section('翻牌一手是聽牌，一手已經成順',[
      '先用你的 6❤️5❤️ 看翻牌。拿到 4 可以從 4 排到 8。拿到 9 更好，從 6 排到 T。面對小盲的 6bb，你的權益約 33%，原解每次都跟。',
      '重新發牌，這次讓你在大盲拿 9☘️6☘️。翻牌就有 T 高順，對同一段下注有約 89% 權益。你還是跟 6bb。然後，桌上來了 9♠️。',
      '轉牌兩手都用 6 和四張公牌排出 T 高順。9☘️ 剛好多中了一對，現在卻輪到 6❤️5❤️ 的權益略高一點。'
    ],'小盲翻牌打 6bb、轉牌打 2bb。大盲這兩手在每一步有多少權益？',
    ()=>[low,made].flatMap(h=>[[boardText(h)+' 翻牌',pct(equity(flop,h))],[boardText(h)+' 轉牌',pct(equity(small,h))]]),
    '翻牌用對手打 6bb 的牌，轉牌只留他再打 2bb 的部分。兩手是兩次分開發的牌。'),
    section('6❤️5❤️ 的加注接近百分之百，65s 卻沒有',[
      '現在小盲是拿 2bb 打進 20bb，桌上兩家還有足夠的籌碼加注。你拿 6❤️5❤️ 約 99.5% 加到 9.9bb，9☘️6☘️ 卻有約 99.9% 只跟。',
      '再換成 6♠️5♠️。同樣是 65，卻只剩約 35% 加注。方塊、梅花兩組 65s 倒是都跟紅心這組很像。這裡翻牌只有紅心、方塊和梅花，轉牌才來第一張黑桃。此時四種 65 都已經不可能成花。'
    ],'面對小盲轉牌的 2bb，大盲加到 9.9bb 的比例',
    ()=>bigBlind(bottom,raise),
    '這三手剩下的次數都選跟注。黑桃那一組雖然較少加注，攤牌權益仍有約 59%。','raise'),
    section('兩個人都有 6，要先看另一張是什麼',[
      '你拿 6❤️5❤️，小盲打 2bb 的牌約有 34.80 組。只要他有 J，你就已經落後。把 QJ、其他 J，連帶 6 的 J6 都算進去，這一批約占 32%。你對這些牌只剩約 2.52% 權益。',
      '如果小盲有 6 而沒有 J，當下你們的順子一樣大。在約 2.53 組同樣大的順子裡，光 Q6 就有約 1.60 組。你拿 9☘️6☘️ 也會遇到類似的問題。'
    ],'小盲打 2bb 的牌裡，有多少順子比你大，有多少同樣大？',
    ()=>[low,made].flatMap(h=>{
      const rows=range(small,h),portion=keep=>pct(mass(rows.filter(keep))/mass(rows));
      return [[boardText(h)+' 遇 J',portion(hasJack)],[boardText(h)+' 遇小順',portion(lowStraight)]];
    }),'每手都先扣掉大盲手上的兩張牌。J6 只算在有 J 的那一列。'),
    {...section('同樣是 6，原來還有一邊可以獨贏',[
      '你拿 6❤️5❤️，小盲拿 T🔷6🔷。河牌再來 T，他有三條，你還是有順子。他也還是有順子。換遍 44 張河牌，兩家全部平分。',
      '換成小盲拿 Q🔷6☘️，河牌一張 J 就會把 J 高順擺到桌面。你只能用公牌，他卻可以把手上的 Q 接上去，變 Q 高順。你一張也贏不了，連平分都只剩四十張。',
      '對手拿 A♠️T♠️ 或 Q♠️Q❤️ 的時候，現在都只是一對。遇到 J，前一手只能平分，後一手可以獨贏。看看河牌改發 6，這兩手又會怎樣。',
      '換成對手拿 J♠️J🔷，6❤️5❤️ 已經落後他的 J 高順。能讓桌上五張牌連成 J 高順、兩家平分的只剩 J❤️ 和 J☘️。要是他拿 Q♠️J🔷，河牌即使再發 J，對方的 Q 高順仍然領先，65 連平分的機會都沒有。'
    ],'大盲拿 6❤️5❤️，把小盲兩手小順和兩手一對分開來比',
    ()=>duels(board,low,...payer),
    '大盲已經拿走 6❤️。小盲只有一對的那兩次，三張剩下的 6 全部讓兩家用公牌平分。'),
      riverStudy:turn([low],payer,'Jd')},
    section('假設你一加注，他只會棄牌或跟注',[
      '把河牌下注先拿掉。你只跟，兩家分 24bb。你加到 9.9bb，小盲如果棄牌，你直接拿走眼前 22bb。小盲如果跟，兩人比前面各多放 7.9bb。',
      '他拿 T🔷6🔷，你跟完一定平分，這一步賺 12 減 2，剛好 10bb。你加注被跟，平分完還是賺 10bb。可是他如果棄牌，你從賺 10bb 變成賺 22bb。原本只能平分的牌，也有理由想讓對方棄牌。',
      '他拿 A♠️T♠️，情況倒過來。你讓他棄牌，只多拿回七張平分河牌的另一半，約值 1.91bb。他如果跟到 9.9bb，你更喜歡。兩家多放的 15.8bb 裡，你能分到約 92%，扣掉自己的 7.9bb，多賺約 6.64bb。'
    ],'比起大盲只跟 2bb，小盲棄牌或跟加注時，6❤️5❤️ 分別多賺多少？',
    foldOrCall,
    '每次固定小盲的兩張底牌，不再打河牌。正值是這一次加注的好處，負值是代價。小盲還沒按原解選動作。',
    ['fold','call','fold','call','fold','call','fold','call'],'bb'),
    section('小盲拿 T🔷6🔷，實際上有第三個選擇',[
      '他一張河牌都贏不了你，你心裡想著能不能讓他棄牌。他卻一次也不棄，連跟注都不選，每次直接推到 20.5bb。換成 Q🔷6☘️，他有四張河牌能贏你，反而每次都跟。',
      '小盲不知道你拿 6❤️5❤️。他看到你加到 9.9bb，面對的是所有會這樣加注的牌。像 A♠️T♠️，正是你很想讓他跟的那手，卻有 99.8% 棄牌。能靠 J 反超你的 Q♠️Q❤️ 倒是每次都跟。'
    ],'小盲拿這四手各自打過 2bb，面對 9.9bb 時最常做的動作',
    ()=>payer.map((h,i)=>{
      const [label,code]=[['推','RAI'],['跟','C'],['棄','F'],['跟','C']][i];
      return [boardText(h)+' '+label,rate(back,h,code)];
    }),'每一列是不同底牌。小盲拿 A♠️T♠️ 剩下約 0.2% 都推，沒有跟注。',['jam','call','fold','call']),
    section('真的被推回來，大盲還差 10.6bb',[
      '你拿 6❤️5❤️ 加到 9.9bb，約 37% 會碰到全下。跟到底，兩家各放進 30bb，另有 1bb 前注，總共 61bb。要再跟 10.6bb，只需要約 17.38% 權益。',
      '小盲推回來的約 12.90 組裡，約 7.67 組有 J，將近六成。再往下找，還有約 1.20 組兩對，也有約 1.74 組 KQ。像 K♠️Q♠️，面對 9.9bb 有約 93% 會推。你怕四張 J，三張 6 平分，剩下三十七張都贏。',
      '把他推的牌放在一起，你能分到約 34.14%。換成 9☘️6☘️ 也有約 32.17%，兩手此時都夠跟。可是你拿 9☘️6☘️，原本只有 0.1% 會加到這裡。能跟最後一注，還不能決定前一個加注值不值得。'
    ],'大盲已經加到 9.9bb。小盲只跟或推到 20.5bb，大盲各有多少攤牌權益？',
    ()=>[['跟全下所需',pct(10.6/61)],...[low,made].flatMap(h=>{
      const {call,raise}=fixedReply(back,h);
      return [[boardText(h)+' 被跟',pct(call.equity)],[boardText(h)+' 遇推',pct(raise.equity)]];
    })],'已扣掉大盲底牌，按小盲每手的跟注或全下頻率加權。門檻只適用於遇推的兩列。被跟以後還能打河牌。'),
    section('把 9☘️6☘️ 放回來，最不值得做的是哪一次加注？',[
      '小盲手裡有 J 的機會從約 32% 增到約 34%，還少了幾組你想留下的牌。只看 T9，拿 6❤️5❤️ 有約 2.05 組，換成 9☘️6☘️ 只剩約 1.25 組。9☘️ 又擋掉一部分 98、97 和 99。',
      '回到原解，9☘️6☘️ 加到 9.9bb 比跟注少約 0.113bb。6❤️5❤️ 多約 0.035bb，6♠️5♠️ 卻少約 0.015bb。後兩手差距都很小，混合頻率也可能受收斂誤差影響。',
      '三手其實都能只跟。若因為翻牌就有順子，轉牌想用 9☘️6☘️ 直接推，會比跟注少約 0.666bb。先把這個代價比較大的選擇排掉。'
    ],'小盲照原解回應、河牌也能繼續打。大盲加到 9.9bb 比只跟多賺多少？',
    ()=>faces(bottom,h=>gain(small,h,raise,'C',3)),
    '每列都已計入小盲還能推回來的情況。三手雖然都是 T 高順，牌面上的另一張 9 對你手裡的 9☘️ 特別重要。',null,'bb')
  ],
  transfer:'拿 6❤️5❤️ 對上 J♠️J🔷，河牌四張 J 都可以平分嗎？如果小盲是 Q♠️J🔷 呢？',
  resolution:'小盲手裡已經有兩張 J，只剩 J❤️ 和 J☘️ 能在河牌平分。換成 Q♠️J🔷，他現在就有 Q 高順。剩下三張 J 雖然都能讓桌上出現 J 高順，你仍然一張也分不到。',
  rule:'拿最小的順子想加注，把現在平分的牌也列進去。有些牌棄掉你就能多贏半池，有些牌願意跟注，反而是你最希望發生的事。'
});

const overpairs=['QsQh','KsKd','AhAd'],againstPairs=['6h5h',king,'8h3h'];
const onePair=r=>madeCategory(board,r.combo)===1;
const kingHigh=r=>r.key.startsWith('KJ');
const pairWithKing=r=>onePair(r)&&r.key.includes('K');
const mixCount=(h,keep)=>round(mass(range(back,h).filter(keep)),3);

// Reduce the frequency of every one-pair raise proportionally, leaving
// its suit mix intact. The distribution must be normalized again.
function fewerBluffs(h){
  const rows=riverShares(back,h),pairs=rows.filter(onePair),others=rows.filter(r=>!onePair(r));
  const m=mass(pairs),k=mass(others),p=weightedEquity(pairs),q=weightedEquity(others);
  const {due,final}=price(back),required=due/final;
  const share=fraction=>pct((fraction*m*p+k*q)/(fraction*m+k));
  return {original:share(1),none:share(0),half:share(.5),needed:pct(k*(required-q)/(m*(p-required)))};
}

const overpair=dealLesson(back,overpairs[0],[small,lead,flop,first,'c30-BB-SB'],{
  id:'blind-nine-overpair',title:'對手用一對加注的次數減半，為什麼 QQ 還夠跟注，AA 卻不夠？',
  holding:overpairs[0],
  tags:[...tags,'QQ','KK','AA','83s','跟注門檻','阻擋效應'],
  focusByNode:{[small]:'83s',[flop]:'83s','c30-BB-SB':'AJo'},
  intro:'30bb，這次你在小盲拿 Q♠️Q❤️，開到 3.5bb，大盲跟注。翻牌 T❤️8🔷7☘️，你打 6bb，大盲跟注。轉牌 9♠️，你打 2bb，大盲加到 9.9bb。底池 31.9bb。',
  question:'你還差 7.9bb。如果他很少把一對拿來加注，哪一手超對的跟注先出問題？先比較 Q♠️Q❤️、K♠️K🔷 和 A❤️A🔷。',
  feedback:'假設跟注後兩家直接攤牌，最先出問題的是 AA。QQ 對這批加注有比較高的權益。可是如果你猜原因是兩張 Q 擋掉對方的最大順，回頭看他拿 QJ 遇到 2bb 會怎麼打。',
  sections:[
    section('你拿 QQ 比較少打 2bb，打出去卻更常被加注',[
      '三手都能在轉牌先過牌。你拿 Q♠️Q❤️ 有 72% 先打 2bb，換成 K♠️K🔷 接近九成，A❤️A🔷 更接近每次都打。',
      '現在只看你已經打了 2bb 的情況。大盲看到的是同樣的牌面和下注，按他自己的底牌決定怎麼回應。你拿 QQ，會碰到約 26% 加注。拿 KK，只有約 21%。'
    ],'固定小盲的兩張底牌。先看小盲打 2bb 的頻率，再看打完碰到加注的機會',
    ()=>[...overpairs.map(h=>[boardText(h)+' 打 2bb',rate(lead,h,'R2')]),
      ...overpairs.map(h=>[boardText(h)+' 被加注',pct(replyEquity(small,h).raise.share)])],
    '後三列只算看見小盲打 2bb 的大盲手牌，已經扣掉小盲底牌擋住的組合。','raise'),
    section('大盲加到 9.9bb，裡面有多少最大順？',[
      '回到大盲跟完翻牌。還不知道你的底牌，大盲有完整十六組 QJ。你翻開兩張 Q，對手最多還有八種花色搭配。可是這八種面對 2bb 全都只跟，剩下的八種即使沒被你擋掉也不會加注。',
      '你拿 QQ 遇到的加注有約 63.51 組，J 高順占了約 24.16 組。T 高順和暗三條也會加注。再往下找，兩對沒加注，倒是有約 18.77 組一對。',
      '挑一手你可能沒想到的。大盲拿 8❤️3❤️，翻前約有 86% 跟注。到了翻牌，面對小盲的 6bb，每次都跟。轉牌只有一對 8，碰到 2bb，約 99% 加到 9.9bb。'
    ],'拿著 Q♠️Q❤️，眼前這一次加到 9.9bb 的範圍，按牌力分別還有幾組？',
    ()=>[['Q 高順',r=>r.key.startsWith('QJ')],['J 高順',r=>hasJack(r)&&!r.key.startsWith('QJ')],['T 高順',lowStraight],
      ['暗三條',trips],['一對',onePair]].map(([name,keep])=>[name,mixCount(overpairs[0],keep)]),
    '這次大盲沒有 QJ 加注，所以所有帶 J 的加注都是 J 高順。加注的 8❤️3❤️ 按到這裡的權重算，約有 0.85 組。','raise',' 組'),
    section('想擋住順子，拿 KK 有效得多',[
      '你拿 Q♠️Q❤️，沒有拿走任何一種 KJ。大盲那些很常加注的 KJ，約有 15.56 組。換成 K♠️K🔷，其中兩張 K 在你手上，加注只剩約 7.71 組。',
      '再看大盲的一對。K🔷7🔷 轉牌加注約七成，K♠️8♠️ 超過九成。你拿 K♠️K🔷 以後，這兩種加注也都看不到了。擋住對方的強牌，同時也擋掉自己願意抓的詐唬。',
      '小盲如果改拿 A❤️A🔷，能擋掉多少 AJ？大盲拿 AJo 翻前約兩成加到 9bb，其餘八成直接全下。能跟到轉牌的 AJ 只有同花四組，KJ 卻有十六組。你拿兩張 A，讓對方加注的 AJ 從約 3.98 組縮到 1.99 組。拿兩張 K，一次拿走了將近八組順子。'
    ],'小盲換成 KK，對方加到 9.9bb 的 KJ 和帶 K 的一對各少多少？',
    ()=>overpairs.slice(0,2).flatMap(h=>[[boardText(h)+' 遇 KJ',mixCount(h,kingHigh)],
      [boardText(h)+' 遇帶 K 的一對',mixCount(h,pairWithKing)]]),
    '圖上是扣掉小盲底牌之後的組數。比較前兩列和後兩列，兩種牌都少了將近一半。','raise',' 組'),
    {...section('跟了以後，最想看到的 J 對兩手牌有什麼不同？',[
      '對方拿 6❤️5❤️。河牌發 J，你拿 QQ 就可以用自己的 Q，把公牌的 J 高順延長成 Q 高順。拿 KK，中間缺一張 Q，只能和對手平分。剩下的三張 6，拿 QQ 和 KK 都平分。',
      '對手拿 K☘️J☘️，少了一張 J 讓你反超。剩下三張 J，QQ 還是能獨贏，KK 還是只能平分。',
      '最後讓大盲拿 8❤️3❤️。河牌兩張 8 讓他補成三條，三張 3 補成兩對，你拿 QQ、KK 都會輸。關鍵仍然是四張 J。QQ 可以獨贏，KK 卻又得讓出半池。'
    ],'小盲拿 QQ 或 KK，對上大盲的小順、J 高順和一對，各有多少攤牌權益？',
    ()=>matchups(board,overpairs.slice(0,2),...againstPairs),
    '每一組都拿來加過注。先點河牌的 J，再換成 6，比較兩家最後用哪五張牌。'),
      riverStudy:{board,seats:['SB','BB'],hands:[overpairs.slice(0,2),againstPairs],initial:'Jh'}},
    section('假如對手從來不拿一對加注，還跟得動嗎？',[
      '你補 7.9bb，底池會變成 39.8bb。若兩家都不再下注，門檻約 19.85%。大盲照原解加注，三手都比門檻高，QQ 甚至有約 32%。',
      '現在做個練習。只讓大盲用一對的牌退出這批加注，順子和暗三條都不改。你拿 QQ，對面只剩約 44.73 組，加權後你只分到 10.4%。KK 和 AA 更低。',
      '這次算的是有沒有足夠的牌能讓你抓詐唬。少掉一對，大盲拿強牌出現的組數沒有變，在加注裡占的比例卻增高了。'
    ],'碰到 9.9bb，保留大盲原本的加注，或只拿掉一對，小盲有多少權益？',
    ()=>overpairs.flatMap(h=>{
      const {original,none}=fewerBluffs(h);
      return [[boardText(h)+' 原解',original],[boardText(h)+' 無一對',none]];
    }),'改動範圍後重新除以剩下的加注組數。這還沒有算到河牌會不會再下注。'),
    section('他還是會拿一對加注，但次數只有一半呢？',[
      '把每一組一對加到 9.9bb 的頻率都減半。舉例說，8❤️3❤️ 從約 99% 改成約 49%。拿 QQ 的時候，剛才約 18.77 組一對還有約 9.39 組。順子和暗三條仍然是原來的約 44.73 組。',
      '這一小批牌放回去，QQ 的攤牌權益就從 10.40% 回到 23.19%。KK 約 20.57%，也還高過門檻。AA 卻只到約 19.12%，這手先過不了關。'
    ],'假設河牌不再下注，大盲保留一半用一對加注的次數，誰還有足夠權益跟 7.9bb？',
    ()=>[['打平所需',pct(price(back).due/price(back).final)],...faces(overpairs,h=>fewerBluffs(h).half)],
    '每一手都按擋牌之後的分布重算。一對減半，所有一對內部的相對比重不變。'),
    section('拿 QQ 只要留住約 6.58 組一對',[
      '從打平的 19.85% 開始算。QQ 對一對有約 84.15% 權益，比門檻高約 64.30%。對其他牌只有約 10.40%，低於門檻約 9.45%。',
      '其他牌有 44.73 組，平均每組距離打平還差 9.45%。要靠一對來補，每組能多分 64.30% 的底池。44.73 乘 9.45%，再除以 64.30%，大約要 6.58 組，約占大盲原本這批一對的 35%。',
      '把各自的阻擋和攤牌結果都放回去。KK 需要原本一對的約 47%，AA 約 54%。這就是為什麼剛才把比例砍到一半，只有 AA 不夠。'
    ],'要讓跟注有足夠的攤牌權益，大盲原本拿一對加注的次數至少要保留多少？',
    ()=>faces(overpairs,h=>fewerBluffs(h).needed),
    '分母只算大盲原本用一對加注的組數。拿 QQ 的 35% 不能解讀成整段加注裡有 35% 是詐唬。'),
    section('把河牌下注放回去，最吃虧的反而是 AA',[
      '現在把大盲的一對全部放回原來的頻率。你拿 A❤️A🔷 面對 9.9bb，有約 27.98% 權益。河牌兩個人都過牌，跟注能賺 39.8 乘 27.98% 再減 7.9，約 3.24bb。',
      '跟完轉牌，兩人各剩 10.6bb。你在小盲，河牌得先行動。大盲有機會拿更好的牌再向你下注，有時還能讓你把原本有機會贏的牌棄掉。原解保留雙方河牌的選擇，你拿 A❤️A🔷 跟 7.9bb，變成虧 1.05bb。',
      '從有賺到虧損，差了約 4.29bb。這是兩種打法算出來的總差額，還分不出來哪一張河牌讓你付出最多代價。'
    ],'大盲照原解加到 9.9bb。小盲跟注比棄牌多賺多少？',
    ()=>overpairs.flatMap(h=>{
      const {due,final}=price(back);
      return [[boardText(h)+' 河牌都過牌',round(equity(back,h)*final-due,3)],
        [boardText(h)+' 原解',gain(back,h,'C','F',3)]];
    }),'每一對只改河牌能不能再下注，大盲加到 9.9bb 的範圍相同。',null,'bb'),
    section('原解裡，哪一手最難選？',[
      '你拿 Q♠️Q❤️ 每次跟。推回去也賺約 0.88bb，還是比跟注少了約 0.33bb。拿 A❤️A🔷 連推也虧約 0.97bb，每次都棄牌。',
      '剩下 K♠️K🔷。跟注賺約 0.011bb，推賺約 0.050bb，棄牌是零。三種都有選，差距也小到要留意收斂誤差。實戰先避開拿 A❤️A🔷 硬跟的損失，比背下 K♠️K🔷 的三個比例更有用。'
    ],'小盲已經打 2bb，大盲加到 9.9bb。三手超對實際怎麼選？',
    ()=>overpairs.flatMap(h=>[['棄','F'],['跟','C'],['推','RAI']].map(([label,code])=>[boardText(h)+' '+label,rate(back,h,code)])),
    '每三列是同一手牌的三個動作。跟注要再放 7.9bb，推回去要再放 18.5bb。',
    ['fold','call','jam','fold','call','jam','fold','call','jam'])
  ],
  transfer:'對方照原解加注，唯獨遇到一對 8 就完全不加。跟了以後兩家都不再下注。QQ、KK、AA 裡，哪一手還能跟？',
  resolution:'只有 QQ。你拿 Q♠️Q❤️ 時，大盲少了約 10.82 組一對 8，還有約 7.96 組別的一對。重新算每組的河牌，QQ 還有約 21.52%。K♠️K🔷 剩約 19.11%，A❤️A🔷 剩約 17.97%。這次只拿掉一種牌，一對裡面的比例變了，不能直接沿用整批一起減半的結果。',
  rule:'拿超對抓詐唬，先確認你手上的牌到底擋掉哪些加注。再把能反超和只能平分的河牌分開算，最後才問對方要留多少詐唬，你的跟注才夠。'
});

export const blindNineReplies=[queenHigh,clubs,six,overpair];
