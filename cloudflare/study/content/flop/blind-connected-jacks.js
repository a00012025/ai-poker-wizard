import nodes from '../../data.js';
import {deck} from '../../board.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {suitDecisions} from '../../suit-decisions.js';
import {duels,matchups,step} from './ring-single-study.js';
import {faces,gain,mass,pct,price,range,round,share} from '../turn/seated-evidence.js';
import {answers} from '../turn/turn-responses.js';
import {blindReply,lines,mix,shareAtBet} from './blind-high-evidence.js';
import {compare,portion,settle,versus} from './blind-connected-evidence.js';

const board='Jh9d7c';
const samePrice=lines(board,'SB',{'c30-SB':2,iso:2});
const ace='As6d';
function bounds(s,hand){
  const values=suitDecisions(s.id,hand).map(r=>r.ev[1]-r.ev[0]);
  return [[s.name+' 最低',round(Math.min(...values),5)],[s.name+' 最高',round(Math.max(...values),5)]];
}

const aceSix={
  slug:'ace-six',combo:ace,ids:samePrice.map(s=>s.id),
  tags:['J97','A6o','A high','組合數','後門順','過牌跟注'],
  title:'J97 上，A6o 跟注頻率從 36% 增到 71%，怎麼到轉牌的反而更少？',
  intro:'30bb，你在小盲拿 A♠️6🔷，開到 3.5bb，大盲跟注。翻牌 J❤️9🔷7☘️，底池 8bb。你過牌，大盲打 2bb。再看另一桌。你在小盲先補盲，大盲加到 3.5bb，你跟注。翻牌、底池和你過牌後面對的 2bb 都一樣。換成大盲是翻前最後加注的人，A6o 該怎麼打？',
  question:'換成你先補盲，大盲加到 3.5bb，你跟注。翻牌你一樣過牌，大盲也打 2bb。這次 A6o 更常跟注。從翻前的十二組算起，真能跟到轉牌的 A6o 也變多了嗎？',
  feedback:'小盲自己開池，約有 2.44 組 A6o 會這樣跟到轉牌。改成先補盲再跟加注，翻牌跟注頻率雖然幾乎翻倍，能跟到轉牌的卻只剩約 0.72 組。關鍵是翻前已經少了好幾組。',
  transfer:'假設對手在小盲補盲以後，A6o 遇到加注幾乎都棄牌。你在大盲打了 2bb，他跟注。轉牌來 A，看到 A6o 翻牌防守頻率很高，就該認為他很常有這手嗎？',
  resolution:'先問他的 A6o 有多少願意從翻前跟進來。翻前如果一組都沒有，就算你認為這手翻牌應該每次都跟，他的轉牌範圍裡也不會出現 A6o。',
  rule:'想練自己手上的決定，看輪到你的時候該多常跟。想推對手下一街的範圍，還要把他前面每一步會留下多少組算進來。',
  sections:[
    step('第一眼先看 A6o 在範圍圖裡的那一格',[
      '兩桌的大盲都差不多有四分之一會打 2bb。你面對這一注，整體棄牌率分別約 23.5% 和 22.5%。如果只看這兩個數字，你大概不會覺得自己要調整多少。',
      '再把 A6o 單獨拿出來。小盲開池那桌，A6o 棄牌超過六成。換成大盲翻前加注，小盲拿 A6o 棄牌的頻率降到不到兩成。大部分多防守的次數都改成跟注。'
    ],'小盲過牌，遇到大盲打 2bb。A6o 怎麼分配？',()=>samePrice.flatMap(({name,id})=>{
      const [fold,call]=nodes[id].hands.A6o.freq;
      return [[name+' 棄牌',pct(fold)],[name+' 跟注',pct(call)]];
    }),'分母只算已經過牌，而且輪到小盲決定的 A6o。其餘會過牌加注。','%',['fold','call','fold','call']),
    step('先把這 12 組從翻前走一遍',[
      '小盲直接開到 3.5bb 的 A6o 有 7.15 組。發出 J97，A6o 沒被公共牌擋到，約有 6.77 組會先過牌。再乘上 36.05%，會跟到轉牌的還有約 2.44 組。',
      '第二桌要先選擇補盲，遇到加注又得願意跟到 3.5bb。兩個條件都符合，翻牌一開始就只剩約 1.03 組。就算這些 A6o 每次都過牌跟注，也到不了剛才的 2.44 組。',
      '這 1.03 組裡約有 1.01 組過牌，再乘上 71.17% 的跟注率，只剩約 0.72 組。你拿 A6o 面對這一注確實更常跟，但從翻前一路算到轉牌，實際能留下來的組合卻少得多。'
    ],'按小盲自己的行動頻率計算，最初 12 組 A6o 各剩幾組？',()=>samePrice.flatMap(s=>{
      const start=nodes[s.start].hands.A6o,reply=nodes[s.id].hands.A6o;
      return [[s.name+' 翻牌',round(start.reach,3)],[s.name+' 過牌',round(reply.reach,3)],
        [s.name+' 跟注',round(reply.reach*reply.freq[1],3)]];
    }),'兩桌都固定大盲已經走這條線。這裡沒有把大盲拿到各種牌、選擇下注 2bb 的機率再乘進來。',' 組'),
    step('比較常跟，是因為大盲剩下更多打不贏 A6 的牌嗎？',[
      '固定你手上是 A♠️6🔷，把大盲下注 2bb 可能拿到的牌重新攤開。翻前大盲跟注那桌，他的 T8 就有約 7.07 組。換成大盲翻前加注，這一注的 T8 剩約 0.69 組。兩對以上整體也少了不少。',
      '但是換成看還沒中對的 Ax，情況剛好相反。大盲翻前加注那桌，AK、AQ、AT、A8 就有約 9.26 組。只靠一張 A 抓詐，會碰到很多根本還沒贏過的牌。',
      '翻牌當下你領先的牌，從約 50.9% 減到 46.8%。再把後面兩張牌算進去，A♠️6🔷 對整個下注範圍的攤牌勝率，從約 38.6% 降到 37.4%。你真的比較常跟，但不能用「我現在領先更多牌」解釋。'
    ],'小盲拿 A♠️6🔷，大盲這一注有多少強牌和 A high？',()=>[
      ...compare(samePrice,s=>portion(s,ace,r=>r.made>=2),'兩對以上'),
      ...compare(samePrice,s=>portion(s,ace,r=>r.made===0&&r.ranks.includes('A')),'A high')
    ],'大盲的 A high 包含 AT、A8 等還有卡順的牌。AA 和已經成對的 Ax 都不在內。'),
    {...step('有三成多勝率，為什麼跟 2bb 卻幾乎不賺？',[
      '如果後面可以直接看到攤牌，跟注後底池 12bb，拿到三成七也有 4bb 以上。扣掉剛補的 2bb，兩桌應該都還能多賺 2bb 以上。',
      '跟完兩家都還有 24.5bb，轉牌又輪到你先行動。先看小盲開池那桌。轉牌來 8♠️，你手上的 6 配上 7、8、9 還少一張。大盲若拿 A❤️T❤️，已經連到 J。河牌來 5，你的 9 高順還是輸。就算河牌來 A☘️，你也只有一對 A。',
      '把大盲換成 K❤️5❤️，河牌發 2🔷，你靠 A 高就能贏。翻牌跟注時不知道對手拿哪一手，也不能保證還能免費看到河牌。把後續決定算進去，兩桌跟注都接近打平，彼此只差約 0.02bb。'
    ],'A♠️6🔷 跟注比棄牌多多少？如果後兩街都過牌呢？',()=>settle(samePrice,ace),
    '直接攤牌先假設兩家都不會再下注。原解保留後兩街的決定，已把後面可能拿到或再投入的籌碼算進去。','bb'),
      riverStudy:{board:board+'8s',seats:['SB','BB'],hands:[[ace],['AhTh','Kh5h']],initial:'2d'}},
    {...step('把 A 改發在轉牌，哪幾張河牌能贏？',[
      '大盲換回 A❤️T❤️。這次收回 8♠️，轉牌改發 A☘️。兩家都是一對 A。河牌來 2🔷，先比踢腳。兩家都有 J，再比下一張，他有 T，你只能用 9。三張 6 能幫你補兩對反超。另有三張 9 和三張 7，發到哪一張，兩家都是兩對，踢腳都用桌上的 J，只能平分。',
      '翻牌就得決定要不要跟，不能挑好轉牌才決定。把另外十一組 A6o 也攤開看。小盲開池這桌，跟注相對於棄牌的 EV，最低約 −0.003bb，最高也只有約 0.004bb。這一點差異可能來自收斂誤差。即使有的花色跟了快一半，有的只跟四分之一，也不必逐組背下來。',
      '大盲翻前加注那桌，十二組 A6o 跟注都略勝棄牌，最多約多 0.057bb，還要和過牌加注比。要是你坐在大盲，記得再往前看。小盲願意補盲又跟進來的 A6o，翻牌一開始就只剩約一組。'
    ],'小盲拿 A6o，跟注相對棄牌的 EV 最低和最高是多少？',
    ()=>samePrice.flatMap(s=>bounds(s,'A6o')),
    '圖中每一列都用翻牌跟注和棄牌的 EV 相減。下方則固定雙方底牌，試發 6❤️ 和 9♠️，看看一對 A 何時反超、何時平分。','bb'),
      riverStudy:{board:board+'Ac',seats:['SB','BB'],hands:[[ace],['AhTh']],initial:'2d'}}
  ]
};

const [big]=lines(board,'BB',{limp:1});
const [small]=lines(board,'SB',{limp:1});
const straightDraws=['QsTc','KsTc'];
const twoSeats=[big,small];
const byDraw=read=>twoSeats.flatMap(s=>straightDraws.map(h=>[nodes[s.id].actor+' '+boardText(h),read(s,h)]));
const doubleHigh={
  slug:'double-high',combo:'QsTc',ids:[small.id,big.id],
  tags:['J97','雙卡順','QT','KT','補盲','平分底池','過牌加注'],
  title:'J97 上的 QT 和 KT，都有八張牌能成順，哪一手比較怕只分到一半？',
  intro:'30bb，你在小盲補到 1bb，大盲過牌。翻牌 J❤️9🔷7☘️，底池 3bb。你過牌，大盲打 1bb。你拿 Q♠️T☘️。保留 T☘️，把 Q♠️ 換成 K♠️，兩手都在聽順。',
  question:'拿 QT，來 8 或 K 能成順。拿 KT，來 8 或 Q 也能成順。兩手都聽八張，換成 K high 還可以多贏一些攤牌，為什麼過牌加注的頻率差這麼多？',
  feedback:'兩手裡，攤牌勝率較低的 Q♠️T☘️，反而更常加到 3.5bb。要理解這兩手的差別，可以先看看它們對上大盲還沒中對的牌，然後讓大盲直接翻開 T8，再發一張 8。',
  transfer:'轉牌來 Q☘️，你的 K♠️T☘️ 組成 K 高順。對手一樣拿 T🔷8❤️。這次河牌來哪個點數會跟他平分？',
  resolution:'來 K。公共牌有 K、Q、J、9，兩家都能補上手裡的 T。你已經拿了一張 K，所以還有三張會分池。剩下 41 張河牌你都贏。',
  rule:'當你和對手都有同一張順子的關鍵牌，除了數幾張能成順，再看成順之後，另一張底牌有沒有幫你把順子往上延伸。',
  sections:[
    step('先看跟注本來可以贏到什麼',[
      '兩手都不太會棄牌。你拿 K♠️T☘️，大約 93% 跟注。換成 Q♠️T☘️，跟注降到約五成，光是加到 3.5bb 就有約 47%。',
      '先不要把所有沒中對的牌都叫空氣。大盲打 1bb，如果他是 K🔷4☘️，QT 現在還沒贏。換成 KT，大家都有 K，你的 T 踢腳已經領先。'
    ],'小盲對整個下注範圍的攤牌勝率，和加到 3.5bb 的頻率',()=>[
      ...faces(straightDraws,h=>shareAtBet(small,h)),...faces(straightDraws,h=>mix(small,h,'R3.5'))
    ].map(([label,v],i)=>[label+(i<2?' 勝率':' 加注'),v]),
    '前兩列假設可以看到河牌，後兩列只列加到 3.5bb。小盲偶爾也會加到 6bb。','%',[null,null,'raise','raise']),
    step('把大盲的 K high 和兩對以上分開',[
      '拿 QT 對上大盲沒中對的 K high，攤牌大約分到 45%。換成 KT，這個數字快到八成。如果加注能打掉 K4 這種牌，QT 逼走的是現在領先自己的牌。KT 原本就贏，讓他棄牌的好處主要是打掉他反超的機會。',
      '再看另一端，大盲拿兩對以上也打 1bb。這時候 KT 的高牌價值已經不太重要，反而是 QT 的攤牌勝率稍微好一點。原因要從兩手都想看到的 8 開始看。'
    ],'只對上大盲這兩類牌，各能分到多少底池？',()=>[
      ...straightDraws.map(h=>[boardText(h)+' 對 K high',versus(small,h,r=>!r.made&&r.ranks[0]==='K')]),
      ...straightDraws.map(h=>[boardText(h)+' 對兩對以上',versus(small,h,r=>r.made>=2)])
    ],'每次都排除大盲不能和你同時拿到的組合。這裡算的是大盲打 1bb 的牌，還沒有指定他看見加注會怎麼回應。'),
    {...step('大盲拿 T🔷8❤️，轉牌發 8☘️',[
      '大盲翻牌就是順子。8☘️ 發下來，拿 Q♠️T☘️，你可以把 8、9、T、J 往上多接一張 Q。對手還是 J 高順，你已經反超。剩下 44 張河牌，只有三張 Q 讓他跟你平分。',
      '拿 K♠️T☘️，公共牌中間還缺一張 Q，你也只能用 7、8、9、T、J。這次只剩四張 Q 能讓你獨贏，另外四十張都平分。明明都在轉牌成順，一手能分到約 97%，一手卻只分到約 55%。',
      '再從翻牌重發。QT 等到 K☘️，KT 等到 Q☘️，這兩手都可以用兩張底牌組成 K 高順。這次兩手對 T8 的勝率就一樣了。',
      '例如 K♠️T☘️ 對 T🔷8❤️，轉牌 Q☘️。大盲拿著同一張點數的 T，河牌只要是 K，兩家都能用 T 補成 K 高順。你手上先拿走一張 K，所以最後獨贏 41 張，另有三張平分。'
    ],'對手拿 T🔷8❤️。這兩手在不同轉牌的攤牌勝率是多少？',()=>
      [['QsTc','8c'],['KsTc','8c'],['QsTc','Kc'],['KsTc','Qc']].map(([h,t])=>
        [boardText(h)+' 轉 '+boardText(t),duels(board+t,h,'Td8h')[0][1]]),
    '兩手的第一個差別在轉牌發 8 的時候。這裡只把 44 張河牌發完，沒有假設任何轉牌下注。'),
      riverStudy:{board:board+'8c',seats:['SB','BB'],hands:[straightDraws,['Td8h']],initial:'2s'}},
    step('現在換你坐大盲，同樣面對 1bb',[
      '翻前兩家都沒加注，這次是小盲先打 1bb。你在大盲拿 Q♠️T☘️，只剩約 17% 加到 3.5bb，跟注超過八成。拿 K♠️T☘️ 也大多跟注。',
      '你還是能數到一樣的八張牌，這次卻有位置。跟注後，小盲在轉牌過牌，你可以自己決定要不要再放籌碼。兩邊下注的範圍也不同，不能只用位置解釋這 30%。'
    ],'一樣面對 1bb，拿同兩張牌，加到 3.5bb 的頻率',
    ()=>byDraw((s,h)=>mix(s,h,'R3.5')),
    '前兩列是大盲面對小盲下注，後兩列是小盲過牌後再加注。','%','raise'),
    step('值得記住的是兩種成順方式，還是 47%？',[
      '把四個加注頻率換成 EV 差。加到 3.5bb 和直接跟注，每一組都差不到 0.002bb。這麼接近的時候，頻率會受收斂誤差影響，沒有足夠證據說少加注幾次是嚴重錯誤。',
      '比較值得記的是，拿 KT 比較有機會靠高牌贏，拿 QT 遇到另一張 T，發 8 的時候更容易獨贏。下次見到這種雙卡順，先把兩個點數分開發一次，再決定這手牌有多希望把底池打大。'
    ],'加到 3.5bb 比跟注多多少 EV？',()=>byDraw((s,h)=>gain(s.id,h,'R3.5','C',5)),
    '不同座位分別跟自己的跟注 EV 比。正值表示加注較好，負值表示跟注較好。','bb')
  ]
};

const lead={id:big.id+'-vs-R3p5',board,name:'小盲'};
const probe={id:small.id+'-vs-R3p5',board,name:'大盲'};
const responders=[lead,probe];
const queenTen='QsTc',riverOnEight=['Qd8s','8h5s','Js9c'];
const raiseTo=3.5,backTo=8.5,gap=backTo-raiseTo;
const queenReplies=read=>responders.flatMap(({name,id})=>read(name,replyEquity(id,queenTen)));

// Start with SB's reach before seeing the raise. Keep even the combinations
// too rare for the hand grid, then count only their chosen fraction here.
function smallReply(code){
  const index=nodes[lead.id].actions.findIndex(a=>a.code===code);
  return answers(lead.id,queenTen).filter(r=>r.freq[index]>0).map(({combo,reach,freq})=>
    ({combo,reach:reach*freq[index],made:madeCategory(board,combo)}));
}
function potShare(cards,hero,rows){
  const scores=showdownRates(cards,hero,rows.map(r=>r.combo));
  return rows.reduce((s,r,i)=>s+scores[i]*r.reach,0)/mass(rows);
}
const byAnswer=read=>[['跟注','C'],['再加注','R8.5']].flatMap(([name,code])=>read(name,smallReply(code)));

function queenTrial({name,id}){
  const {fold,call,raise}=replyEquity(id,queenTen);
  const {final}=price(id);
  const base=fold.share*nodes[nodes[id].parent].pot+call.share*(call.equity*final-raiseTo);
  const giveUp=base-raise.share*raiseTo;
  return [[name+'再加，你棄',round(giveUp,3)],
    [name+'再加，你跟',round(giveUp+raise.share*((final+2*gap)*raise.equity-gap),3)]];
}

const queenAgain={
  slug:'queen-again',combo:queenTen,ids:[big.id,lead.id,small.id,probe.id],
  replyStudy:{id:lead.id,combo:queenTen},focusByNode:{[lead.id]:'Q8o',[probe.id]:'J9o'},
  tags:['J97','QT','雙卡順','補盲','再加注','半詐唬'],
  title:'J97 拿 QT 加到 3.5bb，為什麼小盲再加注，你的權益反而更高？',
  intro:'30bb，小盲補盲，你在大盲拿 Q♠️T☘️ 過牌。翻牌 J❤️9🔷7☘️，底池 3bb。小盲打 1bb。你有八張牌能成順，這次選擇加到 3.5bb。',
  question:'小盲跟注，或者再加到 8.5bb。哪一種情況下，你對他手上那些牌的攤牌權益比較高？如果這回是你在小盲過牌加注，答案會變嗎？',
  feedback:'小盲只是跟，你約有 45.5% 權益。他再加到 8.5bb，你卻有約 48.6%。把你們的座位對調，這次大盲再加注，你的權益就降了。先把兩邊願意再加注的牌各攤開一次。',
  transfer:'如果你在小盲過牌加到 3.5bb，大盲再加到 8.5bb。他也會用 85、86、Q8 這幾手半詐唬。把這三手刪掉，對你還有一樣大的影響嗎？',
  resolution:'這三手在大盲的再加注裡合計只有約 0.18%。刪掉後你的權益從約 45.53% 變成 45.46%。即使找到同一手 85，還要看它在這條線上到底占了多少。',
  rule:'拿聽牌加注，先想對手會用哪些更差的聽牌再加注。把這些牌從再加注的範圍拿掉一次，看你的權益還剩多少，再決定有多怕他打回來。',
  sections:[
    step('先等他回答。誰比較常把底池打大？',[
      '小盲先打 1bb，你在大盲拿 Q♠️T☘️，約 83% 跟注、17% 加到 3.5bb。現在固定你已經加了，從小盲打 1bb 的牌裡拿掉所有用到 Q♠️ 或 T☘️ 的組合。剩下這些牌，約 38% 會棄，約 15% 會再加注。',
      '兩家換個位置。你在小盲先過牌，等大盲打 1bb。這回 Q♠️T☘️ 約 47% 加到 3.5bb。等你加完，大盲仍有四成左右棄牌，卻只有約 1.3% 再加注。大部分願意防守的牌，都選擇補 2.5bb 看轉牌。'
    ],'你拿 Q♠️T☘️ 加到 3.5bb。原先打 1bb 的人怎麼回應？',
    ()=>queenReplies((name,r)=>[[name+' 棄牌',pct(r.fold.share)],[name+' 跟注',pct(r.call.share)],[name+' 再加注',pct(r.raise.share)]]),
    '前面三列是你坐大盲，後面三列換你坐小盲。每次只看對手已經打了 1bb 的牌。','%',['fold','call','raise','fold','call','raise']),
    step('只看他願意繼續的牌，先不算你能贏多少籌碼',[
      '你在大盲。小盲跟注，底池 10bb。他再加到 8.5bb，你如果跟注，底池就有 20bb。先把底池大小放在一邊，假設兩家都能直接攤牌，平手各分一半。',
      '你對小盲跟注的牌有約 45.5% 權益，遇到他再加注，卻多出 3%。換到小盲，對上大盲的跟注範圍約有 48%，遇到再加注就只剩約 45.5%。'
    ],'同一手 Q♠️T☘️，對手跟注或再加到 8.5bb，你各能分到多少底池？',
    ()=>queenReplies((name,r)=>[[name+' 跟注時',replyPercent(r.call.equity)],[name+' 再加注時',replyPercent(r.raise.equity)]]),
    '每列只對上願意採取這個行動的牌。大盲很少再加注，跟你遇到他再加注時還有多少權益，是兩個問題。'),
    step('會不會是小盲把強牌都留著跟注？',[
      '回到你坐大盲那一桌。小盲拿 J♠️9☘️，翻牌中了頂兩對，約 27% 先打 1bb。只要他這樣打，又碰上你加到 3.5bb，這手每次都再加到 8.5bb。',
      '小盲跟注的約 33.42 組裡，兩對以上約 3.30 組。再加注只有約 10.26 組，光是兩對以上就有約 2.40 組。強牌雖然少了約一組，占比卻從不到一成增加到超過兩成。',
      '少得最多的是一對。原本在跟注裡占了將近 57%，到再加注裡只剩 35% 左右。另一批填進來的牌，連一對都沒有。'
    ],'分開看小盲的跟注和再加注，兩對以上、一對、高牌各占多少？',
    ()=>byAnswer((name,rows)=>[[name+' 兩對以上',share(rows,r=>r.made>=2)],
      [name+' 一對',share(rows,r=>r.made===1)],[name+' 高牌',share(rows,r=>!r.made)]]),
    '高牌裡有不少聽順的牌。每手先乘上它走到這裡的頻率，再乘上願意跟注或再加注的比例。'),
    step('要算回 48.6%，得把高牌裡的差別也算進去',[
      '只要小盲至少有一對，碰上再加注，你的權益確實從約 41% 降到 37%。再比較他還沒成對的牌。這次你的權益從約 55% 增加到 65%。',
      '把兩端合起來。小盲跟注時，拿 66.58% 乘 40.75%，再加 33.42% 乘 54.97%，合計約 45.5%。他再加注時，把前一項換成 58.77% 乘 36.96%，後一項換成 41.23% 乘 65.24%，就有約 48.6%。',
      '所以光知道他拿更多高牌再加注還不夠。高牌如果都是 A8 或 K8，你的 Q high 還在後面。小盲究竟拿了哪些 8？'
    ],'分別對上小盲已成對和沒成對的牌，Q♠️T☘️ 有多少權益？',
    ()=>byAnswer((name,rows)=>[[name+' 一對以上',pct(potShare(board,queenTen,rows.filter(r=>r.made)))],
      [name+' 高牌',pct(potShare(board,queenTen,rows.filter(r=>!r.made)))]]),
    '這次數字是大盲的權益。要知道哪一批牌影響大，還得乘上它在上一張圖占的比例。'),
    step('把 85、86 和 Q8 拿掉一次',[
      '小盲拿 8❤️5♠️，現在只有 J 高，還落後你。但他等到 6 或 T 都能成順，打了 1bb 再碰到你的加注，約四分之一會再加到 8.5bb。拿 Q🔷8♠️，他和你一樣有 Q，輸在 T 踢腳。這手再加注約 55%。',
      '把 85、86、Q8 的所有花色加在一起，約有 2.20 組。你對這三手有約 72% 權益。暫時把它們從再加注裡抽掉，保留其他牌原來的比重，你就只剩約 42%，比小盲跟注時還低。',
      '現在只是把這三手暫時拿開。要是對手真的不再拿這三手加到 8.5bb，他可能改拿別的牌加注，也可能把它們放到跟注裡，兩端就都要重算。'
    ],'小盲再加注。85、86、Q8 占幾成？對上這三手和其餘的牌，你各能拿多少？',()=>{
      const rows=smallReply('R8.5'),draw=r=>['85','86','Q8'].includes(handClass(r.combo).slice(0,2));
      return [['三手占比',share(rows,draw)],['只對這三手',pct(potShare(board,queenTen,rows.filter(draw)))],
        ['只對其餘',pct(potShare(board,queenTen,rows.filter(r=>!draw(r))))]];
    },'先核對第一列的分母。只有走到小盲再加注那一步，這三手才占了約 21%。'),
    {...step('轉牌來 8☘️，誰能贏下整個底池？',[
      '你用 Q 和 T 做成 Q 高順。小盲的 Q🔷8♠️ 雖然中對，卻只剩三張 T 能和你平分。你手上已經拿了一張 T☘️。小盲改拿 8❤️5♠️，河牌來 T，這次他最多只能接到 J，一張也贏不了。',
      '小盲換成 J♠️9☘️，反而還有四張牌能贏。試試河牌發 J🔷 或 9♠️，他拿到葫蘆。一樣是你在轉牌成順，遇上這三手的結果還是不一樣。'
    ],'轉牌發 8☘️。大盲拿 Q♠️T☘️，對上小盲三種再加注各有多少權益？',
    ()=>duels(board+'8c',queenTen,...riverOnEight),
    '先發 T🔷，對手有 Q 可以和你分，沒有 Q 的兩手都輸。再發一張讓公牌成對的河牌，看看哪一手能反超。'),
      riverStudy:{board:board+'8c',seats:['BB','SB'],hands:[[queenTen],riverOnEight],initial:'Td'}},
    step('加到 3.5bb 後，小盲再加到 8.5bb，要跟嗎？',[
      '你在大盲。假設小盲再加到 8.5bb，你只要多跟 5bb 就能直接攤牌，門檻是 5bb 除以 20bb，剛好 25%。比起棄牌，這次跟注多拿到 20bb 乘 48.62% 再扣 5bb，約 4.72bb。可是小盲只在約 14.62% 的時候再加注，平均到每次你加到 3.5bb，兩種打算差約 0.69bb。',
      '把三種結果都列出來。對手棄牌，你拿走原來的 4bb。他跟注，假設不再下注，你從 10bb 拿回自己的份額，扣掉加注的 3.5bb。他再加注，你棄牌就虧 3.5bb。改跟到底，從 20bb 收回的籌碼要扣 8.5bb。',
      '換你坐小盲，大盲很少再加注，改掉這個決定，平均只差約 0.05bb。真打起來後兩街還能下注。原解裡你拿 Q♠️T☘️ 面對 1bb，不論坐哪個位置，跟注和加到 3.5bb 的 EV 都差不到 0.002bb，不需要為了這個練習改成每次都加注。'
    ],'從你面對 1bb 算起。加到 3.5bb，遇到再加注就棄或就跟，兩種練習各賺多少？',
    ()=>responders.flatMap(queenTrial),
    '圖上的座位是再加注的人。跟注後都直接攤牌，沒有人再推。這裡沒有算你翻牌只跟 1bb 的 EV。','bb')
  ]
};

const fourLow=['8d4d','Qd4d','8s4s'],riverOnTen=['Ts8h','Jd9c'];
const againstRaise=fourLow.slice(0,2);
const nextAction=(spot,hands,code)=>hands.flatMap(h=>[
  [boardText(h)+' 打 1bb',mix({id:nodes[nodes[spot.id].parent].parent},h,'R1')],
  [boardText(h)+(code==='C'?' 跟注':' 再加注'),mix(spot,h,code)]
]);

// The saved policy stops at SB facing 3.5bb. For the exercise alone, BB
// folds everything except the stated calls and neither side bets again.
function raiseTrial(hero,addDraws){
  const rows=range(lead.id,hero);
  const call=rows.filter(r=>madeCategory(board,r.combo)>0||(addDraws&&/[8T]/.test(r.key)));
  const fraction=mass(call)/mass(rows),{due,final}=price(lead.id);
  const gainOnCall=(final+2*gap)*potShare(board,hero,call)-(due+gap);
  return {frequency:pct(fraction),value:round((1-fraction)*nodes[lead.id].pot+fraction*gainOnCall,3)};
}
const trialRows=key=>[false,true].flatMap(addDraws=>againstRaise.map(h=>
  [(addDraws?'加聽牌 ':'一對以上 ')+boardText(h),raiseTrial(h,addDraws)[key]]));

const fourDiamonds={
  slug:'four-diamonds',combo:fourLow[0],ids:[lead.id,big.id],focusByNode:{[big.id]:'T8o'},
  tags:['J97','84s','Q4s','補盲','阻擋效應','後門花','再加注'],
  title:'小盲拿 8🔷4🔷 打了 1bb，遇到加注還敢再加。換 Q🔷4🔷 呢？',
  intro:'30bb，你在小盲拿 8🔷4🔷 補盲，大盲過牌。翻牌 J❤️9🔷7☘️，底池 3bb。你打 1bb，大盲加到 3.5bb。你還沒中對，來一張 T 能成順，連續兩張方塊能成花。',
  question:'你想棄牌、補 2.5bb，還是再加到 8.5bb？保留 4🔷，把 8🔷 換成 Q🔷，這手有更大的後門花，也多一張高過 J 的牌。哪一手更值得繼續？',
  feedback:'兩手裡，Q🔷4🔷 的攤牌權益比較高，遇到大盲加到 3.5bb 卻每次都棄牌。8🔷4🔷 反而有九成左右再加注。先看清楚這九成是從哪些牌裡算出來的。',
  transfer:'大盲拿 J🔷9☘️ 加注。假設你拿 8🔷4🔷 跟了，轉牌 T🔷，對手的底牌沒有 8，河牌還有機會平分嗎？你能獨贏幾張？',
  resolution:'你目前領先，遇到兩張 J 或兩張 9，他補成葫蘆。河牌來剩下的三張 8，兩家都能用公牌的 J 高順，只能平分。其他 37 張你都獨贏。',
  rule:'挑一手聽牌再加注，先估它擋掉多少強牌，再看對手真的跟注時，你能怎麼贏。如果對手也會跟很多沒中對的聽牌，原先看中的阻擋效果還要和高牌價值重新比較。',
  sections:[
    step('九成再加注，先問這手打到這裡有多常見',[
      '把 8🔷4🔷 當成一個實體組合。你在小盲約 10.6% 補盲。固定大盲過牌，翻出這三張，輪到你先行動，這手約 40.8% 會打 1bb。兩個比例相乘，只剩約 0.043 組。',
      '大盲加到 3.5bb，這 0.043 組裡有 90.8% 再加到 8.5bb，約 0.039 組。其餘都棄牌。你如果只記住九成，很容易在大盲看到小盲再加注，就高估他拿 8🔷4🔷 的機會。',
      '再放進兩手對照。Q🔷4🔷 保留了後門花，8♠️4♠️ 保留了卡順。它們都會先打 1bb，遇到加注卻全棄。'
    ],'小盲翻牌先打 1bb 的頻率，和打完遇到 3.5bb 再加到 8.5bb 的頻率',
    ()=>nextAction(lead,fourLow,'R8.5'),
    '每手的第二列已經知道第一注打了出去。這裡沒有乘上大盲選擇過牌或加注的機率。','%','raise'),
    step('如果大盲沒中對，你希望手上還是 Q',[
      '跟注只要再放 2.5bb，跟完底池 10bb。假設後兩街都過牌，兩手方塊都超過 25% 的門檻，而且 Q🔷4🔷 還多了約 2%。',
      '把大盲加到 3.5bb 的牌分開。約一半還沒中對，這時候 Q high 有機會直接領先，攤牌能分到約 48%。換成 8🔷4🔷，你連一張高過桌上 9 的底牌都沒有，只能拿到約 38%。',
      '如果大盲已經有兩對以上，順序就反了。哪怕是 Q 出來給你一對，還是落後兩對。這時候拿著 8 等一張 T 就有用得多。'
    ],'小盲面對大盲加到 3.5bb，對不同部分的攤牌權益是多少？',()=>[
      ...faces(againstRaise,h=>shareAtBet(lead,h)).map(([k,v])=>[k+' 對全部',v]),
      ...againstRaise.map(h=>[boardText(h)+' 對高牌',versus(lead,h,r=>!r.made)]),
      ...againstRaise.map(h=>[boardText(h)+' 對兩對以上',versus(lead,h,r=>r.made>=2)])
    ],'高牌這一組包含各種還沒中對的聽牌。最後兩列只看大盲的兩對和順子，這條線上他沒有拿暗三條加到 3.5bb。'),
    step('手裡有 8，少碰到的是哪種強牌？',[
      '大盲加注的 J9、J7、97 合計約 8.31 組，三手都沒有擋到。差在翻牌最大的順子 T8。你拿 Q🔷4🔷，大盲有約 7.82 組 T8 會加注。換 8🔷4🔷，就少了約 1.89 組。',
      '既然拿 8 有用，換成 8♠️4♠️ 再算一次。這回大盲能拿的 T8 還要少一點，這手卻直接棄牌。你打算靠 T 追成順，可是他已經有 T8，來了 T 你憑什麼獨贏？'
    ],'小盲分別拿這三種牌，大盲用來加到 3.5bb 的 T8 還剩幾組？',
    ()=>faces(fourLow,h=>round(mass(range(lead.id,h).filter(r=>r.key.startsWith('T8'))),3)),
    '保留大盲翻前過牌和翻牌加注的頻率。即使同樣擋掉四種 T8 花色，四種加起來的權重也可能不同。',' 組'),
    {...step('翻開他的 T♠️8❤️，轉牌發 T🔷',[
      '為了看清楚 T 的用處，先假設你拿這三手都補了 2.5bb。你拿 8🔷4🔷，轉牌兩家都是 J 高順。河牌再來一張方塊，你能用兩張底牌湊出五張方塊，他卻只能用順子。這樣有九張獨贏，其他 35 張平分。',
      '換成 8♠️4♠️，翻牌一張黑桃都沒有。就算河牌是黑桃，兩家還是平分。你等到最想要的 T，卻沒有一張河牌能贏下整個底池。',
      '拿 Q🔷4🔷，轉牌還沒成順。除了九張方塊，另有三張非方塊的 K 和兩張非方塊的 8，能讓你用 Q 做成更大的順子。這 14 張都能獨贏，剩下 30 張卻連一半都分不到。',
      '大盲改拿 J🔷9☘️，轉牌一樣發 T🔷。你拿 8🔷4🔷 已經領先他的兩對。兩張 J 和兩張 9 讓他補成葫蘆，三張 8 讓兩家共用桌上的 J 高順子。剩下 37 張河牌你都獨贏。'
    ],'固定轉牌 T🔷。對手剛才拿順子或頂兩對加注，小盲現在各有多少權益？',
    ()=>matchups(board+'Td',fourLow,...riverOnTen),
    '先對 T♠️8❤️ 試發 2🔷 和 2♠️，再把大盲換成 J🔷9☘️。兩手都會加到 3.5bb，這裡沒有指定他會不會跟更大的注。'),
      riverStudy:{board:board+'Td',seats:['SB','BB'],hands:[fourLow,riverOnTen],initial:'2d'}},
    step('試一次再加到 8.5bb。先讓大盲只用成牌跟',[
      '把 T🔷 收回去，回到翻牌。桌上有 7.5bb，你已經打了 1bb，現在再加到 8.5bb 要多放 7.5bb。如果你被跟注每次都輸，得讓他棄一半才能打平。',
      '先做一個練習。大盲加到 3.5bb 的牌維持原來的比例。遇到你再加注，他只要有一對以上就跟，其他全棄。沒有人再加注，跟完後兩街都過牌。兩手方塊都能讓他棄掉一半以上。',
      '第二次讓他拿還沒中對的 Tx 和 8x 也跟。為什麼挑這兩張？一張 T 能等 8，手裡是 8 則能等 T。這兩批牌都有理由想再看一張。'
    ],'兩種跟注假設下，小盲再加到 8.5bb，大盲各有多常跟注？',
    ()=>trialRows('frequency'),
    '前兩列只跟一對以上。後兩列把沒中對、手裡有 T 或 8 的聽順也加進來。這是練習的規則。','%','call'),
    step('大盲多跟了幾手聽牌，你更想拿哪一手？',[
      '他棄牌，你贏 7.5bb。他補 5bb 跟注，底池 20bb。第一種練習裡，8🔷4🔷 被跟注時約有 18.52% 權益，拿回約 3.70bb，扣掉你新放的 7.5bb，要虧約 3.80bb。按大盲棄牌和跟注的比例平均，還是賺約 1.95bb。',
      '換 Q🔷4🔷，遇到成牌只剩約 12.77% 權益，所以第一次練習拿 8 比較好。再看第二次練習多跟進來的聽順。8🔷4🔷 對這一批只有約 35% 權益，Q🔷4🔷 卻有約 55%。',
      '多讓那些聽牌看到河牌，兩手的 EV 都往下掉，這次卻只有 Q🔷4🔷 還賺。光是改了對手願意多跟哪些牌，兩手的順序就對調了。'
    ],'從面對 3.5bb 算起，小盲再加到 8.5bb 比現在棄牌多賺多少？',
    ()=>trialRows('value'),
    '假設跟注後不再下注。大盲的跟注條件和上一張圖相同，每一列都扣掉小盲新投入的 7.5bb。','bb'),
    step('回到這一手牌，哪個錯誤比較嚴重？',[
      '原解裡，大盲還可以再加注，後兩街也能繼續打。小盲拿 8🔷4🔷 再加到 8.5bb，相對於棄牌只多約 0.01bb。這種差距可能受收斂誤差影響。常常再加注，不代表錯過一次會損失很多。',
      '損失更大的是拿沒有後門花的 8♠️4♠️ 再加注，這樣比棄牌少賺約 0.47bb。拿 Q🔷4🔷，雖然直接攤牌的權益高，跟注和再加注都要虧超過 0.25bb。',
      '兩次練習只告訴你，要試著估大盲願意用哪些聽牌跟。這份解可以比較小盲的選擇，沒有列出大盲遇到 8.5bb 之後逐手怎麼回應。'
    ],'原解裡，小盲補 2.5bb 或再加到 8.5bb，各比棄牌多多少 EV？',
    ()=>fourLow.flatMap(h=>[[boardText(h)+' 跟注',gain(lead.id,h,'C','F',3)],[boardText(h)+' 再加注',gain(lead.id,h,'R8.5','F',3)]]),
    '同一手的兩列都從小盲面對 3.5bb 算起，第一注 1bb 已在底池裡。','bb')
  ]
};

const queenFour=['Qc4c','Qs4s'],clubs=queenFour[0];
const riverOnTwo=['Jd8h','Ks8h','Kc8c','8h6h'];

// With both holdings known, exactly 45 turns are left for that deal.
// Weight each turn by the mass of the check-raises that can still contain it.
function turnGroups(){
  const rows=range(probe.id,clubs);
  const groups=['梅花','Q','4','其餘'].map(name=>({name,reach:0,points:0}));
  for(const card of deck){
    if(board.includes(card)||clubs.includes(card))continue;
    const live=rows.filter(r=>!r.combo.includes(card));
    const weight=mass(live);
    const group=groups[card[1]==='c'?0:card[0]==='Q'?1:card[0]==='4'?2:3];
    group.reach+=weight;
    group.points+=weight*potShare(board+card,clubs,live);
  }
  return [...groups.map(g=>[g.name+' 機率',pct(g.reach/(45*mass(rows)))]),
    ...groups.map(g=>[g.name+' 權益',pct(g.points/g.reach)])];
}
const afterTurn=card=>range(probe.id,clubs).filter(r=>!r.combo.includes(card));

const queenClubs={
  slug:'queen-clubs',combo:clubs,ids:[probe.id,small.id,lead.id,big.id],
  focusByNode:{[small.id]:'J8o',[big.id]:'T8o'},
  tags:['J97','Q4s','補盲','後門花','過牌加注','第二槍'],
  title:'兩盲都打 1bb 再遇到 3.5bb，Q☘️4☘️ 坐大盲跟，坐小盲就棄？',
  intro:'30bb，小盲補盲，你在大盲拿 Q☘️4☘️ 過牌。翻牌 J❤️9🔷7☘️，底池 3bb。小盲過牌，你打 1bb，他加到 3.5bb。你有一張高過 J 的 Q，還有後門花。',
  question:'要補 2.5bb。先把兩張梅花換成黑桃，還想跟嗎？再把梅花換回來，這次你坐小盲先打 1bb，遇到大盲加到 3.5bb，跟注又值多少？',
  feedback:'大盲拿梅花約 99% 跟注，黑桃卻幾乎全棄。換到小盲，即使拿梅花也棄牌。先把後門花能贏的牌發出來，再看多少轉牌會逼你面對另一注。',
  transfer:'回到你坐大盲。小盲拿 K☘️8☘️ 過牌加到 3.5bb，假設你拿 Q♠️4♠️ 跟注。轉牌 2☘️，你還能指望三張 Q 和三張 4 全都幫你獨贏嗎？',
  resolution:'只剩四張。Q☘️ 或 4☘️ 都讓你中對，卻也把第三張梅花放上桌，對手可以用手裡的兩張梅花成花。換成你自己拿 Q☘️4☘️，就不怕中對的河牌恰好幫他成花，還有六張可贏。',
  rule:'翻牌想為了後門花跟一注，挑兩張同花色的轉牌，一張不會讓人補成順，一張能讓對手成順。兩次都多了聽花，面對下一注未必都跟得下去。',
  sections:[
    step('小盲過牌後，你多常用這一手打 1bb？',[
      '你拿 Q☘️4☘️，大約六成 check back，只有 8.6% 打 1bb，還有其他下注尺寸。拿 Q♠️4♠️ 打 1bb 也只有 8.4%。這兩個比例很接近。',
      '現在碰上小盲過牌加到 3.5bb。梅花跟了 99.3%，另外 0.7% 再加注。黑桃一次也沒跟，只有 0.3% 再加注。差了將近 100% 的決定，得先走過剛才那個不到一成的選擇。'
    ],'大盲在小盲過牌後打 1bb 的頻率，和打完遇到 3.5bb 再跟注的頻率',
    ()=>nextAction(probe,queenFour,'C'),
    '同樣拿 Q4s，前兩列翻牌有一張梅花可以配合，後兩列翻牌沒有黑桃。','%',['raise','call','raise','call']),
    step('黑桃也有 27.7% 權益，為什麼還跟不起？',[
      '翻牌原本有 3bb。加上你的 1bb 和小盲的 3.5bb，現在是 7.5bb。再跟 2.5bb，兩家就要爭 10bb。假如跟完就能攤牌，門檻只有 25%。',
      '黑桃有約 27.7% 權益，跟注可以多拿約 0.27bb。梅花約有 30.7%，多拿約 0.57bb。原解把轉牌和河牌接著打完，兩手的跟注 EV 都往下掉。黑桃那一點空間已經不夠，用梅花跟還能賺約 0.17bb。',
      '這時如果只問自己能不能跑出同花，會漏掉一件事。在你還沒成花前，有沒有機會先靠 Q high 或一對贏？'
    ],'大盲補 2.5bb 比棄牌多賺多少？跟完直接攤牌，和原解各算一次',
    ()=>queenFour.flatMap(h=>settle([{...probe,name:boardText(h)}],h)),
    '直接攤牌只把 10bb 乘上當下的權益，再扣 2.5bb。原解則包含後兩街能下注和棄牌的決定。','bb'),
    {...step('先發 2☘️。這九張梅花有幾張真的有用？',[
      '小盲拿 J🔷8❤️。他過牌後遇到 1bb，約三成會加到 3.5bb。轉牌 2☘️，你拿 Q☘️4☘️，九張梅花加三張 Q，共十二張能贏。他如果是 K♠️8❤️，這次河牌中 4 也能反超，變成十五張。',
      '把對手的 K 和 8 都換成梅花。牌堆裡還有七張梅花，來了你卻只會做出比較小的同花。現在只能靠三張 Q 和三張 4，剩下六張。',
      '對手改拿 8❤️6❤️，你的 Q high 本來就贏。發一張 3☘️，換成黑桃 Q4 也贏。真正需要同花來反超的是 T☘️、5☘️、8☘️ 和 6☘️，這四張會讓他成順或中對。'
    ],'轉牌 2☘️，對手四種過牌加注的牌，兩種 Q4s 各能分到多少？',
    ()=>matchups(board+'2c',queenFour,...riverOnTwo),
    '下方先試發 T☘️，看看對 8❤️6❤️ 有沒有同花的差別。再對 K☘️8☘️ 發 3☘️，兩種 Q4s 都輸。黑桃跟注是用來對照的假設。'),
      riverStudy:{board:board+'2c',seats:['BB','SB'],hands:[queenFour,riverOnTwo],initial:'Tc'}},
    step('把小盲的底牌蓋回去，算一次梅花有多常來',[
      '你拿 Q☘️4☘️，眼前還有 47 張沒看見，十張梅花、三張 Q、三張 4。小盲已經過牌加注，有些牌更可能在他手裡。十除以 47 可以先估，想精算就得把他可能拿的兩張也扣掉。',
      '假如他是 K☘️8☘️，還有八張梅花能發到轉牌。他是 J🔷8❤️，就有十張。兩次的分母都是 45 張。每種底牌照他走到這裡的比例算，梅花出現在轉牌的機率約 21.18%。',
      '接著把每張轉牌的 44 張河牌都發完。來梅花，平均權益約 39%。來 Q 更好，約 62%。另外差不多三分之二的時候，三種牌一張都沒等到，平均只剩約 24%。把四類權益照出現機率加權，就能算回約 30.7%。'
    ],'大盲拿 Q☘️4☘️，四類轉牌各有多常見？發下來之後平均有多少權益？',
    turnGroups,
    '前四列加起來是全部轉牌。Q☘️、4☘️ 都在手上，這四類沒有重複。後四列都假設不用再跟注。'),
    step('把你換到小盲。怎麼同樣有梅花，這回就得棄牌？',[
      '還是補盲底池，這次你坐小盲。你拿 Q☘️4☘️ 先打 1bb 的機會增加到 51.1%。大盲加到 3.5bb，他可以在轉牌等你先行動。先前你在大盲，碰到小盲過牌時，你可以選擇 check back。現在你先過牌，卻不能保證看見河牌。',
      '除了位置，對方拿來加注的牌也不同。你坐小盲，對面大盲加注的牌裡約 18% 是一對 J，約 30% 是沒中對的 Tx 或 8x。換你坐大盲，小盲過牌加注，兩類都更常見。',
      '這兩類對 Q4 的意義正好相反。對一對 J，光中一張 4 還不夠。對沒成對的聽順，一張 4 可能很有用。整批攤牌權益算出來只差約 0.34%，不能說差距全是位置造成的。'
    ],'你拿 Q☘️4☘️ 遇到 3.5bb，加注的人有多少一對 J 和沒中對的 Tx、8x？',()=>[
      ...compare(responders,s=>portion(s,clubs,r=>r.made===1&&r.ranks.includes('J')),'遇到一對 J'),
      ...compare(responders,s=>portion(s,clubs,r=>!r.made&&/[T8]/.test(r.ranks)),'遇到聽順')
    ],'座位是你自己坐的位置。T8 已經成順，兩類都不算。只拿一張 T 或 8 的高牌才放進後兩列。'),
    step('在小盲跟錯一次，代價是多少？',[
      '坐小盲面對大盲加注，你拿 Q☘️4☘️ 還有約 30.37% 權益，可以直接攤牌應該多賺約 0.54bb。回到實際的決定，跟注反而比棄牌少約 0.26bb，再加到 8.5bb 也要少約 0.26bb。原解每次都棄牌。',
      '你在大盲，跟注比棄牌多約 0.17bb。如果對手後面兩街都過牌，你當然有機會一路等到河牌成花。但這次讓他在轉牌就打第二槍，你還有多少機會看見河牌？'
    ],'兩次都拿 Q☘️4☘️，補 2.5bb 比棄牌多賺多少？',
    ()=>settle(responders,clubs),
    '小盲兩列是先打 1bb 再遇到大盲加注。大盲兩列是小盲先過牌，大盲打 1bb 再遇到過牌加注。','bb'),
    step('回到大盲。如果小盲轉牌再打 7.5bb',[
      '這是一道練習。你用 Q☘️4☘️ 跟完翻牌，底池 10bb。假設小盲把過牌加注到 3.5bb 的牌全部留下，任何轉牌都再打 7.5bb，你只能跟或棄，河牌不再下注。這一注跟完有 25bb，需要 30% 權益。',
      '轉牌是 2♠️，只剩約 26.6%，跟注要少約 0.84bb。換成 2☘️，多了同花聽牌，有約 42%，跟注可以多賺約 3bb。',
      '把 2☘️ 換成 8☘️，明明同樣多了聽花，你的權益卻只剩 29.96%。跟與棄只差約 0.01bb。再換 T☘️，這回又能跟了。'
    ],'假設小盲每張轉牌都打 7.5bb，你拿 Q☘️4☘️ 有多少權益？',
    ()=>faces(['2c','2s','8c','Tc'],card=>pct(potShare(board+card,clubs,afterTurn(card)))),
    '這裡對上全部翻牌過牌加注的牌，只排除和轉牌衝突的組合。實戰中對手會挑牌下注，30% 的門檻不變，要重算的是對他這一注的權益。'),
    step('8☘️ 讓他成順，T☘️ 不是也一樣嗎？',[
      '8☘️ 一來，拿 T 的牌就能成順。T☘️ 一來，拿 8 的牌也成順。數一下小盲在兩張轉牌上各有多少順子，你在 T☘️ 比較敢跟，小盲的順子卻也比較多。',
      '給他一手兩次都有順子的 T♠️8❤️。轉牌發 8☘️，你除了九張梅花，還有 T❤️ 和 T🔷 可以用 Q 做成更大的順子，合計十一張。轉牌發 T☘️，剩下的 8♠️、8🔷 可以用，另外三張非梅花的 K 也能做成 K 高順，合計十四張。',
      '所以比較兩張梅花時，別只數他成順的次數。轉牌是 T，你的 Q 能和桌上的 9、T、J 連在一起，兩頭都能追成更大的順子。對手已經成順，你也還有自己的牌可以等。'
    ],'小盲有多少順子？只對他的 T♠️8❤️，Q☘️4☘️ 又各有多少權益？',()=>[
      ...faces(['8c','Tc'],card=>share(afterTurn(card),r=>madeCategory(board+card,r.combo)===4))
        .map(([k,v])=>[k+' 小盲有順',v]),
      ...['8c','Tc'].map(card=>[boardText(card)+' 對 T♠️8❤️',duels(board+card,clubs,'Ts8h')[0][1]])
    ],'前兩列算小盲整個過牌加注範圍。後兩列只看 T♠️8❤️ 這手，兩張轉牌上都沒有平分的河牌。')
  ]
};

export const connectedJacks=[aceSix,doubleHigh,queenAgain,fourDiamonds,queenClubs].map(item=>blindReply('connected',item));
