import {sizes,range,count,equity,round,shares,firstBets} from './short-report-study.js';
import {spot,lesson,step,river,shovePrice,lastBet} from './ring-single-study.js';
import {secondShot} from './ring-single-barrel.js';
import {raiseNow} from './ring-single-raise.js';
import {showdownRates} from '../../runout.js';

const connected=spot(35,'UTG+1','HJ','run','oop','matched');
const consecutive=[
  ['T98','Th9d8c','JsJd','Qs','7s'],
  ['JT9','JcTh9d','QsQd','Ks','8s']
];
const again=(b,h)=>secondShot(connected,'HJ',b,h,8,r=>r.category>=2,24.8,()=>true);
function byStrength(measure){
  return consecutive.flatMap(([name,b,h])=>[2,3,4].map((k,i)=>[
    name+' '+['兩對','暗三條','順子'][i],measure(b,h,r=>r.category===k)
  ]));
}

export const tenGoodTurns=lesson('ten-good-turns',connected,'KQo','JJ',['超對兼雙頭順','面對加注','第二槍'],{
  lead:{board:consecutive[0][1]},holding:consecutive[0][2],
  title:'T98 拿 JJ，JT9 拿 QQ，都有十張轉牌能繼續，為什麼只有一手能跟翻牌？',
  intro:'35bb，UTG 棄牌，你在 UTG+1 拿 J♠️J🔷 開到 2.2bb。LJ 棄牌，HJ 平跟，其餘都棄。翻牌 T❤️9🔷8☘️，底池 6.9bb。你打 2.3bb，HJ 加到 8bb。',
  question:'如果公牌和底牌都大一點，換成 J☘️T❤️9🔷 拿 Q♠️Q🔷，一樣是超對兼雙頭順，一樣再補 5.7bb，決定也會一樣嗎？',
  feedback:'面對順子、暗三條或兩對，兩手超對各自能分到的底池比例都很接近。先猜猜最不想遇到的那一類，在哪張翻牌更常見。',
  sections:[
    step('兩次先打 2.3bb，本來就不是一樣常見',[
      'UTG+1 在三連面平均打約 26%。T98 卻打到 66%，其中小注約占整體 52%。JT9 反而幾乎全過牌，小注只占約 2%。',
      '以下把兩次都固定成先打 2.3bb。再讓 HJ 把翻前平跟進來、現在翻到兩對以上的牌都加到 8bb，其他牌不加注。這樣才能單看換掉這幾張牌，會不會改變你遇到加注的決定。'
    ],'T98 和 JT9，UTG+1 有多常先打小注、大注？',()=>sizes(connected,'T98','JT9'),
    '特別是 JT9，報表沒有告訴你這 2% 裡有沒有你的 QQ。先別用接下來算出的跟注結果反推翻牌該不該先打。','%','raise'),
    step('少掉的十二組不同花牌',[
      'T98 上，HJ 能做順子的只有 QJ。QJo 十二組翻前全棄，QJs 只拿 89.5% 平跟。再扣掉 J♠️ 和 J🔷，只有兩手同花能留下，合計 1.79 組。',
      'JT9 上 HJ 一樣只能做最大順，卻是用 KQ。KQs 全跟，KQo 有 64.5% 平跟。扣掉 Q♠️、Q🔷 後，兩組同花和六組不同花按比例相加，留下 5.87 組。'
    ],'UTG+1 拿指定的 JJ 或 QQ，HJ 有幾組會加到 8bb？',
    ()=>byStrength((b,h,f)=>count(range(connected,'HJ',b,h),f)),
    '兩次都擋掉一半最大順，但順子在加注裡從約 17% 變成約 40%。想靠 8 張牌追順，先看你追上時贏不贏。',' 組'),
    step('對方已經有順子，你有幾張牌能反超？',[
      'T98 對 QJ，你等到 7 也只有 J 高順，他仍是 Q 高順。等到 Q，兩人都用 J 湊 Q 高順，很多時候只能平分。JT9 對 KQ，等 8 或 K 也有同樣的問題。',
      '現在把轉河都發完，遇到順子兩次都只有約 8% 權益。對暗三條各約 32%，對兩對則都接近 48%。'
    ],'JJ 在 T98、QQ 在 JT9，對 HJ 加注裡的三種成牌各有多少權益？',
    ()=>byStrength((b,h,f)=>equity(connected,'HJ',b,h,f)),
    '各類牌的數字看似都沒變，放回剛才的組數後，JJ 有約 32%，QQ 只剩約 27%。'),
    step('若是轉牌就得決定打不打光',[
      '假設 HJ 加到 8bb 被跟後，每張轉牌你都過牌，他都推剩下的 24.8bb。跟完底池 72.5bb，需要約 34%。JJ 等到 Q 或 7 成順、等到 J 成暗三條都能跟。QQ 等到 K、8 或 Q 也都能跟。',
      '都是十張。不同的是你等到較小那頭，JJ 轉 7♠️ 還有約 66%，QQ 轉 8♠️ 卻只剩約 50%。那幾組翻牌就成順的牌，這次一組都沒擋掉。'
    ],'轉牌成順後，UTG+1 面對全下，各有多少權益？',()=>[
      ...consecutive.flatMap(([name,b,h,high,low])=>{
        const x=again(b,h);
        return [high,low].map(c=>[name+' 轉 '+c[0]+'♠️',x.cards.find(d=>d.card===c).equity]);
      }),['跟注門檻',shovePrice(connected,8)]
    ],
    '等到較大一頭，例如 QQ 轉 K♠️，既能追到平分，還少碰到一部分原本拿 K♠️ 的 KQ。'),
    step('回到面對 8bb 的決定',[
      '翻牌你已經打 2.3bb，跟注後底池 22.9bb。假如能一路過到攤牌，補 5.7bb 的門檻約 25%，兩手都夠。現在加入轉牌的全下，沒法跟下去的牌就不能再免費看河牌。',
      '按每張轉牌實際能遇到的對手組合算，JJ 約有 21.5% 會跟第二槍，QQ 約 20.5%。兩手繼續的機會只差約 1%，繼續以後能分到多少卻不同。JJ 勉強多賺約 0.19bb，QQ 則虧約 1.61bb。'
    ],'跟 HJ 加到 8bb 這一注，比翻牌直接棄牌多賺多少？',
    ()=>consecutive.flatMap(([name,b,h])=>{
      const x=again(b,h);
      return [[name+' 不再打',round(x.once+2.3,3)],[name+' 轉牌推',round(x.twice+2.3,3)]];
    }),
    '這一注很吃對方願不願意拿兩對加注。若 HJ 只從暗三條開始加，T98 的 JJ 面對同樣的轉牌全下，連翻牌跟注也會虧約 0.56bb。','bb'),
    river(['UTG+1','HJ'],consecutive[1][1]+'8s',consecutive[1][2],['KhQh','JdJs','JsTs','Ts9s'],'Kc',
      'JT9 轉 8♠️，都成順了，怎麼只剩約 3%？',[
        '你拿 Q 高順，K❤️Q❤️ 拿 K 高順。三張 K 會讓你追到平分，其他全輸。四十四張裡只拿到相當於一張半的份額。',
        '改對 J🔷J♠️。現在你領先，還要躲十張讓他做葫蘆或四條的河牌。另兩張 Q 會讓桌上有順子，你們平分。算起來三十二張獨贏、兩張平分，剛好 75%。'
      ],'同一張 8♠️，對暗三條是你想等的牌，對手上有 KQ 的那批卻幫不上忙。')
  ],
  rule:'面對加注，別把雙頭順直接當成八張能贏。先扣掉對方翻前不會跟的順子，再把等到高端和低端時可能贏、輸、平分的情況各算一次。',
  transfer:'JT9 轉 8♠️，HJ 若拿 J♠️T♠️，哪些河牌能贏你的 QQ？',
  resolution:'只剩兩張 J 和兩張 T 能讓他做葫蘆。兩張 Q 仍然平分。另三十八張都歸你，因為桌上目前只有一張黑桃，河牌再來一張也不夠他成花。'
});

const highRed=spot(40,'UTG+1','HJ','mono','oop','matched');
const queens='QhJhTh',aces='AhJhTh';
const redPlays=[['QJT 98',queens,'9h8h'],['QJT A9',queens,'Ah9h'],['AJT 98',aces,'9h8h']];
function extraSet(hero,shoveSet){
  const play=r=>r.category>=2||r.combo.includes('h');
  return raiseNow(highRed,'UTG+1',queens,hero,2.3,8,r=>{
    if(r.category>=5||(shoveSet&&r.category===3))return 'jam';
    return play(r)?'call':'fold';
  },r=>play(r)||r.hand.includes('Q')||r.hand==='AA'||r.hand==='KK');
}

export const redBroadway=lesson('red-broadway',highRed,'98s','KQs',['同花面','同花順','加注拿價值'],{
  lead:{board:queens,hero:'HJ'},holding:'9h8h',
  title:'QJT 全紅心，手上是同花順，怎麼還比 A 高同花容易輸？',
  intro:'40bb，UTG+1 開到 2.3bb，LJ 棄牌，你在 HJ 拿 9❤️8❤️ 平跟。後面都棄，底池 7.1bb。翻出 Q❤️J❤️T❤️，UTG+1 打 2.3bb。你做出 Q 高同花順，決定加到 8bb。',
  question:'假設他只拿已經做好的同花或同花順推。你想拿現在的 9❤️8❤️，還是換成只做到 A 高同花的 A❤️9❤️？',
  feedback:'把手中兩張牌蓋住，先列出三種同花順。換回兩手底牌，各自劃掉你擋住的組合。再多問一句，對方還能拿什麼比較小的同花跟你打光？',
  sections:[
    step('QJT 上常看到的第一注，AJT 卻少很多',[
      'HJ 拿 98s 約有 31% 平跟，A9s 約有 42%。98s 跟注比棄牌少約 0.001bb，這麼小的差距可能來自收斂誤差。一旦跟進來，UTG+1 在同花面平均約有 30% 先打。QJT 上他打到 67%，小注就有約 49%。',
      '把 Q❤️ 換成 A❤️，翻牌變成 A❤️J❤️T❤️。UTG+1 只打約 16%。你拿 9❤️8❤️ 還有同花，但少了最上面那張 Q❤️，已經連不起來。'
    ],'UTG+1 在全紅心的 QJT 和 AJT，打小注、大注的比例差多少？',
    ()=>sizes(highRed,'QJT','AJT'),
    '在這兩張翻牌上，拿同花牌只是一種可能。翻前那些不同花的大牌，有多少現在做出順子？','%','raise'),
    step('同樣是最上面的順子，一邊留 AK，一邊留 KQ',[
      'QJT 的 AK，UTG+1 十六組全開。HJ 拿 AKs 全部加注，AKo 只平跟 36.8%，所以留下 4.416 組順子，連皇家同花順也沒有。',
      'AJT 改成 KQ。UTG+1 仍有十六組，HJ 卻是 KQs 全跟、KQo 平跟 62.6%，留下 11.512 組，其中包含 K❤️Q❤️。連其他同花一起算，順子以上的比例換成 HJ 較高。'
    ],'還沒看手牌，UTG+1 和 HJ 的順子以上各占多少？',()=>shares(highRed,r=>r.category>=4),
    '回到 QJT。你沒有皇家同花順，對方卻有 A❤️K❤️。這手就是判斷遇到全下會不會輸的起點。'),
    step('拿 A 高同花，三種同花順全擋住',[
      '你拿 9❤️8❤️，擋掉 K❤️9❤️ 和另一手 9❤️8❤️，卻沒擋到 A❤️K❤️。就算他只拿 A❤️7❤️，還能等 K❤️，反過來拿皇家同花順贏你。',
      '你拿 A❤️9❤️，A❤️ 擋住皇家同花順，9❤️ 另外擋住其餘兩種同花順。這一手也讓許多原本會推的小同花消失，像 A❤️7❤️、A❤️6❤️ 現在都拿不到。',
      '再看 AJT。你拿 9❤️8❤️，UTG+1 能用的雙紅心只剩 KQ、K7、K6、76。你目前只贏最後一手，偏偏 76s 翻前只開 16.8%。'
    ],'扣掉 HJ 的兩張紅心，UTG+1 還有幾組同花以上？',
    ()=>redPlays.map(([label,b,h])=>[label,count(range(highRed,'UTG+1',b,h),r=>r.category>=5)]),
    '在 QJT 改拿 A9，對方拿同花全下時你不會輸，對手能拿來全下的牌卻少了超過五組。',' 組'),
    step('把暗三條也放進他的全下',[
      '假設 UTG+1 打 2.3bb，你加到 8bb，他推滿 37.7bb。你要再補 29.7bb，打光共 82.5bb，需要 36%。先算只有同花以上會推，再讓他把九組暗三條也推進來。',
      'QJT 拿 98 同花順，你希望他連暗三條也推，因為就算做出四條也追不過你。改拿 A9，他的暗三條卻能反超你。兩手面對全下的權益高低對調了。',
      'AJT 拿 98 的落差最大。原本面對同花全下只有約 7%，完全跟不起。對方若連暗三條也推，權益升到約 52%，已經可以跟。'
    ],'HJ 拿兩張紅心，對方只用同花以上推或加進暗三條，跟注的權益和門檻',()=>[
      ...redPlays.flatMap(([label,b,h])=>[false,true].map(add=>[label+(add?' 加暗三條':' 同花起'),
        equity(highRed,'UTG+1',b,h,r=>r.category>=5||(add&&r.category===3))])),
      ['跟注門檻',shovePrice(highRed,8)]
    ],
    '這只算遇到全下以後。要衡量加注本身值多少，還得把他不推的時候算進來。'),
    step('QJT 上，想讓對方有更多牌打光',[
      '先讓 UTG+1 用兩對以上、頂對 Q、超對和所有帶紅心的牌打 2.3bb。你加到 8bb，兩對以上和帶紅心的牌都繼續，其他棄。只有同花以上全下，其餘繼續的牌只跟。再試一次把暗三條從跟注移到全下。',
      '遇到全下你都跟。只要有人跟注，就不再下注，發完剩下的牌。對手只拿同花以上推時，你拿 A9 雖然必跟必贏，他卻只有約 4% 會推。拿 98，你遇到全下仍有約 85% 權益，而且能遇到約 7%。'
    ],'QJT 面對 2.3bb，HJ 只跟或加到 8bb，各比棄牌多賺多少？',
    ()=>['9h8h','Ah9h'].flatMap((h,i)=>{
      const name=i?'A9 ':'98 ',x=extraSet(h,false);
      return [[name+'只跟',x.flat],[name+'同花推',x.raise],[name+'加暗三條推',extraSet(h,true).raise]];
    }),
    '若對方只用同花以上推，拿 98 加注比只跟多賺約 5.68bb，拿 A9 則多約 4.62bb。你若只看被推回來的那一刻，會漏掉讓小同花多放籌碼的機會。','bb'),
    river(['HJ','UTG+1'],aces+'2c','9h8h',['KhQh','Kh7h','Kh6h','7h6h'],'7c',
      'AJT 轉牌 2☘️，還能等哪一張同花順？',[
        '拿 9❤️8❤️，河牌來 7❤️ 或 Q❤️ 都有同花順。可惜遇到 K❤️7❤️，一張在他手上，另一張會讓他做皇家同花順，沒有一張能救你。',
        '改成 K❤️6❤️，7❤️ 終於有用。再換成 7❤️6❤️，你本來就領先，連最後一張河牌也不可能讓他反超。'
      ],'看起來能連兩頭，碰到 K❤️ 時就得先扣掉高的那頭。')
  ],
  rule:'你手裡有同花順，先找對方能做的更大同花順。拿 A 高同花，想想這張 A 同時擋掉哪些會跟你打光的小同花。這兩個答案，分別影響你被推時有多穩，和加注能多賺多少。',
  transfer:'回到 QJT，若你平跟進來的是 K❤️9❤️，對手拿 A❤️7❤️，轉河有可能讓他反超嗎？',
  resolution:'沒有。你已經拿 K 高同花順，他需要 K❤️ 才能做皇家同花順，這張牌就在你手上。HJ 拿 K9s 翻前有 43% 會平跟，確實有機會走到這裡。'
});

const tightCheck=spot(60,'UTG+1','HJ','gap2','ip','matched');
const bigAce='AhQdTc',aceQueen='AsQs';
const groups=[
  ['三種暗三條',['AA','QQ','TT']],
  ['換掉 TT',['AA','QQ','A9s']],
  ['再換掉 AA',['A8s','QQ','A9s']]
];
function aqBet(hands,bet=5,keep=()=>true){
  return lastBet(tightCheck,'UTG+1',bigAce,aceQueen,bet,keep,r=>hands.includes(r.hand)).gain;
}

export const nineChecks=lesson('nine-checks',tightCheck,'AQs','A9s',['過牌範圍','頂兩對','價值下注'],{
  lead:{board:bigAce},holding:aceQueen,
  title:'AQT 上對手只過牌約 5%，你的頂兩對能打 9bb 嗎？',
  intro:'60bb，UTG+1 開到 2.3bb，LJ 棄牌，你在 HJ 拿 A♠️Q♠️ 平跟，身後都棄。翻牌 A❤️Q🔷T☘️，底池 7.1bb。對手很少在這裡過牌，偏偏這次過了。',
  question:'如果你有兩位都只過牌約 5% 的對手，其中一位會在這裡慢打暗三條，另一位也會拿一些弱 A 過牌。你會向誰多打一點？',
  feedback:'別急著選尺寸。先問這一手 AQ 已經拿掉對方幾組暗三條，再看過牌以後，有幾組比你差的頂對還願意跟。',
  sections:[
    step('一百次 AQT，HJ 約有一次先打',[
      'HJ 拿 AQs 翻前全跟。到雙缺口面，對方過牌以後 HJ 平均打約 48%，AQT 卻只打 22%。更少見的是，UTG+1 只有約 4.68% 會過牌。這兩個比例相乘，每發一百次 AQT，HJ 平均只打出約一次第一注。',
      '把 A❤️ 換成 8❤️，翻成 Q🔷T☘️8❤️。UTG+1 約有 43% 過牌，HJ 在這些機會裡又打到約 37%，每百次約能先打十六次。'
    ],'每發一百次 AQT 或 QT8，兩家各有幾次先打？',()=>firstBets(tightCheck),
    '回到 AQT。難得過牌到你，HJ 的整體權益只有約 43%。拿到頂兩對以後，得把你手上的 A♠️ 和 Q♠️ 另算。',' 次','raise'),
    step('AQT 有十六組最大順，怎麼還可能擔心三條？',[
      'UTG+1 拿 KJs 和 KJo 都全開，十六組順子一組不少。HJ 拿 KJs 平跟 80%，KJo 卻只平跟 1%，合計只有 3.32 組。QT8 換成 J9 做順，UTG+1 拿不同花 J9 一律棄牌，四組 J9s 反而不如 HJ 的 2.82 組來得集中。',
      '你手上的 AQ 連一組 KJ 都沒擋住。不過對方翻牌若把順子全打了，過牌就遇不到 KJ。下面先固定對方有順子一律下注，看看光是暗三條放在哪裡，能有多大差別。'
    ],'還沒過牌，最大順占 UTG+1 和 HJ 各自翻前範圍多少？',()=>shares(tightCheck,r=>r.category===4),
    '這兩張牌面兩家都只能做最大順。練習裡不讓順子過牌，是為了單獨看暗三條，報表本身沒有給你這個答案。'),
    step('三種不同的九組過牌',[
      '先不看自己的牌。AQT 上 UTG+1 約剩 208 組開池牌。AA、QQ、TT 各三組，全部拿來過牌，其他下注，過牌率約 4.32%。把 TT 換成三組 A9s，再把 AA 換成三組 A8s，兩次都是九組。這三種假設的頻率都很接近報表。',
      '現在拿起 A♠️Q♠️。AA 只剩 A🔷A☘️，QQ 只剩 Q❤️Q☘️，TT 三組都在。第一種過牌剩五組。換掉 TT 後，A9s 又被你拿掉一組，只剩四組過牌。最後把一組 AA 換成兩組 A8s，又回到五組。'
    ],'UTG+1 過牌的三種假設，扣掉公牌之後，看不看 HJ 的 AQ 各剩幾組？',
    ()=>groups.flatMap(([name,hands])=>['',aceQueen].map(h=>[name+(h?' 扣 AQ':' 原本'),
      count(range(tightCheck,'UTG+1',bigAce,h),r=>hands.includes(r.hand))])),
    '第一種和最後一種，連扣完底牌的過牌率都一樣，約 2.91%。你面前的五組牌，卻從五組暗三條變成一組暗三條、四組頂對。',' 組'),
    step('同樣五組，頂兩對可以只剩一成多，也能有七成多',[
      '面對全是暗三條的過牌，最大麻煩是 A🔷A☘️，所有的 A 都已經在桌上或手上，再來一張 Q 也還贏不了他。三組 TT 雖然也贏你，但你至少還能等 A 或 Q 做更大的葫蘆。',
      '先換掉這三組 TT，兩組 A9s 和兩組暗三條剛好一半一半，權益接近 49%。再把 AA 拿走，換成兩組 A8s，權益超過 76%。'
    ],'拿 A♠️Q♠️ 遇到這三種過牌，直接發完轉河能分多少？',
    ()=>groups.map(([name,hands])=>[name,equity(tightCheck,'UTG+1',bigAce,aceQueen,r=>hands.includes(r.hand))]),
    '後兩種差在他把 AA 留著慢打，還是改留 A8s。過牌以後要讓 A9、A8 跟到多大，現在才開始重要。'),
    step('如果 9bb 連 A8 也願意跟',[
      '假設打 5bb，這些過牌全跟，不加注也不再下注，和兩人過牌發完轉河相比。全是暗三條的過牌會讓你多虧約 3.73bb。換掉 TT 還是微虧，再換掉 AA 就能多賺約 2.61bb。',
      '固定最後那五組。改打 9bb，五組都跟能多賺約 4.71bb。如果只有 A9 和 QQ 跟，被跟時你還有約 65% 權益，卻只多賺約 1.83bb，已經不如打 5bb。',
      '要是連 A9 也棄，只有 QQ 會跟。你讓四組頂對放掉原本約 7% 的權益，還是補不回被 QQ 跟的損失。'
    ],'三種過牌都跟 5bb，最後一種再試打 9bb，各比過牌多賺多少？',()=>[
      ...groups.map(([name,hands])=>[name+' 5bb',aqBet(hands)]),
      ['9bb 全跟',aqBet(groups[2][1],9)],
      ['9bb 少 A8',aqBet(groups[2][1],9,r=>r.hand!=='A8s')],
      ['9bb 只跟 QQ',aqBet(groups[2][1],9,r=>r.hand==='QQ')]
    ],
    '你知道他有弱 A 會過牌，還得再多觀察一次，他拿這手會跟多大。','bb'),
    river(['HJ','UTG+1'],bigAce+'2d',aceQueen,['AdAc','QhQc','TsTd','Ad9d','Ac9c'],'8d',
      '轉牌 2🔷，兩組 A9 突然不一樣了',[
        'A🔷9🔷 有九張方塊可以做同花。A☘️9☘️ 就算河牌再來梅花也湊不到五張，補一張 9 又只做到比較小的兩對，沒有辦法反超。',
        '反過來看你怕的三種暗三條。對 TT 還有兩張 A、兩張 Q。對 QQ 只剩兩張 A。面對 AA，連這兩張 A 都已經在他手上。'
      ],'對手願意拿 A9 跟注，在翻牌替你帶來價值。等到 2🔷 上桌，你得再看看這一組 A9 到底是哪種花色。')
  ],
  rule:'對手過牌很少，你又有兩對，先列出幾組他可能刻意留下的強牌，再列出哪些頂對既會過牌又肯跟。兩邊都扣掉你的底牌，才知道能不能多打一注。',
  transfer:'回到 AQT。若對手只拿 A🔷A☘️ 過牌，你的 A♠️Q♠️ 是不是已經完全沒機會？',
  resolution:'還沒有。後面兩張剛好是 Q❤️ 和 Q☘️，你有四條。也可能發 K 和 J 讓桌上成順平分。到了 2🔷 那張轉牌，這兩種機會才一起消失。'
});

const deepStraight=spot(100,'UTG+1','HJ','run','oop','matched');
const broadway='KhQdJc',secondHeart=broadway+'2h';
const tens=[['黑桃 T','AsTs'],['梅花 T','AsTc'],['紅心 T','AsTh']];
const equalStraight=r=>r.hand==='ATs';
function tenNineRisk(){
  const rows=range(deepStraight,'HJ',secondHeart,'AsTc').filter(r=>equalStraight(r)||r.hand==='T9s');
  const rates=showdownRates(secondHeart,'AsTc',rows.map(r=>r.combo));
  return [0,.005,.01,.05].map(fraction=>{
    let total=0,won=0;
    for(const [i,r] of rows.entries()){
      const weight=r.weight*(equalStraight(r)?1:fraction);
      total+=weight;
      won+=weight*rates[i];
    }
    return ['T9s 推 '+fraction*100+'%',round(202.5*won/total-92.7,3)];
  });
}

export const oneFewerChop=lesson('one-fewer-chop',deepStraight,'ATs','ATo',['最大順','平分底池','超池全下'],{
  lead:{board:broadway},holding:'AsTc',
  title:'KQJ 拿最大順，擋掉一組同樣的 AT，怎麼反而跟不起全下？',
  intro:'100bb，UTG+1 的你拿 A♠️T☘️ 開到 2.3bb。只有 HJ 平跟。翻牌 K❤️Q🔷J☘️，底池 7.1bb。你打 5bb，他跟。轉牌 2❤️，你過牌，他往 17.1bb 裡推了 92.7bb。',
  question:'先試一個極端的假設。對方翻牌拿到 AT 都跟，轉牌只有 AT 會這樣推。你現在還拿著最大順。跟他平分底池，應該總比棄牌好吧？',
  feedback:'先數一數對手有幾組 AT 會平跟進來。每一組你都能保證平分嗎？再試著把 T☘️ 換成 T♠️，看看多出來的那一組能幫你多少。',
  sections:[
    step('這一把先打 5bb 有多少見？',[
      'UTG+1 在三連面平均只打約 19%，KQJ 卻有 84% 會先打。多半是小注，超過四成底池的只有約 5%。把 K❤️ 換成 T❤️，翻牌 Q🔷J☘️T❤️，UTG+1 連小注也打不到三成。',
      '所以這裡先打大注，跟著轉牌又遇到五倍多底池的全下，刻意挑了不常碰到的情況。要看的就是只差一張花色，價格夠不夠。'
    ],'UTG+1 在 KQJ 和 QJT 上各有多少牌打小注、大注？',()=>sizes(deepStraight,'KQJ','QJT'),
    '再看翻前。你拿 ATo 有九成開池，HJ 拿 ATo 面對你開池卻是全棄。','%','raise'),
    step('同樣翻到最大順，怎麼會幾乎只在一邊？',[
      'KQJ 的 AT，UTG+1 有四組同花和約 10.8 組不同花。HJ 拿 ATs 只有 32% 平跟，其餘翻前加注，合計只剩 1.28 組可以當最大順。',
      'QJT 則要 AK。UTG+1 十六組全開。HJ 拿 AKs 全部加注，卻會把十二組 AKo 的 54% 拿來平跟，還有 6.48 組。'
    ],'扣掉公牌，最大順占兩家各自翻前範圍多少？',()=>shares(deepStraight,(r,b)=>r.hand.startsWith(b===broadway?'AT':'AK')),
    '你在 KQJ 遇到另一手 AT，一定是同花。轉牌再來一張紅心，有人不只在等平分。'),
    step('A♠️ 不動，輪流拿三張不同的 T',[
      '拿 T♠️，HJ 不能拿黑桃 AT，卻還有紅心、方塊、梅花。三手各有 32% 平跟，碰到一手 AT 時各占三分之一。轉牌 2❤️ 以後，A❤️T❤️ 多了九張河牌可以獨贏，另外兩手必定平分。',
      '拿 T☘️，你同時擋住黑桃和梅花 AT。現在只剩紅心跟方塊。對手拿到紅心的機會從三分之一變成一半。你若拿 T❤️，反過來是他兩手都只能平分。'
    ],'先固定 HJ 拿翻前平跟的 AT，UTG+1 拿 A♠️ 配三種 T，翻牌和轉牌各有多少權益？',
    ()=>tens.flatMap(([name,h])=>[broadway,secondHeart].map(b=>[name+(b===broadway?' 翻牌':' 轉牌'),
      equity(deepStraight,'HJ',b,h,equalStraight)])),
    '翻牌的三種 T 都只有約 47.73%。你沒有後門花，對手留下的每一手同花 AT 都有。轉牌確定是紅心，三手才分開。'),
    step('少掉一手保證平分的牌，跟注就差了三個多大盲',[
      '你拿 T☘️，遇到 A❤️T❤️ 時，四十四張河牌裡有九張輸，三十五張平分，權益約 39.77%。另一半遇到方塊 AT，權益正好一半。兩者平均只有 44.89%。',
      '你要跟 92.7bb，打光總共 202.5bb，需要約 45.78%。梅花 T 的跟注比棄牌少約 1.81bb。換成黑桃 T，權益約 46.59%，反而多賺約 1.65bb。'
    ],'轉牌 2❤️，HJ 只拿所有 AT 全下。三種 T 的權益，以及翻牌打不同金額後的跟注門檻',
    ()=>[
      ...tens.map(([name,h])=>[name,equity(deepStraight,'HJ',secondHeart,h,equalStraight)]),
      ['翻牌各放 5bb',shovePrice(deepStraight,5)],['翻牌各放 8bb',shovePrice(deepStraight,8)]
    ],
    '如果翻牌是你打 8bb，他也跟 8bb，轉牌全下只需跟 89.7bb。門檻降到約 44.3%，三種 T 都能跟。'),
    step('實戰最難相信的假設，是 T9 一次都不推',[
      '回到你拿 A♠️T☘️、翻牌打 5bb。HJ 拿 T9s 有 76% 平跟，三組沒被你擋掉的花色合計約 2.28 組。先讓他也用這些牌跟翻牌。現在只改轉牌，讓每一種花色都有一點機會全下。',
      '剛才兩種 AT 合計 0.64 組。T9s 即使只有 1% 推，也會多出 0.0228 組，約占全下的 3.4%。這些是你能獨贏的牌，已經足夠讓梅花 T 從虧轉賺。'
    ],'A♠️T☘️ 跟 92.7bb 比棄牌多賺多少？讓 HJ 逐步加進 T9s',tenNineRisk,
    '1% 是指他拿著 T9s 時有多常推。換算成所有全下裡有多少 T9s，還得看他翻前用哪些組合進來。','bb'),
    river(['UTG+1','HJ'],secondHeart,'AsTc',['AhTh','AdTd','Th9h','Td9d','Ts9s'],'6h',
      '河牌來 A，對方只有 T9 也能跟你平分',[
        '對 T🔷9🔷 或 T♠️9♠️，剩下三張 A 都讓他用手裡的 T 做最大順。其餘四十一張你都獨贏。',
        '對 T❤️9❤️，A❤️ 卻讓他做成同花。這次九張紅心讓他獨贏，另外兩張 A 平分，只剩三十三張你能獨贏。'
      ],'對方會拿小順推很重要，他願不願意拿沒有紅心的小順推也有差。')
  ],
  rule:'拿最大順遇到超池全下，先確認跟注的價格，再數有幾手保證平分、幾手能單方面追花。只有對手極少拿小順或更弱的牌推，才用得上這個棄牌的例外。',
  transfer:'仍然是翻牌打 5bb 的那一把。假如你拿 A♠️T❤️，確定 HJ 只拿 AT 推，跟注不可能獨贏，你能比棄牌多賺多少？',
  resolution:'多賺 8.55bb。打光後必定平分 202.5bb，你拿回 101.25bb。扣掉這一注的 92.7bb，剛好是轉牌下注前 17.1bb 底池的一半。'
});
