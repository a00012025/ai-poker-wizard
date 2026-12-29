import nodes from '../../data.js';
import {gap,handCombos} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {byHand,callEV,openRate,size} from '../core/rfi-evidence.js';
import {step} from './jam-small-evidence.js';
import {level,single,seatRows,pushed} from './single-level-evidence.js';

const raiseOverCall=(id,h)=>gap(id,h,size(id),'C');
const shoveOverCall=(id,h)=>gap(id,h,'RAI','C');

const field=['LJ','HJ','CO','BTN'].map(p=>'od-7979-UTG+1-'+p);
const queen=level('queen','AcQs',[...field,single('UTG+1',30)],['UTG+1','HJ','CO','BTN','3bet','ATo','AJo','22','76s'],{
  title:'30bb，AQo 從九組 3bet 變成兩組，整體怎麼還是約 7%？',
  intro:'8 人桌，各有 30bb。UTG 棄牌，UTG+1 開到 2bb。你在 LJ 拿 A☘️Q♠️，原解約四次有三次加到 5bb。換到 BTN，假設中間三家都棄了，你卻有八成以上會平跟。',
  question:'到了 BTN 少用這麼多 AQo 加注，整體非全下 3bet 的頻率會跟著少多少？',
  feedback:'LJ 約 7.33%，BTN 約 7.06%，只少 0.27%。手上這個 Q 若換成 T，反而更容易看到 BTN 3bet。',
  sections:[
    step('沿著同一個開池，換四家決定',[
      '這桌 UTG+1 約用 21.27% 的牌開到 2bb。每次只看一家回應，從開池到這家之間如果有人，都已經棄牌。坐在 LJ 時後面還有五家，到了 BTN 只剩小盲和大盲。',
      '從 LJ 到 BTN，平跟從 4.10% 增到 13.44%。小於全下的 3bet 卻從 7.33% 變成 7.06%。其中 LJ 和 HJ 都加到 5bb，CO 和 BTN 都加到 5.5bb，不能光看入池變多就說最後位置更常加注。',
      '四家都還可以直接推滿 30bb。BTN 約有 0.13% 直接推。圖上只列平跟和加到 5bb 或 5.5bb 的頻率，直接推另計。',
    ],'UTG+1 開到 2bb，後面四家各有多常跟注或做非全下 3bet？',
    ()=>field.flatMap(id=>{
      const p=nodes[id].actor;
      return [[p+' 跟',rate(id,'C')],[p+' 加到 '+size(id).slice(1)+'bb',openRate(id)]];
    }),'平跟與再加注的比例都以輪到該位置時的全部手牌為分母。','%',field.flatMap(()=>['call','raise'])),
    step('AQo 從 LJ 移到 BTN，平跟後誰還能再加注？',[
      '你拿 AQo。LJ 約 75% 加到 5bb，剩下平跟。你若跟 2bb，HJ、CO、BTN 和兩盲都還能再加注。即使只有 BTN 跟進來，翻牌你對這位對手也沒有位置。',
      '換到 HJ，3bet 已經不到一半。CO 再降到約 28%，BTN 只剩約 16%。在 BTN 跟 2bb，兩盲若都棄牌，你和 UTG+1 打 6.5bb 的底池。即使有盲位跟進來，你在翻後每一街都有位置。',
      '換座位同時換了身後人數和翻後位置。先看同樣加到 5bb 的 LJ 和 HJ，或同樣加到 5.5bb 的 CO 和 BTN，這兩次都是越後面越常平跟 AQo。',
    ],'AQo 在四個位置各有多常做非全下 3bet？',()=>seatRows(field,['AQo'],openRate),
    '這手在四個位置都不棄牌，也不直接推。','%','raise'),
    step('如果每次只選同一個動作，代價有多大？',[
      'LJ 拿 AQo，跟注比棄牌多約 0.465bb，加到 5bb 約多 0.466bb。到 BTN，平跟和加注各自都比棄牌多約 1.32bb。四個位置加注和平跟的 EV 都差不到 0.0011bb，可能在收斂誤差內。',
      '真正該先避開的是把 3bet 聽成直接全下。LJ 一次把 30bb 推完，比跟少約 0.147bb。到 BTN，直接推也比跟少約 0.040bb。所以簡化 AQo 時，記得保留加到 5bb 或 5.5bb 的選項。',
    ],'AQo 用各位置的非全下 3bet，相對平跟的 EV',
    ()=>seatRows(field,['AQo'],raiseOverCall),'越接近零，這兩個選擇的平均收益越接近。'),
    step('十二組不同花的 A，誰在補上那些 3bet？',[
      'LJ 的 AQo 有約 9.04 組加到 5bb。BTN 加到 5.5bb 的 AQo 只剩約 1.92 組。AJo 也從約 9.23 組降到 3.93 組。',
      'ATo 卻從 0.0012 組增加到約 8.24 組。這一手就已經補過 AQo 的減少量，還沒補完 AJo 的部分。整段範圍加起來，LJ 約 97.14 組非全下 3bet，BTN 約 93.58 組。',
      '你若坐在 UTG+1，拿著一張 A，這三手每手都最多剩九組。如果你同時還有一張 Q，AQo 又會比另外兩手少。現在要看自己少擋了哪些加注，別只看對方整體約 7%。',
    ],'面對同一個開池，AQo、AJo 和 ATo 各有幾組做非全下 3bet？',
    ()=>seatRows(field,['AQo','AJo','ATo'],(id,h)=>handCombos(id,h,size(id))),
    '表中還沒扣 UTG+1 的底牌。LJ 的 ATo 四捨五入到小數第二位顯示零。',' 組','raise'),
    step('平跟多出來的牌，先找小對子',[
      '22 在 LJ 和 HJ 都棄，CO 開始約一半跟，BTN 每次都跟。跟注要放的都是 2bb。LJ 放下去平均少賺約 0.070bb，BTN 卻多賺約 0.170bb。',
      '44 在 HJ 就有約三成平跟，到了 CO 每次都平跟。在 BTN，平跟比棄牌多賺約 0.272bb。如果你習慣把 BTN 的 22 和 44 都跟進去，換到 LJ，先把 22 收起來。兩手都還有五家可以再加注。',
    ],'兩手小對子，平跟 2bb 相對棄牌的 EV',
    ()=>seatRows(field,['22','44'],callEV),'CO 的 22 和 HJ 的 44 接近打平。'),
    step('同樣平跟，76s 和 65s 也賺得到這麼多嗎？',[
      'BTN 的 76s 約 88% 跟、65s 約 70% 跟。兩手看起來也很想進池，但平跟比棄牌各自只多約 0.002bb 和 0.004bb，都遠不及 22 的 0.170bb。',
      '換到 CO，65s 幾乎每次都棄。來到 LJ，兩手各跟一次都少賺超過 0.10bb。在 BTN 有機會最後看完所有人怎麼做，在 LJ 花同樣 2bb，就不一定拿得到這個條件。',
    ],'換兩手同花連張，平跟相對棄牌的 EV',
    ()=>seatRows(field,['76s','65s'],callEV),'兩手都在 BTN 才剛超過零，原解還會少量 3bet。'),
  ],
  transfer:'BTN 再把 65s 降一級，換 54s，也常常平跟嗎？',
  resolution:'54s 只約 3% 平跟，約 7% 加到 5.5bb，約 90% 棄牌。平跟比棄牌少約 0.006bb。兩手的跟注頻率差得遠，平跟的收益卻相差不到 0.01bb。',
  rule:'整體 3bet 率沒動多少，逐手把多出來和少掉的組合算一遍。再比較平跟的收益，別把低頻率等同於不值得打。',
});

const ninesLine=['ft-7927-UTG-BB-R2','ap-7979-LJ-BB-R2','ft-8033-UTG-BB-R2','ft-8000-UTG-BB-R2'];
const openers=ids=>ids.map(id=>nodes[id].parent);
const label=id=>nodes[id].depth+'bb '+nodes[nodes[id].parent].actor;
const comparing=(ids,hands,read)=>hands.flatMap(h=>ids.map(id=>[label(id)+(hands.length>1?' '+h:''),read(id,h)]));
const raiseOrPush=(id,h)=>[
  [label(id)+' 加到 '+size(id).slice(1)+'bb',raiseOverCall(id,h)],
  [label(id)+' 推',shoveOverCall(id,h)],
];

const nines=level('nines','9s9d',[ninesLine[1],...ninesLine,...openers(ninesLine)],['LJ','UTG','20bb','50bb','60bb','3bet jam','TT','76s','AQo'],{
  title:'大盲拿 99，補 1bb 就能看翻牌，還要推 30bb 嗎？',
  intro:'8 人桌對稱碼量 30bb，LJ 開到 2bb，後面四家都棄牌。你在大盲拿 9♠️9🔷，可以補 1bb。不過這桌原解約一半加到 7.5bb，一半推到 30bb，一次也沒有平跟。',
  question:'如果你只想把 99 簡化成一個動作，哪兩個選項最接近？換成 UTG 開到 2bb，還是同一個答案嗎？',
  feedback:'30bb 面對 LJ，兩種 3bet 的價值很接近。再看 UTG 開的三桌，20bb 也值得加注，50bb 和 60bb 則改成全部跟注。先分清哪些比較能把開池位置固定。',
  sections:[
    step('四次都只要補 1bb',[
      '三桌是 UTG 開到 2bb，全桌分別有 20、50、60bb。另一桌是開頭的 30bb，改由 LJ 開到 2bb。其他人都棄牌，輪到大盲有 4.5bb 底池，平跟後都是 5.5bb。',
      'UTG 在這三桌開到 2bb 的比例都在 17% 上下。30bb 的 LJ 開約 24.51%。你跟注後花的錢一樣，對手可能拿的牌卻不一樣。要看同一位置變深的影響，先拿掉 LJ 那列再比。',
    ],'UTG 或 LJ 開到 2bb，各用多少手牌？',
    ()=>comparing(ninesLine,['99'],id=>openRate(nodes[id].parent)),
    '這裡只看開池者的範圍，還沒有扣掉你手上的 99。','%','raise'),
    step('整段大盲都不太推，99 卻推了一半',[
      '30bb 面對 LJ，大盲整體只有約 0.69% 直接推。輪到 99，推的比例約 51.98%，就是約 3.12 組。剩下 2.88 組加到 7.5bb。只看整體，容易漏掉這六組的打法。',
      '20bb 面對 UTG，99 有約 99.2% 直接推。50bb 或 60bb 面對 UTG，則全部補 1bb。過去兩桌的 99 都是主動把價格往上拉，後兩桌連小一點的 3bet 也不選。',
    ],'大盲拿 99，面對 2bb 開池各有多常直接推？',
    ()=>comparing(ninesLine,['99'],pushed),'30bb 的開池者是 LJ。其他三列都是 UTG。','%','jam'),
    step('加注值多少，先把平跟當基準',[
      '開頭這桌，平跟 99 比棄牌多賺約 2.133bb。加到 7.5bb 在這之上多賺約 0.159bb，直接推則多約 0.161bb。你若在兩個尺寸之間選錯，損失約 0.002bb。如果簡化成只跟，差的是約 0.16bb。',
      '50bb 的 99 面對 UTG，平跟多賺約 2.031bb。加到 9bb 還能賺，卻比平跟少約 0.028bb。推 50bb 就比平跟少約 2.134bb，甚至比棄牌還差。到了 60bb，這個差距更大。',
    ],'大盲拿 99，兩種 3bet 各比平跟多賺多少？',
    ()=>ninesLine.flatMap(id=>raiseOrPush(id,'99')),'每桌兩列都以同桌平跟的 EV 當基準。不同桌直接推要投入的籌碼最多能差到 40bb。'),
    step('30bb 還有哪些牌值得加到 7.5bb？',[
      'LJ 開到 2bb，你在大盲加到 7.5bb，要再放 6.5bb。LJ 若跟，兩家各放 7.5bb，加上小盲 0.5bb 和 1bb 前注，底池 16.5bb，雙方各剩 22.5bb。',
      '換你拿 TT，改加到 7.5bb 比平跟多賺約 0.397bb，比 99 更值得避開只跟。AQo 也多約 0.079bb。AJo 的加注和跟注只差約 0.00035bb，A3o 則是加注稍差。',
      'A3o 仍約 15% 加到 7.5bb，另有約 15% 直接推。全下比跟注還少約 0.003bb。這些混合裡有細小差距，可能受收斂精度影響。',
    ],'30bb，面對 LJ 開池，大盲加到 7.5bb 相對平跟的 EV',
    ()=>byHand(['99','TT','AQo','AJo','A3o'],h=>raiseOverCall(ninesLine[1],h)),
    '這張圖沒把全下的收益算進去。TT 有約 99% 加到 7.5bb。'),
    step('對 UTG，想找幾組深碼的 3bet',[
      '50bb 這桌，76s 約 46% 加到 9bb，AQo 只約 20%。到 60bb，76s 約 56% 加到 9.5bb，AQo 剩約 8%。同花連張的加注比例都高過不同花 AQ。',
      '可是拿出加注和跟注的差額，四筆都不到 0.003bb。60bb 拿 76s，原解加注較多，收益反而是跟注多約 0.002bb。如果你嫌 99 的全下太冒險，換成把 76s 一路推滿，60bb 仍比平跟少賺約 2.476bb。',
    ],'大盲面對 UTG，非全下 3bet 相對平跟的 EV',
    ()=>ninesLine.slice(2).flatMap(id=>['76s','AQo'].map(h=>[label(id)+' '+h,raiseOverCall(id,h)])),
    '50bb 加到 9bb，60bb 加到 9.5bb。'),
    step('能不能把深碼的 76s 往回帶？',[
      '回到 20bb。UTG 開到 2bb，大盲拿 76s 每次都平跟。假設你加到 6bb，UTG 跟了，底池是 13.5bb，剩 14bb。換成 60bb 的 9.5bb 被跟，底池是 20.5bb，剩 50.5bb。第二桌能留到翻牌後打的籌碼相對多很多。',
      '20bb 的 76s 加到 6bb，比只跟少賺約 0.287bb。30bb 換成 LJ 在開，這個差距只剩約 0.015bb。你要把深碼的加注習慣往回帶，先確認有效後手，再看對手的位置有沒有換。',
    ],'四桌都拿大盲的 76s，非全下 3bet 相對平跟的 EV',
    ()=>comparing(ninesLine,['76s'],raiseOverCall),'20bb 已經不是兩個動作差不多好。'),
  ],
  transfer:'30bb 那桌，AQo 也可以像 99 一樣只用兩個加注尺寸嗎？',
  resolution:'原解約 72% 加到 7.5bb，其餘推。兩種尺寸都比跟注多約 0.08bb。相同位置換 AJo，全下卻比跟注少約 0.235bb。',
  rule:'把大盲的平跟當成一個能賺錢的選項。先算兩種加注各贏過它多少，再決定哪一個尺寸值得保留。',
});


const coButton=[
  'ft-7930-CO-BB-R2','ft-7930-BTN-BB-R2',
  'ft-7798-CO-BB-R2','ft-7798-BTN-BB-R2',
  'ft-8032-CO-BB-R2','ft-8032-BTN-BB-R2p1',
];
const same=coButton.slice(2,4);
const jamSize=(id,h)=>gap(id,h,'RAI',size(id));
const sevens=level('sevens','7c7h',[...same,...coButton,...openers(coButton)],['CO','BTN','3bet jam','88','AJo','25bb','40bb'],{
  title:'大盲拿 77，面對 CO 幾乎都加到 8bb，面對 BTN 卻全推 35bb',
  intro:'8 人桌各有 35bb，CO 開到 2bb，BTN 和小盲棄牌。你在大盲拿 7☘️7❤️，打算加到 8bb。如果改成 CO 棄牌，BTN 開到一樣的 2bb，小盲也棄了，你要照樣加到 8bb 嗎？',
  question:'兩次你都有平跟、加到 8bb 和推滿 35bb 可以選。哪一次直接推比加到 8bb 更好？',
  feedback:'遇到 BTN，77 每次都推。遇到 CO，約 97% 加到 8bb。你在大盲看到的底池一樣大，對手願意先放這 2bb 的牌卻不一樣。',
  sections:[
    step('先固定兩個尺寸',[
      '35bb，兩次都補 1bb 就能看 5.5bb 的翻牌。加到 8bb 則要再放 7bb。若對手跟，底池來到 17.5bb，你們各剩 27bb。你要是直接推，得再放 34bb，對手也跟才會有 71.5bb。',
      '原解裡 CO 開到 2bb 約占 37.28%，BTN 約 50.90%。兩者相差 13.62%。先把這件事記好，等一下再扣掉手上的 77，看多出哪些對局。',
    ],'35bb，CO 和 BTN 各有多常開到 2bb？',
    ()=>seatRows(openers(same),[undefined],openRate),
    '每次都是前面的人已經棄牌，輪到這個位置開池。','%','raise'),
    step('77 差快 100%，88 卻幾乎沒差',[
      '見到 CO，77 有 3.41% 直接推，約 0.20 組。見到 BTN，六組全推。若只記得大盲的 77 很適合推，這桌會錯過另一個常用的尺寸。',
      '換 88，兩家開池後你都幾乎全推。再換 99，卻是面對 CO 時約 53% 推，面對 BTN 約 32% 推。不要從 77 一路猜到 99。三手牌都要連同加到 8bb 的價值一起看。',
    ],'35bb 的大盲拿 77、88、99，各有多常推回去？',
    ()=>comparing(same,['77','88','99'],pushed),'每兩列是一手牌。對 99 而言，另外的組合幾乎全部用來加到 8bb。','%','jam'),
    step('77 想先避開哪一個錯誤？',[
      'CO 開池，大盲拿 77，推比平跟多約 0.041bb，卻比加到 8bb 少約 0.011bb。要省掉一個選項，先別把加到 8bb 省掉。',
      '換 BTN 開池，全下比平跟足足多約 0.652bb，和加到 8bb 卻只差約 0.048bb。這一桌比較大的問題，會是拿 77 習慣只跟 1bb。你還有能讓對方棄牌，也能被較弱牌跟進來的加注選項。到底哪些牌會棄，要再看對手面對 3bet 的決定。',
    ],'35bb 的 77，直接推比另外兩個選項多多少？',
    ()=>same.flatMap(id=>[[label(id)+' 比跟',shoveOverCall(id,'77')],[label(id)+' 比加到 8bb',jamSize(id,'77')]]),
    '每桌第一列比較推和平跟，第二列比較推和加到 8bb。正值都代表推更賺。'),
    step('88 和 99 差一級，反而要先比哪個尺寸？',[
      '88 遇到 CO，全下比平跟多約 0.334bb，比加到 8bb 多約 0.023bb。遇到 BTN，這兩個數字都是增加的。這手在兩個位置都優先考慮直接推。',
      '99 則不同。直接推比平跟分別多約 0.402bb 和 0.815bb，可是拿去比加到 8bb，兩個差額都不到 0.0005bb。前面看到 99 多推兩成，兩個尺寸的收益其實幾乎一樣，混合比例可能受收斂影響。',
    ],'35bb 的 88，推滿相對平跟或加到 8bb 的 EV',
    ()=>same.flatMap(id=>[[label(id)+' 比跟',shoveOverCall(id,'88')],[label(id)+' 比加到 8bb',jamSize(id,'88')]]),
    '88 兩次都全推或接近全推。推相對平跟的優勢更大。'),
    step('從 25bb 改到 40bb，不能一路沿用 8bb',[
      '25bb，兩家都開到 2bb。大盲對 CO 可以加到 7bb，對 BTN 卻是 6.5bb。拿 77 時兩次都直接推，比平跟各多約 0.723bb 和 1.052bb。',
      '40bb，CO 仍開到 2bb，BTN 卻開到 2.1bb。這時大盲對 CO 可以加到 8.5bb，對 BTN 則是 8.92bb。77 遇到 CO 推比跟少約 0.150bb，遇到 BTN 推卻多約 0.381bb。位置、開池價和 3bet 尺寸都變了。',
    ],'大盲拿 77，推相對平跟的 EV',()=>comparing(coButton,['77'],shoveOverCall),
    '只有 35bb 這組比較，同時固定了開池價和非全下 3bet 的尺寸。'),
    step('40bb 改拿 33，推的比例又跳一次',[
      '對 CO，33 約 2.54% 推，44 約 0.03% 推。對 BTN，33 卻有約 98% 直接推，44 仍然不到 1%。兩手只差一級，33 換對手就像換了整套打法。',
      '33 遇到 BTN，推比平跟多約 0.023bb。44 遇到 BTN，推比平跟少約 0.011bb。若把 33 簡化成和 44 一樣多跟，單次代價仍遠小於前一節把 77 只拿去平跟的代價。',
    ],'40bb 的 33 和 44，直接推相對平跟的 EV',
    ()=>comparing(coButton.slice(4),['33','44'],shoveOverCall),'CO 開 2bb，BTN 開 2.1bb。'),
    step('這種差距只出現在口袋對嗎？',[
      '改拿 AJo。35bb 見 CO 開，直接推比平跟少約 0.045bb。見 BTN 開，直接推卻比平跟多約 0.344bb。40bb 朝同一個方向，遇到 CO 硬推更傷，推比平跟少約 0.196bb。',
      '40bb 遇到 BTN，AJo 很少需要糾結兩種加注。直接推比加到 8.92bb 只多約 0.002bb。遇到 CO，反而是平跟和加到 8.5bb 比較接近。兩邊最適合簡化的地方不同。',
    ],'大盲拿 AJo，推相對平跟的 EV',
    ()=>comparing(coButton.slice(2),['AJo'],shoveOverCall),'先找大盲對哪一家的全下收益低於平跟。'),
    step('回到 35bb，BTN 的哪些開池讓 77 有不同的對局？',[
      '你拿回 7☘️7❤️。T8o、J8o、K6o 都沒有用到你的 7，各有十二組。CO 三手都不開到 2bb，BTN 卻都開。K8o 也從約 1.29 組增加到十二組。',
      '對 K6o，你手上的一對 7 高過他的 6。對 T8o 或 J8o，兩張牌都比 7 大，給對手看翻牌就要顧慮兩種更大的對子。如果他會把這些牌棄給全下，你可以先拿走底池。這裡算的是他開池的組數，沒有把新出現的三十六組都當成必然棄牌。',
    ],'大盲拿 77，CO 和 BTN 各有幾組不同花牌先開到 2bb？',
    ()=>seatRows(openers(same),['T8o','J8o','K6o','K8o'],(id,h)=>handCombos(id,h,'R2')),
    '四手都沒被 77 擋掉。每手的兩列分別對應 CO 和 BTN。',' 組','raise'),
  ],
  transfer:'40bb，BTN 開到 2.1bb，大盲把 AJo 換成 ATo 還要推嗎？',
  resolution:'ATo 不推。約 52% 平跟，其餘加到 8.92bb，兩者只差 0.00009bb。推反而比平跟少約 0.056bb。',
  rule:'先把兩個開池者放在同價的牌桌上。大盲推得更多時，先比較直接推比平跟多賺多少，再看同一手牌如果加注後保留籌碼，收益會差多少。',
});

export const defences=[queen,nines,sevens];
