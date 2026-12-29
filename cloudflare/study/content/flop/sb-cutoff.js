import {ranks} from '../../hand-classes.js';
import {handCombos} from '../../frequency.js';
import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {openRate} from '../core/rfi-evidence.js';
import {chart} from '../../lesson-chart.js';
import {rate} from '../../third-weights.js';
import {flat,lesson} from './sb25-study.js';
import {showdown} from './deep-family.js';
import {caller,count,equity,firstBets,opening,portion,range,round,sample,shares,sizes} from './short-report-study.js';

const series='sb-cutoff';
const cutoffs=(family,role='oop')=>[35,40,100].map(d=>({...flat('CO',family,d),role}));
const boards=m=>{const {item,peer}=sample(m);return [peer,item]};
const rank=b=>b.replace(/[shdc]/g,'');
const focus=(ms,key)=>Object.fromEntries(ms.map((m,i)=>[caller(m),Array.isArray(key)?key[i]:key]));
const label=m=>m.depth+'bb';
const big=r=>r.category>=2;

const dry=cutoffs('aceDry','ip');
const compareAtHundred=(m,seat,kind)=>{
  const {common,before}=actionOverlap(nodes[seat(m)],nodes[seat(dry.at(-1))],kind);
  return round(100*common/before);
};
const aceBoard='Ah7d2c',tens='AsTs';
const single=r=>r.category===1&&r.hand.startsWith('A');
const topAces=m=>range(m,'SB',aceBoard,tens).filter(single);
const higher=r=>/^A[KQJ]/.test(r.hand);
const tenVersus=keep=>dry.map(m=>equity(m,'SB',aceBoard,tens,keep));
const betAfterCheck=m=>{
  const {rows}=sample({...m,role:'oop',spread:null});
  return round(Object.values(rows).find(row=>row.board===aceBoard).other);
};

const aces=lesson('aces',dry[1],'ATs',{
  series,also:[dry[0],dry[2]],focusByNode:focus(dry,['AJs','ATs','AQo']),
  tags:['單 A 彩虹','頂對','踢腳','平跟範圍'],
  title:'CO 都開 37% 左右，為什麼 AT 在深碼更常輸給另一手 A？',
  lead:{board:'Ah7d2c',hero:'CO',afterCheck:true},holding:'AsTs',
  intro:'40bb，棄牌到 CO，你拿 A♠️T♠️ 開到 2.3bb，BTN 棄牌，小盲平跟，大盲棄牌。底池 6.6bb，翻牌 A❤️7🔷2☘️。小盲過牌，你會想向哪些牌收費？',
  question:'先假設小盲和你一樣，只中一對 A。把籌碼從 35bb 加深到 100bb，碰上更好踢腳的機會會從多少變成多少？',
  feedback:'35bb 幾乎碰不到，40bb 有一成，100bb 接近三成。從翻前開始看，有趣的地方在於兩家願意打的手牌總數其實都沒差多少。',
  sections:[
    {title:'先看你，碼量增加以後，CO 有沒有開得比較鬆？',paragraphs:[
      '35bb，CO 前面的人都棄牌了。你可以開到 2.2bb，開池範圍約 37%。40bb 和 100bb 這兩桌開到 2.3bb，差不多也都是這個數字。',
      '如果擔心開池尺寸會影響小盲，先把 35bb 擺一邊。後面兩桌開得一樣大，開池頻率最高跟最低還差不到 1%。'
    ],chart:chart('棄牌到 CO，有幾成會開池？',()=>dry.map(m=>[label(m),openRate(opening(m))]),
      '這三桌都沒有直接推的開池。再把位置換到小盲。','raise')},
    {title:'再換你坐小盲，會跟進來的牌有變多嗎？',paragraphs:[
      '35bb 約 15% 跟，40bb 約 14%，100bb 約 16%。換成小盲面對一百次開池，最多只多跟兩次。',
      '現在給你一個更精確的問題。假設把 40bb 平跟的牌一手手拿到 100bb，比方說 40bb 會跟的四組 ATs，到了 100bb 還剩幾組？'
    ],chart:chart('CO 開池、BTN 棄牌，小盲平跟的比例',()=>dry.map(m=>[label(m),rate(caller(m),'C')]),
      'ATs 在 40bb 全部跟注，100bb 只剩 9.5% 跟。四組乘上 9.5%，留下 0.38 組。','call')},
    {title:'兩邊的範圍，誰換掉比較多牌？',paragraphs:[
      '如果一手牌原本跟四組，現在跟 0.38 組，兩桌都有的部分就是 0.38 組。反過來，從零組增加到五組，這五組都是後來才多出來的，兩桌重疊的部分還是零。',
      '每一手都這樣算。40bb 的小盲平跟了約 182 組，跟 100bb 重疊的約 143 組。原本平跟的牌，換掉了兩成多。回頭看 CO 開池，約九成五的牌都還在。'
    ],chart:chart('換成 100bb，原本會開或跟的牌能留下幾成？',()=>dry.slice(0,-1).flatMap(m=>[
      [label(m)+' CO',compareAtHundred(m,opening,'raise')],
      [label(m)+' 小盲',compareAtHundred(m,caller,'call')]
    ]),'每一列都跟 100bb 比。以原本走這個動作的組數當分母，兩桌同時有的組數當分子。')},
    {title:'小盲開始少跟同花 AT，拿到 AT 的機會就少了嗎？',paragraphs:[
      '有個習慣可以先建立起來。看到 ATs 跟得少，同時打開 ATo 看。40bb 前者全部跟注，後者只跟約四成。到了 100bb，換成 ATs 大多加注，ATo 卻有將近九成平跟。',
      '同花四組，不同花十二組。40bb 平跟的 AT 加起來有 8.92 組。100bb 雖然把幾乎所有 ATs 拿去加注，平跟反而有十一組。',
      '40bb 拿 ATs，跟注比加到 8.6bb 多 0.122bb。100bb 在加到 10.5bb 和平跟之間只差 0.001bb，已經接近收斂誤差。實戰記得要補看 ATo，比記住 ATs 打九成還是八成更有用。'
    ],chart:chart('把 ATs 和 ATo 分開看，小盲各跟幾組？',()=>dry.slice(1).flatMap(m=>
      ['ATs','ATo'].map(h=>[label(m)+' '+h,handCombos(caller(m),h,'C')])),
      '這裡還沒有發公共牌。等你自己拿了 AT，還需要扣掉和你撞到的組合。','call',' 組',2)},
    {title:'換回 CO，最該注意哪一批牌跟進來了？',paragraphs:[
      '100bb 小盲拿 AQo 有 46.5% 平跟。這十二組牌，40bb 一組也沒跟。AJo 的平跟也從三成增加到四成半，連 AKo 都會跟一小部分。',
      '有個看起來很奇怪的地方。100bb 小盲拿 AJs 只有 9% 平跟，AJo 平跟的比例是它的五倍。如果你想知道自己拿 AT 翻到頂對會不會被壓制，光盯著 AJs 這一手看，可能又會看錯方向。'
    ],chart:chart('小盲拿 AQo 和 AJs，翻前會跟幾成？',()=>dry.flatMap(m=>['AQo','AJs'].map(h=>
      [label(m)+' '+h,rate(caller(m),'C',h)])),
      '40bb 的 AQo 有 85% 全下，另外 15% 加到 8.6bb，所以單次加注底池裡碰不到它。','call')},
    {title:'兩張 A 已經看得到，還有幾組好踢腳？',paragraphs:[
      '你拿著 A♠️T♠️，桌上有 A❤️。剩下可以給小盲的 A 只有 A🔷 和 A☘️。兩張 A 各自能配三張不同花的 Q，AQo 從十二組剩六組。',
      '100bb，六組乘上 46.5%，有 2.79 組 AQo。同樣方法算 AJo 有 2.7 組，AKo 有 0.45 組。再加兩組 AJs 乘上 9%，合計 6.12 組踢腳比你大。',
      '35bb 只剩兩組 AJs 各乘上 2.6%，合計 0.052 組。用牌桌上的語言講，對手只中一對 A，又有更好的踢腳，這個組合在 35bb 很少出現。'
    ],chart:chart('小盲的一對 A，踢腳是 J、Q 或 K 的有幾組？',()=>dry.map(m=>[label(m),
      count(topAces(m),higher)]),
      '40bb 到 100bb，多出 4.32 組。只看 AJs，多出來的只有 0.18 組。',null,' 組',2)},
    {title:'那一對 A 裡面，有幾成比你大？',paragraphs:[
      '把剛才那三個數字，各自除以小盲只中一對 A 的組數。A7 和 A2 已經是兩對，要排除。小盲和你一樣拿 AT，還是一對 A，也要放在分母裡。',
      '35bb 只有不到 1%。40bb 約一成，100bb 變成接近三成。即使你完全看不出對手翻前多跟多少，頂對的對抗已經不一樣。'
    ],chart:chart('已知小盲只有一對 A，踢腳比 T 大的機會',()=>dry.map(m=>[label(m),portion(topAces(m),higher)]),
      '這裡的條件是小盲翻前平跟、翻牌只中一對 A。還沒按過牌或面對下注的回應再篩一次。')},
    {title:'如果兩家只有頂對，一路攤牌能分到多少？',paragraphs:[
      '領先對方的踢腳，還是會輸。你拿 AT，對方拿 A9，轉牌出 9 就能反超。你落後 AJ，轉牌來 T 也可以換你高興。兩邊都拿 AT，有時會分池，有時有人會跑出後門花。',
      '把每一組對手牌都發完 990 種轉河。對手只拿一對 A 時，35bb 你能分到約 72%，100bb 只剩約 56%。'
    ],chart:chart('A♠️T♠️ 在 A❤️7🔷2☘️ 上，對小盲其他頂對的攤牌權益',()=>tenVersus(single).map((v,i)=>[label(dry[i]),v]),
      '平分時每邊各算半池。先把所有牌發完，暫時不加上後面兩街有人下注或棄牌。')},
    {title:'為什麼回到整段範圍，兩桌又只差 3%？',paragraphs:[
      '還有一大群小盲同樣會跟進來的牌沒有算。KQ、QJ、T9、55，翻牌你都大幅領先。把這些牌、兩對和暗三條放回去，35bb 你有約 87% 權益，100bb 也還有 84%。',
      '再做一次對照。兩家都照原來的範圍打到翻牌，只把小盲的 AK、AQ 和 AJ 暫時拿掉。三桌又都變成 86% 到 87% 左右。',
      '如果你想連打幾條街，問題就在那些比較差的牌願意跟注幾次。面對第一注，KQ 可能就棄牌了，A8 或 A9 可能還肯跟注。打到第三注，留下來的牌裡還能找出哪些比較小的 A？'
    ],chart:chart('先對小盲全部平跟的牌，再拿掉大踢腳的 A',()=>[false,true].flatMap(omit=>
      tenVersus(omit?r=>!higher(r):undefined).map((v,i)=>[label(dry[i])+(omit?' 去掉 AJ 到 AK':' 全部'),v])),
      '這組對照只拿掉三種頂對。小盲實際會不會跟到河牌，還要看後面的公共牌和下注尺寸。',null,'%',2)},
    {title:'看看 CO 實際會怎麼打這張翻牌',paragraphs:[
      '固定 A❤️7🔷2☘️。小盲過牌後，CO 在 35bb 會打約 82%，40bb 降到 71%，100bb 只有 44%。',
      '40bb 和 100bb 都是 6.6bb 的底池，後面還有約 38bb 和 98bb。你在翻牌多下一注，想再打兩條街的時候，深碼還有更多空間能被加注。這時候對面有哪些能把底池造大的牌，和剛才那些頂對一樣重要。'
    ],chart:chart('同一張彩虹 A72，小盲過牌後 CO 多常下注？',()=>dry.map(m=>[label(m),betAfterCheck(m)]),
      '這些是 CO 所有手牌的平均，不能直接拿來決定 AT 要打幾次。前面只分析了一批會影響對手跟注意願的牌。','raise')},
    {title:'只換掉那張 2，問題又不一樣了',paragraphs:[
      '回到 40bb，把 2☘️ 換成 9☘️。小盲會用哪些 AJ、AQ、AK 跟進來並沒有變，可是 CO 整段的延續下注從約 71% 上升到 89%。',
      'CO 翻前沒有開 A2o，卻有 A9o。公共牌是 A97 時能多出七組 A9o。22 在 40bb 只開一半左右，99 則是全部開。對方的小盲，原本平跟進來的三組 22 已經用不到，99 又都在翻前加注了。',
      '所以即使踢腳這一項沒變，還有第二個問題。現在哪一邊更常有兩對以上的牌，願意把底池造大？回到 AT，原本可能跟注的 A9，現在已經領先你。'
    ],chart:chart('40bb，還沒指定 AT，兩家拿到兩對以上的機會',()=>shares(dry[1],big),
      'A72 原本是小盲較常拿到兩對以上，A97 換成 CO。整段範圍更能下注，手裡那一對 A 能跟誰收費還是要另外看。',null,'%',2)}
  ],
  transfer:'小盲拿到 AT 跟得更多，代表你更能拿 AT 連續收費嗎？',
  resolution:'遇到另一手 AT 大多是分池。想再打一次價值注，先找有幾手比你差的 A 可能跟到底，再看他有哪些更強的 A 也用同樣方式走到了這裡。',
  rule:'兩桌跟注率相近時，把同花和不同花的牌分開數，再合起來看。中頂對以後，先把兩對拿走，才看得清楚踢腳的變化。'
});

const suited=cutoffs('mono','ip').slice(0,2),middle=suited[1];
const straightFlush=r=>r.category===8;
const red=r=>r.category===5;
const flushOrBetter=r=>red(r)||straightFlush(r);
const ak='AhKh',aj='AhJh';
const t98=()=>sample(middle).item.board;
const redRange=(h,b=t98())=>range(middle,'SB',b,h);
const redCount=(h,b,keep)=>count(redRange(h,b),keep);
const twoFlushes=(h,keep)=>boards(middle).map(row=>
  [rank(row.board)+(keep?' 對同花以上':' 對全部'),equity(middle,'SB',row.board,h,keep)]);
const heroHearts=[[ak,'AK'],[aj,'AJ']];

const hearts=lesson('hearts',middle,'AKs',{
  series,also:[suited[0]],focusByNode:focus(suited,'QJs'),
  tags:['同花面','同花順','阻擋牌','延續下注'],
  title:'T❤️9❤️8❤️，知道對手至少有同花，你的 A high 同花怎麼只剩 22%？',
  lead:{board:'9h8h6h',hero:'CO'},holding:'AhKh',
  intro:'40bb，你在 CO 拿 A❤️K❤️ 開到 2.3bb。BTN 棄牌，小盲平跟，大盲棄牌。底池 6.6bb，翻牌先發 9❤️8❤️6❤️，再換成 T❤️9❤️8❤️。',
  question:'兩桌你都拿到 A high 同花。如果確定小盲有同花或同花順，你比較想拿 A❤️K❤️，還是把 K❤️ 換成 J❤️？',
  feedback:'在 T❤️9❤️8❤️，你拿 A❤️K❤️ 只有約 22% 權益，換成 A❤️J❤️ 卻有約 79%。先把小盲能拿到的同花順一組一組找出來，再看你的 K❤️ 把哪些願意跟注的牌也擋掉了。',
  sections:[
    {title:'先看還沒指定手牌時，誰在這兩張翻牌下注',paragraphs:[
      '9❤️8❤️6❤️，小盲全部過牌。CO 平均一百次打八十六次。換成 T❤️9❤️8❤️，小盲會先打約四次。剩下的九十六次過牌，CO 只有約 42% 延續下注。',
      '如果從發牌開始算，CO 主動下注的次數從約八十六次降到四十一次。兩張都是同花面，中間只換一張牌。'
    ],chart:chart('40bb，每發一百次翻牌，兩家各有幾次下第一注？',()=>firstBets(middle),
      '這裡用整段範圍比較。小盲已經打過的時候，CO 接下來若加注，不會算進下第一注的次數。','raise',' 次')},
    {title:'哪一種注變少了？',paragraphs:[
      '改從小盲已經過牌的時候算。986 上 CO 有約 30% 打超過 40% 底池，T98 上只剩約 3%。小注也少了，但差距沒有這麼大。',
      '當你想打更大的注，拿一手 A high 同花會很希望對方有次一級的同花。現在來看看，這個願望在兩張翻牌上容不容易實現。'
    ],chart:chart('小盲過牌以後，CO 在兩張同花面上打多大？',()=>sizes(middle,'986','T98'),
      '大於 40% 底池的部分合併計算。先看最強的一層，兩家各有什麼同花順。','raise')},
    {title:'在 986 要湊同花順，手裡一定要有 7❤️',paragraphs:[
      '9❤️8❤️6❤️，可以配 T❤️7❤️ 或 7❤️5❤️。CO 兩手都會開。小盲面對 2.3bb，T7s 和 75s 都沒有平跟。',
      '換成 T❤️9❤️8❤️，這次有三種。Q❤️J❤️、J❤️7❤️、7❤️6❤️。CO 三組都有。小盲沒有跟 J7s，卻有 91% 跟 QJs，76s 全部跟注。加起來 1.91 組。',
      '如果只把自己的牌攤開，CO 的同花順明明更多了。真正改變這手 A high 同花處境的，是小盲從一組同花順都沒有，變成快兩組。'
    ],chart:chart('還沒拿走你的手牌，兩家各有幾組同花順？',()=>boards(middle).flatMap(({board})=>
      ['CO','SB'].map(seat=>[seat+' '+rank(board),count(range(middle,seat,board),straightFlush)])),
      '翻前 75s 在 40bb 的 CO 只開 64%。指定兩張紅心，最多只有一組，再乘上開池頻率，和 T7s 合計 1.64 組。',null,' 組',2)},
    {title:'碰上 7❤️6❤️，還有一次可以贏',paragraphs:[
      'T❤️9❤️8❤️，對面 Q❤️J❤️。你手裡的 A❤️K❤️ 想做皇家同花順，缺的就是這兩張牌，已經沒有辦法贏了。',
      '換成 7❤️6❤️，Q❤️ 和 J❤️ 都還在。轉河兩張一起來，你有皇家同花順。四十五張沒看到的牌任取兩張，990 種裡面只有這一種。',
      '如果把你的 K❤️ 改成 J❤️，現在對面還是 7❤️6❤️。只要來一張 Q❤️ 就成了 Q high 同花順，另一張隨便發都能贏。所以能贏的轉河從一種變成四十四種。'
    ],chart:chart('T❤️9❤️8❤️，指定兩家各拿兩張紅心，你能分到多少？',()=>[
      ['AK 對 QJ',showdown(t98(),ak,'QhJh')],['AK 對 76',showdown(t98(),ak,'7h6h')],
      ['AJ 對 76',showdown(t98(),aj,'7h6h')]
    ],'只有這三列先指定了對手的手牌。接下來讓他拿回所有能跟進來的同花。',null,'%',2)},
    {title:'拿著 A❤️K❤️，還剩多少較小的同花？',paragraphs:[
      '先看 T❤️9❤️8❤️。任何拿 A❤️、K❤️ 做的同花都遇不到。Q❤️J❤️ 已經是同花順。剩下小盲會跟的普通同花，只有 Q❤️7❤️、Q❤️6❤️、6❤️5❤️。',
      '它們在翻前分別有 35%、8%、17.5% 平跟。所以這三手加起來，平均只有 0.605 組。再把剛才的 1.91 組同花順放回來。'
    ],chart:chart('CO 拿 A❤️K❤️，扣掉撞牌後小盲各剩幾組？',()=>[red,straightFlush].flatMap(keep=>
      boards(middle).map(({board})=>[rank(board)+(keep===red?' 同花':' 同花順'),redCount(ak,board,keep)])),
      '986 上有兩組多的小同花可以贏。T98 連一組都湊不到，還有接近兩組已經打贏你。',null,' 組')},
    {title:'原本九成五的權益，怎麼只剩兩成多？',paragraphs:[
      '先讓小盲拿所有翻前平跟的牌。兩張翻牌你都有超過 95% 權益，對手手裡還有不少拿一張紅心、甚至一張都沒有的牌。',
      '接著只保留翻牌就有同花或同花順的對手。986 上你還有約 93%。T98 卻只剩約 22%。對面普通同花即使現在輸，有些轉河也會補成同花順。',
      '所以這個 22% 需要一個很強的前提。你已經知道他至少有同花。牌桌上光是遇到一次跟注，還不能替對手做這個假設。'
    ],chart:chart('你的 A❤️K❤️ 面對小盲兩種不同範圍',()=>[...twoFlushes(ak),...twoFlushes(ak,flushOrBetter)],
      '每一組對手牌都按翻前的平跟頻率加權，並各自發完 990 種轉河。',null,'%',2)},
    {title:'K❤️ 換成 J❤️，一次改變兩件事',paragraphs:[
      '先拿走 J❤️。小盲原本的 Q❤️J❤️ 消失，只剩 7❤️6❤️ 那一組同花順。這個變化很直覺。',
      '再把 K❤️ 還給他。K❤️Q❤️、K❤️7❤️、K❤️6❤️、K❤️5❤️、K❤️4❤️ 都能回來。光是 K❤️6❤️ 就有完整一組。剛才只有 0.605 組的普通同花，現在變成 3.685 組。'
    ],chart:chart('T❤️9❤️8❤️，換掉你的第二張紅心，對面的牌怎麼變？',()=>[red,straightFlush].flatMap(keep=>
      heroHearts.map(([h,key])=>[key+(keep===red?' 留同花':' 留同花順'),count(redRange(h),keep)])),
      '你換掉一張牌，同時減少會贏你的對手，增加會輸你的對手。',null,' 組')},
    {title:'知道對面有同花以上，哪一手最不想拿？',paragraphs:[
      '拿 A❤️K❤️，小盲有同花以上時，大約四次有三次是同花順。改拿 A❤️J❤️，降成約五次一次。再想想上一節，對手手裡那些多出來的同花，正是你希望他拿來跟注的牌。',
      '如果對手有很多 K high 同花願意跟注，手上的 K❤️ 就很礙事。下次想打一個大注，可以先把兩三手期待他跟的牌講出來，再檢查自己有沒有擋住它們。'
    ],chart:chart('在小盲所有同花和同花順裡，同花順占多少？',()=>heroHearts.map(([h,key])=>
      ['CO '+key,portion(redRange(h).filter(flushOrBetter),straightFlush)]),
      '分母只留下小盲已經成花的牌，兩列都用同一張 T❤️9❤️8❤️。')},
    {title:'到底該用哪個數字來做決定？',paragraphs:[
      '假設有一天你碰到一位翻牌全下時一定有同花以上的對手。你想先看 A❤️K❤️ 對上這批牌還有多少權益，再拿來和跟注需要的勝率比。',
      '可是現在才剛發翻牌，對手還沒做那個動作。把他所有平跟的牌放回來，AK 和 AJ 又只差 1% 以上。要評估下注，還得問他拿哪些牌跟注、加注或棄牌，以及你打算怎麼回應他的加注。'
    ],chart:chart('T❤️9❤️8❤️，知道對方有同花以上，和完全沒看手牌時的差別',()=>[true,false].flatMap(known=>
      heroHearts.map(([h,key])=>[key+(known?' 對同花以上':' 對全部'),equity(middle,'SB',t98(),h,known?flushOrBetter:undefined)])),
      '這裡不假設小盲實際全下的範圍。只要他還有可能拿別的牌這樣打，權益就要重新算。')},
    {title:'把籌碼減到 35bb，還會差這麼多嗎？',paragraphs:[
      '35bb CO 開到 2.2bb。小盲拿 QJs 幾乎全部跟注，76s 也全部跟注。同花順的組數其實還多一點。可是 A❤️K❤️ 碰到同花以上，權益從約 22% 回到約 48%。',
      '原因在另一邊。Q6s 跟注從 8% 變成 61%，65s 從 17.5% 變成 72.8%。原本不到一組的普通同花，現在有 2.11 組，比接近兩組的同花順還多一點。',
      '下次有人問你，A high 同花的第二張牌到底有沒有用，可以先問他的範圍裡，願意跟注的第二大同花還剩多少。'
    ],chart:chart('仍然是 T❤️9❤️8❤️，只對小盲同花以上的牌',()=>heroHearts.flatMap(([h,key])=>
      suited.map(m=>[label(m)+' '+key,equity(m,'SB',t98(),h,flushOrBetter)])),
      '35bb 和 40bb 連開池尺寸都有差。先查每一手牌實際跟了多少，才知道是哪一群對手回到這張翻牌。',null,'%',2)}
  ],
  transfer:'40bb，在 9❤️8❤️6❤️ 上對面沒有同花順。A❤️K❤️ 對另一副同花一定是 100% 嗎？',
  resolution:'小盲還有 Q❤️7❤️。轉牌來 5❤️，對方就能湊出 5 到 9 的同花順。現在沒人贏你，和發完兩張都不可能輸，是不同的問題。',
  rule:'先數你擋掉幾手比你強的牌，再數你擋掉幾手想留住的牌。打到大底池，兩邊都要算。'
});

const highTwins=cutoffs('pairHigh').slice(0,2),tenPair=highTwins[0];
const kickers=[['AT','TsAc'],['QT','TsQc']];
const jtt=m=>sample(m).item.board;
const bothTrips=keep=>kickers.flatMap(([name,h])=>boards(tenPair).map(({board})=>
  [name+' 在 '+rank(board),equity(tenPair,'CO',board,h,keep)]));
const fixQueen=r=>!/(Ac|Qc)/.test(r.combo);
const noGutshot=r=>!/^(AK|K9)/.test(r.hand);
const redraw=(m,cases)=>cases.flatMap(([scenario,keep])=>kickers.map(([name,h])=>
  [scenario+' '+name,equity(m,'CO',jtt(m),h,keep)]));
const equalCards=[['共同的牌',fixQueen],['去掉 AK、K9',r=>fixQueen(r)&&noGutshot(r)]];

const trips=lesson('trips',tenPair,'QTo',{
  series,also:[highTwins[1]],replayFrom:caller(tenPair),
  tags:['高疊牌面','三條','卡順','踢腳','領打'],
  title:'JTT 翻到三條，為什麼 QT 比 AT 還多一點權益？',
  lead:{board:'ThTd2h',hero:'SB'},holding:'TsQc',
  intro:'35bb，CO 開到 2.2bb，BTN 棄牌。你在小盲拿 T♠️Q☘️ 平跟，大盲棄牌。底池 6.4bb。先看 T❤️T🔷2❤️，然後把 2❤️ 換成 J❤️。',
  question:'兩次都翻到三條 T。把 Q☘️ 換成 A☘️，總是比較好嗎？',
  feedback:'如果 CO 也有三條 T，拿 A 當然好。但如果他拿的是 AK 或 K9，轉牌來 Q 的時候就有意思了。先看兩家翻前留下什麼，再把這兩手單獨拿出來發一次轉牌。',
  sections:[
    {title:'小盲在 TT2 常常先打，換到 JTT 卻很少',paragraphs:[
      '35bb，TT2 上小盲有約 44% 會自己先下注，到 JTT 只剩約 7%。40bb 開池改到 2.3bb，兩張翻牌也有很接近的落差。',
      '先看最簡單的理由。會不會是把 2 換成 J，小盲就很難拿到一張 T？35bb，算進三條和更好的成牌，小盲從約 15% 降到 13%，兩張翻牌仍然都比 CO 高。'
    ],chart:chart('翻牌小盲先動，有幾成領打？',()=>highTwins.flatMap(m=>
      boards(m).map(row=>[label(m)+' '+rank(row.board),row.bet])),
      '兩個深度，小盲在這兩張翻牌的下注都不超過 40% 底池。','raise')},
    {title:'再往上看一層，誰的葫蘆變多了？',paragraphs:[
      '35bb，在 TT2 上，兩家拿 22 都能做葫蘆。小盲三組全部跟注，CO 的 22 大約開八成，平均帶進來 2.51 組。CO 雖然還有一組 TT，除以整段範圍，葫蘆以上的比例仍然是小盲比較高。',
      '換成 JTT，CO 現在有三組 JJ、六組 JT，還有一組 TT。小盲的 JJ、TT 和 JTs 在這裡都沒有平跟。JTo 只剩四種花色搭配，每一組約有三分之二平跟。',
      '所以把所有三條都算進去，小盲兩桌看起來都有不錯的牌。把葫蘆和四條拉出來，JTT 就變成 CO 比較常拿到。'
    ],chart:chart('35bb，葫蘆或四條占各自範圍多少？',()=>shares(tenPair,r=>r.category>=6),
      'J❤️T❤️T🔷 上剩兩張 T 和三張 J。六種搭配扣掉兩種同花，才是小盲可以拿到的四組 JTo。',null,'%',2)},
    {title:'回到你手裡的三條，先看翻前會跟多少',paragraphs:[
      '35bb，ATo 約有 68% 跟，剩下加到 8.3bb。QTo 有六成跟、四成加注。同樣是三條，這次角度換成比較兩張踢腳能做什麼。',
      '下面固定 T♠️，另一張只在 A☘️ 和 Q☘️ 之間換。兩手都沒有紅心，也都沒有機會跑出後門花。'
    ],chart:chart('小盲遇到 CO 開池，ATo 和 QTo 翻前多常平跟？',()=>highTwins.flatMap(m=>
      kickers.map(([name])=>[label(m)+' '+name+'o',rate(caller(m),'C',name+'o')])),
      '40bb 這兩手也都能平跟。先沿著 35bb 走到底，再拿 40bb 的牌驗證。','call')},
    {title:'發完轉河，哪一副三條分得多？',paragraphs:[
      'TT2 上，AT 約有 91.4% 權益，QT 約 90.8%。兩手都很強，踢腳大的那一手多一點。',
      '到了 JTT，AT 降成約 85.4%，QT 卻有約 86.6%。差距只有 1% 以上，值得問的是為什麼順序會換過來。'
    ],chart:chart('35bb，兩副三條各自對 CO 全部開池的牌',()=>bothTrips(),
      '用翻前每一手牌的開池頻率加權。翻牌下注和過牌會怎麼分，要和這裡的攤牌權益分開看。')},
    {title:'先讓對面也拿三條 T',paragraphs:[
      '你拿 QT，CO 拿 AT 或 KT，現在就已經落後。反過來，你拿 AT，CO 可以拿著 KT、QT、T9 輸給你。這才是通常在講的踢腳大小。',
      '只留下對面也剛好是三條的牌，JTT 上 AT 可以分約 72%，QT 不到一半。所以要找 QT 為什麼能追過 AT，還得去看其他的對手。'
    ],chart:chart('只留對方也拿到三條的情況',()=>bothTrips(r=>r.category===3),
      '在 JTT 上，JT 已經是葫蘆，這一步不算。')},
    {title:'讓對手拿 K9，再把轉牌發成 Q',paragraphs:[
      'J❤️T❤️T🔷，CO 拿 K♠️9☘️，需要一張 Q 做順子。轉牌 Q🔷。你拿 T♠️A☘️，對方已經用 9 到 K 的順子超過你。換成 T♠️Q☘️，現在變成你有三張 T 帶一對 Q 的葫蘆。',
      'CO 拿 A♠️K🔷 也是一樣。那張 Q🔷 給他最大的順子，卻也剛好讓你的 QT 補到葫蘆。對面等的牌，剛好也是你要的牌。',
      '拿 AT 遇到 K9 還有幾張河牌能救？一張 T、三張 J、三張 Q、三張 A 能做四條或葫蘆。再加三張 K，讓你的 A 接上最大的順子。四十四張裡有十三張能贏。'
    ],chart:chart('已經發出 Q🔷，面對兩副順子，還能分到多少？',()=>[['K9','Ks9c'],['AK','AsKd']].flatMap(([other,k])=>
      kickers.map(([name,h])=>[name+' 對 '+other,showdown(jtt(tenPair)+'Qd',h,k)])),
      '這次只剩一張河牌。指定對手兩張牌後，每次都發完剩下的四十四張。',null,'%',2)},
    {title:'換一組對手，效果也可以反過來',paragraphs:[
      '把對面的牌換成 K♠️Q🔷。他現在可以等 9 或 A 做順子。轉牌來一張 A♠️，這次拿到葫蘆的是 AT，QT 才是後面追的那一手。',
      '所以不能說 Q 踢腳比 A 好。你要知道對方拿多少 AK、K9，又拿多少 KQ，以及這些牌有多少真能走到你正在研究的那一步。'
    ],chart:chart('轉牌換成 A♠️，對面拿 K♠️Q🔷',()=>kickers.map(([name,h])=>
      [name+' 對 KQ',showdown(jtt(tenPair)+'As',h,'KsQd')]),
      'KQ 還能等 9，這張 A 只解釋其中一條路。下面把所有轉河放回去。')},
    {title:'兩次比較，能不能讓 CO 拿完全相同的牌？',paragraphs:[
      '剛才換掉你手裡的 A☘️，對手就多了 A☘️ 可以用，卻少了 Q☘️。直接比較兩次權益，其實連對手能拿的牌都不同。',
      '做一個對照。兩次都只留 CO 沒拿 A☘️、也沒拿 Q☘️ 的牌。兩邊都剩約 334.5 組，現在每一手對手牌、每一組花色和開池權重都對得起來。'
    ],chart:chart('JTT 上，CO 可能拿到的牌有幾組？',()=>[false,true].flatMap(fix=>
      kickers.map(([name,h])=>[name+(fix?' 共同的牌':' 原本'),count(range(tenPair,'CO',jtt(tenPair),h),fix?fixQueen:()=>true)])),
      '只限制對手的手牌。轉河還是從兩家手牌和翻牌以外的四十五張裡面發。',null,' 組')},
    {title:'拿走 AK 和 K9，順序會不會再換回來？',paragraphs:[
      '先用兩邊都有的牌算一遍，QT 比 AT 多約 0.5%。接著把 AK 和 K9 暫時拿掉。AK 少了一張 A☘️，還有十二組。K9 有十六組，合計拿掉二十八組。',
      '結果真的換回來了。對上相同的那批對手，少掉這二十八組，變成 AT 比 QT 多約 0.5%。'
    ],chart:chart('35bb，先固定對手牌，再去掉兩種等 Q 的卡順',()=>redraw(tenPair,equalCards),
      '保留 KQ，讓剛才轉牌 A♠️ 那條路仍然存在。')},
    {title:'如果不先固定對手呢？',paragraphs:[
      '回到各自可能遇到的對手，先不管兩張梅花的差異。這次拿走 AK 和 K9，差距有縮小，卻沒有換邊。QT 還多約 0.25%。',
      '兩種對照回答的問題不同。剛才先固定對方的牌，是想知道踢腳本身能多做什麼。現在這個算法也把你換一張牌之後，對手會多拿哪些、少拿哪些算了進來。'
    ],chart:chart('35bb，保留原本的撞牌差異，再拿走 AK 和 K9',()=>redraw(tenPair,[['原本'],['去掉 AK、K9',noGutshot]]),
      'AK 和 K9 能解釋一部分差距。直接回到兩家都能拿的牌，還有其他影響。')},
    {title:'40bb 再看一次',paragraphs:[
      'CO 改開到 2.3bb，小盲用 ATo 平跟的比例少了不少。翻牌發 J❤️T❤️T🔷，剛才那個現象還在嗎？',
      '對原來所有開池的牌，QT 稍微多一點。讓 CO 兩次拿完全相同的牌，仍然是 QT 多一點。在這個條件下拿走 AK 和 K9，又回到 AT 多一點。',
      '實戰拿三條對上卡順，先想對手願意跟多大看轉牌。萬一他補成順子，自己又會跟多大的注。要注意的正是那些看起來嚇人，卻會讓你補成更大牌的轉牌。'
    ],chart:chart('40bb 的 JTT，三種對照各算一次',()=>redraw(highTwins[1],[['原本'],...equalCards]),
      '這個差距用來理解牌和牌之間的關係。要選擇領打還是過牌，還需要完整的下注和回應策略。',null,'%',2)}
  ],
  transfer:'對面換成 AQ，在 JTT 上等 K 做順子，三條 T 配哪張踢腳也有同樣的效果？',
  resolution:'配 K。來一張 K，對面用 AQ 做最大的順子，你的 KT 同時變成三張 T 帶一對 K 的葫蘆。',
  rule:'先比較兩家都拿三條時誰的踢腳大，再看對面還有哪些聽牌，補到時會不會剛好讓你做出葫蘆。'
});

const lowTwins=cutoffs('pairLow','ip').slice(1),deep=lowTwins[1];
const hitHigh=(r,b)=>r.category===2&&r.hand.includes(b[0]);
const over=(r,b)=>r.category===2&&r.hand.length===2&&ranks.indexOf(r.hand[0])<ranks.indexOf(b[0]);
const oneOrOver=(r,b)=>hitHigh(r,b)||over(r,b);
const pairs=[['AA','AsAc'],['QQ','QsQc'],['88','8s8c']];
const pairsOnTwos=keep=>pairs.flatMap(([name,h])=>boards(deep).map(({board})=>
  [name+' 在 '+rank(board),equity(deep,'SB',board,h,keep?r=>keep(r,board):undefined)]));

const twos=lesson('twos',deep,'QQ',{
  series,also:[lowTwins[0]],focusByNode:focus(lowTwins,['KJo','A9o']),
  tags:['低疊牌面','口袋對','超對','延續下注'],
  title:'從 K22 換成 922，QQ 變成超對，為什麼連 88 都更好打？',
  lead:{board:'Kh2h2d',hero:'CO',afterCheck:true},
  intro:'100bb，CO 開到 2.3bb，BTN 棄牌，小盲跟，大盲棄牌。底池 6.6bb。你在 CO，先看 K❤️2❤️2🔷，再把 K❤️ 換成 9❤️。兩次小盲都過牌。',
  question:'你手裡的 QQ 在第一張翻牌輸給一張 K，第二張卻打得贏一張 9。如果你拿 88，兩桌都輸，應該就差不多了吧？',
  feedback:'換到 922，QQ 多約 14%，88 也多約 8%。先找出一張 K 和一張 9 在小盲的手裡各有多少，再來看這兩副口袋對是從哪些牌身上賺到的。',
  sections:[
    {title:'先數 CO 多打了幾次',paragraphs:[
      '小盲過牌以後，CO 在 K22 約有 38% 下注，換成 922 有約 86%。如果每一百次多打四十八次，會不會都是一筆很小的注？',
      '小注確實多了約二十八次，還有約二十次是打超過 40% 底池。兩種下注都有增加。'
    ],chart:chart('100bb，小盲過牌，CO 在兩張翻牌上怎麼下注？',()=>sizes(deep,'K22','922'),
      '先看最強的牌有沒有跟著往 CO 這邊移動。','raise')},
    {title:'哪張翻牌，小盲更容易拿到三條以上？',paragraphs:[
      '兩桌都有 22、A2s 和 K2s。翻前小盲的 KK 沒有平跟，99 卻有 40.5% 跟。發出 9❤️，剩下三組 99，平均帶進來 1.215 組葫蘆。',
      'CO 拿到三條以上的機會在兩張翻牌上差不多，小盲反而在 922 拿到更多。只看誰比較有機會打出超大的底池，沒有辦法解釋 CO 為什麼多打這麼多次。'
    ],chart:chart('三條、葫蘆和四條合計占各自範圍多少？',()=>shares(deep,r=>r.category>=3),
      'K2s 在 K22 已經是葫蘆，在 922 是三條。兩張翻牌都算在這一群裡。')},
    {title:'往下看，哪一家更容易配到旁邊那一張？',paragraphs:[
      '在 K22 上拿 KJ，現在的五張牌是兩張 K、兩張 2 和一張 J。下面把這種手牌都叫作中 K。K2 已經是葫蘆，KK 也是，這一步先不算。',
      '照同樣的方式看 922 上有幾手中 9。小盲中 K 有將近 19%，中 9 卻只有約 9%。CO 也有減少，但只從約 18% 降到 14%。'
    ],chart:chart('剛好配到一張 K 或 9，兩家各有多少？',()=>shares(deep,hitHigh),
      '接著查小盲少掉的那 10%，差在同花牌多，還是不同花牌多。')},
    {title:'小盲有哪些不同花的 K 會跟？',paragraphs:[
      '100bb，CO 開池，小盲可以用 AKo、KQo、KJo、KTo 平跟一部分。光是 KJo 就跟 79.5%。看到一張公共牌 K，剩下三張 K 各能配三張不同花的 J，九組乘上 79.5%，還有七組多。',
      '到了 922，小盲能平跟進來而且中 9 的不同花牌只剩 A9o。九組乘上 65.5%，剩不到六組。光是剛才的 KJo 就已經比它多。'
    ],chart:chart('小盲剛好中 K 或 9，同花和不同花各有幾組？',()=>boards(deep).flatMap(({board})=>
      [['s','同花'],['o','不同花']].map(([s,name])=>[rank(board)+' '+name,
        count(range(deep,'SB',board),r=>hitHigh(r,board)&&r.hand.endsWith(s))])),
      '這裡的同花是指翻前兩張手牌同花色。中 K 的不同花牌合計將近十九組，是中 9 的三倍多。',null,' 組')},
    {title:'哪一家還能拿到比它更大的口袋對？',paragraphs:[
      '在 K22，超對只有 AA。換成 922，AA、KK、QQ、JJ、TT 都是超對。CO 這五手都全開，每一手六組，加起來三十組。',
      '小盲沒有拿 AA、KK、QQ 平跟，JJ 只跟 8.5%，TT 跟 34.5%。六組乘上各自的比例，兩手加起來也只有 2.58 組。'
    ],chart:chart('超對占兩家翻前範圍扣掉公共牌後的幾成？',()=>shares(deep,over),
      'CO 可以多拿四種超對，小盲能多帶進來的好牌少很多。')},
    {title:'現在把兩群牌加起來',paragraphs:[
      '把剛好中 K 或中 9 的牌，加上超對。前面算過的三條、葫蘆和四條仍然放旁邊。這一群牌常見的問題是，下注以後能不能讓更小的對子繼續？',
      'K22 上兩家都約 19%。到了 922，CO 有約 20%，小盲只剩約 10%。CO 自己的比例只多一點，真正拉開距離的是小盲手上少了很多能對抗的牌。'
    ],chart:chart('剛好中旁邊那張牌，或拿著超對',()=>shares(deep,oneOrOver),
      '如果你在小盲拿著 55，打 K22 要對付 CO 的 K，打 922 要對付 CO 的 9 和一大批超對。')},
    {title:'回到手裡的 QQ 和 88',paragraphs:[
      '先固定小盲拿 K♠️A🔷。你拿 QQ 或 88 都落後。把小盲和桌上的 K 同時換成 9。這次小盲拿 9♠️A🔷，QQ 能打贏他，88 還是輸。',
      '如果你只盯著這一種對手，會覺得 QQ 好打很多，88 則幾乎沒差。這個直覺有一個沒說出口的假設。你每一桌都讓小盲剛好配到一張。'
    ],chart:chart('K22 對 K♠️A🔷，922 對 9♠️A🔷，你的攤牌權益',()=>pairs.slice(1).flatMap(([name,h])=>
      boards(deep).map(({board},i)=>[name+' 在 '+rank(board),showdown(board,h,i?'9sAd':'KsAd')])),
      '你的兩張口袋對都用黑桃和梅花。每一組對照都把剩下的轉河發完。')},
    {title:'讓小盲拿回所有平跟的牌',paragraphs:[
      'AA 兩桌都有約九成權益。QQ 從約 70% 提高到約 84%。88 也從 61% 提高到接近 69%。',
      '如果 88 幾乎沒有任何機會贏那張 K 或 9，多出來的 8% 從哪裡來？我們把剛才的小盲拆成兩群重算。'
    ],chart:chart('100bb，CO 三副口袋對各自對小盲整段範圍',()=>pairsOnTwos(),
      'AA 兩桌都領先一張 K 或 9。88 兩桌都落後。夾在中間的 QQ，剛好是從落後變領先。')},
    {title:'第一群，對面剛好配到那張 K 或 9',paragraphs:[
      '小盲拿所有中 K 的牌，88 的權益約 8%。換成所有中 9 的牌，88 也只有約 8%。這和剛才固定一位對手的結果很像。',
      'QQ 就差很多。從只剩約 8% 變成約 84%。這是為什麼在 922 上會想拿 QQ 跟 A9、K9、Q9 收費，到了 K22，卻希望中 K 的牌別把底池打得太大。'
    ],chart:chart('小盲只留剛好中 K 或中 9 的牌',()=>pairsOnTwos(hitHigh),
      'QQ 和 88 的差別，現在已經看得很清楚。再來找 88 多出來的權益。')},
    {title:'第二群，把中 K 或中 9 的牌全部拿走',paragraphs:[
      '小盲沒有剛好中那一張，88 對上剩下的牌，兩桌都能分到約 74%。這一群裡有小的口袋對、沒中對的兩張高牌，還有剛才留下來的三條和葫蘆。',
      '所以 88 遇到第一群，兩桌約 8%。遇到第二群，兩桌約 74%。兩邊各自都差不多，合在一起怎麼會差 8%？'
    ],chart:chart('小盲排除剛好中 K 或中 9 的牌，其他都留下',()=>pairsOnTwos((r,b)=>!hitHigh(r,b)),
      '如果第一群在兩張翻牌出現的機會不一樣，兩個數字就不能拿相同的比例來平均。')},
    {title:'你拿 88，分別有幾成會撞到第一群？',paragraphs:[
      '還記得一開始，小盲中 K 的機會大約是中 9 的兩倍嗎？現在把你手上的 8♠️8☘️ 扣掉，再算一次。K22 約 19% 會遇到第一群，922 不到 9%。',
      '想像發一百次翻牌，原本大約十九次只能分到 8%，現在只剩九次左右。少掉的十次，改成分到約 74%。再加上第二群本身多出的一點點，就差不多是剛才的 8% 了。',
      'QQ 的情況又不同。到了 922，QQ 對兩群都約有 84%。這時候就算再多碰到幾次中 9 的牌，權益也不會差太多。'
    ],chart:chart('扣掉自己兩張牌後，小盲剛好配到那一張的機會',()=>pairs.slice(1).flatMap(([name,h])=>
      boards(deep).map(({board})=>[name+' 在 '+rank(board),portion(range(deep,'SB',board,h),r=>hitHigh(r,board))])),
      '這裡是翻前平跟的牌發到這張翻牌時的估算。還沒有按照小盲翻牌過牌的比例更新。',null,'%',2)},
    {title:'把同樣的想法拿到 40bb',paragraphs:[
      '40bb 的小盲連 TT 和 JJ 都沒有平跟，KTo 和 KJo 卻還有六成左右會跟。重新把中旁邊那張牌和超對加在一起。',
      '結果還是一樣。K22 上雙方接近，922 上 CO 多出將近 10%。CO 在 40bb 和 100bb 都開到 2.3bb，兩次的起始底池一樣大。'
    ],chart:chart('40bb，剛好中 K 或 9，或拿著超對',()=>shares(lowTwins[0],oneOrOver),
      '在前面幾個例子用到的 AKo，40bb 小盲已經沒有平跟。這裡換回這桌實際會跟的所有牌。')},
    {title:'回到最初的延續下注',paragraphs:[
      '40bb 和 100bb 的 922，CO 都打約 86%。換到 K22，一桌約 49%，另一桌只剩約 38%。剛才兩群牌的差別，有助於理解為什麼兩桌都是 922 比較常打。',
      '如果你拿 88，能讓兩張沒中對的高牌棄牌，也有保護的價值。可是對面如果只剩比你大的牌願意跟注，想再多打一次，就得等新的理由。實戰回到這一手，還要看下注尺寸、轉牌和對手願意繼續的牌。'
    ],chart:chart('小盲過牌以後，CO 有多常延續下注？',()=>lowTwins.flatMap(m=>
      boards(m).map(row=>[label(m)+' '+rank(row.board),row.bet])),
      '兩桌的下注差距並不完全相同。這次拆的是牌面變化，沒有把所有深度差異都歸到口袋對。','raise')}
  ],
  transfer:'如果你發現一位小盲還會拿不少 J9o 和 T9o 跟，剛才 88 在 922 多出來的權益還會一樣多嗎？',
  resolution:'其他牌不變，多出來的 J9o 和 T9o 在 922 都會配到 9。你的 88 每次遇到它們還是落後，這張翻牌原本少碰到第一群的好處就會縮小。',
  rule:'權益提高有兩種可能。你能反超原本領先你的牌，或是對手比較少拿到那些牌。先分別算出對上各類手牌的權益，再按出現頻率加權，就能看出差別。'
});

const runs=['HJ','CO'].map(seat=>flat(seat,'run',100)),lowRun=runs[1];
const runHands=[['65','6s5s'],['A5','As5s']];
const madeStraight=r=>r.category===4;
const noWheel=r=>r.hand!=='A5o';
const fourHigh=()=>sample(lowRun).item.board;
const compareRun=fn=>runHands.flatMap(([name,h])=>runs.map(m=>[name+' 對 '+m.opener,fn(m,h)]));
const runEquity=keep=>compareRun((m,h)=>equity(m,m.opener,fourHigh(),h,keep));
const unroll=h=>[['A☘️5🔷','Ac5d'],['A❤️5❤️','Ah5h'],['6🔷5🔷','6d5d']].map(([label,k])=>
  ['對 '+label,showdown(fourHigh(),h,k)]);

const wheel=lesson('wheel',lowRun,'65s',{
  series,also:[runs[0]],replayFrom:caller(lowRun),focusByNode:Object.fromEntries(runs.map(m=>[opening(m),'A5o'])),
  tags:['三連','順子','平分底池','領打','阻擋牌'],
  title:'432 上的順子變多了，為什麼小盲拿兩種順子都想遇到 CO？',
  lead:{board:'4d3c2h',hero:'SB'},holding:'6s5s',
  intro:'100bb，CO 開到 2.3bb，BTN 棄牌。你在小盲拿 6♠️5♠️ 跟注，大盲棄牌。底池 6.6bb，翻牌 4🔷3☘️2❤️。再把開池方換成 HJ，其他位置都棄牌，仍然只剩你們兩家。',
  question:'如果已經知道對方也是順子，你想遇到 HJ 還是 CO？手裡的 6♠️ 換成 A♠️，答案還一樣嗎？',
  feedback:'兩手都比較想遇到 CO，因為多出來的順子正好是最小的那一種。可是把對方其他開池的牌放回來，兩桌只差不到 1%。先從小盲的領打開始看。',
  sections:[
    {title:'先看 543，再把 5 換成 2',paragraphs:[
      '5❤️4🔷3☘️，小盲面對 HJ 有約 48% 自己先打，面對 CO 約 43%。換成 4🔷3☘️2❤️，兩桌的領打都變少。面對 HJ 約 33%，面對 CO 只剩約 18%。',
      '這次很值得一次把兩個位置打開。兩張翻牌都是彩虹三連，開池尺寸也一樣。什麼牌在 543 還只是頂對加卡順，換成 432 就會讓其中一家突然多了七組順子？'
    ],chart:chart('100bb，面對兩個不同的開池位置，小盲多常領打？',()=>runs.flatMap(m=>
      boards(m).map(row=>['對 '+m.opener+' '+rank(row.board),row.bet])),
      '兩種翻牌各看一百次。從 543 換成 432，小盲面對 HJ 約少領打 15 次，面對 CO 約少領打 26 次。','raise')},
    {title:'翻前先挑一手，看看 HJ 和 CO 差在哪',paragraphs:[
      'A5o 在 HJ 開到 2.3bb，比棄牌少了 0.07bb。換成 CO，後面少一位對手，開池和棄牌顯示的 EV 打平。這一桌 A5o 有約六成會開。',
      'A2o 呢？這兩桌都沒有開。換成同花的 A5s 和 A2s，兩個位置全部開池。想找出剛才多出來的七組牌，現在可以先把 A5o 留著。'
    ],chart:chart('100bb，前面沒人入池，兩手不同花 A 各開幾成？',()=>runs.flatMap(m=>['A2o','A5o'].map(h=>
      [m.opener+' '+h,openRate(opening(m),h)])),
      '十二組 A5o 乘上 CO 的 59.5%，就是 7.14 組。這是一手剛好走到開池邊界的牌。','raise')},
    {title:'543 可以做三種順子，432 只有兩種',paragraphs:[
      '543 可以拿 76、62、A2。HJ 和 CO 都只開了 76s、A2s，沒有 62。四組加四組，兩邊都是八組。',
      '432 只有 65 和 A5。HJ 用 65s 和 A5s 開池，還是八組。CO 在這八組之外，多出那 7.14 組 A5o。能湊順子的點數組合少了一種，CO 帶到翻牌的順子反而接近兩倍。'
    ],chart:chart('翻牌發下來，兩家開池方各有幾組順子？',()=>runs.flatMap(m=>boards(m).map(({board})=>
      [m.opener+' '+rank(board),count(range(m,m.opener,board),madeStraight)])),
      '只扣掉公共牌，還沒有翻開小盲手上的牌。',null,' 組')},
    {title:'小盲也有這麼多 A5 嗎？',paragraphs:[
      '面對 CO，小盲 A2s 全部跟注，A5s 卻只跟 32%，另外 68% 加到 10.5bb。76s 約 47% 平跟，65s 有 51% 平跟。發 543 時，四組 A2s 加上 1.86 組 76s。發 432 時，只剩 1.28 組 A5s 和 2.04 組 65s。',
      '小盲面對 HJ 也會少帶一些順子，可是 HJ 沒有多帶那一批 A5o。432 上，面對 HJ，雙方拿到順子的機會都在 2% 左右。面對 CO，對方已經接近小盲的兩倍。',
      '這是理解小盲為什麼減少領打的一個線索。拿兩對、暗三條或一對加聽牌開始打，對面願意繼續的牌裡，已經成順子的機會會有差。'
    ],chart:chart('順子占自己翻前範圍扣掉公共牌後的比例',()=>runs.flatMap(m=>shares(m,madeStraight).map(([seat,n])=>
      [seat.startsWith('SB')?seat+' 對 '+m.opener:seat,n])),
      '組數和機會要分開。小盲在 543 上不到八組順子，除以自己的平跟範圍，比例卻比開池方高。',null,'%',2)},
    {title:'掀開自己的牌，再數一次 A5o',paragraphs:[
      '回到 4🔷3☘️2❤️。你拿 6♠️5♠️，對面沒有 5♠️ 了，還有三張 5 各可以配三張不同花的 A。九組乘上 59.5%，剩下約 5.36 組。',
      '改拿 A♠️5♠️，連 A♠️ 都不見了。三張 5 各自只有兩張不同花的 A 可以配，六組乘上 59.5%，只剩 3.57 組。'
    ],chart:chart('固定 CO 開池，看到小盲手牌後還剩多少 A5o？',()=>[['只看公共牌',''],...runHands].map(([name,h])=>
      [name,count(range(lowRun,'CO',fourHigh(),h),r=>r.hand==='A5o')]),
      '兩手都拿 5♠️，對手的 65s 和 A5s 各剩三組。一張 5 擋掉多少不同花 A，還要看你的另一張牌。',null,' 組')},
    {title:'先拿最大順子。對面最希望發出哪張牌？',paragraphs:[
      '你拿 6♠️5♠️，對面 A☘️5🔷。他想等一張 6，讓兩家都用 5 做一樣大的順子。四十五張沒看到的牌裡還有三張 6。總共 990 種轉河，扣掉兩張都沒出 6 的 861 種，有 129 種平分。',
      '如果對手是 A❤️5❤️，公共牌那張 2❤️ 還給了他後門花。十張剩下的紅心任選兩張有四十五種，其中九種包含 6❤️，本來就會平分。現在這四十五種都變成他贏。',
      '如果對手是 6🔷5🔷，點數和你完全一樣，卻只有他能用 4🔷 跑出同花。所以你連一半都分不到。'
    ],chart:chart('你拿 6♠️5♠️，三副對手順子分別讓你拿到多少？',()=>unroll('6s5s'),
      '公共牌沒有黑桃。即使轉河都是黑桃，你最多只有四張黑桃，沒有機會反過來做成同花。',null,'%',2)},
    {title:'換成最小順子，還是想碰到不同花的 A5 嗎？',paragraphs:[
      '你拿 A♠️5♠️，對面 A☘️5🔷。這次兩家不管轉河發什麼，最後一定平分。對面拿 A❤️5❤️ 才多出剛才那四十五種跑出同花的機會。',
      '若對手是 6🔷5🔷，就得靠公牌再來一張 6 才能平分。能平分的 129 種各拿半池，所以只剩大約 6.5%。'
    ],chart:chart('同樣三位對手，你改拿 A♠️5♠️',()=>unroll('As5s'),
      '面對 6🔷5🔷，6🔷 已經在他手裡。你等到剩下三張 6 的時候，不會剛好發出兩張方塊。')},
    {title:'現在只告訴你對手也有順子',paragraphs:[
      'HJ 有三組同花 65 和三組同花 A5。你拿 6♠️5♠️ 能分到約 69%，換成 A♠️5♠️ 約 27%。',
      'CO 多出來的 A5o 大多會輸給你的 6♠️5♠️。換成 A♠️5♠️，兩家都沒有後門同花的可能，最後一定分池。這兩個結果都比原來的平均好，於是你兩手順子的權益一起上升。'
    ],chart:chart('已知開池方在 432 也有順子，小盲能分到幾成？',()=>runEquity(madeStraight),
      '對面同樣拿順子，大順希望贏小順，小順希望多遇到能分池的牌。這裡兩種願望都靠 A5o 實現。')},
    {title:'試著把剛才那手 A5o 拿掉',paragraphs:[
      '暫時讓 CO 也只拿翻前開池的同花牌做順子。現在兩位對手的 65s、A5s 完全相同，連剩下的花色也一樣。',
      '兩個位置的差距會消失。這個對照可以把原因縮小到一手牌，條件是你已經知道對手有順子。'
    ],chart:chart('對手只拿 65s 和 A5s，兩桌的權益還差多少？',()=>runEquity(r=>madeStraight(r)&&noWheel(r)),
      '這裡還是只留對手有順子的情形。沒有根據他們翻牌會不會下注調整權重。')},
    {title:'如果對手沒有把牌翻給你呢？',paragraphs:[
      '你拿 6♠️5♠️，HJ 在這張翻牌也有順子的機會約 1.8%，CO 約 2.6%。換成 A♠️5♠️ 也都在 2% 左右。',
      '上一節只討論這二、三次會遇到的對手。剩下九十幾次，對方可能只有一對、兩張高牌，也可能翻到暗三條。要談整段範圍，這些都得算回去。'
    ],chart:chart('已經看到自己兩張手牌，對面開池的牌裡有幾成是順子？',()=>compareRun((m,h)=>
      portion(range(m,m.opener,fourHigh(),h),madeStraight)),
      '這次分母包含所有開池的牌。你自己拿到 5，已經先擋住一部分順子。')},
    {title:'把對手其他牌全部放回去',paragraphs:[
      '你的 65 對 HJ 和 CO 都有約 96% 權益，A5 對兩家也都在 92% 左右。對面多一些本來可以分池的 A5，跟他多一些全都輸給你的高牌，對你來說是兩件事。',
      '實戰回到 65，想打大一點，很希望對方有另一副比較小的順子願意跟注。手裡換成 A5，看到對面願意打光，還要想他會不會拿兩對或暗三條這樣打。只遇到另一副順子，即使對 CO 也只分得到約 36%。'
    ],chart:chart('小盲拿兩種順子，對手可以拿任何開池的牌',()=>runEquity(),
      '先找出對手願意跟注或加注的牌，再看其中有哪些比自己弱。這裡沒有把翻前範圍直接當成面對大注的範圍。')},
    {title:'最後換成頂暗三條，看差距往哪邊走',paragraphs:[
      '拿 4♠️4☘️，這次連一張 A 或 5 都沒擋到。CO 開池的牌裡面還有那 7.14 組 A5o，每一組現在都贏你。這就是為什麼同一群牌對一手想把底池造大的順子有幫助，換成頂暗三條卻要提防。',
      '先算原本的範圍，再只拿掉那批 A5o。對 HJ 完全沒差。對 CO，你的權益從約 89.2% 回到 90%。在整段範圍上不到 1%，真的碰到這一群牌就差得多了。'
    ],chart:chart('4♠️4☘️，先看整段範圍，再移除 A5o',()=>[false,true].flatMap(omit=>runs.map(m=>
      [m.opener+(omit?' 移除 A5o':' 全部'),equity(m,m.opener,fourHigh(),'4s4c',omit?noWheel:undefined)])),
      '兩桌的開池範圍還有其他差異。移除一手是為了估計這一手本身的影響。')}
  ],
  transfer:'如果你知道一位 CO 翻前一定棄牌 A5o，還可以期待拿 65 在順子對順子時分到八成嗎？',
  resolution:'假設其他順子的開池方式都不變，對手只剩 65s 和 A5s。你拿 6♠️5♠️，這次和面對 HJ 一樣，大約能分到 69%。',
  rule:'對手多出幾組大牌，要分開問兩件事。你會多常遇到它們？真的遇到了，是你能向對手拿價值，還是對手能向你拿價值？'
});

export const cutoffFlops=[aces,hearts,trips,twos,wheel];
