import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import thin from '../../thin-replies.json' with {type:'json'};
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {replyEquity} from '../../reply-equity.js';
import {legalReplies,withThinReplies} from '../../reply-weights.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecision,suitDecisions} from '../../suit-decisions.js';
import {betAfterCheck} from './turn-responses.js';

const flop='c30-BTN-7d6c5c',lead=flop+'-vs-R1p9';
// Same 9.5bb pot, different aggressor. The old unsuffixed Kd is BB check/call.
const [king,low,paired,ace,nine]=['Kd','2h','7s','Ac','9c'].map(c=>lead+'-C-'+c);
const called=flop+'Kd',freeKing='xx-Kd',freePair=flop+'-X-X-7s';
const inPosition=nine+'-X',freeNine='xx-9c-X',price=inPosition+'-vs-R3p15';

function lesson(combo,topic,...nodeIds){
  return {tags:['Chip EV','30bb','BTN','BB','SRP','轉牌','765','領打',topic],
    nodeIds,spectrum:nodeIds[0],focus:handClass(combo)};
}
const round=(x,d=2)=>+x.toFixed(d);
const pct=x=>round(100*x);
const index=(id,code)=>nodes[id].actions.findIndex(a=>a.code===code);
const chance=(id,c,code)=>suitDecision(id,c).freq[index(id,code)];
const rate=(id,c,code)=>pct(chance(id,c,code));
const bet=(id,c)=>pct(1-chance(id,c,'X'));
const turnCard=id=>boardText(nodes[id].board.slice(-2));
function diff(id,c,a,b='X'){
  const {ev}=suitDecision(id,c);
  return round(ev[index(id,a)]-ev[index(id,b)],3);
}

function side(id,pos){
  return jointDeal(id).find(p=>p.pos===pos);
}
function equity(id,c){
  return pct(side(id,nodes[id].actor).rows.find(r=>r.combo===c).equity);
}
function hand(id,c,label){
  return [[label+' 權益',equity(id,c)],[label+' 下注',bet(id,c)]];
}
// A whole-range share counts joint legal deals. Once the reader holds two
// cards, the opposite range is instead conditioned on those exact blockers.
function straight(id,pos){
  const {rows}=side(id,pos);
  return pct(rows.reduce((s,r)=>s+(madeCategory(nodes[id].board,r.combo)===4?r.p:0),0));
}
function opponent(id,c){
  return legalReplies(c,jointDeal(id).find(p=>p.pos!==nodes[id].actor).rows);
}
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
function share(id,c,match){
  const rows=opponent(id,c);
  return pct(mass(rows.filter(r=>match(madeCategory(nodes[id].board,r.combo),r)))/mass(rows));
}
const river=(id,hero,villain)=>pct(showdownRates(nodes[id].board,hero,[villain])[0]);
const lowHands=['Qh7h','Qc7c','Jh8c','9h8s'];
function straightBet(id,keep=()=>true){
  return betAfterCheck(id,'3c2c',c=>madeCategory(nodes[id].board,c)===4&&keep(c));
}
const sevens=['Ac7h','Jc7h'];
const mixed=[null,'raise',null,'raise'];

// Split the actual fold mass at 3.15bb, including sub-0.5% check branches.
// Each bar has the same denominator: every legal reply to this exact bettor.
function responses(){
  const {actor,board,actions}=nodes[price],codes=actions.map(a=>a.code);
  const rows=withThinReplies({actor,board,actions:codes},suitDecisions(price),thin[price]);
  const fold=codes.indexOf('F');
  let high=0,pairOrBetter=0;
  for(const r of legalReplies('3h3d',rows)){
    const w=r.reach*r.freq[fold];
    if(madeCategory(board,r.combo)===0)high+=w;
    else pairOrBetter+=w;
  }
  const result=replyEquity(price,'3h3d');
  return [['棄高牌',pct(high/result.total.mass)],['棄一對以上',pct(pairOrBetter/result.total.mass)],
    ['跟注',pct(result.call.share)],['加注',pct(result.raise.share)]];
}

export const branchTurnSeven=[
  {
    id:'branch-turn-seven-king',title:'同樣打了 1.9bb，轉牌中 K 的大盲該不該再打？',
    aim:'用翻牌誰下注、誰跟注，判斷哪些較弱的牌會跟注新頂對的下注。',
    ...lesson('Kc9d','頂對',king,called,freeKing,flop,lead,flop+'-X',flop+'-XB'),
    holding:'Kc9d',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 K☘️9🔷 跟注。翻牌 7🔷6☘️5☘️，BB 領打 1.9bb，BTN 跟。轉牌 K🔷，底池 9.5bb，兩家各剩 26bb。',
    question:'如果翻牌改成 BB 過牌、BTN 打 1.9bb、BB 跟，轉牌一樣中頂對，差別在哪裡？',
    feedback:'這兩次 BB 的 K9 對上整個 BTN 範圍都有七成以上的攤牌權益。可是一邊幾乎每次都打，另一邊幾乎每次都過。要先把翻牌的下注者記對，才知道轉牌是誰手上有比較多順子。',
    sections:[
      {title:'大盲領打和過牌跟注，K9 都在嗎？',followCombo:'Kc9d',paragraphs:[
        '先固定 K☘️9🔷，把所有尺寸的下注加起來。圖上「領打」指 BB 在翻牌先下注被跟，「跟注」指 BB 在翻牌先過牌跟注。輪到轉牌，兩次都是 BB 先行動。',
        'K🔷 讓我們從 K high 變成頂對。原來靠一張 8 可以成順的機會也還在。領打後這手牌的權益約 75%，跟注後約 73%。光憑少掉的 2% 以上，很難想像同一手會改打得這麼保守。',
        '仔細看整個範圍。跟注後，連 BB 其他牌都幾乎不主動下注。這時得看看還有哪些強牌能和 K9 一起下注。光研究 9 這張踢腳還不夠。',
      ],chart:chart('轉牌 K🔷，BB 的總下注頻率',()=>[king,called].flatMap((id,i)=>{
        const line=i?'跟注':'領打';
        return [[line+' 全範圍',pct(1-nodes[id].actions[index(id,'X')].freq)],[line+' K☘️9🔷',bet(id,'Kc9d')]];
      }),'領打過的 BB 仍會過一半以上。K9 在這條線才是特別想打的那一手。','raise')},
      {title:'翻牌有順子，跟一手還是加回去？',paragraphs:[
        '回到翻牌。K☘️9🔷 大約六成領打。選擇過牌後遇到 1.9bb，也有一半多會跟，另外接近一半會加注。所以兩條路上都有 K9，留下來的分量卻不同。',
        '再看 BTN 的 9♠️8♠️。面對領打，這手最大順會拿將近一半去加注。改成 BB 過牌，BTN 有四成多直接用 1.9bb 下注。這兩個比例接近，分母卻不一樣，前者要跟所有跟注的牌一起進轉牌，後者只和同樣打 1.9bb 的牌一起進去。',
        'BB 也在分配順子。例如 4♠️3❤️ 面對 BTN 的 1.9bb，只留約一成跟注，其他大多加回去。直接輪到 BB 先打，卻有五成多會領打。這手小順正好說明，兩條線的強牌怎麼一開始就分流。',
      ],chart:chart('翻牌 1.9bb，分別看兩家選了什麼',()=>[
        ['BB K☘️9🔷 先打',rate(flop,'Kc9d','R1.9')],['BB K☘️9🔷 跟',rate(flop+'-XB','Kc9d','C')],
        ['BTN 9♠️8♠️ 跟',rate(lead,'9s8s','C')],['BTN 9♠️8♠️ 打',rate(flop+'-X','9s8s','R1.9')]
      ],'一手牌有多常走這個動作，還得放回整群選了同一動作的牌，才看得出濃度。',['raise','call','call','raise'])},
      {title:'底池沒變，順子多的那一方換了人',paragraphs:[
        '先把 K9 放回去，兩家各拿整個範圍來配。每組牌都按走到這裡的比例計算，牌張衝突的配對拿掉。現在看 K🔷 落下時，各家拿到順子的機會。',
        'K🔷 沒有補出新順子。換句話說，圖裡從大盲占優變成 BTN 占優，光靠回頭看翻牌的分配就能看懂。BB 領打過，轉牌能用不少順子跟 K9 一起下注。BB 跟過，反而要面對 BTN 更密集的順子。',
      ],chart:chart('轉牌剛發出，兩家各有多少順子？',()=>[king,called].flatMap((id,i)=>
        ['BB','BTN'].map(pos=>[(i?'跟注後 ':'領打後 ')+pos,straight(id,pos)])),
        '有強牌撐著同一個下注範圍，對手加注時才容易有牌繼續。光看 K9 領先多少弱牌，會漏掉這層風險。')},
      {title:'翻牌都過，反而要提防更多 K',paragraphs:[
        '拿回 K☘️9🔷。這次只數和我們不衝突的 BTN 底牌，依各自到達權重加總。分子只留恰好一對 K，兩對以上拿掉。多加一個翻牌雙過的對照，結果是雙過後最容易遇到另一手頂對。',
        '例如 K♠️Q♠️ 面對領打，翻牌接近九成直接棄掉。若 BB 先過，這組幾乎都能免費看到 K🔷。雙過後 BB 的 K9 約三分之一下注，底池也還只有 5.7bb。少了最頂端的順子，不代表踢腳大的 K 也少了。',
      ],chart:chart('BB 持 K☘️9🔷，BTN 恰有一對 K 的比例',()=>[king,called,freeKing].map((id,i)=>
        [['BB 領打','BB 跟注','雙方過牌'][i],share(id,'Kc9d',(k,r)=>k===1&&r.key.includes('K'))]),
        'K high 能不能免費看牌，會影響新頂對下注時，哪些較弱的牌會跟注。這裡也包含踢腳比 9 小的 K，不能把這一欄全算成 K9 落後的牌。')},
      {title:'打出去，哪些牌跟注對我們有利？',paragraphs:[
        '回到 BB 領打被跟的那桌。拿 A♠️7♠️ 或 A♠️8♠️ 當願意跟注的牌，前者河牌靠三張 A、兩張 7 反超，後者能靠 A、4 或 9 反超。一手原本的頂對，一手雙頭順聽牌，兩手都確實會跟翻牌。',
        '碰到 A♠️A❤️，除了兩張 K、三張 9，還有四張 8 可以成順。碰到 9♠️8♠️，卻只剩三張 8 能平分。圖裡固定兩家底牌，枚舉剩餘 44 張河牌，平手各算一半。這些是攤牌結果，這條線沒有 BTN 面對轉牌 5.2bb 的跟注表。',
        '把 BTN 固定在 AA，大盲的 K☘️Q🔷 只贏五張，K☘️9🔷 贏九張，換成 K☘️8🔷 還能贏十三張。三手都能靠 K 或踢腳反超，差的是能不能做順子。若對手原本就拿 9♠️8♠️，K8 改等三張 9 來分池，補到 4 做成小順仍舊輸。',
      ],chart:chart('領打後轉 K🔷，K☘️9🔷 對上不同底牌的權益',()=>['As7s','As8s','AsAh','9s8s'].map(c=>
        [boardText(c),river(king,'Kc9d',c)]),'河牌來 8，K☘️9🔷 對 AA 獨贏，對 9♠️8♠️ 平分。換 K☘️8🔷 面對 9♠️8♠️，補到 8 只有兩對，得等河牌來 9 才能平分。'),
        riverStudy:{board:nodes[king].board,seats:['BB','BTN'],hands:[['Kc9d','Kc8d','KcQd'],['AsAh','As8s','9s8s']],initial:'8c'}},
      {title:'最後才來決定要打多大',paragraphs:[
        '領打被跟後，K☘️9🔷 在轉牌約三分之二打 5.2bb。翻牌過牌跟注那條線只開了 1.9bb、4.75bb 和全下，沒辦法直接比較同樣打 5.2bb 的結果。可以固定兩邊都有的 1.9bb，各自和過牌比 EV，也就是 EV。',
        '領打後，小注和過牌只差約 0.002bb，這麼小的差距可能有收斂誤差。若大盲翻牌改成過牌跟注，轉牌打同樣的 1.9bb，卻比過牌少賺 0.044bb。實戰先把兩條線分開，再決定哪些頂對值得自己把底池造大。',
      ],chart:chart('K☘️9🔷 下注相對過牌的 EV 差',()=>[
        ['領打後 5.2',diff(king,'Kc9d','R5.2')],['領打後 1.9',diff(king,'Kc9d','R1.9')],
        ['跟注後 1.9',diff(called,'Kc9d','R1.9')]
      ],'先在同一個決策裡和過牌比，才能看出這筆投入值不值得。兩條線能選的尺寸也會影響解。',null,'bb')},
    ],
    rule:'同一個底池先回想誰主動放錢、誰有機會加注卻只跟。再用頂端還留多少強牌，判斷中段要不要先做價值下注。',
    transfer:'如果對手拿順子遇到領打幾乎都只跟，K9 還能照原來的頻率打第二槍嗎？',
    resolution:'原本會加注的順子現在也會留到轉牌。先下修對手跟注範圍裡弱牌的占比，再看他是否仍願意拿一對 7 或聽牌跟轉牌這一注。只改第一個假設，還算不出新的最佳尺寸。',
  },
  {
    id:'branch-turn-seven-jam',title:'轉牌 2❤️，Q7 有同花聽牌反而不推？',
    aim:'分辨急著收掉底池的頂對，和願意讓對手多看一張牌的價值牌。',
    ...lesson('Qh7h','超池全下',low,king,paired,flop,lead),
    holding:'Qh7h',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 Q❤️7❤️ 跟注。翻牌 7🔷6☘️5☘️，BB 領打 1.9bb 被跟。轉牌 2❤️，底池才 9.5bb，BB 卻直接推了剩下的 26bb。',
    question:'連翻牌就有的最大順都沒這麼打，為什麼一對 7 反而想打到接近三倍池？',
    feedback:'目前領先，不見得要急著全下。先把對手的牌分成兩類。遇到比我們差的牌，讓他多看一張有多危險？遇到很強的牌，自己還能靠什麼反超？',
    sections:[
      {title:'先把兩組 Q7 放在一起',followCombo:'Qh7h',paragraphs:[
        '兩組翻前都是 Q7 同花色，翻牌的領打率都在四成一左右。到了 2❤️，Q❤️7❤️ 只有頂對，就算河牌再一張紅心也湊不成花。Q☘️7☘️ 除了頂對，還有梅花聽牌。',
        '整體來看，BB 約 73% 繼續下注，全下只占所有決策的 11%。把牌拆開看，沒同花聽牌的 Q7 全部直接推，有同花聽牌的 Q7 一次也不推。再挑兩手放在旁邊，連 J high 都比最大順常推。',
      ],chart:chart('2❤️，BB 面對 9.5bb 底池直接推 26bb',()=>lowHands.map(c=>[boardText(c),rate(low,c,'RAI')]),
        '全下同時容納頂對和還沒中的聽牌。若只用「敢推多少錢」替手牌排強弱，會把最大順排到最後。','jam')},
      {title:'拿最大順，對方多看一張的成本有多高？',paragraphs:[
        '先假設雙方都不再下注，直接發完河牌。9❤️8♠️ 對 BTN 翻牌跟進來的範圍，權益接近 96%。對手拿兩張高牌，就算河牌中對，也沒辦法贏走底池。能讓這些牌留著再跟注一筆，自然有價值。',
        '換成 Q❤️7❤️，連 A high 都可能有不少勝張。全下能保護多少 equity，還得看對手會拿哪些聽牌跟注。',
      ],chart:chart('同四手牌，對 BTN 翻牌跟注範圍的權益',()=>lowHands.map(c=>[boardText(c),equity(low,c)]),
        'J❤️8☘️ 的權益不到三分之一，即使和頂對用同一個尺寸，也更需要讓目前領先 J 高的牌棄掉。')},
      {title:'只換兩個花色，對手就少四張勝張',paragraphs:[
        'BTN 拿 A♠️8♠️，面對翻牌領打每次都跟注。對上 Q❤️7❤️，四張 4、四張 9 可以成順，三張 A、三張 8 也能反超，加起來有十四張。轉牌看起來只掉了張小 2，這手 A high 仍能拿走接近三分之一的底池。',
        '改拿 Q☘️7☘️。剛才的 4☘️、9☘️、A☘️、8☘️ 都會幫大盲成花，十四張剩十張。再把 BTN 換成 9🔷8🔷，這手翻牌約七成跟，順子已經做好了。紅心 Q7 追不上，梅花 Q7 卻還有九張花。',
        '同一副同花聽牌既能保住原來領先的牌，也能救回原來落後的牌。打小一點讓較弱的牌願意跟注，在這兩種情況下都比較能接受。',
      ],chart:chart('固定 BTN 底牌，BB 兩組 Q7 各有多少權益？',()=>['As8s','9d8d'].flatMap(v=>['Qh7h','Qc7c'].map(h=>
        [boardText(h)+' 對 '+boardText(v),river(low,h,v)])),
        '每列都固定雙方手牌，剩 44 張河牌。圖裡的 A8 和 98 確實到得了轉牌，還不知道它們各有多常跟注全下。'),
        riverStudy:{board:nodes[low].board,seats:['BB','BTN'],hands:[['Qh7h','Qc7c','Jh8c'],['As8s','AsAd','9d8d']],initial:'4c'}},
      {title:'J high 靠哪幾張牌和頂對一起推？',paragraphs:[
        'J❤️8☘️ 在這張 2❤️ 上聽雙頭順。遇到 A♠️A🔷，四張 4、四張 9 都能贏。遇到 A♠️8♠️ 就麻煩了，兩手用的是同一張 8，補到順子也只能平分。只有三張 J 能讓它獨贏。',
        '8☘️ 還有一個作用。固定大盲的底牌，把 BTN 每一組 98 依翻前和翻牌走到這裡的比例加起來。兩手 Q7 都沒擋掉 98，拿 J❤️8☘️ 則拿走了包含 8☘️ 的幾組順子。',
        '這也會擋掉一些跟翻牌的聽牌，例如 A☘️8☘️。少碰到最大順只是其中一個有利條件，要是同時少了不少原本會棄牌的組合，詐唬的好處就得打折。',
      ],chart:chart('BB 換一手牌，BTN 還有幾組 98？',()=>lowHands.slice(0,3).map(c=>[
        boardText(c),round(mass(opponent(low,c).filter(r=>r.key.startsWith('98'))))
      ]),'同樣兩組 Q7，對手的最大順一組都沒變。這兩手全下率的落差，不能歸給擋順子。',null,' 組')},
      {title:'全下值多少，拿有機會打的尺寸來比',paragraphs:[
        '若 BB 推 26bb，BTN 跟注要拿 26bb 爭最後的 61.5bb，打平要約 42.3% 權益。BTN 的 A♠️8♠️ 和 T♠️8❤️ 對 Q❤️7❤️ 都有十四張勝張。但遇到 J❤️8☘️ 這類全下，A high 領先，T high 卻落後。對上大盲整個全下範圍，前者有 44.2% equity，後者只剩 27.5%。大盲拿 Q❤️7❤️ 全下，能向前者拿價值，同時打掉後者。',
        '改從 BB 的選擇看。圖裡固定拿全下和打 7.9bb 比。Q❤️7❤️ 全下約多 0.058bb，Q☘️7☘️ 全下卻少了約 0.72bb。後者約三分之二打 7.9bb，剩下打 5.2bb，這兩個尺寸的 EV 差不到 0.001bb。',
      ],chart:chart('轉牌 2❤️，BB 全下比打 7.9bb 多賺多少？',()=>lowHands.map(c=>[
        boardText(c),diff(low,c,'RAI','R7.9')
      ]),'簡化策略時，優先避免把強聽牌和最大順全部推走。兩個一般尺寸的小差距可能有收斂誤差，記錯那個比例的代價小得多。',null,'bb')},
      {title:'同樣拿 Q❤️7❤️，換一張轉牌就不能照推',paragraphs:[
        '換成 K🔷，原先要保護的頂對變成中對，BTN 跟翻牌的 K high 有一部分已經反超。這時 BB 約一半過牌，另外多用 3.15bb 或 5.2bb。假如打很大會把較弱的牌打掉，留下強 K 和順子，反而容易讓自己吃虧。',
        '轉 7♠️ 恰好相反，現在是三條。BTN 的兩張高牌就算中對也追不上，BB 可以把 5.2bb、7.9bb 當主要價值下注尺寸。從中對到三條，牌力差這麼多，兩邊卻都不選全下。',
      ],chart:chart('Q❤️7❤️ 換轉牌，全下相對過牌的 EV 差',()=>[low,king,paired].map(id=>[
        turnCard(id),diff(id,'Qh7h','RAI')
      ]),'往上變成很穩的強牌，往下變成容易被更好牌跟住的中對，都可能離開超池全下的範圍。',null,'bb')},
      {title:'推了以後，真的希望 A high 棄牌嗎？',paragraphs:[
        '回到 2❤️，固定 BTN 拿 A♠️8♠️。假設 BB 推了 26bb，碰到棄牌就拿 9.5bb。如果對方願意跟，BB 得先從 61.5bb 裡分回自己放進去的 26bb，再拿到原來的 9.5bb，才和對方棄牌一樣好。門檻是 35.5 除以 61.5，約 58%。',
        'Q❤️7❤️ 有三十張能贏，超過這個門檻。把 A8 打到棄牌能避免被反超，但它願意跟注 26bb 來追，對我們更好。換成 J❤️8☘️ 只剩三張能贏，另八張平分，才真的很需要這手 A high 棄牌。',
        '所以看到對手多跟了幾手聽牌，先別把全下整體調少。先找出哪些牌推了希望被這些聽牌跟住，哪些牌一被跟就很吃虧。',
      ],chart:chart('只對 A♠️8♠️，跟注全下比棄牌讓 BB 多賺多少？',()=>lowHands.slice(0,3).map(c=>
        [boardText(c),round(showdownRates(nodes[low].board,c,['As8s'])[0]*61.5-26-nodes[low].pot)]),
        '每列都假設錢已經推進去。這個比較沒有把全下和打 7.9bb 放在一起，也沒有預測 A8 真正會跟幾次。',null,'bb')},
    ],
    rule:'先找仍領先、又怕對手多看一張的牌，再檢查有沒有其他尺寸可以讓更差的牌留下來。',
    transfer:'如果對手拿兩張高牌在翻牌就常常棄牌，Q❤️7❤️ 到 2❤️ 還那麼需要保護嗎？',
    resolution:'能趁現在趕走的高牌少了，剩下的範圍也可能更強。先確認留下多少順子聽牌、同花聽牌和更差的一對，再重新評估超池的好處。這裡只驗到了 BB 的決策，沒有 BTN 面對 26bb 的實際分配。',
  },
  {
    id:'branch-turn-seven-trips',title:'轉牌配 7，為什麼 A7 等人打，J7 卻自己收費？',
    aim:'把三條的踢腳、擋住的跟注組合和過牌後的下注來源拆開看。',
    ...lesson('Ac7h','三條',paired,paired+'-X',freePair,flop,lead),
    holding:'Ac7h',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 A☘️7❤️ 跟注。翻牌 7🔷6☘️5☘️，BB 先打 1.9bb、BTN 跟。轉牌又來一張 7♠️，底池 9.5bb。',
    question:'把 A☘️ 換成 J☘️，還是三條，手上也都有一張梅花。先下注的理由會差多少？',
    feedback:'拿 A 的三條幾乎都過牌，拿 J 的三條幾乎都打。兩組對整個範圍的權益連 0.5% 都差不到。先看換掉一張 A 讓對手多出什麼，再走一步，確認我們過牌後究竟有誰會下注。',
    sections:[
      {title:'先確認這張 7 幫到誰',followCombo:'Ac7h',paragraphs:[
        '翻牌有一對 7 的牌，現在大多升級成三條。拿 76、75 則已經是葫蘆。按兩家能合法發到的底牌和沿路的權重計算，轉牌剛發出，BB 約 12% 是三條，BTN 約 4%。這裡把葫蘆、四條另外算。',
        '大盲的三條多，整體接近七成會下注。先挑一手看起來最適合做價值下注的 A7，再挑一手踢腳比較小的 J7。直接發完河牌，兩手平均都拿得到約 87% 的底池，一手卻幾乎全過，另一手幾乎全打。',
      ],chart:chart('BB 的三條，攤牌權益和主動下注頻率',()=>sevens.flatMap(c=>hand(paired,c,boardText(c))),
        '平均權益很接近，仍可能是對上不同的牌各自贏來的。下一步只換踢腳，重新數一次對手的牌。',mixed)},
      {title:'擋了梅花以後，還擋了什麼？',paragraphs:[
        '固定 BB 拿著 7❤️，再把另一張底牌從 A☘️ 換成 J☘️。每次都扣掉衝突的牌，將 BTN 每一組牌走到這裡的比例加總。若只數兩張梅花的聽牌，兩次都剩大約 21 組。',
        '可是拿著 A☘️ 時，BTN 不可能有 A☘️8☘️，卻能有 Q☘️J☘️。拿著 J☘️ 剛好相反。前一手還多了雙頭順，兩手雖然都叫同花聽牌，肯投進底池的錢可能差很多。',
        '再看口袋 A。BTN 的六組 AA 面對翻牌領打都跟。當 BB 拿走一張 A，只剩三張 A 可以配成三組。這是原本很可能願意再跟注的一群牌，現在少了一半。究竟少了多少跟注，還需要這個尺寸的回應才知道。',
      ],chart:chart('轉牌 7♠️，BTN 還剩幾組 AA 和兩張梅花？',()=>sevens.flatMap((c,i)=>{
        const rows=opponent(paired,c),name=i?'J7':'A7';
        return [[name+' 對 AA',round(mass(rows.filter(r=>r.key==='AA')))],
          [name+' 對梅花',round(mass(rows.filter(r=>r.combo[1]==='c'&&r.combo[3]==='c')))]];
      }),'兩手都擋掉一張梅花，卻沒有擋掉同一群聽牌。權重加總接近，裡面的牌仍然值得分開看。',null,' 組')},
      {title:'遇到另一手 7，才看得出踢腳的差別',paragraphs:[
        '固定 BTN 拿 K♠️7☘️，翻牌約 84% 跟進來。現在四張 7 都看見了。河牌再發一張 6 或 5，雙方都會拿同樣的葫蘆，六張牌平分。剩下三張 K 能讓 K7 贏 A7，三張 J 則讓 J7 贏 K7。',
        '這是 A7 特別樂意讓對方主動放錢的對局。可是固定 BB 拿 A☘️7❤️ 後，BTN 恰好是三條的比例只剩約 1.6%。A7 對另一手三條很有優勢，對整個範圍的平均權益卻只多一點點，就不難理解了。',
        '換成 BTN 的 9❤️8❤️，現在兩手都輸給順子。最後一張 7 能成四條，三張 6、三張 5 加上三張自己的踢腳都能做成葫蘆，兩手一樣有十張能反超。踢腳再大，也沒多出任何一張勝張。',
      ],chart:chart('固定 BTN，BB 兩組三條的攤牌權益',()=>['Ks7c','9h8h'].flatMap(v=>sevens.map(h=>[
        boardText(h)+' 對 '+boardText(v),river(paired,h,v)
      ])),'單挑某手牌的優勢要乘上遇到它的機會。手上的 7❤️ 拿走了僅剩兩張 7 的其中一張。'),
        riverStudy:{board:nodes[paired].board,seats:['BB','BTN'],hands:[['Ac7h','Jc7h'],['Ks7c','9h8h','As6s']],initial:'Kd'}},
      {title:'大盲真的過牌，誰會替我們把底池造大？',paragraphs:[
        '現在往下看實際的下一步。BB 過牌後，BTN 拿 A♠️6♠️ 會下注。這手牌對 BB 整個過牌範圍還有約 72% 權益，值得向較弱的對子和聽牌收費。偏偏這次遇到 A☘️7❤️，剩下 44 張河牌一張都救不了它。',
        '再比較兩組同花聽牌。Q☘️J☘️ 全過，A☘️8☘️ 卻幾乎都打 5.2bb 或 7.9bb。拿 A☘️7❤️ 過牌時，不能把後面這組積極的聽牌也算成能誘到的下注，因為 A☘️ 正在我們手裡。',
        '這個反例很重要。擋住一些可能跟注的牌，會降低先下注的吸引力。同時擋住一些會主動下注的牌，也會削弱過牌的收益。這兩個效果方向相反，最後要回來比 EV。',
      ],chart:chart('BB 過牌後，BTN 各手牌的下注頻率',()=>['As6s','Ks7c','QcJc','Ac8c'].map(c=>[
        boardText(c),bet(paired+'-X',c)
      ]),'這張圖從 BTN 的角度看，面對的是 BB 整批過牌。拿回任一組大盲底牌，都要先刪掉衝突的例子。','raise')},
      {title:'主動下注比過牌多賺多少？',paragraphs:[
        '把 BB 最常用的 5.2bb、7.9bb 分別和過牌比。A☘️7❤️ 兩個尺寸都少賺，J☘️7❤️ 則兩個都多賺。這裡能確認的是兩組三條的取捨方向，不能把整筆差額歸給那三組 AA。',
        'J☘️7❤️ 打 7.9bb 的次數還比打 5.2bb 多一點，EV 排名卻顛倒。差距只有約 0.014bb，可能受收斂誤差影響。先把哪一手三條留著過牌學好，比記兩個尺寸要怎麼混有用。',
      ],chart:chart('轉牌 7♠️，BB 下注相對過牌的 EV 差',()=>sevens.flatMap((h,i)=>['5.2','7.9'].map(size=>[
        (i?'J7 打 ':'A7 打 ')+size,diff(paired,h,'R'+size)
      ])),'用過牌作基準，才會發現拿好踢腳過牌本身就很值錢。拿兩手下注的絕對收益互相比，回答不了這個決定。',null,'bb')},
      {title:'如果翻牌雙過，大踢腳還要等嗎？',paragraphs:[
        '同樣發 7♠️，翻牌雙過後底池只有 5.7bb。A☘️7❤️ 這次有一半自己打。BTN 的 9❤️8❤️ 在翻牌遇到過牌，幾乎一定下注，讓它留在雙過範圍裡的機會很少。兩次都中三條，等著對手下注的條件已經變了。',
        '這裡連底池大小也一起換了。如果轉牌再過一輪，到了河牌，想讓對手用較弱的牌跟一筆大注，就得打更高的底池比例。實戰遇到連 A6 都傾向過回來的對手，更要留意自己會不會錯過一街價值下注。',
      ],chart:chart('同一張 7♠️，換翻牌行動後 BB 的下注頻率',()=>[paired,freePair].flatMap((id,i)=>sevens.map(h=>[
        (i?'雙過 ':'領打 ')+boardText(h),bet(id,h)
      ])),'兩條線仍是 J7 比 A7 常打，差在 A7 過牌的吸引力。記住主要方向，遇到小底池再重估程度。','raise')},
      {title:'換掉 A☘️，整體真的更容易等到一注嗎？',paragraphs:[
        '回到翻牌領打被跟，轉牌 BB 過牌的 9.5bb 底池。先固定 BB 的 7❤️，分別配上 A☘️ 和 J☘️。刪掉互相撞牌的組合，再用 BTN 一路走來的分量乘上各自下注的頻率。只看有記錄轉牌行動的組合，兩次略去的分量各約 0.01 組。',
        '先只看兩張梅花。換掉 A☘️ 後，這群牌下注的比例從約 33% 升到 38%。可是兩張梅花總共才二十一組左右，放回三百多組的整體範圍，兩次等到一注的機會都在 54% 左右。',
        '這也解釋了為什麼只挑 A☘️8☘️ 來看容易誤判。J7 放回了一手愛打的牌，卻沒有因此更常看到下注。要判斷值不值得慢打，接下來還要比較對方打多大，以及自己先打時還能找誰收費。',
      ],chart:chart('大盲過牌後，BTN 在各自這群牌裡有多常下注？',()=>sevens.flatMap(c=>[
        [boardText(c)+' 全部',betAfterCheck(paired+'-X',c)],[boardText(c)+' 同花聽牌',betAfterCheck(paired+'-X',c,v=>v[1]==='c'&&v[3]==='c')]
      ]),'同花聽牌那列只看兩張梅花的 BTN 底牌。約 33% 是這批牌會下注幾次，不能解讀成下注裡有三分之一在同花聽牌。','raise')},
    ],
    rule:'三條想慢打，先找出會主動下注而且輸給我們的牌。手上的踢腳擋掉哪些願意跟注的牌、哪些詐唬，都要算一次。',
    transfer:'如果對手拿到同花聽牌都喜歡 check back，拿 A7 是否就該全部先打？',
    resolution:'還得看對手會不會主動用兩對或更小的三條做價值下注，以及面對下注願不願意跟。少了一群詐唬，會讓過牌吸引力下降，但還不足以推出一律下注。',
  },
  {
    id:'branch-turn-seven-flush',title:'最小的同花，為什麼轉 A☘️ 等，轉 9☘️ 打？',
    aim:'固定一手小花，找出轉牌讓哪些較差的牌有理由繼續跟注。',
    ...lesson('3c2c','同花',ace,nine,ace+'-X',nine+'-X',flop,lead),
    focusByNode:{[ace+'-X']:'98s',[nine+'-X']:'98s',[lead]:'98s'},
    holding:'3c2c',
    intro:'30bb，BTN 開到 2.1bb，BB 拿 3☘️2☘️ 跟注。翻牌 7🔷6☘️5☘️，BB 領打 1.9bb、BTN 跟。轉牌 A☘️，終於等到同花，底池 9.5bb。',
    question:'如果同樣是第三張梅花，牌面改成 9☘️，這手小花想先下注的程度會差多少？',
    feedback:'兩張轉牌上，3☘️2☘️ 直接看到攤牌都有約九成權益。遇到更大同花的機會也幾乎沒變。差別藏在我們贏的那一邊，尤其是對手手上有一張 8 的時候。',
    sections:[
      {title:'先把翻牌的選擇固定',followCombo:'3c2c',paragraphs:[
        '3☘️2☘️ 在翻牌除了同花聽牌，任何一張 4 都能做成順子。BB 大約五次會有一次拿它領打，其他多半過牌。這裡只接著看先打 1.9bb 又被跟的那一次。',
        'A☘️ 來了，BB 有約 98% 過牌。9☘️ 來了，卻有九成直接打 5.2bb。兩次都拿著當下能做出的最小同花，底池、後手和前面的行動也完全一樣。',
        '假如在 A☘️ 常常撞到大花、在 9☘️ 卻很少撞到，這兩手的平均權益還有可能這麼接近嗎？其他牌的變化也許剛好抵銷了這個差別，得直接數對手的牌才能確認。',
      ],chart:chart('BB 拿 3☘️2☘️，換一張梅花的差別',()=>[ace,nine].flatMap(id=>
        hand(id,'3c2c',turnCard(id))),
        'BB 所有手牌的下注頻率從約 27% 變成 36%，遠不及這組小花的落差。只記「第三張梅花要減速」，會錯過這次價值下注。',mixed)},
      {title:'大花差不多，順子卻多出一大截',paragraphs:[
        '固定大盲拿 3☘️2☘️。扣掉跟底牌和公共牌重複的組合，再按 BTN 每一手牌走到轉牌的頻率計算。每手只算最好的牌型。像 8☘️7☘️ 在 A☘️ 上是同花，在 9☘️ 上是同花順，兩次都不列入一般順子。',
        'A☘️ 上，BTN 拿 J♠️8♠️ 還只是 J high 聽兩頭。換成 9☘️ 就做成 9 高順。這種只靠一張 8 就升級的牌很多。BTN 拿順子的比例從不到 2% 變成兩成，同花以上卻都在 5% 附近。',
        'BTN 從聽牌變成順子，現在更有理由繼續跟注，我們的小同花就有機會拿到更多價值。不過這兩成算的是轉牌剛發出時 BTN 有多少順子。打 5.2bb 能留下其中幾手，還要看對手怎麼回應。',
      ],chart:chart('BB 拿最小花，BTN 的順子和同花各占多少？',()=>[ace,nine].flatMap(id=>{
        const card=turnCard(id);
        return [[card+' 順子',share(id,'3c2c',k=>k===4)],[card+' 花以上',share(id,'3c2c',k=>k===5||k===8)]];
      }),'拿小花時，多一群會擔心輸給花、卻仍能贏過兩對和暗三條的牌，會改變主動收費的時機。')},
      {title:'這手小花還怕什麼河牌？',paragraphs:[
        '先留在 A☘️。BTN 的 A♠️8♠️ 有頂對加雙頭順，卻沒有一張河牌能贏這手花。K☘️J❤️ 連一對都沒有，反而有機會反超。剩下七張梅花，其中六張會讓 BTN 做出更大的花。',
        '少算的那張是 4☘️。它會把我們的 2☘️3☘️ 和公共牌的 5☘️6☘️ 連起來，做成 6 高同花順。就算對手已經有 K☘️Q☘️，河牌發這張仍然是我們贏。偏偏遇到 8☘️7☘️，這張又會讓對方做出 8 高同花順。',
        '若 BTN 拿 A♠️A❤️，反而要防公共牌配對。一張 A 能讓對手做成四條，7、6、5 各三張能成葫蘆。這十張和剛才怕的第四張梅花，來源完全不同。',
      ],chart:chart('轉 A☘️，3☘️2☘️ 對上各手牌的攤牌權益',()=>[
        'As8s','KcJh','AsAh','KcQc','8c7c'
      ].map(c=>[boardText(c),river(ace,'3c2c',c)]),
        '固定雙方底牌，逐張發完剩下的 44 張。小花對大花還可能有一張能救，要看對手的兩張梅花能不能也連上。'),
        riverStudy:{board:nodes[ace].board,seats:['BB','BTN'],hands:[['3c2c','Kc2c'],['9c8c','8c7c','AsAh']],initial:'4c'}},
      {title:'對手有位置又拿到順子，會主動下注嗎？',paragraphs:[
        '這一步可以直接查 BB 過牌後的決策。BTN 拿 9❤️8❤️，轉 A☘️ 仍是牌面最大的順子，雖然怕花，還是幾乎每次都下注。換成 9☘️，許多拿 8 的牌跟它平分，T8 甚至能做更大的順子。這組 98 乾脆全部 check back。',
        '再看 A❤️7❤️。轉 A☘️ 成了兩對，對手拿小同花過牌，A❤️7❤️ 就很常主動下注。轉 9☘️ 則只剩一對 7，還沒有梅花，幾乎都過。這兩個例子提醒我們，對手願意自己下注的那一段會換人。',
        '9☘️ 這張轉牌，BB 過牌，BTN 拿 9❤️8❤️ 也會過牌。BB 想在這一街向這手順子拿價值，就得自己先打。至於打多大對方才願意跟，還要看他面對不同尺寸的回應。',
      ],chart:chart('BB 過牌後，BTN 拿 A7 或 98 的下注頻率',()=>[ace,nine].flatMap(id=>['Ah7h','9h8h'].map(h=>[
        turnCard(id)+' · '+boardText(h),bet(id+'-X',h)
      ])),'兩次都是同一手順子，差在有多少人也能做一樣大的順子。這會改變它在有位置時主動做價值下注的意願。','raise')},
      {title:'拿實際尺寸檢查這個想法',paragraphs:[
        '固定打 5.2bb，分別和各自過牌的 EV 比。轉 A☘️，主動打這個尺寸約少賺 0.098bb。轉 9☘️，打出去多賺約 0.025bb。判斷方向確實換了，實際差距卻沒有九成和不到一成的下注頻率那麼誇張。',
        '9☘️ 上打 7.9bb 的 EV 還略高一點點，兩個尺寸相差約 0.001bb，可能是收斂誤差。這個結果適合拿來學什麼時候要自己先打，沒必要要求每次都精準選到 5.2bb。',
      ],chart:chart('3☘️2☘️ 打 5.2bb 相對過牌的 EV 差',()=>[ace,nine].map(id=>[
        turnCard(id),diff(id,'3c2c','R5.2')
      ]),'對手有不少順子會 check back，主動打 5.2bb 的理由就更充分。這裡還不能把全部 EV 差都歸給順子。',null,'bb')},
      {title:'A☘️ 上的小花常過，大花也要等嗎？',paragraphs:[
        '把 2☘️ 留著，另一張換成 K☘️ 或 Q☘️。這兩組在 A☘️ 都積極先打。K☘️2☘️ 現在是最大同花，能向較小的同花收費。Q☘️2☘️ 也只怕對方兩張梅花裡有一張 K☘️。',
        '同一張 A☘️，原本擔心撞上的一群牌，現在有不少成了最希望跟注的對象。換了底牌就得重數一次，再套剛才的判斷。',
      ],chart:chart('轉 A☘️，固定 2☘️ 只換另一張底牌的下注頻率',()=>['3c2c','Kc2c','Qc2c'].map(c=>[
        boardText(c),bet(ace,c)
      ]),'Q high 花比 K high 花更常主動打。能打贏哪些同花很重要，但不能光按點數大小替下注頻率排序。','raise')},
      {title:'9❤️8❤️ 會過回來，其他順子也一樣嗎？',paragraphs:[
        '把底牌換回 3☘️2☘️，假設 BB 過牌。逐組看 BTN 已經做成順子、還沒有同花的牌。轉 A☘️ 幾乎都會替我們下注。轉 9☘️，只剩約一半。這兩張轉牌各有約 0.01 組缺少行動紀錄，沒有放進計算。',
        '差別在 9☘️ 上更好看。把 T8 挑出來，最大順約九成自己打。其他順子只打四成多。拿 98 想找更差的順子跟注時，會發現不少拿 8 的牌跟我們一樣大，還要提防 T8 和同花。',
        '再把分母換回 BTN 所有能到這裡的牌。9☘️ 上剛好有順子卻過回來的，約占一成。這就是大盲如果也過，會錯過的一批潛在願意跟注的牌。',
      ],chart:chart('大盲過牌後，BTN 的順子有多少會主動打？',()=>[
        ['A☘️ 全部順子',straightBet(ace+'-X')],['9☘️ 全部順子',straightBet(inPosition)],
        ['9☘️ T8',straightBet(inPosition,c=>c.includes('T'))],['9☘️ 其他順子',straightBet(inPosition,c=>!c.includes('T'))]
      ],'後兩列拆開第二列。算平均時按各自走到轉牌的分量加權，T8 的分量比其他順子少得多。','raise')},
    ],
    rule:'先數有哪些更差的成牌，再看它們過到面前會不會自己下注。對手有牌願意跟注、卻常常 check back，才特別需要自己開價。',
    transfer:'如果對手連只有一張 8 的順子在 9☘️ 都會主動做價值下注，小花還要這麼急嗎？',
    resolution:'對手越常拿順子下注，我們過牌後越有機會讓他主動把底池造大。還得看對手願意打多大、被我們主動下注時如何回應，才能判斷過牌是否更好。這兩張轉牌只用到了各自的單一解。',
  },
  {
    id:'branch-turn-seven-threes',title:'轉牌三張梅花，33 打 33% 底池能逼掉一對 7 嗎？',
    aim:'從大盲的跟棄邊界，判斷小對子何時值得轉成詐唬。',
    ...lesson('3h3d','詐唬',inPosition,price,freeNine,nine,lead,flop+'-X'),
    replyStudy:{id:price,combo:'3h3d'},
    focusByNode:{[price]:'74o',[nine]:'74o'},
    holding:'3h3d',
    intro:'30bb，BTN 拿 3❤️3🔷 開到 2.1bb，BB 跟。翻牌 7🔷6☘️5☘️，BB 領打 1.9bb，BTN 跟注。轉牌 9☘️，BB 過牌，底池 9.5bb。',
    question:'拿著比公共牌都小的一對，又沒有梅花，打 3.15bb 是想讓誰棄牌？',
    feedback:'真正能逼退的牌裡，連 A 踢腳的一對 7 都有。換成看起來更弱的 74，大盲反而願意跟。從 33 還有多少攤牌價值開始看，就知道這條跟棄邊界為什麼值得找。',
    sections:[
      {title:'翻牌有沒有跟過一注，決定 33 還能不能等',followCombo:'3h3d',paragraphs:[
        '3❤️3🔷 面對翻牌領打，約三分之一跟注，其餘大多加回去。先沿著跟注這一支看。轉牌大盲過牌，33 幾乎都打，最常用 3.15bb，第二常用 5.2bb。',
        '如果翻牌 BB 先過，BTN 這手 33 約 93% 過牌。到了同一張 9☘️，BB 再過，這次 33 幾乎全部 check back。翻牌雙過後底池只有 5.7bb，不能把兩條線的 3.15bb 當同樣大小的下注。',
        '有趣的是，轉牌都等到 BB 過牌，翻牌跟過領打的 BTN 整體約 48% 下注。翻牌雙過後約 49%。兩個平均數字接近，倒是手上這一對 3 從差不多每次都打，換成差不多每次都過。',
      ],chart:chart('BB 轉牌過牌後，BTN 的 3❤️3🔷',()=>[inPosition,freeNine].flatMap((id,i)=>
        hand(id,'3h3d',i?'雙過後':'跟注後')),
        '權益較高的那次反而更常過牌。能免費看到河牌，保留原本贏得了的那些對局，本身就有價值。',mixed)},
      {title:'過牌靠什麼贏？先找還沒成對的牌',paragraphs:[
        '把 BB 的過牌範圍攤開，扣掉 3❤️ 和 3🔷，再按每組底牌一路走到轉牌又過牌的比例計算。翻牌雙過，留下來的高牌占了三分之一。翻牌領打被跟，這批牌只剩約七分之一。',
        '這裡的高牌是指還沒有一對，也沒做成順子或同花的牌。33 現在領先它們，卻還要看一張河牌。只要對手中到比 3 大的一對，或是手上的梅花補成花，原本領先的底池還是可能輸掉。',
        '另一端也有差。大盲先打過，到了 9☘️ 過牌，手裡還有超過四分之一的順子或更好。你很難指望他棄掉所有強牌。要找的是高牌和順子中間那一大段。',
      ],chart:chart('固定 3❤️3🔷，BB 過牌範圍的兩端',()=>[inPosition,freeNine].flatMap((id,i)=>{
        const label=i?'雙過':'跟注';
        return [[label+' 高牌',share(id,'3h3d',k=>k===0)],[label+' 順以上',share(id,'3h3d',k=>k>=4)]];
      }),'若對手只會棄掉高牌，33 能拿到保護，卻很難讓已經領先的牌棄牌。得往下查實際的回應。')},
      {title:'打 3.15bb，棄牌的七成已經領先我們',paragraphs:[
        '回到翻牌 BB 領打、BTN 跟注，轉牌 BB 過牌。這次有收錄 3.15bb 的回應，可以固定 BTN 拿 3❤️3🔷，逐組把大盲到達這裡的權重乘上跟、加、棄各自的頻率。即使一組牌很少走到這裡，也一併算進去。',
        '每一百次面對下注，大盲大約九次棄高牌，另外二十一次棄掉一對以上。這裡 BB 已經沒有任何口袋對，手上有一對至少是 5，所以後面這一批當下都領先 33。兩者加起來是約三成棄牌，單看棄牌的那群，才是約七成比我們好。',
        '假設對手只要跟注或加注你就輸，打 3.15bb 搶 9.5bb，棄牌率要約 24.9% 才打平。但拿 33 過牌也有收益，真實對局被跟也還能贏。超過這個門檻，只回答了那個簡化假設。',
      ],chart:chart('BTN 拿 3❤️3🔷 打 3.15bb，BB 如何回應？',responses,
        '前兩列都除以全部回應。把「棄一對以上」除以兩列棄牌的總和，才知道打掉更好牌的比例。',['fold','fold','call','raise'])},
      {title:'同一張 7♠️，為什麼 A 踢腳棄牌，4 踢腳跟？',paragraphs:[
        '換到 BB 的位置。面對 3.15bb，A❤️7♠️ 有 99.9% 棄牌，7♠️4🔷 卻有 99.8% 跟注。兩手對 BTN 整個下注範圍的攤牌權益都在 37% 附近。如果跟完就攤牌，跟注 3.15bb 爭 15.8bb，兩手都高於約 20% 的打平門檻。',
        '河牌卻還有一輪。遇到下一槍可能得放棄原本能贏的底池，跟錯也可能再輸一筆。這時，有機會補成強牌的 4 就值得多看一眼。',
        '7♠️4🔷 遇到這手 33，河牌來 3，大盲反而湊出 3 到 7 的順子，贏過三條。來 4，33 會贏，但我們自己拿掉一張 4。原本 A7 對 33 會輸給兩張 3、四張 4，現在只會輸給三張 4。四張 8 都是公共牌成順平分。',
        '這只解釋其中一個對局。BB 實際要對付的是 BTN 會打這個尺寸的全部牌。拿 Q☘️7♠️ 還多了河牌成花的機會，跟注就比前兩手輕鬆得多。',
      ],chart:chart('BB 面對 3.15bb，跟注相對棄牌的 EV 差',()=>['Ah7s','7s4d','Qc7s'].map(c=>[
        boardText(c),diff(price,c,'C','F')
      ]),'前兩手的跟棄頻率幾乎相反，跟注卻都離打平不到 0.03bb。它們是需要判斷對手的邊界，別把踢腳當成固定的棄牌順序。',null,'bb'),
        riverStudy:{board:nodes[inPosition].board,seats:['BTN','BB'],hands:[['3h3d','3h3c'],['Ah7s','7s4d','Qc7s']],initial:'8c'}},
      {title:'為什麼被加注，33 的權益比被跟還高？',paragraphs:[
        '回到 BTN。被跟注的時候，33 如果直接看到攤牌只剩約 12% 權益。被加注反而接近 18%。BB 拿已成順子的 8❤️7❤️ 幾乎每次都跟注，拿 A☘️3♠️ 聽最大花卻有一半多會加。遇到後者，這手小對子還領先。',
        '當然，加注裡也有 7☘️4☘️ 這種已成花的牌，約九成都加回來。這張圖只是假設不再下注，直接把剩下 44 張河牌發完。加注得另外跟注才能看到攤牌，不能拿這個高一點的權益直接支持跟注。',
      ],chart:chart('固定 33，對 BB 三群回應各自的攤牌權益',()=>{
        const r=replyEquity(price,'3h3d');
        return [['對棄牌',pct(r.fold.equity)],['對跟注',pct(r.call.equity)],['對加注',pct(r.raise.equity)]];
      },'對棄牌那一列是在問「本來發到底能贏多少」。實際對方一棄牌，33 就拿下整池，這才是下注的主要收穫。')},
      {title:'把下注和免費看河牌放回同一把尺',paragraphs:[
        '翻牌跟過領打，33 打 3.15bb 比過牌多約 0.065bb，打 5.2bb 也有收益。兩個尺寸差不到 0.01bb，可能有收斂誤差。這裡只有 3.15bb 能看到大盲實際跟注或棄牌，不能把剛才的三成棄牌率也套給 5.2bb。',
        '翻牌雙過後，33 再過的價值高，打同樣 3.15bb 又要冒更大的底池比例。圖裡每一列都先扣掉自己那條線過牌的 EV。實戰先確認小對子有沒有必要轉成詐唬，再決定要花多少錢。',
      ],chart:chart('3❤️3🔷 下注相對過牌的 EV 差',()=>[
        ['跟注後 3.15',diff(inPosition,'3h3d','R3.15')],['跟注後 5.2',diff(inPosition,'3h3d','R5.2')],
        ['雙過後 3.15',diff(freeNine,'3h3d','R3.15')]
      ],'大盲過牌這個動作看起來一樣，裡面的高牌、一對和順子卻不同。先找出過牌能贏的對局，才知道詐唬值不值得。',null,'bb')},
      {title:'把一張 3 換成梅花，差在被誰跟？',paragraphs:[
        '同樣跟過翻牌領打，轉牌打 3.15bb。把 3❤️3🔷 換成 3❤️3☘️，大盲只多棄了約 1%。更大的變化在被跟之後，攤牌權益從約 12% 變成 24%。',
        '看河牌 8☘️ 最清楚。公共牌做成 9 高順，原本 3❤️3🔷 對 7♠️4🔷 只能平分。多了一張 3☘️，現在可以用同花拿走整池。把大盲換成 Q☘️7♠️，兩手都有花，底池又全部歸對手。',
        '這就是復盤時要再問的一步。兩手小對子看起來都打掉三成，對方願意跟的牌卻決定了我們還能靠哪些河牌贏。遇到特別愛帶著大梅花跟的人，手裡這張小梅花的價值就要往下修。',
      ],chart:chart('打 3.15bb，大盲棄牌率與 BTN 被跟後的權益',()=>['3h3d','3h3c'].flatMap(c=>{
        const result=replyEquity(price,c);
        return [[boardText(c)+' 棄牌',pct(result.fold.share)],[boardText(c)+' 被跟',pct(result.call.equity)]];
      }),'棄牌率用大盲全部回應來算。被跟後的權益只對跟注的牌，假設不再下注，直接發完河牌。')},
    ],
    rule:'小對子要轉成詐唬，先找一手現在贏我們、面對這個價格卻真的會棄牌的牌，再看這一群夠不夠多。',
    transfer:'如果對手拿到任何一對 7 都習慣跟一次，還要拿這手沒梅花的 33 主動打嗎？',
    resolution:'A7 原本接近打平，現在連這群牌都不棄牌，33 能趕走的好牌會變少。這時可以多拿一些小對子過牌，保留攤牌的機會。要精確決定還能打多少，得再知道對手怎麼打河牌。',
  },
];
