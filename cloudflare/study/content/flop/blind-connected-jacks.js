import nodes from '../../data.js';
import {boardText} from '../../notation.js';
import {suitDecisions} from '../../suit-decisions.js';
import {duels,step} from './ring-single-study.js';
import {faces,gain,pct,round} from '../turn/seated-evidence.js';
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
  intro:'30bb，你在小盲拿 A♠️6🔷，開到 3.5bb，大盲跟注。翻牌 J❤️9🔷7☘️，底池 8bb。你過牌，大盲打 2bb。先想一下你會拿哪些 A high 跟。',
  question:'換成你先 limp，大盲加到 3.5bb，你跟注。翻牌還是過牌遇到 2bb。這次 A6o 更常跟注，到了轉牌，大盲也更常看到你拿 A6o 嗎？',
  feedback:'先把問題縮小到可以直接算的部分。從最初的 12 組 A6o 開始，第一桌約有 2.44 組會這樣跟到轉牌。第二桌雖然跟注頻率幾乎翻倍，卻只剩約 0.72 組。至於它們各占整個跟注範圍多少，還得再算其他牌。',
  transfer:'假設對手小盲 limp 以後，A6o 遇到加注幾乎都棄牌。你在大盲打了 2bb，他跟注。轉牌來 A，看到 A6o 翻牌防守頻率很高，就該認為他很常有這手嗎？',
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
      '所以看到 71% 這個數字，拿它乘的是過牌後剩下的約 1.01 組。你拿的是 A6o，面對這一注確實跟得更多。從翻前一路算下來，能夠這樣跟的 A6o 卻少得多。'
    ],'按小盲自己的行動頻率計算，最初 12 組 A6o 各剩幾組？',()=>samePrice.flatMap(s=>{
      const start=nodes[s.start].hands.A6o,reply=nodes[s.id].hands.A6o;
      return [[s.name+' 翻牌',round(start.reach,3)],[s.name+' 過牌',round(reply.reach,3)],
        [s.name+' 跟注',round(reply.reach*reply.freq[1],3)]];
    }),'兩桌都固定大盲已經走這條線。這裡沒有把大盲拿到各種牌、選擇下注 2bb 的機率再乘進來。',' 組'),
    step('比較常跟，是因為大盲剩下更多打不贏 A6 的牌嗎？',[
      '固定你手上是 A♠️6🔷，把大盲下注 2bb 可能拿到的牌重新攤開。翻前大盲跟注那桌，他的 T8 就有約 7.07 組。換成大盲翻前加注，這一注的 T8 剩約 0.69 組。兩對以上整體也少了不少。',
      '但是換成看還沒中對的 Ax，情況剛好相反。大盲翻前加注那桌，AK、AQ、AT、A8 就有約 9.26 組。只靠一張 A 抓詐唬，會碰到很多根本還沒贏過的牌。',
      '翻牌當下你領先的牌，從約 50.9% 減到 46.8%。再把後面兩張牌算進去，A♠️6🔷 對整個下注範圍的攤牌勝率，從約 38.6% 降到 37.4%。你真的比較常跟，但不能用「我現在領先更多牌」解釋。'
    ],'小盲拿 A♠️6🔷，大盲這一注有多少強牌和 A high？',()=>[
      ...compare(samePrice,s=>portion(s,ace,r=>r.made>=2),'兩對以上'),
      ...compare(samePrice,s=>portion(s,ace,r=>r.made===0&&r.ranks.includes('A')),'A high')
    ],'大盲的 A high 包含 AT、A8 等還有卡順的牌。AA 和已經成對的 Ax 都不在內。'),
    {...step('有三成多勝率，為什麼跟 2bb 卻幾乎不賺？',[
      '如果後面可以直接看到攤牌，跟注後底池 12bb，拿到三成七也有 4bb 以上。扣掉剛補的 2bb，兩桌應該都還能多賺 2bb 以上。',
      '實際上兩家跟完都還有 24.5bb。你沒有位置，還要連續兩次先行動。轉牌來 8♠️，你手上的 6 配上 7、8、9 還少一張。大盲拿 T 已經成順，就算河牌補到 5，你的順子也比他小。下一張是 A，如果大盲拿的是 AT，兩家都中頂對，又輪到你擔心踢腳。',
      '兩桌跟注的 EV 最後只差約 0.02bb。後續行動能讓這手牌少拿到這麼多，光看翻牌的底池賠率很容易高估它。'
    ],'A♠️6🔷 跟注比棄牌多多少？如果後兩街都過牌呢？',()=>settle(samePrice,ace),
    '直接攤牌先假設兩家都不會再下注。原解保留後兩街的決定，已把後面可能拿到或再投入的籌碼算進去。','bb'),
      riverStudy:{board:board+'8s',seats:['SB','BB'],hands:[[ace],['Td8h','Kh5h']],initial:'2d'}},
    step('把另外十一組也打開，看看這個差距值不值得記',[
      '第一桌，跟注比棄牌多賺最多的那一組也只有約 0.004bb，少賺最多的約 0.003bb。這種差異可能受收斂誤差影響，看到某個花色跟了快一半，另一個只跟四分之一，不需要把每組背起來。',
      '第二桌的 12 組，跟注 EV 都略高於棄牌，最高約多 0.057bb。這個方向比第一桌一致，但也還得比較過牌加注。實戰最有用的反而是前面的算法，對手說自己會防守這手牌，還要知道他翻前願意帶幾組進來。'
    ],'小盲拿 A6o，跟注相對棄牌的 EV 最低和最高是多少？',
    ()=>samePrice.flatMap(s=>bounds(s,'A6o')),
    '每一列挑一個實際花色的結果。兩桌的 12 組 A6o 都可能走到這裡，只是每一組走到的頻率不同。','bb')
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
      '再從翻牌重發。QT 等到 K☘️，KT 等到 Q☘️，這兩手都可以用兩張底牌組成 K 高順。這次兩手對 T8 的勝率就一樣了。'
    ],'對手拿 T🔷8❤️。這兩手在不同轉牌的攤牌勝率是多少？',()=>
      [['QsTc','8c'],['KsTc','8c'],['QsTc','Kc'],['KsTc','Qc']].map(([h,t])=>
        [boardText(h)+' 轉 '+boardText(t),duels(board+t,h,'Td8h')[0][1]]),
    '兩手的第一個差別在轉牌發 8 的時候。這裡只把 44 張河牌發完，沒有假設任何轉牌下注。'),
      riverStudy:{board:board+'8c',seats:['SB','BB'],hands:[straightDraws,['Td8h']],initial:'2s'}},
    step('現在換你坐大盲，同樣面對 1bb',[
      '翻前兩家都沒加注，這次是小盲先打 1bb。你在大盲拿 Q♠️T☘️，只剩約 17% 加到 3.5bb，跟注超過八成。拿 K♠️T☘️ 也大多跟注。',
      '你還是能數到一樣的八張牌，這次卻有位置。跟注後，小盲在轉牌過牌，你可以自己決定要不要再放籌碼。兩邊下注的範圍也不同，不能只用位置解釋這 30 個百分點。'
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

export const connectedJacks=[aceSix,doubleHigh].map(item=>blindReply('connected',item));
