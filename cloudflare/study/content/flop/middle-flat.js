import {middlePriceLessons} from './middle-flat-prices.js';
import nodes from '../../data.js';
import {showdownRates,madeCategory} from '../../runout.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {rate} from '../core/board-measures.js';
import {gain,round} from '../turn/seated-evidence.js';
import {against,left} from './ring-four-spot.js';
import {chips,mass,share} from './ring-four-table.js';
import {calling,eq} from './priced-four-study.js';
import {responseCount} from './same-board-study.js';

const board='QhTd4h',early='srp35-lj-hj-'+board,late='srp35-lj-btn-'+board,button='srp35-hj-btn-'+board;
const tables=[early,late,button],names=['LJ 對 HJ','LJ 對 BTN','HJ 對 BTN'];
const byTable=read=>tables.flatMap((id,i)=>read(id,names[i]));
const pre=tables.map(id=>nodes[id].parent);
const lead38=early+'-vs-R3p8';
const pair=['Ad4d','As4s'],queens=['QcJc','AcQd','QsQc','5s5c','AhAc','KsJc'];

function lesson(slug,id,holding,others,{tags,...article}){
  const seats=new Set([id,...others].map(k=>nodes[k]).filter(n=>n.board)
    .flatMap(n=>[n.actor,nodes[n.parent].actor]));
  return dealLesson(id,holding,others,{
    id:'middle-flat-'+slug,holding,tags:['Chip EV','翻牌','35bb','SRP',...seats,...tags],...article,
  });
}

const bottom=lesson('diamonds',early,pair[0],[lead38,late,button,...pre],{
  replyStudy:{id:lead38,combo:pair[0]},
  title:'QT4 拿底對，對 HJ 七成打 3.8bb，換 BTN 怎麼只剩 7%？',
  tags:['A4s','底對','後門同花','c-bet'],
  intro:'35bb，你在 LJ 拿 A🔷4🔷 開到 2.2bb，下一家 HJ 平跟，其他人棄牌。翻牌 Q❤️T🔷4❤️，底池 6.9bb，兩人各剩 32.8bb。你有底對和後門花，原解有將近七成打 3.8bb。',
  question:'如果 HJ 和 CO 都棄牌，換 BTN 跟你的 2.2bb，這手底對多了將近 10% 的權益。你會不會更想打剛才那一注？',
  feedback:'這次反而有六成多過牌。把剛才拿掉的 HJ 放回來看一眼，他放掉了哪些你原本可以贏的牌？再比較兩桌打錯尺寸會少賺多少。',
  sections:[
    {title:'先把你手裡的底對蓋住',paragraphs:[
      '同一張 Q❤️T🔷4❤️，LJ 對 HJ 先打的比例只有約 23%。其中最常用的尺寸就是 3.8bb。換 BTN 跟，LJ 先打的比例升到約 44%，這個尺寸卻很少見。',
      '這一次要留意的還有 1.4bb。對 HJ，LJ 只有約 1.77% 會這樣打。對 BTN，這一注反而用得最多，約 18.55%。連開池位置也換成 HJ，仍然讓 BTN 跟，兩個尺寸的比例還會再變。'
    ],chart:chart('只看這一張翻牌，開池者有多常下注？其中多少是 3.8bb？',
      ()=>byTable((id,s)=>[[s+' 下注',rate(id,'bet')],[s+' 打 3.8',rate(id,'R3.8')]]),
      '3.8bb 約占底池 55%。每桌兩列都以這一家到達翻牌的全部手牌為分母，第一列已經包含第二列。','raise')},
    {title:'先數底對能贏的口袋對',paragraphs:[
      '你拿 A🔷4🔷，最希望對方亮出哪一種口袋對？拿到 22 或 33，他得追你。對 55 到 99，換你落後，下一張中 A 或 4 就能反超。',
      'HJ 面對 LJ 開池，22 只約 6.5% 平跟，33 約 22%。六組一乘，兩手加起來還不到兩組。等到 BTN 才有人跟，這十二組牌一組也沒少。你對這些小對子有約 89% 權益。',
      '再看還沒中對的牌。HJ 把 76s 全部棄掉，BTN 留了將近四組。但多留下來的 KJo 也有快十組，這一手拿著雙頭順，可沒那麼好贏。'
    ],chart:mass('同樣是你在 LJ 拿 A🔷4🔷，兩個座位各能帶來幾組牌？',
      ()=>tables.slice(0,2).flatMap((id,i)=>['22','33','KJo','76s'].map(h=>[(i?'BTN ':'HJ ')+h,left(id,pair[0],r=>r.key===h)])),
      '用翻牌的實際權重相加。像 22，HJ 顯示的平跟率有取整，直接乘回六組會差一點。')},
    {title:'多出來的權益，都是那十二組小對子送的嗎？',paragraphs:[
      '兩次都把 22 和 33 拿掉。只對 HJ 其餘的牌，A🔷4🔷 還有約 36%。換成 BTN，仍接近 44%。剛才那十組多的小對子，解釋不了大部分的差距。',
      '你拿回底牌，HJ 能拿到的總共約 92.75 組，其中沒有成對的約占 33%。到了 BTN，總共約 187.79 組，沒成對的約占 45%。你對這兩批沒成對的牌都有六成以上。',
      '如果他剛好拿 K♠️J☘️，你雖然領先，發完轉河只能分到約 55%。對 HJ 打 3.8bb，他拿這一手有 99.9% 跟注。算進他會跟的其他牌，你被跟注時只剩 33.47% 權益。要贏這一注，也得靠他棄牌的那 30.98%。'
    ],chart:chart('拿 A🔷4🔷，對上全部平跟的牌和去掉 22、33 以後，攤牌權益各有多少？',
      ()=>byTable((id,s)=>[[s+' 全部',eq(id,pair[0])],[s+' 去小對',against(id,pair[0],r=>!['22','33'].includes(r.key))]]),
      '最後一桌是你改在 HJ 開池。等到 BTN 跟注，A🔷4🔷 仍然有超過 46% 的權益。')},
    {title:'現在才看這手底對怎麼打',paragraphs:[
      '在 LJ 對 HJ，你拿方塊 A4 有 68.7% 打 3.8bb。對 BTN 只剩 7.3%。再換 HJ 開池、BTN 跟，這手底對過牌超過八成。',
      '要是手牌換成 A♠️4♠️ 呢？你在 LJ 對 BTN，這一次過牌只剩 16.2%，連 8.6bb 的超池下注都有 9.8%。換成黑桃，少了一個等轉牌的好處。'
    ],chart:chart('A🔷4🔷 先過牌，還是直接打 3.8bb？',
      ()=>byTable((id,s)=>[[s+' 過牌',rate(id,'X',pair[0])],[s+' 打 3.8',rate(id,'R3.8',pair[0])]]),
      '兩列加起來不到 100% 的部分，是打其他尺寸。三桌都有機會先過牌，再面對對方的下注。',['call','raise','call','raise','call','raise'])},
    {title:'先不管下注，轉牌發 2🔷',paragraphs:[
      '假如 HJ 就是 Q☘️J☘️。你拿兩張黑桃，要中 A 或 4 才能贏，剩下五張。拿兩張方塊呢？多了九張方塊都能補最大同花，和原本五張沒有重複。',
      '如果他是 A☘️Q🔷，你中 A 會送他更大的兩對。九張方塊裡也有一張在他手上。你只剩兩張 4 加八張方塊。',
      '放進 Q♠️Q☘️，這次 Q🔷 雖然回來了，卻能讓對手做出四條。九張方塊只能用八張。',
      '最後試著對 5♠️5☘️ 和 A❤️A☘️ 各發一次 A♠️。你拿 A🔷4🔷，兩次都補成兩對。對 55 能贏，碰到 AA 卻讓他中了三條。此時你能用的只有兩張 4 和九張方塊。'
    ],chart:chart('Q❤️T🔷4❤️2🔷，面對頂對或暗三條，兩種 A4 各贏幾張河牌？',
      ()=>queens.slice(0,3).flatMap(v=>pair.map(h=>[boardText(h)+' 對 '+boardText(v),round(44*showdownRates(board+'2d',h,[v])[0],0)])),
      '每次都先固定兩家的底牌，沒有假設他會用這幾手牌跟注。換到最後一手 K♠️J☘️，可以用它練習文末的問題。',null,' 張'),
      riverStudy:{board:board+'2d',seats:['LJ','HJ'],hands:[pair,queens],initial:'Qd'}},
    {title:'少打一點 3.8bb，真的很可惜嗎？',paragraphs:[
      '你拿方塊 A4 對 HJ，打 3.8bb 的 EV 約 1.674bb，過牌約 1.670bb。用取整前的數字相減，相差不到 0.005bb。對 BTN，過牌好一點，也不到 0.005bb。這種差距可能受收斂誤差影響。',
      '但你看到黑桃 A4 偶爾打超池，就照著用方塊 A4 打 8.6bb，兩桌都會比過牌少賺超過 0.10bb。這才是練習時更值得分清楚的一筆。'
    ],chart:chips('仍然拿 A🔷4🔷，同一桌打 3.8bb 或 8.6bb 各比過牌多賺多少？',
      ()=>byTable((id,s)=>['R3.8','R8.6'].map(code=>[s+' '+code.slice(1),gain(id,pair[0],code,'X',3)])),
      '過牌的 EV 已包含後續打法。等轉牌的價值只是一部分，不能拿九張方塊直接換算成這個差額。','raise')}
  ],
  rule:'換一家平跟，先看自己的底對能贏哪些新增的牌，再確認有沒有後門花。看到某一注的比例跳很多，記得查一次打這一注和過牌的 EV 到底差多少。',
  transfer:'轉牌還是 2🔷，HJ 拿 K♠️J☘️。你拿 A🔷4🔷，河牌來 A，兩對能贏嗎？對方的八張順子牌加上六張能中對的牌，最後真能贏幾張？',
  resolution:'發 A，你中兩對，他補最大順。你手上已經有 A🔷，所以對手只剩三張 A、四張 9、三張 K 和三張 J。再扣掉讓你補成花的 9🔷、K🔷、J🔷，剩十張。'
});

const checked=tables.map(id=>id+'-X'),back=checked[0]+'-vs-R3p8';
const facing=['HJ 對 LJ','BTN 對 LJ','BTN 對 HJ'];
const checkTables=read=>checked.flatMap((id,i)=>read(id,facing[i]));
const keys=(...keep)=>r=>keep.includes(r.key);
const five='As5s',aceGroups=[
  ['A6s 到 A9s、A9o',keys('A6s','A7s','A8s','A9s','A9o')],
  ['AJ',keys('AJs','AJo')],['AK',keys('AKs','AKo')],
  ['55 到 99',keys('55','66','77','88','99')],['KJ',keys('KJs','KJo')],
];
const favoured=['AcKc','AcJc','AhJc','8s8c','KsJc'];

const afterCheck=lesson('five',checked[0],five,[back,...checked.slice(1),...tables],{
  replyStudy:{id:back,combo:five},
  title:'LJ 過牌，你拿 A♠️5♠️ 在 HJ 打 87%，在 BTN 卻只打 5%',
  tags:['A5s','詐唬','過牌','阻擋'],
  intro:'35bb，LJ 開到 2.2bb，你在 HJ 拿 A♠️5♠️ 跟注，後面都棄牌。底池 6.9bb，翻牌 Q❤️T🔷4❤️，LJ 過牌。你連後門花也沒有，對 LJ 過牌的範圍只有 26.27% 權益，卻有 87.4% 會下注。光是打 3.8bb 這個尺寸就占 66.8%。',
  question:'你想讓 LJ 棄掉哪一手？如果他亮出一張 A，另一張是 J，這一注還有用嗎？',
  feedback:'先問那張 A 是什麼花色。再想想除了踢腳比你大的 A，有沒有已經中對的牌會被你打走。',
  sections:[
    {title:'換到 BTN，A 高追上去的機會差不多',paragraphs:[
      '現在換你坐 BTN。LJ 開到 2.2bb，中間都棄牌，你拿 A♠️5♠️ 跟注。翻牌一樣是 Q❤️T🔷4❤️，LJ 過牌。你的權益是 26.52%，和坐在 HJ 時差不多。把所有尺寸加起來，下注頻率卻只剩 4.9%。',
      '是 BTN 只要看到過牌，就很少打嗎？把所有的牌放回來，HJ 會打 41.55%，BTN 也有 37.05%。只差約 4.5%。再把開池者改成 HJ，這手 A 高在 BTN 又有四成會打。',
      '先回到你在 HJ 的這桌。除了知道你只剩四分之一左右的權益，還得知道哪些對手會放棄他的那一份。'
    ],chart:chart('對手過牌後，你的 A♠️5♠️ 有多少權益？多常下注？',
      ()=>checkTables((id,s)=>[[s+' 權益',eq(id,five)],[s+' 下注',rate(id,'bet',five)]]),
      '即使都是 LJ，他對 HJ 過牌約 77%，對 BTN 只約 56%。你看到過牌時，兩次面對的牌已經不同。',[null,'raise',null,'raise',null,'raise'])},
    {title:'試著把眼前的 88 打走',paragraphs:[
      '你下注 3.8bb。如果 LJ 有 55 到 99，扣掉你拿走的 5♠️，再按他開池和過牌的比例算，大約有 25.35 組。看到這一注，他會棄掉其中 23.07 組。',
      '再找比你大的 A 高。先挑 A6s 到 A9s，另加 A9o。17.40 組中棄了 14.56 組。換成 AJ 就少很多，大約七組半，棄三組。到了 AK，六組半幾乎一組都沒走。',
      '你要是只說「他沒中對，可以打走」，手裡有 KJ 的人應該第一個不同意。少一張 A 或 9 就有順子，九組多也幾乎全都留下來。'
    ],chart:mass('你拿 A♠️5♠️，LJ 過牌後有幾組？看到 3.8bb 會棄幾組？',
      ()=>aceGroups.flatMap(([s,f])=>[[s+' 過牌',left(checked[0],five,f)],[s+' 棄牌',responseCount(back,five,f,c=>c==='F')]]),
      '只數列出的牌。每對數字中，棄牌都是從上一列扣掉的部分。計算時已經避開你的兩張黑桃。',aceGroups.flatMap(()=>['call','fold']))},
    {title:'打走一手 88 和打走一手 KJ 差多少？',paragraphs:[
      '假如從翻牌直接發到攤牌，對 8♠️8☘️ 你只分到 16.87%。對 K♠️J☘️，你還能分到 51.01%。兩手牌要是都肯棄，哪一次對你幫助更大？',
      '用底池 6.9bb 乘上你原本拿不到的部分。打走 88 多拿約 5.74bb，打走 KJ 多拿約 3.38bb。實際上前一手一定棄牌，後一手很難棄。這些差額只和直接攤牌比，還沒算對手跟注或加注時你怎麼辦。'
    ],chart:chart('兩邊都不再下注，A♠️5♠️ 對 LJ 這幾手牌分到多少？',
      ()=>favoured.map(v=>['對 '+boardText(v),share(board,five,v)]),
      '對兩種 AJ 都只剩約一成半。換 A 的花色，這裡相差不到 1%，LJ 面對你的下注卻會換一種打法。')},
    {title:'現在讓他亮出 J☘️，另一張是 A',paragraphs:[
      'A☘️J☘️ 只差 K 就有最大順，卻有 99.3% 棄牌。換成 A❤️J☘️，這手牌從來不棄，76.4% 跟注，其餘過牌加注。',
      '兩種 AJ 都領先你這手 A 高，為什麼一手跟，一手棄？LJ 不知道你是 A♠️5♠️。對你所有打 3.8bb 的牌，A☘️J☘️ 約有 37.83% 權益，A❤️J☘️ 升到 42.10%。拿 A❤️ 既有後門最大同花，也讓你不可能拿 A❤️5❤️ 這類聽牌。',
      '把後續一起算進去，A☘️J☘️ 跟注比棄牌少約 0.006bb，接近打平。A❤️J☘️ 跟注多賺約 1.24bb。你手裡的黑桃 A 沒擋住這一手。'
    ],chart:chart('面對 HJ 的 3.8bb，LJ 棄牌和跟注各有多少？',
      ()=>['AcJc','AhJc','AcKc'].flatMap(h=>[[boardText(h)+' 棄牌',rate(back,'F',h)],[boardText(h)+' 跟注',rate(back,'C',h)]]),
      '還有過牌加注可選。拿 A☘️K☘️ 的人也不棄，哪怕兩張底牌都沒有紅心。',['fold','call','fold','call','fold','call'])},
    {title:'轉牌發一張 3❤️ 會怎樣？',paragraphs:[
      '先把兩手 AJ 都留下來，只比較攤牌。你有 A、3、4、5，差一張 2。對 A☘️J☘️，四張 2 都能贏，還有三張 5 能中對。中 A 就不行，對方有 J 踢腳。',
      '換 A❤️J☘️，試按 2❤️ 和 5❤️。你的順子或一對都輸給同花。七張變成五張，差距就出在翻牌上看來只多了一個後門花。'
    ],riverStudy:{board:board+'3h',seats:['HJ','LJ'],hands:[[five],['AcJc','AhJc','AcKc','8s8c']],initial:'2h'}},
    {title:'回到你要不要打 3.8bb',paragraphs:[
      '能逼走這麼多口袋對，這一注一定大賺嗎？你打出去的 3.8bb 也會碰到跟注和加注。原解打這一注的 EV 是 1.292bb，過牌也有 1.288bb。相差只有 0.004bb，可能落在收斂誤差裡。',
      '換到 BTN 對 LJ，3.8bb 一次都沒打，比過牌少約 0.022bb。看見有人把這手牌過掉，先看他坐哪裡，也別以為下注頻率相差超過 80%，損失就同樣大。'
    ],chart:chips('拿 A♠️5♠️ 打 3.8bb，比 check back 多賺多少？',
      ()=>checkTables((id,s)=>[[s,gain(id,five,'R3.8','X',3)]]),
      '若是 HJ 開池、你在 BTN 跟，這一注又回到幾乎打平。左邊列的都是平跟者。','raise')},
    {title:'你最希望他現在就棄，還是再看一張？',paragraphs:[
      '再看一次你在 HJ 的這手黑桃 A5。對方過牌時你還有 26.27% 權益。你打 3.8bb，對方有 41.92% 棄牌、47.16% 跟注、10.92% 加注。只看他跟注的牌，你剩 17.13%。',
      '換成 A❤️5❤️，打同一注更常讓他棄牌，約有 47.10%。但就算他跟了，你也還有 47.09% 權益。前一個數字是對方多常棄，後一個才是你碰上跟注時能分到多少。'
    ],chart:chart('在 HJ 打 3.8bb，被 LJ 跟注或加注後還有多少攤牌權益？',
      ()=>[five,'Ad5d','Ah5h'].flatMap(h=>{
        const {call,raise}=replyEquity(back,h);
        return [[boardText(h)+' 被跟',replyPercent(call.equity)],[boardText(h)+' 被加',replyPercent(raise.equity)]];
      }),
      '加注包括全下。圖中兩列各以一種回應的牌為分母，沒有假設你還會跟他的加注。')}
  ],
  rule:'想拿 A 高詐唬，試著說出一手比你大、真的會棄的牌。再替對手換一張花色，看這個目標還在不在。',
  transfer:'回到轉牌 3❤️ 的練習。若對手是 8♠️8☘️，七張能贏的河牌跟對 A☘️J☘️ 時一樣嗎？',
  resolution:'四張 2 都還在。這次三張 5 只能中比 88 小的對子，要改找三張 A。河牌 A❤️ 也能贏，桌上只有四張紅心，對手沒有第五張。'
});

const catches=['8s8c','KsJd','8h8c'],pockets=['8s8c','8h8c','9s9c','9h9c'];
const lower=keys('22','33','55','66','77'),withQueen=r=>r.key.includes('Q');
const turnHands=['AcQd','6s6c','As5s','Ah5h'];
const blackOrDraw=catches.slice(0,2);

const eights=lesson('eights',back,catches[0],[early,checked[0]],{
  title:'過牌後 HJ 打 3.8bb，41.68% 的 88 要棄，40.09% 的 KJ 卻能跟？',
  tags:['88','KJo','攤牌權益','跟注'],
  intro:'35bb，你在 LJ 拿 8♠️8☘️ 開到 2.2bb，只有 HJ 跟注。翻牌 Q❤️T🔷4❤️，你過牌，HJ 往 6.9bb 裡打了 3.8bb。你想到他連 A♠️5♠️ 也會打這一注，想先跟一次。',
  question:'如果這手 88 有四成多的權益，價格又只要 26.21%，為什麼原解直接棄牌？',
  feedback:'先把能保證看到兩張牌的情況算出來。然後只發一張轉牌，把你最想碰到的 66 和最怕的 AQ 放在一起，比較 88 和 KJ 各自還能贏幾張河牌。',
  sections:[
    {title:'3.8bb 能買到幾張牌？',paragraphs:[
      '你跟注以後，底池變成 6.9 加兩筆 3.8，合計 14.5bb。若能一路看到攤牌，拿回 3.8bb 就打平，3.8 除以 14.5 是 26.21%。',
      '你的 8♠️8☘️ 對 HJ 打出來的牌有 41.68%。換 K♠️J🔷 還少一點，40.09%。只看這個價格，兩手都跟得起。',
      '可是你們兩人各還有 29bb，正好是跟注後底池的兩倍。這 3.8bb 只保證看到轉牌。'
    ],chart:chart('LJ 過牌後面對 3.8bb，各手牌的攤牌權益和跟到底的門檻',
      ()=>[...catches.map(h=>[boardText(h),eq(back,h)]),['不再下注的門檻',calling(back,catches[0]).needed]],
      '把 8♠️ 換成 8❤️，仍是同一對 8，權益多了將近 3%。待會用一張紅心轉牌試試看。')},
    {title:'88 多贏在哪裡？先翻開 HJ 的牌',paragraphs:[
      '你拿兩張黑 8，對方打 3.8bb 的牌約有 30.61 組。其中拿 Q 的有 8.55 組，連 22、33、55、66、77 加起來也有 5.09 組。44 在這裡是暗三條，當然要另外算。',
      '你可能會問，66 真有這樣打嗎？你過牌之後，對手拿 6♠️6☘️ 有 41.6% 打這一注。換 A☘️Q🔷 則有 65.5%。這兩種牌你都會碰到。'
    ],chart:mass('固定你手上的牌，HJ 打 3.8bb 的組數',
      ()=>blackOrDraw.flatMap(h=>[[boardText(h)+' 全部',left(back,h)],[boardText(h)+' 有 Q',left(back,h,withQueen)],[boardText(h)+' 小對子',left(back,h,lower)]]),
      '你改拿 K♠️J🔷，拿走了部分 KQ、QJ。這次打出來的牌不到 28 組，但那五種小對子一組都沒擋到。')},
    {title:'碰到一張 Q，領先的那一手就換了',paragraphs:[
      '把 HJ 那些小對子單獨拿出來，你拿 88 大約能分到九成。拿 KJ 就只有五成多。再看他還沒成對的牌，也是 88 領先。',
      '但只要對方有 Q，黑 8 平均只能分到 9.42%，K♠️J🔷 卻還有 35.09%。對方在轉牌再打一次時，如果拿 Q 這些牌打得更勤，你比較希望自己有哪一手？'
    ],chart:chart('分別對小對子、有 Q 和沒成對的牌，LJ 有多少權益？',
      ()=>blackOrDraw.flatMap(h=>[[boardText(h)+' 對小對',against(back,h,lower)],[boardText(h)+' 對 Q',against(back,h,withQueen)],[boardText(h)+' 對未成對',against(back,h,r=>madeCategory(board,r.combo)===0)]]),
      '這三列是分開比較的例子。還有他拿一張 T、暗三條 4 或超對的時候，不能把三列直接平均。')},
    {title:'跟一次，翻出 2❤️',paragraphs:[
      '先假設你拿黑 8 也跟了。對 A☘️Q🔷，只剩 8❤️ 和 8🔷。換 K♠️J🔷，三張 A、四張 9 都能補順，三張 K 還能讓你中更大的對子，合計十張。',
      '現在把 8♠️ 換成 8❤️。對同一手 AQ，兩張 8 還在，另外九張紅心都能成花，竟然比 KJ 多贏一張。可是對上 A♠️5♠️ 你能贏 39 張，對上 A❤️5❤️ 卻一張也贏不了。',
      '所以就算看到第三張紅心，也不能一律算自己多了九張牌。先看看對方的紅心比你大還是小。'
    ],riverStudy:{board:board+'2h',seats:['LJ','HJ'],hands:[catches,turnHands],initial:'Kh'}},
    {title:'現在把強迫兩邊一路過牌的假設拿掉',paragraphs:[
      '回到翻牌。黑 8 的 41.68% 乘上 14.5bb，扣掉跟注的 3.8bb，假如兩家不再下注，你賺 2.24bb。換成有後續決策的原解，跟這一注卻比棄牌少 0.566bb。',
      'K♠️J🔷 也從約 2.01bb 降到 1.54bb，還是賺。它有 95.7% 跟注，另外 4.3% 過牌加到 8.6bb。對手若真的拿 AQ，中了順子，你還有機會贏他後面的籌碼。',
      '這個差額已經把雙方後面的下注、加注和棄牌都算進來。剛才的 2❤️ 只是一個例子，不能靠它反推 HJ 下一注會打多少。'
    ],chart:chips('跟注比棄牌多賺多少？比較直接攤牌和原解',
      ()=>catches.flatMap(h=>[[boardText(h)+' 直接攤牌',calling(back,h).checkdown],[boardText(h)+' 原解跟注',gain(back,h,'C','F',3)]]),
      '同樣是跟注，第一列拿全部合法轉河牌計算，第二列使用原解的行動 EV。每一手都從面對 3.8bb 的當下開始算。','call')},
    {title:'那我看到 8❤️ 就可以跟了嗎？',paragraphs:[
      '8❤️8☘️ 跟注仍少約 0.016bb，原解 99.8% 棄牌。拿紅心的幫助很大，卻還沒讓跟注穩穩賺錢。',
      '再往上看一對 9。9♠️9☘️ 也全棄，9❤️9☘️ 已經有 56.9% 跟注。拿走 9❤️，HJ 能用兩張紅心打這一注的牌，從約 3.86 組降到 2.64 組。跟注和棄牌的 EV 取到小數點後三位都約為零。'
    ],chart:chart('面對 HJ 這一注，兩種 88 和兩種 99 各有多常棄牌、跟注？',
      ()=>pockets.flatMap(h=>[[boardText(h)+' 棄',rate(back,'F',h)],[boardText(h)+' 跟',rate(back,'C',h)]]),
      '9❤️9☘️ 另外還有 0.8% 過牌加注。兩個主要選項這麼接近，不必為了偶爾棄掉這手牌懊惱。',pockets.flatMap(()=>['fold','call']))}
  ],
  rule:'面對翻牌下注，先算跟到底需要多少權益，再看還剩多少籌碼。若這手牌只在對方最容易停手時贏得多，對上他繼續打的牌又很難追，跟一注也可能太貴。',
  transfer:'轉牌還是 2❤️。對手是 6♠️6☘️，河牌 6❤️。你拿 8❤️8☘️ 和 8♠️8☘️，結果相同嗎？',
  resolution:'對手都中了三條。拿黑 8 你只剩一對，輸掉底池。拿 8❤️ 剛好和牌面四張紅心湊成同花。這次多贏的是讓對方中三條的 6❤️。'
});

const nines=['9d8d','Ks9s','As9s','9s8s'];
const roads=['AcKc','Kc9c','4s4c','AcQd'];
const decisions=(id,holdings)=>holdings.flatMap(h=>[[boardText(h)+' 棄',rate(id,'F',h)],[boardText(h)+' 跟',rate(id,'C',h)]]);

const missingJack=lesson('gutshot',lead38,nines[0],[early,pre[0]],{
  title:'跟注要 26.21%，只有 24.51% 的 9🔷8🔷 為什麼可以跟？',
  tags:['98s','K9s','A9s','卡順','隱含賠率'],
  intro:'35bb，LJ 開到 2.2bb，你在 HJ 拿 9🔷8🔷 跟注，後面沒人進來。翻牌 Q❤️T🔷4❤️，底池 6.9bb。這回 LJ 沒過牌，直接打 3.8bb。你差一張 J 就有順子。',
  question:'如果現在就拿得到那張 J，你比較想拿 9🔷8🔷 還是 K♠️9♠️？',
  feedback:'先挑一張 J🔷。對手如果拿 AK，你兩次都會中順子，也兩次都落後。真正不同的地方要多發一張牌才看得出來。',
  sections:[
    {title:'先挑三手權益都在 24% 多一點的牌',paragraphs:[
      '若跟完兩人都不再下注，3.8bb 換 14.5bb 的底池，你需要 26.21% 權益。你的 9🔷8🔷 差了將近 2%。換 K♠️9♠️，差不多。把 K 換成 A，甚至還稍微多一點權益。',
      '把 9🔷8🔷 換成 9♠️8♠️，還是一樣有四張 J，卻再少了 3.30%。哪一張轉牌會讓你特別想把方塊換回來？'
    ],chart:chart('對上 LJ 打 3.8bb 的牌，這四手各有多少權益？',
      ()=>nines.map(h=>[boardText(h),eq(lead38,h)]),
      '先看前三列，最大和最小只差 0.12%。只有前兩手有機會在轉牌就成順。')},
    {title:'現在看看 HJ 真的留下哪幾手',paragraphs:[
      '前三手裡權益最高的 A♠️9♠️，原解全棄。你拿 9🔷8🔷 卻完全不棄，84.3% 跟注，其餘加注。K♠️9♠️ 也有 83.9% 跟注。',
      '還要問一句，翻前真會拿這些牌跟嗎？你坐在 LJ 旁邊，後面還有四家。拿 98s 約 63% 平跟，K9s 只有約 32%。翻牌沒有蓋到任何一張 9、8、K，四種花色都還在，帶到這裡的 K9s 合計卻只約 1.26 組。'
    ],chart:chart('HJ 面對 3.8bb，棄牌和跟注各占多少？',
      ()=>decisions(lead38,nines),
      '兩列加起來不到 100% 的部分會加注。9♠️8♠️ 一次也沒跟，還是有 4.7% 加注。',nines.flatMap(()=>['fold','call']))},
    {title:'你想要的 J，對手也想要',paragraphs:[
      '你如果拿 9🔷8🔷，轉牌來 J，8、9、T、J、Q 剛好排起來。對方卻有兩種牌可以做出更大的順子。K9 排到 K，AK 排到 A。',
      '這兩種牌差多少？LJ 真的會拿 A☘️K☘️ 打這一注，比例有 35.8%。把所有 AK 的花色一起算，還有約六組。K9 只剩約半組，光是你拿走的 9🔷，就讓他少了一手有後門花的 K🔷9🔷。',
      '換 K♠️9♠️，你自己中的是 K 高順。同時你手上那張 K 讓對方少了約一組半 AK。但遇到剩下的 AK，還是得追。'
    ],chart:mass('固定你拿的 9 和另一張牌，LJ 打 3.8bb 的 AK 和 K9 各剩多少？',
      ()=>nines.flatMap(h=>[[boardText(h)+' 對 AK',left(lead38,h,keys('AKs','AKo'))],[boardText(h)+' 對 K9',left(lead38,h,keys('K9s','K9o'))]]),
      '這裡先數翻牌，還沒發 J。連你拿同樣點數的兩手 98，對方能打出來的 K9 也會不同。')},
    {title:'發 J🔷，LJ 翻開 A☘️K☘️',paragraphs:[
      '你拿 K♠️9♠️，河牌必須來 A 才能和他平分。剩下三張，沒有一張能獨贏。你拿 9♠️8♠️ 呢？就算河牌來 A，你沒有 K，連平分都辦不到。',
      '換回 9🔷8🔷。現在你有 8🔷、9🔷、T🔷、J🔷，河牌九張方塊都能贏。就算他手裡已經是最大順，你還有 9 除以 44，約 20.45% 的權益。',
      '把轉牌想成 J♠️ 就知道這個差異有多小。桌上只剩一張方塊，河牌即使再來一張，也湊不到五張。',
      '同樣是轉牌 J🔷，LJ 拿 4♠️4☘️。河牌 Q☘️ 讓對手做成葫蘆，你的順子輸了。換成 Q🔷，對手一樣有葫蘆，你的 9🔷8🔷 卻能和桌上的 T🔷、J🔷、Q🔷 做成同花順。'
    ],riverStudy:{board:board+'Jd',seats:['HJ','LJ'],hands:[nines,roads],initial:'7d'}},
    {title:'再回到翻牌，這次讓他拿 AQ',paragraphs:[
      '如果你只有 A♠️9♠️，最容易高估的就是那張 A。他拿 A☘️Q🔷，發 A 你有頂對，他卻有兩對。只對上 LJ 用來打這一注的 AQ，A♠️9♠️ 到攤牌只能分到約 2.67%。',
      '對同一類 AQ，9🔷8🔷 和 K♠️9♠️ 都還有兩成以上。這次遇到 J，兩手就都超前了。你會希望在自己補成順子、他還有頂對時，能多贏一注。'
    ],chart:chart('只對上 LJ 打 3.8bb 的 AQ，各手牌能分到多少？',
      ()=>nines.map(h=>[boardText(h),against(lead38,h,keys('AQs','AQo'))]),
      '仍然從翻牌發完轉河，沒有指定轉牌是 J。換手牌時也一起扣掉 LJ 不可能拿到的 AQ。')},
    {title:'跟一次還剩 29bb，後面能多贏，也能多輸',paragraphs:[
      '9🔷8🔷 直接發到攤牌，跟注比棄牌少 0.247bb。原解把後續打法算進來，跟注反而多賺 0.202bb。加到 8.6bb 也是約 0.202bb，這兩個選項很接近。',
      'K♠️9♠️ 也從負變正。A♠️9♠️ 則相反，直接攤牌只少約 0.23bb，連後面一起算，跟注要少 1.38bb。把前面的四張 J 和那幾組 AK 記住，再去想為什麼這三手不能看著同一個 24% 一起決定。'
    ],chart:chips('跟注比棄牌多賺多少？兩張都看完，或照原解繼續打',
      ()=>nines.flatMap(h=>[[boardText(h)+' 直接攤牌',calling(lead38,h).checkdown],[boardText(h)+' 原解跟注',gain(lead38,h,'C','F',3)]]),
      '9♠️8♠️ 跟注仍少約 0.21bb，但加到 8.6bb 的 EV 接近零。這也是為什麼它偶爾加注，卻不跟注。','call')}
  ],
  rule:'拿卡順想跟，先把缺的那一張放上桌。哪些更大的順子也在等它？真碰上了，自己還有什麼牌能補？最後用跟注的 EV 確認後面的機會值不值得。',
  transfer:'你拿 9🔷8🔷，轉牌 J🔷，對手拿 4♠️4☘️。對方想要公牌成對，河牌 Q🔷 能救他嗎？',
  resolution:'他有三張 4 加一對 Q，做成葫蘆。但你從 8🔷 一路排到 Q🔷，已經有同花順。換成 Q☘️，你只剩普通順子，才會輸給葫蘆。'
});

const cutoff='srp35-lj-co-'+board,cutoffCheck=cutoff+'-X',cutoffBet=cutoffCheck+'-vs-R3p8';
const callers=['HJ','CO','BTN'],afterLJ=[checked[0],cutoffCheck,checked[1]];
const afterBets=afterLJ.map(id=>id+'-vs-R3p8'),sixes=['6s6c','6h6c'],suited=['8s7s','8d7d','8h7h'];

const seven=lesson('seven',cutoffCheck,suited[0],[cutoff,...afterBets,checked[0],checked[1],pre[0],nodes[cutoff].parent,pre[1]],{
  replyStudy:{id:cutoffBet,combo:suited[0]},
  title:'8♠️7♠️ 在 HJ 更常詐唬，為什麼 LJ 反而更容易看到 CO 拿 87s？',
  tags:['87s','66','詐唬','組合數'],
  intro:'35bb，LJ 開到 2.2bb，HJ 棄牌。你在 CO 拿 8♠️7♠️ 跟注，後面都棄。翻牌 Q❤️T🔷4❤️，底池 6.9bb。LJ 過牌，你什麼也沒中，原解還是有 29.7% 會打 3.8bb。',
  question:'如果你坐前面一個位置，拿同樣兩張黑桃打 3.8bb 的比例高了一倍多。站在 LJ 那一邊，看到這一注就更該懷疑 HJ 拿了 87s 嗎？',
  feedback:'把這兩張黑桃從牌桌拿起來，退回翻前。先算有幾次能帶著這手牌走到翻牌，再看對方拿著一對 6 過牌時，會看到你這樣打幾次。',
  sections:[
    {title:'同樣是 87s，HJ 和 CO 的下注頻率差多少？',paragraphs:[
      'LJ 過牌，換你決定。同一手 8♠️7♠️，坐 HJ 只過牌 7%，打得最多的就是 3.8bb。到了 CO，過牌 41.7%，打 3.8bb 和打 2.3bb 的比例已經比較接近，分別是 29.7% 和 21.4%。',
      '再晚一個位置，到 BTN，打 3.8bb 只剩 8.1%。要是看完這一排數字就猜 HJ 這樣打時最容易有 87s，會猜反。'
    ],chart:chart('已經拿 8♠️7♠️ 跟到翻牌，LJ 過牌後多常打 3.8bb？',
      ()=>afterLJ.map((id,i)=>[callers[i],rate(id,'R3.8',suited[0])]),
      '三次權益分別約 14.91%、15.46%、15.44%。單看你拿這手牌能分到多少，很難猜出這個排列。','raise')},
    {title:'把翻前忘記的那一步乘回來',paragraphs:[
      '你在 HJ，後面有 CO、BTN 和兩個盲位，87s 只有 6% 平跟。移到 CO，平跟的比例是 84%。所以同一組 8♠️7♠️ 在兩桌帶到翻牌的分量，已經相差十四倍。',
      '坐 HJ，用 0.06 乘上 0.611，打 3.8bb 的黑桃 87 只有約 0.037 組。坐 CO，0.84 乘上 0.297，反而有 0.249 組。再分開算另外三種花色，四種加起來，CO 打出來的 87s 超過 HJ 的十倍。',
      '到了 BTN，翻前平跟已經有 95%，可是翻牌很少打這個尺寸。兩次行動都算進來，組數就落在另外兩桌中間。'
    ],chart:mass('LJ 拿 6♠️6☘️ 過牌，對手的 87s 原有幾組？其中幾組打 3.8bb？',
      ()=>afterLJ.flatMap((id,i)=>[[callers[i]+' 翻牌',responseCount(id,sixes[0],keys('87s'),()=>true)],
        [callers[i]+' 打 3.8',responseCount(id,sixes[0],keys('87s'),c=>c==='R3.8')]]),
      '6♠️6☘️ 沒有擋住這四種花色。第一列已經按翻前平跟率計算，第二列再把每一種花色各自的下注頻率乘進去。',callers.flatMap(()=>[null,'raise']))},
    {title:'他看到下注，還得拿全部下注的牌當分母',paragraphs:[
      '現在坐到 LJ 的座位上。你拿 6♠️6☘️ 過牌，看到 HJ 打 3.8bb。他能這樣打的牌約有 29.74 組，87s 只有 0.088 組，大約占 0.30%。',
      '換 CO 打，分母也變了。0.923 組除以約 35.51 組，占 2.60%。換 BTN，約 39.07 組裡只有 0.383 組是 87s，約占 0.98%。三個位置當中，你最容易在 CO 打這一注的時候遇到 87s。',
      '比方說他也有 2.46 組暗三條 4，光是這一手就比四種花色的 87s 加起來還多。'
    ],chart:mass('你在 LJ 拿 6♠️6☘️，三桌各有多少組會打 3.8bb？',
      ()=>afterBets.flatMap((id,i)=>[[callers[i]+' 全部',left(id,sixes[0])],[callers[i]+' 87s',left(id,sixes[0],keys('87s'))],[callers[i]+' 44',left(id,sixes[0],keys('44'))]]),
      '從 LJ 面對下注的牌直接回頭數。拿黑 6 看到 CO 打這一注，遇到暗三條 4 的機會約 6.92%。')},
    {title:'同樣沒中對，哪種 87 發完反而贏得比較多？',paragraphs:[
      '回到你在 CO。對 6♠️6☘️，8♠️7♠️ 有兩張高牌，直接攤牌可以分到約 28%。拿兩張方塊，多一個後門花，升到約 32%。換成兩張紅心，發完五張公牌反而是你能分到比較多。',
      '你會拿著紅心拚命打嗎？原解在 CO 拿 8❤️7❤️ 有 70.4% 過牌。過牌和打 3.8bb 的 EV 都是約 4.43bb，即使很常過牌，打一注也沒什麼損失。'
    ],chart:chart('CO 三種花色的 87，直接對 6♠️6☘️ 攤牌各有多少權益？',
      ()=>suited.map(h=>[boardText(h),share(board,h,sixes[0])]),
      '只比較這一對 6。你不會知道 LJ 的底牌，剛才 4.43bb 的 EV 還包括他可能拿到的其他牌。')},
    {title:'發一張 9🔷，想補順卻少了兩張 6',paragraphs:[
      '只看攤牌。你有 7、8、9、T，河牌來 6 或 J 都能成順。可是對方拿走兩張 6，所以順子只剩六張。你拿兩張黑桃，另有三張 8 和三張 7 能反超，合計十二張。',
      '拿兩張方塊，你還有九張方塊能成花，6🔷 和 J🔷 跟順子重複，總共多七張。再把對手換成 A☘️Q🔷，這次四張 6 都回來，但中一對已經不夠，而且 Q🔷 在他手上。你剩八張順子牌，加上六張不重複的方塊。'
    ],riverStudy:{board:board+'9d',seats:['CO','LJ'],hands:[suited,[sixes[0],'AcQd','4s4c']],initial:'6h'}},
    {title:'那一對 6 最後跟了嗎？',paragraphs:[
      '沒有。LJ 拿 6♠️6☘️，對 HJ 這一注有 36.26% 權益，對 CO 升到 41.78%。換 BTN 也有 40.96%。三次都是棄牌，硬跟至少少賺 0.45bb。',
      '如果改成 6❤️6☘️，對 CO 就有 30.2% 跟注。換 BTN 還有 47.9% 跟注。兩桌跟注比棄牌都只多約 0.003bb，已經接近打平。你可以說這次更常遇到 87s，可別把這幾組牌當成整個跟注決定的理由。'
    ],chart:chips('從 LJ 這邊看，跟 3.8bb 比棄牌多賺多少？',
      ()=>afterBets.flatMap((id,i)=>sixes.map(h=>['對 '+callers[i]+' '+boardText(h),gain(id,h,'C','F',3)])),
      '拿黑 6 對 CO 一定先過牌，拿 6❤️6☘️ 只有約 62% 先過牌。這裡都已經走到面對下注的那一步。','call')}
  ],
  rule:'拿到某一手牌多常打，和看到這一注多常遇到那手牌，分母不同。先把翻前留下多少組乘回來，最後才除以這個尺寸全部有幾組。',
  transfer:'還是 9🔷 轉牌，你在 CO 拿 8🔷7🔷。LJ 這次拿 4♠️4☘️。八張順子牌、九張方塊，先扣兩張重複的，為什麼還要再扣兩張？',
  resolution:'Q🔷 讓他補葫蘆，4🔷 讓他補四條。這兩張雖然讓你成花，都贏不了。你能贏十三張，其中 6🔷 和 J🔷 都是同花順。'
});

const coLead=cutoff+'-vs-R3p8',jacks=['JsJc','JhJc'],twoSeats=[coLead,cutoffBet],pairNames=['你在 CO','你在 LJ'];
const asCaller=read=>jacks.flatMap(h=>twoSeats.map((id,i)=>[pairNames[i]+' '+boardText(h),read(id,h)]));
const jacksRiver=['AsQc','AsAd','AhQd','AhKh'];

const pairBetween=lesson('two-jacks',cutoff,jacks[0],[cutoffCheck,...twoSeats,nodes[cutoff].parent],{
  title:'同樣拿 JJ 跟 3.8bb，權益少 6% 的那一邊反而賺得多？',
  tags:['JJ','過牌跟注','位置'],
  intro:'35bb，你在 LJ 拿 J♠️J☘️ 開到 2.2bb，HJ 棄牌，CO 跟注，後面都棄。翻牌 Q❤️T🔷4❤️，底池 6.9bb。你的口袋對介於 Q 和 T 中間，過牌是最常見的選擇。',
  question:'你過牌，CO 打 3.8bb。換個座位，改成你在 CO 拿同一手 JJ，LJ 直接打 3.8bb。哪一次你比較願意跟？',
  feedback:'跟注要補的錢相同，兩邊卻很少拿同一批牌來打。先找平跟者不常有的 AA，再看兩邊各有多少組兩對和暗三條。最後把手上的 J♠️ 換成 J❤️。',
  sections:[
    {title:'過牌前，你已經贏過 CO 不少牌',paragraphs:[
      '你拿兩張黑 J，對 CO 翻前平跟進來的所有牌，有 62.99% 的攤牌權益。原解約三分之二過牌，另外約兩成打 1.4bb，直接打 3.8bb 則不到 6%。',
      '假如你選擇過牌，他會看著自己的底牌決定要不要打。他拿 4♠️4☘️ 有 90.7% 打 3.8bb，拿 6♠️6☘️ 卻只有 0.1%。等你真看到 3.8bb，剛才的 62.99% 還剩多少？'
    ],chart:chart('J♠️J☘️ 在 LJ 的第一個決定',
      ()=>[['過牌',rate(cutoff,'X',jacks[0])],...['1.4','2.3','3.8'].map(n=>['打 '+n+'bb',rate(cutoff,'R'+n,jacks[0])])],
      '過牌、打 1.4bb 或打 3.8bb 的 EV 只差約 0.003bb。先挑最常走的過牌，看看接下來會發生什麼。',['call','raise','raise','raise'])},
    {title:'坐回 CO，面對的這一注又是誰打的？',paragraphs:[
      'LJ 過牌再看到 CO 打，黑 J 遇上這群牌還有 50.89%。你換到 CO，翻前先平跟，這次由 LJ 直接打，黑 J 的權益卻只有 44.45%。',
      '兩個 3.8bb 都放在 6.9bb 的底池裡，跟注以後也都剩 29bb。但 LJ 直接打這個尺寸約占 13.94%，CO 看到過牌再打這個尺寸約占 24.02%。這兩個比例各自包含所有可能的手牌。'
    ],chart:chart('現在你是面對下注的人，JJ 有多少攤牌權益？',
      ()=>asCaller(eq),
      '第一列是你在 CO，面對開池者下注。第二列是你在 LJ，過牌後面對平跟者下注。換一張紅心 J，次序仍然一樣。')},
    {title:'先數超對，再找暗三條',paragraphs:[
      '你在 CO 拿黑 J，LJ 能拿 4.40 組 AA 或 KK 打這一注。換你在 LJ，CO 能拿這兩手打出來的，合計不到一組。原因得回到翻前。',
      '例如 A♠️A🔷，LJ 全部開池，看到翻牌有 14.4% 打 3.8bb。換 CO 拿到，翻前只有 5.6% 平跟。雖然看到過牌有 72.3% 打這一注，兩次乘起來仍只約 0.04 組。',
      '再看兩對和暗三條。你在 CO，對手這一注裡有約 2.68 組。你在 LJ，對手反而有約 4.25 組。光算超對會漏了這一群。'
    ],chart:mass('固定你拿 J♠️J☘️，打出 3.8bb 的人有哪些比你大的牌？',
      ()=>twoSeats.flatMap((id,i)=>[[pairNames[i]+' 對超對',left(id,jacks[0],keys('AA','KK'))],
        [pairNames[i]+' 對頂對',left(id,jacks[0],r=>withQueen(r)&&madeCategory(board,r.combo)===1)],
        [pairNames[i]+' 對兩對以上',left(id,jacks[0],r=>madeCategory(board,r.combo)>=2)]]),
      '第一次下注的人一共有約 34.12 組，過牌後才下注的人約 32.44 組。頂對只數剛好一對 Q。')},
    {title:'你拿走 J❤️，哪一桌少掉比較多聽牌？',paragraphs:[
      'J♠️J☘️ 換成 J❤️J☘️。這張 J❤️ 會讓對方拿不到 K❤️J❤️、A❤️J❤️ 等牌。兩桌本來都有將近五組兩張紅心，現在坐 CO 面對 LJ 打，少了約 0.55 組。你在 LJ 過牌後再看到 CO 打，卻少了約 1.42 組。',
      '另外還有一件跟阻擋無關的好處。對方就算拿兩張黑牌，轉河連續發兩張紅心，你手裡的 J❤️ 也有機會幫你反超。'
    ],chart:mass('JJ 換一張花色，對方這一注裡的兩張紅心還有幾組？',
      ()=>twoSeats.flatMap((id,i)=>jacks.map(h=>[pairNames[i]+' '+boardText(h),left(id,h,r=>r.combo[1]==='h'&&r.combo[3]==='h')])),
      '兩張紅心不一定都還沒中對。像 A❤️T❤️ 也會算在這裡，因為翻牌的 T 是方塊。')},
    {title:'轉牌 T❤️，先試河牌 A❤️',paragraphs:[
      '你在 LJ 跟注，CO 如果拿 A♠️Q☘️，轉牌過後是 Q 和 T 兩對。你拿黑 J 只剩兩張 J 能贏。換成 J❤️J☘️，九張紅心都能贏，加起來有十一張。',
      '對方改成 A♠️A🔷，你同樣有後門花補成的機會。可是 A❤️ 會讓他用三張 A 配兩張 T 湊成葫蘆。原本九張紅心變成八張，算上兩張 J 正好十張。',
      '再把他換成 A❤️Q🔷。你發到紅心，他也有更大的同花。這一次你只有兩張 J 能救。',
      'CO 改拿 A❤️K❤️，J♠️J☘️ 看起來有兩張 J 和兩張 T 可以補葫蘆。偏偏 J❤️ 會讓對方做成皇家同花順，你只能贏 J🔷、T♠️ 和 T☘️。換成自己拿 J❤️J☘️，這次剩下的兩張 J 才都能算。'
    ],riverStudy:{board:board+'Th',seats:['LJ','CO'],hands:[jacks,jacksRiver],initial:'Ah'}},
    {title:'真正跟一次，要把兩人的位置放回去',paragraphs:[
      '你拿黑 J 在 CO 跟，權益只有 44.45%，但跟注比棄牌多 0.148bb。換到 LJ，有 50.89%，跟注卻只多 0.047bb。兩桌幾乎都跟，前一桌放棄這一注的損失大一點。',
      '坐在 CO，如果 LJ 轉牌過牌，你可以 check back 看河牌。換到 LJ，你得先決定要不要打，過牌也沒辦法保證不再面對下注。不過兩桌連打出來的牌都不同，不能把兩個 EV 相減，就說坐在後面一定值這麼多。',
      '反倒是換成 J❤️，兩次跟注都比剛才多賺超過 0.85bb。下一次拿到一對 J，看見兩張紅心，先別急著把兩張 J 疊在一起。'
    ],chart:chips('面對同樣 3.8bb，跟注比棄牌多賺多少？',
      ()=>asCaller((id,h)=>gain(id,h,'C','F',3)),
      '在 CO，兩種 JJ 都全跟。LJ 的黑 J 還有 0.3% 過牌加注，所以跟注比例是 99.7%。','call')}
  ],
  rule:'同樣的底池和下注，先分清楚是開池者直接打，還是平跟者看到過牌才打。把自己能不能在轉牌最後行動，和對方會拿哪些牌打，分開來看。',
  transfer:'轉牌一樣是 T❤️，這次 CO 拿 A❤️K❤️。你有兩張黑 J，剩下兩張 J、兩張 T 都能補葫蘆，為什麼只能贏三張？',
  resolution:'J❤️ 讓你湊出 J 滿 T，卻也讓他做出皇家同花順。剩下 J🔷、T♠️ 和 T☘️ 能贏。換成你拿 J❤️J☘️，對方湊不出皇家同花順，就真的有四張。'
});

const hijack='srp35-hj-co-'+board,blindButton=button+'-vs-R5p75',bigCO=hijack+'-vs-R5p75';
const shifted=[cutoff,hijack,button],shiftNames=['LJ 對 CO','HJ 對 CO','HJ 對 BTN'];
const heartAces=['AhTh','Ah8h','Ah2h'];
const smallPairs=keys('22','33','55','66','77','88','99');
const heartDraw=r=>r.combo[1]==='h'&&r.combo[3]==='h';
const heartTen=r=>heartDraw(r)&&r.combo.includes('Th');

const aceAndTen=lesson('heart-ten',hijack,heartAces[0],[cutoff,button,blindButton,bigCO,nodes[hijack].parent],{
  title:'同樣聽最大同花，怎麼 A❤️T❤️ 幾乎都過牌，A❤️2❤️ 卻打了近六成？',
  tags:['ATs','A2s','同花聽牌','中對'],
  intro:'35bb，前面三家棄牌，你在 HJ 拿 A❤️T❤️ 開到 2.2bb，CO 平跟，後面都棄。翻牌 Q❤️T🔷4❤️，底池 6.9bb。你有一對 T，還在聽最大同花。',
  question:'把手上的 T❤️ 換成 2❤️，你還是一樣想看到下一張紅心。哪一手更希望 CO 現在就把 88 棄掉？',
  feedback:'試試看對方把 8♠️8☘️ 攤在桌上。你拿 A❤️T❤️，直接發到河牌能分到將近 95%。拿 A❤️2❤️ 卻連一半都不到。這還只看了你能不能贏，接下來再看對方有沒有牌願意跟。',
  sections:[
    {title:'拿走那對 T，反而更常打',paragraphs:[
      '對 CO 跟進來的牌，你拿 A❤️T❤️ 有 77.14% 的攤牌權益。這麼強的一手，翻牌只打 2.7%，大部分選擇先過牌。',
      '如果換成 A❤️8❤️，你沒中對，權益掉到約 55%，下注卻多到將近四分之一。再把 8❤️ 換成 2❤️，權益只再掉不到 3%，下注已經超過一半。'
    ],chart:chart('HJ 面對 CO 平跟，這三手牌各有多少權益？多常下注？',
      ()=>heartAces.flatMap(h=>[[boardText(h)+' 權益',eq(hijack,h)],[boardText(h)+' 下注',rate(hijack,'bet',h)]]),
      '拿 A❤️2❤️ 時，最常用的是 3.8bb。這一手有 37.1% 打 3.8bb，另有 13.8% 打 5.75bb。',heartAces.flatMap(()=>[null,'raise']))},
    {title:'還是碰到 CO，往前坐一個位置呢？',paragraphs:[
      '讓 CO 繼續平跟，改成你在 LJ 開池。同樣拿紅心 AT，下注就從 2.7% 增到 22%。再換回你坐 HJ，這一次 CO 棄牌，換 BTN 平跟，你也有約 23% 下注。',
      '兩次變動都讓你更常打。不過就算換了位置，紅心 A2 仍然比紅心 AT 更常打。先來看那一對 T 能替你贏到什麼。'
    ],chart:chart('同一張 Q❤️T🔷4❤️，開池者有多常下注？',
      ()=>[heartAces[0],heartAces[2]].flatMap(h=>shifted.map((id,i)=>[shiftNames[i]+' '+boardText(h),rate(id,'bet',h)])),
      '前後三列分別固定紅心 AT 和紅心 A2。開池都到 2.2bb，這兩手翻前也都能走到這一步。','raise')},
    {title:'把 88 留下來，能多拿多少？',paragraphs:[
      '回到你在 HJ 對 CO。把 22、33 和 55 到 99 放在一起。你拿 A❤️T❤️，對方約有 30.88 組這樣的小對子。對上這些牌，你平均能分到約 94%。就算他過牌看下一張，也沒那麼容易追過你。',
      '換 A❤️2❤️，對手還有約 29.33 組，你能分到的卻只剩 46.62%。只看 8♠️8☘️ 這一手，若能當場打走他，和直接攤牌相比，多拿的是底池的 52.22%，約 3.60bb。',
      '再想想他只中一對 T 的時候。你拿紅心 AT，除了已經中對，還有最大的踢腳。拿紅心 A2，你對這批牌的權益少了一半左右。'
    ],chart:chart('只對 CO 的小對子，或只對一對 T，你各有多少攤牌權益？',
      ()=>heartAces.flatMap(h=>[[boardText(h)+' 對小對',against(hijack,h,smallPairs)],
        [boardText(h)+' 對一對 T',against(hijack,h,r=>r.key.includes('T')&&madeCategory(board,r.combo)===1)]]),
      '44 在這裡已經是暗三條。只算一對 T 時，也把兩對 QT 和暗三條 TT 拿掉。')},
    {title:'有一群牌看見你下注很想跟，剛好被 T❤️ 擋掉了',paragraphs:[
      '假如你拿 A❤️2❤️，CO 可能有 K❤️T❤️、J❤️T❤️、T❤️9❤️ 或 T❤️8❤️。一對加同花聽牌，偏偏你聽的花比他大。照翻前平跟的比例算，四手合計約 3.63 組。',
      '你拿 A❤️8❤️，拿走了最後一手，另外三種還在。換成 A❤️T❤️，這四種就都不可能了。CO 所有兩張紅心的牌，也從 9.28 組降到 5.65 組。'
    ],chart:mass('CO 有幾組同花聽牌？其中幾組還有一對 T？',
      ()=>heartAces.flatMap(h=>[[boardText(h)+' 全部聽花',left(hijack,h,heartDraw)],[boardText(h)+' 一對加聽花',left(hijack,h,heartTen)]]),
      '每次你自己都拿著 A❤️。對手這些紅心聽牌若補成一般同花，都不可能比你的花大。')},
    {title:'換到 BTN 平跟，有沒有真的棄掉 88？',paragraphs:[
      '換一桌來驗證剛才的想法。你在 HJ 拿 A❤️2❤️，BTN 平跟。這次你有 40.2% 打 5.75bb。BTN 拿 8♠️8☘️ 全棄，跟注比棄牌少約 0.915bb。',
      '再看 BTN 的一對 T 加同花聽牌。四手牌加起來約 3.93 組，這一注全部跟。算上所有會跟注的牌，你還能分到 49.93%。對上加注的牌，也有約 47.35%。',
      '回到 CO 平跟這桌。你拿 A❤️2❤️ 打 5.75bb，CO 拿兩張黑 8 也全棄。四手一對 T 加聽花現在只剩約 3.63 組，仍然全跟。把其他會跟注的牌加回來，你的權益是 48.97%。'
    ],chart:mass('你拿 A❤️2❤️ 打 5.75bb，BTN 的小對子和聽花棄了多少？再對照 CO 的 88',
      ()=>[['BTN 小對',smallPairs],['BTN 88',keys('88')],['BTN T 加聽花',heartTen],['CO 88',keys('88'),bigCO]]
        .flatMap(([s,f,id=blindButton])=>[[s+' 原有',left(nodes[id].parent,heartAces[2],f)],
          [s+' 棄牌',responseCount(id,heartAces[2],f,c=>c==='F')]]),
      'BTN 的 88 已算進第一列的小對子。兩桌都是黑色 88 全棄，換成其他花色，還是有少數會跟。',[null,'fold',null,'fold',null,'fold',null,'fold'])},
    {title:'回到 CO，轉牌發 J❤️，最大同花還怕什麼？',paragraphs:[
      '先把轉牌發出來比較牌力，不限定前面哪一家下注。CO 拿 K❤️9❤️，現在兩家都成花。你拿 A❤️2❤️ 領先，河牌卻還有一張 T❤️ 會讓他用 9 到 K 連成同花順。',
      '你拿 A❤️T❤️ 就沒有這個問題。再換成對方有 Q♠️Q☘️，你的 T❤️ 同樣有用。原本三張 T 都能讓他補成葫蘆，這次只剩兩張。'
    ],riverStudy:{board:board+'Jh',seats:['HJ','CO'],hands:[['AhTh','Ah2h'],['Kh9h','QsQc','QsTs']],initial:'Tc'}},
    {title:'沒打那一注，損失到底有多大？',paragraphs:[
      '回到翻牌，拿紅心 A2，打 3.8bb 比過牌多約 0.003bb，打 5.75bb 只多約 0.001bb。下注雖然過半，不用為偶爾過牌擔心，這點差距也可能受收斂誤差影響。',
      '反而是你拿了一對 T，因為覺得自己牌夠好就打 5.75bb，會比過牌少約 0.34bb。你已經有許多本來就贏得了的牌，又拿走對方一整批會想繼續的聽牌。'
    ],chart:chips('HJ 對 CO，打 3.8bb 或 5.75bb 比過牌多賺多少？',
      ()=>heartAces.flatMap(h=>['R3.8','R5.75'].map(code=>[boardText(h)+' 打 '+code.slice(1),gain(hijack,h,code,'X',3)])),
      '紅心 AT 偶爾打的兩種尺寸是 1.4bb 和 2.3bb。這兩種尺寸的 EV 和過牌都差不到 0.003bb。','raise')}
  ],
  rule:'拿最大同花聽牌，先看另一張底牌有沒有幫你中對。再找一手你希望他棄掉的牌，和一手你希望他留下來的聽牌。兩邊都看，才知道這一注能爭取什麼。',
  transfer:'你拿 A❤️T❤️，轉牌還是 J❤️。CO 已經有 Q♠️T♠️ 兩對，他最後有幾張牌能贏？如果改拿 A❤️2❤️ 呢？',
  resolution:'剩兩張 Q 和 T☘️，總共三張。你換成 A❤️2❤️，T❤️ 也回來了。這次那張紅心替對方補的是 T 滿 Q，四張都贏你的同花。'
});

const waits=hijack+'-X',afterCO=waits+'-vs-R3p8';
const tens=['AhTh','KhTh','JhTh','Th9h'],onlyTen=r=>r.key.includes('T')&&madeCategory(board,r.combo)===1;
const shortTens=[tens[3],tens[0]];

const twoTens=lesson('two-tens',waits,tens[3],[hijack,afterCO,nodes[hijack].parent],{
  title:'紅心 AT 和 T9 在 CO 都打 63.8%，被跟注後差多少？',
  tags:['T9s','ATs','同花聽牌','過牌'],
  replyStudy:{id:afterCO,combo:tens[3]},
  intro:'35bb，HJ 開到 2.2bb，你在 CO 拿 T❤️9❤️ 跟注，BTN 和兩個盲位棄牌。底池 6.9bb，翻牌 Q❤️T🔷4❤️，HJ 過牌。你有中對加同花聽牌，原解有 50.7% 打 3.8bb。',
  question:'如果把 9❤️ 換成 A❤️，你會更常打嗎？那換成 K❤️ 或 J❤️ 呢？',
  feedback:'四手都拿著 T❤️。踢腳最大和最小的兩手，總下注頻率剛好一樣。兩手都打 3.8bb 的時候，對方拿 A♠️T♠️ 幾乎一定跟，我們就先用這一手來看差別。',
  sections:[
    {title:'同一對 T，先後手的差別有多大？',paragraphs:[
      '你在 HJ 開池，CO 跟。拿紅心 T9，翻牌只有 0.7% 會先打。換到 CO，拿同一手牌平跟，看到 HJ 過牌，下注一下變成 63.8%。',
      '紅心 AT 在 CO 也是 63.8%。中間的紅心 KT 和 JT 卻都只打三成多。你看見過牌時，對手有多少牌還能贏你這一對 T？'
    ],chart:chart('在 HJ 先行，或在 CO 面對過牌，四種一對加同花聽牌多常下注？',
      ()=>tens.flatMap(h=>[[boardText(h)+' 在 HJ',rate(hijack,'bet',h)],[boardText(h)+' 在 CO',rate(waits,'bet',h)]]),
      '先打和看到過牌後才打是兩個不同的決定。你換位子時，也從翻前開池的人換成平跟的人。','raise')},
    {title:'把 HJ 自己先打的牌拿走',paragraphs:[
      '你在 CO 拿 T❤️9❤️。對方開池的 AA 和 KK 原有十二組，看到他過牌，剩約 5.29 組。再看只有一對 T 的牌，原有 31.34 組，還有 30.45 組。兩群牌留下來的比例差很多。',
      '改拿 A❤️T❤️，你手上已經有一張 A，六組 AA 只剩三組，跟 KK 加起來九組。HJ 過牌以後合計還有約 3.93 組。'
    ],chart:mass('固定 CO 的紅心 AT 或 T9，HJ 過牌前後還有幾組？',
      ()=>[tens[0],tens[3]].flatMap(h=>[['超對',keys('AA','KK')],['一對 T',onlyTen]].flatMap(([s,f])=>
        [[boardText(h)+' '+s+' 原有',left(hijack,h,f,'HJ')],[boardText(h)+' '+s+' 過牌',left(waits,h,f)]])),
      '看前兩列就能驗算拿 A❤️ 的效果。過牌前扣掉三組 AA，過牌後兩手的差距縮小到約 1.36 組。')},
    {title:'換一個踢腳，對一對 T 差到三成多',paragraphs:[
      '你拿紅心 AT，check back 直接發到底的話，只對那群一對 T，有約 86% 的權益。換紅心 T9，這一次你常常得想辦法追過對方的踢腳，只剩約 54%。',
      '譬如對方拿 A♠️T♠️。你拿紅心 AT，最差也能平分。你拿紅心 T9，從翻牌發完只能分到約 46%。'
    ],chart:chart('HJ 過牌後，你對他全部的牌、只對一對 T，各有多少攤牌權益？',
      ()=>tens.flatMap(h=>[[boardText(h)+' 對全部',eq(waits,h)],[boardText(h)+' 對一對 T',against(waits,h,onlyTen)]]),
      '先把下注放在一邊。每次都把 HJ 拿這手牌開池、再過牌的比例算進來，沒有讓四種踢腳碰到完全相同的對手。')},
    {title:'已經知道兩手都打 63.8%，還猜得到尺寸嗎？',paragraphs:[
      '紅心 AT 有 18.9% 打 2.3bb，42.3% 打 3.8bb。紅心 T9 少用一些 2.3bb，打 3.8bb 反而多到 50.7%。',
      '現在兩手都選 3.8bb。HJ 過牌後拿著一對 T，對紅心 AT 會跟約 21.05 組，對紅心 T9 則跟約 22.44 組。還要多問一句，這些跟注裡有多少是 AT？'
    ],chart:chart('CO 的 2.3bb 和 3.8bb 各占全部機會多少？',
      ()=>tens.flatMap(h=>[[boardText(h)+' 打 2.3',rate(waits,'R2.3',h)],[boardText(h)+' 打 3.8',rate(waits,'R3.8',h)]]),
      '拿紅心 T9 時，還有 1.6% 打 1.4bb、0.8% 打 5.75bb。把四個尺寸加在一起，才是 63.8%。','raise')},
    {title:'對手拿 AT，幾乎一手都不肯棄',paragraphs:[
      '你有 A❤️T❤️，對方剩約 5.88 組 AT，其中 5.87 組跟注。你有 T❤️9❤️，他可以有 7.83 組 AT，約 7.82 組跟注。這兩次，零頭都拿去過牌加注了。',
      '把他跟注的其他牌加回來，兩手被跟時的權益就差了 10% 以上。遇到加注，兩手仍然都有五成多的攤牌權益。轉牌和河牌還有籌碼要打，這個數字不能直接當成跟加注能賺多少。'
    ],chart:chart('CO 打 3.8bb，對 HJ 跟注和加注的牌，分別有多少權益？',
      ()=>tens.flatMap(h=>{
        const {call,raise}=replyEquity(afterCO,h);
        return [[boardText(h)+' 被跟',replyPercent(call.equity)],[boardText(h)+' 被加',replyPercent(raise.equity)]];
      }),
      '紅心 T9 約有 42.51% 被跟，9.79% 被加注。這裡分開發完兩種情況的轉河牌，只算攤牌能分到的部分。')},
    {title:'轉牌翻出 8☘️，這次你可能更想拿 9❤️',paragraphs:[
      '假設 HJ 是 A☘️Q🔷。你拿紅心 T9，九張紅心加三張別的花色的 J，都能補花或順。再加三張 9 和兩張 T，竟然有十七張能贏。',
      '拿紅心 AT，九張紅心和兩張 T 還有用。可惜你中 A 時，對方也中了，還有一對 Q。非紅心的 J 也沒辦法讓你成順。合計只贏十一張。',
      '現在換 A♠️T♠️。你拿紅心 T9 還能贏十五張，另外二十九張全輸。拿紅心 AT 只能獨贏九張，另外三十五張都平分。別只比獨贏的次數。'
    ],riverStudy:{board:board+'8c',seats:['CO','HJ'],hands:[shortTens,['AcQd','AsTs','4s4c']],initial:'Jc'}},
    {title:'多打到 5.75bb，誰比較吃虧？',paragraphs:[
      '回到你在 CO 剛看到過牌。打 3.8bb 比 check back 多賺多少？紅心 T9 約多 0.002bb，紅心 AT 約多 0.003bb。你若打到 5.75bb，前者少約 0.008bb，後者卻少約 0.145bb。',
      '反過來看更小的 1.4bb，這四手的 EV 甚至都比過牌高約 0.02bb，卻只偶爾這樣打。這種差距可能有收斂誤差，別用某一注最高的 EV 取代整手牌的打法。'
    ],chart:chips('CO 下注比過牌多賺多少？比較 3.8bb 和 5.75bb',
      ()=>tens.flatMap(h=>['R3.8','R5.75'].map(code=>[boardText(h)+' 打 '+code.slice(1),gain(waits,h,code,'X',3)])),
      '你打 3.8bb 被跟，轉牌底池 14.5bb。改打 5.75bb 被跟，會變成 18.4bb。兩種下注後還有兩街。','raise')}
  ],
  rule:'一對加同花聽牌，先比較對方那些比你踢腳大的牌。遇到跟注，除了聽花，還有機會靠哪張牌追過他？把兩手拆到這一步，再看要用多大的注。',
  transfer:'同樣轉 8☘️，這次把 HJ 換成 4♠️4☘️，只比較攤牌。你拿 T❤️9❤️，九張紅心都贏嗎？',
  resolution:'8❤️ 會讓他補成 4 滿 8。剩八張紅心，加三張其他花色的 J，可以贏十一張。拿 A❤️T❤️ 就少了這三張 J，只剩八張。'
});

const swaps=['AcKs','AcKh','AhKc','AhKh'],oneRed=swaps.slice(1,3);
const fourChecks=[back,cutoffBet,afterCO,checked[2]+'-vs-R3p8'];

const kingBlock=lesson('king-block',afterCO,swaps[1],[hijack,waits,...fourChecks.filter(id=>id!==afterCO)],{
  title:'AK 只拿一張紅心，K❤️ 怎麼比 A❤️ 更常過牌加注？',
  tags:['AKo','過牌加注','阻擋','同花順'],
  intro:'35bb，你在 HJ 拿 A☘️K❤️ 開到 2.2bb，CO 平跟，後面三家都棄。底池 6.9bb，翻牌 Q❤️T🔷4❤️。你過牌，他打 3.8bb，你有 61.8% 會加到 11.8bb。',
  question:'假如把兩張牌的花色對調，拿 A❤️K☘️。你擋住對方的最大同花聽牌，過牌加注會更多嗎？',
  feedback:'反而少了。先把兩張紅心都拿掉，再一張一張放回去。這四種 AK，拿到越多紅心，對手能用來下注的同花聽牌確實越少，但最常過牌加注的那一手只拿到 K❤️。',
  sections:[
    {title:'你拿兩張紅心，原解幾乎每次都跟',paragraphs:[
      '沒有紅心的 A☘️K♠️，跟注占了 97.6%。只換成 K❤️，這次約七成加注。若是只有 A❤️，跟注回到六成多。兩張都拿到，跟注竟然多到 99.1%。',
      '你拿 A☘️K❤️，最常加到 11.8bb。因為你是先過牌的人，現在要放進去整筆 11.8bb。他若想跟，還要補 8bb，跟完底池 30.5bb，身後各剩 21bb。'
    ],chart:chart('HJ 過牌，CO 打 3.8bb，四種 AK 各有多常跟注或加注？',
      ()=>swaps.flatMap(h=>[[boardText(h)+' 跟',rate(afterCO,'C',h)],[boardText(h)+' 加',rate(afterCO,'bet',h)]]),
      '加注合計所有尺寸，包括全下。A☘️K❤️ 除了常加到 11.8bb，還有 7.7% 加到 15.85bb。',swaps.flatMap(()=>['call','raise']))},
    {title:'A❤️ 比 K❤️ 多擋掉哪些同花聽牌？',paragraphs:[
      '先拿 A☘️K♠️。這時 CO 打出來的兩張紅心約有 6.27 組。只把 K♠️ 換成 K❤️，剩 4.44 組。改拿 A❤️K☘️，反而只剩 3.63 組。',
      '你拿 K❤️，雖然拿掉了 K❤️J❤️，卻還留給對方 A❤️3❤️、A❤️5❤️、A❤️T❤️ 等牌。這些帶 A❤️ 的聽牌加起來約 2.56 組。你拿 A❤️，留下來帶 K❤️ 的聽牌只有約 1.75 組。',
      '假如你把兩張紅心都拿到，就剩約 1.88 組。剛才那手 T❤️9❤️ 仍然在裡面。'
    ],chart:mass('扣掉你的 AK，CO 用兩張紅心打 3.8bb 的牌還有幾組？',
      ()=>swaps.map(h=>[boardText(h),left(afterCO,h,heartDraw)]),
      '這裡已算過翻前跟注和翻牌下注的比例。例如 T❤️9❤️ 翻前約 73% 平跟，看到過牌後有 50.7% 打 3.8bb，剩下約 0.37 組。')},
    {title:'既然擋掉更多聽牌，是不是就比較容易贏？',paragraphs:[
      '固定你手上只有一張紅心。對他所有打 3.8bb 的手牌，兩手權益都在五成附近。只挑他拿兩張紅心的時候，也都是四成四左右。',
      '你目前是 A 高，轉牌發 J 就有最大順。若他剛好拿 T❤️9❤️，四張 J 都讓你成順，卻不是四張都讓你領先。'
    ],chart:chart('兩手不同花 AK，對全部下注和只對兩張紅心的攤牌權益',
      ()=>oneRed.flatMap(h=>[[boardText(h)+' 對全部',eq(afterCO,h)],[boardText(h)+' 對聽花',against(afterCO,h,heartDraw)]]),
      '兩手都只拿一張紅心，自己還需要連發兩張紅心才能補花。對方如果有兩張，下一張紅心就夠了。')},
    {title:'轉牌真來了 J❤️，請他亮出 T❤️9❤️',paragraphs:[
      '你有 A 到 T 的順子，對方卻已經有同花。你拿 A☘️K❤️，數一數剩下的七張紅心。8❤️ 讓對方做出 Q 高同花順。其餘六張都能讓你用更大的同花反超。',
      '你改拿 A❤️K☘️，同樣剩七張紅心。這次 K❤️ 也回到牌堆了。發下來，你有 A 高同花，他卻能一路排到 K 高同花順。結果這一手反而只能贏五張。',
      '若你同時拿著 A❤️K❤️，轉牌已是最大同花。河牌卻還有一張 8❤️ 會害你輸。'
    ],riverStudy:{board:board+'Jh',seats:['HJ','CO'],hands:[swaps,['Th9h','4s4c','QsTs']],initial:'8h'}},
    {title:'換人打出這一注，結果會倒過來嗎？',paragraphs:[
      '你還在 HJ，改成 CO 棄牌，BTN 平跟。你一樣過牌，這次 BTN 打 3.8bb。A☘️K❤️ 有 87.9% 加注，A❤️K☘️ 只有 50.7%。',
      '再坐到 LJ，把平跟的人分別換成 HJ 和 CO。每次都先過牌，看到同樣的 3.8bb。這兩桌，仍然是手裡那張紅心放在 K 時更常加注。',
      '這個現象在四桌都看得到。不過要知道多加注究竟能不能打走他的一對 T，還得看到他面對加注的選擇。只從現在的組數，算不出他會棄多少。'
    ],chart:chart('四桌都先過牌，遇到 3.8bb 時有多常加注？',
      ()=>fourChecks.flatMap(id=>oneRed.map(h=>[nodes[id].actor+' 對 '+nodes[nodes[id].parent].actor+' '+boardText(h),rate(id,'bet',h)])),
      '位置放在前面的是你。每桌兩次都只換你手上那張紅心，翻牌和對方下注的大小都不動。','raise')},
    {title:'那我剛才只有 K❤️ 卻只跟，錯得嚴重嗎？',paragraphs:[
      '回到 HJ 對 CO。A☘️K❤️ 加到 11.8bb 的 EV 約 1.420bb，跟注卻有約 1.421bb。兩個打法相差不到 0.002bb。換成 A❤️K☘️，也只差約 0.004bb。這種差距可能受收斂誤差影響。',
      '別把「拿到 K❤️ 常常加注」記成「有紅心就要推」。你拿紅心 AK，直接推 32.8bb 比跟注少約 0.181bb。連加到 11.8bb 都比跟注少約 0.047bb。'
    ],chart:chips('回到 HJ 對 CO。加到 11.8bb 或直接推，相對跟注多賺多少？',
      ()=>swaps.slice(1).flatMap(h=>[[boardText(h)+' 加到 11.8',gain(afterCO,h,'R11.8','C',3)],
        [boardText(h)+' 全下',gain(afterCO,h,'RAI','C',3)]]),
      '兩個選項都從面對 3.8bb 的當下開始算。你若只跟，轉牌底池是 14.5bb，身後還有 29bb。',swaps.slice(1).flatMap(()=>['raise','jam']))}
  ],
  rule:'拿一張紅心想過牌加注，先分清楚是擋掉哪些聽牌，還是自己有機會補花。再確認跟注和常用加注尺寸的 EV 差，別把兩者都能選的牌推得太大。',
  transfer:'同一張 J❤️ 轉牌。你拿 A❤️K❤️，CO 如果拿 4♠️4☘️，原本十張能配對公牌的河牌，哪一張救不了他？',
  resolution:'T❤️。對手有 4 滿 T，你卻從 T❤️ 排到 A❤️，做出皇家同花順。另外九張能讓他補葫蘆或四條的牌才會擊敗你。'
});

export const middleFlatLessons=[bottom,afterCheck,eights,missingJack,seven,pairBetween,aceAndTen,twoTens,kingBlock,...middlePriceLessons(lesson)];
export const middleFlat={
  key:'middle-flat',list:middleFlatLessons,
  name:'35bb，Q❤️T🔷4❤️，換一家平跟',
  summary:'同樣是開到 2.2bb，在 HJ、CO 或 BTN 才有人跟，差在哪裡？先看 LJ 怎麼打底對，再去找對手願意繼續的牌。'
};
