import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {byHand,callEV,size} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';
import {matchPrice,reraiser} from './cold-field-lines.js';
import {breakEven,fiftyReplies} from './cold-replies.js';

const tags=['翻前','Chip EV','50bb','LJ','CO','BTN','冷 4b'];
const [{third:btn,lj,co}]=fiftyReplies;
const btnRaises=h=>versus(btn,h,size(btn));
const hands=['66','77','88','99','TT'];
const seat=id=>nodes[id].actor;

const jacks={
  id:'cold-fifty-jacks',focus:'JJ',tags:[...tags,'JJ','QQ','AKo'],
  nodeIds:[lj,co,btn,reraiser(50)],
  title:'50bb，BTN 加到 15bb，LJ 的 JJ 全部棄牌，CO 的 JJ 怎麼每次都推？',
  holding:'JsJd',
  intro:'LJ 開到 2.3bb，CO 加到 6.9bb，BTN 再加到 15bb，兩盲都棄牌。你在 LJ 拿 J♠️J🔷，現在有兩個對手要處理。',
  question:'你決定棄牌。下一手重來一次，這次你在 CO 拿同一手 JJ，LJ 已經棄牌。現在就能跟了嗎？',
  feedback:'兩次都看到 BTN 加到 15bb，底池都是 26.7bb。換成 CO，你少補 4.6bb，平跟後也沒有人能再加注。平跟變便宜了，接下來還要比較平跟和推 50bb 的 EV。',
  sections:[
    {title:'都想看翻牌，誰知道跟完的底池有多大？',paragraphs:[
      '從 LJ 跟進去，要補 12.7bb。假設 CO 棄牌，最後有 39.4bb。你若能跟完就攤牌，得分到約 32.23%。要是 CO 也跟，底池變成 47.5bb，你面對兩個對手，翻後還得先動。',
      '現在把你換到 CO，先看 LJ 棄牌。這次補 8.1bb，跟完有 34.8bb。假設能直接攤牌，門檻降到 23.28% 左右。雖然翻後還是先動，但你已經確定只剩 BTN。',
      '兩個門檻都先假設沒有後續下注。以 CO 跟注為例，雙方各有 35bb 後手。假設翻出 A❤️8🔷3☘️，你過牌，對手推 35bb，約一個底池，你就得決定要不要拿一對 J 打光。',
    ],chart:chart('面對 15bb，假設只和 BTN 單挑，跟注打平需要多少權益？',()=>[lj,co].map(id=>[
      seat(id)+' 跟注',breakEven(id)]),
      'LJ 跟注那列另假設 CO 棄牌。輪到 CO 做圖中決定的那一列，LJ 已經棄牌。')},
    {title:'JJ 對上 BTN 加到 15bb 的範圍，還夠強嗎？',paragraphs:[
      '先看一手你很怕的牌。BTN 拿 QQ 時，約 94% 直接推，其他平跟，沒拿任何一組加到 15bb。所以看到 15bb，你能先排除原本領先 JJ 的六組 QQ。',
      '還有什麼留下來？你拿 JJ，一組 KK 和 AA 都沒擋住，這兩手加起來約 11.29 組。反倒是對手自己的 JJ，從約 4.36 組減成約 0.73 組。你對其中任何一組 AA 或 KK 都只剩兩成不到的權益。',
      '加上 AK、AQ、KQs 和少量其他牌，JJ 對 BTN 這一段估計有 41.12% 權益。換成 QQ，就能保留 BTN 約 4.36 組 JJ，碰到這些 JJ 時你有八成以上的權益。',
    ],chart:chart('已經看到 BTN 加到 15bb，只對這一家攤牌能分多少？',()=>byHand(['JJ','QQ','AKo'],h=>percent(btnRaises(h).eq)),
      '逐手扣掉自己兩張牌。沒有假設 BTN 碰到全下一定跟注，也尚未計入其他人的行動。')},
    {title:'從哪個位置推，只要打掉一家？',paragraphs:[
      '你在 LJ，平跟比棄牌少賺 0.876bb，全下則比棄牌少賺 1.335bb。剛才算出來的 41% 已經高過 32%，卻沒辦法把它全拿回來。你平跟之後，CO 可以再加注，翻後也可能被迫棄掉原本能贏的牌。',
      '換成 CO，平跟就能多賺 2.12bb。推更好，多賺 3.184bb。這次你已經知道不必再等 LJ，自己拿 43.1bb 推出去，只有 BTN 能跟。',
      '要是 BTN 願意拿全部加到 15bb 的牌跟，打光後有 104.8bb。你需要 43.1 除以 104.8，約 41.13%，剛好和剛才 41.12% 的估算非常接近。實戰他可以選擇棄牌。你打掉的牌有多少權益，會影響這個全下值多少。',
    ],chart:chart('面對 BTN 的 15bb，JJ 平跟或全下比棄牌多賺多少？',()=>[lj,co].flatMap(id=>[
      [seat(id)+' 跟',callEV(id,'JJ')],[seat(id)+' 推',gap(id,'JJ','RAI','F')]]),
      '每一列都是原解的決策 EV。CO 的 3.184bb 已經計入 BTN 後續怎麼打。',['call','jam','call','jam'],'bb')},
    {title:'推的四組多 JJ 從哪裡來？',paragraphs:[
      'CO 碰到 LJ 開池，原本拿六組 JJ，有 31.4% 只平跟。其餘約 4.12 組加到 6.9bb。這四組多才會碰到這次的 15bb，然後每次都推。從第一次行動就拿六組全加，會先少掉接近兩組平跟。',
      '在替 LJ 找能推的牌時，也別把 JJ 升一級就停。QQ 推比棄牌多賺 1.382bb，AKo 推也能多賺 0.212bb。AKo 能拿走對面各半的 AA 和 KK，對 BTN 約有 47.63% 權益。',
      '最後看 AQs。在 LJ 推少賺 4.87bb。換成 CO，已經拿它加到 6.9bb 的約 1.18 組，雖然推能比棄牌多賺 0.278bb，平跟卻多賺 2.203bb。JJ 換到 CO 要推，不表示 suited broadway 都得跟著它推。',
    ],chart:chart('在 50bb 的 CO，遇到 15bb 會拿幾組平跟、幾組推？',()=>['JJ','AKo','AQs'].flatMap(h=>[
      [h+' 跟',handCombos(co,h,'C')],[h+' 推',handCombos(co,h,'RAI')]]),
      '已經乘上 CO 選擇 6.9bb 的比例。前後兩步各自四捨五入，可能差百分之一組。',['call','jam','call','jam','call','jam'],' 組')},
  ],
  rule:'跟注價格和身後還有誰可以全下要一起看。當你最後決定，除了多出一些能跟的牌，還可能把原本不能跟的牌拿去推。',
  transfer:'你在 CO，把 JJ 換成 TT，也能全下嗎？',
  resolution:'先加到 6.9bb 的約 1.7 組 TT 全部平跟。跟注多賺 0.185bb，推少賺 0.052bb。下一手不妨再往下比到 66，看看越小的對子跟注是否越吃虧。',
};

function floppingSix(){
  const {cost,pot}=matchPrice(co);
  const gain=pot+nodes[co].depth-Number(size(btn).slice(1));
  return [
    ['只求打平',percent(cost/gain)],
    ['翻牌至少一張 6',percent(1-46*45*44/(48*47*46))],
    ['賺到原解的 EV',percent((cost+callEV(co,'66'))/gain)],
  ];
}

const sixes={
  id:'cold-fifty-sixes',focus:'66',tags:[...tags,'66','TT','65s','JTs'],
  nodeIds:[co,btn,reraiser(50)],
  title:'50bb，CO 跟到 15bb，66 怎麼比 TT 多賺 0.846bb？',
  holding:'6s6d',
  intro:'LJ 開到 2.3bb，你在 CO 拿 6♠️6🔷 加到 6.9bb，BTN 再加到 15bb。兩盲和 LJ 都棄牌。現在要補 8.1bb，跟完雙方還有 35bb。',
  question:'如果只打算中暗三條才繼續，沒翻出 6 就放棄，平跟划算嗎？換成 TT 你會不會比較想跟？',
  feedback:'先看有幾組 66 真的走到這一步。再給自己一個很有利的假設，只要翻牌至少有一張 6，就能贏下對方剩餘的 35bb。',
  sections:[
    {title:'五種口袋對都跟，最少見的是哪一對？',paragraphs:[
      '原本拿 66 面對 LJ 開池，85.8% 只平跟，14.2% 加到 6.9bb。也就是六種花色配法，平均只有約 0.85 組會遇到這個難題。TT 加到 6.9bb 的比例剛好是它的兩倍。',
      '現在面對 15bb，從 66 到 TT，前面選擇 3bet 的部分每一組都跟。你拿 66 若只記住最後這一步，忘記第一步大多平跟，就會比原解多打好幾組大底池。',
      '往下一級看 55，面對 LJ 的開池每次都平跟。原解在這裡找不到 55 的跟注 EV，因為沒有一組加到 6.9bb。',
    ],chart:chart('LJ 棄牌，CO 面對 BTN 的 15bb，實際還有幾組能跟？',()=>byHand(hands,h=>nodes[co].hands[h].reach),
      '各手已經按 CO 加到 6.9bb 的頻率加權。這五手跟注率都是 100%，相同頻率不代表組數一樣多。','call',' 組')},
    {title:'只發到攤牌，還是 TT 比較好',paragraphs:[
      '假設現在就發完五張公共牌。你拿 66，對 BTN 加到 15bb 的範圍約有 36.16% 權益。拿 99 是 36.38%，TT 是 37.39%。五手裡 TT 的確最高，不過和 66 也只差 1.23%。',
      '為什麼差這麼少？BTN 加到 15bb 的口袋對裡，AA、KK、JJ 合計約 15.65 組，TT 只有約 0.53 組，完全沒有 77、88 或 99。你從 66 換到 TT，原本最希望多遇到的那三手，剛好都不在裡面。',
      '再讓兩家保留 35bb 打翻後，看原解的平跟 EV。現在換成 66 最高，TT 排在最後。一樣補 8.1bb，拿回來的籌碼平均差了 0.846bb。',
    ],chart:chart('CO 先前加到 6.9bb，現在跟到 15bb 比棄牌多賺多少？',()=>byHand(hands,h=>callEV(co,h)),
      '只算這次要不要跟注。66 在最初選擇平跟或 3bet 時，兩個動作都比棄牌多賺 0.403bb。',null,'bb')},
    {title:'每次中暗三條都能打光，能賺到 1.031bb 嗎？',paragraphs:[
      '跟完底池 34.8bb。若翻出 6，假設每次都能再贏對方的 35bb，也不會被反超。若沒翻出 6，一律棄牌。先補 8.1bb。中了以後，扣掉你翻後自己投入的 35bb，還能拿回 69.8bb，所以打平需要約 11.6% 的翻牌能中。',
      'BTN 加到 15bb 的牌沒有 6。先把他和你的四張牌扣掉，其餘六家棄牌先當作隨機。剩下 48 張，其中有兩張 6。翻牌三張至少中一張的機率約 12.23%，比打平門檻高一點。',
      '把 12.23% 乘上 69.8bb，再減掉 8.1bb，平均多賺約 0.44bb。對照原解的 1.031bb，光靠翻出 6 還不夠。實戰中暗三條也不一定打得光，你得想沒翻出 6 的時候還能贏哪些底池。',
    ],chart:chart('假設沒翻出 6 就棄牌，要多常中才能賺到原解的 EV？',floppingSix,
      '最後一列要把跟注成本和 1.031bb 一起賺回來。這是忽略其他人棄牌分布的估算，沒有重建翻後打法。')},
    {title:'拿不到暗三條，有哪些翻牌願意繼續？',paragraphs:[
      '例如 5❤️4🔷3☘️。你拿 66 是超對，還有雙頭順，發 2 或 7 都能成順。碰到 BTN 的 AKo，你目前領先，但 2 會讓他成 A 到 5 的順子。你手上的 6 讓你在同一張 2 發出來時能完成更大的順子。',
      '拿 TT 也有超對，若轉牌發 2，這次 AKo 就反超你。換成 9❤️8🔷7☘️，TT 自己也有雙頭順，66 卻只剩小對子和另一個雙頭順。不同牌面讓每手牌都有自己的好處，光靠一張翻牌解釋不了完整的 EV 差。',
      '有趣的是，換成同花連張，原解也留下幾手小牌。先前加到 6.9bb 的 65s 約 0.32 組，跟注多賺 0.847bb。JTs 約 1.38 組，反而全都棄牌。翻出 J 時，BTN 還有 AJs 和 KJs 能靠踢腳壓住它。',
    ],chart:chart('CO 改拿同花連張，跟到 15bb 相對棄牌的 EV',()=>byHand(['65s','76s','87s','98s','T9s','JTs'],h=>callEV(co,h)),
      '76s 和 87s 分別只剩約 0.07 和 0.1 組。接近零的 98s、T9s 和 JTs 要留意收斂誤差。',null,'bb')},
  ],
  rule:'跟注非全下加注，先算沒中暗三條就放棄能賺多少。若連中了都贏滿的假設也追不上原解，練習就得加上沒中的翻牌。',
  transfer:'既然 66 平跟能賺一個盲，你要不要乾脆全下，省掉翻後的麻煩？',
  resolution:'推 50bb 比棄牌少賺 0.049bb，等於放棄平跟要少賺 1.08bb。這一手留下最後 35bb 到翻後再決定，價值很高。',
};


const front=fiftyReplies.slice(0,2);

const wheel={
  id:'cold-fifty-wheel',focus:'A5s',tags:[...tags,'SB','A5s','A4s','AQo','KQs','5bet'],
  nodeIds:[co,fiftyReplies[1].co,btn,fiftyReplies[1].third,lj,fiftyReplies[1].lj,reraiser(50),fiftyReplies[0].last],
  title:'50bb，CO 的 A5s 對 15bb 推八成，對 16bb 怎麼一次都不推？',
  holding:'As5s',
  intro:'LJ 開到 2.3bb，你在 CO 拿 A♠️5♠️ 加到 6.9bb。第一桌 BTN 再加到 15bb，第二桌換成 SB 加到 16bb。其餘玩家都棄牌，輪回你。',
  question:'對方加得大一點，你手上那張 A 也一樣擋住一半的 AA。若有一桌打錯一次就少賺半個盲，會是哪一桌？',
  feedback:'先看看大盲和前注算進去以後，對方把多少籌碼留在底池。再挑兩手會加到 15bb 的牌，分別算一遍把它打掉值多少。',
  sections:[
    {title:'一樣有 1.8 組 A5s，拿多少去推？',paragraphs:[
      '翻前第一次輪到你，A5s 有 55% 平跟，45% 加到 6.9bb。於是兩桌面對 4bet 的 A5s 都只剩約 1.8 組。BTN 加到 15bb，裡面約 1.45 組推。換成 SB 加到 16bb，1.8 組全部平跟。',
      '有個容易算錯的地方。BTN 加到 15bb，桌上有 26.7bb。SB 加到 16bb，桌上有 27.2bb。加注尺寸差 1bb，底池卻只差半個盲，因為第二桌小盲已經投入的 0.5bb 也算在 16bb 裡。',
      '你兩次都得再放 43.1bb 才能全下。假設被跟就一定輸，對 BTN 要他棄牌約 61.75% 才打平，對 SB 約 61.31%。這麼小的價差，還看不出 A5s 為什麼會改變打法。',
    ],chart:chart('CO 拿 A5s 加到 6.9bb，再面對 4bet 有多常推 50bb？',()=>front.map(({seat,co})=>[
      '對 '+seat,rate(co,'RAI','A5s')]),
      '兩桌都是 LJ 棄牌後，輪到 CO。先前選擇平跟 LJ 開池的 A5s 不算在內。','jam')},
    {title:'換成大一點的尺寸，哪幾手跟著變多？',paragraphs:[
      '你拿走一張 A，BTN 原本加到 15bb 的 AA 約 5.34 組，剩 2.67 組。SB 加到 16bb 的 AA 約 5.98 組，剩約 2.99 組。都是減半，剩下來的數量仍有差。',
      '差得更多的是你一張也沒擋到的牌。TT 從約 0.53 組變成 3.35 組，QQ 從沒有變成約 2.09 組。你碰到這兩手，都只能分到三成三左右。小盲的 KQs 也多了約一組，你遇到它卻有約 57.4% 權益。',
      '假設對手拿所有再加注的牌和你打光，對 BTN 你約少賺 7.89bb，對 SB 少賺 7.81bb。這個估算裡，第二桌甚至還好一點。真正推回去，對手可以留下有利的組合，把其他的牌棄掉。',
    ],chart:chart('CO 的 A5s 對整段 4bet 範圍，假設直接攤牌能分多少？',()=>front.map(({seat,third})=>[
      '對 '+seat,percent(versus(third,'A5s',size(third)).eq)]),
      '逐手扣除 A5s，再按對方加注的組合數加權。兩家打光，對 BTN 是 104.8bb，對 SB 是 104.3bb。')},
    {title:'打掉 AQo 和打掉 KQs，差多少籌碼？',paragraphs:[
      '留下第一桌。BTN 加到 15bb，扣掉你的底牌以後，AQo 約有 2.12 組，KQs 約有 2.63 組。先假設你推了，他拿 AQo 跟。你大約能分到 32.02% 的最後底池，扣掉這次投入的 43.1bb，約虧 9.54bb。',
      '如果 AQo 棄牌，你直接贏走 26.7bb。原本虧 9.54bb 變成贏 26.7bb，差了約 36.24bb。換成對方拿 KQs 跟，你估計已經能贏 17.06bb。讓他棄牌，改善就只剩約 9.64bb。',
      '原解裡 BTN 拿這兩手面對你的全下都棄牌。兩手合計打掉四組多，但打掉 AQo 比 KQs 更重要。例如翻牌是 A、8、2，三張花色各不相同。你拿 A5s，頂對輸給 AQo 的 Q 踢腳，卻領先還沒中對的 KQs。',
    ],chart:chart('假設 CO 拿 A5s 推，BTN 這兩手牌若跟注還有多少權益？',()=>byHand(['AQo','KQs'],h=>
      percent(1-btnRaises('A5s').kept.find(k=>k.name===h).eq)),
      '圖中是對方的權益，平手各半。文中的差額比較同一組牌選擇跟注或棄牌的兩種結果，沒有指定實際跟注頻率。')},
    {title:'第一桌少推一次，跟第二桌多推一次，哪個錯誤比較嚴重？',paragraphs:[
      '面對 BTN 的 15bb，A5s 平跟比棄牌多賺 0.555bb，推多賺 0.558bb。雖然約八成選擇推，EV 卻只差 0.003bb，可能受收斂誤差影響。你全部改跟，放棄的 EV 很少。',
      '對 SB 的 16bb，A5s 平跟比棄牌多賺 0.138bb，全下比棄牌少賺 0.386bb。要是照上一桌直接推，這次就少賺超過半個盲。雖然多花 1bb 看翻牌，這次你翻後有位置，能等對手先動。',
      '拿 A4s 也試一次。從小盲的角度看，你拿 A4s 和 A5s，擋到他這次 4bet 的牌完全一樣。兩手都留下約 31.06 組。可是 A4s 對 16bb 平跟多賺 0.319bb，推少賺 0.585bb。拿同一張 A，放棄平跟的代價還是不同。',
      '同桌拿 A5s，開池的 LJ 卻不會一起跟著推。LJ 面對 BTN 和小盲的 4bet，直接推分別比棄牌少賺約 4.07bb 和 3.95bb。LJ 還得再放 47.7bb，後面的 CO 也沒做完決定。',
    ],chart:chart('CO 加到 6.9bb，推 50bb 比平跟多賺多少？',()=>['A5s','A4s'].flatMap(h=>front.map(({seat,co})=>[
      h+' 對 '+seat,gap(co,h,'RAI','C')])),
      '只有 A5s 對 BTN 的全下略高於平跟，兩手對小盲都選平跟。',null,'bb')},
  ],
  rule:'拿同花 A 想推，先找出最想打掉的牌，再看自己如果不推，能留多少平跟的價值。',
  transfer:'兩桌的開池方 LJ 也能拿 A5s 推回去嗎？',
  resolution:'都不行。LJ 跟注以後還有 CO 能行動，推還得多放 47.7bb。對 BTN 和 SB 推，分別少賺 4.066bb 和 3.951bb，原解兩次都棄牌。',
};


const blinds=fiftyReplies.slice(1);
const nearby=['99','TT','JJ'];
const byBlind=(names,read)=>names.flatMap(h=>blinds.map(line=>[h+' 對 '+line.seat,read(line,h)]));

const tens={
  id:'cold-fifty-tens',focus:'TT',tags:[...tags,'SB','BB','TT','99','JJ'],
  nodeIds:[...blinds.map(b=>b.co),...blinds.map(b=>b.third),...blinds.map(b=>b.lj),reraiser(50)],
  title:'50bb，兩盲都加到 16bb，CO 拿 TT 只對大盲推一半？',
  holding:'TsTd',
  intro:'LJ 開到 2.3bb，你在 CO 拿 T♠️T🔷 加到 6.9bb，BTN 棄牌。第一桌 SB 加到 16bb，大盲棄牌。第二桌 SB 棄牌，換成 BB 加到 16bb。兩桌 LJ 都放棄了。',
  question:'你兩次都要補 9.1bb，翻後都有位置。第一桌只平跟，第二桌約一半的 TT 改成推，差了什麼？',
  feedback:'先把棄牌那一家的盲注留在底池。再翻開兩盲的 TT，你拿 99、TT 或 JJ，會希望這手牌多一點，還是少一點？',
  sections:[
    {title:'自己都補 9.1bb，面對大盲的價格還差一點',paragraphs:[
      '跟小盲，兩人各放 16bb，還有大盲棄牌留下的 1bb、LJ 的 2.3bb 和前注 1bb，一共 36.3bb。跟大盲，這次棄牌的是小盲，底池少 0.5bb。跟完都還有 34bb 後手，約一個底池。',
      '要是沒有人再下注，第一桌要分到 25.07%，第二桌需要 25.42%。對大盲的價格稍差，原解的 TT 平跟卻從多賺 0.231bb 變成多賺 1.118bb。',
      '換成全下，對小盲比棄牌少賺 0.076bb，對大盲多賺 1.117bb。對大盲，兩種打法都更賺。全下從比棄牌差，變成幾乎能追平平跟。',
    ],chart:chart('CO 已經加到 6.9bb，單挑跟到 16bb 的打平門檻',()=>blinds.map(({seat,co})=>[
      '跟 '+seat,breakEven(co)]),
      '只計算現在補的 9.1bb 占跟完底池的比例。翻後仍然可以下注。')},
    {title:'大盲多出來的 2.39 組 TT，你能碰到幾組？',paragraphs:[
      '兩盲面對你的 6.9bb，SB 約有 3.35 組 TT 會加到 16bb。BB 則有約 5.74 組。粗看大盲多了約 2.39 組，你也拿 TT，看起來會多碰到不少同一手牌。',
      '但你拿掉一張黑桃 T、一張方塊 T，對方只剩 T❤️T☘️ 一種花色配法。兩邊都要除以六，實際差距變成約 0.4 組。只看這一手，很難解釋大盲讓你多賺將近一個盲。',
      '再看 AQo 和 AKo。小盲兩手各不到三組，換成大盲合計約 8.78 組，比小盲多了四組左右。這四組你一張也沒擋。你拿 TT，對上這兩手發到攤牌都能分到約 57%。',
    ],chart:chart('還沒扣掉 CO 的底牌，兩盲各有幾組加到 16bb？',()=>byBlind(['TT','AQo','AKo'],({third},h)=>handCombos(third,h,'R16')),
      'TT 必須再扣掉手裡兩張 T 造成的花色衝突。AQo 和 AKo 的組數可以直接保留。','raise',' 組')},
    {title:'把自己的 T 換成 9 或 J，剛才那幾組就回來了',paragraphs:[
      '如果你改拿 99，剛才大盲多出的 TT 全都可能出現。你對上 TT 估計只剩 18.08% 權益。多遇到它們，好不容易從 AQo、AKo 得到的好處就少了一截。',
      '拿 JJ 又相反。這次對 TT 一路攤牌能分到約 81.9%。你還擋到部分 AJs 和 KJs，但沒有拿走任何一組 AQo、AKo。',
      '把所有加到 16bb 的牌一起算，從小盲換成大盲，你的 99 只多分到約 0.04%。TT 改善約 1.23%，JJ 則是 2.82%。相鄰三個對子，受到的影響差了好幾倍。',
    ],chart:chart('CO 拿三個相鄰的口袋對，對整段 16bb 範圍能分到多少？',()=>byBlind(nearby,({third},h)=>percent(versus(third,h,'R16').eq)),
      '每列都先扣掉 CO 的手牌。只估算兩家攤牌，不代表 CO 推回去被跟注時仍有這麼多權益。')},
    {title:'真正要練的是 51.77% 嗎？',paragraphs:[
      'CO 的 TT 先加到 6.9bb，才有這次回應。對大盲，能走到這裡的約 1.69 組裡，約 0.88 組推，其餘平跟。推比跟少 0.001bb，原解還有收斂誤差。',
      '99 對大盲有約六成三平跟。你要是把 TT 那一半推也套在 99，每次推都比跟少 2.419bb。對小盲也一樣危險，推比跟少 2.296bb。',
      '再往上一手 JJ，對方是哪一個盲位都一律推。改成平跟，兩桌分別少賺 0.809bb、0.922bb。練到這一步，你可以先挑出哪兩手值得固定打法，留下 TT 練習混合。',
    ],chart:chart('CO 推 50bb 比平跟到 16bb 多賺多少？',()=>byBlind(nearby,({co},h)=>gap(co,h,'RAI','C')),
      '對 99，推比跟差，平跟本身也接近棄牌。只有 JJ 在兩桌都能靠全下多賺至少 0.8bb。',null,'bb')},
    {title:'同一手 JJ 交回開池的 LJ',paragraphs:[
      '這兩桌的 LJ 到底棄了什麼？遇到 SB 加到 16bb，他拿 JJ 每次都棄牌。你把 JJ 交給他試著推一次，原解少賺 0.244bb。換成 BB 加到 16bb，推的 EV 才回到打平附近。',
      '面對 BB，LJ 拿 JJ 約有 28.4% 會推，換回六組是約 1.7 組。還有四組多放棄，CO 才有機會像這篇開頭一樣，看到 LJ 棄牌，自己做最後的決定。',
      '兩個座位差在哪？LJ 推要再放 47.7bb，背後還有你能用 QQ、KK、AA 或其他牌跟注。你在 CO 已經看他棄牌，自己推只需要再放 43.1bb。',
    ],chart:chart('拿 JJ 推 50bb 相對棄牌的 EV，開池方和 3bet 方各是多少？',()=>byBlind(['LJ','CO'],(line,s)=>gap(line[s==='LJ'?'lj':'co'],'JJ','RAI','F')),
      '第一組輪到開池人 LJ，第二組是 LJ 棄牌後的 CO。兩個位置看到的資訊不同。',null,'bb')},
  ],
  rule:'對方的加注尺寸相同，先找他在哪一手對子上增加最多。你拿相同點數時，大半組合會消失。換成相鄰兩對，那些牌卻都回來了。',
  transfer:'在 CO 拿 KJs，換成 BB 加到 16bb，跟注會比面對 SB 好多少？',
  resolution:'兩桌都平跟。對小盲多賺 0.469bb，對大盲多賺 1.196bb。你對 TT 有約 46.3% 權益，還有 K 和 J 兩張高牌，遇到 JJ 就只剩 K 能靠中對反超。',
};

export const coldFifty=[jacks,sixes,wheel,tens];
