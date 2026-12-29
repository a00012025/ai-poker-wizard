import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../core/board-measures.js';
import {gain,pct} from '../turn/seated-evidence.js';
import {chips,mass,share} from './ring-four-table.js';
import {against,fraction,left} from './ring-four-spot.js';
import {before,calling,eq,priced} from './priced-four-study.js';

const btnLow='f80-co-btn-Jd5h3h-vs-R11p1',btnPair='f80-co-btn-Jh8h8d-vs-R11p1';
const sbLow='f80-lj-sb-Jd5h3h-X-vs-R11p5',sbPair='f80-lj-sb-Jh8h8d-X-vs-R4p6';
const tens=['TsTc','ThTc'];
const byJack=(ids,cards,read)=>ids.flatMap(id=>cards.map((h,i)=>[
  nodes[id].actor+' '+(nodes[id].board[0]+nodes[id].board[2]+nodes[id].board[4])+(i?' 紅心':' 黑色'),read(id,h)]));
const twoTens=priced('two-tens',tens[1],[btnPair,btnLow,sbPair,sbLow],{
  title:'手裡一張紅心 T，碰到最大同花還能追幾張？',
  tags:['TT','同花順','葫蘆','後門花','疊牌面'],
  focusByNode:Object.fromEntries([btnPair,btnLow,sbPair,sbLow].map(id=>[before(id),'AKs'])),
  intro:'80bb，CO 開到 2.3bb，你在 BTN 拿 T❤️T☘️ 加到 8bb，CO 加到 21bb，你跟。翻牌 J❤️8❤️8🔷，底池 44.5bb，還有 59bb。CO 打 11.1bb，你跟注。假設他拿 A❤️K❤️，轉牌 9❤️，已經有 A high 同花。',
  question:'你只剩一張紅心，等第四張紅心出來也贏不了他的 A。除了補葫蘆，還有沒有別的贏法？',
  feedback:'來 Q❤️ 或 7❤️，你都能用紅心 T 連成同花順。你還有兩張 T 和兩張 8 能補葫蘆，合計六張。把翻牌換成 J🔷5❤️3❤️，同樣的轉牌和底牌，你就一張都追不到。',
  transfer:'回到 J❤️8❤️8🔷9❤️。你改拿 T♠️T☘️，對方仍是 A❤️K❤️。河牌 T❤️ 會讓桌面多一張紅心，這次你能贏嗎？',
  resolution:'能。這張 T 讓你用三張 T 帶一對 8 組成葫蘆。對方還是同花，沒有 Q❤️ 可以把手裡的 K❤️ 和桌面的 J❤️ 接起來。',
  rule:'看到對手已經成花，先找自己能補的葫蘆，再檢查同花順。算回翻牌的決策時，還要看這手同花聽牌在當時的下注中有多常見。',
  sections:[
    {title:'先退回翻牌，這手 TT 值得推嗎？',paragraphs:[
      'J❤️8❤️8🔷 上，BTN 的兩張 T 用了桌上的一對 8，現在有 T 和 8 兩對。你拿 T❤️T☘️ 面對 11.1bb，每次都跟。拿掉紅心，換成 T♠️T☘️ 也一樣。',
      '只換翻牌，改成 J🔷5❤️3❤️。CO 一樣打 11.1bb。這次你只有一對 T，紅心那組卻有約 61% 直接推，約 23% 加到 33.1bb，剩下約 16% 跟注。',
      '兩張翻牌你拿紅心 T 對全部下注的權益都在 46% 到 47% 之間。既然差不多，先用兩桌都會打這個尺寸的紅心 AK，找出兩張牌面不一樣的地方。'
    ],chart:chart('BTN 面對 11.1bb，只看選擇跟注的頻率',()=>byJack([btnLow,btnPair],tens,(id,h)=>rate(id,'C',h)),
      '四列都沒有棄牌。每張翻牌先看 T♠️T☘️，再看 T❤️T☘️。','call')},
    {title:'紅心 9 發出來，紅心 T 只能排在 A 後面嗎？',paragraphs:[
      'J🔷5❤️3❤️9❤️ 上，桌面沒有對子，河牌再來 T 也只有三條。你手上的 T❤️ 和桌面上的紅心隔太遠，只剩一張牌也連不成同花順。44 張河牌都輸。',
      '換成 J❤️8❤️8🔷9❤️。先數兩張 T 和兩張 8。來 T 是三張 T 帶一對 8，來 8 是三張 8 帶一對 T，兩種都能贏同花。',
      '再看四張連續的紅心，8、9、T、J。往下補 7，往上補 Q，都比對手的 A high 同花大。改拿黑色 TT，這兩張紅心都不能用，只剩四張。'
    ],chart:chart('轉牌固定 9❤️，TT 對 A❤️K❤️ 能分多少？',()=>byJack([btnLow,btnPair],tens,(id,h)=>
      share(nodes[id].board+'9h',h,'AhKh')),
      '每手算 44 張河牌。下方固定 J88，換一張 T，再交替發 Q❤️ 和 8☘️，看看哪一次需要用到手上的紅心。'),
      riverStudy:{board:'Jh8h8d9h',seats:['BTN','CO'],hands:[tens,['AhKh']],initial:'Qh'}},
    {title:'把沒出紅心 9 的牌也放回來',paragraphs:[
      '固定對手拿紅心 AK。你拿紅心 T，從 J53 的翻牌開始算，能分到 47.07%。換成 J88，升到 51.21%。除了有機會反超同花，桌上的一對 8 也會把某些牌變成平分。',
      '但對手不只用紅心 AK 下注。你拿紅心 T 時，CO 在 J53 打這一注的牌合計約 40.56 組，紅心 AK 只有約 0.50 組。J88 上約 33.07 組，紅心 AK 只有 0.58 組。',
      '回到全部下注，J53 是 47%，J88 是 46.08%。順序反過來了。剛才六張河牌只說明你如何對付一手牌，無法直接告訴你該不該全下。'
    ],chart:chart('固定 T❤️T☘️，單挑紅心 AK 和面對所有下注',()=>[btnLow,btnPair].flatMap((id,i)=>{
      const name=i?'J88':'J53';
      return [[name+' 對紅心 AK',share(nodes[id].board,tens[1],'AhKh')],[name+' 對全部',eq(id,tens[1])]];
    }),'每列都從翻牌開始，沒有預先指定轉牌會出哪張。')},
    {title:'真正多花錢的是哪一次全下？',paragraphs:[
      'BTN 拿紅心 T，J53 上全下比跟注多約 0.03bb，雖然推得多，差額很容易落在收斂誤差內。J88 上全下比跟注少約 0.83bb，這時候全跟比較容易理解。',
      '再看另一桌。LJ 開到 2.3bb，你在小盲加到 10.3bb，遇到 22bb 跟注，底池 46bb。翻牌先過牌。J53 上遇到 11.5bb，紅心 T 有 75.8% 推。J88 上遇到 4.6bb，這組 TT 卻有 77.7% 跟。',
      '小盲在 J53 推得更勤，跟注 EV 卻比全下略高約 0.07bb。這一點差額也要留意收斂誤差。兩張牌面連下注尺寸都不同。要知道全下比跟注少賺多少，得在同一桌、面對同一個尺寸比較。'
    ],chart:chips('各桌固定 T❤️T☘️，推比跟多多少 EV？',()=>[btnLow,btnPair,sbLow,sbPair].map((id,i)=>
      [nodes[id].actor+(i%2?' J88':' J53'),gain(id,tens[1],'RAI','C',3)]),
      '前兩列都是 BTN 遇到 CO 打 11.1bb。後兩列是小盲過牌後分別遇到 LJ 打 11.5bb、4.6bb。','jam')},
  ],
});

const coLow='f80-co-btn-Jd5h3h-X-vs-R11p1',coPair='f80-co-btn-Jh8h8d-X-vs-R11p1';
const ljLow='f80-lj-sb-Jd5h3h-vs-R4p6',ljPair='f80-lj-sb-Jh8h8d-vs-R4p6';
const fourBets=[coLow,coPair,ljLow,ljPair];
const high=['AsQc','AhQd'];
const leadOrCheck=priced('lead-or-check',high[0],fourBets,{
  title:'只剩 A high，攤牌權益較低，跟注反而多賺 2bb？',
  tags:['AQo','兩張高牌','後門花','領打','過牌'],
  focusByNode:Object.fromEntries(fourBets.map(id=>[before(id),'JJ'])),
  extra:[before(before(coLow)),before(before(coPair))],
  intro:'80bb，你在 CO 拿 A♠️Q☘️ 開到 2.3bb，BTN 加到 8bb，你加到 21bb，他跟。翻牌 J🔷5❤️3❤️，底池 44.5bb，你還有 59bb。你過牌，BTN 打 11.1bb。對他這一注，你有 36.78% 權益。',
  question:'另一桌你在 LJ，遇到小盲直接領打 4.6bb。牌面相同，你的權益只剩 28.12%。哪一次跟注比棄牌多賺得多？',
  feedback:'跟 4.6bb 多約 2.10bb。第一桌跟 11.1bb 只多約 0.08bb。把牌面再換成 J❤️8❤️8🔷，同樣的差距還在。除了跟注價格，兩桌要先動的人也不同。',
  transfer:'你拿 A❤️Q🔷，對方拿 J♠️J☘️。翻牌 J❤️8❤️8🔷，連來兩張紅心能用同花贏嗎？',
  resolution:'他已經用三張 J 配一對 8 組成葫蘆。你的同花贏不了。要用紅心 A 連成同花順，桌上的 J❤️ 和 8❤️ 也沒辦法只靠兩張牌和它連起來。',
  rule:'同樣拿兩張高牌，先把價格算出來。再看自己跟完以後有沒有位置，最後才估補一對或補同花能從哪些牌手上贏到底池。',
  sections:[
    {title:'另一桌翻前的底池怎麼算？',paragraphs:[
      'LJ 這桌，你開到 2.3bb，小盲加到 10.3bb，你加到 22bb，他跟。底池 46bb，雙方各剩 58bb。翻牌 J🔷5❤️3❤️，小盲約 96% 會過牌，只有 3.39% 主動打 4.6bb。',
      '你還是拿 A♠️Q☘️，對小盲領打 4.6bb 的範圍有 28.12% 權益。跟完就有 55.2bb 在桌上。假設兩家都不再下注，跟這筆錢只要能分到 8.33% 就打平。CO 那桌打平則要 16.64%。',
      '兩桌攤牌權益都比打平門檻高約 20%。看起來都可以跟，接下來才要看後面留了多少籌碼，還有幾次決定。'
    ],chart:chart('同一張 J🔷5❤️3❤️，拿黑色 AQ 面對兩種下注尺寸',()=>[coLow,ljLow].flatMap(id=>[
      [nodes[id].actor+' 攤牌',eq(id,high[0])],[nodes[id].actor+' 打平',calling(id,high[0]).needed]]),
      '第一桌要跟 11.1bb，第二桌只要跟 4.6bb。攤牌權益是把對手已經下注的牌依加權組數算進來。')},
    {title:'試著把轉河的下注先拿掉',paragraphs:[
      '假如你拿 A♠️Q☘️，跟完就讓兩家把牌攤開，CO 這桌有 36.78% 能分到的底池，乘上 66.7bb，再扣 11.1bb，還有約 13.43bb。LJ 這桌則有約 10.92bb。',
      '原解保留之後的下注，CO 跟注卻只比棄牌多 0.075bb，LJ 多 2.097bb。兩桌都拿不回假設直接攤牌的全部價值，差額卻足以讓順序顛倒。',
      '坐 CO，跟完 11.1bb 後還有 47.9bb，轉牌又要先動。坐 LJ，跟完 4.6bb 後還有 53.4bb，如果小盲過牌，你可以看完他的動作再決定要不要免費看河牌。這裡價格和對手也換了，無法單獨量出位置值多少。'
    ],chart:chips('假設後面都過牌，和保留後續打法的差距',()=>[coLow,ljLow].flatMap(id=>[
      [nodes[id].actor+' 直接攤牌',calling(id,high[0]).checkdown],[nodes[id].actor+' 原解',gain(id,high[0],'C','F',3)]]),
      '每列都比較跟注和棄牌。兩張高牌落後時仍可能反超，領先時還可能在轉牌被迫棄牌。','call')},
    {title:'同樣有兩張紅心，遇到 JJ 可以差很多',paragraphs:[
      '回到 CO。換成 A❤️Q🔷，先讓 BTN 拿 J♠️J☘️。兩張翻牌上，他都可能用這手牌打 11.1bb。在 J🔷5❤️3❤️ 上，你還可以等連續兩張紅心。',
      '轉牌發 9❤️，河牌來紅心，就能湊成同花。扣掉自己的 A❤️ 和桌面三張紅心，還剩九張。這裡面有一張不能算成勝張。發 J❤️，對方就有四條。八張除以 44，還有 18.18% 權益。',
      '換到 J❤️8❤️8🔷，對手的三張 J 已經配上兩張 8。轉牌同樣來 9❤️，河牌就算再一張紅心也沒用。對這手 JJ，你連一張能贏的河牌都沒有。'
    ],chart:chart('轉牌固定 9❤️，對手是黑色 JJ，你的 AQ 還能贏多少？',()=>byJack([coLow,coPair],high,(id,h)=>
      share(nodes[id].board+'9h',h,'JsJc')),
      '下方固定 J53，比較河牌 J❤️ 與 K❤️。兩張都讓有紅心 A 的你成花，只有一張能拿走底池。'),
      riverStudy:{board:'Jd5h3h9h',seats:['CO','BTN'],hands:[high,['JsJc']],initial:'Jh'}},
    {title:'遇到葫蘆沒用，還想要紅心 A 嗎？',paragraphs:[
      '想。CO 過牌遇到 BTN 打 11.1bb，在 J88 上，對手的 J♠️J☘️ 加權後只有約 0.005 組。你拿黑色 AQ，對手的紅心同花聽牌卻有約 1.99 組。換成 A❤️Q🔷，聽牌只剩約 0.99 組。',
      '這次紅心 A 不只讓你多了後門花，也擋住了對手的 A❤️Q❤️、A❤️K❤️。回到原解，J53 和 J88 上黑色 AQ 跟注都只比棄牌多不到 0.1bb，有收斂誤差。有紅心那組卻都多了 4bb 以上。',
      'LJ 這桌再看一次。小盲在 J88 上約有 4.76% 領打 4.6bb，黑色 AQ 跟注多約 2.12bb。紅心 A 配方塊 Q，則多約 5.45bb。條件換過後，這張紅心仍然值得留。'
    ],chart:chips('面對同一注，只換 AQ 的花色，跟注比棄牌多多少？',()=>byJack(fourBets,high,(id,h)=>gain(id,h,'C','F',3)),
      '前四列 CO 已經過牌，面對 BTN 的 11.1bb。後四列 LJ 有位置，面對小盲的 4.6bb。紅心一列都固定拿 A❤️Q🔷。','call')},
  ],
});

const btnHalf='f80-co-btn-Jh9d7c-vs-R22p25',coSmall='f80-co-btn-Jh9d7c-X-vs-R4p45';
const highs=['KsQc','AsQc'];
const overcards=read=>[btnHalf,coSmall].flatMap(id=>highs.map((h,i)=>[nodes[id].actor+(i?' AQ':' KQ'),read(id,h)]));
const tenComes=priced('ten-comes',highs[0],[btnHalf,coSmall],{
  title:'J97 上兩張高牌，為什麼寧願拿 KQ 跟半池？',
  tags:['KQo','AQo','卡順','兩張高牌','位置'],
  extra:[before(before(coSmall))],focusByNode:{[before(btnHalf)]:'AA',[before(coSmall)]:'AA'},
  intro:'80bb，CO 開到 2.3bb，你在 BTN 拿 K♠️Q☘️ 加到 8bb，他加到 21bb，你跟。翻牌 J❤️9🔷7☘️，底池 44.5bb，雙方剩 59bb。CO 打一半，22.25bb。你有兩張高牌，還有四張 T 可以補順。',
  question:'換成 A♠️Q☘️，你從 29.71% 攤牌權益升到 32.01%。這次有沒有更想跟？',
  feedback:'原解拿 KQ 約 65% 跟注，AQ 卻全都棄牌。兩手都還能中一對，但能讓 KQ 補到最大順子的那四張 T，換成 AQ 就只能幫你多聽一張牌。',
  transfer:'你拿 A♠️Q☘️，對方是 A❤️A🔷。翻牌 J❤️9🔷7☘️，轉牌 T🔷，河牌 8🔷。桌上的順子會讓你們平分嗎？',
  resolution:'你可以把桌上的 7 換成手上的 Q，變成 Q high 順子。他只能用公共牌的 J high 順子。桌上三張方塊加他的 A🔷，也還差一張才能成花。',
  rule:'拿兩張高牌面對大注，挑一手對手會這樣打的超對，先問轉牌哪一張就能領先。需要再看一次河牌的聽牌，別漏算轉牌還能下注的籌碼。',
  sections:[
    {title:'跟 22.25bb，贏四次裡的一次夠嗎？',paragraphs:[
      '底池已經有 66.75bb，你跟完會變成 89bb。如果不用再下注，22.25 除以 89，剛好 25% 就能打平。兩手都高過這條線。',
      '拿 KQ，29.71% 乘上 89，再扣掉跟注的 22.25，還有約 4.2bb。AQ 多分到超過 2% 的底池，算下來有約 6.2bb。照這樣看，起碼 AQ 應該跟。',
      '跟下去，實際還有 36.75bb。下一張牌發出來，CO 還有機會再推一次。想想他有 AA 時，哪一張牌會讓你巴不得他全下？'
    ],chart:chips('假設跟完就攤牌，兩張高牌能多拿多少？',()=>highs.map((h,i)=>[i?'AQ':'KQ',calling(btnHalf,h).checkdown]),
      '對手用翻牌打半池的全部組合。先固定後面不再下注，跟注和棄牌的差額才可以這樣算。','call')},
    {title:'轉牌發 T🔷，四張變成四十四張',paragraphs:[
      '先讓 CO 拿 A❤️A🔷。你拿 KQ，四張 T 裡任何一張都能把 9、T、J 和手裡的 Q、K 接起來。轉牌真的發 T🔷，他就算再中一張 A 湊到三條也贏不了你。',
      '現在桌上有兩張方塊，他手上只有一張。河牌就算再發一張，離同花還差一張。把剩下的 44 張河牌逐一發出來，這手 KQ 全贏。',
      '換成 AQ，轉牌同樣發 T🔷，還得靠河牌的四張 K 或四張 8。補一張 Q 仍然輸超對，來 A 更糟。你雖然也中了一對，對方卻是三條。'
    ],chart:chart('固定對方拿紅心 A 和方塊 A，轉牌 T🔷 前後能分多少？',()=>['','Td'].flatMap(t=>
      highs.map((h,i)=>[(i?'AQ':'KQ')+(t?' 轉牌':' 翻牌'),share('Jh9d7c'+t,h,'AhAd')])),
      '轉牌後切換 8🔷、Q🔷、A☘️。拿 AQ 時只有第一張能贏，換成 KQ 再看一次。'),
      riverStudy:{board:'Jh9d7cTd',seats:['BTN','CO'],hands:[highs,['AhAd']],initial:'8d'}},
    {title:'碰到 AA 差這麼多，怎麼平均還輸給 AQ？',paragraphs:[
      '你拿 K♠️Q☘️，CO 六種 AA 都還拿得到。把他打 22.25bb 的頻率一起算進去，約有 3.22 組，占這一注的 18.46%。你拿 A♠️Q☘️，AA 只剩三種，加權約 1.21 組，占 7.37%。',
      '這兩手牌各自遇到的對手不同。連 CO 所有帶 A 的牌放在一起看，KQ 遇到的比例有 63.49%，AQ 只遇到 46.73%。',
      '所以拿 KQ 對 AA 多出的 15%，沒有直接變成對所有下注的優勢。不過拿到一張 T 就能反超 AA，還是會影響後面的錢願不願意跟。'
    ],chart:chart('CO 打半池，扣掉你的牌後，AA 和所有帶 A 的牌各占多少？',()=>['AA','A'].flatMap(k=>
      highs.map((h,i)=>[(i?'AQ':'KQ')+' 遇到 '+k,pct(fraction(btnHalf,h,r=>r.key.includes(k)))])),
      '所有帶 A 的牌也包含 AA。每次換底牌都要重算可用的組合，兩組百分比不能相加。')},
    {title:'讓 KQ 換到另一邊，遇到一成底池',paragraphs:[
      '先算原本的半池。KQ 跟注比棄牌少 0.042bb，全下少 0.056bb。都在可能的收斂誤差內。AQ 跟注卻少 1.811bb，全下也少 1.553bb。這次想避免的是拿 AQ 硬跟。',
      '現在換你在 CO 翻前加到 21bb。翻牌先過牌，BTN 只打 4.45bb。這次 KQ 有 31.82% 權益，AQ 是 32.26%。又是 AQ 略高。',
      '保留後面的下注，KQ 跟注比棄牌多 7.705bb，還有 44% 加到 22.05bb。AQ 跟注只多約 0.11bb，仍有約 56% 棄牌。位置和下注尺寸都變了，攤牌權益較高的那手，跟注的 EV 反而比較低。'
    ],chart:chips('翻牌面對兩種下注尺寸，跟注比棄牌多多少 EV？',()=>overcards((id,h)=>gain(id,h,'C','F',3)),
      'BTN 面對 CO 打半池。CO 則已經過牌，面對 BTN 打一成底池。每次比較 KQ 和 AQ 都用同一種花色。','call')},
  ],
});

const ljNine='f80-lj-sb-Jh9d7c-vs-R4p6',sbNine='f80-lj-sb-Jh9d7c-X-vs-R4p6';
const sbEight='f80-lj-sb-Th8d7c-X-vs-R4p6',coEight='f80-co-btn-Th8d7c-X-vs-R11p1';
const blackAces='AsAc',nine=r=>r.key.includes('9');
const missingNines=priced('missing-nines',blackAces,[sbNine,ljNine,sbEight,coEight],{
  title:'翻牌 AA 遇到 4.6bb，先找下注的人有幾張 9',
  tags:['AA','99','超對','雙頭順','暗三條'],
  extra:[before(before(sbEight)),before(before(coEight))],
  focusByNode:{[before(ljNine)]:'99',[before(coEight)]:'99'},
  intro:'80bb，LJ 開到 2.3bb，你在小盲拿 A♠️A☘️ 加到 10.3bb，他加到 22bb，你跟。翻牌 J❤️9🔷7☘️，底池 46bb，後手 58bb。你先過牌，LJ 打 4.6bb。你能不能把他的 99 算成三組暗三條？',
  question:'換成你在 LJ 拿這手 AA 加到 22bb，小盲跟注後先打 4.6bb。同一張翻牌，面對同一注，哪一次更常遇到 99？',
  feedback:'遇到小盲領打才有。小盲剩下三種 99，按他走到這裡又打 4.6bb 的頻率，合起來約 0.55 組。LJ 過去加到 22bb，再打這一注的牌，連一張 9 都沒有。',
  transfer:'翻牌換成 T❤️8🔷7☘️，你拿 A♠️A☘️，對手拿 9♠️9☘️。轉牌 J🔷 他反超。河牌再發 9🔷，你有沒有機會分到底池？',
  resolution:'桌面剛好連成 7 到 J 的順子。對手雖然也有三張 9，最後仍然用桌上的順子，兩家平分。你們都沒有 Q 可以接到更高。',
  rule:'看到連張，先挑一個關鍵點數，分清楚它在這張翻牌能湊成什麼。接著從對手實際的下注裡，分別數出已經領先和還在追牌的組合。',
  sections:[
    {title:'把 4.6bb 從桌子這一頭換到另一頭',paragraphs:[
      '小盲過牌，接著由 LJ 打 4.6bb。你拿黑色 AA 面對這一注，攤牌權益有 83.54%。反過來你坐 LJ，遇到小盲直接打 4.6bb，權益只有 67.80%。',
      '兩桌跟完底池都會變成 55.2bb，後手都剩 53.4bb。將近 16% 的差距，和這一注要跟多少錢無關。',
      '把兩個人的牌攤開看。小盲主動打 4.6bb 的範圍，扣掉你的 AA，還有約 6.48 組。過牌後 LJ 打 4.6bb，則只剩約 1.61 組。兩邊連拿來算百分比的分母都不同。'
    ],chart:chart('拿黑色 AA，面對這一注的攤牌權益',()=>[
      ['LJ 遇小盲領打',eq(ljNine,blackAces)],['小盲遇 LJ 下注',eq(sbNine,blackAces)]],
      '只固定這張 J❤️9🔷7☘️。兩列都在對方打 4.6bb 之後算，尚未決定跟注或加注。')},
    {title:'先看跟著小盲下注的九種牌',paragraphs:[
      '把所有帶 9 的牌挑出來。9🔷 在桌上，9♠️9❤️、9♠️9☘️、9❤️9☘️ 都有可能。每一手在這條路上約剩 0.18 組。碰上這三種 99，你只分得到約一成底池。',
      '另外六種，是黑桃、紅心和梅花的 T9s、98s。它們都只有一對 9，還追著你的 AA 跑。T9 再來 8 就能連成順子，98 則要等 T。',
      '九種合起來約 0.91 組，占小盲這一注的 14%。只看這些帶 9 的下注，AA 平均能分到約 31%。換成 LJ 下注，這九種全部消失。'
    ],chart:mass('小盲打 4.6bb，留下幾組帶 9 的牌？',()=>['99','T9s','98s'].map(k=>
      [k,left(ljNine,blackAces,r=>r.key===k)]),
      '每列都有三種花色組合。從翻前到這次下注，每種牌走過的路不同，最後能留下的分量也不同。')},
    {title:'再把翻牌裡的 9 拿走，留給對手',paragraphs:[
      '改成 T❤️8🔷7☘️。還是小盲過牌，LJ 打 4.6bb。他現在的下注裡有極少量 A9s，合計不到 0.001 組。拿 AA 對所有下注的權益是 85.93%。',
      '換桌。你在 CO 開到 2.3bb，BTN 加到 8bb，你加到 21bb，他跟。底池 44.5bb。你過牌，BTN 打 11.1bb。這次對手帶 9 的牌有 3.58 組，占 28.91%。',
      '99 自己就有 1.45 組。現在它落後你的 AA，不過手裡一張 9 和桌上的 7、8、T，往下補 6 或往上補 J 都能成順。真正已經有順子的 J9s 反而只有約 0.002 組。'
    ],chart:chart('T87 上，遇到 BTN 打 11.1bb，AA 還能分多少？',()=>[
      ['只對 99',against(coEight,blackAces,r=>r.key==='99')],['只對 J9s',against(coEight,blackAces,r=>r.key==='J9s')],
      ['全部帶 9',against(coEight,blackAces,nine)],['全部下注',eq(coEight,blackAces)]],
      'J9s 對你威脅最大，在這一注卻極少見。全部下注的權益，還要算進 KK、JJ 等不帶 9 的牌。')},
    {title:'J97 加到 22.8bb，到了 T87 還照做嗎？',paragraphs:[
      '回到第一桌的小盲。面對 LJ 在 J97 打 4.6bb，黑色 AA 有 96.7% 加到 22.8bb，比跟注多約 0.45bb。換你在 LJ 面對小盲同樣大小的領打，則有 87.9% 只跟。',
      '小盲換到 T87，遇到同一位 LJ 打 4.6bb，這手 AA 反而約 62% 跟注。雖然對手幾乎沒有 9，你的攤牌權益還更高，加到 22.8bb 卻比跟注少了約 0.11bb。',
      '最後看 CO 面對 BTN 的 11.1bb。跟注、加到 33.1bb 和全下的 EV 差不到 0.02bb。這種差額要考慮收斂誤差。找 9 能幫你認清哪些牌會追上來，不能靠它一張就決定該加多少。'
    ],chart:chips('每次都拿黑色 AA，選最小的加注比跟注多多少 EV？',()=>[ljNine,sbNine,sbEight,coEight].map((id,i)=>
      [nodes[id].actor+(i<2?' J97':' T87'),gain(id,blackAces,id===coEight?'R33.1':'R22.8','C',3)]),
      '前三列面對 4.6bb，加到 22.8bb。最後一列面對 11.1bb，加到 33.1bb。','raise')},
  ],
});
export const pricedFourJacks=[twoTens,leadOrCheck,tenComes,missingNines];
