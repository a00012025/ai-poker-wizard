import {lesson,view,matchup,frequency,margin,weight} from './endgame-table-evidence.js';
import {opponentGroup} from '../core/bubble-charts.js';
import {equityWithout,percent} from '../core/defence-ranges.js';
import {chart} from '../../lesson-chart.js';
import {combos} from '../final/seat-evidence.js';

export const hijackCalls=[
  ['response-12063-HJ-R15','HJ 三桌'],
  ['response-12471-HJ-R15','HJ 兩桌'],
];
export const blindPush=[
  ['k12063-BB-HJ','大盲三桌'],
  ['k12471-BB-HJ','大盲兩桌'],
];
export const hijackOpen=[
  ['k12063-HJ','HJ 三桌'],
  ['k12471-HJ','HJ 兩桌'],
];

const handHistory=[...hijackCalls,...blindPush,...hijackOpen];
// The chart labels name the HJ holding, but the weights come from the BB's
// actual 15bb shove, with that HJ hand removed exactly once.
const againstPush=blindPush.map(([id],i)=>[id,hijackCalls[i][1]]);
const pushed=(id,h)=>opponentGroup(id,h,'R15');
const whole={unit:'%',read:(id,h)=>percent(pushed(id,h).eq)};
const total={unit:combos,read:(id,h)=>+pushed(id,h).weight.toFixed(4)};
const except=hands=>({unit:'%',read:(id,h)=>equityWithout(pushed(id,h),hands)});

// Match the overlapping mass within each starting hand. Folding two
// fractional combinations in one class must not cancel a new class.
function splitPush(h){
  const [before,after]=blindPush.map(([id])=>new Map(pushed(id,h).kept.map(row=>[row.name,row])));
  const parts=['共同','減少','增加'].map(label=>({label:h+' '+label,mass:0,won:0}));
  for(const name of new Set([...before.keys(),...after.keys()])){
    const a=before.get(name),b=after.get(name);
    const x=a?.w??0,y=b?.w??0,shared=Math.min(x,y);
    [shared,x-shared,y-shared].forEach((w,i)=>{
      parts[i].mass+=w;
      parts[i].won+=w*(a??b).eq;
    });
  }
  return parts;
}
function split(title,paragraphs,label,unit,insight){
  const rows=()=>['JTs','KTs'].flatMap(splitPush).map(({label,mass,won})=>
    [label,unit===combos?+mass.toFixed(4):percent(won/mass)]);
  return {title,paragraphs,chart:chart(label,rows,insight,null,unit,0)};
}

export const nineSwitch=lesson('nine-switch','JhTh',handHistory,
  ['HJ','BB','25bb','15bb','跟注全下','K9s','KTs','QTs'],{
  title:'JTs 對大盲全下的權益提高了，為什麼反而常棄？',
  intro:'千人 PKO 還有 24 人。你在 HJ 有 25bb，拿 J❤️T❤️ 開到 2bb，棄到大盲，他推滿 15bb。你再跟 13bb 就能爭 31.5bb。剩 16 人時，八個座位的籌碼和動作一樣。',
  question:'你記得三桌時 JTs 每次跟，兩桌時只跟約 15%。是不是大盲換了一批讓你更難贏的牌？',
  feedback:'把所有推牌放回去，兩桌時 JTs 反倒略有改善。換成 KTs，改善幅度接近兩倍。要看出差別，先找大盲少推和多推哪些牌，尤其是一手 K9s。',
  bountyStudy:{id:'response-12063-HJ-R15',hand:'JTs',metric:'call'},
  focusByNode:{'k12063-BB-HJ':'K9s','k12471-BB-HJ':'K9s'},
  sections:[
    view('大盲直接推滿時，你對上多少組牌？',[
      '大盲整體推牌率從約 13.31% 變成 13.00%。你拿著 J❤️T❤️，先扣掉大盲不能有的組合，再乘上他拿各手牌推滿的比例。算出三桌約有 162.29 組，兩桌約 158.05 組。這些才是你決定跟注要面對的牌。',
      '讓每一組和你的牌單挑，按組數加權，平分各半。JTs 從約 41.24% 升到 41.76%。若是 K❤️T❤️，約從 40.53% 升到 41.53%。兩次都是 JTs 略高，改善較多的卻是 KTs。',
    ],'HJ 遇到大盲推 15bb，對全部推牌的估計攤牌權益',againstPush,'JTs KTs',whole,
      '兩手都先開到 2bb，沒有把大盲只加到 4.5bb 或 5bb 的牌算進去。按合法花色和公牌抽樣，未重建其餘六家棄掉的牌。'),
    split('看似只少了四組，實際換了多少牌？',[
      '拿 JTs 時，大盲的 KQo 在兩個階段分別約有 9.12 組、3.69 組推。把兩次都有的 3.69 組先留著，用未四捨五入的組數相減，約 5.44 組只屬於三桌。換 K9s，三桌約 0.79 組推，兩桌約 4 組，多出約 3.21 組。',
      '把這個算法用在每一手牌。大盲兩次共同推的約 147.48 組，另有約 14.81 組減少，約 10.57 組增加。只看淨減的 4.24 組，會漏掉大部分改動。',
    ],'扣掉 HJ 底牌，大盲的 15bb 推牌分成哪三部分？',combos,
      '共同加上減少，還原剩三桌的牌。共同加上增加，還原剩兩桌的牌。KTs 擋到不同對手，必須重新算一遍。'),
    split('少掉的對手和新來的對手，哪邊好打？',[
      'JTs 對共同的牌約有 41.57% 權益，對少掉的部分只有約 38.05%，對新增的部分卻有約 44.52%。兩個方向都讓整體權益上升。',
      '換 KTs，對少掉的部分只有約 36%，對新增的部分超過一半。雖然多出來的牌只占兩桌推牌的約 6.4%，它們對 KTs 特別有利。',
    ],'只對上各部分的推牌，HJ 兩手牌能分到幾成底池？','%',
      '兩桌時你拿 KTs，大盲有 145.3831 組共同牌，另有 9.912 組新增的牌。兩者各乘自己的權益，相加再除以 155.30 組，才會回到約 41.53%。'),
    view('最大的兩筆增加，一手 A、一手 K',[
      '還沒扣掉你的底牌，大盲的 A6o 從幾乎不推變成約 34% 推。K9s 則從約兩成變成幾乎都推。假如你拿 J❤️T❤️，這兩手跟你都沒有撞牌。',
      '換 K❤️T❤️，十二組 A6o 還在，K9s 卻少了紅心這一組。剩下三組乘上約 99.93%，兩桌時接近三組。你能遇到的 K9s 比拿 JTs 少，遇到它的好處卻更大。',
    ],'還沒指定 HJ 底牌，大盲拿兩手牌各用幾組推滿？',blindPush,'A6o K9s',weight('jam'),
      '扣掉 K❤️ 之後，大盲的 K9s 從約 0.59 組變成約 3 組。光這一手就占你拿 KTs 時新增組數的近四分之一。'),
    matchup('兩家一起中一張 K，T 踢腳有多重要？',[
      '假設大盲拿 K♠️9♠️，翻牌 K☘️7🔷2❤️。你拿 K❤️T❤️ 和對手一起中頂對，踢腳大一點。若拿 J❤️T❤️，兩張底牌連一對都沒中。回到翻牌前，兩手對 K9s 的估計權益相差約 25%。',
      '若大盲拿 A6o，兩手跟對方都沒有共同點數。JTs 有約 49% 權益，還略高於 KTs。在大盲多推的這兩手牌裡，能讓 KTs 占優的是 K9s。',
    ],'剩兩桌，HJ 對大盲這兩手推牌的估計權益',hijackCalls[1],'JTs KTs',blindPush[1],'jam','K9s A6o',
      '這兩手在剩三桌時也能出現。所謂增加，指同一手推的組數變多。'),
    view('拿掉 K9s，其他牌都照舊呢？',[
      '從每一桌的推牌中移除 K9s，把這手的組數和對它的加權權益一起扣掉，再除以剩下的組數。這是把一手牌拿掉的試算，沒有讓雙方重新選打法。',
      '剩兩桌，JTs 從約 41.76% 降到 41.71%，KTs 卻從約 41.53% 降到 40.99%。再比三桌和兩桌，兩手的改善幅度都只剩 0.5% 左右。',
    ],'假設大盲不推 K9s，HJ 對剩下推牌的估計權益',againstPush,'JTs KTs',except(['K9s']),
      'K9s 能解釋 KTs 的攤牌權益為何改善更多。如果對手真的改打法，這個試算卻推不出 HJ 的跟注期望會變多少。'),
    view('同樣補 13bb，跟注還要看比賽走到哪裡',[
      '你若棄牌留 23bb，跟輸留 10bb。跟贏能淘汰大盲，平分卻拿不到賞金。大盲頭上的賞金折算從約 2.38bb 降到 2.17bb，場上也少了八人。兩次籌碼門檻都是 41.27%，同一份底池對名次和賞金的價值卻可能不同。',
      '三桌時 JTs 跟比棄多約 0.04679 GTOW EV。兩桌只多約 0.00006，靠近打平，可能受收斂影響。KTs 這次跟多約 0.00375。從攤牌權益查到的那手 K9s，有助於區分兩手對大盲的處境，還無法把所有期望差都歸給它。',
    ],'同樣開到 2bb，HJ 遇大盲推到 15bb 的跟注率',hijackCalls,'JTs QTs KTs',frequency('call'),
      '在賞金比較裡把 JTs 換成 QTs。剩 16 人，QTs 對全下估計有約 41.41% 權益，仍然每次都棄，跟比棄少約 0.01933。'),
  ],
  transfer:'剩 16 人，若你只知道 JTs 比 KTs 的攤牌權益高約 0.23%，能斷定它要更常跟嗎？',
  resolution:'JTs 約 15% 跟，KTs 約 97%。兩手跟棄期望都接近，還有名次與淘汰賞金要算。先把三桌時每次都跟的 JTs 留住，別為了這點權益差把兩桌的比例反過來用。',
  rule:'先按每手牌分出減少和增加的組數，再試著拿掉你認為最關鍵的一手。這樣能檢查攤牌權益怎麼變，最後還得回到實際跟棄的期望。',
});

export const nineSuit=lesson('nine-suit','As9s',handHistory,
  ['HJ','BB','25bb','15bb','跟注全下','A9o','KQs','KQo'],{
  title:'A9s 每次都跟，A9o 幾乎都棄。換一張花色，擋住的牌一樣嗎？',
  intro:'千人 PKO 最後三桌，你在 HJ 有 25bb，拿 A♠️9♠️ 開到 2bb。CO、BTN 和小盲都棄牌，15bb 的大盲推滿。現在把 9♠️ 換成 9🔷，再看一次這個決定。',
  question:'兩手都拿走一張 A 和一張 9。跟注率相差超過 90%，是不是因為同花 A9 會擋掉更多大盲的強牌？',
  feedback:'這一桌大盲會推的每種手牌，對兩手 A9 剩下的組數都一樣。差別出在同一批對手發完五張公牌後，你能分到多少。先把這個結果算清楚，再把 A9 換成 KQ 試一次。',
  bountyStudy:{id:'response-12063-HJ-R15',hand:'A9s',metric:'call'},
  focusByNode:{'k12063-BB-HJ':'A9s','k12471-BB-HJ':'A9s'},
  sections:[
    view('起手都開 2bb，現在還跟 13bb 嗎？',[
      '兩手 A9 在 HJ 都每次開到 2bb，輪到大盲才推滿。底池 18.5bb，你跟完有 31.5bb。你有機會淘汰大盲，自己若輸還有 10bb。剩 16 人那桌照樣打到這一步。',
      '拿 A♠️9♠️，兩次都跟。換 A♠️9🔷，三桌時只跟約 6%，兩桌時都棄。對手還沒看到你的底牌，怎麼判斷這張 9 讓他少了哪些手？',
    ],'HJ 開到 2bb，兩手 A9 對大盲全下的跟注率',hijackCalls,'A9o A9s',frequency('call'),
      '同花 A9 有四組，不同花 A9 有十二組。這裡先比較自己每拿到一種牌時的選擇，下一張圖換成數對手的組數。'),
    view('逐手扣掉手裡那張 9',[
      '你拿走一張 A，對手的 AA 剩三組，AKo 剩九組。把 9♠️ 換成 9🔷，對手的 99 仍有三組，K9s 也仍有三組。能同時撞到你兩個點數的，只剩大盲自己也拿 A9。',
      '你拿同花 A9 時，對手的 A9s、A9o 分別還有三組和六組。你拿不同花 A9 時，卻各有兩組和七組。這裡本來可以出現差距，但兩個階段大盲都沒用任何一種 A9 推滿。',
    ],'固定 HJ 底牌，大盲推到 15bb 的總組數',againstPush,'A9o A9s',total,
      '把每手能發出的組合乘上大盲推牌率再加總。三桌約 150.94 組，兩桌約 146.73 組。逐手檢查，連組成都相同。'),
    view('同一手對手牌，發完公共牌再比',[
      '假設大盲拿 A☘️K🔷，翻牌 Q♠️7♠️2❤️。拿 A♠️9♠️ 已有堅果同花聽牌，轉牌 T♠️ 就成花。換 A♠️9🔷，轉牌同樣是 T♠️，還得在河牌再等一張黑桃才會有同花。',
      '把大盲所有推牌都放回來，按合法花色和公牌抽樣，平分折半。剩三桌 A9o 約 40.26%，A9s 約 43.42%。最後兩桌也還差約 3%。分母相同，這次能直接比較對上同一批牌的表現。',
    ],'HJ 兩種 A9 對大盲完整推牌的估計權益',againstPush,'A9o A9s',whole,
      '每桌各看自己的兩種花色。兩家單挑的估計沒有重建其他六人的棄牌，也沒有把誰能拿到賞金折進權益。'),
    matchup('先挑出踢腳比 9 大的三十六組不同花 A',[
      '大盲的 ATo、AJo、AQo、AKo 在兩個階段都每次推。你有一張 A，這四手各剩九組。對上其中任何一手，即使兩家都中頂對 A，你的 9 都輸踢腳。',
      '只看這三十六組，四手牌權重相同。A9o 平均約有 26.72% 權益，A9s 約有 30.94%。剩兩桌時，它們合計約占全部推牌的四分之一，所以只算這部分，A9s 對全部推牌的權益就已經領先 A9o 約 1%。',
    ],'剩兩桌，兩種 A9 對大盲四手不同花大 A 的估計權益',hijackCalls[1],'A9o A9s',blindPush[1],'jam','ATo AJo AQo AKo',
      '兩手對這一部分的權益差約 4.23%。乘上 36 再除以 146.73，折算成對整個全下範圍的權益差，約為 1.04%。'),
    view('如果對手沒用這四手推呢？',[
      '把剛才的三十六組全部先放到一旁。大盲的其他牌還按原來的比例推。最後兩桌，兩種 A9 現在都只對上約 110.73 組，A9o 估計有約 45.60% 權益，A9s 約 48.36%。',
      '還有約 2.76% 的差距，因為碰到 99、JJ 這些口袋對，同花 A9 的成花機會也沒消失。不過這 2.76% 用的是較小的分母，不能直接加上剛才那 1%。',
    ],'試算移除四手不同花大 A，HJ 對其餘推牌的估計權益',againstPush,'A9o A9s',except(['ATo','AJo','AQo','AKo']),
      '再乘上 110.73，除以 146.73，折算成對整個全下範圍的權益差，剩下這批牌貢獻約 2.09%。用未四捨五入的數字相加，合計約 3.12%，和完整範圍相符。'),
    view('這一次，3% 夠不夠改變跟棄？',[
      '把那三十六組放回去，再看實際的跟注決定。三桌時 A9s 跟比棄多約 0.331 GTOW EV，A9o 卻略少約 0.0018。後一手有少量跟注，接近打平，可能受收斂精度影響。',
      '兩桌時差距更好認。A9s 跟比棄多約 0.297，A9o 少約 0.021。若你打算把兩手都棄，漏跟同花的損失，比把不同花的也拿去跟大得多。',
    ],'回到原來的大盲推牌，HJ 跟到底比棄牌多多少 GTOW EV？',hijackCalls,'A9o A9s',margin('call'),
      '在賞金比較把 A9s 切到 A9o，逐一讀剩 24 人和 16 人的跟注率。三桌時看到少量跟，還得回來看動作之間差多少。'),
    view('換成 KQ，總組數也會跟著花色變',[
      '最後兩桌。你拿 K♠️Q♠️，對手的 KQs 剩三組，KQo 剩六組。改拿 K♠️Q🔷，對手的 KQs 只剩兩組，KQo 多了一組。和剛才的 A9 一樣，一種少一組，另一種多一組。',
      '差別在於，大盲碰到這次開池，KQs 約 99.70% 推，KQo 卻只約 30.72% 推。現在你拿同花 KQ，多留一組常推的 KQs，少留一組較少推的 KQo。整體多出約 0.69 組全下。',
    ],'同一張 K 配兩種 Q，大盲還有幾組會推到 15bb？',againstPush,'KQo KQs',total,
      '多出來的組數正好是 0.9970 減掉 0.3072。換花色影響兩件事，自己如何成花，對手還能拿哪些牌。'),
  ],
  transfer:'假如大盲的 KQs 和 KQo 都每次推，你從 K♠️Q♠️ 換成 K♠️Q🔷，還會讓他少推約 0.69 組嗎？',
  resolution:'不會。兩種花色都留給他九組 KQ，每一組權重相同。即使他推的組數沒改，你成花的機會還是會變。',
  rule:'先確認對手有沒有把同樣兩個點數拿來推，再分開數他兩種花色的組合。分母對得上，才知道差別來自對手換牌，還是你對同一批牌有不同勝算。',
});
