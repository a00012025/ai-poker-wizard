import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {handCombos} from '../../frequency.js';
import {handClass} from '../../hand-classes.js';
import {dealLesson} from '../../lesson-study.js';
import {replyEquity} from '../../reply-equity.js';
import {equity,faces,gain,mass,pct,price,range,rate,round} from './seated-evidence.js';
import {replyMass} from './turn-responses.js';
import {barrels,buttonCalls,buttonFlops,buttonPrices,byCard,byDepth,stabs} from './king-bet-lines.js';

const [,shortAce,nine,ace]=barrels;
const [,checkedShortAce,checkedNine,checkedAce]=stabs;
const [smallNine,smallAce]=buttonPrices;
const sets=['AsAh','7h7c'];
const aces=dealLesson(ace,sets[0],[nine,shortAce,barrels[0],...buttonFlops,checkedAce],{
  id:'king-second-aces',title:'同樣拿到暗三條，AA 想過牌，77 卻打超過一池？',
  tags:['Chip EV','50bb','80bb','SRP','UTG','BTN','暗三條','阻擋效應'],
  turnAgainst:nine,focusByNode:{[checkedAce]:'AKo'},
  holding:'AsAh',
  intro:'8 人桌 80bb，UTG 開到 2.3bb，只有 BTN 跟。翻牌 K♠️7🔷2❤️，UTG 打 2.35bb，BTN 跟。底池 11.8bb，轉牌 A☘️。先拿 A♠️A❤️，等一下再換成 7❤️7☘️。',
  question:'兩手都很希望底池大一點。如果現在自己打，對方有多少張 A 可以跟注？如果先過牌，又有誰肯幫忙把底池造大？',
  feedback:'一副牌裡有四張 A。轉牌發掉一張，自己又拿走兩張，留給 BTN 的就只剩方塊 A。換成 77，剩下的三張 A 都可以在他手上。',
  sections:[
    {title:'先拿掉桌上那張 A',paragraphs:[
      '把轉牌先換成 9☘️。AA 還在 KQ、KJ 前面，對手有一對 K，自己又沒拿走任何一張 K。這時候很適合趁他還拿著頂對，繼續向他收費。',
      '如果拿的是 77，桌上只有一張 7，看起來已經夠強了。這組牌在 9☘️ 反而有六成多過牌。換成 A☘️，同一組 77 只剩約 5% 過牌，原本幾乎每次都打的 AA 卻有 85% 過牌。',
      '兩手都是從同一個翻牌走過來，出現的次數也有差。這桌 A♠️A❤️ 翻牌約 37% 打 2.35bb，7❤️7☘️ 約 69%。下面換轉牌的時候，都先固定已經打過而且被跟。'
    ],chart:chart('80bb，UTG 在轉牌先過的比例',()=>byCard(sets,[nine,ace],(id,h)=>rate(id,h,'X')),
      '先固定一手看兩張轉牌，再換手。AA 升級為最大的暗三條，下注反而變少。','call')},
    {title:'把對手可能拿到的 A 數出來',paragraphs:[
      '在 A☘️ 上，BTN 拿到 A 不只可能有 AK 兩對。像 A🔷J🔷，翻牌面對小注，除了 A high 還有後門花。現在有了頂對，才有機會跟注大注。',
      '把每一組帶 A 的底牌，按翻前跟注和翻牌再跟的比例算進來。自己拿 77，對手有約 30.35 組。拿 AA，只剩 9.88 組。連同其他手牌一起看，占比從約 24% 降到 8%。',
      '單看 AJ 就從 4.78 組降到 1.39 組。相反地，K 打頭的手牌大概還有 26、27 組。裡面像 KQ、KJ 這些原本的頂對，現在都降到中對。'
    ],chart:chart('轉牌 A☘️，BTN 還有幾組帶 A 的牌？',()=>faces(sets,h=>round(mass(range(ace,h).filter(r=>r.key[0]==='A')))),
      '列名是 UTG 的底牌。先移除和公共牌、底牌重複的組合，再加總走到轉牌的權重。這裡還沒要求 BTN 跟下一注。',null,' 組')},
    {title:'過牌讓對手免費看河牌，哪些牌有機會反超？',paragraphs:[
      '先指定 BTN 有 A🔷K❤️，已經有最大的兩對。UTG 拿 77，河牌兩張 A、兩張 K 都會讓對方做出更大的葫蘆。換成 AA，同樣四張牌裡有兩張已經在你手上，另外兩張 K 反而會讓你用 A 的葫蘆贏過 K 的葫蘆。',
      '把 BTN 換成 A🔷J🔷。這次不管自己拿的是 AA 或 77，44 張都能贏。再換成 2♠️2☘️，還有一張 2🔷 會讓他做成四條，兩手都會輸。',
      '所以拿 77 想快點打大，不能只用怕被反超來解釋。這手牌剛好讓對方保留了很多 AJ、AQ，能趁他們還有頂對的時候開價。'
    ],chart:chart('轉牌 A☘️，對 BTN 全範圍的攤牌權益',()=>faces(sets,h=>pct(equity(ace,h))),
      '兩手對整體的攤牌權益都超過 98%。接下來更重要的是找出哪些較弱的手牌會跟注，讓下注拿到價值。'),
    riverStudy:{board:nodes[ace].board,seats:['UTG','BTN'],hands:[sets,['AdKh','AdJd','2s2c']],initial:'Kd'}},
    {title:'讓 BTN 自己打，名單上會多出誰？',paragraphs:[
      '假設 UTG 先過，換到 BTN 的座位。拿 A🔷K❤️ 兩對，約 87% 直接打 14.75bb。就連 A🔷J🔷，也有一半以上採用這個超過底池的尺寸。',
      '接下來看 3❤️3🔷。翻牌跟注以後，桌上又多了一張比 3 大的牌。如果兩邊一路過到攤牌，這手對 UTG 的過牌範圍只剩約 12% 權益。BTN 拿它打 14.75bb 的比例，反而比拿 AJ 更高。',
      '拿 AA 過牌，就有機會讓 33 主動下注，再用 AA 跟注。這幾個比例是 BTN 看不到你底牌時的選擇。實戰如果對手很少把小對子轉成詐唬，這部分慢打的價值也會跟著縮水。'
    ],chart:chart('80bb，UTG 過牌後，BTN 打 14.75bb 的比例',()=>faces(['AdKh','AdJd','2s2c','3h3d'],h=>rate(checkedAce,h,'R14.75')),
      '這四組牌在 UTG 拿 A♠️A❤️ 時仍然合法。圖上是各自的下注頻率，每一組走到這裡的機會並不相等。','raise')},
    {title:'如果只剩 50bb，還能等到河牌嗎？',paragraphs:[
      '50bb，翻前加翻牌已經投了 4.65bb。如果轉牌打 14.75bb 被跟，河牌底池 41.3bb，還剩 30.6bb。80bb 打同一筆，河牌卻還有 60.6bb，要推完就得打接近一池半。',
      '7❤️7☘️ 在 50bb 有 57% 打 14.75bb，約 27% 過牌。到了 80bb，除了約 65% 打 14.75bb，還多了約 27% 打整整兩池。願意跟注的頂對還在，深碼想打光，就得更早把底池做大。',
      'A♠️A❤️ 在 50bb 約 99% 過牌，80bb 也有 85%。看 EV 比只看頻率更清楚。拿 AA 硬打 14.75bb，兩桌都比過牌少兩個大盲以上。換成 77，同樣兩個選項其實只差幾個百分之一 bb。'
    ],chart:chart('A☘️，打 14.75bb 比過牌多賺幾 bb？',()=>sets.flatMap(h=>[shortAce,ace].map(id=>
      [nodes[id].depth+'bb '+(h===sets[0]?'AA':'77'),gain(id,h,'R14.75','X',3)])),
      '77 的小差距可能包含收斂誤差。拿 AA 擋掉兩張 A 後，主動打大注就明顯比過牌少賺。','raise','bb')}
  ],
  transfer:'如果 BTN 翻牌拿 A 高幾乎都棄，哪一段推理最需要重算？',
  resolution:'先重算跟到轉牌的 AJ、AQ 還有幾組。對手本來就很少有 A，77 相較於 AA 多留下的頂對也會變少。至於過牌有沒有機會收到 33 的下注，還得看他會不會主動詐唬。',
  rule:'想慢打時，先算自己擋掉了幾組願意跟注的牌，再看過牌能不能讓原本會棄牌的對手主動下注。'
});

const sevens=['7s6s','8s7s','8h8d'];
const seven=dealLesson(smallNine,sevens[0],[ace,nine,smallAce,buttonCalls[1]],{
  id:'king-second-seven',title:'面對 33% 底池，拿一對 7 為什麼還能加到 27.4bb？',
  tags:['Chip EV','80bb','SRP','BTN','UTG','轉牌加注','76s','87s'],
  turnAgainst:ace,
  holding:'7s6s',
  intro:'8 人桌 80bb，UTG 開到 2.3bb，你在 BTN 拿 7♠️6♠️ 跟，兩個盲位都棄。翻牌 K♠️7🔷2❤️，UTG 打 2.35bb，你跟。轉牌 9☘️，對手往 11.8bb 再打 3.9bb。',
  question:'桌上已經有兩張比 7 大的牌。如果把手上的 76 換成 88，口袋對明明比較大，為什麼反而更難繼續？',
  feedback:'先讓對手亮出 KQ，自己分別拿 76、87 和 88，各發一次河牌。當大家都落後同一對 K，兩張底牌有幾種方式能救你，會比眼前那一對大不大更重要。',
  sections:[
    {title:'跟這一注需要多少權益？',paragraphs:[
      '跟注 3.9bb 後，底池是 19.6bb。假設河牌都直接攤牌，拿到 19.9% 的底池就夠了。7♠️6♠️ 對上 UTG 打這個尺寸的範圍約有 36%，8❤️8🔷 也有 33%，乍看都很好跟。',
      '真讓 solver 把河牌打完，跟注相對於棄牌，76 多賺約 1.59bb，87 約 1.37bb，88 卻只在損益兩平附近。88 仍經常跟，兩個選項的差距小到可能只是收斂誤差。',
      '原因要分成兩個問題。遇到頂對，手上這一對怎麼變成贏家？遇到還沒中的牌，有多少張河牌會把你原本的優勢拿走？'
    ],chart:chart('9☘️，BTN 跟 3.9bb 比棄牌多賺幾 bb？',()=>faces(sevens,h=>gain(smallNine,h,'C','F',3)),
      '河牌仍能下注，這裡採用原解的跟注 EV。小負值不代表每次選跟都會犯明顯錯誤。','call','bb')},
    {title:'明明一對 8 比 7 大，怎麼只剩兩張能追？',paragraphs:[
      '對方拿 K☘️Q🔷，你拿 7♠️6♠️。河牌發 7，你有三條。發 6，則有 7 和 6 兩對。兩張 7 加三張 6，合計五張。換成 8♠️7♠️，三張 8 也能扮演同樣的角色。',
      '如果拿 8❤️8🔷，河牌來 7 也會變兩對。可是對方有 K 和 7 兩對，照樣比你大。只剩下兩張 8 能贏。把對手換成 T🔷9🔷，兩邊差的那三張 outs 還在。',
      '再換成 Q🔷J🔷。這次三手都領先，也都怕 Q、J 或 T。直接把十張能反超的河牌發完，就能看出現在加注打掉這一類牌有什麼好處。至於他到底會不會棄，要另外看回應。',
      '換成對方拿 K7，7♠️6♠️ 反超 KQ 的五張河牌就一張也不剩。發 6，7 和 6 兩對仍輸給 K 和 7 兩對。發 7，自己雖然有三條，對手卻已經補成葫蘆。'
    ],chart:chart('9☘️，對上 UTG 打 3.9bb 的整體權益',()=>faces(sevens,h=>pct(equity(smallNine,h))),
      '這裡把對手所有會打小注的牌放回來。下面只留一組，分辨多出來的三張 outs 是哪幾張。'),
    riverStudy:{board:nodes[nine].board,seats:['BTN','UTG'],hands:[sevens,['KcQd','Td9d','QdJd']],initial:'6h'}},
    {title:'76 和 87 都能追五張，怎麼選加注？',paragraphs:[
      '先留在 9☘️。BTN 拿 7♠️6♠️ 有約 33% 加到 27.4bb，另外 28% 加到 20.15bb。8♠️7♠️ 則有約 86% 直接跟注。兩手對 KQ 的 outs 數量一樣，單靠這個條件還分不出來。',
      '換成 A☘️，UTG 照樣打 3.9bb。這次 8♠️7♠️ 光是加到 27.4bb 就有 38%，加到 20.15bb 還有 34%。對 7♠️6♠️ 來說，這兩個加注尺寸加起來也有七成左右。',
      '先別急著把兩手排出高下。9☘️ 上，76 跟注和加到 27.4bb 只差 0.027bb，87 甚至差不到 0.01bb。混合比例差很多，實際選錯一次的代價卻可能很小。'
    ],chart:chart('BTN 每拿到這一手，加到 27.4bb 的比例',()=>buttonPrices.flatMap(id=>
      byCard(sevens.slice(0,2),[id],(node,h)=>rate(node,h,'R27.4'))),
      '前兩列看 9☘️，後兩列看 A☘️。其他加注尺寸和直接跟注另計。','raise')},
    {title:'把這個尺寸裡的其他手牌攤開',paragraphs:[
      '9☘️ 上，拿 99、77 都有暗三條，很適合把底池造大。往下找同樣加到 27.4bb 的牌，65s 也有約 1.24 組。它用桌上的 7、9 聽一張 8，剛好能把 5 到 9 接起來。',
      '轉牌換成 A☘️，99 沒有中三條，65s 也湊不出順子了。原本這兩手合計超過兩組，現在幾乎整批消失。換成 AK 兩對、K7 兩對常打這個尺寸，87s 也從約 0.26 組增加到 0.68 組。',
      '這就能理解為什麼要把一對 7 放回整個範圍看。對手如果只拿一對 K，遇到加注，有時候已經落後到只剩很少 outs，有時候卻能領先一手還能追五張的 7。'
    ],chart:chart('BTN 加到 27.4bb，各有幾組？',()=>['99','65s','87s'].flatMap(h=>buttonPrices.map((id,i)=>
      [h+' · '+(i?'A☘️':'9☘️'),handCombos(id,h,'R27.4')])),
      '按每組牌走到這裡的權重乘上加注率，尚未指定 UTG 的底牌。0.00 組也可能是四捨五入。','raise',' 組')},
    {title:'換到 UTG，KQ 面對這一加有多難打？',paragraphs:[
      '你拿 K☘️Q🔷，已經打了 3.9bb。BTN 加到 27.4bb，補 23.5bb，跟完底池 66.6bb。若不用再跟注就能攤牌，需要約 35% 權益。',
      '先扣掉 K☘️、Q🔷，再把 BTN 所有會加到這裡的牌逐組發完河牌。9☘️ 上，KQ 有約 54% 權益。轉牌是 A☘️，自己只剩中對，居然還有約 50%。剛才看到的那些 7，正是能讓一對 K 留下權益的牌。',
      '問題是跟完雙方都還有 47.95bb。河牌對手可以再推一次，KQ 常常要重新決定。這裡知道 BTN 怎麼加，也算得出 KQ 如果直接攤牌能分多少，還不能把它當成 UTG 一定該跟的證據。'
    ],chart:chart('K☘️Q🔷 對上 BTN 加到 27.4bb 的攤牌權益',()=>byDepth(buttonPrices,id=>
      pct(replyEquity(id,'KcQd').actions.find(a=>a.code==='R27.4').equity)),
      '兩列的對手都是該張轉牌下真正加到 27.4bb 的組合，已扣除 K☘️Q🔷 擋住的牌。')}
  ],
  transfer:'拿 7♠️6♠️，轉牌 9☘️，對手如果是 K7，河牌再出一張 7 還能贏嗎？',
  resolution:'兩家都有三條 7，對方另外有一對 K，已經是葫蘆。河牌來 6 也只做出比較小的兩對。原本對 KQ 的五張 outs，遇到 K7 一張都不剩。',
  rule:'被打小注，先比較跟注和加注各能留下多少價值。想把一對轉成加注，再問對手拿哪些牌會反超你，遇到哪些強牌你自己還有機會追。'
});

const buttonHands=['As3s','JsTs'];
const aceOverbet=checkedAce+'-vs-R14p75',threes='3h3d';

// Move a fraction of the 44–66 folds to a call with no river betting.
// Each changed matchup replaces a won pot with a two-out showdown.
function extraCalls(){
  const before=nodes[checkedAce].pot,{due,final}=price(aceOverbet);
  const gainNow=gain(checkedAce,threes,'R14.75','X',5);
  const replies=replyEquity(aceOverbet,threes);
  const change=before-(final*2/44-due);
  return [0,.1,.2,.5].map(w=>[w?'多跟 '+w+' 組':'原解',round(gainNow-change*w/replies.total.mass,4)]);
}

const button=dealLesson(checkedNine,buttonHands[0],[checkedAce,aceOverbet,stabs[0],checkedShortAce,...buttonCalls],{
  id:'king-second-button',title:'UTG 過牌，A3 和 JT 哪一手更想免費看河牌？',
  tags:['Chip EV','50bb','80bb','SRP','BTN','UTG','轉牌過牌','A3s','JTs'],
  turnAgainst:checkedAce,focusByNode:{[aceOverbet]:'66'},
  intro:'8 人桌 80bb，UTG 開到 2.3bb，BTN 跟，兩個盲位都棄。K♠️7🔷2❤️，UTG 打 2.35bb，BTN 跟。轉牌 9☘️，底池 11.8bb，UTG 過牌。',
  question:'BTN 拿 J♠️T♠️ 已經有雙頭順，拿 A♠️3♠️ 卻只剩 A high。要選一手下注，哪一手比較捨不得被加注？',
  feedback:'後手有一個優勢，過牌就確定能看河牌。在決定要不要詐唬之前，先算這張免費的河牌對兩手各有多值錢。',
  sections:[
    {title:'先看兩手各留下多少過牌',paragraphs:[
      '翻牌兩手都有後門黑桃。9☘️ 出來，黑桃同花沒了。JT 可以靠 8 或 Q 成順，A3 如果想贏，常常得靠 A high 本身領先，或者在最後一張牌中對。',
      '結果 A3 幾乎每次都打，JT 卻有接近一半願意過牌。轉牌換成 A☘️，A3 有了頂對，JT 只剩一張 Q 可以成順，兩手都幾乎每次過牌。',
      '同一個過牌，理由可以差很多。拿 A3 在 A☘️ 上，對 UTG 的過牌範圍還有約 79% 權益。換成 JT 卻只剩 17%。要把現在能贏的牌，和還有機會追上的牌分開想。'
    ],chart:chart('80bb，UTG 過牌後，BTN 過牌的比例',()=>byCard(buttonHands,[checkedNine,checkedAce],(id,h)=>rate(id,h,'X')),
      '比較同一手在 9☘️ 和 A☘️ 的選擇。兩手都能過，不代表它們有相近的攤牌價值。','call')},
    {title:'先把 9☘️ 上的河牌免費發完',paragraphs:[
      'UTG 拿 K☘️Q🔷。A3 只能靠三張 A，JT 則有四張 8、三張 Q。少的那張 Q 就在對方手裡。現在換成 8❤️8🔷，他拿走兩張 8，JT 還剩兩張 8 和四張 Q。',
      '面對 88 還有一個好處。JT 只要中 J 或 T 也能贏，總共變成十二張。A3 遇到 88 仍然只能追三張 A。河牌配到 3，還是比較小的一對。',
      '再換成 A❤️J❤️。A3 仍有三張能贏，卻全部變成 3。兩家一起中 A，對方的 J 會讓你輸。JT 這次有八張成順，另外三張 T 也會贏。先看總數，再看能贏的是哪幾張。',
      'JT 對 88 可以多算三張 J，換成 UTG 的 A❤️J❤️ 就不能這樣算。對手先拿走一張 J，河牌再發 J，雙方都有一對 J，UTG 還是靠 A 踢腳贏。'
    ],chart:chart('9☘️，對 UTG 過牌範圍的攤牌權益',()=>faces(buttonHands,h=>pct(equity(checkedNine,h))),
      '固定 UTG 過牌以後才算。下面換三組對手底牌，試著發 Q、T，再發一張 A。'),
    riverStudy:{board:nodes[nine].board,seats:['BTN','UTG'],hands:[buttonHands,['KcQd','8h8d','AhJh']],initial:'Qh'}},
    {title:'免費看一張，實際能拿到多少價值？',paragraphs:[
      '在 9☘️ 上過牌，A3 的 EV 約 1.47bb，JT 卻有 6.27bb。這裡已經把河牌能再下注算進來。假如 JT 只按當下約 26% 的權益去分 11.8bb，才分到 3.10bb 左右。',
      '所以，拿 JT 打 14.75bb，就算有機會打掉更好的牌，也要跟原本就很有價值的過牌比。兩種打法最後差不到 0.01bb。A3 同樣打出去，比過牌多約 0.07bb，優勢仍不大。',
      '轉牌改發 A☘️。A3 過牌有約 10.73bb，現在能贏很多 K 和口袋對。打超過一池，卻得考慮有幾手更差的牌還願意繼續，萬一遇到更大的 A，又會多投入多少籌碼。'
    ],chart:chart('80bb，打 14.75bb 比過牌多賺幾 bb？',()=>byCard(buttonHands,[checkedNine,checkedAce],(id,h)=>gain(id,h,'R14.75','X',3)),
      '接近零的差距可能包含收斂誤差。JT 在 9☘️ 的過牌有價值，打出去的結果也很接近。','raise','bb')},
    {title:'兩手都過了，換誰在 A☘️ 詐唬？',paragraphs:[
      '拿 3❤️3🔷。在 9☘️ 面對 UTG 過牌，還有約 31% 權益，自己也有 98% 過牌。A☘️ 出來只剩 12% 權益，對手原本的 A high 很多都升級成頂對了。',
      '這時候 33 反而開始打大，約 82% 打 14.75bb。假設對手願意棄掉 44 到 66，你可以打掉比自己更大的對子。自己拿 66，打掉同一批小對子的好處就少了很多。',
      '先把 6❤️6🔷 收回來。它在 A☘️ 上沒有打 14.75bb。接下來只看 3❤️3🔷 真的打了這一注，UTG 留下哪些牌。'
    ],chart:chart('80bb，口袋對過牌的比例',()=>byCard(['3h3d','6h6d'],[checkedNine,checkedAce],(id,h)=>rate(id,h,'X')),
      '多一張高牌，兩個小對子都變弱了。真正明顯增加下注的，只有這組 33。','call')},
    {title:'你想打掉的 44 到 66，真的會棄多少？',paragraphs:[
      'UTG 在 11.8bb 的底池過牌，你打 14.75bb。輪回他時已經有 26.55bb，跟完是 41.3bb。他這次要放的錢占了約 35.71%，而且你在河牌還能再打一注。',
      '扣掉你的 3❤️3🔷，他過牌的 44 到 66 約有 4.49 組。44、55 全部棄牌，66 也只跟約 1.45%。合計約 4.46 組比你大的對子真的被打掉。',
      '再往上看，88 到 TT 還有約 10.42 組會棄牌。甚至輪到 KQ，翻牌時的頂對也有約 2.72 組放棄。轉牌這張 A，讓你的下注能威脅到比 66 強得多的牌。'
    ],chart:chart('UTG 遇到 14.75bb，原本領先 33 的牌各有幾組棄牌？',()=>[
      ['44 到 66',['44','55','66']],['88 到 TT',['88','99','TT']],['JJ、QQ',['JJ','QQ']],['KQ',['KQs','KQo']]
    ].map(([label,keys])=>[label,round(replyMass(aceOverbet,threes,'F',c=>keys.includes(handClass(c))),3)]),
      '只算 UTG 翻牌先打 2.35bb、轉牌過牌、遇到這個尺寸又棄牌的部分。77 已是暗三條，另外算。','fold',' 組')},
    {title:'他只多跟五分之一組，還要打嗎？',paragraphs:[
      '原解拿這手 33 打 14.75bb，比過牌多賺約 0.072bb。假設剛才那批 44 到 66 裡有 0.2 組改成跟注，只有這些新跟注約好河牌都過，其他決定照舊。',
      '他棄牌時你直接贏 11.8bb。他改跟時，只有兩張 3 能讓你獨贏。拿 41.3bb 乘上 2 除以 44，再扣你打的 14.75bb，平均虧約 12.87bb。每遇到一次改跟的牌，前後差約 24.67bb。',
      '他過牌後一共有約 48.99 組。把 24.67bb 乘上 0.2，再除以 48.99，這點改變平均就要少賺約 0.10bb。原本小幅領先的下注，現在反而輸給過牌。這個練習提醒你，有些對手只要多跟一點，拿小對子打大注的理由就會變弱。'
    ],chart:chart('從原本棄牌的 44 到 66 挪幾組來跟，33 下注比過牌多賺多少？',extraCalls,
      '第一列沿用原解。其餘各列只改一部分棄牌的結果，保留原先的過牌收益，沒有重算雙方的河牌策略。',null,'bb')},
    {title:'少 30bb，拿 33 還要打那麼大嗎？',paragraphs:[
      '50bb 的 A☘️，底池還是 11.8bb。3❤️3🔷 有約 54% 打 9.8bb，約 42% 打 14.75bb。兩種尺寸都常用，過牌只剩不到 1%。',
      '80bb 則把更多比例放到 14.75bb。假設這筆被跟，河牌底池會有 41.3bb，後手還有 60.6bb。UTG 就算這一街跟得起，下一張牌還可能要面對一筆比底池大的下注。',
      '如果只記得「小對子可以拿來詐唬」，很容易連 66 一起打出去。把深度、哪一張高牌落地、自己過牌還能贏誰依序放回來，才看得出這個調整到底適用哪幾手。'
    ],chart:chart('A☘️，BTN 拿 3❤️3🔷 打兩種尺寸的比例',()=>[checkedShortAce,checkedAce].flatMap(id=>['9.8','14.75'].map(size=>
      [nodes[id].depth+'bb 打 '+size,rate(id,'3h3d','R'+size)])),
      '50bb 和 80bb 都很少過牌。籌碼變深以後，改變比較大的是兩個下注尺寸的分配。','raise')}
  ],
  transfer:'9☘️ 上，UTG 拿 A❤️J❤️，BTN 拿 J♠️T♠️。如果河牌發 J，BTN 算中了一張能贏的牌嗎？',
  resolution:'兩家都有一對 J，UTG 的 A 踢腳比較大。JT 對 88 能多算三張 J，換成對 AJ 就要把這三張扣掉。',
  rule:'位置在後，先替免費的河牌估價。過牌有機會贏，甚至中牌後還能向較弱的牌收費，再用這個價值和現在下注相比。'
});

export const kingSecond=[aces,seven,button];
