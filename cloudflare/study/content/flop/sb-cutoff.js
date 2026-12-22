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
  title:'CO 都開 37% 左右，為什麼 AT 在深籌碼更常輸給另一手 A？',
  intro:'40bb，前面都棄牌。你在 CO 拿 A♠️T♠️ 開到 2.3bb，按鈕蓋，小盲平跟，大盲蓋。底池 6.6bb，翻牌 A❤️7🔷2☘️。小盲過牌，你會想和哪幾手牌收錢？',
  question:'先假設小盲和你一樣，只中一對 A。把籌碼從 35bb 加深到 100bb，碰上更好踢腳的機會會從多少變成多少？',
  feedback:'35bb 幾乎碰不到，40bb 有一成，100bb 接近三成。從翻前開始看，有趣的地方在於兩家願意打的手牌總數其實都沒差多少。',
  sections:[
    {title:'先看你，碼量增加以後，CO 有沒有開得比較鬆？',paragraphs:[
      '35bb，CO 前面的人都蓋了。你可以開到 2.2bb，開池範圍約 37%。40bb 和 100bb 這兩桌開到 2.3bb，差不多也都是這個數字。',
      '如果擔心開池尺寸會影響小盲，先把 35bb 擺一邊。後面兩桌開得一樣大，開池率最高跟最低還差不到一個百分點。'
    ],chart:chart('前面都棄牌，輪到 CO 有幾成會開池？',()=>dry.map(m=>[label(m),openRate(opening(m))]),
      '這三桌都沒有直接推的開池。再把位置換到小盲。','raise')},
    {title:'再換你坐小盲，會跟進來的牌有變多嗎？',paragraphs:[
      '35bb 約 15% 跟，40bb 約 14%，100bb 約 16%。換成小盲面對一百次開池，最多只多跟兩次。',
      '現在給你一個更精確的問題。假設把 40bb 平跟的牌一手手拿到 100bb，比方說 40bb 會跟的四組 ATs，到了 100bb 還剩幾組？'
    ],chart:chart('CO 開池、按鈕棄牌，小盲平跟的比例',()=>dry.map(m=>[label(m),rate(caller(m),'C')]),
      'ATs 在 40bb 全跟，100bb 只剩 9.5% 跟。四組乘上 9.5%，留下 0.38 組。','call')},
    {title:'兩邊的範圍，誰換掉比較多牌？',paragraphs:[
      '如果一手牌原本跟四組，現在跟 0.38 組，兩桌都有的部分就是 0.38 組。反過來，從零組增加到五組，這五組都是後來才多出來的，兩桌重疊的部分還是零。',
      '每一手都這樣算。40bb 的小盲平跟了約 182 組，跟 100bb 重疊的約 143 組。原本平跟的牌，換掉了兩成多。回頭看 CO 開池，約九成五的牌都還在。'
    ],chart:chart('換成 100bb，原本會開或跟的牌能留下幾成？',()=>dry.slice(0,-1).flatMap(m=>[
      [label(m)+' CO',compareAtHundred(m,opening,'raise')],
      [label(m)+' 小盲',compareAtHundred(m,caller,'call')]
    ]),'每一列都跟 100bb 比。以原本走這個動作的組數當分母，兩桌同時有的組數當分子。')},
    {title:'小盲開始少跟同花 AT，拿到 AT 的機會就少了嗎？',paragraphs:[
      '有個習慣可以先建立起來。看到 ATs 跟得少，同時打開 ATo 看。40bb 前者全跟，後者只跟約四成。到了 100bb，換成 ATs 大多加注，ATo 卻有將近九成平跟。',
      '同花四組，不同花十二組。40bb 平跟的 AT 加起來有 8.92 組。100bb 雖然把幾乎所有 ATs 拿去加注，平跟反而有十一組。',
      '40bb 拿 ATs，跟注比加到 8.6bb 多 0.122bb。100bb 在加到 10.5bb 和平跟之間只差 0.001bb，已經接近求解誤差。實戰記得要補看 ATo，比記住 ATs 打九成還是八成更有用。'
    ],chart:chart('把 ATs 和 ATo 分開看，小盲各跟幾組？',()=>dry.slice(1).flatMap(m=>
      ['ATs','ATo'].map(h=>[label(m)+' '+h,handCombos(caller(m),h,'C')])),
      '這裡還沒有發公牌。等你自己拿了 AT，還需要扣掉和你撞到的組合。','call',' 組',2)},
    {title:'換回 CO，最該注意哪一批牌跟進來了？',paragraphs:[
      '100bb 小盲拿 AQo 有 46.5% 平跟。這十二組牌，40bb 一組也沒跟。AJo 的平跟也從三成增加到四成半，連 AKo 都會跟一小部分。',
      '有個看起來很奇怪的地方。100bb 小盲拿 AJs 只有 9% 平跟，AJo 平跟的比例是它的五倍。如果你想知道自己拿 AT 翻到頂對會不會被壓制，光盯著 AJs 這一手看，可能又會看錯方向。'
    ],chart:chart('小盲拿 AQo 和 AJs，翻前會跟幾成？',()=>dry.flatMap(m=>['AQo','AJs'].map(h=>
      [label(m)+' '+h,rate(caller(m),'C',h)])),
      '40bb 的 AQo 有 85% 全下，另外 15% 加到 8.6bb，所以單加注池裡碰不到它。','call')},
    {title:'兩張 A 已經看得到，還有幾組好踢腳？',paragraphs:[
      '你拿著 A♠️T♠️，桌上有 A❤️。剩下可以給小盲的 A 只有 A🔷 和 A☘️。兩張 A 各自能配三張不同花的 Q，AQo 從十二組剩六組。',
      '100bb，六組乘上 46.5%，有 2.79 組 AQo。同樣方法算 AJo 有 2.7 組，AKo 有 0.45 組。再加兩組 AJs 乘上 9%，合計 6.12 組踢腳比你大。',
      '35bb 只剩兩組 AJs 各乘上 2.6%，合計 0.052 組。用牌桌上的語言講，對手只中一對 A，又有更好的踢腳，這個組合在 35bb 很少出現。'
    ],chart:chart('小盲的一對 A，踢腳是 J、Q 或 K 的有幾組？',()=>dry.map(m=>[label(m),
      count(topAces(m),higher)]),
      '40bb 到 100bb，多出 4.32 組。只看 AJs，多出來的只有 0.18 組。',null,' 組',2)},
    {title:'那一對 A 裡面，有幾成比你大？',paragraphs:[
      '把剛才那三個數字，各自除以小盲只中一對 A 的組數。A7 和 A2 已經是兩對，要排除。小盲和你一樣拿 AT，還是一對 A，也要放在分母裡。',
      '35bb 只有不到 1%。40bb 約一成，100bb 變成接近三成。最初那個問題，到這裡就有答案了。即使你完全看不出對手翻前多跟多少，頂對的對抗已經不一樣。'
    ],chart:chart('已知小盲只有一對 A，踢腳比 T 大的機會',()=>dry.map(m=>[label(m),portion(topAces(m),higher)]),
      '這裡的條件是小盲翻前平跟、翻牌只中一對 A。還沒按過牌或面對下注的回應再篩一次。')},
    {title:'如果兩家只有頂對，一路攤牌能分到多少？',paragraphs:[
      '領先對方的踢腳，還是會輸。你拿 AT，對方拿 A9，轉牌出 9 就能反超。你落後 AJ，轉牌來 T 也可以換你高興。兩邊都拿 AT，有時會分池，有時有人會跑出後門同花。',
      '把每一組對手牌都發完 990 種轉河。對手只拿一對 A 時，35bb 你能分到約 72%，100bb 只剩約 56%。'
    ],chart:chart('A♠️T♠️ 在 A❤️7🔷2☘️ 上，對小盲其他頂對的攤牌權益',()=>tenVersus(single).map((v,i)=>[label(dry[i]),v]),
      '平分時每邊各算半個底池。先把所有牌發完，暫時不加上後面兩街有人下注或棄牌。')},
    {title:'為什麼回到整段範圍，兩桌又只差三個百分點？',paragraphs:[
      '還有一大群小盲同樣會跟進來的牌沒有算。KQ、QJ、T9、55，翻牌你都大幅領先。把這些牌、兩對和暗三條放回去，35bb 你有約 87% 權益，100bb 也還有 84%。',
      '再做一次對照。兩家都照原來的範圍打到翻牌，只把小盲的 AK、AQ 和 AJ 暫時拿掉。三桌又都變成 86% 到 87% 左右。',
      '如果你想連打幾條街，問題就在那些比較差的牌會願意付幾次。第一注 KQ 可能就蓋了，A8 或 A9 可能還肯付錢。打到第三注，留下來的牌裡還能找出哪些比較小的 A？'
    ],chart:chart('先對小盲全部平跟的牌，再拿掉大踢腳的 A',()=>[false,true].flatMap(omit=>
      tenVersus(omit?r=>!higher(r):undefined).map((v,i)=>[label(dry[i])+(omit?' 去掉 AJ 到 AK':' 全部'),v])),
      '這組對照只拿掉三種頂對。小盲實際會不會跟到河牌，還要看後面的公牌和下注大小。',null,'%',2)},
    {title:'看看 CO 實際會怎麼打這張翻牌',paragraphs:[
      '固定 A❤️7🔷2☘️。小盲過牌後，CO 在 35bb 會打約 82%，40bb 降到 71%，100bb 只有 44%。',
      '40bb 和 100bb 都是 6.6bb 的底池，後面還有約 38bb 和 98bb。你在翻牌多下一注，想再打兩條街的時候，深籌碼還有更多空間能被加注。這時候對面有哪些能打大底池的牌，和剛才那些頂對一樣重要。'
    ],chart:chart('同一張彩虹 A72，小盲過牌後 CO 多常下注？',()=>dry.map(m=>[label(m),betAfterCheck(m)]),
      '這些是 CO 所有手牌的平均，不能直接拿來決定 AT 要打幾次。前面只分析了一批影響收錢對象的牌。','raise')},
    {title:'只換掉那張 2，問題又不一樣了',paragraphs:[
      '回到 40bb，把 2☘️ 換成 9☘️。小盲會用哪些 AJ、AQ、AK 跟進來並沒有變，可是 CO 整段的持續下注從約 71% 上升到 89%。',
      'CO 翻前沒有開 A2o，卻有 A9o。公牌是 A97 時能多出七組 A9o。22 在 40bb 只開一半左右，99 則是全部開。對方的小盲，原本平跟進來的三組 22 已經用不到，99 又都在翻前加注了。',
      '所以即使踢腳這一項沒變，還有第二個問題。現在哪一邊更常有兩對以上的牌，願意把底池打大？回到 AT，可能付你一注的 A9，現在已經領先你。'
    ],chart:chart('40bb，還沒指定 AT，兩家拿到兩對以上的機會',()=>shares(dry[1],big),
      'A72 原本是小盲較常拿到兩對以上，A97 換成 CO。整段範圍更能下注，手裡那一對 A 能跟誰收錢還是要另外看。',null,'%',2)}
  ],
  transfer:'小盲拿到 AT 跟得更多，代表你更能拿 AT 連續收錢嗎？',
  resolution:'遇到另一手 AT 大多是分池。想多收一條街，先找有幾手比你差的 A 可能跟到底，再看他有哪些更強的 A 也用同樣方式走到了這裡。',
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
  tags:['三同花','同花順','阻擋牌','持續下注'],
  title:'T❤️9❤️8❤️，知道對手至少有同花，你的 A 高同花怎麼只剩 22%？',
  intro:'40bb，你在 CO 拿 A❤️K❤️ 開到 2.3bb。按鈕棄牌，小盲平跟，大盲棄牌。底池 6.6bb，翻牌先發 9❤️8❤️6❤️，再換成 T❤️9❤️8❤️。',
  question:'兩桌你都拿到 A 高同花。如果確定小盲有同花或同花順，你比較想拿 A❤️K❤️，還是把 K❤️ 換成 J❤️？',
  feedback:'在 T❤️9❤️8❤️，你拿 A❤️K❤️ 只有約 22% 權益，換成 A❤️J❤️ 卻有約 79%。先把小盲能拿到的同花順一組一組找出來，再看你的 K❤️ 把哪些願意付錢的牌也擋掉了。',
  sections:[
    {title:'先看還沒指定手牌時，誰在這兩張翻牌下注',paragraphs:[
      '9❤️8❤️6❤️，小盲全部過牌。CO 平均一百次打八十六次。換成 T❤️9❤️8❤️，小盲會先打約四次。剩下的九十六次過牌，CO 只有約 42% 持續下注。',
      '如果從發牌開始算，CO 主動下注的次數從約八十六次降到四十一次。兩張都是三同花，中間只換一張牌。'
    ],chart:chart('40bb，每發一百次翻牌，兩家各有幾次下第一注？',()=>firstBets(middle),
      '這裡用整段範圍比較。小盲已經打過的時候，CO 接下來若加注，不會算進下第一注的次數。','raise',' 次')},
    {title:'哪一種注變少了？',paragraphs:[
      '改從小盲已經過牌的時候算。986 上 CO 有約 30% 打超過四成池，T98 上只剩約 3%。小注也少了，但差距沒有這麼大。',
      '當你想打更大的注，拿一手 A 高同花會很希望對方有次一級的同花。現在來看看，這個願望在兩張翻牌上容不容易實現。'
    ],chart:chart('小盲過牌以後，CO 在兩張三同花上打多大？',()=>sizes(middle,'986','T98'),
      '大於四成池的部分合併計算。先看最強的一層，兩家各有什麼同花順。','raise')},
    {title:'在 986 要湊同花順，手裡一定要有 7❤️',paragraphs:[
      '9❤️8❤️6❤️，可以配 T❤️7❤️ 或 7❤️5❤️。CO 兩手都會開。小盲面對 2.3bb，T7s 和 75s 都沒有平跟。',
      '換成 T❤️9❤️8❤️，這次有三種。Q❤️J❤️、J❤️7❤️、7❤️6❤️。CO 三組都有。小盲沒有跟 J7s，卻有 91% 跟 QJs，76s 全跟。加起來 1.91 組。',
      '如果只把自己的牌攤開，CO 的同花順明明更多了。真正改變這手 A 高同花處境的，是小盲從一組同花順都沒有，變成快兩組。'
    ],chart:chart('還沒拿走你的手牌，兩家各有幾組同花順？',()=>boards(middle).flatMap(({board})=>
      ['CO','SB'].map(seat=>[seat+' '+rank(board),count(range(middle,seat,board),straightFlush)])),
      '翻前 75s 在 40bb 的 CO 只開 64%。指定兩張紅心，最多只有一組，再乘上開池率，和 T7s 合計 1.64 組。',null,' 組',2)},
    {title:'碰上 7❤️6❤️，還有一次可以贏',paragraphs:[
      'T❤️9❤️8❤️，對面 Q❤️J❤️。你手裡的 A❤️K❤️ 想做皇家同花順，缺的就是這兩張牌，已經沒有辦法贏了。',
      '換成對面 7❤️6❤️，Q❤️ 和 J❤️ 都還在。轉河兩張一起來，你有皇家同花順。四十五張沒看到的牌任取兩張，990 種裡面只有這一種。',
      '如果把你的 K❤️ 改成 J❤️，現在對面還是 7❤️6❤️。只要來一張 Q❤️ 就成了 Q 高同花順，另一張隨便發都能贏。所以能贏的轉河從一種變成四十四種。'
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
      '拿 A❤️K❤️，小盲有同花以上時，大約四次有三次是同花順。改拿 A❤️J❤️，降成約五次一次。再想想上一節，對手手裡那些多出來的同花，正好是你想跟他收錢的牌。',
      '如果對手有很多 K 高同花願意付錢，手上的 K❤️ 就很礙事。下次想打一個大注，可以先把兩三手期待他跟的牌講出來，再檢查自己有沒有擋住它們。'
    ],chart:chart('在小盲所有同花和同花順裡，同花順占多少？',()=>heroHearts.map(([h,key])=>
      ['CO '+key,portion(redRange(h).filter(flushOrBetter),straightFlush)]),
      '分母只留下小盲已經成花的牌，兩列都用同一張 T❤️9❤️8❤️。')},
    {title:'到底該用哪個數字來做決定？',paragraphs:[
      '假設有一天你碰到一位翻牌全下時一定有同花以上的對手。你想先看 A❤️K❤️ 對上這批牌還有多少權益，再拿來跟跟注需要的勝率比。',
      '可是現在才剛發翻牌，對手還沒做那個動作。把他所有平跟的牌放回來，AK 和 AJ 又只差一個多百分點。要評估下注，還得問他會跟哪些、加哪些、蓋哪些，以及你遇到加注接下來怎麼打。'
    ],chart:chart('T❤️9❤️8❤️，知道對方有同花以上，和完全沒看手牌時的差別',()=>[true,false].flatMap(known=>
      heroHearts.map(([h,key])=>[key+(known?' 對同花以上':' 對全部'),equity(middle,'SB',t98(),h,known?flushOrBetter:undefined)])),
      '這裡不假設小盲實際全下的範圍。只要他還有可能拿別的牌這樣打，權益就要重新算。')},
    {title:'把籌碼減到 35bb，還會差這麼多嗎？',paragraphs:[
      '35bb CO 開到 2.2bb。小盲拿 QJs 幾乎全跟，76s 也全跟。同花順的組數其實還多一點。可是 A❤️K❤️ 碰到同花以上，權益從約 22% 回到約 48%。',
      '原因在另一邊。Q6s 跟注從 8% 變成 61%，65s 從 17.5% 變成 72.8%。原本不到一組的普通同花，現在有 2.11 組，比接近兩組的同花順還多一點。',
      '下次有人問你，A 高同花的第二張牌到底有沒有用，可以先問他的範圍裡，願意付錢的第二大同花還剩多少。'
    ],chart:chart('仍然是 T❤️9❤️8❤️，只對小盲同花以上的牌',()=>heroHearts.flatMap(([h,key])=>
      suited.map(m=>[label(m)+' '+key,equity(m,'SB',t98(),h,flushOrBetter)])),
      '35bb 和 40bb 連開池尺寸都有差。先查每一手牌實際跟了多少，才知道是哪一群對手回到這張翻牌。',null,'%',2)}
  ],
  transfer:'40bb，在 9❤️8❤️6❤️ 上對面沒有同花順。A❤️K❤️ 對另一副同花一定是 100% 嗎？',
  resolution:'小盲還有 Q❤️7❤️。轉牌來 5❤️，對方就能湊出 5 到 9 的同花順。現在沒人贏你，和發完兩張都不可能輸，是不同的問題。',
  rule:'先數你擋掉幾手比你強的牌，再數你擋掉幾手想留住的牌。打到大底池，兩邊都要算。'
});

export const cutoffFlops=[aces,hearts];
