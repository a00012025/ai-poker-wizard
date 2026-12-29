import nodes from '../../data.js';
import {madeCategory} from '../../runout.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {rate} from '../core/board-measures.js';
import {gain,equity,round} from '../turn/seated-evidence.js';
import {against,fraction,left} from './ring-four-spot.js';
import {chips,mass} from './ring-four-table.js';
import {calling,eq} from './priced-four-study.js';
import {responseCount} from './same-board-study.js';

const board='QhTd4h',hj='srp35-hj-co-'+board,lj='srp35-lj-co-'+board;
const fromHJ=hj+'-vs-R3p8',fromLJ=lj+'-vs-R3p8';
const shoved=fromHJ+'-vs-RAI',draws=['8h7h','7h6h','6h5h'];
const againstLJ=[lj,'srp35-lj-btn-'+board],small=againstLJ.map(id=>id+'-vs-R1p4');
const earlier='srp35-lj-hj-'+board,vsEarly=[earlier,...againstLJ],positions=['HJ','CO','BTN'];
const earlySmall=earlier+'-vs-R1p4',black=['5s5c','6s6c'],sixDraws=['7h6h','6h5h','Ah6h'];
const vsMedium=vsEarly.map(id=>id+'-vs-R3p8'),buttonBet=vsMedium[2];
const sets=['4s4c','TsTc','QsQc'];
const hjButton='srp35-hj-btn-'+board,bigBet=hj+'-vs-R5p75',bigButton=hjButton+'-vs-R5p75';
const aj=['AcJd','AhJc','AcJh'];
const hjSmall=hj+'-vs-R1p4',priceRows=[[hjSmall,1.4,4.6],[fromHJ,3.8,8.6],[bigBet,5.75,11.8]];
const kings=['KsKc','KhKc'],sizes=[['加到 4.6','R4.6'],['加到 6.75','R6.75'],['加到 9.45','R9.45'],['加到 13.05','R13.05'],['全下','RAI']];
const backdoors=['7d6d','8d7d'],firstBet=['AsAc','AdKd','QdJd'];
const aces=['AsAc','AdAc','AhAc'],names=['HJ 下注','LJ 下注'];
const bothSuit=s=>r=>r.combo[1]===s&&r.combo[3]===s;

const shovingAces={
  title:'CO 拿 A🔷A☘️ 有四分之三會推，對方拿 A❤️ 擋得住嗎？',
  tags:['AA','全下','阻擋'],
  intro:'35bb，HJ 開到 2.2bb，你在 CO 拿 A🔷A☘️ 平跟，後面都棄。翻牌 Q❤️T🔷4❤️，底池 6.9bb，他打 3.8bb。這一手 AA 有 75.9% 直接推完 32.8bb。',
  question:'如果他手裡有一張 A，就會少碰到一半的 AA。那你拿 AA 推的組數，也會跟著減半嗎？',
  feedback:'先問他拿走哪一張。桌面沒有 A，原本六種口袋 A 都可能跟到翻牌。其中三種卻一次也沒推。',
  sections:[
    {title:'平常很少看到這一推，有兩個原因',paragraphs:[
      '你在 CO，HJ 開到 2.2bb，AA 只有 24.6% 平跟。等到 Q❤️T🔷4❤️，他直接打 3.8bb 這個尺寸，也只占他全部打法的 8.06%。',
      '現在才輪到你決定。六種 AA 合起來，平均有 33.58% 全下。把 CO 其他手牌放回來，全下只有 0.77%。這是面對這一注以後的比例，還沒有再乘前面那些機率。',
      '如果是 LJ 開到同一個大小，HJ 棄牌，換你平跟，AA 翻前只留下約 0.34 組。對方也打 3.8bb，這次你拿 AA 全下還不到 0.5%。'
    ],chart:chart('CO 面對 3.8bb，只看 AA 和看所有手牌各有多常全下？',
      ()=>['AA',undefined].flatMap(h=>[fromLJ,fromHJ].map((id,i)=>[(i?'對 HJ':'對 LJ')+(h?' 拿 AA':' 全部'),rate(id,'RAI',h)])),
      '先固定手牌再問全下的機會，和拿全部平跟的牌一起算，分母相差很遠。這兩桌都是平跟的 CO 推。','jam')},
    {title:'A☘️ 留在手上，另一張一次換一種花色',paragraphs:[
      '回到 HJ 開池。你拿兩張黑 A，差不多一半推，一半加到比較小的尺寸或跟注。換成 A🔷A☘️，直接推的比例升到 75.9%。換 A❤️A☘️，直接推就消失了。',
      '再看沒有 A☘️ 的三手。A♠️A🔷 也有 75.9% 推，另外兩手都拿到 A❤️，也都不推。現在你應該猜得到，對手拿哪一張 A，對你全下的組數完全沒有影響。'
    ],chart:chart('面對 HJ 的 3.8bb，你拿 AA 加到 8.6bb 或推 32.8bb 的比例',
      ()=>aces.flatMap(h=>[[boardText(h)+' 加到 8.6',rate(fromHJ,'R8.6',h)],[boardText(h)+' 全下',rate(fromHJ,'RAI',h)]]),
      'A❤️A☘️ 另有 36.4% 跟注，1% 加到 11.8bb。看到它不推，要留意它仍然很常加到 8.6bb。',aces.flatMap(()=>['raise','jam']))},
    {title:'坐到 HJ，看看自己真的擋掉多少',paragraphs:[
      '你在 HJ 拿 4♠️4☘️ 下注，CO 六種 AA 各有 0.246 組。先把三手會推的頻率 0.497、0.759、0.759 相加，再乘上 0.246，他能推的 AA 合計約 0.496 組。',
      '你改拿 A❤️2❤️，CO 從六種 AA 剩下三種。少掉的正好全是他原本不會推的三種，所以約 0.496 組全都還在。',
      '換你拿 A🔷4🔷，這次少掉兩手最常推的 AA，只剩兩張黑 A 偶爾會推。0.246 乘上 0.497，只有約 0.122 組。'
    ],chart:mass('HJ 打 3.8bb，CO 有幾組 AA？其中幾組會全下？',
      ()=>['4s4c','Ah2h','Ad4d'].flatMap(h=>[[' 全部',()=>true],[' 推',c=>c==='RAI']].map(([s,f])=>
        [boardText(h)+s,responseCount(fromHJ,h,r=>r.key==='AA',f)])),
      '每手都能打到這裡。只拿掉 CO 和你重複的底牌，沒有再用 HJ 打這一注的比例折扣一次。',[null,'jam',null,'jam',null,'jam'])},
    {title:'再坐回 CO，這次輪到你擋住他的聽牌',paragraphs:[
      '你拿 A🔷A☘️，HJ 用兩張紅心打出來的約有 3.51 組。你把 A🔷 換成 A❤️，他就拿不到紅心 A2 那些牌，剩約 2.09 組。同時，拿兩張方塊、還有後門花的牌卻多了約半組。',
      '這還不能告訴你他會拿什麼跟注全下。先想一想，若他手裡的兩張紅心都沒被你擋掉，比方說 K❤️9❤️，兩種 AA 看到第三張紅心，還有沒有機會追上？'
    ],chart:mass('固定 CO 的 AA，HJ 下注的兩張紅心和兩張方塊各剩多少？',
      ()=>aces.flatMap(h=>[[boardText(h)+' 對紅心',left(fromHJ,h,bothSuit('h'))],[boardText(h)+' 對方塊',left(fromHJ,h,bothSuit('d'))]]),
      '翻牌已經有兩張紅心、一張方塊。兩張紅心只要再等一張，兩張方塊需要轉河連續補到。')},
    {title:'翻出 2❤️，先只看攤牌',paragraphs:[
      '對 K❤️9❤️，他已經有同花。你拿 A🔷A☘️，河牌就算補出暗三條也沒用。你拿 A❤️A☘️，兩家底牌合計三張紅心，再扣掉桌面三張，還有七張紅心能讓你補成最大同花。',
      '現在假設他拿 4♠️4☘️。你有 A❤️，還有兩張 A 可以贏。九張紅心裡要扣掉 T❤️，因為會讓他做成 4 滿 T。合計有十張。'
    ],riverStudy:{board:board+'2h',seats:['CO','HJ'],hands:[aces,['Kh9h','4s4c','QsTs']],initial:'Th'}},
    {title:'原解推了四分之三，改加小一點會少賺很多嗎？',paragraphs:[
      'A🔷A☘️ 對 HJ，全下和加到 8.6bb 的 EV 都約 12.70bb，差距不到 0.001bb。這種落差可能只是收斂誤差。比較值得留意的是改成只跟，這次少了約 0.07bb。',
      'A❤️A☘️ 對 HJ，推比加到 8.6bb 少約 0.057bb。同一手牌對 LJ，差額卻到了 0.528bb。你不能拿另一桌的 AA 曾經推過，當作這一手也該推的理由。'
    ],chart:chips('CO 全下比加到 8.6bb 多賺多少？',
      ()=>[fromHJ,fromLJ].flatMap((id,i)=>aces.map(h=>[names[i]+' '+boardText(h),gain(id,h,'RAI','R8.6',3)])),
      '加到 8.6bb，對方只要再補 4.8bb。你推到 32.8bb，他就要再補 29bb。兩種選擇都從 CO 看到 3.8bb 時開始比較。','jam')}
  ],
  rule:'對手有一張 A，AA 從六種剩三種。要知道全下少了多少，還得看少掉的三種各有多常走到全下。',
  transfer:'回到轉牌 2❤️。你拿 A❤️A☘️，對手拿 Q♠️T♠️。剛才那張 T❤️ 現在能幫你贏嗎？一共能贏幾張？',
  resolution:'T❤️ 會讓對方補成 T 滿 Q，還是不能用。你可以靠八張紅心、兩張 A，或三張 4、三張 2 贏牌，合計十六張。後面六張讓你用一對 A 配公對，贏他的 Q 和 T 兩對。'
};

const tinyCall={
  title:'同樣聽小花，為什麼 65 比 87 更接近跟得起全下？',
  tags:['65s','聽同花','全下','底池賠率'],
  intro:'35bb，你在 HJ 拿 6❤️5❤️ 開到 2.2bb，只有 CO 平跟。翻牌 Q❤️T🔷4❤️，你往 6.9bb 打了 3.8bb。他把剩下的 32.8bb 全推了。',
  question:'底池現在有 43.5bb。你補 29bb 就能看到河牌。把手裡兩張小紅心都往上移兩個點數，跟注會比較輕鬆嗎？',
  feedback:'這裡要有 29 除以 72.5，剛好四成的權益。6❤️5❤️ 還差一點，8❤️7❤️ 卻差得更多。先看看這一推會把你帶到哪些對手面前。',
  sections:[
    {title:'先把兩個輪到你決定的時刻分開',paragraphs:[
      '剛發翻牌，你拿 6❤️5❤️ 有 75% 過牌，16.6% 打 3.8bb。走到這個尺寸的 65s 只剩這一種花色。CO 推到 32.8bb 以後，你只剩 4.2% 跟注，其他時候都棄。你已經打了 3.8bb，還要補 29bb。跟完底池是 6.9 + 32.8 × 2 = 72.5bb，跟注需要 29 ÷ 72.5 = 40% 權益。',
      '這條路很少走到。HJ 所有手牌打 3.8bb 的比例只有 8.06%，CO 面對這一注也只有 0.77% 全下。這兩個比例都還沒指定你的底牌。實戰先記得大多數時候你會過牌，別為了試這次跟注，刻意先打 3.8bb。'
    ],chart:chart('你在 HJ 有多常先打 3.8bb？被推了又多常跟？',
      ()=>draws.flatMap(h=>[[boardText(h)+' 先下注',rate(hj,'R3.8',h)],[boardText(h)+' 被推後跟',rate(shoved,'C',h)]]),
      '被推後的跟注率只看已經打了 3.8bb 且真的遇到全下的那幾次。換成 8❤️7❤️ 或 7❤️6❤️，這一步都棄。',draws.flatMap(()=>['raise','call']))},
    {title:'三手小花面對的二十種底牌完全一樣',paragraphs:[
      '把 CO 一手一手攤開，有些牌幾乎不會這樣打。比方說 A❤️9❤️，他翻前全跟，翻牌面對你這一注只推 0.6%，所以這裡只有 0.006 組。',
      'CO 會拿二十種底牌推，按各自走到這一步的頻率加權後，合計約 1.165 組。找找看，裡面有 8、7、6 或 5 嗎？你換哪一手小紅心都不會拿掉他任何一手牌。接著就能把問題縮到一件事，底牌不一樣，有哪些轉河牌的輸贏會變？'
    ],chart:mass('你拿 6❤️5❤️，CO 推 32.8bb 的牌各有幾組？',
      ()=>['AA','KJo','ATo','AQo','QTs','KK','A9s'].map(key=>[key,left(shoved,draws[2],r=>r.key===key)]),
      'CO 會拿三種 AA 的花色搭配推，合計占全下範圍的四成多。再看第二多的 KJo，六種搭配全都帶著一張紅心。','jam')},
    {title:'先試 A🔷A☘️，再換成 K☘️J❤️',paragraphs:[
      '面對這手 AA，三手小紅心的權益同樣是 39.29%。你用 8❤️7❤️ 補到一對，還是小於一對 A。你改拿 6❤️5❤️，靠一對翻過去的機會也一樣是零。',
      '對方換成 K☘️J❤️，現在補到一對就有機會贏。他手裡還有一張 J❤️。轉牌如果來了 3❤️，三手小紅心都已經成花。河牌一旦再發紅心，他卻可以拿 J❤️ 做出更大的花。先別把每張紅心都判給他。'
    ],chart:chart('從翻牌發完兩張，你面對兩手常見全下牌各有多少權益？',
      ()=>draws.flatMap(h=>['AdAc','KcJh'].map(v=>[boardText(h)+' 對 '+boardText(v),against(shoved,h,r=>r.combo===v)])),
      '對 K☘️J❤️，從 87 換到 65 多了約 2%。只拿一手 AA 試算，會完全看不到這個差別。')},
    {title:'把 3❤️ 留在桌面，先拿最難贏的一手來試',paragraphs:[
      '先看 CO 拿 A❤️9❤️。你拿 8❤️7❤️，已經沒有能贏的河牌。換 7❤️6❤️，河牌 5❤️ 可以從 3❤️ 連到 7❤️，做成同花順。',
      '換 6❤️5❤️，桌上的 3❤️4❤️ 和你手上的 5❤️6❤️ 已經連好。兩端的 2❤️ 和 7❤️ 都能贏。這才是一張小牌能比大牌多做的事。這裡只拆出一種轉牌，翻牌的權益還會把其他轉牌一起算進去。'
    ],riverStudy:{board:board+'3h',seats:['HJ','CO'],hands:[draws,['Ah9h','KcJh','AdAc']],initial:'2h'}},
    {title:'剛才那 0.006 組，真能改變跟注的結果嗎？',paragraphs:[
      '回到翻牌。面對 A❤️9❤️，你拿 6❤️5❤️ 還有 20.30% 權益，遠低於四成。先假設 CO 改成拿這一手都不推，其他每手的打法維持原樣。',
      '拿掉這一手後，先把其餘每一組能分到的底池份額加起來，再除以剩下約 1.159 組。6❤️5❤️ 從 39.99% 升到 40.09%，剛好跨過跟注門檻。7❤️6❤️ 和 8❤️7❤️ 也都改善了一點，仍沒過四成。'
    ],chart:chart('CO 照原解推，和只拿掉 A❤️9❤️，HJ 的權益差多少？',
      ()=>draws.flatMap(h=>[[boardText(h)+' 原本',eq(shoved,h)],[boardText(h)+' 拿掉後',against(shoved,h,r=>r.combo!=='Ah9h')]]),
      '這次假設只用來看結論有多容易翻轉。你很難靠幾次實戰，判斷對方拿這一手究竟有沒有用 0.6% 全下。')},
    {title:'如果要記一手真的跟得起的，往上再找一格',paragraphs:[
      '對上原本那二十組牌，6❤️5❤️ 有約 39.99% 權益。乘上 72.5bb，再扣掉 29bb，跟注比棄牌少約 0.01bb。原解卻少約 0.03bb。這 0.02bb 差在哪裡？',
      '把 HJ 走到這裡的 217 組底牌一起算，原解的跟注 EV 都接近「權益乘 72.7bb，再扣 29.1bb」。這是從 EV 反推的金額，還不知道為什麼跟牌桌不同。實戰要補的仍是 29bb。這手兩種算法都接近打平。',
      '換成 9❤️8❤️，一張 J 就能用桌上的 Q、J、T 配手中的 9、8 做成順子，還拿掉對手的 A❤️9❤️。這手有 45.52% 權益，跟注比棄牌多將近 4bb，原解全跟。'
    ],chart:chips('跟注比現在棄牌多賺多少？用攤牌權益算一次，再看原解',
      ()=>[...draws,'9h8h'].flatMap(h=>[[boardText(h)+' 攤牌',round(equity(shoved,h)*72.5-29,3)],[boardText(h)+' 原解',gain(shoved,h,'C','F',3)]]),
      '攤牌這欄用每手實際全下的權重和未四捨五入的權益重算。兩家跟到底就不再有下注，差額不能歸給轉牌或河牌打法。','call')}
  ],
  rule:'比較兩手聽牌，先查對方全下的牌有沒有跟著換。接著把能贏的發牌結果和跟注門檻放在一起看，離門檻越近，越要問哪些小改動能翻轉結論。',
  transfer:'再把轉牌換回 3❤️。你拿 6❤️5❤️，CO 拿 K☘️J❤️。還有七張紅心，幾張會害你輸？',
  resolution:'五張。你本來領先，除了能做成同花順的 2❤️ 和 7❤️，另外五張紅心都讓他的同花變得比你大。其他三十七張河牌你都贏，合計贏三十九張。'
};

const twoBackdoors={
  title:'同一手 7🔷6🔷，在 CO 六成加注，換成 BTN 卻八成棄牌？',
  tags:['76s','87s','後門同花','加注'],
  intro:'35bb，LJ 開到 2.2bb，HJ 棄牌，你在 CO 拿 7🔷6🔷 平跟，後面都棄。翻牌 Q❤️T🔷4❤️，底池 6.9bb。LJ 只打 1.4bb，你拿 7 高，沒有一張轉牌能直接補成順子或同花。',
  question:'如果你想拿這手牌加注，換成 8🔷7🔷 多一點牌力，是不是更好？',
  feedback:'在 CO，7🔷6🔷 有 61.9% 加注，8🔷7🔷 只剩 0.4%。有趣的是，兩手牌拿去攤牌只差 0.1%。這麼小的差距，值得你記住兩套頻率嗎？',
  sections:[
    {title:'先把 7🔷6🔷 拿到 BTN',paragraphs:[
      '同樣是 LJ 開到 2.2bb，這次 HJ 和 CO 都棄牌，你在 BTN 平跟，兩盲棄牌。翻出同樣三張，對方一樣打 1.4bb。這次較少加注，頻率相差 56.4%。',
      '兩桌你都有位置。翻前 CO 拿 76s 只跟三成，BTN 卻跟了 97%。到了翻牌，LJ 面對兩家也沒有打得一樣。他對 CO 有 13.19% 打這一注，對 BTN 有 18.55%。你不能把第二桌想成兩人帶著原來的手牌範圍，只換了椅子。'
    ],chart:chart('你拿 7🔷6🔷 看到 1.4bb，會怎麼回應？',
      ()=>small.flatMap((id,i)=>[['棄牌','F'],['跟注','C'],['加注','bet']].map(([s,c])=>[(i?'BTN ':'CO ')+s,rate(id,c,backdoors[0])])),
      'CO 有 35.5% 加到 4.6bb，26.4% 加到 6.75bb。換成 BTN，兩個尺寸分別剩 1.1% 和 4.4%。',small.flatMap(()=>['fold','call','raise']))},
    {title:'怎麼偏偏是這一手 7 高？',paragraphs:[
      '先回 CO。7♠️6♠️ 發不出同花，翻牌全棄。7❤️6❤️ 能直接聽花，卻一次都沒加注，全部跟。夾在中間的 7🔷6🔷，還得連來兩張方塊才有花，反而最常加注。',
      '如果你認為有後門花就可以拿來加注，試著把 6🔷 換成 8🔷。兩張牌還是相連，T🔷 也還在桌上，原解卻幾乎全棄。'
    ],chart:chart('在 CO，看完兩張能分到多少底池？翻牌又會棄掉多少？',
      ()=>['7s6s',backdoors[0],'7h6h',backdoors[1]].flatMap(h=>[[boardText(h)+' 權益',eq(small[0],h)],[boardText(h)+' 棄牌',rate(small[0],'F',h)]]),
      '7♠️6♠️ 和 7❤️6❤️ 的差距，光看聽花就很清楚。兩手方塊卻得再多走一步。',[null,'fold',null,'fold',null,'fold',null,'fold'])},
    {title:'1.4bb 能買到一張，還是兩張？',paragraphs:[
      '假如你跟完這一注，對方就答應讓你一路看到河牌，1.4bb 可以爭 9.7bb，約有 14.43% 就夠。兩手方塊都超過，算起來每次跟都多賺約 0.13bb。',
      '回到還能下注的牌局，跟注只保證看到轉牌。7🔷6🔷 跟注的好處縮到 0.014bb，8🔷7🔷 已經變成少賺 0.067bb。先拿對手可能打出來的三手牌，看看翻哪張會讓你想繼續。'
    ],chart:chips('在 CO 跟 1.4bb 比棄牌多賺多少？',
      ()=>backdoors.flatMap(h=>[[boardText(h)+' 不再下注',calling(small[0],h).checkdown],[boardText(h)+' 原解',gain(small[0],h,'C','F',3)]]),
      '兩欄都從看到小注那一刻開始算。原解把你和對方在轉牌、河牌的決定一起算了進去。','call')},
    {title:'先試 5🔷，讓兩手方塊都聽到花',paragraphs:[
      '如果 LJ 拿 A♠️A☘️，你拿 7🔷6🔷 有九張方塊能贏，還能等三張其他花色的 3 和三張 8，一共十五張。換 8🔷7🔷，順子只差一個 6，算進三張不是方塊的 6，合計十二張。',
      '若他拿 Q🔷J🔷，所有方塊都會讓他做成更大的花。你的 7🔷6🔷 靠 3 和 8 還有六張，8🔷7🔷 卻只剩三張 6。'
    ],riverStudy:{board:board+'5d',seats:['CO','LJ'],hands:[backdoors,firstBet],initial:'3s'}},
    {title:'把 5🔷 換成 9🔷，這次反過來',paragraphs:[
      '對 A♠️A☘️，現在是 8🔷7🔷 有十五張，7🔷6🔷 只有十二張。前者等 6 或 J，後者只能等 8。這兩張轉牌正好把兩手的好壞顛倒。',
      '再把對方換成 Q🔷J🔷，你拿 7🔷6🔷。河牌來 8🔷，你從 6🔷 連到 T🔷，他卻能從 8🔷 連到 Q🔷。換成其他花色的 8，你只做出 T 高順，他仍有 Q 高順。你已經沒有能贏的河牌。'
    ],riverStudy:{board:board+'9d',seats:['CO','LJ'],hands:[backdoors,firstBet],initial:'8s'}},
    {title:'加注頻率相差超過 50%，選錯一次要花多少？',paragraphs:[
      '回到翻牌的 7🔷6🔷。在 CO，跟注、加到 4.6bb、加到 6.75bb 和棄牌，最高跟最低只差約 0.018bb。換成 BTN，這幾個選項差得更少。',
      '這時最容易犯的錯，是因為剛才那張 5🔷 很好，就把六成加注當成非做不可。你在 CO 想簡化成跟注，這一手的 EV 就已經很接近。換成 7♠️6♠️ 還照跟，一次卻要少賺約 0.44bb。'
    ],chart:chips('固定拿 7🔷6🔷，每個選擇比現在棄牌多賺多少？',
      ()=>small.flatMap((id,i)=>[['跟注','C'],['加到 4.6','R4.6'],['加到 6.75','R6.75']].map(([s,c])=>[(i?'BTN ':'CO ')+s,gain(id,backdoors[0],c,'F',3)])),
      '只取原解有在用的兩個加注尺寸。把三個選項和棄牌的零一起比，別拿小額差距排列精確高低。',small.flatMap(()=>['call','raise','raise']))}
  ],
  rule:'後門花和後門順都需要轉牌、河牌連續配合。先找哪幾張轉牌能讓你繼續，再比現在跟注、加注和棄牌的代價，才知道哪個差別值得記。',
  transfer:'同樣轉 9🔷，手裡還是 7🔷6🔷。現在他拿 A🔷K🔷，剛才害你輸的 8🔷 還能不能用？',
  resolution:'能。河牌 8🔷 讓你補成 T 高同花順。對方雖然有 A 高同花，桌上的 Q 卻是紅心，他連不成更大的同花順。這次四張 8 都能贏，另外還有六張 7 或 6 能靠一對贏。'
};

const blackFives={
  title:'LJ 只打 1.4bb，為什麼 HJ 的黑色 55 比 66 更常留下？',
  tags:['55','66','小注','聽同花'],
  intro:'35bb，LJ 開到 2.2bb，你在下一家 HJ 拿 5♠️5☘️ 平跟，後面四家都棄。翻牌 Q❤️T🔷4❤️，底池 6.9bb。他只打 1.4bb。你沒聽到花，手上這對 5 也只比桌上的 4 大。',
  question:'如果你願意帶著 55 再玩下去，換成同樣花色的 66，總該更想繼續吧？',
  feedback:'你拿 55 只有約兩成棄牌，換 66 卻有八成多。先把牌再往前倒一步，這個尺寸在你坐的位子有多常見？',
  sections:[
    {title:'在 HJ 平跟，比較少碰到這一注',paragraphs:[
      'LJ 對你有 18.05% 打 3.8bb，只有 1.77% 打 1.4bb。看慣了小注，會覺得這個尺寸很平常。換成 CO 或 BTN 跟進來，才真的比較常見。',
      '拿著同樣的 5♠️5☘️，分別坐在三個位置。把 LJ 每手牌會開池、又會打 1.4bb 的比例乘起來，再把不跟你撞牌的那些組合加總。在 HJ 只會碰到約 5.07 組，CO 有 37.41 組，BTN 更有 52.18 組。'
    ],chart:chart('一樣是 LJ 開池，平跟的人換了，LJ 有多常打 1.4bb？',
      ()=>vsEarly.map((id,i)=>['對 '+positions[i],rate(id,'R1.4')]),
      '這裡還沒指定任何一家拿 55。底池都是 6.9bb，差別在於誰跟了翻前的 2.2bb。','raise')},
    {title:'把「留下來」拆成跟注和加注',paragraphs:[
      '你在 HJ 拿 55，原解約三成跟注，接近一半加注。最常見的是加到 4.6bb，對方得再補 3.2bb。換 66，跟注幾乎不見了，加注也只剩 13.5%。',
      '先別把這個順序當成牌力。只看原來的 1.4bb，如果能一路攤牌，55 有 27.46% 權益，66 還高出 1% 以上。較大的口袋對確實贏得比較多。'
    ],chart:chart('你在 HJ 面對 1.4bb，兩手黑色口袋對各做什麼？',
      ()=>black.flatMap(h=>[['棄牌','F'],['跟注','C'],['加注','bet']].map(([s,c])=>[boardText(h)+' '+s,rate(earlySmall,c,h)])),
      '55 加到 4.6bb 占 30.8%，加到 6.75bb 占 18.2%，還有 0.1% 加得更大。三種加起來才是圖裡的加注。',black.flatMap(()=>['fold','call','raise']))},
    {title:'兩張 6 能擋掉 7❤️6❤️ 嗎？',paragraphs:[
      '當然不能。但他如果會拿 7♠️6♠️ 或 7☘️6☘️ 下注，換成 6♠️6☘️ 就能拿掉兩手。問題是這兩種花色，LJ 拿來打 1.4bb 的比例都是零。',
      '實際去數，兩種黑色口袋對只改變了 LJ 剩下的 55 和 66。連兩張紅心的 76、65 和 A6 都一手沒少。我們可以把同一批對手留下來比較。'
    ],chart:mass('固定你手上的黑牌，LJ 打小注的口袋對和聽花還剩多少？',
      ()=>black.flatMap(h=>[[' 對 55',r=>r.key==='55'],[' 對 66',r=>r.key==='66'],[' 對聽花',bothSuit('h')]].map(([s,f])=>[boardText(h)+s,left(earlySmall,h,f)])),
      '以 55 對 55 為例，你拿兩張黑 5，他只剩 5❤️5🔷。它在這一注裡占 0.046 組。')},
    {title:'對方手上也有一張 6，你希望自己的口袋對是哪一手？',paragraphs:[
      'LJ 拿 A❤️6❤️。你若拿 55，下一張來 A 或 6，他都有一對能壓過你。你拿 66，來 6 就輪到你中暗三條。',
      '換他拿 6❤️5❤️，差距更明顯。他想靠中一對翻過 55，還可以找 6。面對 66，連這個機會也沒了。'
    ],chart:chart('從翻牌直接發到河牌，兩手口袋對各有多少權益？',
      ()=>black.flatMap(h=>sixDraws.map(v=>[boardText(h)+' 對 '+boardText(v),against(earlySmall,h,r=>r.combo===v)])),
      '三手都是 LJ 可能打 1.4bb 的聽牌。它們只是例子，別把對 6❤️5❤️ 的六成當作對所有聽花的權益。')},
    {title:'轉牌 3🔷，河牌 5🔷 反而能讓 55 輸',paragraphs:[
      '假設你跟了，先只看攤牌。對 7❤️6❤️，5🔷 讓你中暗三條，卻也把 3、4、5、6、7 接起來。另一張 5❤️ 還讓他有同花。最後兩張 5 都讓你輸。',
      '他如果拿 6❤️5❤️，這張 5🔷 就能幫你贏。桌上的 3 和 4，加上他手裡的 5 和 6，現在等的是兩端的 2 或 7。'
    ],riverStudy:{board:board+'3d',seats:['HJ','LJ'],hands:[black,sixDraws],initial:'5d'}},
    {title:'算完這一圈，值得硬記 55 要比 66 多加注嗎？',paragraphs:[
      '回到翻牌。你拿黑 55，跟注只比棄牌多約 0.003bb，加到 4.6bb 反而少約 0.01bb。黑 66 的同兩個選擇也都只少不到 0.03bb。LJ 很少打這一注，這種小差距可能受收斂誤差影響。光看剛才三手聽牌，也推不出哪一手該加注多少。',
      '更值得留意的是換一張紅心。拿 5❤️5☘️ 或 6❤️6☘️，你少碰到部分聽花，還多了後門花。現在兩手跟注都比棄牌多賺超過 0.2bb，兩手也都至少七成跟注。'
    ],chart:chips('面對小注，你跟注或加到 4.6bb 比棄牌多賺多少？',
      ()=>[...black,'5h5c','6h6c'].flatMap(h=>[[boardText(h)+' 跟注',gain(earlySmall,h,'C','F',3)],[boardText(h)+' 加到 4.6',gain(earlySmall,h,'R4.6','F',3)]]),
      '有 6❤️ 在手，對方用兩張紅心打出來的牌從 0.676 組減到 0.578 組，剛才那三手全都不在了。',black.flatMap(()=>['call','raise','call','raise']))},
    {title:'再往後坐一個位置，順序就換了',paragraphs:[
      '還拿兩張黑牌，這次你在 CO。LJ 打 1.4bb，你拿 55 會棄約七成，66 卻只棄約三分之一。再往後一個位置，換 BTN 平跟，兩手都幾乎不棄。',
      '這也是為什麼一開始先問誰平跟。你想起另一桌的 55 幾乎都能繼續，最好也記得當時對方有多少牌會打這一注。'
    ],chart:chart('面對 LJ 的小注，各位置會棄掉多少黑色 55 和 66？',
      ()=>[earlySmall,...small].flatMap((id,i)=>black.map(h=>[positions[i]+' '+boardText(h),rate(id,'F',h)])),
      '每一列都只看已經平跟、看到這張翻牌又遇上這個尺寸的那一手牌。','fold')}
  ],
  rule:'同一個小注，先看對方在這一桌打了多少牌。看到一手牌反常地常加注，先算改成跟注或棄牌到底會少賺多少。',
  transfer:'還是轉牌 3🔷。LJ 拿 A❤️6❤️，你把 5♠️5☘️ 換成 6♠️6☘️，能多贏哪三張河牌？',
  resolution:'6♠️ 和 6☘️ 從牌堆拿走，換回 5♠️、5☘️，兩張都能贏。原本會害你輸的 6🔷，現在也讓你贏。對手仍然能靠九張紅心和三張 A 反超。'
};

const threeSets={
  title:'BTN 拿 44 遇不到更大的暗三條，換成 QQ 反而少一點權益？',
  tags:['44','TT','QQ','暗三條','阻擋'],
  intro:'35bb，LJ 開到 2.2bb，HJ 和 CO 棄牌。你在 BTN 拿 4♠️4☘️ 平跟，兩盲棄牌。底池 6.9bb，翻牌 Q❤️T🔷4❤️。LJ 打 3.8bb，你拿到最小的暗三條。',
  question:'有人會怕撞上 QQ 或 TT，有人想趁對手還有一對 Q 就加大底池。如果先把這兩件事分開，你會先查哪一手牌？',
  feedback:'先從 LJ 的 QQ 查起。這個人翻前一定會開 QQ，翻牌卻一次也不用這個尺寸。你能不能遇上更大的暗三條，還得看 TT 怎麼打。',
  sections:[
    {title:'這 3.8bb 裡面，只有一種暗三條',paragraphs:[
      '先別看自己的底牌。LJ 拿 QQ 有 53.4% 過牌，其餘都只打 1.4bb 或 2.3bb。拿 TT 也是這三種選擇，過牌更多，約占 77%。兩手都不打 3.8bb。',
      '他拿 44 會打 3.8bb。現在拿回你的 4♠️4☘️，桌面還有 4❤️，剩一張 4🔷，他連最小的暗三條也拿不到了。這只說明原解打這個尺寸的牌。實戰對手若會拿 QQ 這樣打，你就得把它算回去。'
    ],chart:chart('對 BTN 平跟，LJ 拿這三手各有多常打 3.8bb？',
      ()=>['44','TT','QQ'].map(h=>[h,rate(vsEarly[2],'R3.8',h)]),
      '每手按三種合法花色一起算。這一注只占 LJ 所有手牌的 4.44%，看到他打別的尺寸，得重新檢查。','raise')},
    {title:'拿兩張黑 4，比拿兩張黑 Q 更常加注',paragraphs:[
      '你拿 4♠️4☘️，有 53.2% 加到 8.6bb，另有 3.2% 加到 11.8bb。拿 T♠️T☘️，只剩 1.7% 加注。到了 Q♠️Q☘️，全部跟注。',
      '三手對上 LJ 這一注都一定領先，發到河牌能分到的底池卻有差別。你拿到的牌從 44 換成 QQ，權益還從 84.92% 略降到 84.74%。'
    ],chart:chart('你在 BTN 的攤牌權益和加注比例',
      ()=>sets.flatMap(h=>[[boardText(h)+' 權益',eq(buttonBet,h)],[boardText(h)+' 加注',rate(buttonBet,'bet',h)]]),
      '黑色 44 和 TT 的原解各有 0.1% 棄牌。跟注的 EV 都超過 19bb，這點殘留頻率沒有照做的理由。',sets.flatMap(()=>[null,'raise']))},
    {title:'最高的暗三條，先拿走了對方兩張 Q',paragraphs:[
      '把 HJ 和 CO 都留在場外。你拿 44，LJ 能用三張不同花色的 Q 搭配踢腳，剛好一對 Q 有 3.19 組。你拿 QQ，桌上有 Q❤️，兩張黑 Q 在手裡，LJ 只剩 Q🔷 能用。剛才那批頂對只剩約一組。',
      '你拿 TT，沒有擋到任何一對 Q，卻會拿掉不少 QT 兩對。原來約 0.52 組，剩下不到 0.23 組。這兩種改變，影響的是你有機會向哪些現成的牌拿價值。至於他肯不肯跟加注，還得看下一個決定。'
    ],chart:mass('你拿哪一種暗三條，LJ 還有多少頂對和 QT 打出來？',
      ()=>sets.flatMap(h=>[[boardText(h)+' 頂對',left(buttonBet,h,r=>r.key.includes('Q')&&madeCategory(board,r.combo)===1)],
        [boardText(h)+' 兩對',left(buttonBet,h,r=>r.key.startsWith('QT'))]]),
      '只看一對 Q，你拿這三手面對它的權益都超過 93%。對 QT，拿兩張黑 4 只有約 81%，拿兩張黑 Q 卻接近 98%。')},
    {title:'把你最想碰到的牌拿掉，聽花就占得更多',paragraphs:[
      '手上都沒有紅心，LJ 拿兩張紅心下注的都是 1.534 組。你拿 44，他總共約 12.18 組。拿 QQ，分母只剩約 10.25 組。遇到同花聽牌的比例升了。',
      '只對這 1.534 組牌，三手攤牌權益都在 72% 左右，遠低於只對頂對的九成多。這就能解釋為什麼對上固定一手 QT，QQ 明明比較有利，放回整段下注範圍，優勢卻沒留下來。'
    ],chart:chart('LJ 已經打了 3.8bb，你碰到兩張紅心的機會',
      ()=>sets.map(h=>[boardText(h),round(100*fraction(buttonBet,h,bothSuit('h')))]),
      '三次都先扣掉你的兩張底牌，再用剩下的牌當分母。聽花的組數不變，占的比例卻變了。')},
    {title:'假設你只跟，轉牌發 J❤️',paragraphs:[
      '先看他拿 Q🔷T❤️。換成河牌 T♠️，你拿 44，補成 4 滿 T，他卻有 T 滿 Q。你拿 QQ，同一張 T♠️ 反而讓你用 Q 滿 T 贏他的 T 滿 Q。',
      '現在換他拿 K❤️9❤️，已經有同花。你有十張能讓公牌配對的河牌，可惜 T❤️ 還能讓他做出 K 高同花順。就算你拿兩張黑 T，補到四條也贏不了。'
    ],riverStudy:{board:board+'Jh',seats:['BTN','LJ'],hands:[sets,['QdTh','Kh9h','Ah2h']],initial:'Ts'}},
    {title:'還是 44，坐在 LJ 旁邊呢？',paragraphs:[
      '換到 HJ 平跟，拿 4♠️4☘️，看到 3.8bb 就有 99.5% 加注。再往後坐到 CO，也有 73.9%。這兩次 LJ 都沒有拿 QQ 或 TT 打 3.8bb。',
      '三次都遇不到更大的暗三條，仍然沒辦法共用一個加注比例。你坐 HJ，LJ 拿 AA 或 KK 打出來的約有 6.19 組。你坐 CO，剩約 4.40 組。你坐 BTN，連一組都不到。'
    ],chart:chart('每桌只有一人跟進來，遇到 3.8bb 有多常加注？',
      ()=>vsMedium.flatMap((id,i)=>[sets[0],'4d4c'].map(h=>[positions[i]+' '+boardText(h),rate(id,'bet',h)])),
      '把 4♠️ 換成 4🔷，每個位置的加注比例都會下降，三個位置的先後次序卻沒變。','raise')},
    {title:'打大一點，最容易讓哪一手少賺？',paragraphs:[
      '回到 BTN。4♠️4☘️ 加到 8.6bb 比跟注多約 0.013bb。T♠️T☘️ 就算很少加注，加到這個尺寸也和跟注相當接近。Q♠️Q☘️ 卻少約 0.29bb。',
      '若你打算一次把剩下的 32.8bb 推完，三手都會少賺。拿最大的暗三條，推和跟就差了 1.33bb 左右。'
    ],chart:chips('在 BTN，加到 8.6bb 或全下，比跟注多賺多少？',
      ()=>sets.flatMap(h=>[[boardText(h)+' 加到 8.6',gain(buttonBet,h,'R8.6','C',3)],[boardText(h)+' 全下',gain(buttonBet,h,'RAI','C',3)]]),
      '你只跟，底池 14.5bb，兩人各剩 29bb。加到 8.6bb 被跟，底池 24.1bb，各剩 24.2bb。',sets.flatMap(()=>['raise','jam']))}
  ],
  rule:'遇到一個下注尺寸，先看對方有沒有用更大的暗三條打。再看自己拿走了幾張他能中頂對或兩對的牌。',
  transfer:'同樣是轉牌 J❤️。LJ 改拿 A❤️2❤️，現在你拿兩張黑 T，河牌 T❤️ 能贏了嗎？',
  resolution:'能。對方雖然有 A 高同花，手裡卻沒有 K❤️，湊不出皇家同花順。十張能讓公牌配對的河牌都能救你。'
};

const aceJack={
  title:'AJo 有 38.56% 卻棄牌，換成 37.35% 的那手反而全跟',
  tags:['AJo','卡順','後門同花','跟注'],
  intro:'35bb，HJ 開到 2.2bb。你在 CO 拿 A☘️J🔷 平跟，後面三家都棄。翻牌 Q❤️T🔷4❤️，底池 6.9bb。HJ 打 5.75bb。你有 A 高，還差一張 K 就有最大順。',
  question:'跟注要放 5.75bb，跟完底池 18.4bb。若能直接攤牌，31.25% 就夠。你有 38.56%，還會棄嗎？',
  feedback:'原解這一手全棄。再看 A❤️J☘️，明明只有 37.35%，卻全部跟注。先試著找出紅心 A 擋掉了哪些牌，看看為什麼多了後門花，攤牌權益反而少了。',
  sections:[
    {title:'都沒中對，也都差一張 K',paragraphs:[
      '翻前 HJ 開池，CO 的 AJo 有 54.8% 平跟。這三種花色到翻牌的機會一樣。看到 5.75bb 以後，兩手帶紅心的 AJ 幾乎全跟，沒紅心的這一手一次也沒跟。',
      '兩手有紅心的牌，還得看紅心在哪一張。把紅心放在 J 上，攤牌權益就比放在 A 上多了 4%。你可能會想，既然要發兩張紅心才能做成花，為什麼拿更大的紅心反倒少了這麼多？'
    ],chart:chart('在 CO 面對 5.75bb，三手 AJo 有多少權益？跟注幾次？',
      ()=>aj.flatMap(h=>[[boardText(h)+' 權益',eq(bigBet,h)],[boardText(h)+' 跟注',rate(bigBet,'C',h)]]),
      '你拿 A☘️J❤️，另外 0.1% 會棄牌。這三手面對 5.75bb 都不加注。',aj.flatMap(()=>[null,'call']))},
    {title:'拿到 A❤️，為什麼反而會多看到 AQ？',paragraphs:[
      '先拿 A☘️J🔷。HJ 的 AQ 裡面有 A❤️Q☘️、A❤️Q🔷、A❤️Q♠️。這三手都可能下注，可是打 5.75bb 合計只占 0.07 組。',
      '你換成 A❤️J☘️，這三手都不見了，卻也放回了 A☘️。改成配 A☘️ 的三手 AQ 打這一注，合計足足有 0.669 組。算上其他 AQ，原來的 1.166 組變成 1.765 組。',
      '再看同花聽牌。你手上沒有紅心時，對方有 1.85 組。拿走 A❤️，A❤️5❤️ 之類還沒中對的聽花全沒了，剩約 1.08 組。你拿掉了一批原本踢腳比你小的 A，留下更多已經領先的頂對。'
    ],chart:mass('你拿這三種花色，對方打出來的兩張紅心和 AQ 各有幾組？',
      ()=>aj.flatMap(h=>[[boardText(h)+' 聽花',left(bigBet,h,bothSuit('h'))],[boardText(h)+' 對 AQ',left(bigBet,h,r=>r.key.startsWith('AQ'))]]),
      '同樣是拿走一張 A，對方剩下的 AQ 在翻牌上都還有九種合法花色。差別得等到他選了 5.75bb 才看得出來。')},
    {title:'假如還有兩張牌都不用再花錢',paragraphs:[
      '這三手都超過剛才的 31.25%。就算只拿 37.35% 那手，乘上 18.4bb，再扣 5.75bb，直接攤牌也比現在棄牌多拿約 1.12bb。',
      '實際上跟完，兩人都還有 27.05bb。對方可以在轉牌再打，你也可以在他過牌時下注。把後續決定一起算進去，三手的跟注 EV 都下降了，只有 A☘️J🔷 掉到零以下。'
    ],chart:chips('你在 CO 跟 5.75bb，比棄牌多賺幾個大盲？',
      ()=>aj.flatMap(h=>[[boardText(h)+' 不再下注',calling(bigBet,h).checkdown],[boardText(h)+' 原解',gain(bigBet,h,'C','F',3)]]),
      '最值得比較的是 A☘️J🔷 和 A❤️J☘️。要是能看完兩張，前者多拿約 0.22bb。按原解繼續打，後者多拿約 0.51bb。','call')},
    {title:'就發你最想要的 K，先選 K❤️',paragraphs:[
      '先不管後面下注。對方拿 Q🔷T❤️，兩對輸給你的 A 高順。他還有兩張 Q、兩張 T 能成葫蘆。你拿 A☘️J🔷，他更有九張紅心能補花。如果自己也有一張紅心，這九張裡有一張在你手上，另外八張全都讓你的花比他大。',
      '再遇到 8❤️7❤️，轉牌你雖然補成最大順，對方卻已經有同花。沒紅心的 AJ 一張也贏不了。有一張紅心，兩家和桌上合起來用了六張，還有七張紅心讓你反超。',
      'HJ 拿 A♠️Q♠️ 時，河牌 J♠️ 或 J🔷 讓兩家共用 A 高順子。J❤️ 卻會讓拿 A❤️J☘️ 的你補成同花。桌面上的 T 是方塊，這次贏下底池靠的是 A 高同花。'
    ],riverStudy:{board:board+'Kh',seats:['CO','HJ'],hands:[aj,['QdTh','8h7h','AsQs']],initial:'9h'}},
    {title:'如果 HJ 剛才只打 3.8bb 呢？',paragraphs:[
      '倒回翻牌，這次他只打 3.8bb。A☘️J🔷 的權益從 38.56% 降成 37.62%，跟注卻從完全沒有增加到 70.2%。你還有 11.9% 加注。',
      '遇到這兩種下注，沒紅心的 AJ 跟了和棄了其實相差都不到 0.03bb。把 A❤️J☘️ 弄混才更可惜。你如果照著剛才全棄的打法，碰到 3.8bb 就放棄，光是跟注的好處就少了約 1.38bb。'
    ],chart:chips('HJ 打小一點，跟注比棄牌多賺多少？',
      ()=>aj.flatMap(h=>[fromHJ,bigBet].map((id,i)=>[boardText(h)+(i?' 對 5.75':' 對 3.8'),gain(id,h,'C','F',3)])),
      '3.8bb 只需約 26.21% 就能在攤牌時打平，5.75bb 則需 31.25%。這兩欄還包括對手選了不同下注尺寸後的不同手牌。','call')},
    {title:'一樣是 5.75bb，現在輪到 BTN',paragraphs:[
      '再換一桌，HJ 開到 2.2bb，CO 棄牌，你在 BTN 拿 AJo，翻前有 65.4% 平跟。HJ 打 5.75bb 的比例也從對 CO 的 4.98%，升到對 BTN 的 11.17%。',
      '你拿 A☘️J🔷，這次約一半跟，但跟注比棄牌只多約 0.006bb。改拿 A❤️J☘️，跟注的好處就有約 0.75bb。這才是兩桌都值得記得留下來的那一手。'
    ],chart:chart('同樣面對 HJ 的 5.75bb，CO 和 BTN 會跟幾次？',
      ()=>aj.flatMap(h=>[bigBet,bigButton].map((id,i)=>[(i?'BTN ':'CO ')+boardText(h),rate(id,'C',h)])),
      'A☘️J🔷 在 BTN 仍有 50.9% 棄牌，兩手帶紅心的 AJ 卻都是每次都跟。','call')}
  ],
  rule:'一張紅心能拿掉對方的聽牌，也能改變你在第三張紅心上怎麼繼續。先數他會下注的組合，再把跟注後的 EV 和保證能看到河牌的結果分開。',
  transfer:'回到 K❤️ 轉牌，HJ 拿 A♠️Q♠️。你拿 A❤️J☘️，河牌發 J❤️，兩家都能排出 A 高順。會平分嗎？',
  resolution:'你用 A❤️、K❤️、Q❤️、J❤️ 和 4❤️ 做成同花，自己拿下底池。只有 J♠️ 和 J🔷 讓他平分。你改拿 A☘️J🔷，雖然也有最大順，河牌三張 J 都會平分。'
};

const fiveRaises={
  title:'CO 拿黑色 KK，原解用了五種加注，真要練五種嗎？',
  tags:['KK','超對','加注','下注尺寸'],
  intro:'35bb，HJ 開到 2.2bb。你在 CO 拿 K♠️K☘️，這一次選擇平跟。後面都棄牌，翻出 Q❤️T🔷4❤️。他往 6.9bb 打了 1.4bb。你有超對，向上加到 4.6bb、6.75bb，甚至全下，原解每種都有用。',
  question:'如果只打算先練跟注和加到 4.6bb，你漏掉的幾種加注，哪一種最可能讓你可惜？',
  feedback:'先挑比跟注多賺最多的來看。加到 9.45bb，原解只用了 3.9%，比跟注多約 0.007bb。同樣拿 KK，對方多放幾個籌碼，你再決定跟或加，這一次差距就大多了。',
  sections:[
    {title:'CO 的 KK 有多常面對這筆下注？',paragraphs:[
      '你在 CO 拿 KK，面對 HJ 開到 2.2bb，82% 會先加到 6.6bb。只有剩下 18% 的 KK 會平跟。等到只有你們兩人看見 Q❤️T🔷4❤️，HJ 也很少打 1.4bb。全部手牌合起來，只有 1.17%。',
      '你現在拿兩張黑 K，跟注是用得最多的單一選擇，約三成六。另有五種加注，合起來超過六成。這兩句話可以同時成立。'
    ],chart:chart('面對 HJ 的 1.4bb，你拿 K♠️K☘️ 會選什麼？',
      ()=>[['跟注','C'],...sizes].map(([s,c])=>[s,rate(hjSmall,c,kings[0])]),
      '整張圖的分母都是你已經拿著兩張黑 K 走到這一次決定的時候。跟注和前兩個加注尺寸合起來就占了 90.4%。',['call','raise','raise','raise','raise','jam'])},
    {title:'只跟、加到 4.6bb 和加到 9.45bb',paragraphs:[
      '先跟，底池變成 9.7bb，你和對方都留著 31.4bb。加到 4.6bb，他還要補 3.2bb。若他跟注，底池變成 16.1bb，每人剩 28.2bb。',
      '你加到 9.45bb，他得補 8.05bb，跟完底池有 25.8bb，比剩下的 23.35bb 還大。差得這麼多，翻牌這一步的 EV 卻很接近。拿這三個選項相比，最高跟最低差不到 0.01bb。'
    ],chart:chips('拿兩張黑 K，每種加注比跟注多賺多少？',
      ()=>sizes.map(([s,c])=>[s,gain(hjSmall,kings[0],c,'C',3)]),
      '這幾個尺寸的 EV 已經包含對方各自的回應。數字接近可能有收斂誤差，也不能把已經形成的底池大小當作自己賺到的籌碼。',['raise','raise','raise','raise','jam'])},
    {title:'如果他一開始就打得大一點',paragraphs:[
      '你最怕他拿 AA、兩對或暗三條。HJ 打 1.4bb 時，用你的黑 K 扣掉衝突的牌，這三類只占 0.348 組，全部約 3.48 組。這一注裡約一成領先你。',
      '改成打 3.8bb，目前贏你的牌變成約 2.83 組。打 5.75bb 也只有約 2.89 組。差別在哪裡？3.8bb 總共有約 21.28 組，5.75bb 只剩約 12.74 組。換成比例，從 13.28% 增到 22.71%。'
    ],chart:chart('你拿黑 K，HJ 這一注裡有多常是 AA？所有領先你的牌合計又有多少？',
      ()=>priceRows.flatMap(([id,size])=>[[size+' 對 AA',round(100*fraction(id,kings[0],r=>r.key==='AA'))],
        [size+' 全部領先',round(100*fraction(id,kings[0],r=>r.key==='AA'||madeCategory(board,r.combo)>=2))]]),
      '每個尺寸的第二列已經包含第一列。只看打 5.75bb 的 AA，就跟小注裡所有領先你的牌差不多常見。')},
    {title:'同一手超對，五個加注尺寸突然都用不上',paragraphs:[
      '你拿 K♠️K☘️，對 1.4bb 有 70.41% 權益。對 3.8bb 降到 66.28%，原解已經有 99.8% 跟注。對 5.75bb 仍有 60.80%，這次全部跟注。',
      '如果是 K❤️K☘️，對 3.8bb 還有 16% 加到 8.6bb。你的 K❤️ 擋住一部分聽花，對方用兩張紅心打這一注的牌從約 3.51 組減到 2.61 組。換成 5.75bb，連這手 KK 也全部跟。'
    ],chart:chart('HJ 選好尺寸以後，你在 CO 有多常只跟？',
      ()=>priceRows.flatMap(([id,size])=>kings.map(h=>[size+' 對 '+boardText(h),rate(id,'C',h)])),
      '這裡每次都回到同一張翻牌，讓 HJ 重新選擇第一注。三個金額沒有累加。','call')},
    {title:'先只跟 1.4bb，轉牌 A❤️',paragraphs:[
      '先試他拿 A☘️Q🔷。你原本贏他的頂對，這次落後兩對。剩下兩張 K 能做暗三條，四張 J 能做最大順。你若有 K❤️，還有九張紅心能成花，扣掉重複的 J❤️，正好能贏十四張。',
      '現在換他拿 Q♠️Q☘️。他本來就贏你。那張 T❤️ 能讓你補成花，卻讓他做成 Q 滿 T，所以只剩十三張。換 A♠️A🔷，連兩張 K 也贏不了，剩十一張。'
    ],riverStudy:{board:board+'Ah',seats:['CO','HJ'],hands:[kings,['AcQd','QsQc','AsAd','8h7h']],initial:'Th'}},
    {title:'真的少練一個尺寸，會錯在哪裡？',paragraphs:[
      '先把三種起手下注分開。對方打 1.4bb，你只練加到 4.6bb 和跟注，不論是兩張黑 K 或帶 K❤️，這兩個選項各差約 0.002bb。對 3.8bb，你只跟，不去加到 8.6bb，這兩手也沒有漏掉多少。',
      '但如果把遇到小注會加注的習慣一路用到 5.75bb，選了最小的加注 11.8bb，兩手都比跟注少約半個大盲。練習時先分對手用了哪個尺寸，比記住自己要分幾種加注更有用。'
    ],chart:chips('CO 選原解提供的最小加注，比跟注多賺多少？',
      ()=>priceRows.flatMap(([id,size,to])=>kings.map(h=>[size+' 對 '+boardText(h),gain(id,h,'R'+to,'C',3)])),
      '三種下注對應的最小可選加注依次是加到 4.6bb、8.6bb 和 11.8bb。只改這一次決定，後面的打法沿用原解。','raise')}
  ],
  rule:'看到很多尺寸，先估少用一個尺寸要放棄多少 EV。再去找一個條件，只改這件事，剛才很接近的選項還會不會一樣接近？',
  transfer:'還是 A❤️ 轉牌，HJ 拿 8❤️7❤️。剛才兩張 K 和四張 J 都有機會救你。這次 K❤️K☘️ 還能贏幾張？',
  resolution:'只剩七張紅心。對方已經成花，暗三條和順子都贏不了。J❤️ 仍能救你，靠的是更大的同花。你改拿兩張黑 K 就一張也贏不了。'
};

export function middlePriceLessons(lesson){
  return [
    lesson('shoving-aces',fromHJ,aces[1],[hj,fromLJ,lj,nodes[hj].parent,nodes[lj].parent],shovingAces),
    lesson('small-flush',shoved,draws[2],[fromHJ,hj],tinyCall),
    lesson('two-backdoors',small[0],backdoors[0],[small[1],...againstLJ,...againstLJ.map(id=>nodes[id].parent)],twoBackdoors),
    lesson('black-fives',earlySmall,black[0],[...vsEarly,...small,nodes[earlier].parent],blackFives),
    lesson('three-sets',buttonBet,sets[0],[...vsEarly,...vsMedium.slice(0,2),nodes[vsEarly[2]].parent],threeSets),
    lesson('ace-jack',bigBet,aj[0],[hj,fromHJ,bigButton,hjButton,nodes[hj].parent,nodes[hjButton].parent],aceJack),
    lesson('five-raises',hjSmall,kings[0],[hj,fromHJ,bigBet,nodes[hj].parent],fiveRaises),
  ];
}
