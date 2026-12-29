import {rankDraws} from '../../postcombo.js';
import {sizes,shares,equity,range,count} from './short-report-study.js';
import {spot,lesson,step,river,shovePrice} from './ring-single-study.js';
import {raiseNow} from './ring-single-raise.js';

const kings=spot(35,'UTG','CO','gap2','oop','matched');
const tenNine=['KhTd9c','Td9c6h'];
const nines='9s9d';
function raiseSet(level){
  return raiseNow(kings,'UTG',tenNine[0],nines,2.3,8,r=>{
    if(r.category>=level)return 'jam';
    const pair=r.category===2||r.hand.includes('K')||r.hand==='AA';
    return pair||rankDraws(tenNine[0],r.hand).next.length?'call':'fold';
  },()=>true);
}

export const raiseFold=lesson('raise-fold',kings,'99','QJo',['暗三條','翻牌加注','加注後棄牌'],{
  lead:{board:tenNine[0],hero:'CO'},holding:nines,
  title:'KT9 拿 99，加到 8bb 還要棄給全下，當初為什麼要加注？',
  intro:'35bb，UTG 開到 2.2bb，前面三家棄牌，你在 CO 拿 9♠️9🔷 平跟。BTN 和兩盲都棄。翻出 K❤️T🔷9☘️，底池 6.9bb，UTG 打了 2.3bb。你有暗三條，想加到 8bb。',
  question:'假設對手只會拿更大的暗三條或順子再推。你連這一注全下都跟不起，是否代表剛才面對 2.3bb 就應該只跟？',
  feedback:'先數他全下時能贏你的牌。接著回到加注以前，看看那些沒有推的牌，尤其頂對和聽順，有多少還能跟著你加到 8bb。',
  sections:[
    step('先把 UTG 這一注看成多寬？',[
      'CO 拿 99 約 80% 平跟，20% 加到 6.6bb。這次翻前平跟。UTG 在雙缺口面平均打約 44%，在 KT9 卻打到 99.57%，用小注的牌也超過 96%。',
      '把 K❤️ 換成 6❤️，翻成 T🔷9☘️6❤️。你的 99 還是暗三條。UTG 的權益從約 57% 降到 52%，小注更直接少掉一半以上。'
    ],'UTG 在 KT9 和 T96，分別有多少牌打小注、大注？',
    ()=>sizes(kings,'KT9','T96'),
    '下面在 KT9 暫時讓對方用全部開池牌打 2.3bb。報表確實接近全打，但這是為了試算才把下注尺寸也固定。','%','raise'),
    step('牌面換一張，能成順的不同花牌差十二組嗎？',[
      'KT9 的順子是 QJ。UTG 拿 QJs 全開，QJo 卻只開 60.5%。十二組不同花得先打折，合起來是 4 加上 7.26，共 11.26 組。反觀 CO，QJo 全棄，QJs 有 83.5% 平跟，只留 3.34 組。',
      'T96 的順子只有 87。兩家都要同花，UTG 拿 87s 只開 18%，CO 拿這手有 24.5% 平跟。兩家都不到一組。現在能拿到兩對以上的比例，換成 CO 較高。'
    ],'未看自己底牌，UTG 和 CO 有多少比例能翻出兩對以上？',
    ()=>shares(kings,r=>r.category>=2),
    '你現在拿 99，兩張牌面上都不會擋到對手的順子。接下來被加注全下，要看順子以外他還能推什麼。'),
    step('先把最難受的全下算清楚',[
      '假設你加到 8bb，UTG 推滿 32.8bb。你要補 24.8bb，兩人打光底池是 72.5bb，需要約 34.21%。先讓他只拿暗三條以上推。',
      'KT9 上他有三組 KK、三組 TT 和 11.26 組 QJ。你連一組更小的暗三條都遇不到，權益只有約 25%。T96 上，他也有三組 TT，另外三組暗三條卻是你贏的 66，順子還變少。你有約 48%。',
      '回到 KT9。如果他連兩對都願意推，KT 有約 5.19 組，9 只剩 9❤️，配不到同花 K9，卻還有 T❤️9❤️。加回這些你領先的牌，權益升到約 40%，就能跟了。'
    ],'CO 拿 9♠️9🔷，UTG 在兩張翻牌用不同範圍推，你跟得起嗎？',()=>[
      ...tenNine.flatMap((b,i)=>[3,2].map(k=>[(i?'T96 ':'KT9 ')+(k===3?'暗三條起':'兩對起'),
        equity(kings,'UTG',b,nines,r=>r.category>=k)])),
      ['跟注門檻',shovePrice(kings,8)]
    ],
    'T96 是固定同樣加注金額和全下範圍作比較。別把 KT9 幾乎全打的條件搬到 T96。'),
    step('只看被推的時候，漏掉超過九成的結果',[
      '回到 KT9。你加到 8bb，UTG 只有暗三條以上推。兩對、頂對、AA，還有所有聽順的牌都跟。其他棄牌。若他改拿兩對也推，就從跟注裡移過去。',
      '第一種對手大約只有 9% 推，約 55% 會跟。你打算遇到全下就棄，遇到跟注卻有約 85% 權益。第二種對手推到約 12%，這次你反而要跟他的全下。'
    ],'KT9 加到 8bb，UTG 從暗三條或從兩對開始推，各有多少牌棄、跟、推？',
    ()=>[3,2].flatMap(k=>{
      const x=raiseSet(k),name=k===3?'暗三條起 ':'兩對起 ';
      return [[name+'棄',x.fold],[name+'跟',x.call],[name+'推',x.jam]];
    }),
    '兩種對手棄牌率相同。差別在其中約 3% 從跟注改成全下，讓你遇到全下後的決定也跟著改變。','%',['fold','call','jam','fold','call','jam']),
    step('把每一次只跟和加注都算進來',[
      '約定只要有人跟注，就把轉河發完，不再下注。相對翻牌直接棄牌，跟 2.3bb 約賺 7.33bb。若加到 8bb 碰到第一種對手，遇到他棄牌你就拿到 9.2bb，遇到他全下你棄牌，虧 8bb。',
      '至於他跟注，底池會有 22.9bb，乘上約 85% 權益，再扣自己放的 8bb，這部分每次約賺 11.49bb。三個結果按比例平均，加注比只跟多約 1.62bb。',
      '讓他連兩對都推，你跟注全下。這時加注仍比只跟多約 1.51bb。實戰如果大量頂對和卡順遇到 8bb 就棄，得重算這一大批原來的跟注。'
    ],'以翻牌面對 2.3bb 直接棄牌為零，跟注和兩種加注計畫的 EV',()=>{
      const a=raiseSet(3),b=raiseSet(2);
      return [['只跟 2.3',a.flat],['加到 8，遇推棄',a.raise],['加到 8，遇推跟',b.raise]];
    },
    '後兩列各自面對一種對手。不能看到加注後棄牌那列賺得多，就在兩對也會推的桌上照樣棄牌。','bb'),
    river(['CO','UTG'],tenNine[0]+'2h',nines,['QsJs','KdTc','TcTh','KdKc'],'Ts',
      '轉牌 2❤️，同一張 T 能幫多少忙？',[
        '遇到 Q♠️J♠️，河牌有三張 K、三張 T、三張 2 讓你做葫蘆，還有最後一張 9 做四條。遇到 K🔷T☘️，補一張 T 卻會讓對手做出更大的葫蘆。',
        '再換成 T☘️T❤️。河牌出 K 或 2，他補成更大的葫蘆。發 T♠️ 更是四條。只剩 9❤️ 能獨贏。'
      ],'對順子有十張牌能反超，對更大暗三條只剩一張。就算知道對手全推的牌都贏你，還是要數這兩類各有多少。')
  ],
  rule:'KT9 拿 99 想加到 8bb，先確認頂對和聽順願意跟，再準備遇到全下怎麼辦。有人只把更大的暗三條和順子推回來，照樣可以向其他願意跟注的牌拿價值。',
  transfer:'如果 UTG 拿 K🔷T☘️，轉牌 2❤️，你會把三張 2 算進能反超你的河牌嗎？',
  resolution:'不會。補 2，你有 9 滿 2。對方手裡的 K、T 都還只有一對，他只能用 K 和 T 兩對。剩下兩張 K 和兩張 T 才能讓他反超。'
});

const smallHearts=spot(40,'UTG','CO','small','ip','matched');
const smallBoards=['9h8h3d','9h5h3d'];
const flushHands=['AhKh','QhTh'];
const hearts=r=>r.combo[1]==='h'&&r.combo[3]==='h';
function checkRaise(b,h,includeDraws=false){
  const first=r=>r.category>=1||hearts(r)||rankDraws(b,r.hand).next.length>0;
  return raiseNow(smallHearts,'CO',b,h,2.3,8,r=>{
    if(r.category>=2||(includeDraws&&hearts(r)))return 'jam';
    const top=r.hand.includes('9')||['KK','QQ','JJ','TT'].includes(r.hand);
    return top||hearts(r)||rankDraws(b,r.hand).next.length>=2?'call':'fold';
  },first);
}
const bothDraws=compare=>smallBoards.flatMap((b,i)=>flushHands.map((h,j)=>[
  (i?'953 ':'983 ')+(j?'紅心 QT':'紅心 AK'),compare(b,h)
]));

export const equalRaises=lesson('equal-raises',smallHearts,'98s','QTs',['過牌加注','組合聽牌','半詐唬'],{
  lead:{board:smallBoards[0],hero:'UTG'},holding:'AhKh',
  title:'983 過牌加到 8bb，紅心 AK 和 QT 都賺約 5.42bb，哪一手願意打光？',
  intro:'40bb，你在 UTG 拿 A❤️K❤️ 開到 2.3bb，只有 CO 平跟。底池 7.1bb，翻牌 9❤️8❤️3🔷。你過牌，對方打 2.3bb。你想加到 8bb，讓他的中對和卡順為難。',
  question:'如果 CO 拿兩對以上全下，其他牌最多跟到 8bb，你拿最大的同花聽牌和兩張高牌，還能跟嗎？若你改拿 Q❤️T❤️，兩張高牌都小一點，多了一個卡順，決定有沒有改變？',
  feedback:'先讓對手拿 9🔷8🔷。單補一張 A，你還是輸。換成你拿紅心 QT，單補一張 J 會發生什麼事？',
  sections:[
    step('先把這次的 8 換成 5',[
      '9❤️5❤️3🔷 也有兩張紅心，最高的牌也都是 9。UTG 在兩張翻牌都約三成先打，過到 CO，他在低張散面平均打約 59%。983 和 953 上的下注比例都很接近這個平均。',
      '兩張也都常見小注。假設 CO 只要有一對以上、同花聽牌或聽順就打 2.3bb。把翻前平跟的牌分開數，983 約有 60% 符合，953 約有 55%。我們用這套跟整體比例相近的打法練習。'
    ],'UTG 過牌，CO 在 983 和 953 有多少牌打小注、大注？',
    ()=>sizes(smallHearts,'983','953'),
    '這套假設只描述 CO 怎麼先打。接著要另外給他一套面對過牌加注的打法。','%','raise'),
    step('CO 只推兩對以上，紅心 QT 多的卡順夠不夠？',[
      '983 上，CO 的 98s 翻前約 92% 平跟，三組還能拿到的花色留下 2.76 組。加上約八組暗三條，你的紅心 AK 面對這批牌只剩約 27%。改拿紅心 QT，補 J 可以反超，權益變成約 37%。',
      '你加到 8bb，他推滿 37.7bb。你要補 29.7bb 分 82.5bb，需要 36%。紅心 AK 棄牌，紅心 QT 則能跟。953 沒有 95、93、53 平跟的兩對，QT 又沒了卡順，兩手都只剩兩成多。'
    ],'UTG 加到 8bb，CO 只拿兩對以上推，兩手聽花對照跟注門檻',()=>[
      ...bothDraws((b,h)=>equity(smallHearts,'CO',b,h,r=>r.category>=2)),
      ['跟注門檻',shovePrice(smallHearts,8)]
    ],
    '在 983 上你拿紅心 QT，CO 拿 9🔷8🔷，單看這兩手還有約 45% 權益。換成 3♠️3☘️，就只剩約 35%。'),
    step('遇到全下要棄牌，整個加注卻沒有比較差',[
      '固定在 983。面對你加到 8bb，CO 除了兩對以上全下，頂對、超對、聽花和能等兩種點數成順的牌都跟，其他棄牌。只要有人跟注就直接攤牌。',
      '兩種聽花都能讓對方棄掉約 52%，也都約有 13% 遇到全下。紅心 AK 遇到跟注有約 55% 權益，紅心 QT 約 53%。這部分是 AK 略好。遇到全下，QT 卻能靠跟注比當場棄牌多拿約 1.20bb。'
    ],'以面對 2.3bb 棄牌為零，兩手牌過牌跟注、過牌加注各賺多少？',
    ()=>flushHands.flatMap((h,i)=>{
      const x=checkRaise(smallBoards[0],h),label=i?'QT ':'AK ';
      return [[label+'跟 2.3',x.flat],[label+'加到 8',x.raise]];
    }),
    '加注後的兩個結果只差約 0.001bb，不值得排高低。相對只跟，AK 多賺約 1.65bb，QT 則約 1.26bb。','bb'),
    step('把半詐唬也放進全下，先看你讓對方剩下哪些紅心',[
      '現在讓 CO 拿兩張紅心就推。你拿 A❤️K❤️，983 上他剩下的聽花只有 QJ、QT、JT、76 和 65，各有一種花色，還得乘上平跟的比例。合計約 2.86 組。',
      '你換成 Q❤️T❤️，對方能有 A❤️J❤️、K❤️J❤️，還有一批 A 高聽花，合計約 5.75 組。對這些雙紅心，你只分到約 32%。除了 A❤️3❤️ 已有底對，這批聽花都還沒成對，對你卻比原來兩對以上更難打。'
    ],'扣掉 UTG 兩張紅心後，CO 有幾組聽花能拿來推？',
    ()=>bothDraws((b,h)=>count(range(smallHearts,'CO',b,h),hearts)),
    '983 上你拿紅心 AK，CO 的 QJ、QT、JT 都還有聽順。改成 953，這三手都沒有立即成順的機會。',' 組'),
    step('兩張牌面，只有一次夠跟',[
      '983 上紅心 QT 從約 37% 掉到 35.53%，剛好跌破門檻。紅心 AK 從約 27% 升到 35.10%，仍差一點。',
      '到了 953，你拿紅心 AK，CO 有約 3.97 組雙紅心。對這批你有約 79% 權益。把暗三條加回來，合計還有約 43%。這次，才是最大的同花聽牌能跟、較小的要棄。'
    ],'若 CO 連兩張紅心都全下，對照同一條 36% 門檻',
    ()=>bothDraws((b,h)=>checkRaise(b,h,true).jamEq),
    '兩張牌面 CO 都常打小注。遇到全下該跟哪一手，得先看他能有多少組紅心，又能不能同時聽順。'),
    river(['UTG','CO'],'9h8h3d2d','QhTh',['AhJh','Ah5h','9d8d','3s3c'],'Jd',
      '回到 983，對手拿紅心 A，哪張 J 還能讓你贏？',[
        '對手拿 A❤️5❤️。河牌三張非紅心的 J、三張 Q、三張 T，加上 J❤️，四十四張裡有十張能贏。雖然他補到 A 高同花，J❤️ 卻讓你用 8 到 Q 做成同花順。',
        '對手拿 A❤️J❤️，最後那一張不在牌堆裡，你還能靠剩下九張反超。再讓他拿 9🔷8🔷，試試河牌 J🔷。'
      ],'對 9🔷8🔷，J🔷 讓你成順，卻讓他做成同花。換到同樣是兩對的 9♠️8♠️，這張 J 就能贏。')
  ],
  rule:'983 過牌加注，紅心 QT 比 AK 更能跟只推強牌的對手。看到對方拿聽花也推，先查這些聽花會不會壓住你。即使對手加進來的是半詐唬，你也可能得從跟注改成棄牌。',
  transfer:'固定 9❤️8❤️3🔷2🔷。CO 拿 3♠️3☘️，你拿 Q❤️T❤️。九張紅心和三張非紅心的 J，有哪兩張要刪？',
  resolution:'3❤️ 讓他做成四條，2❤️ 讓他做成 3 滿 2。其餘七張紅心都能贏，再加三張非紅心的 J，合計十張。'
});

const twoHigh=spot(60,'UTG','CO','broad','oop','matched');
const aceKingNine='AhKd9c';
const guts=['QsJs','JsTs'];
function bluffCost(hero,keepDraws){
  return raiseNow(twoHigh,'UTG',aceKingNine,hero,2.3,8,r=>{
    if(r.category>=2)return 'jam';
    if(r.category===1&&/[AK]/.test(r.hand))return 'call';
    return keepDraws&&rankDraws(aceKingNine,r.hand).next.length?'call':'fold';
  },()=>true);
}
export const priceOfGutshots=lesson('price-of-gutshots',twoHigh,'JTs','QJo',['卡順','詐唬加注','阻擋牌'],{
  lead:{board:aceKingNine,hero:'CO'},holding:guts[1],
  title:'AK9 拿 JT 和 QJ 都聽卡順，詐唬加到 8bb，為什麼 JT 更需要對手棄掉聽牌？',
  intro:'60bb，UTG 開到 2.3bb，只有你在 CO 拿 J♠️T♠️ 平跟。翻牌 A❤️K🔷9☘️，底池 7.1bb。UTG 打 2.3bb。你沒有一對，也沒有後門花，卻能用一張 Q 做成最大順。',
  question:'如果你想加到 8bb，會先拿 J♠️T♠️ 還是 Q♠️J♠️？兩手都能靠一張牌成順，都很難打贏對方的頂對。除了頂對以外，還應該先想好他會拿哪些牌跟？',
  feedback:'假設 UTG 能拿 Q☘️T☘️ 跟到轉牌。你拿 JT 跟拿 QJ，哪一手比較可能不靠成順也能贏他？',
  sections:[
    step('先看 UTG 會拿多少牌打這一注',[
      'UTG 在兩張高牌的翻牌平均打約 67%。固定 A❤️K🔷，第三張換成 2☘️，翻出 A❤️K🔷2☘️，他打約 60%。第三張是 9☘️，卻打到約 97%。',
      '這三十幾次多出來的下注，幾乎全是小注。UTG 若過牌，CO 在兩次都有約 32% 會打。可是在 AK9，每發一百次只有約三次輪到 CO 決定要不要先打，真的先打的只有約一次。'
    ],'UTG 在 AK9 和 AK2 的小注及超過四成底池的下注',
    ()=>sizes(twoHigh,'AK9','AK2'),
    '在 AK9 面對 2.3bb，先讓 UTG 整段開池牌都這樣打。這會保留他手上所有的 QJ、QT 和 JT。','%','raise'),
    step('另一家也會有不同花的 QJ 嗎？',[
      '你在 CO 拿 QJs 約 67% 平跟，JTs 約 92%，不同花的 QJ 和 JT 卻都不平跟。UTG 拿 QJo 約 24% 開池，JTo 約 5%，同花的都開。',
      '強牌也不一樣。UTG 拿 AA、KK 都開，CO 卻都加到 7.5bb。AK9 上兩家都還能有 A9s、K9s 和 99，換成 AK2 卻沒有 A2s、K2s。再看 22，UTG 只開約兩成，CO 全跟。'
    ],'還沒扣掉你拿的兩張牌，兩對以上各占開池和跟注的多少？',
    ()=>shares(twoHigh,r=>r.category>=2),
    'AK9 兩邊都有 99，不代表 UTG 每拿一次兩對以上，CO 也一樣常拿到。接下來先讓強牌全部用同一種方式回應你的加注。'),
    step('打掉卡順和打不掉卡順，相差多少？',[
      '你加到 8bb。假設 UTG 兩對以上會再推，拿到一對 A、一對 K 就跟，其餘棄牌。你兩種卡順遇到全下都不夠跟。翻牌只要有人跟注，兩邊就一路過到攤牌。',
      '先用棄牌當零。拿 QJ，只跟 2.3bb 多賺約 0.97bb，加注多賺約 1.10bb。拿 JT，只跟多賺約 0.59bb，加注卻多賺約 1.06bb。兩手加注的結果差不多，但 JT 從只跟改成加注明顯多賺一些。',
      '讓 UTG 連卡順也跟。QJ 的加注結果降到約 0.94bb，和只跟差約 0.03bb。JT 加注卻只剩約 0.21bb，跟注比加注多賺約 0.38bb。'
    ],'黑桃 QJ、JT 面對 2.3bb，自己跟注或加到 8bb，各比棄牌多賺多少？',
    ()=>guts.flatMap((h,i)=>{
      const label=i?'JT ':'QJ ',x=bluffCost(h,false);
      return [[label+'只跟',x.flat],[label+'加，卡順棄',x.raise],[label+'加，卡順跟',bluffCost(h,true).raise]];
    }),
    '兩手都加到 8bb，對手因為留下卡順而少棄牌，分別少了約 7.05% 和 7.32%。結果的差距不能只看他棄多少。','bb'),
    step('CO 拿 JT，UTG 還剩幾組 QJ？',[
      '扣掉黑桃 J，對方還有三組 QJs 和九組 QJo。不同花的只開 24.4%，留下 2.196 組，共 5.196 組。另有三組 QTs 和約 3.28 組 JT。',
      '你的 JT 碰到 QJ 或 QT 都只有約 16% 權益。成順要的 Q 已經被對方拿走一張，兩邊都沒中對、也沒成順的時候，常輸給他的 Q 踢腳。',
      '你換成 QJ，對方也拿 QJ 的組合少了一些。碰到 QT 卻已經靠 J 領先，遇到 JT 也有約八成權益。這次他把卡順拿來跟，加注的損失小得多。'
    ],'固定 CO 兩張黑桃，對 UTG 三種卡順各有多少攤牌權益？',
    ()=>guts.flatMap((h,i)=>['QJ','QT','JT'].map(k=>[
      (i?'JT':'QJ')+' 對 '+k,equity(twoHigh,'UTG',aceKingNine,h,r=>r.hand.startsWith(k))
    ])),
    '同點數的兩格都不到 50%。UTG 仍可能拿到帶後門花的同花牌，你拿的黑桃卻沒有後門花。'),
    river(['CO','UTG'],'AhKd9c2d',guts[1],['QdJd','QdTd','JdTd'],'Tc',
      '轉牌 2🔷，河牌 T☘️ 是誰的好牌？',[
        'UTG 拿 Q🔷J🔷，T☘️ 讓你做成一對，卻讓他用 T 補成最大順。換成 Q🔷T🔷，河牌 T☘️ 讓兩家都有一對 T，這次你輸 Q 踢腳。',
        '你只剩三張 Q 能贏這兩手牌。若對方和你都是 JT，現在才有機會平分，但還要躲掉九張方塊。'
      ],'兩手牌點數相同，不見得有一半權益。對 J🔷T🔷，四十四張裡只有三十五張能平分。')
  ],
  rule:'AK9 想拿 JT 詐唬加注，先問能否打掉 QJ、QT。若對方連這些領先你的卡順都跟，兩手只差一級的卡順裡，JT 放棄只跟的代價反而更高。',
  transfer:'回到 A❤️K🔷9☘️2🔷。對手固定拿 Q🔷T🔷，河牌 T☘️。你若改拿 Q♠️J♠️，還會輸給對手的一對 T 嗎？',
  resolution:'你改用 A、K、Q、J、T 做出順子。河牌 T☘️ 本來只會讓你的 JT 中對輸踢腳，換成 QJ 正好變成你想等的那張。'
});

const lowRun=spot(100,'UTG','CO','run','ip','matched');
const lowFlops=['6h5d4c','7c6h5d'];
const overpairs=['AsAc','KsKc'];
const takesStab=(r,b,ace)=>r.category>=1||(ace&&r.hand.includes('A'))||rankDraws(b,r.hand).next.length>0;
const continues=(r,b)=>{
  const kind=rankDraws(b,r.hand);
  return r.category>=2||kind.made==='超對'||kind.next.length>=2;
};
const bigCheck=(h,to,b=lowFlops[0],ace=true)=>raiseNow(lowRun,'CO',b,h,2.3,to,
  r=>continues(r,b)?'call':'fold',r=>takesStab(r,b,ace));

export const twoBaselines=lesson('two-baselines',lowRun,'AQo','KK',['超對','過牌加注','保護'],{
  lead:{board:lowFlops[0],hero:'UTG'},holding:overpairs[1],
  title:'654 過牌加到 20bb，AA 賺得比較多，怎麼從跟注改成加注卻是 KK 更划算？',
  intro:'100bb，你在 UTG 拿 K♠️K☘️ 開到 2.3bb。只有 CO 平跟。翻牌 6❤️5🔷4☘️，底池 7.1bb，你過牌，對手打 2.3bb。你想讓更小的超對跟注，也希望他拿著一張 A 時別再看下一張牌。',
  question:'現在把 K♠️K☘️ 換成 A♠️A☘️。假設你拿 AA 加注賺得比較多，是否就能推論你應該更常拿 AA 加注？',
  feedback:'你可以先選擇只跟。請把 AA 和 KK 各自從只跟改成加注，再算哪一手因此多賺得比較多。對手拿 A❤️Q❤️，先想哪一手讓他看轉牌的代價比較大。',
  sections:[
    step('兩次都很容易等到 CO 打小注',[
      'UTG 在 654 約 0.05% 先打。把 4☘️ 換成 7☘️，變成 7☘️6❤️5🔷，UTG 也只有約 0.48% 先打。每次你在翻牌過牌，都會給 CO 一次試著拿走底池的機會。',
      '三連面過到 CO，他平均約 46% 下注。這兩張卻都超過七成。654 光是小注就打了約 77%。你拿超對，先過牌有機會讓他自己把沒中的高牌拿來下注。'
    ],'過到 CO，654 和 765 各有多少牌打小注和較大的注？',
    ()=>sizes(lowRun,'654','765'),
    '先拿 654 練習。假設 CO 一對以上、有 A 或聽順就打 2.3bb，還沒扣你手裡的牌，有約 75% 符合。','%','raise'),
    step('先數一遍你想讓他棄的 A 高',[
      '面對你的過牌加注，假設 CO 拿兩對以上、超對和能聽兩種點數成順的牌都跟，其餘棄牌。沒有再加注，只要有人跟注就攤牌。這麼跟，A7s、A3s 能留下來，AQo 卻得棄牌。',
      'CO 拿 AQo 翻前有 77% 平跟。你拿 AA，外面剩兩張 A，各能配三張不同花的 Q。你拿 KK 卻能留給他全部十二組 AQo。換成 AJo 也有相同效果。'
    ],'UTG 拿 AA 或 KK，CO 先打再棄的有幾組？其中多少組是沒中對的 A 高？',
    ()=>overpairs.flatMap((h,i)=>{
      const b=lowFlops[0],x=range(lowRun,'CO',b,h),name=i?'KK ':'AA ';
      const folds=r=>takesStab(r,b,true)&&!continues(r,b);
      return [[name+'棄掉 A 高',count(x,r=>folds(r)&&r.category===0&&r.hand.includes('A'))],
        [name+'所有棄牌',count(x,folds)]];
    }),
    '你拿 AA，對手棄掉的 A 高約十八組，KK 卻超過三十二組。每一手的兩列是部分和全體，不能相加。',' 組'),
    step('試著先加到 11bb，看誰比較需要他棄牌',[
      '你只跟，底池會有 11.7bb。改成加注，他棄牌就放棄自己在這 11.7bb 裡原本有的份額。AA 打掉的牌發到底平均還能拿約 14%，KK 打掉的牌卻能拿約 20%。',
      '再乘上棄牌率。AA 約有 42% 打掉對手，從這部分多賺約 0.68bb。KK 約有一半能打掉對手，多賺約 1.17bb。當然，兩手也都從跟注賺錢，因為他肯帶著較小的超對和聽順繼續。'
    ],'654 過牌加到 11bb，CO 棄牌的比例和 UTG 被跟時的權益',
    ()=>overpairs.flatMap((h,i)=>{
      const name=i?'KK ':'AA ',x=bigCheck(h,11);
      return [[name+'對手棄牌',x.fold],[name+'被跟權益',x.callEq]];
    }),
    'KK 被跟時權益少約 1%，也比較少被跟。你若加得非常大，這兩點加起來就有差。','%',['fold',null,'fold',null]),
    step('兩手都加到 20bb，有兩種比較',[
      '先不動 CO 的跟注條件，只把加注多加 9bb。AA 被跟時有約 57% 權益，這 9bb 和對方多跟的 9bb 合起來，你平均拿約 10.26bb，多賺約 1.26bb。再乘被跟率約 58%，整體多賺約 0.73bb。',
      'KK 同樣從 11bb 加到 20bb，卻只多賺約 0.53bb。所以兩手都加到 20bb，AA 約賺 7.92bb，略高於 KK 的 7.86bb。',
      '再跟兩手各自只跟 2.3bb 相比。AA 從 5.79bb 上升，KK 從 5.64bb 上升。這次加注替 AA 多賺約 2.12bb，卻替 KK 多賺約 2.22bb。'
    ],'654 拿超對，面對 2.3bb，以棄牌為零，各個選項值多少？',
    ()=>overpairs.flatMap((h,i)=>{
      const name=i?'KK ':'AA ',x=bigCheck(h,11);
      return [[name+'只跟',x.flat],[name+'加到 11',x.raise],[name+'加到 20',bigCheck(h,20).raise]];
    }),
    '這裡假設對手肯照原來的牌跟 20bb。真要選尺寸，先確認他會不會把原本願意跟的 TT、JJ 或聽順棄掉。','bb'),
    step('如果 AQ 這些高牌根本不打呢？',[
      '把對方第一注的條件改成只有一對以上或聽順才打。你在 654 過牌加到 11bb，KK 原本能打掉的大量 A 高已經 check back。加注的結果變成 AA 約 6.68bb，KK 約 6.56bb。',
      '再把 A 高放回去，改看 765。這次聽兩個點數的牌換成 88、A8s 和 A4s 等。你一樣加到 11bb，KK 約 7.19bb，仍比 AA 多約 0.18bb。'
    ],'加到 11bb，654 只打一對以上或聽順，765 連 A 高也打',
    ()=>lowFlops.flatMap((b,i)=>overpairs.map((h,j)=>[
      (i?'765 ':'654 ')+(j?'KK':'AA'),bigCheck(h,11,b,!!i).raise
    ])),
    '第一個改動檢查對手有沒有拿 A 高下注。第二個改動檢查翻牌換一張，原先 KK 的好處還在不在。','bb'),
    river(['UTG','CO'],lowFlops[0]+'2h',overpairs[1],['AhQh','AdQd'],'3h',
      '如果你只跟，轉牌 2❤️ 給了對手什麼？',[
        'CO 拿 A❤️Q❤️，原來只有兩張高牌和後門花。現在有九張紅心和三張 A 可以獨贏。再來一張非紅心的 3，桌面連成 2 到 6 的順子，兩家平分。',
        '換成 A🔷Q🔷，轉牌同樣沒有中到對子。這次河牌 3❤️ 也能平分，剩下可以獨贏的只有三張 A。',
        '同樣是 6❤️5🔷4☘️2❤️ 對 A❤️Q❤️，改拿 A♠️A☘️，河牌 A🔷 會讓你中暗三條。對手剩九張紅心能贏，三張非紅心的 3 可以平分，AA 有約 76% equity。換成 KK，那三張 A 都會讓對手反超，剩下約 69%。'
      ],'過牌加注能把兩種 AQ 一起打掉。若選擇只跟，轉牌給他聽花的代價，光看手上兩張 A 或兩張 K 會算不出來。')
  ],
  rule:'判斷 AA、KK 哪一手更值得從跟注改成加注，各自先扣掉只跟的 EV。654 拿 KK，讓對方棄掉有機會反超你的 A 高，比拿 AA 更有用。',
  transfer:'回到 6❤️5🔷4☘️2❤️，對手有 A❤️Q❤️。你拿 A♠️A☘️，河牌 A🔷 仍算對方能贏的一張嗎？',
  resolution:'這次是你做成暗三條。他仍能靠九張紅心贏和三張非紅心的 3 平分，你的權益約 76%。換成 KK，另外三張 A 就得讓給他，權益只剩約 69%。'
});
