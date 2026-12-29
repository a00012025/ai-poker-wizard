import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {encodeReply,legalReplies,weightReply} from '../../reply-weights.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision} from '../../suit-decisions.js';
import {answers,matchups} from './turn-responses.js';

// A shorter suffix on this flop leads to a different 1.9bb continuation.
const flop='c30-BTN-Ad6s2h-X',facing=flop+'-vs-R3p15';
const cards=['9c','6c','Kd','4h'];
const leads=cards.map(c=>facing+'-C-'+c),bets=leads.map(id=>id+'-X');
const [,six]=leads,[nine,,king,four]=bets;
const response=nine+'-vs-R6p6',diamondReply=king+'-vs-R6p6';
const round=(x,n=2)=>+x.toFixed(n);
const pct=x=>round(x*100);
const byCard=(ids,fn)=>ids.map((id,i)=>[boardText(cards[i]),fn(id)]);
const byHand=(combos,fn)=>combos.map(c=>[boardText(c),fn(c)]);

function scene(id,combo,...more){
  return {nodeIds:[...new Set([id,...more,flop,facing])],spectrum:id,focus:handClass(combo)};
}
const tags=['Chip EV','30bb','BTN','BB','SRP','A62','轉牌'];
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const rate=(id,c,code)=>pct(suitDecision(id,c).freq[index(id,code)]);
const bet=(id,c)=>pct(1-suitDecision(id,c).freq[index(id,'X')]);
function gain(id,c,code){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,code)]-ev[index(id,'X')],3);
}

// Use the joint marginal for an unknown hand and unpaired opponent reach
// once the hero is fixed. Keep all positive weights below the strategy cutoff.
const mass=rows=>rows.reduce((sum,r)=>sum+r.reach,0);
const bbRange=id=>jointDeal(id)[1];
function opponents(id,c){
  const other=jointDeal(id).find(p=>p.pos!==nodes[id].actor);
  return legalReplies(c,other.rows);
}
function equity(id,c){
  const me=jointDeal(id).find(p=>p.pos===nodes[id].actor);
  return pct(me.rows.find(r=>r.combo===c).equity);
}
const rivers=(id,c,other)=>round(44*showdownRates(nodes[id].board,c,[other])[0]);

const diamonds=c=>c[1]==='d'&&c[3]==='d';

// Hold BB's response to 6.6bb fixed. Start with BB's own reach, remove
// collisions and apply each response once, including the rare shoves.
function diamondCounts(held){
  let calls=0,raises=0;
  for(const {combo,reach,freq} of answers(diamondReply,held)){
    if(!diamonds(combo))continue;
    for(const [i,{code}] of nodes[diamondReply].actions.entries()){
      if(code==='C')calls+=reach*freq[i];
      if(code.startsWith('R'))raises+=reach*freq[i];
    }
  }
  return [[boardText(held)+' 跟注',round(calls)],[boardText(held)+' 加注',round(raises)]];
}

function pairedComparison(){
  const hero='QdJd',id=diamondReply,{board,actions}=nodes[id];
  const full=replyEquity(id,hero),codes=actions.map(a=>a.code);
  const rows=answers(id,hero).filter(r=>madeCategory(board,r.combo)>=1);
  const rivers=showdownRates(board,hero,rows.map(r=>r.combo));
  const paired=weightReply(codes,rows,encodeReply(codes,rows,rivers));
  return [['跟注','call'],['加注','raise']].flatMap(([label,key])=>[
    [label+' 全部',pct(full[key].equity)],[label+' 至少一對',pct(paired[key].equity)]]);
}

// Toy continuation on the nine of clubs: abandon every raise and
// check down every call. It is not a replacement for the solver EV.
function simplified(c,callSmallRaise=false){
  const {fold,call,raise,actions}=replyEquity(response,c);
  const pot=nodes[nine].pot,price=nodes[response].pot-pot;
  let result=fold.share*pot+call.share*((pot+2*price)*call.equity-price)-raise.share*price;
  if(callSmallRaise){
    const raised=actions.find(a=>a.code==='R14.9');
    result+=raised.share*((pot+2*14.9)*raised.equity-(14.9-price));
  }
  return round(result,3);
}

export const branchTurnWheel=[
  {
    id:'branch-turn-wheel-lead',title:'大盲都有約 63% 權益，為什麼轉牌 6☘️ 領打 96%，4❤️ 只領打 24%？',
    tags:[...tags,'主動下注','三條','65o','範圍優勢'],
    ...scene(six,'6h5d',...leads),
    focusByNode:{[flop]:'A6o'},
    holding:'6h5d',
    intro:'8 人桌 30bb，只算籌碼 EV。BTN 開到 2.1bb，你在大盲拿 6❤️5🔷 跟注。翻牌 A🔷6♠️2❤️，你過牌，跟了 3.15bb。轉牌 6☘️，底池 12bb，兩家都剩 24.75bb。你剛中三條，這次要不要搶先下注？',
    question:'假如把轉牌換成 4❤️，大盲整體的攤牌權益還比 6☘️ 高一點。你會想帶著更多牌先打出去嗎？',
    feedback:'6☘️ 這張大盲約 96% 主動下注，4❤️ 卻只有約 24%。先把兩邊的牌照權益從高到低排好，會看到兩種完全不同的領先方式。',
    sections:[
      {title:'翻牌先過濾了一次，現在大盲拿什麼？',followCombo:'6h5d',paragraphs:[
        '翻牌 BTN 面對過牌，在 5.7bb 裡打 3.15bb，約五成半池。這是他最常用的尺寸，約占 32%。大盲面對這一注棄牌約 62%，跟約 35%，其餘加注。留下來的牌裡，很多都在翻牌中了一對。',
        '6❤️5🔷 面對這一注有 99.3% 跟。保留兩家走到這裡的牌，依序發四張不同的轉牌。這裡的權益是從現在起不再下注，發完河牌能分到多少底池。遇到平手就各分一半。',
        '9☘️ 和 K🔷 上，大盲的權益分別是 48.78% 和 51.54%，兩張都幾乎整段過牌。6☘️ 和 4❤️ 都到了六成三，這次只看平均就分不出該怎麼打。注意這四張都是指定的實際公共牌，翻牌如果只跟了 1.9bb，連底池都會變成 9.5bb。',
      ],chart:chart('翻牌跟了 3.15bb，BB 的整體權益和主動下注頻率',()=>[
        ...[1,3].map(i=>[boardText(cards[i])+' 權益',pct(bbRange(leads[i]).equity)]),
        ...[1,3].map(i=>[boardText(cards[i])+' 下注',pct(1-nodes[leads[i]].actions.find(a=>a.code==='X').freq)]),
      ],'兩張轉牌的權益只差 0.44%，下注頻率卻相差 72.51%。把翻牌的中對升成三條，和讓一批小牌成順或多聽幾張，影響很不一樣。',[null,null,'raise','raise'])},
      {title:'把牌分成很想收費、很難贏和中間那一大段',paragraphs:[
        '先在權益圖上看兩頭。每一手都要乘上它走到這裡的比例，再看拿掉這兩張牌後，對手還有多少合法組合能和它配對。這樣算的是兩家真的能同時拿到的牌，不能把一手只跟過一成的牌當整手算。',
        '轉 6☘️，大盲約三成的牌有九成以上權益，還有將近兩成連兩成權益都不到。換 4❤️，超過九成的牌少了許多，低於兩成的也幾乎消失。光是權益落在 35% 到 65% 的，就從約 33% 增到 67%。',
        '先打 6bb 被跟，河牌還有 18.75bb，底池已經 24bb。拿三條希望對手繼續跟。換成普通一對，這個尺寸可能打掉很多更弱的牌，遇到更強的牌還得擔心河牌的大注。所以想打大，還得看自己同時有多少能拿價值的強牌和適合詐唬的弱牌。',
      ],chart:chart('兩張轉牌，BB 權益分布的兩端各有多少？',()=>[true,false].flatMap(high=>
        [1,3].map(i=>[boardText(cards[i])+(high?' 至少 90%':' 低於 20%'),
          pct(bbRange(leads[i]).rows.reduce((sum,r)=>sum+((high?r.equity>=.9:r.equity<.2)?r.p:0),0))])),
        '兩端的分界是為了看清楚分布。4❤️ 上中段牌特別多，免費看河牌本身就有價值。過牌也能留下 BTN 原本願意拿來詐唬的弱牌。')},
      {title:'5❤️3❤️ 正好從詐唬變成最大的順子',paragraphs:[
        '看大盲另外一手 5❤️3❤️。翻牌只差一張 4 就能補成順子，還有後門花。面對 3.15bb，它有 98.4% 跟。轉 6☘️，後門花已經沒了，對上 A♠️8🔷，只剩四張 4 能贏。若 BTN 拿 A☘️6🔷，他已有葫蘆，來 4 也沒用。',
        '偏偏在 6☘️ 上，這手有 78% 主動打 6bb。像 8🔷8☘️ 現在領先它，也同樣只怕它補到四張 4。假如口袋 8 面對下注會棄牌，5 高立刻收下 12bb，比免費等那四張划算很多。這裡是在找施壓對象，沒有假設 BTN 實際棄牌了幾成。',
        '換成 4❤️，5❤️3❤️ 已經湊出 2 到 6 的順子，還能做同花。權益超過九成八，卻有超過一半過牌，其餘都只打 2.4bb。過牌留下來的牌也有最強的順子，BTN 不能看到你過就放心打大。',
      ],chart:chart('BB 拿同一組底牌，轉牌改變多少攤牌權益？',()=>['6h5d','5h3h'].flatMap(c=>
        [1,3].map(i=>[boardText(c)+' 轉 '+boardText(cards[i]),equity(leads[i],c)])),
        '一手靠公共牌成對大幅改善，一手靠公共牌連起來。整體平均接近，是因為兩手都算在同一份範圍裡，並不表示每一手都想用同一個價格。'),
        riverStudy:{board:nodes[six].board,seats:['BB','BTN'],hands:[['6h5d','As6h','5h3h'],['Ah8d','Ac6d','8d8c']],initial:'8h'}},
      {title:'三條比葫蘆更常打半池，能向哪些 Ax 拿價值？',paragraphs:[
        '回到 6☘️，把 6❤️5🔷 換成 A♠️6❤️。你現在有三張 6 加一對 A，輸給 AA。兩手都拿走一張 6，葫蘆卻還多拿了一張 A。這對準備下注的人有什麼影響？',
        '固定 6❤️5🔷，BTN 還有約 166.92 組能和你一起走到這裡，裡面約 43.92 組帶 A。固定 A♠️6❤️，總數約 156.43 組，帶 A 的只剩約 29.60 組。這裡把兩對、葫蘆也算進去，先看能拿到多少張 A，沒有把它們都當成會跟的頂對。',
        '例如 BTN 拿 A♠️8🔷，對 6❤️5🔷 只剩兩張 A 能反超，但他看不到你的三條。你也可能拿剛才的 5❤️3❤️ 打半池，這次反而是 A8 大幅領先。若你自己有 A♠️，這組可能跟注的牌就完全不在了。',
      ],chart:chart('6☘️ 上，扣掉大盲底牌後，BTN 有多少牌帶 A？',()=>byHand(['6h5d','As6h'],c=>{
        const rows=opponents(six,c);
        return pct(mass(rows.filter(r=>r.key.includes('A')))/mass(rows));
      }),'拿到更強的牌，也可能擋住對手有理由繼續的組合。剩下的 K high、口袋對若願意面對小注多留一次，葫蘆就有理由先打小一點。')},
      {title:'轉牌打 2.4bb 或 6bb，河牌全下還要打多大？',paragraphs:[
        '大盲整體約三分之二打 2.4bb，將近三成打 6bb。小注被跟後，河牌底池 16.8bb，還剩 22.35bb。想把籌碼打完得下超池。半池被跟，河牌再推只要約 80% 底池。',
        '6❤️5🔷 幾乎都先打半池，A♠️6❤️ 卻幾乎都打 2.4bb。別忘了三條還輸給一部分更好的 6。拿著 6❤️5🔷，BTN 若是 A☘️6🔷，河牌一張 5 也只讓你湊成 6 帶 5 的葫蘆，仍輸給 6 帶 A。',
      ],chart:chart('轉 6☘️，兩手強牌各用多少小注和半池？',()=>['6h5d','As6h'].flatMap(c=>[
        [boardText(c)+' 2.4bb',rate(six,c,'R2.4')],[boardText(c)+' 6bb',rate(six,c,'R6')],
      ]),'同樣很常主動下注，三條傾向早點把底池造大，葫蘆更常把大注留給下一街。這是兩組實際花色，先別套到所有三條。','raise')},
      {title:'少用一次半池，哪手真正損失比較多？',paragraphs:[
        '把打 6bb 的 EV 減掉過牌的 EV。最需要主動出手的反而是 5❤️3❤️。直接打半池比過牌多約 0.26bb，但打 2.4bb 也比過牌多約 0.28bb。兩個價格差距小，分頻可能受求解收斂影響。',
        '換 4❤️，6❤️5🔷 有一對 6，河牌來 3 還能成順。它約 86% 打小，打 2.4bb 卻只比過牌多約 0.007bb。真正要避免的是照著三條的打法繼續收半池，這時半池已經比過牌少約 0.14bb。',
      ],chart:chart('6☘️ 上，BB 打 6bb 比過牌多賺多少？',()=>byHand(['6h5d','As6h','5h3h'],c=>gain(six,c,'R6')),
        '大盲領先整段範圍，不代表所有強牌都應該加大。把想打掉的牌和想留下的牌分開，才知道為什麼有些弱牌更需要下注。',null,'bb')},
      {title:'已經從三條變成葫蘆，還怕 88 嗎？',paragraphs:[
        '轉 6☘️，把 BTN 換成 A❤️8🔷。大盲的 6❤️5🔷 要躲兩張 A。改拿 A♠️6❤️，牌堆只剩一張 A，翻出來兩家都是三張 A 帶兩張 6，只會平分。',
        '再試 BTN 的 8🔷8☘️。這時不管拿 65 還是 A6，都怕另外兩張 8。原來 A6 用的是三張 6 帶兩張 A，碰到三張 8 帶兩張 6，還是輸了。',
        '所以拿 A6 雖然比 65 安心，改善主要在碰到一張 A 時。偏偏手裡這張 A 又把願意看河牌的對手拿走不少。決定要不要把注碼從 20% 底池拉到半池，要同時看這兩件事。',
      ],chart:chart('固定大盲的底牌，對 BTN 兩類兩對的權益',()=>matchups(six,['6h5d','As6h'],[
        ['一張 A',(c,m)=>m===2&&c.includes('A')],['口袋對',(c,m)=>m===2&&c[0]===c[2]]
      ]),'只算現在剛好兩對的底牌。口袋對裡也有比 6 小的牌，補到三條仍未必能反超。')},
    ],
    rule:'轉牌讓大盲領先時，分開看頂端多了多少強牌、底端還有多少牌不想攤牌。再用對手還拿得到的牌選尺寸。',
    transfer:'4❤️ 讓 BB 做出最大順子。若他過牌，你能不能把 53 從他手裡拿掉？',
    resolution:'不能。光是 5❤️3❤️ 就還有 53.6% 過牌。下一篇坐到 BTN，看你也有很好的聽牌時，河牌來了到底能贏多少。',
  },
  {
    id:'branch-turn-wheel-straight',title:'同樣有十五張能補順或補花，BTN 為什麼拿 7❤️5❤️ 過牌，拿 8❤️5❤️ 卻常下注？',
    tags:[...tags,'75s','85s','聽牌','順子','阻擋'],
    ...scene(four,'7h5h',...bets,...leads),
    focusByNode:Object.fromEntries(leads.map(id=>[id,'53o'])),
    holding:'7h5h',
    intro:'30bb 單挑底池，BTN 拿 7❤️5❤️ 開到 2.1bb，大盲跟。翻牌 A🔷6♠️2❤️，對手過牌，你打 3.15bb，他跟。轉牌 4❤️，底池 12bb，BB 再過。你有雙頭順和同花聽牌，還有 24.75bb 可以打。',
    question:'把 7❤️ 換成 8❤️，還是有兩個點數能補成順子，也還能同花聽牌。哪手想先拿免費河牌？',
    feedback:'7❤️5❤️ 約 99% 過牌，8❤️5❤️ 約 99% 下注。這麼大的頻率差，如果只用「強聽牌可以打」來解釋，連哪手要打都猜不到。',
    sections:[
      {title:'先只看自己，兩手聽的張數一樣',followCombo:'7h5h',paragraphs:[
        '7❤️5❤️ 配公共牌的 6 和 4，手裡已經有 4、5、6、7。來 3 是 7 高順子，來 8 是 8 高順子。換 8❤️5❤️，要靠 3 補出 2 到 6，或靠 7 補出 4 到 8，這種兩邊各缺一張的牌叫雙卡順。',
        '先不看對方底牌。兩手各有八張能成順，九張能成同花，扣掉既能成順又能成花的兩張紅心，都是十五張。實際對大盲過牌後的範圍，估計能分到的底池也都在 38% 上下。',
        '這個過牌有明確的前提。翻牌你用 7❤️5❤️，約三分之一會打 3.15bb。輪到轉牌，大盲約 76% 過牌，你才有機會在這裡選擇免費看下一張。翻牌兩家都過，會是另一批底牌。',
      ],chart:chart('4❤️ 上，BTN 兩手聽牌的攤牌權益和下注頻率',()=>[
        ...['7h5h','8h5h'].map(c=>[boardText(c)+' 權益',equity(four,c)]),
        ...['7h5h','8h5h'].map(c=>[boardText(c)+' 下注',bet(four,c)]),
      ],'兩手的權益相差不到 0.5%，下注頻率卻相差 98.5%。先把「補到的機會」和「現在多放錢的好處」當成兩個問題。',[null,null,'raise','raise'])},
      {title:'第一個要找的對手，是翻牌只差一張 4 的 53',paragraphs:[
        '大盲在翻牌可以有十六組 53。每一組面對 3.15bb 都有自己的跟注比例，加起來約 13.90 組到了 4❤️。現在他們都是 6 高順子。BTN 在這份翻牌起始範圍裡，連同花 53 都沒有。',
        '大盲不一定會先下注。5🔷3☘️ 到轉牌約 69.5% 過牌，所有 53 一起算，過完還有約 8.68 組。你拿 7❤️5❤️，自己的 5❤️ 會拿掉對方的 5❤️3♠️、5❤️3🔷 等四種花色，依權重扣掉後還有約 6.77 組。',
        '換成 8❤️5❤️，拿走的四種 53 完全相同。連阻擋到的最大順子都一樣多，想找差別，就得看它留下來以後，兩手各自怎麼贏。',
      ],chart:chart('4❤️ 上，大盲還可能拿到多少組 53？',()=>{
        const count=rows=>round(mass(rows.filter(r=>r.key.startsWith('53'))));
        return [['過牌前',count(bbRange(leads[3]).rows)],['過牌後',count(bbRange(four).rows)],
          ...byHand(['7h5h','8h5h'],c=>count(opponents(four,c)))];
      },'前兩列看 BB 自己，後兩列再固定 BTN 底牌。被擋住的四種花色合計只值約 1.91 組，因為有時候它們早在前面的行動就分出去了。',null,' 組')},
      {title:'同一張河牌 3，這次可能只能平分',paragraphs:[
        '假設大盲拿 5🔷3☘️。兩家底牌和公共牌都已知，剩四十四張河牌。拿 7❤️5❤️，九張紅心都能贏。紅心之外還有三張 8，原本三張非紅心的 3 被對手拿走 3☘️，只剩兩張。合計十四張都能獨贏。',
        '拿 8❤️5❤️，九張紅心照樣贏，另外三張非紅心的 7 也贏。但河牌如果是 3♠️ 或 3🔷，雙方都只能湊出 2、3、4、5、6。這兩張只各拿半池，十二張贏加兩張平分，EV 相當於十三張贏。',
        '這種差別在抽順時很常見。你要的那張牌可能剛好讓對方也用上公共牌。即使對手已經拿著順子，補成比他高的順子，和補成同樣大的順子，河牌能向他拿到多少價值也不同。',
        '固定大盲拿 5🔷3☘️，把河牌 3♠️ 換成 3❤️，BTN 的 8❤️5❤️ 就從平分變成獨贏。兩家都能做成 6 高順，BTN 還能做成同花。算 outs 時，這張 3❤️ 算一次，而且要算在獨贏裡。',
      ],chart:chart('對上 5🔷3☘️，四十四張河牌折合幾張獨贏？',()=>byHand(['7h5h','8h5h'],c=>rivers(four,c,'5d3c')),
        '7❤️5❤️ 補到 3 能用上自己的 7。8❤️5❤️ 補到 3 卻用不到 8。這裡把平分各算半張，只比攤牌，還沒估誰會在河牌跟注。',null,' 張'),
        riverStudy:{board:nodes[four].board,seats:['BTN','BB'],hands:[['7h5h','8h5h'],['5d3c','As6d','Ah9h']],initial:'3d'}},
      {title:'再換大盲的底牌，十五張可以多到十八，也能少到六',paragraphs:[
        '固定你拿 7❤️5❤️。大盲拿 K🔷6☘️，原先十五張都能贏，另外三張 7 也能用較大的一對反超。換成 A♠️6🔷，一對 7 沒用了，連 A❤️ 和 6❤️ 都不能算。你會成花，對方卻剛好做出葫蘆。',
        '最麻煩的是 A❤️9❤️。對手已經有頂對，還在聽更大的紅心。河牌發任何一張紅心他都贏，只剩三張非紅心的 3 和三張非紅心的 8 能翻盤。這組牌在大盲的解裡，轉牌確實有約一半會過。',
        '反過來，如果大盲願意拿 K🔷6☘️ 這種牌 check-fold，你能立刻收下 12bb。若他常拿 A❤️9❤️ 過牌準備再加注，手上這副看起來很漂亮的聽牌，可能連買下一張都變得很貴。這兩種回應是用來評估方向的假設。',
      ],chart:chart('BTN 固定拿 7❤️5❤️，對不同大盲底牌能贏幾張？',()=>byHand(['Kd6c','As6d','5d3c','Ah9h'],c=>rivers(four,'7h5h',c)),
        '四組牌都確實能走到大盲過牌。這裡各算一次，是為了辨認哪些河牌乾淨。想回到整段過牌範圍，還得乘上每組出現的權重。',null,' 張')},
      {title:'如果 8❤️5❤️ 也過牌，到底會少賺多少？',paragraphs:[
        '回到真正的選擇。7❤️5❤️ 過牌的 EV 約 7.217bb，8❤️5❤️ 約 6.883bb。前者過牌多約 0.33bb。兩手直接攤牌的權益差了約 0.46%。就算把這點差距乘上 12bb，也不到 0.06bb。只用目前底池的攤牌份額，解釋不了整段差距。',
        '原因可以從下一街想。你在後面行動，過牌能確保看到河牌。補成更大的順子時有機會再收費，沒補中也能看大盲怎麼做。上面那組平分的例子說明兩手的河牌價值可能不同，卻不足以單獨證明這 0.33bb 是哪幾張牌造成的。',
        '8❤️5❤️ 約六成二打 3.95bb，這個動作只比過牌多約 0.002bb。就算選 EV 略高的 9.95bb，也只多約 0.010bb。非常接近的選擇會受求解收斂影響，拿頻率反推非做不可的程度，很容易看得太重。',
      ],chart:chart('轉 4❤️，BTN 先打出去比過牌多賺多少？',()=>['7h5h','8h5h'].flatMap(c=>[
        [boardText(c)+' 3.95bb',gain(four,c,'R3.95')],[boardText(c)+' 6.6bb',gain(four,c,'R6.6')],
      ]),'7❤️5❤️ 放棄免費河牌的代價比較明顯。8❤️5❤️ 在這兩個價格附近都很接近過牌，精確分頻的實戰重要性遠小於圖一看起來的差距。',null,'bb')},
      {title:'換掉 4❤️，看看免費河牌還值多少',paragraphs:[
        '轉 K🔷，7❤️5❤️ 既沒有紅心聽牌，也沒辦法靠一張河牌成順。此時攤牌權益只有約 15%，卻有六成多下注。打 6.6bb 比過牌多約 0.066bb。能讓 K 以下的高牌或部分小對棄掉，對這手牌就很有幫助。',
        '再看 6☘️，BTN 同樣常打，但有個很重要的分母。大盲在這張只過約 3.7%，我們看的全是那一小段過牌之後的決策。常遇到的情況其實是大盲已經先下注，你得重新衡量要不要跟注。',
      ],chart:chart('四張轉牌都等到大盲過牌，BTN 拿 7❤️5❤️ 的下注頻率',()=>byCard(bets,id=>bet(id,'7h5h')),
        '4❤️ 給了最多能贏的河牌，反而最少下注。9☘️ 上只等 8 補順也常過，所以聽牌減少本身並不足以推導該多詐唬。','raise')},
      {title:'那兩張平分，能解釋多少過牌價值？',paragraphs:[
        '把大盲所有 53 放回去。指定 BTN 拿 7❤️5❤️，對這批順子的權益約 31.8%。換成 8❤️5❤️，約 29.3%。大盲若拿 5🔷3☘️，剛才那兩張平分就解釋了少掉的一份。',
        '但大盲的 53 約 6.77 組，只占整個過牌範圍的 3.5% 左右。即使每次遇到它都多拿一份，先除以 44，再乘上 12bb 和遇到的機率，平均也只差約 0.01bb。',
        '這就知道該怎麼用這個例子了。它能提醒我們少算了哪些平分牌，卻不能解釋兩手過牌差了約 0.33bb。其他對手、河牌有沒有機會再收費，都還得算進去。',
      ],chart:chart('大盲過牌後，只有遇到 53 的那一部分能分回多少？',()=>byHand(['7h5h','8h5h'],c=>{
        const rows=opponents(four,c),chosen=rows.filter(r=>r.key.startsWith('53'));
        const rates=showdownRates(nodes[four].board,c,chosen.map(r=>r.combo));
        return round(nodes[four].pot*chosen.reduce((s,r,i)=>s+r.reach*rates[i],0)/mass(rows),3);
      }),'假設河牌不再下注。分子只算大盲拿 53 時 BTN 能分回的底池，分母是全部合法過牌，所以已經算入碰到 53 的機率。',null,'bb')},
    ],
    rule:'先找補中後會輸、會平分和能多拿一些價值的河牌，再比較過牌與下注的 EV。坐在後面，免費看到最後一張本身就是選項。',
    transfer:'同樣面對 5🔷3☘️，如果河牌從 3♠️ 換成 3❤️，拿 8❤️5❤️ 還會平分嗎？',
    resolution:'不會。雙方都有 6 高順子，你另外有五張紅心，這次獨贏。數河牌要讓同一張只算一次，再以能湊出的最大牌型判斷。',
  },
  {
    id:'branch-turn-wheel-diamond',title:'轉牌 K🔷，Q🔷J🔷 有同花聽牌，只拿一張方塊也值得打嗎？',
    tags:[...tags,'QJs','J8o','方塊','同花聽牌','阻擋'],
    ...scene(king,'QdJd',diamondReply,...bets,...leads),
    replyStudy:{id:diamondReply,combo:'QdJd'},focusByNode:{[diamondReply]:'54s'},
    holding:'QdJd',
    intro:'30bb，BTN 拿 Q🔷J🔷 開到 2.1bb，BB 跟。翻牌 A🔷6♠️2❤️，大盲過牌跟了 3.15bb。轉牌 K🔷，他再過。底池 12bb，兩家各剩 24.75bb。你還沒成對，卻同時聽到最大的同花和最大的順子。',
    question:'把 J🔷 換成 J❤️，還是有一張方塊，河牌來 T 也一樣成順。少一張方塊，少掉的只有同花聽牌嗎？',
    feedback:'Q🔷J🔷 每次都打，Q🔷J❤️ 卻幾乎全過。再看另一手 J8，反而是只有一張方塊的版本更常打。花色會改變你自己怎麼贏，也會改變對手能拿什麼跟你打。',
    sections:[
      {title:'先釐清 K 這張牌，究竟幫了哪一邊',followCombo:'QdJd',paragraphs:[
        '翻牌大盲過牌時，BTN 整體權益約 62%。打 3.15bb，被跟，再翻 K🔷，BTN 的權益只剩約 48%。大盲有很多 6 和 A 經過翻牌還在，原本跟進來的 KQ、KJ 這次也有一對了。',
        '大盲約 99.5% 過牌。BTN 在這之後還有約 54% 下注，最常用 6.6bb。拿 Q🔷J🔷，這次約 79% 打 6.6bb，約 21% 打 3.95bb。同樣沒中對，為什麼願意放這麼多錢？被跟甚至被加注，還有多少張牌能贏？',
        '讓翻牌行動完全相同，改發 9☘️。BTN 整體反而有約 69% 下注，這組 QJ 卻只打 2.4%。如果看到 K 是高牌就讓整段範圍加速，會和眼前的兩張牌得到相反結論。',
      ],chart:chart('BB 過牌後，BTN 拿 Q🔷J🔷 的下注頻率',()=>byCard(bets,id=>bet(id,'QdJd')),
        '四張轉牌裡，只有 K🔷 讓兩張方塊和兩張大牌同時發揮作用。拿它當代表，會高估其他 QJ 在這張 K 上能出的力。','raise')},
      {title:'桌面兩張方塊，手上還需要幾張才能聽花？',paragraphs:[
        '桌上有 A🔷、K🔷，手上再有 Q🔷、J🔷，河牌來任何方塊都能做出當下最大的同花。若是 T🔷，還直接湊出同花大順。扣掉重複的 T🔷，共有九張方塊加三張非方塊的 T。',
        '只把 J🔷 換成 J❤️，即使河牌再來方塊，加上手裡的 Q🔷 總共也只有四張方塊。這手能擋對手的同花，自己卻做不出來。換成 Q❤️J🔷 也是同樣的道理。',
        '固定大盲拿 A♠️8☘️，Q❤️J❤️ 只剩四張 T 能贏。換 Q🔷J🔷，就有十二張。若大盲拿的是有兩張方塊的 6🔷5🔷，Q❤️J❤️ 連 T🔷 都不能當成乾淨的順子牌。',
      ],chart:chart('轉 K🔷，四種 QJ 對大盲過牌範圍的攤牌權益',()=>byHand(['QhJh','QhJd','QdJh','QdJd'],c=>equity(king,c)),
        '從零張方塊換成一張，權益都在 27% 左右。從一張換成兩張，才跳到約 43%。同樣換一個花色，得到的贏法不同。')},
      {title:'既然能聽同花，換成 T🔷9🔷 也要打嗎？',paragraphs:[
        '對上大盲的 A♠️8☘️，T🔷9🔷 有九張方塊，卻沒有任何一張河牌能補順。對方如果只有 6☘️5♠️，你還能用三張 T、三張 9 反超，一共十五張。Q🔷J🔷 對同一手 65 也能靠兩個高張成對，又多三張非方塊的 T，一共十八張。',
        '現在把大盲的 6☘️5♠️ 換成 Q🔷6🔷。你拿 T🔷9🔷 時，河牌方塊幫兩家都做成同花，卻是你輸。這手只剩六張成對能贏。換你持有 Q🔷J🔷，大盲一開始就不可能拿到 Q🔷6🔷。',
        'T🔷9🔷 對整段過牌還有約 36% 權益，解裡卻約 98% 過牌。它很樂意免費看下一張。面對有一對又能做更大同花的牌，想靠下注讓對手棄牌、被跟還能安心等花，兩件事都比 Q🔷J🔷 難。',
      ],chart:chart('四十四張河牌裡，BTN 對一對 A 和一對 6 能贏幾張？',()=>['As8c','6c5s'].flatMap(other=>
        ['QdJd','Td9d'].map(c=>[boardText(c)+' 對 '+(other==='As8c'?'A8':'65'),rivers(king,c,other)])),
        '兩組對手分別是 A♠️8☘️ 和 6☘️5♠️。QJ 都多三張，並非多四張，因為 T🔷 已經算在做成同花的九張裡。',null,' 張'),
        riverStudy:{board:nodes[king].board,seats:['BTN','BB'],hands:[['QdJd','QdJh','Td9d'],['As8c','6d5d','6c5s']],initial:'4d'}},
      {title:'只拿一張方塊，能從對面抽走幾組同花聽牌？',paragraphs:[
        '先擺著 Q❤️J❤️。大盲過牌之後，兩張底牌都是方塊的還有約 23.69 組。把 J 換成方塊，就拿掉了 J🔷6🔷 這種一對加同花聽牌，也拿掉了 J🔷2🔷 這種底對加同花聽牌。',
        '只換 Q🔷 擋掉的更多，但 Q🔷J❤️ 只有約 1.4% 下注，Q❤️J🔷 卻有約 20%。如果有人用「擋越多同花聽牌就打越多」解釋，這兩列已經是反例。',
        '先讓 BTN 拿 Q❤️J❤️，兩張方塊都留給對手。大盲拿 Q🔷6🔷 有一對加同花聽牌，拿 J🔷T🔷 還沒中對，卻也能等 Q 成順。遇到 6.6bb，兩手都跟 99.9%。擋掉這種牌，對手加注的機會會跟著變少嗎？',
      ],chart:chart('扣掉 BTN 的兩張底牌，BB 過牌後還有幾組方塊聽牌？',()=>byHand(['QhJh','QhJd','QdJh','QdJd'],c=>
        round(mass(opponents(king,c).filter(r=>diamonds(r.combo))))),
        '每組按它翻牌跟 3.15bb、轉牌過牌後的權重計算。只拿 J🔷 約少三組，Q🔷 約少四組半。拿兩張時，兩邊都會擋住的那組牌只能扣一次。',null,' 組')},
      {title:'把 QJ 換成 J8，這次一張方塊反而常打',paragraphs:[
        'J🔷8❤️ 對整段大盲過牌只有約 19% 權益。假如對方有 A♠️8☘️，發一張 J 根本不夠，河牌四十四張都贏不了。遇到 6☘️5♠️，才有三張 J、三張 8 共六張能反超。能打掉一對 6，現在就有很大的價值。',
        '拿 J☘️8❤️，大盲的 J🔷6🔷 就回來了。它有一對，還能補花。你河牌補 J 反而送他兩對，剩下能贏的 8 又不能是方塊，只剩 8♠️ 和 8☘️。大盲拿 J🔷6🔷 面對 6.6bb 有 99.4% 跟注。你拿 J🔷 雖然不能成花，卻剛好擋掉一手願意跟、河牌又很難讓你贏的牌。',
        '再把手牌換成 J🔷8🔷，對手多被擋住一些，你自己的權益更升到約 36%。這手卻又多了過牌。前兩手過牌的 EV 都在 1bb 上下，這手光過牌就值約 5.18bb，想下注得先贏過這個選項。',
      ],chart:chart('大盲過牌，BTN 三種 J8 願意下注多少？',()=>byHand(['Jc8h','Jd8h','Jd8d'],c=>bet(king,c)),
        '大盲面對 6.6bb，扣掉 J☘️8❤️ 時棄 36.40%，扣掉 J🔷8❤️ 時棄 37.10%。兩手下注頻率從 65.6% 跳到 99.7%，用同一個尺寸能爭取到的棄牌卻很接近。','raise')},
      {title:'打三分之一池，還是打半池多一點？',paragraphs:[
        '假設大盲只要不棄牌，你就輸掉這筆錢。打 3.95bb 搶 12bb，打平所需的棄牌率是 3.95 除以 15.95，約 24.8%。改打 6.6bb，同樣的門檻升到 35.5%。兩個門檻都還沒把過牌可能贏的錢算進去。',
        '拿 Q🔷J🔷，打 3.95bb 比打 6.6bb 多約 0.004bb，這麼小的差距可能來自收斂誤差。換成 J🔷8❤️，這手有 6.4% 打 3.95bb，80.8% 打 6.6bb，這次打大比打小多約 0.079bb。',
        '先固定能查到大盲回應的 6.6bb。剛才拿來數勝張的 6☘️5♠️ 會棄 46.2%，有 49.8% 只跟，剩下才加注。這是一手原本能贏你、現在卻可能被打掉的第三對。只打 3.95bb 時，不能沿用這個棄牌率。',
      ],chart:chart('轉 K🔷，BTN 打 6.6bb 比過牌多賺多少？',()=>byHand(['QdJd','QhJh','Td9d','Jd8h','Jd8d'],c=>gain(king,c,'R6.6')),
        'J🔷8❤️ 領先過牌約 0.116bb，J🔷8🔷 卻只差約 0.006bb。後者下注的總 EV 更高，但免費看一張也能保留大部分價值。',null,'bb')},
      {title:'下注 6.6bb，擋住的是跟注還是加注？',paragraphs:[
        '回到兩組 QJ。先拿 Q❤️J❤️，這手在原解只有 0.3% 打 6.6bb。我們用它保留大盲所有的方塊聽牌，再換成 Q🔷J🔷，兩次都讓大盲照原來對這一注的打法回應。',
        '每一組方塊聽牌都乘上大盲過牌後的權重和跟注率。Q🔷6🔷 有約 0.98 組，J🔷T🔷 只有約 0.06 組。兩手雖然都跟 99.9%，擋掉一組 Q🔷6🔷，少遇到的跟注卻是擋掉 J🔷T🔷 的十六倍左右。',
        '兩張方塊一起拿走，會跟注的方塊聽牌從 20.07 組降到 13.39 組，會加注的卻只從 3.62 組變成 3.61 組。試著找一手沒有 Q、也沒有 J 的低方塊。大盲拿 5🔷4🔷 同樣有卡順和同花聽牌，面對這筆錢只跟 14%，另有 45.4% 加到 14.9bb，40.6% 直接推。',
      ],chart:chart('BTN 打 6.6bb，大盲拿兩張方塊跟注或加注的組數',()=>['QhJh','QdJd'].flatMap(diamondCounts),
        '每列左邊是 BTN 的底牌，數的是大盲的方塊。加注包含全下。Q🔷J🔷 擋掉大批願意跟的聽牌，卻沒有擋住 5🔷4🔷 這種很常加注的牌。',['call','raise','call','raise'],' 組')},
      {title:'為什麼遇到加注，Q🔷J🔷 反而更常贏？',paragraphs:[
        '現在只拿 Q🔷J🔷。對上大盲全部可拿到的牌，打 6.6bb 後約 37.54% 直接收池，52.06% 被跟，10.40% 被加注。大盲只跟，Q🔷J🔷 還有 33.13% 攤牌權益，剛才同樣常打的 J🔷8❤️ 卻只剩 6.46%。大盲若加注，Q🔷J🔷 的權益反而升到 36.77%。',
        '看看 5🔷4🔷。河牌 3☘️ 幫他補成順子，3🔷 卻讓你們同時成花，你的 Q🔷 贏。他能贏的只有三張非方塊的 3、三張 4 和三張 5。剩下三十五張全是你贏。換成 A♠️8☘️，這手有 86.3% 加到 14.9bb，13.3% 直接推。碰到這組加注，你卻只能贏十二張。',
        '大盲只跟的牌裡，連一對都沒有的只占 2.08%。換到加注那一批，這個比例升到 17.08%。把兩邊沒成對的手牌暫時拿掉，各自重新算一次。這時對跟注還有 32.30%，對加注只剩 27.51%，順序就反過來了。',
      ],chart:chart('固定 Q🔷J🔷，大盲至少有一對時，你還能分到多少底池？',pairedComparison,
        '每一組都先按大盲的行動加權，再發完四十四張河牌，平手各分一半。拿掉散牌只為檢查差距出在哪裡，保留其他牌的原始打法。',['call','call','raise','raise']),
        riverStudy:{board:nodes[king].board,seats:['BTN','BB'],hands:[['QdJd','Jd8h'],['5d4d','As8c','6d5d']],initial:'3d'}},
      {title:'大盲加到 14.9bb 和直接全下，能用同一個跟注門檻嗎？',paragraphs:[
        '如果大盲加到 14.9bb，你得補 8.3bb，跟完底池 41.8bb，還各有 9.85bb 能打河牌。只看發完牌的門檻約 19.86%，但下一街還有人能下注，不能單靠這個門檻決定跟棄。',
        '如果他直接推到 24.75bb，你得補 18.15bb，跟完底池 61.5bb。跟完就攤牌，打平所需的權益是 18.15 除以 61.5，約 29.51%。還要把剛才混在一起的加注拆開，只留全下那一批。',
        'Q🔷J🔷 對這批全下有 38.60% 權益。把 61.5bb 乘上這個比例，再扣掉要補的 18.15bb。從被推這一刻算，跟注比棄牌多拿約 5.59bb。換回 J🔷8❤️，雖然也常打 6.6bb，對全下只剩 15.36%，硬跟反而少拿約 8.70bb。',
      ],chart:chart('同樣打 6.6bb，BTN 對大盲兩種加注各有多少攤牌權益？',()=>['QdJd','Jd8h'].flatMap(c=>{
        const {actions}=replyEquity(diamondReply,c);
        return ['R14.9','RAI'].map(code=>[boardText(c)+(code==='RAI'?' 對全下':' 對 14.9'),
          pct(actions.find(a=>a.code===code).equity)]);
      }),'四列各自扣掉 BTN 的底牌，再按大盲選這個加注額的頻率加權。拿 Q🔷J🔷 時，大盲只有約 1.54% 直接推，不能把其他加注也算成同樣的價格。',['raise','jam','raise','jam'])},
      {title:'回到最常見的跟注，大盲也有兩張方塊怎麼數？',paragraphs:[
        '把大盲的 6☘️5♠️ 換成 6🔷5🔷，面對 6.6bb 從約一半跟注變成 99.4% 跟。你拿 Q🔷J🔷，剩下能成花的方塊從九張減成七張。這七張都是你贏，另有三張非方塊 T、三張 Q、三張 J，合計十六張。',
        '把 J🔷 換成 J❤️。非方塊 T 和三張 Q 還是好牌，J 卻只剩兩張能贏。河牌 J🔷 會讓對手成花，T🔷 也一樣。原來的十六張一下少了一半。',
        '最後退回大盲剛過牌的時候。只挑他有兩張方塊的牌，還沒管他會跟還是加。Q🔷J🔷 對它們還有約 43% 權益，T🔷9🔷 則約 32%。這個差距除了同花聽牌大小，還包括未成花時誰能靠高牌、配對或順子拿到底池。',
      ],chart:chart('轉 K🔷，對大盲所有方塊聽牌的攤牌權益',()=>matchups(king,['QdJd','QdJh','Td9d'],[
        ['同花聽牌',diamonds]
      ]),'每手各自拿掉會撞牌的方塊組合。中間那手只帶一張方塊，同花聽牌的是大盲。')},
    ],
    rule:'先判斷自己能不能成花，再問手裡的方塊擋掉的是棄牌、跟注還是加注。輪到你面對加注時，按對手真正加到的金額重算一次，才能判斷要不要再放錢。',
    transfer:'轉牌換成 9☘️，J🔷8❤️ 已經擋不到方塊同花。是否就該停下來？',
    resolution:'這組牌在 9☘️ 上仍然幾乎全打。下一篇直接看大盲面對 6.6bb 的回應，分辨哪些棄牌讓這一注值得。',
  },
  {
    id:'branch-turn-wheel-club',title:'大盲都棄牌約 37%，J high 為什麼比多了卡順的 T high 更常打？',
    tags:[...tags,'J8o','T8o','第二槍','詐唬','過牌加注'],
    ...scene(nine,'Jd8h',response,...bets,...leads),
    replyStudy:{id:response,combo:'Jd8h'},
    focusByNode:Object.fromEntries([response,...leads].map(id=>[id,'76o'])),
    holding:'Jd8h',
    intro:'30bb，BTN 拿 J🔷8❤️ 開到 2.1bb，大盲跟。翻牌 A🔷6♠️2❤️，對手過牌跟了 3.15bb。轉牌 9☘️，大盲再過。底池 12bb，兩邊還有 24.75bb。你沒中對，剩一張河牌也做不出順子或同花。',
    question:'如果想在這裡打 6.6bb，會不會更喜歡 T🔷8❤️？它至少多了四張 7 可以等。',
    feedback:'J🔷8❤️ 幾乎次次下注，T🔷8❤️ 卻有一半以上過牌。這次有大盲面對 6.6bb 的實際回應，可以把直接收池、被跟、被加注三種結果拆開來看。',
    sections:[
      {title:'先看打幾次，再看每次打多少',followCombo:'Jd8h',paragraphs:[
        '翻牌 BTN 拿 J🔷8❤️ 約三分之一打 3.15bb，T🔷8❤️ 也差不多。轉牌發 9☘️，大盲幾乎全過。現在 BTN 約 69% 會再打，其中最常選的是 6.6bb，第二個是 9.95bb。',
        '拿 J🔷8❤️，53.8% 打 6.6bb，43.4% 打 9.95bb，只有 0.3% 過牌。換 T🔷8❤️，55.9% 過牌，約三分之一打 9.95bb，只有 8.8% 打 6.6bb。兩手都會打 6.6bb，接下來就固定這個尺寸。',
        '如果轉牌換 K🔷，J🔷 能擋到對方的同花聽牌。9☘️ 已經是四種不同花色，這個用途完全消失，J8 卻還是一樣常打。兩次的理由得分開找。',
      ],chart:chart('翻牌打 3.15bb 被跟，再等到 BB 過牌。J🔷8❤️ 的下注頻率',()=>byCard(bets,id=>bet(id,'Jd8h')),
        '6☘️ 上大盲只有約 3.7% 過牌。這一列的低下注頻率，反映的是遇到那一小段過牌的決定，並不包括大盲已經先打出去的牌。','raise')},
      {title:'同樣是沒中，過牌能多換到幾張河牌？',paragraphs:[
        '先假設大盲是 A♠️8🔷。你拿 J🔷8❤️，河牌一張 J 贏不了頂對，發 8 反而讓他中兩對。剩下四十四張河牌一張都贏不了。換成 T🔷8❤️，四張 7 都能讓你補成 6 到 T 的順子。',
        '再換大盲拿 7♠️6❤️。他現在只是一對 6，兩種底牌都能靠自己的兩個點數成對反超。T8 還能多贏三張 7，第四張 7 已經在他手裡。',
        '回到大盲整段過牌。J8 估計攤牌權益約 20%，T8 則約 28%。過牌的 EV 分別約 1.35bb 和 3.17bb。T8 選擇不下注，本來就有比較值得等的下一張。',
      ],chart:chart('四十四張河牌裡，BTN 對這兩組實際過牌能贏幾張？',()=>['As8d','7s6h'].flatMap(other=>
        ['Jd8h','Td8h'].map(c=>[boardText(c)+' 對 '+(other==='As8d'?'A8':'76'),rivers(nine,c,other)])),
        '這裡的 A8 是 A♠️8🔷，76 是 7♠️6❤️。兩種底牌的高張有沒有用，取決於對手從哪一對開始。卡順多出來的勝張也可能已經被拿走。',null,' 張'),
        riverStudy:{board:nodes[nine].board,seats:['BTN','BB'],hands:[['Jd8h','Td8h'],['As8d','7s6h','5d3c']],initial:'7c'}},
      {title:'兩手打同樣大，哪一手比較容易當場贏？',paragraphs:[
        '對手只能看到 6.6bb，看不到你拿 J 還是 T。為什麼兩手算出來的棄牌率還會不同？你拿 J🔷，對手不可能也拿著 J🔷。換成 T🔷，被移除的就是另一批底牌。',
        '把大盲能拿到的每一組牌，乘上它到達這裡的權重和面對 6.6bb 的棄牌率。J8 約有 95.53 組棄牌，T8 約有 98.20 組。各自除以大盲能拿到的全部組合，兩者都在 37% 附近。再看大盲的加注率，兩邊也都接近 14%。',
        '假設對方不棄牌你就一定輸，打 6.6bb 搶 12bb 需要約 35.5% 棄牌。兩手都超過這個門檻。然而拿 J8，這樣只賺約 0.27bb，還差過牌的 1.35bb 很遠。接下來非得把被留下以後的價值算回去。',
      ],chart:chart('BTN 打 6.6bb，扣掉自己底牌後，大盲怎麼回應？',()=>['fold','raise'].flatMap(k=>
        ['Jd8h','Td8h'].map(c=>[boardText(c)+(k==='fold'?' 棄':' 加'),pct(replyEquity(response,c)[k].share)])),
        '前兩列看 BB 棄牌，後兩列看他加注，都用 BB 的全部合法回應當分母。大盲另外約有一半只跟，不能因為兩手逼到的棄牌差不多，就跳過這一半的結果。',['fold','fold','raise','raise'])},
      {title:'想打掉的是哪幾手？先從 K high 找到第三對',paragraphs:[
        '大盲的 K☘️Q❤️ 會全部棄牌。它現在贏你的 J high，讓它放棄很有價值。K☘️2🔷 已經有底對，面對這注仍有 56% 棄牌，平跟和棄牌的 EV 只差約 0.001bb。這就是半池多一點可以為難的牌。',
        '往上一階，Q☘️6🔷 和 6❤️5🔷 都是第三對，對上真正下注的範圍都有約 39% 權益，前者卻約四成棄牌，後者幾乎都跟。你如果拿 Q，會拿掉一些 BTN 用 Q8、QT 這類沒中的高張下注的機會。兩手各自跟注的 EV 只比棄牌多約 0.01bb 和 0.03bb，精確分頻還是要留點誤差。',
        '5🔷3☘️ 就是反例。它有約 79% 棄牌，但你拿 J high 本來就在它前面。逼它棄牌的好處是不用讓它補到 4、5 或 3，和打掉一對 6 的好處不同。',
      ],chart:chart('大盲拿這手，面對 BTN 6.6bb 的實際棄牌率',()=>byHand(['KcQh','Kc2d','Qc6d','6h5d','5d3c'],c=>rate(response,c,'F')),
        '5🔷3☘️ 剩下約兩成並沒有跟，幾乎都加到 14.9bb。打掉弱牌有好處，但對手也會挑一部分弱牌加注反擊。','fold')},
      {title:'對上大盲的過牌加注，J high 的攤牌權益怎麼反而上升？',paragraphs:[
        '大盲只跟，你的 J🔷8❤️ 約有 9.44% 攤牌權益。把範圍換成大盲加注，反而接近 20%。其中有 A☘️5♠️ 這種頂對，也有剛才願意把底池造大的 5🔷3☘️。抓到後者，J high 發完河牌有三十四張能贏。',
        '這是把牌翻開以後看到的結果。面對加到 14.9bb，你要再補 8.3bb，跟完底池 41.8bb，兩邊還各有 9.85bb。即使只用 8.3 除以 41.8 算出約 19.86%，也不能拿圖上的權益直接宣布能跟。還有河牌的下注，以及極少數直接全下的另一種價格。',
        'T8 對只跟的牌還有約 18%，對加注約 26%。兩手遇到加注的機率相近，遇到之後能分回的底池卻不同。有幾張河牌能反超，會同時影響現在下注的 EV 和遇到加注後的決定。',
      ],chart:chart('BTN 打 6.6bb，對 BB 跟注和加注的估計攤牌權益',()=>['call','raise'].flatMap(k=>
        ['Jd8h','Td8h'].map(c=>[boardText(c)+(k==='call'?' 被跟':' 被加'),pct(replyEquity(response,c)[k].equity)])),
        '兩手都對加注範圍有較高權益。比較大盲用哪些成牌跟注、哪些聽牌加注，就知道 J high 還能贏誰。這裡只算攤牌權益，BTN 面對加注還要另外決定是否跟注。')},
      {title:'把河牌下注拿掉一次，看看少算多少',paragraphs:[
        '做個簡化試算。大盲棄牌就收 12bb。大盲跟，假設河牌不再下注，把 25.2bb 乘上對跟注範圍的權益，扣掉自己剛放的 6.6bb。遇到大盲過牌加注，假設 BTN 一律棄牌，損失 6.6bb。三個結果各乘上實際發生的比例再相加。',
        'J8 的三筆約是多 4.43bb、少 2.07bb、少 0.93bb。按解裡的跟注權益和各行動權重計算，合計約 1.44bb，和原解的 1.42bb 很接近。T8 照樣算只得約 2.63bb，原解卻有 3.20bb。這次簡化連下注和過牌誰比較賺都會看反。',
        '原解裡，打 6.6bb 比過牌多的其實只有約 0.072bb 和 0.037bb。T8 下注比過牌略好，實際卻更常過。接近的 EV 和分頻可能受到收斂影響。試算同時拿掉了 BTN 面對加注的選擇和河牌的行動，沒辦法把少算的價值都歸給哪一項。',
      ],chart:chart('BTN 打 6.6bb，簡化試算和原解各值多少？',()=>['Jd8h','Td8h'].flatMap(c=>[
        [boardText(c)+' 試算',simplified(c)],[boardText(c)+' 原解',round(suitDecision(nine,c).ev[index(nine,'R6.6')],3)],
      ]),'試算使用保留五位小數的跟注權益。J8 這次碰巧算得接近。若拿同一個捷徑看 T8，就會低估約 0.57bb。這才是值得回頭研究後續行動的落差。',null,'bb')},
      {title:'只把加到 14.9bb 的選擇放回來',paragraphs:[
        '剛才假設遇到加注就棄牌。這次只改一件事，對方加到 14.9bb 就跟，直接全下仍然棄，河牌還是不再下注。要跟只差 8.3bb，所以跟注比棄牌多賺多少，要從最後 41.8bb 能分到的錢裡扣掉 8.3bb。',
        '單看加到 14.9bb 的那批牌，J8 約有 19.71% 權益，跟注比棄牌少約 0.06bb。T8 約有 26.19% 權益，跟注反而多約 2.65bb。像大盲的 A♠️8🔷 就有六成多會加到 14.9bb，T8 還能靠四張 7 反超，J8 已經沒救了。',
        '最後別忘了這一種加注只占所有回應的約 14%。乘回來，T8 打 6.6bb 的估值從 2.63bb 拉到約 3bb，仍低於原解的 3.20bb。我們還沒讓兩家用剩下的 9.85bb 打河牌。',
      ],chart:chart('BTN 打 6.6bb，兩種簡化打法各值多少？',()=>['Jd8h','Td8h'].flatMap(c=>[
        [boardText(c)+' 遇加就棄',simplified(c)],[boardText(c)+' 跟 14.9',simplified(c,true)]
      ]),'兩列都從轉牌打出 6.6bb 那一刻算起。這裡假設跟注後雙方在河牌都過牌。實戰中大盲還能再打，光看這兩列，還不能斷定 BTN 遇到加注該不該跟。',null,'bb')},
    ],
    rule:'復盤一手詐唬，先列出本來贏你卻願意棄牌的牌，再算被跟和被加注還能贏多少。最後把這筆收益和過牌比較。',
    transfer:'若對手把 K☘️2🔷 從混合跟棄改成幾乎都跟，哪一類下注更需要重看？',
    resolution:'先看 J8 這類主要想逼走小對、被跟後又少有勝張的牌。T8 還有卡順，過牌也值錢。只知道對方少棄牌一手，還不足以替整段範圍選好新的下注次數。',
  },
];
