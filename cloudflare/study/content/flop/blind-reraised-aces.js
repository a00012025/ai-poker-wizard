import nodes from '../../data.js';
import {rate} from '../../third-weights.js';
import {dealsPerMillion} from './blind-reraised-study.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {showdown} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {caller,equity,group,larger,portion,range,round} from './short-report-study.js';

const ace=(depth,pot,role)=>({depth,pot,opener:'SB',defender:'BB',role,family:'aceDry'});
const board='Ah9d7c',four=[50,80].map(d=>ace(d,'4bet','oop'));
const pushes=['bc50-R3.5-R9-R17-RAI','bc80-R4-R12-R26-RAI'];
const topTwo=[['A9','Ac9h'],['AK','AcKs']];
const versusBig=(label,keep)=>topTwo.map(([name,h])=>[name+label,equity(four[1],'BB',board,h,keep)]);

export const blindAceNine=reraiseLesson('blind-ace-nine',four[1],'A9o',{
  seat:'SB',also:[four[0]],extra:pushes,tags:['單 A 彩虹','頂兩對','踢腳','4bet jam'],
  focusByNode:{'d80-SB-BB-4':'AQs','d50-SB-BB-4':'AQs'},
  title:'翻到頂兩對，怎麼反而比 AK 更怕對手拿 AQ？',
  lead:{board:'Ah9d7c',hero:'SB'},holding:'Ac9h',
  intro:'80bb，小盲開到 4bb，被大盲加到 12bb。小盲拿 A☘️9❤️ 再加到 26bb，大盲跟。底池 53bb。翻牌 A❤️9🔷7☘️，中了頂兩對，手裡還有 54bb。假如可以先知道大盲有一張 A，你會更想拿 A☘️9❤️，還是 A☘️K♠️？',
  question:'先把大盲固定成 A🔷Q🔷。兩組底牌現在都贏，發 Q 都會輸。除了一張 Q，還有哪些轉河能讓頂兩對輸掉，AK 卻能贏？',
  feedback:'讓轉河連發兩張 J。兩家都能用 A 和 J 兩對。小盲手上的 9 本來還算一對，現在只能當踢腳，輸給對方的 Q。拿 AK 就沒有這個麻煩。',
  sections:[
    {title:'先回到小盲真正要做的決定',paragraphs:[
      '這一張 A97，小盲有 98.73% 先打。再往外看整組單 A 彩虹面，50bb 和 80bb 的小盲都打約 99%。只練要不要下注，兩桌很快就練完了。',
      '再看錢放多少。50bb 開到 3.5bb，大盲加到 9bb，小盲 4bet 到 17bb，被跟。翻牌底池 35bb，後手 33bb。這一桌幾乎全部都用小注。到了 80bb，超過 40% 底池的下注，平均每一百次就有將近二十二次。',
      '想知道哪一手適合下大注拿價值，可以先想想，價格提高以後，希望大盲拿哪些牌跟？如果留下來的多是頂對，剛才的踢腳就有影響。'
    ],chart:chart('小盲 4bet 被跟，單 A 彩虹面各種下注占幾成？',()=>[false,true].flatMap(big=>four.map(m=>
      [m.depth+'bb '+(big?'超過四成':'四成以內'),big?larger(group(m)):group(m).small])),
      '分母是發到這一組翻牌的次數。這裡只能讀出整個範圍的下注尺寸，還不知道哪一手會打大。','raise')},
    {title:'A9o 是怎麼走到這裡的？',paragraphs:[
      '80bb 小盲拿 A9o，第一次行動約八成 limp，其餘開到 4bb。輪到他面對 12bb，剩下約 2.47 組，全都加到 26bb。這一手自己推 80bb 會虧約 0.56bb，只加到 26bb 則比棄牌多約 0.02bb。',
      '為什麼要保留後面的 54bb？要是大盲現在直接推，拿 A9o 跟會再虧 4.93bb，小盲可以棄牌。拿 AKo 跟卻賺 30.66bb。兩手牌都能加到 26bb，對大盲的反擊卻有完全不同的打算。',
      '現在回到大盲只跟的分支。這才是剛才那張 A97 有機會發出來的地方。80bb 大盲的 AKo 面對 26bb 會直接推，AQs 則有約 2.86 組跟進來。看到頂對，踢腳是哪一張已經被翻前篩過一輪。'
    ],chart:chart('小盲 4bet 後被推，跟注比棄牌多賺多少？',()=>['A9o','AKo'].flatMap(h=>pushes.map((id,i)=>
      [four[i].depth+'bb '+h,round(gap(id,h,'C','F'),3)])),
      '已經放進去的 17bb 或 26bb 拿不回來。這裡比較的是面對全下時，跟注和棄牌的 EV。至於一開始要不要 4bet，得回到前一個決策點看。','call')},
    {title:'發一張 J，什麼牌會讓頂兩對尷尬？',paragraphs:[
      '固定 80bb，對手拿 A🔷Q🔷，轉牌發 J☘️。這時小盲拿 AK 只輸剩下三張 Q。拿 A9 卻還多輸三張 J。用下方的牌面選 J❤️，看看自己最後用到哪五張。',
      '如果轉牌先來的是 Q♠️ 呢？兩手都落後。A9 只剩兩張 9 可以做成葫蘆，AK 還有三張 K 可以補成更大的兩對。大盲拿 AQ 時，原本的頂兩對有些地方反而更難追。',
      '再把大盲換成 T♠️8♠️。轉牌還是 J☘️，這次大盲已經成順。拿 AK 的小盲一張都追不到，拿 A9 卻還有兩張 A 和兩張 9。試著把河牌換成 9♠️。'
    ],chart:chart('從翻牌開始發，換個對手，A9 和 AK 誰分得比較多？',()=>[['AQ','AdQd'],['T8','Ts8s']].flatMap(([name,c])=>
      topTwo.map(([label,h])=>[label+' 對 '+name,showdown(board,h,c)])),
      '上圖固定大盲的 A🔷Q🔷 和 T♠️8♠️，轉河 990 種組合全部算進來。下方只看轉牌先發 J☘️ 的 44 張河牌。'),
      riverStudy:{board:board+'Jc',seats:['SB','BB'],hands:[topTwo.map(x=>x[1]),['AdQd','Ts8s']],initial:'Jh'}},
    {title:'固定大盲手上有一張 A，兩手牌還差多少？',paragraphs:[
      '先只留下大盲拿到單對 A 的組合。數一數，都是 AQ、AJ、AT。小盲兩次都拿 A☘️，不論另一張是 9❤️ 還是 K♠️，會碰到的都是同一批約 4.85 組。',
      'A9 對這一群有 82.95% 權益，AK 有 84.72%。剛才看到兩張 J 會讓 9 失效，換成兩張 T 或兩張 K，只要對方的踢腳還能發揮作用，也有同樣的問題。',
      '把大盲手裡沒有 A 的牌放回來，方向立刻不同。T8 能成順，T9 和 98 能再中一對。這些情況，原本多的那一對 9 可能幫我們補成葫蘆，也可能讓對方中了兩對還是輸。'
    ],chart:chart('把大盲的頂對和沒拿 A 的牌分開算',()=>[
      ...versusBig(' 對單對 A',t=>t.category===1&&t.hand.includes('A')),
      ...versusBig(' 對沒 A',t=>!t.hand.includes('A'))
    ],'兩群各用自己的組數當分母。還少了大盲拿 AA 的情況，下一步才算回來。')},
    {title:'最後那一組 AA，頂兩對還有機會嗎？',paragraphs:[
      '桌上有 A❤️，小盲拿 A☘️，對方的 AA 只剩 A♠️A🔷。拿 A9 碰上這手，只有把 9♠️ 和 9☘️ 都發出來，才能靠四條贏。990 種轉河裡只贏一種。換成 A☘️K♠️，這張彩虹面上連這一次都沒有。',
      '全部加回來，A9 有 84.27% 權益，AK 有 79.90%。剛才 AK 占便宜的單對 A，實際只占對手翻前跟注範圍約兩成多。',
      '所以評估一手牌有多想打大，要把兩個問題分開。它對整批牌的權益有多少？價格再提高，願意跟注的那幾手是不是剛好特別克制它？要判斷後者，得看對手面對這個尺寸還願意跟哪些牌。'
    ],chart:chart('對上大盲全部跟注牌，A9 和 AK 的攤牌權益',()=>versusBig(''),
      '只算翻前跟到 26bb 的組合。剛才分組比較是為了找出哪些對手會改變排名，沒有假設大盲一定會用哪幾手跟大注。')}
  ],
  transfer:'再把轉牌發成 J☘️，大盲換成 A🔷Q🔷。河牌 7♠️ 也讓公共牌成對，A9 會像碰上第二張 J 一樣輸掉嗎？',
  resolution:'這一次 A9 仍然用 A 和 9 兩對。對方只能用 A 和 7，Q 踢腳再大也沒用。把 7♠️ 換成 J♠️，公共牌上這一對比 9 大，才會把原本的一對 9 擠掉。',
  rule:'碰到更差的頂對，先看他的踢腳配對時能不能追上，再看公共牌配對會不會讓自己的一對失去作用。換到聽牌多的範圍，再把兩對補葫蘆的機會算回去。'
});

const flat=[20,50].map(d=>ace(d,'3bet','ip'));
const depth=(label,read)=>flat.map(m=>[m.depth+'bb '+label,read(m)]);
const bottom=[['AK','AdKd'],['97','9h7d']];

export const blindAceFlat=reraiseLesson('blind-ace-flat',flat[0],'AKs',{
  seat:'BB',also:[flat[1]],tags:['單 A 彩虹','底兩對','延續下注','後門花'],
  focusByNode:{'d20-SB-BB-3':'ATs','d50-SB-BB-3':'ATs'},
  title:'A97 大盲幾乎都打，20bb 和 50bb 要練一樣多嗎？',
  lead:{board:'Ah9d7c',hero:'BB',afterCheck:true},holding:'AdKd',
  intro:'20bb，小盲開到 3bb，大盲加到 6.5bb，小盲跟。底池 14bb，後手 13.5bb。翻牌 A❤️9🔷7☘️，小盲過牌。你在大盲拿 A🔷K🔷。假如能把手牌換成 9❤️7🔷，你想換嗎？',
  question:'一手頂對，一手兩對。先看看小盲有哪些 A 會走到這張翻牌，再回頭想想，這兩手是怎麼加到 6.5bb 的。',
  feedback:'這張牌大盲面對過牌有 99.71% 下注。很值得注意的是，20bb 大盲在翻前走到這裡的機會特別少。把原因拆開，還能看到為什麼手裡那兩張方塊很值錢。',
  sections:[
    {title:'小盲開池，大盲的加注有多常是全下？',paragraphs:[
      '20bb 大盲有 13.38% 直接推，只用 0.52% 加到 6.5bb。這個比較小的加注裡有 1.12 組 AKs、0.9 組 JJ，還有 0.36 組 97o。對手很少這樣打，也不能先假設他只有大牌。',
      '其中 AKs 約 72% 全下，剩下的加到 6.5bb。97o 約 97% 跟，剩下的才加注。AKs 兩種加注的 EV 只差約 0.001bb，97o 跟和加也是。這種差距下，原解偶爾用 97o 加注，實戰不必為了湊出這個比例去改打法。',
      '改成 50bb，小盲開到 3.5bb。大盲會加到 9bb，幾乎不推了。AKs 全部加到 9bb，97o 也有 27% 加注。光看這兩手，就知道哪一桌更值得花時間練 3bet 底池。'
    ],chart:chart('小盲開池後，大盲用多大尺寸加注？',()=>[false,true].flatMap(jam=>
      depth(jam?'全下':'非全下',m=>rate(nodes[caller(m)].parent,jam?'RAI':m.depth===20?'R6.5':'R9'))),
      '分母是輪到大盲面對小盲開池的次數。20bb 加到 6.5bb 以後，還得等小盲跟，兩家才會一起看到翻牌。',['raise','raise','jam','jam'],'%',0)},
    {title:'從發牌開始算，真的能遇到幾次？',paragraphs:[
      '假設前面六家都棄牌了，我們把牌洗回去，重新發給兩盲。小盲有 1,326 種拿法，大盲只能從剩下的五十張拿兩張，有 1,225 種。兩家的牌不能重複。',
      '例如小盲拿 A♠️T♠️，大盲的四組 AKs 就只剩下三組。這些組合先乘上大盲選這個尺寸的比例，再乘小盲開池又跟注的比例。把每一種配法都算進來，就能估計走到翻牌的次數。',
      '每一百萬次輪到小盲，20bb 大約有五百五十次走到這個 3bet 底池，50bb 則超過一萬兩千次。要進一步碰到 A97 當然更少。選擇複習順序的時候，要把這一層也算進來。'
    ],chart:chart('每百萬次輪到小盲，兩家打到 3bet 底池翻牌的次數',()=>depth('跟完',dealsPerMillion),
      '按兩家最後一次翻前行動的組數加權，先前的開池和再加注都已經算過。這是忽略前面六家棄了哪些牌的試算，尚未指定翻牌。',null,' 次')},
    {title:'大盲都打得很勤，小盲的頂對占比卻相差近三倍',paragraphs:[
      '兩桌都發 A❤️9🔷7☘️。大盲看到過牌，20bb 打 99.71%，50bb 打 97.59%。看起來幾乎沒有落差。',
      '現在退回小盲還沒過牌的時候。20bb，小盲的 ATs 約四分之一跟進來，AJs 和 AQo 面對 6.5bb 都直接推。50bb 的 ATs 全部跟注，AJo 和 ATo 合計又多了約七組跟注。',
      '扣掉三張公共牌，20bb 小盲只剩約 7.22 組單對 A，50bb 卻有約 17.57 組。除以各自的全部跟注牌，占比從 5.66% 上升到 16.32%。兩桌都想打小注，遇到一對 A 的機會卻不同。'
    ],chart:chart('固定 A97，先看大盲下注，再看小盲跟進來的牌',()=>[
      ...depth('BB 下注',m=>group(m).exampleBet),
      ...depth('SB 頂對',m=>portion(range(m,'SB',board),t=>t.category===1&&t.hand.includes('A')))
    ],'上兩列是收到過牌後大盲的行動。下兩列是小盲翻前跟注牌裡，翻牌只有一對 A 的比例，還沒按過牌篩選。')},
    {title:'拿底兩對，河牌最怕哪幾種牌？',paragraphs:[
      '先讓小盲拿 A♠️T♠️。大盲拿 9❤️7🔷。假設轉牌 3🔷，再來一張 A，小盲會有三條。來 T 會中更大的兩對。河牌又是 3 呢？小盲用 A 和 3，還是比大盲的 9 和 7 大。兩張 A、三張 T、三張 3，合計八張。',
      '換大盲拿 A🔷K🔷。來 A 兩家都有三條，大盲贏踢腳。來 3 兩家都有兩對，大盲照樣贏踢腳。連 T🔷 都沒用，因為這張 T 會給大盲同花。小盲只剩兩張 T 能贏。',
      '再把小盲換成 A♠️A☘️。大盲的底兩對在轉牌已經沒有贏面，A🔷K🔷 卻還有八張方塊能贏。九張沒見過的方塊裡，哪一張會讓你成花還是輸？',
      '不能算的是 7🔷。桌上已經有 7☘️，7🔷 讓 A🔷K🔷 補成最大同花，卻同時讓小盲的 AA 補成葫蘆。'
    ],chart:chart('大盲從翻牌開始算，頂對和底兩對各有多少權益？',()=>[['AT','AsTs'],['AA','AsAc']].flatMap(([label,c])=>
      bottom.map(([name,h])=>[name+' 對 '+label,showdown(board,h,c)])),
      '上圖包含所有轉河。下方只看轉牌 3🔷。把大盲換到 A🔷K🔷，試試 T🔷 和 7🔷。',null,'%',1),
      riverStudy:{board:board+'3d',seats:['BB','SB'],hands:[bottom.map(x=>x[1]),['AsTs','AsAc']],initial:'Td'}},
    {title:'放回所有跟注牌，還願意把 AK 換成兩對嗎？',paragraphs:[
      '20bb 對小盲全部翻前跟注牌，這組 AK 有 85.83% 攤牌權益，97 是 82.90%。50bb 各自降到 81.93% 和 79.28%，排序一樣。',
      '試著把大盲換成 J🔷J♠️。兩桌權益差了 8% 以上。前面多出來的單對 A，對 AK 是原本就贏的對手，對 JJ 卻是得追上去的牌。',
      '所以即使兩桌幾乎都會下注，碰到跟注以後，JJ 想再打一次就要問清楚。對手還留了幾手比自己小的對子？轉牌再下注，這些牌還願不願意再跟一街？'
    ],chart:chart('對小盲翻前跟注的全部手牌，大盲各能拿回幾成？',()=>[...bottom,['JJ','JdJs']].flatMap(([name,h])=>
      depth(name,m=>equity(m,'SB',board,h))),
      '每一手都重算和小盲撞牌的部分。沒有假定小盲會拿這整批牌跟注翻牌，更沒有用這個數字決定轉牌是否續打。')}
  ],
  transfer:'小盲拿 A♠️A☘️，轉牌發 3🔷，河牌又來 7🔷。大盲拿 A🔷K🔷 湊成最大的同花，可以收下底池嗎？',
  resolution:'7🔷 配對公共牌的 7☘️，讓小盲湊成 A 帶 7 的葫蘆。這就是剛才九張方塊裡，唯一不能算成勝張的那一張。',
  rule:'先確認這個 3bet 尺寸有多常出現。到了翻牌，先看能中頂對的牌有哪些翻前會跟注，哪些翻前已經全下。最後才評估自己這一對或兩對能向哪些牌拿價值。'
});
