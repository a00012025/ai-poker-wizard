import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {replyPercent} from '../../reply-equity.js';
import {madeCategory} from '../../runout.js';
import {duels,matchups,step} from '../flop/ring-single-study.js';
import {afterTwo,deuces,twoFlops,tag} from './blind-jack-lines.js';
import {routes} from './blind-turn-evidence.js';
import {answers,replyMass,shoveResult} from './turn-responses.js';
import {equity,faces,gain,mass,pct,price,range,rate,riverShares,round,share,weightedEquity} from './seated-evidence.js';

const [iso,open]=afterTwo;
const isoPrices=[6,9,12].map(x=>iso+'-vs-R'+x);
const [half,nine,pot]=isoPrices,[openHalf,openNine]=[6,9].map(x=>open+'-vs-R'+x);
const halves=[half,openHalf],nines=[nine,openNine];
const board=nodes[pot].board;
const tracks=[...afterTwo,...deuces,...twoFlops];
const river=(us,them,initial)=>({board,hands:[us,them],seats:['SB','BB'],initial});
const cost=id=>price(id).due+'bb';
const three=read=>isoPrices.map(id=>[cost(id),read(id)]);
const plain=(id,h)=>round(price(id).final*equity(id,h)-price(id).due,3);
const noPair=r=>madeCategory(board,r.combo)===0;

const queen='Qc3c',threeJacks=['AcJc','AhJc','Jd9s'],air=['Ac8d','6c3d','Ts4c'];
const bigBets=[nine,pot];
const belowQueen=r=>noPair(r)&&!'AKQ'.includes(r.key[0]);

const queenThree=dealLesson(pot,queen,[nine,half,openNine,...tracks,'bc30-C-R3.5','c30-SB'],{
  id:'blind-deuce-queen-three',title:'Q☘️3☘️ 聽花，遇到 9bb 常棄牌，遇到 12bb 怎麼又能跟？',
  holding:queen,tags:[...tag,'Q3s','同花聽牌','跟注門檻'],
  focusByNode:{[iso]:'AJs',[twoFlops[1]]:'63o',[open]:'AJs',[twoFlops[4]]:'AJs'},
  intro:'兩家 30bb，你在小盲拿 Q☘️3☘️ limp，大盲加到 3.5bb，你跟。翻牌 J❤️9🔷7☘️，你過牌，跟了他打的 2bb。轉牌 2☘️，底池 12bb。你過牌，大盲打滿池。',
  question:'你手上的兩張梅花終於有機會派上用場。面對 12bb 你會跟嗎？如果他少打 3bb，這手是不是更容易跟？',
  feedback:'這手在原解約 99% 跟滿池，遇到 9bb 卻有約 85% 棄牌。兩次需要的底池權益相差超過 3%，對方拿來下注的牌也換了。',
  sections:[
    step('先把三次下注分開',[
      '小盲拿 Q3s 翻前約有 72% 會 limp。一旦選了 limp，遇到大盲加到 3.5bb，小盲拿 Q3s 每次都跟。翻牌你還是 Q 高，順子和同花都要連中兩張。Q☘️3☘️ 約 55% 過牌，遇到 2bb 約 81% 跟。轉牌 2☘️，再過牌。',
      '大盲如果打 6bb，這手幾乎每次都跟。他改打 9bb，跟注剩約 14%。再多打 3bb，跟注竟然回到約 99%。這是同一手牌碰到三種不同的第二槍。'
    ],'大盲轉牌打 6、9 或 12bb，小盲拿 Q☘️3☘️ 有多常跟注？',
    ()=>three(id=>rate(id,queen,'C')),
    '每列只看遇到該尺寸的時候。遇到 9bb，跟注以外還有約 85.1% 棄牌和 1.4% 全下。','%','call'),
    step('你要多放 3bb，跟完的底池也多了 6bb',[
      '假設河牌兩家都過牌。你跟 9bb，底池 30bb，要分到 30% 才打平。如果跟注 12bb，底池變成 36bb，打平要三分之一。',
      '對上 9bb，你有約 33.72% 權益。對上 12bb，有約 38.23%。兩者都比各自的門檻高。這還解釋不了為什麼少打反而難跟，先看看多出來的權益是哪裡來的。'
    ],'小盲跟完直接攤牌，各要分到多少才打平？實際能分到多少？',
    ()=>isoPrices.flatMap(id=>[[cost(id)+' 打平',pct(price(id).due/price(id).final)],[cost(id)+' 權益',pct(equity(id,queen))]]),
    '每手都扣掉 Q☘️3☘️，連很少下注的花色也算進來。打半池的牌裡，權重不到 0.005 組的手牌合起來約占 22%。'),
    {...step('河牌發 9☘️，看到對手的 J 才知道該不該高興',[
      '大盲拿 A☘️J☘️。他有頂對兼最大的同花聽牌，你補到同花也輸。只有三張剩下的 Q 能反超。把他的 A 換成 A❤️，剩下八張梅花都改成你贏，加上三張 Q，變成十一張。',
      '讓大盲改拿 J🔷9♠️。他一張梅花都沒有，剩下九張梅花都歸你了嗎？發 9☘️ 或 J☘️，大盲補成葫蘆。你只能靠另外七張梅花獨贏。'
    ],'固定小盲 Q☘️3☘️，對上大盲的三手 J，發完河牌能分到多少？',
    ()=>duels(board,queen,...threeJacks),
    '先試 9☘️，再試 6☘️。對上兩對時，這兩張河牌都讓你成花，輸贏卻完全相反。'),
      riverStudy:river([queen],threeJacks,'9c')},
    step('打滿池時，最怕的那手 AJ 幾乎不見了',[
      '大盲拿 A☘️J☘️，約 84% 打 9bb，只有 0.3% 打滿池。換成 A❤️J☘️，反過來，約 99% 打滿池。你跟 12bb，碰到第二手的機會高得多。',
      '還有 J🔷J☘️ 這種牌。河牌出 9☘️ 他也有葫蘆。這手幾乎每次都打 9bb，卻一次也不打滿池。扣掉你的兩張牌，打 9bb 的牌裡仍有約 2.19 組暗三條，打滿池的牌裡一組都沒留下來。'
    ],'小盲過牌，大盲手裡拿著 J，哪幾手去了 9bb，哪幾手打滿池？',
    ()=>['AcJc','AhJc','JdJc'].flatMap(h=>bigBets.map(id=>[boardText(h)+' 打 '+cost(id),rate(iso,h,'R'+price(id).due)])),
    '每兩列都從大盲拿到同一手牌開始算。大盲還可以過牌或打其他尺寸，所以兩列不一定加到百分之百。','%','raise'),
    {...step('有時候沒中同花更值得看',[
      '大盲如果是 A☘️8🔷，河牌沒補花，還有三張 Q 和三張 3 能讓你贏。加上八張梅花，四十四張裡只贏十四張。',
      '換成 6☘️3🔷。你和對手都有一張 3，最後再來一張 3，你的 Q 踢腳比較大。你怕的只有三張 6。這次你贏四十一張。',
      '大盲的 6☘️3🔷 翻前約 53% 加到 3.5bb，翻牌約 51% 打 2bb。到了這張 2☘️，他約 84% 打滿池。這次你能跟，靠的也有手上的 Q 高。'
    ],'小盲拿 Q☘️3☘️，大盲三手都沒中對，哪手其實還領先你？',
    ()=>duels(board,queen,...air),
    '第三手 T♠️4☘️ 還能靠三張非梅花的 8 成順。8☘️ 也能讓他成順，同時卻讓你成花。'),
      riverStudy:river([queen],air,'8c')},
    step('大盲打滿池，沒有中對的牌反而變少',[
      '先挑出大盲沒有成對、也沒有成順的牌。打 9bb 時約占 42%，打 12bb 降到約 36%。如果把這些牌都當成你能抓的詐唬，就會以為 9bb 更好跟。',
      '把 A 高、K 高和同樣拿 Q 高的牌再挑掉，留下你現在領先的部分。這一批在 9bb 只有約 14%，在 12bb 卻接近兩成。你跟滿池遇到這批牌，平均有約 86% 權益。'
    ],'已扣掉小盲 Q☘️3☘️。大盲下注的牌裡，沒有成對或成順的有多少？其中比 Q 高小的有多少？',
    ()=>bigBets.flatMap(id=>{
      const rows=range(id,queen);
      return [[cost(id)+' 未成牌',share(rows,noPair)],[cost(id)+' 低於 Q 高',share(rows,belowQueen)]];
    }),'每一列的分母都是該尺寸全部下注。低於 Q 高的那一列已經包含在上一列內。'),
    step('如果對手拿 63 這一類牌都過牌',[
      '只把上一張圖裡低於 Q 高的牌從下注裡拿掉，留下的牌維持原本的頻率。你面對滿池那一注，權益從約 38% 降到約 26%，已經低過三分之一。',
      '這裡把對手全部的 A 高、K 高都留下來了。你缺的恰好是那些沒補花、沒中對，卻還有機會贏過他的河牌。'
    ],'假設河牌都過牌，大盲不再拿比 Q 高小的牌下注。小盲的 Q☘️3☘️ 少了多少權益？',
    ()=>bigBets.flatMap(id=>{
      const rows=riverShares(id,queen);
      return [[cost(id)+' 原來',pct(weightedEquity(rows))],[cost(id)+' 拿掉後',pct(weightedEquity(rows.filter(r=>!belowQueen(r))))]];
    }),'拿掉後，分母也只計入留下來的組數。這是調整大盲下注範圍的練習，沒有重新求解河牌。'),
    step('現在才把河牌下注放回來',[
      '大盲照原解打 9bb。你若能直接攤牌，跟注約賺 1.12bb。可惜跟完兩人還有 15.5bb，河牌你先行動。即使你手上 Q 高可能還在贏，也不保證每次都有機會看到他的底牌。',
      '保留河牌所有選擇，跟 9bb 變成約虧 0.015bb。跟滿池之後兩人剩 12.5bb，跟注從約賺 1.77bb 降到約賺 0.35bb，還是比棄牌好。滿池少賺的金額其實更多，卻有比較多餘地。',
      '同樣先 limp、轉牌遇到 9bb，小盲拿 Q☘️4☘️ 有 82.4% 棄牌，Q☘️5☘️ 卻只棄 0.6%。前者跟注比棄牌少約 0.01bb，後者跟注多賺約 0.13bb、推也多賺約 0.12bb。三手都聽 Q 高同花，下注尺寸固定以後，另一張梅花仍會影響這些接近打平的決定。'
    ],'同樣跟注，比起棄牌，小盲能多賺多少？',
    ()=>isoPrices.flatMap(id=>[[cost(id)+' 河牌都過牌',plain(id,queen)],[cost(id)+' 原解',gain(id,queen,'C','F',3)]]),
    '每一組只改河牌可不可以再下注。跟 9bb 和棄牌的 EV 很接近，精確的混合比例可能受收斂誤差影響。','bb'),
    step('同一手牌，翻前改由小盲開池',[
      '現在改成小盲開到 3.5bb，大盲跟。後面照舊，翻牌你過牌跟 2bb，轉牌過牌，大盲打 9bb。這次你面對 9bb 的權益更低，原解反而約 99% 跟注。',
      '跟完直接攤牌，本來只賺約 0.64bb。河牌還能下注，跟注仍賺約 0.28bb。前一桌在河牌少了約 1.13bb，這一桌只少了約 0.36bb。比較兩桌的跟注，不能只排攤牌權益。'
    ],'都面對 9bb。小盲拿 Q☘️3☘️，兩桌的權益和跟注頻率',
    ()=>[...routes('權益',nines,id=>pct(equity(id,queen))),...routes('跟注',nines,id=>rate(id,queen,'C'))],
    'limp 和開池指小盲翻前的動作。兩家都放進 3.5bb，大盲留到轉牌再打 9bb 的牌卻不同。','%',[null,null,'call','call'])
  ],
  transfer:'回到小盲 limp 那桌，只把 3☘️ 換成 4☘️ 或 5☘️。兩手碰到 9bb 也都常常棄牌嗎？',
  resolution:'Q☘️4☘️ 約 82% 棄牌，Q☘️5☘️ 卻只有 0.6% 棄牌。後者跟注約賺 0.13bb，推也賺約 0.12bb。這幾手都在跟注邊緣，不能只因為都在聽 Q 高同花，就一律棄牌。',
  rule:'拿高牌兼聽花面對第二槍，先找對方比你小的高牌，再問河牌沒補到時，還有多少機會讓你拿這手牌攤牌。'
});

const ten='Ts9c',kickers=['Kd9h','Td9s','9s8c'];
const pairNine=r=>r.key.includes('9')&&madeCategory(board,r.combo)===1;
const nineEight=r=>r.key.startsWith('98');
const table=id=>id.startsWith('iso-')?'limp':'開池';
const afterShove=id=>id+'-vs-RAI';
const [isoSixJam,openSixJam]=halves.map(afterShove);
const [isoNineJam,openNineJam]=nines.map(afterShove);

function nineGroups(id){
  const pairs=range(id,ten).filter(pairNine);
  return [['大踢腳','AKQ'],['同樣 T','T'],['小踢腳','9']].map(([name,first])=>
    [table(id)+' '+name,round(mass(pairs.filter(r=>first.includes(r.key[0]))),3)]);
}

const tenNine=dealLesson(openHalf,ten,[half,openSixJam,isoSixJam,...tracks,'c30-BB-limp','c30-BB-SB'],{
  id:'blind-deuce-ten-nine',title:'T9 遇到半池，兩桌一樣常碰到順子，哪一桌卻幾乎每次都推？',
  replyStudy:{id:openSixJam,combo:ten},
  holding:ten,tags:[...tag,'T9o','98o','第二對','過牌加注'],
  focusByNode:{[iso]:'K9o',[open]:'98o',[twoFlops[1]]:'K9o',[twoFlops[4]]:'98o',
    'c30-BB-limp':'98o','c30-BB-SB':'98o',[openSixJam]:'98o',[isoSixJam]:'K9o'},
  intro:'30bb，你在小盲拿 T♠️9☘️ 開到 3.5bb，大盲跟。翻牌 J❤️9🔷7☘️，你過牌，跟了大盲的 2bb。轉牌 2☘️，你過牌，他往 12bb 裡打 6bb。',
  question:'你有一對 9，河牌還有四張 8 可以補成順子。只跟 6bb、加到 13.9bb 或直接推 24.5bb，哪個好？換成翻前是你 limp、大盲加到 3.5bb，你也會這樣選嗎？',
  feedback:'你開池的這桌，原解約 99% 推。你 limp 跟注的那桌，推卻只有 3.5%。兩桌都還有不少比你大的 J。想找出哪裡不一樣，先看看大盲能拿哪些跟你一樣的第二對。',
  sections:[
    step('從翻前分成兩桌，再回到同一個底池',[
      'T9o 在小盲翻前約 78% limp，剩下的開到 3.5bb。你 limp 以後遇到大盲加到 3.5bb，每次都跟。現在兩桌都發同樣四張公共牌，你也都在翻牌過牌跟 2bb，轉牌再過牌。',
      '先不扣掉小盲的底牌。你 limp 那桌，大盲輪到行動時只有約 2.7% 打 6bb。你開池那桌，大盲約 26% 打 6bb。現在兩桌都已經看到這一注了。'
    ],'小盲拿 T♠️9☘️ 面對 6bb，兩桌各選什麼動作？',
    ()=>halves.flatMap(id=>[['跟','C'],['加到 13.9bb','R13.9'],['推','RAI']].map(([label,code])=>[table(id)+' '+label,rate(id,ten,code)])),
    '圖中翻前的 limp 和開池都是你在小盲的動作。兩桌都還有不到 1% 的棄牌沒列出來。','%',['call','raise','jam','call','raise','jam']),
    step('先查最不想看到的 T8',[
      '兩桌你都拿走 T♠️。小盲 limp 那桌，大盲打 6bb 的牌約 2.56 組，裡面約 0.37 組 T8。你開池那桌，對手打 6bb 的牌約 31.93 組，T8 約 4.57 組。',
      '組數差很遠，除回各自的下注範圍，遇到順子的機會四捨五入以後都是 14.33%。再看你對整段下注的權益，常常推的那桌反而低了 3% 以上。'
    ],'大盲已打 6bb，兩桌他有順子的機會，以及小盲 T♠️9☘️ 的底池權益',
    ()=>[...routes('對手 T8',halves,id=>share(range(id,ten),r=>r.key.startsWith('T8'))),
      ...routes('你的權益',halves,id=>pct(equity(id,ten)))],
    '前兩列回答碰到 T8 有多常。後兩列把對手其他底牌也一起算進去。'),
    step('大盲拿 98，能不能剛好放進 3.5bb 看翻牌？',[
      '你 limp，大盲拿 98o，每次都直接過牌。拿 98s 約 97.5% 過牌，其他加到 6bb。大盲一說加到 3.5bb，整手 98 都可以排除。',
      '你先開到 3.5bb，大盲拿 98o 約 89% 跟，98s 每次跟。例如 9♠️8☘️，翻牌你過牌，他約 43% 打 2bb。轉牌你再過牌，他約 87% 打 6bb。三步相乘，剩約 0.336 組。'
    ],'兩家都放進 3.5bb 的這兩條路，大盲能把多少 98 帶到翻牌？',
    ()=>[['c30-BB-limp','R3.5'],['c30-BB-SB','C']].flatMap(([id,code],i)=>['98o','98s'].map(h=>
      [(i?'開池':'limp')+' 遇 '+h,pct(nodes[id].hands[h].freq[nodes[id].actions.findIndex(a=>a.code===code)])])),
    '前兩列是大盲對 limp 加到 3.5bb 的比例。後兩列是大盲面對 3.5bb 開池的跟注比例。','%',['raise','raise','call','call']),
    {...step('你補到兩對，卻輸給另一手 9',[
      '這次看你開池的那桌。大盲拿 K🔷9❤️，河牌出 T 你有兩對，出 8 你有順子。三張 T 和四張 8 都贏，其他都輸。碰到 T🔷9♠️，兩家誰都贏不了。',
      '換成大盲拿 9♠️8☘️。來一張 8，他補到兩對，你卻有順子。河牌改發 T，你雖然補到兩對，他反而有順子。你怕的只有剩下三張 T。',
      '還有六張平分。河牌出 7，兩家都用兩對 9 和 7，拿桌面的 J 當踢腳。出 2 也是同一道理。出 J 就不同，兩對 J 和 9 還得比手裡的 T 跟 8。',
      '固定大盲拿 9♠️8☘️。河牌發 9❤️，兩家都有三條 9，公牌 J 是第一張踢腳。小盲還能用手上的 T 贏過大盲的 8。改發 2❤️，雙方都有 9 和 2 兩對，只能再用一張 J，這時才會平分。'
    ],'你拿 T♠️9☘️，大盲同樣一對 9，換三種踢腳各能分到多少？',
    ()=>duels(board,ten,...kickers),
    '圖上是小盲的底池權益。點河牌 T❤️，對手換成 9♠️8☘️ 時，剛才贏 K9 的兩對卻輸了。'),
      riverStudy:river([ten],kickers,'Th')},
    step('把踢腳的分布排出來',[
      '小盲 limp 的那桌，扣掉 T♠️9☘️，大盲下注的一對 9 約有 0.153 組。約 0.149 組是 A9、K9、Q9。你已經知道 98 沒有進來，95、93 這些小踢腳又很少打 6bb。',
      '你開池那桌，大盲下注的一對 9 約有 3.33 組。光 98 就有約 2.13 組。再回頭看圖，問自己，他同樣拿一對 9，這兩次你比較想遇到哪一批？'
    ],'固定小盲 T♠️9☘️。大盲打 6bb 的一對 9，按踢腳分別有幾組？',
    ()=>halves.flatMap(nineGroups),
    '只計入牌力恰好是一對 9 的手牌。J9、97 和 92 都已經是兩對，另外算。',' 組'),
    step('如果第二桌也沒有 98，差多少？',[
      '只挑出大盲拿一對 9 的時候。你在 limp 那桌只分到約 17%，開池這桌能分到約 69%。兩桌相差超過 50%。',
      '但就算開池這桌，大盲的 98 也只占他打半池的約 6.7%。假設他一律不用 98 打這一注，其他牌照舊，你面對整段下注的權益從約 55.84% 變成 53.66%。不能把剛才超過 50% 的差距直接套在整段下注上。'
    ],'前兩列只對上一對 9。後兩列拿掉 98，對上大盲留下的所有下注',
    ()=>[...routes('只對一對 9',halves,id=>pct(weightedEquity(riverShares(id,ten).filter(pairNine)))),
      ...routes('去掉 98',halves,id=>pct(weightedEquity(riverShares(id,ten).filter(r=>!nineEight(r)))))],
    'limp 那桌本來就沒有 98，拿掉之後權益還是約 59%。'),
    step('你推回去，剛才那些 98 敢跟嗎？',[
      '看你開池這桌。大盲打過 6bb，還差 18.5bb。剛才的 9♠️8☘️ 只有 0.5% 跟。把 8☘️ 換成 8🔷，換牌前後都只有三張 T 可以反超你，跟注卻從不到 1% 變成約 98%。',
      '把大盲所有的 98 算完。打 6bb 的約 2.13 組裡，約 1.22 組會跟你的全下。反而是贏你的 K🔷9❤️ 只有 0.1% 跟。這次全下既能向一部分較小的 9 拿價值，也能讓一些比你大的 9 棄牌。'
    ],'小盲開池那桌，大盲打過 6bb，面對 24.5bb 全下有多常跟？',
    ()=>faces(['9s8c','9s8d','Td9s','Kd9h'],h=>rate(openSixJam,h,'C')),
    '大盲不知道你拿 T♠️9☘️。他要用自己的底牌去對小盲所有會推的牌。','%','call'),
    step('有較小的 9 願意跟，怎麼被跟時反而分得更少？',[
      '你開池那桌，推了以後大盲約 49% 棄牌。對方棄掉的部分，你直接拿走眼前 18bb。只挑被跟的時候算，你卻只有約 25.93% 權益。另一桌被跟還有約 28.29%。',
      '先找剛才的順子。開池這桌，T8 跟了約 4.57 組，是 98 跟注約 1.22 組的三倍多。所有跟注合計約 16.18 組，對上這些牌，從 61bb 裡分到約 15.82bb，扣掉你推的 24.5bb，平均虧約 8.68bb。',
      '把兩部分乘回去。拿下 18bb 的機會約 49.31%，貢獻約 8.88bb。被跟的機會約 50.69%，平均扣掉約 4.40bb。合起來推能賺約 4.48bb，還要跟另外兩種打法比較。'
    ],'小盲拿 T♠️9☘️ 推 24.5bb。大盲有多常棄牌？一旦跟注，小盲能拿回多少底池？',
    ()=>[...routes('大盲棄',halves,id=>pct(shoveResult(afterShove(id),ten).fold.share)),
      ...routes('被跟權益',halves,id=>replyPercent(shoveResult(afterShove(id),ten).call.equity))],
    '前兩列按大盲全部打過 6bb 的牌算。後兩列只對願意跟注全下的部分，分母不同。','%',['fold','fold',null,null]),
    step('兩桌都選同一種加注，哪邊損失比較多？',[
      '回到你先開池這一桌。推回去約賺 4.48bb，跟注約賺 4.28bb。加到 13.9bb 也賺約 4.45bb，和推的差距只有約 0.03bb。雖然推到九成九，這點差距還要考慮收斂誤差。',
      '小盲 limp 的那桌，跟注約賺 5.06bb。你如果照樣推，變成約賺 4.81bb，比跟注少了約四分之一個大盲。先把兩張桌子分清楚，比記得在其中一桌幾乎每次都推更重要。'
    ],'小盲過牌後遇到 6bb。T♠️9☘️ 加注比跟注多賺多少？',
    ()=>halves.flatMap(id=>[[table(id)+' 加到 13.9bb',gain(id,ten,'R13.9','C',3)],[table(id)+' 推',gain(id,ten,'RAI','C',3)]]),
    '每列都和同桌跟注的 EV 比。兩個尺寸都保留大盲接下來的選擇。','bb')
  ],
  transfer:'開池這桌，大盲拿 9♠️8☘️。你拿 T♠️9☘️，河牌來 9❤️，兩家都補到三條，會平分嗎？',
  resolution:'你獨贏。兩家都用三張 9 和公牌的 J。最後一個位置，你可以選手上的 T，他只能選 8。換成河牌 2❤️，兩對已占掉四張，只剩公牌 J 這個踢腳，才會平分。',
  rule:'拿第二對面對下注，先從翻前找出對手能拿哪些更小的第二對，再問他拿這些牌會不會下注、被加注後又怎麼做。'
});

const eights=['9s8c','9s8d','9s8s','9s8h'],[clubEight,diamondEight]=eights;
const draws=['8c6c','8c5c','8c4c'],extras=['Th8c',...draws],shared=['Tc4c','Tc9c'];
const straight=r=>r.key.startsWith('T8');
const flushDraw=r=>r.combo[1]==='c'&&r.combo[3]==='c';
const eitherEight=r=>r.combo.includes('8d')||r.combo.includes('8c');
const eightRows=h=>riverShares(openSixJam,h);
function eightEV(rows){
  const {due,final}=price(openSixJam);
  return round(final*weightedEquity(rows)-due,3);
}

const clubBlock=dealLesson(openSixJam,diamondEight,[openHalf,open,deuces[1],...twoFlops.slice(3),'c30-BB-SB'],{
  id:'blind-deuce-club-eight',title:'拿 8☘️ 能少碰到順子，為什麼這張最不想跟注全下？',
  holding:diamondEight,tags:['Chip EV','30bb','SB','BB','轉牌','J97','98o','跟注全下','阻擋效應'],
  focusByNode:{[openHalf]:'86s',[deuces[1]]:'86s',[twoFlops[5]]:'86s',[twoFlops[3]]:'86s'},
  intro:'30bb，這次你在大盲。小盲開到 3.5bb，你拿 9♠️8🔷 跟。翻牌 J❤️9🔷7☘️，他過牌，你打 2bb，他跟。轉牌 2☘️，小盲過牌。你打 6bb，他推到 24.5bb。',
  question:'底池 42.5bb，要再跟 18.5bb。你有一對 9，還能靠一張 T 成順。把手上的 8🔷 換成 8☘️，能讓小盲少一張梅花補花，跟注有沒有比較好？',
  feedback:'拿 8🔷 約 98% 跟。你換成 8☘️，卻有 99.5% 棄牌。手上這張梅花確實能擋掉小盲一些順子，可惜它也讓你少遇到三手最想抓的半詐唬。',
  sections:[
    step('先查四張 8，哪幾張剛好過關？',[
      '你跟完，底池是 61bb。要拿回你現在放進去的 18.5bb，至少要有 30.328% 左右的權益。你拿 9♠️8🔷 能分到約 30.36%，只比門檻高了約 0.03%。',
      '換成 8♠️ 或 8❤️，權益也只略高過門檻。唯獨 8☘️ 不到三成。跟注後雙方打光，直接算完所有可能的河牌，就能比較四種花色的勝率。'
    ],'面對小盲全下，大盲固定拿 9♠️，搭配四張 8 的底池權益',
    ()=>{
      const {due,final}=price(openSixJam);
      return [['打平',pct(due/final)],...faces(eights,h=>pct(equity(openSixJam,h)))];
    },'門檻和 9♠️8♠️ 顯示到小數第二位都是 30.33%，保留更多位數，後者只多一點。'),
    step('你最不想看到的 T8，拿 8☘️ 的確擋得比較多',[
      '小盲如果拿 T❤️8☘️，過牌後面對 6bb，約 22% 會推。換成 T❤️8🔷，推只剩 3.6%。所以你擋掉哪一種花色的 T8，影響不一樣。',
      '算完所有花色，你拿 8☘️ 時只遇到約 0.05 組 T8。換成 8🔷 要遇到約 0.21 組。先別急著選 8☘️，往下看小盲的同花聽牌，也跟著少了一批。'
    ],'你拿 9♠️8☘️ 或 9♠️8🔷，小盲全下的順子和同花聽牌各有幾組？',
    ()=>[['順子',straight],['聽花',flushDraw]].flatMap(([name,keep])=>eights.slice(0,2).map(h=>
      [boardText(h)+' 遇'+name,round(mass(range(openSixJam,h).filter(keep)),4)])),
    '按小盲從開池到過牌全下的動作加權。同花聽牌只計小盲有兩張梅花的情況。',' 組'),
    step('把兩手都可能遇到的小盲底牌放在一起',[
      '你兩次都有 9♠️。現在從小盲的全下裡，先找出既沒有 8☘️ 也沒有 8🔷 的牌。共有 117 種花色搭配，加權後約 13.836 組。先把它們放在左邊。',
      '剩下的牌分兩疊。你拿 8☘️ 時，還會遇到小盲用 8🔷 推，合計只有約 0.023 組。你拿 8🔷 時，小盲可以用 8☘️ 推，卻有約 0.453 組。'
    ],'大盲的兩種 98，面對的全下有多少相同？各自還會碰到哪些牌？',
    ()=>[false,true].flatMap(extra=>eights.slice(0,2).map(h=>[boardText(h)+(extra?' 多遇到':' 都遇到'),
      round(mass(range(openSixJam,h).filter(r=>eitherEight(r)===extra)),4)])),
    '小盲同時拿到兩張 8 的組合如果有一張和大盲衝突，已經先扣掉。',' 組'),
    {...step('小盲拿 T☘️4☘️，擋掉一張同花有用嗎？',[
      '你拿 9♠️8🔷，小盲有九張梅花，還有 8♠️ 和 8❤️ 可以成順贏你。你把 8🔷 換成 8☘️，他只剩八張梅花。可是你把 8🔷 放回去了，他多一張可以成順的牌。',
      '換成他拿 T☘️9☘️，你還落後在踢腳。要獨贏得靠 T，但 T☘️ 在他手上。剩下三張 T 兩次都能贏，六張 7 或 2 都只平分。',
      '把前面那 117 種拿牌全部試完。你拿 8🔷 和 8☘️，每次獨贏的張數相同，平分的張數也相同。這一大批牌解釋不了跟注為什麼不同。'
    ],'只看兩手都會遇到的 T☘️4☘️ 和 T☘️9☘️，大盲的攤牌權益',
    ()=>shared.flatMap(v=>matchups(board,eights.slice(0,2),v)),
    '對上 T☘️4☘️，試試河牌發 8♠️。你補到兩對，還是輸給順子。'),
      riverStudy:{board,seats:['BB','SB'],hands:[eights.slice(0,2),shared],initial:'8s'}},
    {...step('把 8☘️ 還給小盲，最想讓他拿哪三手？',[
      '你拿 9♠️8🔷。小盲有 T❤️8☘️ 時，你沒有一張河牌能獨贏。剩下三張 T 都會讓你們同時有 J 高順，各拿一半。',
      '同樣是 8☘️，換成 8☘️6☘️ 或 8☘️5☘️，三張非梅花的 T 仍然平分。可是對方只靠九張梅花和另外三張非梅花的 5 或 6 能贏。剩下二十九張全部是你的。',
      '對手再換成 8☘️4☘️，連 5、6 都不夠他成順，你能贏三十二張。這三手都在小盲的全下裡。你如果手上拿 8☘️，三手都遇不到。',
      '拿 9♠️8🔷 遇到對手的 9☘️8☘️，九張梅花讓小盲獨贏，另外三十五張都平分，連發 9❤️ 也只是兩家一起中三條。這一手很能說明花色的差別，實際在小盲的全下範圍裡卻只有約 0.00013 組，對大盲跟注 EV 的影響不到 0.001bb。'
    ],'固定大盲 9♠️8🔷，挑四種小盲帶 8☘️ 的全下來算',
    ()=>duels(board,diamondEight,...extras),
    '試著輪流發 5❤️、6❤️ 和 T☘️。前兩張分別讓 86 和 85 補成順子，最後一張兩家都成順，還要看對手有沒有同花。'),
      riverStudy:{board,seats:['BB','SB'],hands:[[diamondEight],extras],initial:'Tc'}},
    step('把全下範圍分三次放回來',[
      '你繼續拿 9♠️8🔷。假設小盲只用前面 117 種牌全下，你約有 29.87% 權益。乘 61bb 再減 18.5bb，跟注還是虧約 0.28bb。再把所有帶 8☘️ 的 T8 放進來，變成虧約 0.48bb。',
      '最後加回 8☘️6☘️、8☘️5☘️ 和 8☘️4☘️，還有不到 0.001 組的 9☘️8☘️。現在才回到小盲原來的全下，你跟注約賺 0.017bb。',
      '輪到 9♠️8☘️，起點相同。可是你能多遇到的那 0.023 組裡，約 0.019 組就已經是 T8。加回去只會讓你多虧。'
    ],'大盲 9♠️8🔷，讓小盲全下的牌逐步增加。跟注比棄牌多賺多少？',
    ()=>{
      const rows=eightRows(diamondEight);
      return [['共同部分',eightEV(rows.filter(r=>!eitherEight(r)))],
        ['再放回順子',eightEV(rows.filter(r=>!eitherEight(r)||straight(r)))],['全部放回',eightEV(rows)]];
    },'三次都用同樣的 61bb 底池和 18.5bb 價格，每次按留下來的全下組數重算。','bb'),
    step('光少一種半詐唬就夠了',[
      '從原來的全下重新開始。假設小盲一樣拿 8☘️6☘️ 聽同花和順子，但遇到你打 6bb，每次都只跟。這手原來有約 0.0975 組會推。你拿 9♠️8🔷 碰到全下時，再也遇不到它，跟注變成虧約 0.15bb。',
      '改成單獨拿掉 8☘️5☘️ 或 8☘️4☘️，跟注也會變成負值。反過來，只拿掉 T❤️8☘️ 那手順子，跟注就好了一點。'
    ],'小盲少用哪手全下，會讓大盲 9♠️8🔷 的跟注從有賺變成虧損？',
    ()=>{
      const rows=eightRows(diamondEight);
      return [['原解',eightEV(rows)],...[...draws,extras[0]].map(v=>['少 '+boardText(v),eightEV(rows.filter(r=>r.combo!==v))])];
    },'每次只改一種花色的動作，其他牌都照原來的頻率推。這些變動沒有累加。','bb'),
    step('真要簡化，少跟哪一張影響最大？',[
      '你拿 8☘️，原解只有 0.5% 跟，跟注約虧 0.30bb。其他三張 8 雖然都超過九成會跟，每次改棄牌，最多也只比跟注少賺約 0.02bb。',
      '若你懷疑對方只願意用更強的聽牌推，剛才已經有例子可以拿來檢查。優先想想他能不能推 8☘️4☘️，別把三手接近打平的牌看成必跟。'
    ],'大盲面對小盲全下，四手 98 跟注比棄牌多賺多少？',
    ()=>faces(eights,h=>gain(openSixJam,h,'C','F',3)),
    '按原解的全下範圍比較。小幅正值要留意收斂和四捨五入誤差。','bb')
  ],
  transfer:'保持 9♠️8🔷，小盲改拿 9☘️8☘️。發 9❤️ 讓你中三條，可以贏嗎？',
  resolution:'只能平分。小盲也有 9。九張梅花讓小盲獨贏，剩下三十五張全都平分。這種全下只有約 0.00013 組，雖然算進去了，單獨拿掉對跟注的影響還不到 0.001bb。',
  rule:'想用一張牌擋掉對手的強牌，順手查一下會不會連想抓的半詐唬也擋掉。兩種作用打架時，拿同一個跟注價格，把兩批牌分開放回去。'
});

const sevens='7s7h',ninesHeld='9s9h',jacks='JsJd';
const sets=[sevens,ninesHeld],twoPairs=['Jd9c','Jc9c'];
const raised=h=>shoveResult(openNineJam,h);
const calls=(h,keep)=>round(replyMass(openNineJam,h,'C',keep),3);

const shoveSet=dealLesson(openNine,sevens,[openNineJam,open,deuces[1],...twoFlops.slice(3),'c30-SB'],{
  id:'blind-deuce-sevens',title:'兩手暗三條都有九成權益，為什麼 77 推，99 卻慢打？',
  holding:sevens,replyStudy:{id:openNineJam,combo:sevens},
  tags:['Chip EV','30bb','SB','BB','轉牌','J97','77','99','慢打','暗三條'],
  focusByNode:{[openNineJam]:'J9o',[open]:'J9o',[twoFlops[4]]:'J9o'},
  intro:'你在小盲拿 7♠️7❤️ 開到 3.5bb，大盲跟。兩人起始 30bb。翻牌 J❤️9🔷7☘️，你過牌，大盲打 2bb，你跟。轉牌 2☘️，你再過牌，他打 9bb，底池來到 21bb。',
  question:'你手上有暗三條，還剩 24.5bb。換成 9♠️9❤️，兩手都想打光。現在就推，還是留 15.5bb 到河牌？',
  feedback:'7♠️7❤️ 每次推，9♠️9❤️ 約 99.8% 只跟。兩手都用全下試一次，你會看到大盲棄掉的牌幾乎完全一樣，棄牌率卻不同。',
  sections:[
    step('前面兩條街都能走到這裡',[
      '你拿 77，翻前約 55% 開到 3.5bb，拿 99 約 91%。翻牌中了暗三條，7♠️7❤️ 約 97% 過牌，9♠️9❤️ 約 90%。看到 2bb，兩手又都有九成以上只跟。',
      '轉牌你再過牌，這次大盲打 9bb。兩手的底池權益只差約 0.4%。更大的 99 加注卻少了將近 100%。'
    ],'小盲過牌遇到 9bb，兩手暗三條的攤牌權益和推回去的比例',
    ()=>[...sets.map(h=>[boardText(h)+' 權益',pct(equity(openNine,h))]),
      ...sets.map(h=>[boardText(h)+' 推',rate(openNine,h,'RAI')])],
    '這一桌小盲翻前自己開池。拿 99 的時候，即使有約 91.74% 權益，也幾乎每次都讓大盲看到河牌。','%',[null,null,'jam','jam']),
    {...step('大盲如果拿兩對，哪一手比較怕他追上？',[
      '讓大盲拿 J🔷9☘️。你拿 7♠️7❤️，還剩兩張 J 和兩張 9 都能讓對手補成更大的葫蘆。你拿 9♠️9❤️，最後一張 9☘️ 在他手上，他只剩兩張 J 能反超。',
      '把大盲的 J🔷 換成 J☘️，他有兩對兼同花聽牌。你拿 77 時除了兩張 J 和兩張 9，還要再躲九張梅花。你拿 99 時只多怕那九張梅花，還是比 77 多贏兩張。',
      '把大盲換成 J🔷7🔷。面對小盲的 9♠️9❤️，河牌再發 7❤️，大盲做成三張 7 帶一對 J，小盲卻有三張 9 帶一對 7。即使兩對補成葫蘆，仍然是小盲贏。大盲能反超的就只剩 J♠️ 和 J☘️。'
    ],'小盲的暗三條對上大盲 J🔷9☘️ 或 J☘️9☘️，河牌發完能分到多少？',
    ()=>matchups(board,sets,...twoPairs),
    '點河牌 5☘️ 試試。小盲兩手都輸給同花，但對上沒有同花聽牌的 J9 都能贏。'),
      riverStudy:river(sets,twoPairs,'5c')},
    step('你手裡多拿了兩張 9，對方少了哪些跟注？',[
      '你拿 77，大盲的 J9 約有 4.10 組打 9bb 又跟注全下。你換成 99，對方只剩 9☘️ 這張 9 能搭配他手上的 J。即使三種花色的 J9 都跟，算上翻前和翻後一路的選擇，也只有約 1.22 組。',
      '大盲打過 9bb 的 J7，這次會多回來約 1.52 組跟注。可是再看他拿著一對 9 的牌，原本約 3.29 組跟，換成 99 只剩約 1.08 組。少掉的跟注比補回來的多。'
    ],'兩手暗三條都推回去，大盲用 J9、J7 或一對 9 跟注的各有幾組？',
    ()=>sets.flatMap(h=>[['J9',v=>v.startsWith('J')&&v.includes('9')],['J7',v=>v.startsWith('J')&&v.includes('7')],
      ['一對 9',v=>v.includes('9')&&madeCategory(board,v)===1]].map(([label,keep])=>[boardText(h)+' 遇 '+label,calls(h,keep)])),
    '一對 9 不含兩對和暗三條。每一組都要先能打 9bb，再按遇到全下時願意跟的比例計入。',' 組','call'),
    step('有一邊的組數完全沒動',[
      '你推回去，大盲的棄牌裡有 4🔷3🔷、K❤️Q❤️、5♠️3♠️。你從兩張 7 換成兩張 9，沒有擋掉其中任何一種。',
      '把所有棄牌加起來，兩手都是約 17.50 組。差別只在跟注。你拿 77，有約 29.09 組願意跟。你換成 99，只剩約 25.73 組。'
    ],'這一次過牌全下，大盲棄和跟各有幾組？',
    ()=>sets.flatMap(h=>{
      const {fold,call}=raised(h);
      return [[boardText(h)+' 對手棄',round(fold.mass,3)],[boardText(h)+' 對手跟',round(call.mass,3)]];
    }),'你拿 99 的時候，大盲棄牌沒有變多，看到他先打 9bb 的手牌卻變少。',' 組',['fold','call','fold','call']),
    step('同樣 17.50 組棄牌，除出來是兩個不同的棄牌率',[
      '拿 77，分母是 17.50 加 29.09，大盲約 37.56% 棄牌。拿 99，分母變成 17.50 加 25.73，棄牌率升到約 40.48%。',
      '對手棄了，你拿走 21bb。他跟了，最後底池是 61bb。拿 77 仍能分到約 88.66%，扣掉你推的 24.5bb，賺約 29.58bb。要你選，還是更想讓他跟。'
    ],'小盲推 24.5bb。大盲棄牌率和小盲被跟時的攤牌權益',
    ()=>[...sets.map(h=>[boardText(h)+' 對手棄',pct(raised(h).fold.share)]),
      ...sets.map(h=>[boardText(h)+' 被跟權益',replyPercent(raised(h).call.equity)])],
    '前兩列的分母是大盲打 9bb 的所有牌。後兩列只看大盲跟注全下的部分，不能拿兩種比例直接相加。','%',['fold','fold',null,null]),
    step('99 被跟比較賺，加起來卻是 77 的全下比較賺',[
      '你換成 99，被跟時能分到約 88.92%，每次賺約 29.74bb。比剛才多了約 0.16bb，可是大盲願意跟的機會少了將近 3%。',
      '把各自的機會乘回去。77 在對手棄牌時平均帶來約 7.89bb，被跟時帶來約 18.47bb，合計約 26.36bb。99 在前一項多了約 0.61bb，後一項卻少了約 0.77bb，只剩約 26.20bb。'
    ],'小盲現在全下，每次推能從對方棄牌和跟注分別賺多少？',
    ()=>sets.flatMap(h=>{
      const {won,showdown}=raised(h);
      return [[boardText(h)+' 對手棄',round(won,3)],[boardText(h)+' 對手跟',round(showdown,3)]];
    }),'這四列都乘過發生的機會。每兩列加起來，才是小盲全下的 EV。','bb',['fold','call','fold','call']),
    step('推完的差距只有 0.16bb，還漏了只跟能賺多少',[
      '如果你只跟 9bb，底池 30bb。假設河牌都過牌，拿 77 約賺 18.40bb，99 約賺 18.52bb。這樣跟下去，兩手都遠不如直接推。',
      '可是兩人還各有 15.5bb 可以打。照原解，77 只跟約賺 25.98bb，和推還差約 0.38bb。拿 99 只跟約賺 26.41bb，反而比推多賺約 0.21bb。',
      '現在可以分清楚兩個方向。從 77 換成 99，推回去少賺約 0.16bb，留到河牌卻多賺約 0.43bb。光知道哪一手比較容易被跟，還不足以決定現在要不要推。'
    ],'小盲過牌面對 9bb，兩手暗三條只跟或全下，各能賺多少？',
    ()=>sets.flatMap(h=>[[boardText(h)+' 跟後都過牌',plain(openNine,h)],
      [boardText(h)+' 原解跟',gain(openNine,h,'C','F',3)],[boardText(h)+' 推',gain(openNine,h,'RAI','F',3)]]),
    '前兩列比較河牌還能不能繼續下注。全下則用大盲面對你推回去的實際選擇。','bb'),
    step('再拿最大的暗三條試一次',[
      '你拿 J♠️J🔷，大盲還能用一對 J 跟你全下的，從約 14.14 組縮到約 5.33 組。大盲的棄牌仍約 17.50 組，卻幾乎占他所有下注的一半。',
      '最大的暗三條，也有約 99% 只跟。從 77 一路看到 JJ，最願意現在把籌碼打光的，剛好是最小的那一手。'
    ],'小盲拿三種暗三條，現在全下比跟注多賺多少？',
    ()=>faces([...sets,jacks],h=>gain(openNine,h,'RAI','C',3)),
    '三次都面對大盲的 9bb。正值表示推比較好，負值表示跟注比較好。','bb')
  ],
  transfer:'你拿 9♠️9❤️，大盲拿 J🔷7🔷。河牌出 7❤️，大盲補成葫蘆，能反超你嗎？',
  resolution:'他用三張 7 加兩張 J。你用三張 9 加兩張 7，還是你贏。只有剩下的 J♠️ 和 J☘️ 能讓他反超。',
  rule:'拿暗三條，不只要算自己被追上的機會。先找出你擋掉的是跟注還是棄牌，再把全下和保留河牌下注的跟注放在一起比。'
});

const eightSix='8c6c',eightFive='8c5c',lowDraws=[eightSix,eightFive];
const callsNine=['KsJs','Jd9c','KcJc'];
const jams=[isoNineJam,openNineJam],result=id=>shoveResult(id,eightSix);

// Hold both the EV of flatting and the composition of calls fixed.
// Only the chance of a fold changes in this sensitivity calculation.
function foldsToBeatCall(id){
  const {net}=result(id),parent=nodes[id].parent;
  return pct((gain(parent,eightSix,'C','F',5)-net)/(nodes[parent].pot-net));
}

const eightDraws=dealLesson(openNine,eightSix,[nine,...jams,...tracks],{
  id:'blind-deuce-eight-six',title:'8☘️6☘️ 有雙頭順和同花聽牌，為什麼一桌幾乎都推，一桌幾乎都跟？',
  holding:eightSix,replyStudy:{id:openNineJam,combo:eightSix},
  tags:[...tag,'86s','85s','半詐唬','同花聽牌','棄牌率'],
  focusByNode:{[isoNineJam]:'K5o',[openNineJam]:'K5o',[iso]:'K5o',[open]:'K5o',
    [twoFlops[1]]:'K5o',[twoFlops[4]]:'K5o'},
  intro:'30bb，你在小盲拿 8☘️6☘️ 開到 3.5bb，大盲跟。翻牌 J❤️9🔷7☘️，你過牌跟 2bb。轉牌 2☘️，你過牌，他打 9bb。你手裡的 8 高多了同花聽牌，剩下 24.5bb。',
  question:'你推回去，他至少要有多常棄牌，才能比只跟 9bb 更好？如果翻前改成你 limp、大盲加到 3.5bb、你跟，答案會變多少？',
  feedback:'你開池這桌大約 98% 推，limp 那桌推不到 2%。可是兩桌的對手都大約三次棄一次。先算你在對手跟注的時候會虧多少，才能把推回去和只跟擺在一起比。',
  sections:[
    step('先留著 8☘️，讓 6☘️ 和 5☘️ 都試一次',[
      '你拿 8☘️6☘️，成順要 5 或 T。換成 8☘️5☘️，要一張 6 補成 5 到 9，或者一張 T 讓你排到 J。兩手都還有九張梅花可能成花。',
      '換成 8☘️5☘️，開池那桌只剩約 7% 推，limp 那桌反而有約一半會推。兩張小梅花差了一點，這次想推的是另一桌。'
    ],'大盲打 9bb，小盲拿兩種順子兼同花聽牌，過牌全下的比例',
    ()=>lowDraws.flatMap(h=>routes(boardText(h),nines,id=>rate(id,h,'RAI'))),
    '這四次都沒有棄牌。你如果決定不推，剩下的選擇就是跟 9bb。','%','jam'),
    {...step('對手願意跟，你真有十五張能贏嗎？',[
      '在你開池這桌，大盲拿 K♠️J♠️，打完 9bb 會跟注全下。你拿 86 有四張 5 和四張 T，另外七張梅花也能贏。你有十五張。拿 85，換成要四張 6 和四張 T，也有十五張。',
      '換成大盲拿 J🔷9☘️。9☘️ 已經不在牌堆裡，J☘️ 會讓他補成葫蘆。兩手都只剩十三張能贏。',
      '再換成 K☘️J☘️。這次所有梅花都讓大盲做出更大的同花。你得補到順子，還要避開梅花，一共只剩六張。'
    ],'開池這桌，挑出三手會跟注全下的牌，小盲能分到多少底池？',
    ()=>matchups(board,lowDraws,...callsNine),
    '先試 5❤️ 和 6❤️，看哪一手成順。再發 T☘️，兩手都有順子和同花，遇到 K☘️J☘️ 卻都輸。'),
      riverStudy:river(lowDraws,callsNine,'Tc')},
    step('你拿 8☘️6☘️，被跟的時候兩桌都虧',[
      '從你面對 9bb 的時候開始算。推要放進 24.5bb，被跟的底池 61bb。大盲如果從來不棄牌，你得分到約四成才能打平。',
      '在 limp 那桌，對上大盲實際跟注全下的牌，你有約 31.57%。乘 61bb 扣掉自己推的 24.5bb，平均虧約 5.24bb。開池這桌只有約 30.30%，平均虧約 6.02bb。',
      '被跟時虧比較多的，偏偏是更常推的那桌。往前看一步。沒被跟的那幾次，能補回多少？'
    ],'小盲拿 8☘️6☘️ 推回去，大盲多常棄牌？他如果跟，小盲有多少權益？',
    ()=>[...routes('對手棄',jams,id=>pct(result(id).fold.share)),...routes('被跟權益',jams,id=>replyPercent(result(id).call.equity))],
    '棄牌率用全部打 9bb 的牌算。被跟時的權益只用願意再跟 15.5bb 的牌算。','%',['fold','fold',null,null]),
    step('靠棄牌賺回七個多大盲',[
      '你先開池的這桌，對方約 34.87% 棄牌，每次讓你贏 21bb，平均貢獻約 7.32bb。他約 65.13% 跟注，每次你虧約 6.02bb，平均扣掉約 3.92bb。兩邊加起來，推賺約 3.40bb。',
      '在 limp 那桌，對方約 33.48% 棄牌。你從棄牌拿到的錢少了一點，被跟的時候卻虧得更少。合計推還能賺約 3.54bb，居然比你先開池那桌多。'
    ],'每次拿 8☘️6☘️ 過牌全下，分別從大盲棄牌和跟注賺到或虧掉多少？',
    ()=>jams.flatMap(id=>{
      const {won,showdown}=result(id);
      return [[table(id)+' 對手棄',round(won,3)],[table(id)+' 對手跟',round(showdown,3)]];
    }),'每兩列相加就是推的 EV。已經乘過對手選擇各個動作的機會。','bb',['fold','call','fold','call']),
    step('只跟 9bb，本來也能賺',[
      '你拿 8☘️6☘️ 只跟，底池變成 30bb，河牌兩家還各有 15.5bb。原解已算進後續下注。你先開池這桌，跟注賺約 3.36bb，比推少約 0.037bb。',
      'limp 那桌的跟注卻能賺約 3.58bb，甚至比推多約 0.038bb。現在才看出來，前面那一點棄牌率的差別，要和什麼數字比。'
    ],'大盲打 9bb，小盲拿 8☘️6☘️ 推和跟各能賺多少？',
    ()=>nines.flatMap(id=>[[table(id)+' 推',gain(id,eightSix,'RAI','F',3)],[table(id)+' 跟',gain(id,eightSix,'C','F',3)]]),
    '這裡直接讀兩個動作的 EV。用前一張圖推算的全下結果和這裡相差不到 0.001bb。','bb'),
    step('還差多少棄牌，才能贏過只跟？',[
      '先用你開池這桌。假設你只跟的 EV 不動，對手願意跟注全下的牌也照原來的比例混合。每次他從跟注換成棄牌，你從虧 6.02bb 變成賺 21bb，差了 27.02bb。',
      '要從虧 6.02bb 回到跟注能賺的 3.365bb，得補約 9.385bb。用 9.385 除以 27.02，約 34.73%。對手實際的棄牌率約 34.87%，只多出約 0.14%。',
      'limp 那桌約需 33.63%，對手卻只棄約 33.48%。差距一樣小，剛好落在另一邊。'
    ],'固定大盲被推後的跟注組成。小盲拿 8☘️6☘️，推要追上只跟，需要多少棄牌？',
    ()=>jams.flatMap(id=>[[table(id)+' 實際棄',pct(result(id).fold.share)],[table(id)+' 所需棄',foldsToBeatCall(id)]]),
    '這是追上跟注 EV 的門檻。如果對方換了跟注全下的牌，或小盲跟 9bb 後的 EV 改變，就要重算。','%','fold'),
    step('你拿 8☘️5☘️，少了一手很想讓對方拿到的牌',[
      '回到你先開池這桌。大盲拿 K🔷5☘️，翻牌你過牌，他約 36% 打 2bb。轉牌有約 62% 打 9bb。如果你推，他每次都棄牌。你拿 8☘️6☘️ 可以遇到他，換成 8☘️5☘️ 就不行了。',
      '那你換成 85，不也放回 K🔷6☘️ 嗎？這手翻牌打 2bb 的頻率也約 36%，轉牌打 9bb 卻只剩 1.7%。他也會棄給你的全下，可是遠沒有 K🔷5☘️ 那麼常讓你碰上。'
    ],'小盲開池那桌，大盲兩手 K 高有多常打 9bb？打了之後遇到全下又多常棄？',
    ()=>[...['Kd5c','Kd6c'].map(h=>[boardText(h)+' 下注',rate(open,h,'R9')]),
      ...['Kd5c','Kd6c'].map((h,i)=>{
        const row=answers(openNineJam,lowDraws[i]).find(r=>r.combo===h);
        return [boardText(h)+' 棄',pct(row.freq[nodes[openNineJam].actions.findIndex(a=>a.code==='F')])];
      })],
    '前兩列以大盲已經打過翻牌 2bb 的該手牌為分母。後兩列只看轉牌打完 9bb 又遇到全下的時候。K🔷6☘️ 打 9bb 只有約 0.00385 組，仍然算進去。','%',['raise','raise','fold','fold']),
    step('另一桌，換成 6☘️ 擋掉比較多棄牌',[
      '大盲打過 9bb 又會棄給全下的牌，先把兩手遇到的共同部分放一邊。你開池那桌，拿 86 能額外遇到約 1.09 組帶 5☘️ 的棄牌。拿 85，只能多遇到約 0.41 組帶 6☘️ 的棄牌。',
      '在 limp 那桌，多出來的部分卻是拿 85 比較多。像 6☘️5🔷、T❤️6☘️、6☘️3❤️，都願意先下注，遇到全下才棄牌。你拿 85 就能把它們留給大盲。'
    ],'兩種順子聽牌各自多遇到幾組會先打 9bb 再棄牌的對手？',
    ()=>jams.flatMap(id=>lowDraws.map((h,i)=>[table(id)+' 拿 '+boardText(h),
      round(replyMass(id,h,'F',v=>v.includes(i?'6c':'5c')),3)])),
    '拿 86 時看帶 5☘️ 的棄牌，拿 85 時看帶 6☘️ 的棄牌。兩手都能遇到的棄牌沒有列出。',' 組','fold'),
    step('四次選擇，最大的差距還不到 0.07bb',[
      '拿 85，在你開池這桌推比跟少約 0.068bb，在 limp 那桌推卻多約 0.012bb。方向跟 86 都相反。',
      '回頭看第一張圖，兩種打法的頻率差得很大。把 EV 一起列出來，就能看出兩手牌的決策差距其實很小。大盲棄掉哪些牌會影響全下的好處，能留下來跟的牌和你自己跟注後的打法也會影響。差距這麼小，還要考慮收斂誤差。'
    ],'兩桌面對同樣的 9bb，小盲把聽牌拿來推，比跟注多賺多少？',
    ()=>lowDraws.flatMap(h=>routes(boardText(h),nines,id=>gain(id,h,'RAI','C',3))),
    '每一列都用同桌、同手牌的兩個動作比。正值表示推比較好，負值表示跟注比較好。','bb')
  ],
  transfer:'你拿 8☘️6☘️ 開池這桌。假設對手面對全下仍用相同的牌跟，棄牌率卻只有 34%，你只跟的 EV 也不變。現在應該推嗎？',
  resolution:'只跟比較好。推的 EV 約是 21 乘 34%，減掉 6.02 乘 66%，也就是約賺 3.17bb。仍然有賺，卻比跟注少約 0.20bb。',
  rule:'拿聽牌半詐唬，目標是贏過只跟。算對手需要棄多少時，把你跟注原本能拿到的價值一起算進去。'
});

export const deuceReplies=[queenThree,tenNine,clubBlock,shoveSet,eightDraws];
