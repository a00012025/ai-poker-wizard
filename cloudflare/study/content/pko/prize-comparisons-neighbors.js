import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {versus,percent,equityWithout} from '../core/defence-ranges.js';
import {round} from '../core/rfi-evidence.js';
import {step} from '../final/prize-open-evidence.js';
import {combos,ev} from '../final/seat-evidence.js';
import {comparison,matchups} from './prize-comparisons-evidence.js';

const open=['k11969-LJ','k11969-HJ'],standard=['t11601-LJ','t11601-HJ'];
const bb=['k11969-BB-LJ','k11969-BB-HJ'],ordinary=['t11601-BB-LJ','t11601-BB-HJ'];
const seats=['LJ','HJ'],choices=['A5s','JTs'],fringe=['T7s','97s','A3o','33'];
const tags=['泡沫期','LJ','HJ','BB','35bb','25bb','15bb','開池','阻擋效應',...choices];
const across=(ids,hands,read,defending=false)=>()=>hands.flatMap(h=>ids.map((id,i)=>[
  defending?h+' 對 '+seats[i]:seats[i]+' '+h,read(id,h),
]));

function moved(ids,label){
  const {lost,added}=actionOverlap(nodes[ids[0]],nodes[ids[1]],'raise');
  return [[label+' 減少',round(lost)],[label+' 增加',+added.toFixed(added<.01?4:2)]];
}

// Each example requires the specified hand to be in the *opening* range of that seat.
function encounters(key){
  return ()=>[['T7s',0],['97s',0],['A3o',1]].flatMap(([h,i])=>choices.map(hero=>{
    const row=versus(open[i],hero,'R2').kept.find(t=>t.name===h);
    return [hero+' 對 '+seats[i]+' '+h,round(key==='eq'?100*row.eq:row.w)];
  }));
}

const neighbors=comparison('neighbors','T7s','Ts7s',[...open,...standard],'raise',[...tags,...fringe],{
  title:'LJ 和 HJ 都開三成，T7s、97s 和 A3o 留給誰？',
  intro:'千人 PKO 剩 152 人。前兩家棄牌，你在 LJ 有 35bb，拿 T♠️7♠️，幾乎每次開到 2bb。換你坐在有 25bb 的 HJ，前面都棄牌。同樣的 T7s，身後少了一家，反而每次都棄牌。',
  question:'如果只看這桌兩個位置都開三成左右，會不會以為 HJ 只要從 LJ 的範圍刪掉幾手就好？',
  feedback:'試著找一手在 LJ 都棄牌，到了 HJ 卻經常開池的牌。光是 A3o 就多出十組以上。再換大盲拿 A5s 和 JTs，看看哪一手會少碰到幾組 T7s。',
  focusByNode:{[open[1]]:'A3o',[standard[1]]:'A3o'},
  sections:[
    step('少了一個人，自己也少了 10bb',[
      '從 UTG 到大盲，八家依序有 45、50、35、25、40、20、10、15bb。你在 LJ 開池，還有五家。只有 CO 能淘汰你。你可以淘汰 HJ、BTN 和兩個盲位。假如只跟 15bb 的大盲打光，輸了還有 20bb。',
      '改成 LJ 也棄牌，現在你是 HJ。身後一樣只有 CO 能淘汰你，你能淘汰的卻只剩 BTN、小盲和大盲。你和大盲打光輸了只剩 10bb。座位、籌碼和能爭的賞金都變了。',
    ],'千人賽剩 152 人，前面都棄牌，開到 2bb 的比例',()=>[open,standard].flatMap((ids,j)=>
      ids.map((id,i)=>[(j?'一般賽 ':'PKO ')+seats[i],rate(id,'R2')])),
    '兩種賽制都固定本桌的八家籌碼，其他桌的籌碼未必相同。這裡只算開到 2bb，兩個位置在 PKO 直接全下都不到 0.001%。','%','raise'),
    step('從十二組 A3o 算起',[
      'T7s、97s 各有四組，LJ 幾乎全開，換到 HJ 兩手都棄牌。再看 33，LJ 約開 54.53%，六組乘上這個比例，約 3.27 組。HJ 的 33 也不開。光這三手，少了約 11.27 組。',
      'HJ 卻願意開約 89.21% 的 A3o。四張 A，每張可搭三張不同花的 3，一共十二組，乘完約 10.71 組。再看 Q9o，從 LJ 全棄到 HJ 約 29.79% 開池，又多了約 3.57 組。',
    ],'PKO，拿到指定這手牌，LJ 和 HJ 各有多常開到 2bb？',
    across(open,fringe,(id,h)=>rate(id,'R2',h)),
    '分母是輪到該位置先行動又拿到這手牌的次數。要算整個範圍變了多少，同花、不同花、對子得分別乘回四、十二、六組。','%','raise'),
    step('換成一般賽，HJ 幾乎沒有比 LJ 多開的牌',[
      '把每一手在兩個位置開到 2bb 的組數列出來。HJ 少開的加在一邊，多開的加在另一邊。PKO 從約 420 組到 408 組，淨少不到十二組，逐手數卻有約 28 組減少、17 組增加。',
      '換成一般賽，LJ 開 T7s 和 97s 嗎？兩手都棄牌，A3o 則每次開。這三手到了 HJ 都不變。但六組 55 在 LJ 都開，到了 HJ 全棄。算完所有牌，增加的只有 Q9o 那 0.0024 組，幾乎可以忽略。',
    ],'從 LJ 換到 HJ，逐手計算開到 2bb 的組數增減',()=>[...moved(open,'PKO'),...moved(standard,'一般賽')],
    '每個位置都從 1,326 組開始。HJ 已經等到 LJ 棄牌才做決定，沒有再乘前面各家棄牌的機率。',combos,'raise'),
    step('LJ 常開 33，真有明顯好處嗎？',[
      'LJ 的 33 開池率超過一半，開到 2bb 的獎金 EV 卻比棄牌少 0.00003 個 GTOW EV 單位。HJ 的 A3o 將近九成都開，也只比棄牌多 0.00006。這兩個差距都可能受收斂誤差影響。',
      '回到手上的 T♠️7♠️。LJ 開到 2bb 略高於棄牌，到了 HJ 低於棄牌。若你擔心被大盲反推，乾脆自己用 T7s 直接推 35bb 或 25bb，兩邊比棄牌分別少約 0.924、0.932 個 GTOW EV 單位，錯在尺寸的代價大得多。',
    ],'PKO，在各自的位置比較開到 2bb 的 EV 減去棄牌',
    across(open,fringe,(id,h)=>gap(id,h,'R2','F')),
    '數字只在同一手、同一個決策內相減。這是獎金 EV，不能把數值直接當成大盲數。',ev,'raise'),
    step('換到大盲，你會碰上幾組 T7s？',[
      '假設拿 J♠️T♠️。看到 LJ 開到 2bb，T♠️7♠️ 已不可能出現，其他三組 T7s 幾乎都還在。97s 一組都沒擋。改拿 A♠️5♠️，這兩手都還有將近四組。',
      '看到 HJ 開池，再查 A3o。你拿 A♠️5♠️，原本十二組少了三組，剩九組乘 89.21%，約 8.03 組。你拿 J♠️T♠️，仍有約 10.71 組。這幾組是你希望遇到的嗎？',
    ],'扣掉大盲底牌，這三手在原本的開池範圍各剩幾組？',encounters('w'),
    '只算開池方和大盲。沒有計入其他六家的棄牌資訊，也還沒區分哪些開池牌願意再跟注大盲的全下。',combos,'raise'),
    step('你手上的 T 還擋掉自己領先的牌',[
      '大盲的 JTs 對 T7s，估計能分到約七成底池。例如你拿 J♠️T♠️，對手拿 T❤️7❤️，翻牌 T🔷6☘️2♠️。兩家都中頂對，你的 J 踢腳領先。剛才你手上的 T♠️ 就擋掉一組有機會出現這種情況的牌。',
      '改拿 A5s 對 A3o，估計也有約 58% 權益。拿 A 擋住對手的 AA、AKo 是好事，也會少碰到這些踢腳比你小的 A。想用 A5s 全下，還得知道對手會棄掉多少你原本就領先的牌，又有哪些比你強的牌肯棄。',
    ],'單挑發完五張公牌，大盲對三種開池牌的估計權益',encounters('eq'),
    '每列只看指定的兩手牌，按合法花色和公牌抽樣，平分各算一半。這不是翻出頂對後的勝率。'),
  ],
  transfer:'你在大盲有 15bb，拿 J♠️T♠️，面對這兩家各自開到 2bb。哪一家開池時，你還有機會靠平跟，在 T 高的翻牌上贏 T7s 的籌碼？',
  resolution:'LJ。這桌的 HJ 根本沒拿 T7s 開池。下一篇再看其他牌一起算進來以後，JTs 在哪一邊留下來平跟。',
  rule:'兩個位置開得差不多寬，先數各自多開和少開的組數。換到防守方，再看自己擋掉的是哪些對局。',
});

const defense=[...choices,'A4s','KTs'];
const reply='fu-11601-HJ-BB-R15';
const swap=comparison('swap','A5s','As5s',[...bb,...ordinary,...open,reply],'jam',[...tags,'3bet jam','A4s','KTs'],{
  title:'15bb 大盲拿 A5s 對 LJ 推，換成 HJ 開池怎麼改推 JTs？',
  intro:'千人 PKO 剩 152 人。35bb 的 LJ 開到 2bb，其他人都棄牌。你在大盲有 15bb，拿 A♠️5♠️，幾乎每次全下。換 25bb 的 HJ 開到 2bb，同一手幾乎每次平跟。',
  question:'如果因為 HJ 剩下的籌碼比較少，你就少推一點，碰到 J♠️T♠️ 也要跟著少推嗎？',
  feedback:'JTs 剛好倒過來。兩個開池者都比你深，打光贏了也拿不到他們的賞金。先算被跟注時誰會出局，再比較反推和平跟哪個賺得多。',
  focusByNode:{[bb[1]]:'JTs',[ordinary[1]]:'JTs',[open[0]]:'T7s',[open[1]]:'A3o',[reply]:'JTo'},
  sections:[
    step('對方都能拿你的賞金',[
      '你面前的 4.5bb 包括開池的 2bb、大小盲和 1bb 前注。你補 1bb，翻牌底池 5.5bb，還有 13bb，每條街都得先行動。若現在直接推，你要再投入 14bb，對手再跟 13bb，底池就是 31.5bb。',
      '打光輸了，你就出局。你贏了，LJ 還有 20bb，換 HJ 也還有 10bb。你的賞金折算約 2.38bb，兩家都有機會拿到。並不能把他們頭上的賞金加進 31.5bb 當成你能贏的籌碼。',
    ],'PKO 大盲面對 2bb 開池，除了棄牌，其他三種行動各占多少？',
    ()=>[['平跟','C'],['加到 5bb','R5'],['全下','R15']].flatMap(([label,code])=>
      bb.map((id,i)=>['對 '+seats[i]+' '+label,rate(id,code)])),
    '分母是已經棄到大盲時的完整範圍。對 LJ 棄牌 67.73%，對 HJ 棄牌 67.29%，平跟與反推的總比例幾乎沒變。','%',['call','call','raise','raise','jam','jam']),
    step('四組 A5s 和四組 JTs 幾乎整批對調',[
      '面對 LJ，A5s 四組乘 98.56%，約有 3.94 組會推。JTs 只有 0.72% 推，約 0.03 組。換成 HJ，A5s 只剩 0.08% 推，JTs 卻有 99.98%。這兩手其餘時候都平跟。',
      '如果只記住「對 LJ 推同花小 A，對 HJ 推同花大牌」，拿 A4s 或 KTs 就會推得太多。這兩手對上兩家都幾乎每次平跟。尤其 KTs，面對 HJ 的全下比例只有 0.01%。',
    ],'大盲有 15bb，拿到指定這手牌時的反推率',
    across(bb,defense,(id,h)=>rate(id,'R15',h),true),
    '每手原本都有四種花色。這裡比較拿到牌以後的選擇，沒有乘上開池或中間各家棄牌的機率。','%','jam'),
    step('反推要擋住的，究竟是哪一批牌？',[
      '你拿 A♠️5♠️，擋掉三組 AA、三組 55，也擋掉六組 A5o。開池方剩三張 A 和三張 5 能配，九種搭配裡有三種同花，所以原本十二組 A5o 剩六組。J♠️T♠️ 也會讓 JTo 少六組。',
      '拿 A5s，比拿 JTs 擋掉更多開池牌。可是你已經看到對手開池，無法把他少開的每一組都算成反推成功。若某手原本會開池再棄牌，擋掉它反而讓你少一次直接拿走 4.5bb 的機會。',
      '只算兩家，假設平跟後不再下注，對 LJ 的整個開池範圍，A5s 約有 48.43% 權益，JTs 約 43.52%。對 HJ 分別約 48.14%、42.69%。A5s 兩次都較高，仍然排不出反推順序。',
    ],'PKO，大盲的兩張牌擋掉幾組開到 2bb 的牌？',across(open,choices,(id,h)=>{
      const g=versus(id,h,'R2');
      return round(g.raw-g.weight);
    },true),'只算開池組數，沒有把它當成跟注全下的組數。單挑權益依合法花色與公牌抽樣，平手分半，未計其他六家的棄牌。',combos,'raise'),
    step('把平跟的價值也扣掉',[
      '面對 LJ，A5s 反推比棄牌多 0.13842 個 GTOW EV 單位。但光是平跟就多 0.13492，推只多賺 0.00350。JTs 平跟比推多 0.00250。同樣把平跟當基準，換成 HJ 開池，JTs 推卻多賺 0.01149。',
      '對 HJ，A5s 全下雖然不用再做翻後決定，還是比平跟少 0.00584。反推頻率相差將近 100%，全下和平跟的 EV 卻很接近。接近打平時可能有收斂誤差，不需要硬背 0.08% 這個數字。',
    ],'PKO，大盲推到 15bb 的獎金 EV 減去平跟',
    across(bb,defense,(id,h)=>gap(id,h,'R15','C'),true),
    '正值是推較高，負值是平跟較高。面對 LJ，A4s 和 KTs 平跟的優勢都比 A5s、JTs 選推或跟的差距大得多。',ev,'jam'),
    step('擔心推錯，就加到 5bb 嗎？',[
      '大盲加到 5bb 只要再下 4bb，還留 10bb。對手若跟 3bb，翻牌底池 11.5bb，已經超過你的後手。對手若推，還要你再決定那 10bb 願不願意跟。',
      '兩手原本常推的牌拿去加到 5bb，EV 都還高於棄牌，卻明顯低於平跟。尤其 JTs 對 HJ，直接推比加到 5bb 多 0.07343 個 GTOW EV 單位，約是反推和平跟差距的 6.4 倍。',
    ],'兩手常反推的牌，三種打法各自比棄牌多多少？',()=>bb.flatMap((id,i)=>
      [['平跟','C'],['加到 5bb','R5'],['全下','R15']].map(([label,code])=>
        [choices[i]+' 對 '+seats[i]+' '+label,gap(id,choices[i],code,'F')])),
    '前面三列是 A5s 對 LJ，後面三列是 JTs 對 HJ。只在同一個決策裡比較各種打法。',ev,['call','raise','jam','call','raise','jam']),
    step('同桌打一般賽，JTs 要推給誰？',[
      '八家籌碼和剩餘人數一樣，拿掉賞金。JTs 對兩家都幾乎全推。A5s 的方向卻和 PKO 相反，對 LJ 只推約 6%，對 HJ 約 75%。一般賽面對 HJ，A5s 推比跟只高 0.00028，JTs 也只高 0.00046。',
      '別漏看其他牌。一般賽大盲面對 LJ 整體平跟約 10.76%，對 HJ 約 11.27%，兩邊都只有 PKO 的一半左右。你在 PKO 多防守的牌，有不少是靠平跟留下來。',
    ],'換成同桌籌碼的一般賽，大盲的 A5s 和 JTs 各有多常反推？',
    across(ordinary,choices,(id,h)=>rate(id,'R15',h),true),
    '賽制切換後，開池方的範圍也會變。這組對照無法單獨算出賞金讓每一手牌多賺多少。','%','jam'),
    step('把一般賽 HJ 的棄牌和跟注分開數',[
      '一般賽，HJ 開到 2bb，其他人棄牌，大盲推 15bb。回到 HJ，AA、AKo、JJ、TT 都會跟，A5o、JTo 都會棄牌。所以你用 A5s 擋掉的六組 A5o，或用 JTs 擋掉的六組 JTo，原本都是會棄牌的。',
      '大盲拿 A5s，HJ 會跟的牌少了約 15.71 組，會棄的卻也少了約 38.04 組。兩邊一起扣完，留下約 80 組跟注、245 組棄牌，跟注約 24.70%。換 JTs，跟注約 25.10%。',
      'JTs 被跟時的估計 equity 約 35.18%，比 A5s 的 32.04% 高。即使少擋住幾組跟注，也可能靠攤牌時多贏一些補回來。換成 PKO，還得重新確認 HJ 願意拿哪些牌跟注全下。',
    ],'一般賽的 HJ 遇到 15bb 反推，大盲各擋掉幾組棄牌與跟注？',()=>choices.flatMap(h=>
      [['棄牌','F'],['跟注','C']].map(([label,code])=>{
        const g=versus(reply,h,code);
        return [h+' 擋掉'+label,round(g.raw-g.weight)];
      })),
    '只看一般賽 HJ 已開池且有回應明細的約 378.60 組，另約 0.02 組未列。扣大盲底牌後重算兩家，忽略其他六家的棄牌資訊。',combos,['fold','call','fold','call']),
  ],
  transfer:'還是千人 PKO 剩 152 人。LJ 開到 2bb，其他人全棄。你的 A♠️5♠️ 換成 A♠️4♠️，只算兩家直接攤牌，對開池範圍的估計權益從 48.43% 降到 47.53%。你會更想讓對手現在棄牌嗎？',
  resolution:'這次平跟。A4s 也擋住三組 AA，推比平跟卻少 0.0265 個 GTOW EV 單位。單看有沒有 A，無法決定哪一手要反推。',
  rule:'數阻擋牌時，把對手會開池再棄牌、開池再跟注的組合分開。再用反推和平跟的 EV 差，判斷選錯的代價。',
});


const replies=['pair-k11969-BB-LJ-LJ-R15','pair-k11969-BB-HJ-HJ-R15'];
const regular=['fu-11601-LJ-BB-R15',reply];
const call=(id,h)=>versus(id,h,'C');
const drops=(id,h)=>versus(id,h,'F');
const overall=ids=>ids.map((id,i)=>[(ids===regular?'一般賽 ':'PKO ')+seats[i],rate(id,'C')]);
const replyCards=['QJs','KTs','KQo'];
const priceTags=[...tags,'3bet jam','跟注全下',...replyCards,'55','66'];

const queenJack=comparison('queen-jack','QJs','QsJs',[...replies,...regular,...bb,...open,...standard],'call',priceTags,{
  title:'都要補 13bb，LJ 幾乎全跟 QJs，HJ 怎麼只跟六分之一？',
  intro:'千人 PKO 剩 152 人。你在 LJ 有 35bb，拿 Q♠️J♠️ 開到 2bb。後面四家依序棄牌，大盲有 15bb，全下。同桌換到 HJ，你有 25bb。前面都棄牌，你拿同一手牌開到 2bb，只有大盲推到 15bb。',
  question:'兩次都補 13bb，贏了都能淘汰大盲。假設 QJs 在 HJ 要少跟，換成同樣能做同花的 KTs，也要一起少跟嗎？',
  feedback:'QJs 在 LJ 約 99.93% 跟注全下，在 HJ 只剩 16.71%。KTs 卻從約 17% 增加到 29%。這兩次決定的價格相同，先看輸了會剩多少，再看大盲拿什麼推。',
  focusByNode:{[bb[0]]:'A5s',[bb[1]]:'JTs'},
  sections:[
    step('爭同一個 31.5bb 的底池，輸了各剩多少？',[
      '桌上有你開池的 2bb、大盲的 15bb、小盲棄掉的 0.5bb，還有全桌前注 1bb，共 18.5bb。再補 13bb，最後分 31.5bb。單算籌碼，13 除以 31.5，約要 41.27% 權益。',
      '從 LJ 看，棄牌還有 33bb，跟輸剩 20bb。從 HJ 看，棄牌還有 23bb，跟輸只剩 10bb。大盲的賞金面額折算約 2.38bb，兩次你都能爭取。這是累進賞金賽，淘汰對手時只領到其中一部分，不能把整筆 2.38bb 當成底池裡的籌碼。',
    ],'已經開到 2bb，面對大盲推 15bb，整段範圍有多常跟注？',()=>[...overall(regular),...overall(replies)],
    '換成同桌籌碼的一般賽，兩個位置都少跟。兩種賽制的開池和反推範圍也不同，別桌的籌碼分布又可能改變。','%','call'),
    step('整體只差約 1%，光是 QJs 就少跟三組多',[
      '留在 PKO。LJ 開池後約有 419.56 組牌，約 138.84 組跟。HJ 有逐手明細的約 407.94 組，約 131.13 組跟。那 7.71 組的差距，從哪裡找？',
      'QJs、KTs 兩手在兩個位置都是四組全開，分母相同。QJs 在 LJ 跟了將近四組，在 HJ 只跟約 0.67 組，一手就少了約 3.33 組。KTs 換位後卻從約 0.69 組增加到 1.15 組。KJs 則是兩個位置都全跟。',
    ],'PKO，拿這手牌開池，遇大盲推到 15bb 的跟注率',
    across(replies,['QJs','KTs','KJs','KQo'],(id,h)=>rate(id,'C',h)),
    '這裡還沒指定大盲的底牌。LJ 有 69 種回應明細，HJ 有 62 種，另有 J7s、K4s 各 0.0008 組開到 2bb，未列後續。','%','call'),
    step('KTs 多跟，值得特地改嗎？',[
      '先看 KTs。LJ 跟比棄少 0.00039，HJ 少 0.00022 個 GTOW EV 單位。兩邊都在打平附近，微小的差距可能隨求解收斂程度改變。只看跟注率，你會以為 KTs 在第二次變成一手很值得跟的牌。',
      'QJs 的差距大一些。LJ 跟比棄多 0.01284，HJ 卻少 0.00436。拿 KQo 呢？兩邊的跟注 EV 都低於棄牌，原解也大多棄牌。實戰如果拿到這三手都跟，先查自己在哪裡多跟了 KQo。',
    ],'跟注全下和棄牌的獎金 EV 相差多少？',
    across(replies,replyCards,(id,h)=>gap(id,h,'C','F')),
    '每列都在同一個位置用自己的棄牌 EV 當基準。KTs 的兩個數字都非常接近零，不需要硬背兩個混合比例。',ev,'call'),
    step('大盲把 A5s 換成 JTs，你拿 QJs 應該更高興嗎？',[
      '大盲拿 A5s 對 LJ 約有 98.56% 會推，對 HJ 只剩 0.08%。JTs 卻從約 0.72% 變成 99.98%。你有 Q♠️J♠️，擋掉大盲的 J♠️T♠️，仍有三組 JTs。這三組在 HJ 開池時，幾乎全部會推過來。',
      '假設他拿 J❤️T❤️，翻牌 J🔷8♠️3☘️。兩家都中頂對，你靠 Q 踢腳領先。翻前跑五張，QJs 對 JTs 約有七成權益，對 A5s 卻不到四成五。光看這項改變，你在 HJ 應該更想跟。',
      '別漏看大盲的 KQo。拿到這手牌，對 LJ 有約三成推，對 HJ 卻不到 1% 推。你拿 QJs 碰上 KQo 會被壓踢腳，現在對手少拿 KQo 推，這個變化對你也有利。但你若坐 HJ，跟輸後只剩 10bb，這筆風險還得算進去。',
    ],'只看指定的一手反推牌，QJs 跑完五張公牌的估計權益',()=>
      [['A5s',0],['JTs',1],['KQo',0],['22',1]].map(([h,i])=>[seats[i]+' 遇 '+h,
        percent(versus(bb[i],'QJs','R15').kept.find(t=>t.name===h).eq)]),
    '每列的對手都確實會推。按合法底牌和公牌各模擬 25 萬次，平手分半。把強牌和弱牌按頻率加回來，才是對整段反推範圍的估計。'),
    step('假設大盲不再推 JTs，QJs 少了多少權益？',[
      '大盲面對 LJ 的反推範圍約有 129.68 組，面對 HJ 約 133.92 組。你拿 Q♠️J♠️，兩邊各剩約 113.42、116.28 組。把每手牌的權益乘上它反推的組數，加起來再除以剩下的組數，就能估計你跟注後分到多少底池。',
      '坐在 HJ，QJs 對整個範圍約有 40.74% 權益。如果大盲把原本會推的近三組 JTs 都拿去平跟，其他牌不變，你遇到全下就剩約 39.96%。在 LJ 做同樣的練習，只扣掉約 0.02 組 JTs，權益幾乎沒變。',
      '換成 55，假設大盲不再推 22，LJ 和 HJ 的 55 還有多少勝率？41.27% 是兩家單挑、只算籌碼時，補 13bb 跟注所需的最低勝率。',
    ],'開池方的估計權益，分別拿掉大盲的 JTs 或 22 再算一次',
    ()=>[['QJs','JTs'],['55','22']].flatMap(([h,omit])=>bb.flatMap((id,i)=>{
      const g=versus(id,h,'R15'),name=seats[i]+' '+h;
      return [[name+' 原本',percent(g.eq)],[name+' 無 '+omit,equityWithout(g,[omit])]];
    })),
    '兩邊都用大盲 169 種起手牌的全下頻率，扣掉開池方的兩張牌。未計其他六家的棄牌資訊，也沒有重算賞金賽的跟注策略。'),
    step('能多撞上幾組 22，為什麼 55 也沒全跟？',[
      '改拿 5♠️5🔷，你完全沒擋到大盲的 22。面對 LJ 開池，大盲的 22 每次都平跟。換成 HJ 開池，他卻用約 76.58% 全下，六組乘完約有 4.59 組。你拿 55 對 22 約有 82% 權益。',
      'HJ 的 55 從約 42.30% 降到 40.91%，少了這一手就跨過了籌碼門檻。LJ 的 55 兩次都是約 40.73%。若只拿原本的權益和 41.27% 比，你會想在 HJ 跟、在 LJ 棄。',
      '賞金賽的原解卻是 LJ 全跟，HJ 只跟 62.74%。HJ 跟比棄少 0.00058 個 GTOW EV 單位，差距很小。兩家估算能看出 22 有多重要，卻沒算你會不會領到賞金，也沒算輸了剩 10bb 或 20bb 對獎金的影響。',
      '想簡化時先看兩邊。66 兩次都是全跟。44 在 LJ 只跟 0.30%，在 HJ 全棄。不能因為大盲開始推更小的對子，就把手上所有比 22 大的對子都跟進去。',
    ],'大盲已推，三手口袋對各有多常跟注？',
    across(replies,['44','55','66'],(id,h)=>rate(id,'C',h)),
    '兩個位置的 55 和 66 都是六組全開。HJ 開池的 44 只有約 5.88 組，跟注率的分母只算開過池的牌。','%','call'),
    step('換回一般賽，先看十二組 ATo',[
      '找一桌籌碼和剩餘人數都相同的一般賽。LJ 的 ATo 原本十二組都開，在一般賽只有約 2.34 組跟注全下。到了 PKO，將近十二組都跟。光這一手，就多出約 9.63 組。',
      '你坐 HJ，ATo 在一般賽全棄，到了 PKO 有約 96% 跟，跟比棄卻只多 0.00098。回頭比 QJs，兩家在一般賽也都棄牌，PKO 卻只有 LJ 願意常跟。不能把每一手在一般賽放棄的牌，都當成換到 PKO 就值得跟。',
      '還有一種容易忽略的差別。一般賽的 HJ 拿 55 根本沒開池，LJ 拿 55 則六組全開，遇到大盲推才棄牌。要比較跟注率，就只能算已經投入 2bb 的那一批。',
    ],'前面都棄牌，拿 ATo 開到 2bb 又遇推，跟注率是多少？',
    ()=>[regular,replies].flatMap((ids,j)=>ids.map((id,i)=>[(j?'PKO ':'一般賽 ')+seats[i],rate(id,'C','ATo')])),
    '四次都是先開池再決定要不要跟注全下。若你拿到的是沒開池的牌，得先回頭看第一個決定。','%','call'),
  ],
  transfer:'換成一般賽剩 152 人，HJ 拿 55 遇到大盲的 15bb 全下，這裡能查到它有幾成跟注嗎？',
  resolution:'一般賽的 HJ 拿 55 在第一輪已經棄牌，沒有開到 2bb 的組合。LJ 則有六組開到 2bb，遇到大盲推才全棄。兩人的牌最後都進了棄牌堆，放棄的時間和籌碼不同。',
  rule:'先確認哪幾手真的會開池，再比面對反推的跟注率。能淘汰同一位對手、補一樣多的籌碼，還得看輸了剩多少，以及對方拿什麼推。',
});

const shifts=['QJs','KQo','55'];
const controlled=['A5s','JTs','A4s'];
const firstBB=bb[1],hj=replies[1];
const called=comparison('called','JTs','JsTs',[firstBB,ordinary[1],bb[0],...replies,...regular],'jam',
  [...priceTags,'A4s','A5o','JTo'],{
  title:'拿 A5s 明明能擋掉更多跟注，為什麼對 HJ 還是 JTs 更常推？',
  intro:'千人 PKO 剩 152 人。HJ 有 25bb，開到 2bb，後面三家棄牌。你在大盲有 15bb，拿 J♠️T♠️。對手開過池的 A5o、JTo 都會對全下棄牌。你手上的兩張牌拿掉了六組 JTo，換成 A♠️5♠️ 也會拿掉六組 A5o。',
  question:'兩手都少碰到六組願意棄牌的牌。可是 A5s 能擋住 AA，還能擋住 AK。只想多拿幾次桌上的 4.5bb，這個優勢有多大？',
  feedback:'只看兩家，拿 A5s 推，HJ 約 31.24% 跟。換成 JTs 約 31.56%。差距只有約 0.32%。要知道為什麼差得這麼少，先把兩張牌擋掉的棄牌也數完。',
  focusByNode:{[replies[0]]:'55',[hj]:'QJs',[regular[0]]:'55',[reply]:'JTo'},
  sections:[
    step('大盲哪兩張牌，能讓 HJ 少拿五組跟注？',[
      '把兩張底牌先蓋住。HJ 開池遇推，有明細的約 407.94 組裡，約 131.13 組跟注、276.82 組棄牌。每手都照開到 2bb 的頻率留下，再分去跟注和棄牌。J7s、K4s 合起來約 0.0016 組沒有這一步的明細，先略過。',
      '翻開 A♠️5♠️。AA 從六組剩三組，AK 從十六組剩十二組。換 J♠️T♠️，少掉的是各三組 JJ 和 TT，還有部分 AJ、AT。把所有手牌都數完，A5s 比 JTs 多擋掉約 5.43 組跟注。',
      '可是 A5s 還多擋掉約 8.25 組棄牌。光看 HJ 的 A3o，拿 JTs 能留下約 10.71 組，拿 A5s 只剩 8.03 組。這些 A3o 開了遇推全棄，少碰到它們會抵銷一部分好處。',
    ],'大盲拿這兩手反推，開池方的棄牌和跟注各少幾組？',()=>choices.flatMap(h=>replies.flatMap((id,i)=>
      [['棄牌','F'],['跟注','C']].map(([label,code])=>{
        const g=versus(id,h,code);
        return [h+' 對 '+seats[i]+' '+label,round(g.raw-g.weight)];
      }))),
    '圖裡每列都是被擋掉的加權組數。LJ 有 35bb，原本開池後約有 139 組會跟、281 組會棄。兩個位置各自重算。',combos,['fold','call','fold','call','fold','call','fold','call']),
    step('跟注率要除以還可能開池的組數',[
      '你拿 JTs，HJ 剩約 115.80 組跟注、251.15 組棄牌。分母把兩邊都算進來，約 366.94 組，跟注率約 31.56%。如果拿走全部跟注裡的幾組，分母卻還用原本的 408 組，就會高估阻擋效應。',
      '換成 A5s，約 110.37 組跟注，分母也縮到約 353.27 組。再看 LJ，A5s 也有一點優勢。你若只按這個順序推，碰到 HJ 就會記反。實際上 HJ 開池，大盲的 JTs 約 99.98% 全下，A5s 才 0.08%。',
    ],'固定大盲的牌，開池方遇到 15bb 全下的估計跟注率',
    across(replies,controlled,(id,h)=>percent(call(id,h).share),true),
    '每列只扣掉大盲的兩張牌，按開池方的組數和原解行動加權。其他六家已經棄牌，這裡沒有反推他們的底牌。','%','call'),
    step('A5s 換成 A4s，少擋住了誰？',[
      '先看 LJ。55 六組都開、都跟注全下。你手上有一張 5，對手只剩三張 5 能兩兩配對，六組變三組。改拿 A4s，六組 55 都能跟。你拿走的三組 44 卻只有 0.3% 願意跟，幾乎都在你想讓他棄牌的那一邊。',
      '換到 HJ，55 只跟約 63%，這時那張 5 少掉的跟注縮成約 1.88 組。對 LJ 和 HJ，A4s 都擋了三組 AA，原解卻都是平跟。對 LJ 推比平跟少 0.02650 個 GTOW EV 單位，對 HJ 少 0.01785。',
    ],'大盲推完，開池方還有幾組 55 跟注全下？',
    across(replies,controlled,(id,h)=>round(call(id,h).kept.find(r=>r.name==='55').w),true),
    '拿 JTs 和 A4s 都沒擋到 55。兩手若真的碰上 55，J 和 T 都有機會配成更大的對子，A4s 卻只有 A。',combos,'call'),
    step('最想讓 QJs 棄牌的是哪一手？',[
      '輪到 JTs。假設 HJ 拿 Q❤️J❤️ 跟注，翻牌 J🔷6☘️2♠️，兩家都中頂對，你的 T 踢腳落後。改拿 A♠️5♠️，翻牌還沒發，對方的兩張牌都比你的 A 小。直接跑五張，對同一手 QJs，兩手相差約 26%。',
      '有了 J♠️，對手還能拿三組 QJs。LJ 幾乎全跟，換 HJ 只剩約半組跟。換成 A5s，四組都沒擋到，兩個位置卻從近四組跟到只剩約 0.67 組。少掉這些跟注，兩手牌的感受很不一樣。',
    ],'固定一手開池後願意跟注的牌，大盲的單挑權益',matchups(replies[0],'C',choices,shifts),
    '只比指定兩手，按合法底牌和公牌各模擬 25 萬次，平手分半。遇到 QJs 和 KQo，A5s 占優。遇到 55，換成 JTs 有利。'),
    step('把跟注差得最多的三手先拿出來',[
      '先不指定大盲手牌，從 LJ 到 HJ，跟注少得最多的是 QJs、55 和 KQo，合計少約 7.47 組。JTs 少碰到壓住它的 QJs 是好消息，卻也少碰到有兩張高牌能拚的 55。兩件事會互相抵銷。',
      '做個檢查。先算被原來的範圍跟注時，大盲能分到多少底池。再把這三手從兩個位置的跟注裡一起拿掉，只對其他手牌重算。A5s 原本在兩個位置差約 0.95%，現在兩邊都接近 34.5%。換成 JTs，面對兩家的跟注也都落在約 36.2%。',
    ],'只看被跟注的對局，拿掉 QJs、55、KQo 前後的估計權益',()=>choices.flatMap(h=>replies.flatMap((id,i)=>{
      const g=call(id,h),name=h+' 對 '+seats[i];
      return [[name+' 全部',percent(g.eq)],[name+' 拿掉後',equityWithout(g,shifts)]];
    })),
    '拿掉後重新計算跟注組數和平均權益。這一步沒有把那三手改放進棄牌，也沒有重算全下 EV。'),
    step('現在改看對手願意棄掉的牌',[
      'HJ 拿 KJo 面對全下會棄牌。拿 JTs 跟 KJo 單挑，估計權益約 32%，你很希望直接收池。換成 A5s，對 KJo 有約 60%。算完 HJ 所有會棄的牌，JTs 約有 45%，A5s 卻有約 54%。',
      '若決定平跟，這些牌都能看到翻牌，但後面還有 13bb 可以下注。原解對 HJ，JTs 推比跟多 0.01149，A5s 推比跟少 0.00584。勝率說明可能打走哪些難纏的對手，還不能代替平跟後每條街的獎金 EV。',
    ],'假設開池方原本會棄牌的牌全部攤牌，大盲能分多少底池？',
    across(replies,choices,(id,h)=>percent(drops(id,h).eq),true),
    '把棄牌那一群單獨拿來跑五張。大盲真的推成功時，拿走的是桌上的 4.5bb，根本不必攤牌。'),
  ],
  transfer:'對 HJ 推，拿 JTs 被跟時有約 36.69% 權益。換成被跟時有 37.02% 的 KTs，原解也會常推嗎？',
  resolution:'KTs 只有 0.01% 推。對手原本會棄的 JTo 跟你打到攤牌，KTs 有約 73% 權益，JTs 則只有約 53%。下一篇讓 HJ 多跟幾組 JTo，算算多一次攤牌各值多少。',
  rule:'先從開池組合分出跟注和棄牌，再各看一次手上的兩張牌少碰到誰。只排被跟注時的勝率，容易漏掉那些很值得留到翻牌的對手。',
});

// Change exactly three weighted combos from folds to calls. An equity here
// values a showdown in chips, not the PKO prize EV of the original decision.
const wider=['KJo','JTo','T9s'];
function lateCalls(){
  const c=call(hj,'JTs'),f=drops(hj,'JTs');
  const pot=nodes[firstBB].pot,shoved=nodes[hj].pot,final=shoved+15-2;
  const rows=wider.map(name=>f.kept.find(r=>r.name===name));
  const value=q=>q*final-(shoved-pot);
  const base=c.share*value(c.eq)+f.share*pot;
  const changed=rows.map(r=>{
    if(!(r.w>=3))throw Error('Expected three available folds');
    return {
      name:r.name,
      share:(c.eq*c.weight+3*r.eq)/(c.weight+3),
      chips:base+3*(value(r.eq)-pot)/(f.weight+c.weight),
    };
  });
  return {pot,rows,value,lines:[{name:'原本',share:c.eq,chips:base},...changed]};
}

const extra=comparison('extra','JTo','JsTd',[hj,reply,firstBB,ordinary[1],open[1]],'call',
  [...priceTags,'JTo','T9s','KJo','籌碼 EV'],{
  title:'HJ 多跟三組 JTo，大盲拿 JTs 被跟時權益更高，怎麼反而少賺？',
  intro:'千人 PKO 剩 152 人。你在 HJ 有 25bb，拿 J♠️T🔷 開到 2bb，CO、BTN 和小盲都蓋，大盲推到 15bb。你補 13bb 就能爭 31.5bb，贏了還能淘汰對手。這一手能不能跟？',
  question:'先查 HJ 的 JTo。然後把自己換到大盲，拿 J♠️T♠️ 推。若有個對手比原解多跟三組 JTo，你會比較高興嗎？',
  feedback:'HJ 的 JTo 原本每次都棄牌，跟比棄少約 0.59 個 GTOW EV 單位。大盲卻未必希望他犯這個錯。接下來換一副底牌，固定大盲拿 J♠️T♠️，只算眼前這手的籌碼。',
  focusByNode:{[firstBB]:'JTs',[ordinary[1]]:'JTs'},
  sections:[
    step('先湊出三種都能多跟三組的範圍',[
      '站在大盲這邊，你知道自己拿 J♠️T♠️，不知道 HJ 的牌。找三手他每次都開到 2bb、遇到 15bb 又全部棄牌的牌。KJo 原本十二組，扣掉 J♠️ 還有九組。JTo 拿走黑桃 J 和 T，剩三張 J 各配兩張不同花的 T，一共六組。',
      'T9s 四組裡少掉 T♠️9♠️，剛好剩三組。接下來每次只改一手。把 KJo 由全棄改成三分之一跟，或是 JTo 從全棄改成一半跟，或是 T9s 從全棄改成全跟。每次都多三組跟注。',
    ],'固定大盲拿 JTs，HJ 原本會開到 2bb 再棄牌的組數',
    ()=>lateCalls().rows.map(r=>[r.name,round(r.w)]),
    '三個假設各做一次，其他牌照原本的頻率打。沒有讓 HJ 改變開池範圍，也沒有讓大盲重新選牌。',combos,'fold'),
    step('哪一手跟了會讓你願意攤牌？',[
      '對 K❤️J🔷，你配到 J 還可能輸踢腳。對 T❤️9❤️，兩家中一對 T，換你的 J 踢腳領先。這兩手的結果容易想像。中間那手 JTo 呢？',
      '假設對手拿 J❤️T🔷，公牌是 A♠️7♠️4☘️2♠️3🔷。你用兩張黑桃做成同花贏走整池。把最後兩張換成 2❤️3☘️，兩家最大的五張都是 A、J、T、7、4，只能平分。你的同花有優勢，但很多時候拿不到整池。',
    ],'大盲拿 JTs，分別對三手牌的估計攤牌權益',
    ()=>lateCalls().rows.map(r=>[r.name,percent(r.eq)]),
    '每一對起手牌按合法花色和公牌模擬 25 萬次，平分各算一半。對 JTo 的 52.51% 是平均分到的比例，不能當成獨贏機率。'),
    step('贏過一半還不夠，因為原本可以拿走 4.5bb',[
      '回到大盲考慮要不要推的時候。你繳的大盲 1bb 已在池裡。對手棄牌，你拿回包含這 1bb 的 4.5bb。對手跟，從你決定推的這一刻再拿出 14bb，最後兩人分 31.5bb。',
      '對 JTo，31.5 乘 52.51% 再減 14，約多 2.54bb。雖然有賺，你讓對手棄牌卻能直接拿到 4.5bb。要讓你更希望他跟，平均至少得分到 18.5bb。把 18.5 除以 31.5，門檻約 58.73%。',
      '身為 HJ 要不要跟，算的卻是 13 除以 31.5，約 41.27%。兩個門檻加起來剛好是百分之百。真的在 PKO 打，得再考慮名次獎金。這兩家打光，只有 HJ 有機會拿到賞金。',
    ],'大盲推了，拿 JTs 收池或被跟，平均比自己棄牌多多少籌碼？',()=>{
      const {pot,rows,value}=lateCalls();
      return [['HJ 棄牌',pot],...rows.map(r=>[r.name+' 跟注',round(value(r.eq))])];
    },'KJo 跟了，大盲平均拿回約 10.06bb，少於剛推進去的 14bb。T9s 跟了，則比直接收池還多約 3.60bb。','bb'),
    step('多跟三組，先只看被跟到的那幾次',[
      'HJ 見到 15bb，從有明細的開池牌扣掉 J♠️T♠️，約剩 366.94 組，其中約 115.80 組會跟。這裡略過合計 0.0016 組沒有回應明細的 J7s 和 K4s，也沒重建其他六家棄牌的底牌。',
      '加入三組 JTo，原本約 115.80 組的權益是 36.69%，多出來的三組是 52.51%。各自乘上組數，相加再除以約 118.80，得到 37.09%。只看被跟的時候，JTs 確實打得更好。',
    ],'原本的範圍和三次假設，大盲被跟時的估計權益',
    ()=>lateCalls().lines.map(t=>[t.name,percent(t.share)]),
    '後三列分別比第一列多三組跟注。換成 KJo，你怕它跟。換成 JTo 和 T9s，被跟時的平均權益都提高了。'),
    step('再把拿不到 4.5bb 的那三次補回去',[
      '四種情況都從同樣的 366.94 組出發。原本約 68.44% 直接收池，另外約 31.56% 要跑五張。前者乘 4.5bb，後者乘被跟時的平均得失，兩筆相加，大盲推一次約多 2.309bb。',
      '多跟三組，直接收池的比例降到約 67.63%。換成 JTo 跟，每碰到它一次就少拿約 1.96bb。乘上三組，再除以 366.94，平均每次推少約 0.016bb。換 T9s 跟，反而多約 0.029bb。',
      '這裡暫時只看籌碼，固定雙方其餘打法。若有人說這位 HJ 特別愛跟，先多問一句，他連 JTo 都跟，還是連 T9s 都跟？只知道跟注率增加，還不知道你的 JTs 會多賺還是少賺。',
    ],'把對手棄牌也算進去，大盲拿 JTs 推一次的平均籌碼收益',
    ()=>lateCalls().lines.map(t=>[t.name,+t.chips.toFixed(3)]),
    '都從大盲面對 2bb 開池起算，計算時保留未取整的組數。沒有把這些籌碼換成獎金，也沒有重算對手改打以後的平跟 EV。','bb'),
    step('換成 KTs，會不會希望 JTo 跟？',[
      '改拿 K♠️T♠️。你沒擋 J，只擋了一張 T，對手的 JTo 還有九組。兩家一起配到 T，你有 K 踢腳。固定兩手直接攤牌，估計你分到約 73.17%，超過剛才的 58.73%。這次若 JTo 跟，31.5 乘 73.17% 再減 14，約賺 9.05bb，比直接收池多 4.55bb。',
      '回到這場 PKO 的原解，HJ 並不會用 JTo 跟注全下。大盲的 KTs 留著平跟，翻牌還有機會和整批 JTo 打。JTs 和 KTs 的全下獎金 EV 都高於棄牌，KTs 推的 EV 甚至更高，最後卻是 JTs 幾乎每次推。',
    ],'回到原解，大盲對 HJ，各動作相對棄牌的獎金 EV',
    ()=>['JTs','KTs'].flatMap(h=>[['平跟','C'],['全下','R15']].map(([name,k])=>[h+' '+name,gap(firstBB,h,k,'F')])),
    'KTs 平跟的 EV 比全下多 0.00962，JTs 則是全下多 0.01149。跟上一張圖的單位不同，只在這張圖裡比較。',ev,['call','jam','call','jam']),
  ],
  transfer:'拿 A5s 推，假設 HJ 願意多跟三組 KJo。你對 KJo 約有 60.08% 權益。只算籌碼，會希望這三組跟還是棄？',
  resolution:'希望他跟。31.5 乘 60.08% 再減 14，約多 4.93bb，略高於 4.5bb。剛才讓 JTs 吃虧的 KJo，碰到 A5s 讓你多贏了一點。',
  rule:'對手把原本會棄的牌拿來跟，先比較碰到這手牌時，攤牌比直接收池多賺還是少賺。再按它出現的機率，估計整筆全下的收益改變。',
});

export const neighborComparisons=[neighbors,swap,queenJack,called,extra];
