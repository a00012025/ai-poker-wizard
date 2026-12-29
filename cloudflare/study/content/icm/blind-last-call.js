import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';

const ev=' GTOW EV';
const tags=['翻前','ICM','非對稱','盲位戰','泡沫','SB','BB','34bb','36bb'];
const dates=[
  {remaining:180,raise:'fu-10246-SB-C-R3',reply:'response-10246-nine',last:'response-10246-final',size:'R9'},
  {remaining:160,raise:'fu-11623-SB-C-R3',reply:'response-11623-ten',last:'response-11623-final',size:'R10.5'},
  {remaining:152,raise:'ai30-limp-iso',reply:'response-11617-ten',last:'response-11617-final',size:'R10.5'},
];
const bubble=dates[2];
const stages=read=>dates.map(t=>['剩 '+t.remaining+' 人',read(t)]);
const repeated=(hands,read)=>dates.flatMap(t=>hands.map(h=>[t.remaining+' 人・'+h,read(t,h)]));
const queens=['AA','QQ'];
const light=['A2o','Q5o'];
const against=(id,code,h)=>percent(versus(id,h,code).eq);
const calls=(id,h)=>percent(versus(id,h,'C').share);

const pair={
  id:'blind-last-pair',title:'小盲 limp-raise 到 10.5bb，大盲為什麼拿 AA 跟注，拿 QQ 卻全下？',
  tags:[...tags,'limp-raise','AA','QQ','AQo'],focus:'AA',holding:'AsAd',
  pressurePreset:{track:'near',remaining:152,hero:7,villain:6},
  nodeIds:[bubble.reply,...dates.filter(t=>t!==bubble).map(t=>t.reply),...dates.flatMap(t=>[t.raise,t.last])],
  intro:'千人賽剩 152 人，棄牌到小盲。小盲有 36bb，補到 1bb。你在大盲有 34bb，加到 3bb，小盲再加到 10.5bb。你拿 A♠️A🔷，最希望他用哪些牌繼續？',
  question:'假設他會用很多弱 Ax 和 Q5o 這一類的牌 limp-raise，你會直接推，還是先跟注？把自己的牌換成 QQ，答案為什麼會不同？',
  feedback:'AA 全部跟注，QQ 全部推。把比賽往回推到剩 160 人、180 人，答案一樣。要知道 QQ 在全下時多得到了什麼，先站到小盲那一邊，看他怎麼面對全下。',
  sections:[
    {title:'三張桌子，小盲各加到多少？',paragraphs:[
      '三個階段都用同一組碼量，小盲都有 36bb，大盲都是 34bb。小盲補盲後，大盲加到 3bb。剩 180 人，小盲再加到 9bb。剩 160 人跟 152 人，這次再加注用的是 10.5bb。',
      '在這三桌，大盲都拿六組 AA 和六組 QQ 加到 3bb。走到這一步的都是完整的六組，沒有先把一部分留在過牌範圍。',
    ],chart:chart('面對小盲 limp-raise，大盲拿 AA 和 QQ 有多常平跟？',()=>repeated(queens,(t,h)=>rate(t.reply,'C',h)),
      '大盲拿六組 AA 都只跟，拿六組 QQ 都推到 34bb。','call')},
    {title:'AA 是跟注和全下差不多，還是真的更想跟？',paragraphs:[
      '剩 152 人這桌，大盲平跟完底池有 22bb，還剩 23.5bb 有效籌碼。翻牌就算兩人都過牌，後面還有兩條街能把籌碼放進去。',
      'AA 全下的 EV 當然很高。問題在於，若先跟注，小盲有機會再拿哪些牌下注？這些牌一旦被全下打掉，就不可能再替你多放籌碼了。',
    ],chart:chart('大盲拿 AA，平跟比推到 34bb 多多少 EV？',()=>stages(t=>gap(t.reply,'AA','C','R34')),
      '三個階段平跟都明顯領先。即使剩 180 人時小盲只加到 9bb，AA 也願意先看翻牌。',null,ev)},
    {title:'推回去，小盲大約會棄掉三分之二',paragraphs:[
      '先看小盲整體的 limp-raise 範圍。大盲推回來，剩 180 人時要再補 25bb，另外兩桌要再補 23.5bb。小盲願意加到 9bb 或 10.5bb 的牌，最後約三分之一願意跟注全下。',
      '小盲準備棄掉的牌裡，最多的是弱 Ax，再來是帶一張 K 或 Q 的不同花牌。它們在這裡加注，可以打掉不少原本比自己好的牌。輪到自己再面對全下，就沒有辦法靠加注讓對手棄牌了。',
    ],chart:chart('大盲推到 34bb，小盲的 limp-raise 有多常棄牌？',()=>stages(t=>rate(t.last,'F')),
      '三個階段都只跟約三分之一。這是小盲的整體頻率，大盲拿不同手牌時，會再擋掉其中一些組合。','fold')},
    {title:'被打掉的弱牌，原本有幾組？',paragraphs:[
      '挑 A2o 跟 Q5o。它們都要先從小盲補盲，再從補盲裡選擇加注。十二組手牌一路算到這裡，剩下能面對全下的組合才是我們要看的。',
      '剩 152 人，A2o 還有約八組，Q5o 也有五組多。這兩手就占了十三組以上，不能因為看到 10.5bb 很大，就假設小盲很少加注後棄牌。',
    ],chart:chart('大盲全下後，小盲光是 A2o 和 Q5o 就棄了幾組？',()=>repeated(light,(t,h)=>handCombos(t.last,h,'F')),
      'A2o 在三桌一直有七、八組。Q5o 從約兩組增加到五組多。這裡按小盲之前的行動加權，還沒指定大盲手牌。','fold',' 組')},
    {title:'小盲如果拿 A2o 跟注，會損失多少 EV？',paragraphs:[
      '剩 152 人，補 23.5bb 能爭 69bb，純籌碼門檻約 34%。A2o 對大盲全下範圍的單挑 equity 只有約 32%，Q5o 更只有約 29%。只用籌碼算都已經不太夠。',
      '還要考慮小盲輸掉以後只剩 2bb，當下棄牌卻有 25.5bb。這個價差下，有 A 能擋 AA 或有 Q 能擋 QQ，都不足以讓這兩手牌再跟。',
    ],chart:chart('推到 34bb 後，小盲拿 A2o、Q5o 跟注相對棄牌的 EV',()=>repeated(light,(t,h)=>gap(t.last,h,'C','F')),
      '小盲三個階段都棄掉全部的 A2o 跟 Q5o。用來加注的理由，到了只能跟注或棄牌的時候，已經少了一個。',null,ev)},
    {title:'大盲拿 AA，還能遇到幾組願意跟的牌？',paragraphs:[
      '再換回大盲。小盲願意跟的牌集中在大對子、AQ 和 AK。你拿兩張 A，會讓小盲的 AA 從六種花色組合剩一種，也同時減少很多 AQ 和 AK。',
      '剩 152 人，把大盲的 AA 扣掉，小盲願意跟注全下的牌只剩約 11 組。換成 QQ，還有約 14.6 組。別忘了小盲會棄的牌也被擋掉一部分，所以要跟調整後的總組數一起比較。',
    ],chart:chart('扣掉大盲手牌後，估計小盲會跟注全下的比例',()=>repeated(queens,(t,h)=>calls(t.last,h)),
      '三張桌子，拿 AA 都比 QQ 更難等到跟注。這裡只處理大盲兩張牌的阻擋效應，沒有再推算前面六家的棄牌。','call')},
    {title:'QQ 明明被跟注時不到五成，為什麼更想推？',paragraphs:[
      '固定剩 152 人。假設大盲推，小盲每次會跟的那一段，AA 對它有約 84% 的 equity，QQ 只有約 42%。如果只想被更弱的牌跟注，應該輪到 AA 先推才對。',
      '現在看另一半。小盲準備棄掉的牌對 AA 只剩約 10% 的 equity，對 QQ 卻還有約 25%。像 A2o、K4o 都可能在翻牌直接配到比 Q 大的對子。QQ 全下讓這些牌棄牌，等於不讓它們再看到那張 A 或 K。',
      'AA 則不太怕那些牌反超。讓它們留下來，翻牌買到聽牌、配到一對，甚至完全沒中但繼續詐唬，AA 都有機會多拿價值。這說明兩手牌的取捨，沒有假設對手翻後一定會再下注。',
    ],chart:chart('剩 152 人，大盲拿 AA、QQ 對小盲兩段範圍的單挑 equity',()=>['C','F'].flatMap(code=>
      queens.map(h=>[h+' 對'+(code==='C'?'跟注':'棄牌'),against(bubble.last,code,h)])),
      '後兩列是假設會棄牌的那段也發完五張公牌。QQ 全下打掉的牌還有約四分之一的 equity，AA 全下打掉的牌卻只剩約一成。','call')},
    {title:'小盲換成 AQo，還需要靠阻擋牌讓對手棄牌嗎？',paragraphs:[
      '小盲的 AQo 一樣會擋到 AA、QQ 和 AK，可是它跟 A2o 有個很大的差別。大盲還會推一些 AJ、AT 和中小對子。AQo 碰到其中一部分可以主導對手，遇到口袋對通常也有兩張高牌。',
      '再想一下大盲的 AA 去哪裡了。這三桌都留在平跟。小盲面對全下時，完全不必和那六組 AA 攤牌。把平跟、全下當成同一個範圍，這一步就會算錯。',
    ],chart:chart('小盲 AQo 對大盲全下範圍的單挑 equity',()=>stages(t=>against(t.reply,'R34','AQo')),
      '三桌都接近五成。這裡只看已經 limp-raise 的 AQo，不代表小盲一開始都用 AQo 補盲。','call')},
    {title:'最後用跟注 EV 確認',paragraphs:[
      '大盲推到 34bb，小盲拿 AQo 三次都跟。這些牌也是大盲拿 AA 會擋掉的跟注組合。回頭看，AA 先跟注既留住一大群弱牌，也不急著把底池放大。',
      '如果實戰對手反而拿 AA 常推，並減少 AJ 和小對子的全下，AQo 就少了能主導的牌，還多了容易被壓制的牌。要先重算這個新的範圍，再決定能跟到哪裡。',
    ],chart:chart('小盲拿 AQo，跟注大盲全下比棄牌多多少 EV？',()=>stages(t=>gap(t.last,'AQo','C','F')),
      '三桌都比棄牌好。跟 A2o 一樣拿著 A，踢腳換成 Q，多了不少對手全下時自己還領先的組合。',null,ev)},
  ],
  rule:'大盲面對 limp-raise，先問全下會打掉哪些牌。QQ 若能打掉不少帶一張 A 或 K 的牌，現在就能保住不少 equity。AA 更想讓這些牌有機會在翻後繼續。',
  transfer:'小盲加到 10.5bb，大盲跟注。小盲翻牌拿到頂對，能因為對方翻前沒有推就排除 AA 嗎？',
  resolution:'這三桌的大盲都把六組 AA 留在跟注，反而是六組 QQ 全部推。有些牌面上，大盲平跟以後的超對甚至比你想像中更多。',
};

const open={raise:'ai30-raise-3bet',reply:'response-11617-eighteen',last:'response-11617-eighteen-final',size:'R18'};
const lines=[bubble,open];
const pushCost=t=>34-(t===bubble?3:9);
const callCost=t=>34-Number(t.size.slice(1));
const compare=(hands,read)=>hands.flatMap(h=>lines.map(t=>[h+(t===bubble?' 對 10.5':' 對 18'),read(t,h)]));
const folds=(t,h)=>percent(versus(t.last,h,'F').share);
const paid=(t,h)=>against(t.last,'C',h);
const shove=(t,h)=>gap(t.reply,h,'R34','F');
const two=['22','KTo'];
const kings=['KTo','K5o'];

// Hold the ICM strategies fixed. A conditional chip payoff ignores upstream folds
// and the value of the chips left after folding.
function chipGain(t,h){
  const g=versus(t.last,h,'C');
  const current=nodes[t.reply].pot;
  const contested=nodes[t.last].pot+callCost(t);
  return +((1-g.share)*current+g.share*(contested*g.eq-pushCost(t))).toFixed(2);
}

const deuces={
  id:'blind-last-deuces',title:'大盲拿 22，面對 10.5bb 棄牌，面對 18bb 反而全下？',
  tags:[...tags,'22','KTo','K5o','4bet','5bet','limp-raise'],focus:'22',holding:'2s2d',
  nodeIds:[open.reply,open.last,open.raise,'t11617-BB-SB',bubble.reply,bubble.last,bubble.raise],
  replayFrom:bubble.reply,
  pressurePreset:{track:'near',remaining:152,hero:7,villain:6},
  intro:'千人賽剩 152 人，小盲 36bb、大盲 34bb。小盲補盲，你在大盲拿 2♠️2🔷 加到 3bb，小盲又加到 10.5bb。這時候 22 每次都棄牌。換一條行動線，小盲一開始就開到 4bb，你加到 9bb，小盲再加到 18bb，走到這裡的 22 卻每次都推。',
  question:'如果小盲一開始就開到 4bb，大盲 3bet 到 9bb，小盲 4bet 到 18bb，這次大盲還會棄掉 22 嗎？',
  feedback:'走到這裡的 22 全部推到 34bb。對手加得更大，反而更想推。這件事有兩個容易誤會的地方，一個是哪些 22 會走到這裡，另一個是推下去還要拿多少籌碼冒險。',
  sections:[
    {title:'第一次加到 3bb 和 9bb，後面差在哪？',paragraphs:[
      '先把兩條路分清楚。小盲補盲再加到 10.5bb，這是 3bet，大盲全下是 4bet。換成小盲開到 4bb，再加到 18bb，大盲全下已經是 5bet。',
      '拿 22 或 KTo，第一種走法到這裡都棄牌，第二種都推。甚至前面看到大盲拿 AA 等著翻後打，換到這裡也幾乎每次都全下。',
    ],chart:chart('小盲再加到 10.5bb 或 18bb，大盲推到 34bb 的頻率',()=>compare([...two,'AA'],(t,h)=>rate(t.reply,'R34',h)),
      '每兩列都是同一手牌。10.5bb 與 18bb 代表兩條完整的翻前行動，連大盲自己前一步投了多少都不同。','jam')},
    {title:'「22 全推」到底有幾組？',paragraphs:[
      '大盲看到小盲開到 4bb，能跟注，也能棄牌。六組 22 裡只有約 1.35 組先加到 9bb。再遇到小盲加到 18bb，這一組多全部推，其他的 22 根本沒有這個選擇。',
      'KTo 更少，十二組中不到一組走到這裡。若把最後一步的 100% 推回去當成「拿到 KTo，面對 4bb 就加到 9bb，準備打光」，第一步就多加了十一組以上。',
    ],chart:chart('小盲再加注，大盲原本有幾組牌會走到這一步？',()=>compare(two,(t,h)=>
      +nodes[t.reply].hands[h].reach.toFixed(2)),
      '對 18bb 時的 22 約 1.35 組，KTo 只有約 0.58 組。這兩手分別來自原本的六組和十二組。','raise',' 組')},
    {title:'現在才開始算大盲要冒的風險',paragraphs:[
      '面對 10.5bb，大盲只放了 3bb，推到 34bb 還要拿 31bb 去爭桌上 14.5bb。面對 18bb，大盲已經放了 9bb，只差 25bb，底池卻已經有 28bb。',
      '之前放進去的籌碼，棄牌拿不回來。判斷下一步要不要推，看的就是剩下的 31bb 或 25bb，能換到多大的底池。',
    ],chart:chart('大盲現在推到 34bb 要再放多少？小盲棄牌能拿下多少？',()=>[
      ...lines.map(t=>['再放・對 '+t.size.slice(1),pushCost(t)]),
      ...lines.map(t=>['底池・對 '+t.size.slice(1),nodes[t.reply].pot])],
      '第二種走法少冒 6bb 的風險，對手棄牌時能直接拿下的底池還多了 13.5bb。','jam','bb')},
    {title:'既然更想全下，是不是小盲 4bet 後棄太多？',paragraphs:[
      '把大盲兩張牌扣掉，按小盲走到這裡的組合和面對全下的策略，估計有多少牌會棄。拿 22 時，對手棄牌的機率從約 65% 降到約 40%。',
      'KTo 在兩條路上都比 22 更容易讓對手棄牌，但對上 18bb 時也不到五成。這兩手選擇全下，都發生在小盲比較不願意棄牌的那一種情況。',
    ],chart:chart('大盲拿 22、KTo 推到 34bb，小盲估計有多常棄牌？',()=>compare(two,folds),
      '只扣掉大盲手牌，不另外推估前面六家棄牌。對手少棄一些，仍有可能因為底池夠大而值得推。','fold')},
    {title:'被跟注時，22 和 KTo 靠什麼贏？',paragraphs:[
      '小盲 4bet 到 18bb 再跟注全下，主要有 AK 和 KK。大盲拿 22 對上 KK 落後很多，但碰到 AK 仍然領先。發完五張公牌，對整段跟注範圍還有約 39% 的 equity。',
      'KTo 很不一樣。拿著 K，會同時減少 KK 和 AK 的組合，原本比較可能跟注的兩群牌都變少。真的被跟，碰上 AK 時 K 往往幫不了忙，對整段跟注範圍只剩約 22%。',
    ],chart:chart('小盲真的跟注，大盲兩手牌各有多少單挑 equity？',()=>compare(two,paid),
      '22 在第二條路被跟注時多了約 4%，KTo 反而少了將近 3%。兩手牌能推的原因不完全一樣。','call')},
    {title:'先假設只比籌碼，把兩種結果合起來',paragraphs:[
      '用 22 面對 18bb 這手算一次。小盲約四成棄牌，大盲拿走 28bb。剩下約六成被跟，最後兩人各出 34bb，加上前注，爭 69bb。大盲能分到約 39%，扣掉現在再放的 25bb，這部分平均仍有小幅獲利。',
      '換成 KTo，被跟後只能分到約 22% 的 69bb，遠低於要再放的 25bb。這手靠的是小盲將近一半棄牌，讓大盲直接拿走 28bb。',
      '圖裡固定原本的比賽策略，只把兩種結果換算成籌碼。這個簡化算法忽略前面六家棄牌對公牌分布的影響，也沒有重算雙方只追求 Chip EV 時會怎麼打。',
    ],chart:chart('照原本的 ICM 範圍打，大盲推相對棄牌的籌碼期望估計',()=>compare(two,chipGain),
      '四個結果都能賺籌碼。接下來要看的是，哪幾種情況賺到的籌碼夠多，值得在這麼靠近泡沫時冒出局的風險。',null,'bb',2)},
    {title:'同一組策略，換回獎金 EV 來看',paragraphs:[
      '大盲被小盲覆蓋，推完一輸就淘汰。面對 10.5bb，棄牌還有 31bb 可以打。面對 18bb，棄牌只剩 25bb。兩次棄牌能保留的獎金 EV 有差。',
      '現在看原解，面對 10.5bb 的 22 和 KTo 都變成棄牌。面對 18bb，兩手全下都還有優勢，特別是被跟注後仍有將近四成 equity 的 22。',
    ],chart:chart('用 ICM 評估，大盲推到 34bb 減掉棄牌的 EV',()=>compare(two,shove),
      '第一條路能贏籌碼，卻會損失獎金 EV。第二條路的 22 和 KTo 才都值得推。',null,ev)},
    {title:'如果 KTo 能全下，K5o 一樣有 K，差很多嗎？',paragraphs:[
      '固定小盲加到 18bb。大盲用 KTo 或 K5o 推，小盲棄牌的機率只差約 0.5%。兩手都擋到 KK 和 AK。單看阻擋牌，很難挑出哪手留下來。',
      '踢腳從 T 換成 5，被跟注後少了將近 2%。遇到 AK，光配到一張 K 沒用，能不能多做成順子、第二對，這些小差距都要算在裡面。',
    ],chart:chart('面對 18bb，小盲的棄牌率與大盲被跟注時的勝率',()=>[folds,paid].flatMap((read,i)=>
      kings.map(h=>[h+(i?' 勝率':' 讓對手棄牌'),read(open,h)])),
      '前兩列差不到 1%，後兩列約差 1.8%。KTo 在兩項都略高。',['fold','fold','call','call'])},
    {title:'這點差距剛好跨過全下的邊界',paragraphs:[
      '原解裡，K5o 約有七組加到 9bb，面對 18bb 幾乎全部棄牌。KTo 先加到 9bb 的不到一組，卻會繼續推。想用「有 K 就能打光」簡化，反而會把這兩手的占比弄反。',
      '剛才只看阻擋牌和單挑攤牌。EV 差是原解的結果，不能把全部差距都歸因於那 1.8%。',
    ],chart:chart('面對 18bb，KTo、K5o 全下比棄牌多多少 EV？',()=>kings.map(h=>[h,shove(open,h)]),
      'K5o 還有不到 1% 全下，不需要刻意模仿這個低頻動作。',null,ev)},
    {title:'換回小盲，已經放了 18bb 還能棄嗎？',paragraphs:[
      '可以。你還有 18bb，跟注大盲全下要再放 16bb。跟完輸掉就只剩 2bb。剛才小盲已經 4bet 到 18bb 的範圍，約四成最後仍然棄牌。',
      '對照補盲再加到 10.5bb，那次要補 23.5bb 才能跟。兩次跟完能爭的底池一樣都是 69bb，現在只要補 16bb，對小盲的價格也改善了。',
    ],chart:chart('大盲推到 34bb，小盲這次要再補多少？',()=>lines.map(t=>['已放 '+t.size.slice(1),callCost(t)]),
      '跟注要補的額度從 23.5bb 降到 16bb，這也是小盲 4bet 到 18bb 之後較少棄牌的一個原因。','call','bb')},
    {title:'即使只差 16bb，A9o 還是棄牌',paragraphs:[
      'A9o 對大盲全下的單挑 equity 約 32%，看起來高於純籌碼需要的 16 ÷ 69。可是這手小盲跟注，輸掉就從 18bb 變成 2bb。剩 152 人時，這個風險讓 A9o 仍然棄牌。',
      'ATs 能跟，不過只有約 0.17 組走到這一步。真正構成大部分跟注範圍的是 AK 和 KK。回頭看 KTo 為什麼適合 5bet 全下，就知道擋到的是哪些牌了。',
    ],chart:chart('小盲加到 18bb 後，跟注大盲全下相對棄牌的 EV',()=>['A2o','A9o','ATs','AKo'].map(h=>[h,gap(open.last,h,'C','F')]),
      'A9o 還不能跟。ATs 同時換了踢腳和同花條件，這裡不能把兩手差距只歸因於那張 T。',null,ev)},
  ],
  rule:'看大盲會不會全下，要從現在起算。再補多少、底池有多大、對手會棄哪些牌、被跟後剩多少 equity，四件事一起比。最後再加上出局的風險。',
  transfer:'你只看到「KTo 面對 18bb 每次都推」。如果拿十二組 KTo 都加到 9bb 準備推，錯在哪裡？',
  resolution:'這次只有約 0.58 組先加到 9bb。只有這 0.58 組遇到 18bb 時才會推。第一步若拿十二組都加到 9bb，就多了十一組以上，下一步的全下範圍也跟著變了。',
};

export const blindLastCall=[pair,deuces];
