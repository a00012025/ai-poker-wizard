import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {legalReplies} from '../../reply-weights.js';
import {handCombos} from '../../frequency.js';
import {classes} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {replyEquity} from '../../reply-equity.js';
import {showdown} from '../flop/deep-family.js';
import {spot} from '../flop/deep-seats-study.js';
import {larger,round} from '../flop/short-report-study.js';
import {deniedShare,family,percent,rate,remaining} from './board-measures.js';
import {margin} from './turn-measures.js';

const lj='c30-LJ-9h7h3d-X',bb=lj+'-vs-R4p75',board='9h7h3d';
const tens='TsTc',aces='AsAc',top='As9s',two='9s7s';
const compare=read=>[['TT',tens],['AA',aces]].map(([label,c])=>read(label,c));
const small=spot(30,'LJ','small');
const dispersedDepths=[20,30,40,50,60,80,100];

// Counterfactual only. Replace the free showdown by one bet and a fold
// or call, and leave raises and future streets out of both contributions.
function immediate(label,c,folded){
  if(folded)return [label+' 對手棄牌',deniedShare(bb,c)];
  const {call}=replyEquity(bb,c),pot=nodes[lj].pot;
  return [label+' 被跟',round((nodes[bb].pot-pot)*call.share*(2*call.equity-1),3)];
}

const overpair=dealLesson(lj,tens,[bb],{
  id:'core-middle-deep-overpair',topic:'ip_blinds',
  tags:['翻牌','Chip EV','SRP','LJ','BB','UTG+1','HJ',...dispersedDepths.map(d=>d+'bb'),'超對','保護','低張散面'],
  matchup:small,replyStudy:{id:bb,combo:tens},focusByNode:{[bb]:'A9s'},
  title:'同樣打 80% 底池，TT 比 AA 更需要大盲蓋牌嗎？',
  aim:'從棄牌、跟注和加注三種結果，分開看超對下注的理由',
  intro:'30bb，你在 LJ 拿 T♠️T☘️ 開到 2.1bb，大盲跟。翻出 9❤️7❤️3🔷，大盲過牌。現在底池有 5.7bb，你決定打 4.75bb。對手蓋了兩張高牌。',
  question:'假如拿的是 A♠️A☘️，也讓同一手牌棄牌。你會比較喜歡哪一次的結果？',
  feedback:'把對手棄牌的牌翻開，先讓它把轉牌、河牌都看完。你會發現，兩次都拿下 5.7bb，省下來的風險差很多。',
  sections:[
    {title:'先排一排，誰最常打這個尺寸？',paragraphs:[
      '這張翻牌大盲幾乎都過牌。輪到 LJ，約四成 check back，三成打 4.75bb。從有打這麼大的牌裡挑三手來看。為了方便比較，三手都不帶紅心。',
      '9♠️7♠️ 已經中頂兩對，最常用的是 3.15bb。換成 AA，接近一半用 4.75bb。輪到最小的超對 TT，這個尺寸占了四分之三。',
      '假如只用「牌越大，越想把底池造大」來選尺寸，順序剛好會排反。先找一手三者都想贏的牌，看看它棄牌的時候，誰得到的好處最多。'
    ],chart:chart('大盲過牌後，LJ 拿到這手牌有多少比例打 4.75bb？',()=>[
      ...compare((label,c)=>[label,rate(lj,'R4.75',c)]),['97 同花',rate(lj,'R4.75',two)]
    ],'圖裡固定 T♠️T☘️。展開範圍圖看 TT，六種組合合起來有 85.45% 打 4.75bb。','raise')},
    {title:'讓 Q🔷J☘️ 免費看一張，要付出什麼？',paragraphs:[
      '大盲拿 Q🔷J☘️，面對 4.75bb 全部棄牌。假設你 check back，轉牌來 Q☘️。拿 TT 的時候，對方只用一張牌就從落後打到領先了。拿 AA 的時候，反而多了一手可能願意跟注的頂對。',
      'QJ 對上 TT 有三張 Q、三張 J 可以直接反超。對上 AA，光中一對還不夠，要再補到兩對、三條或順子才有機會贏。',
      '把後續下注暫時拿掉。固定兩家底牌，剩下 45 張牌任選兩張，一共有 990 種轉河牌。贏了拿整池，平分各拿一半。大盲的 QJ 和 KQ 都在這個價格蓋牌，但面對 TT，兩手原來都有將近四分之一的權益。'
    ],chart:chart('一路發到攤牌，大盲能分走多少？',()=>[['QJ','QdJc'],['KQ','KdQc']].flatMap(([name,h])=>
      compare((label,c)=>[name+' 對 '+label,showdown(board,h,c)])),
    'KQ 固定為 K🔷Q☘️。這兩手都沒有紅心，無法靠連來兩張紅心補成同花。',null,'%',2)},
    {title:'大盲棄牌的整段範圍，也差這麼多嗎？',paragraphs:[
      '拿 TT 時，先移掉大盲手上不可能有的 T♠️ 和 T☘️。把每組牌走到翻牌並過牌的權重，乘上它面對這一注的棄牌率。這樣算完，大盲約有一半蓋牌。換成 AA，再移掉兩張 A，大盲的棄牌率也差不多。',
      '接著只看蓋牌的部分。那些牌遇到 TT，如果可以直接攤牌，平均可以分到 17.64%。遇到 AA，還是能分到 9.46%。差距比單看 QJ 小了，方向一樣。',
      '這就是下注保護的其中一個來源。兩手都能讓許多原本領先的牌棄牌，TT 更需要阻止它們把後面的牌發完。'
    ],chart:chart('先看蓋牌機會，再看棄牌的牌還有多少權益',()=>[
      ...compare((label,c)=>[label+' 對手蓋',percent(replyEquity(bb,c).fold.share)]),
      ...compare((label,c)=>[label+' 蓋牌方權益',percent(1-replyEquity(bb,c).fold.equity)])
    ],'前兩列以大盲所有可以拿到的牌為分母。後兩列只算大盲會棄牌的那一群。',['fold','fold',null,null])},
    {title:'讓對手棄牌能帶來多少收益，還得和被跟放在一起看',paragraphs:[
      '先做一個簡化。假設過牌就免費攤牌，下注被跟也直接攤牌。大盲蓋牌時，TT 多拿回的是他原本能分走的部分。每次決定下注，平均就是 5.7bb 乘上 49.91%，再乘上 17.64%，約 0.50bb。AA 同樣算一次，約 0.26bb。',
      '被跟的時候，雙方各多放了 4.75bb。TT 對跟注範圍有 70.78% 權益，所以拿走兩份 4.75bb 的七成多，再扣掉自己付的 4.75bb。乘上 42.15% 的跟注機會，平均又多了 0.83bb。',
      'AA 被跟注時有 71.56% 權益，而且稍微更常被跟。光看被跟這一項，AA 反而多拿了一點。'
    ],chart:chart('相較於免費攤牌，每次下注在這兩種結果各多拿多少？',()=>[
      ...compare((label,c)=>immediate(label,c,true)),...compare((label,c)=>immediate(label,c,false))
    ],'兩種結果都乘過發生機會。大盲還有約 8% 會加注，這部分尚未計入。',['fold','fold','call','call'],'bb',2)},
    {title:'真的把轉牌和河牌打完，跟剛才的估算差多少？',paragraphs:[
      '剛才兩項加起來，TT 有 1.33bb，AA 也有 1.16bb。但真實的過牌選項還有後續價值。像剛才的 QJ 翻到一張 Q，AA 之後有機會向 Qx 收費。TT 到那時候可能反過來得跟注。',
      '現在把大盲加注和兩條街的打法都算回來。直接看解裡「打 4.75bb 的 EV 減掉過牌的 EV」。TT 多賺約半個大盲，AA 兩條路幾乎一樣。從 TT 換到 JJ、QQ、KK，這個差距也一路縮小。',
      '這裡真正值得帶走的是，TT 要少給免費看牌的機會。至於打 3.15bb 或 4.75bb，這一組 TT 的 EV 只差約 0.007bb。這麼細的差距容易受求解精度影響。'
    ],chart:chart('打 4.75bb 比過牌多賺多少？',()=>[...'TJQKA'].map(r=>[r+r,margin(lj,r+'s'+r+'c','R4.75','X')]),
    '每一手都固定黑桃和梅花。這張圖換回完整策略的 EV，不能和上一張圖相加。','raise','bb')},
    {title:'籌碼更深，還能怎麼用這個觀念？',paragraphs:[
      '把範圍拉回 LJ 對大盲所有低張散面。這組牌最高到 9，沒有對子、同花面，也沒有兩張底牌可以直接成順。973 正好屬於這一組。',
      '對每張翻牌都問一次，如果大盲過牌，LJ 會打多少？從 20bb 到 50bb，平均下注頻率都在 64% 到 65% 左右。可是用超過四成底池下注的比例，從 23% 變成 47%。原本打小的那一段明顯縮小了。',
      '下一次拿到一手需要保護的超對，先看你想讓哪些高牌棄牌能不能便宜跟進來。再看價格提高後，還有幾手較差的對子和聽牌願意跟注。整組翻牌下注一樣多，這兩個問題的答案都可能已經變了。'
    ],chart:chart('低張散面，大盲過牌後，LJ 有多常打超過四成底池？',()=>dispersedDepths.map(depth=>
      [depth+'bb',larger(family({...small,depth}))]),
    '每種合法的翻牌組合等權重，沒有再按大盲過牌率加權。分母也包括 LJ 過牌。35bb 的 LJ 對大盲缺少翻牌報表。','raise')},
    {title:'那 100bb 應該打得更大嗎？',paragraphs:[
      '從 20bb 一路看到 60bb，確實很容易得到這個印象。可是到了 100bb，LJ 打超過 40% 底池的比例反而從 50.72% 回到 44.79%。看一下小注，從 12.06% 增加到 19.52%，過牌卻還是三成多。',
      '也許只是 LJ 的特殊情況？把開池方往前移到 UTG+1，再往後移到 HJ，兩桌在 100bb 打超過 40% 底池的比例也都比 60bb 低。',
      '回到剛才桌上的 TT。想讓 QJ 蓋牌，先想小注能不能辦到。再多放一注，對方還有哪些牌願意跟注？籌碼越深，被加注以後還有多少籌碼得拿這一對繼續打，也是要一起考慮的。'
    ],chart:chart('低張散面，從 60bb 加深到 100bb，打超過 40% 底池的比例',()=>[60,100].flatMap(depth=>
      ['UTG+1','LJ','HJ'].map(opener=>[depth+' '+opener,larger(family({...small,depth,opener}))])),
    '三桌都從 2.3bb 開池。這裡合併多種下注尺寸，比的是範圍平均。前面只有 30bb 的 973 看過單手 TT 的策略。','raise','%',2)}
  ],
  transfer:'假如對手面對 40% 底池和 80% 底池都會棄牌 QJ，拿 TT 多打的那 40% 底池能多保護什麼？',
  resolution:'單看 QJ，兩種尺寸保護到的部分一樣。要替大注找到理由，還得找出另一批會從跟注改成蓋牌的對手，或是 9x 和聽牌願意多跟注，並比較被加注以後的代價。',
  rule:'先看會棄牌的牌原本有多少權益，再看願意跟的牌有多強，最後把兩條路後街的價值算回來。'
});

const topCards=classes.filter(h=>h.length===3&&'AKQJT'.includes(h[1]));
const overpairs=['AA','KK','QQ','JJ','TT'];
const turn={board:board+'Qd',seats:['BB','LJ'],hands:[[top,two,'Ad9d'],['QsJc','QhJh']],initial:'7d'};
const heartTurn={board:board+'Kh',seats:['BB','LJ'],hands:[[top,'Ah9s'],['QhJh']],initial:'Th'};
function heartsHeldByLJ(c){
  const bets=legalReplies(c,jointDeal(bb).find(p=>p.pos==='LJ').rows);
  return round(bets.filter(r=>r.combo[1]==='h'&&r.combo[3]==='h').reduce((s,r)=>s+r.reach,0));
}

const blindDepths=[30,35,40,60,100];
const blindAt=d=>'c'+d+'-BB-LJ';

const trap=dealLesson(bb,top,[lj,...blindDepths.map(blindAt)],{
  id:'core-middle-deep-trap',topic:'blinds_ip',
  tags:['翻牌','Chip EV','SRP','LJ','BB',...blindDepths.map(d=>d+'bb'),'過牌加注','頂對','兩對','低張散面'],
  title:'大盲面對 80% 底池，A9s 全部加注，97 卻只跟？',
  aim:'從下注範圍挑出加注最想讓對手棄牌的牌，再問有沒有理由把它留給下一街',
  intro:'30bb，LJ 開到 2.1bb，你在大盲跟。翻出 9❤️7❤️3🔷，你過牌，LJ 往 5.7bb 的底池打了 4.75bb。手裡是 A♠️9♠️，頂對頂踢腳。',
  question:'如果願意拿這手牌過牌加注，換成頂兩對 9♠️7♠️，應該更常加注嗎？',
  feedback:'加注很可能讓幾手你原本就贏的牌棄牌。想一想，拿 A9 和拿 97 的時候，會希望同一批牌留下來嗎？',
  sections:[
    {title:'兩手跟注的價錢一樣',paragraphs:[
      '跟 4.75bb，底池會變成 15.2bb。假設可以直接攤牌，需要拿回 4.75 除以 15.2，也就是 31.25%。A♠️9♠️ 對上這一注有約 59.5% 權益，9♠️7♠️ 有 82.6%。兩手都輕鬆超過這個門檻。',
      '打開大盲的解，頂對這一組從來沒有跟，約一半直接推。頂兩對剛好相反，全部跟注。兩手牌明明都有本錢把底池造大，為什麼只有一手急著做？'
    ],chart:chart('固定兩張黑桃，大盲面對 4.75bb 的選擇',()=>[
      ['A9 跟注',rate(bb,'C',top)],['A9 加到 9.75',rate(bb,'R9.75',top)],
      ['A9 全下',rate(bb,'RAI',top)],['97 跟注',rate(bb,'C',two)]
    ],'A9 還有 9.5% 分給加到 13.1bb 和 17.35bb。換成其他花色，加注尺寸的分配也會跟著變。',['call','raise','jam','call'])},
    {title:'先翻開 LJ 這一注裡的牌',paragraphs:[
      '把 LJ 每一組開池的牌，乘上它打 4.75bb 的頻率，再扣掉你和公共牌拿走的牌。先數 TT 以上的超對。你拿 A9 時，擋了一張 A，對手還有大約十九組超對。換成 97，就多了一組多的 AA。',
      '再數另一些你早就領先的牌。從 A、K、Q、J、T 裡面挑兩個不同點數，像 QJ、KT、AK。這些牌在 973 都沒有中對。只算這一群，就有四十組左右，差不多是超對的兩倍。',
      '這一大群高張現在都輸給你。接下來才是關鍵，哪些牌中對就能反超你？哪些中對後還是落後，卻更願意跟注？'
    ],chart:chart('面對這一注，扣掉大盲的底牌後，LJ 各有幾組？',()=>[
      ...[[overpairs,'超對'],[topCards,'兩張高牌']].flatMap(([keys,label])=>
        [['A9',top],['97',two]].map(([name,c])=>[name+' 遇到'+label,remaining(bb,c,keys)]))
    ],'這些是按下注頻率加權的組合數。兩張高牌也包括有紅心聽花的組合。',null,' 組')},
    {title:'讓 Q♠️J☘️ 多看一張牌，誰比較吃虧？',paragraphs:[
      '拿 A9，你有點希望 QJ 現在就放棄。三張 Q 和三張 J 都能讓他超車。換成 97，對手只來一張 Q，會從沒中變成頂對，還是打不贏你。現在輪到你想給他機會中一張。',
      '對手如果是 T♠️T☘️，差別更明顯。A9 對這手超對只剩兩成權益。97 卻可以讓對手繼續拿超對打第二注。靠跟注保留對方的下注機會，價值差了多少就看得出來了。',
      '不過，兩對也有代價。把 QJ 換成兩張紅心，現在來一張紅心就可能把你反超。讓這一組留下來，遠比讓沒紅心的 QJ 留下來危險。'
    ],chart:chart('固定 LJ 的底牌，一路發到河牌，大盲能分到多少？',()=>[
      ['QJ 雜色','QsJc'],['TT','TsTc'],['QJ 紅心','QhJh']
    ].flatMap(([label,h])=>[['A9',top],['97',two]].map(([name,c])=>[name+' 對 '+label,showdown(board,c,h)])),
    '試著把轉牌固定成 Q🔷。面對 Q♠️J☘️，兩張黑桃的 A9 剩五張河牌能贏，97 卻還有三十六張。再換成 Q❤️J❤️，看看少掉哪幾張。',null,'%',2)},
    {title:'同樣是 A9，換成兩張方塊呢？',paragraphs:[
      '剛才的 A♠️9♠️ 約一半直接推。展開範圍圖，A9s 怎麼只推三分之一？公共牌已經有 9❤️，剩下黑桃、梅花、方塊三組。黑桃和梅花的策略一樣，方塊這一組卻全部加到 9.75bb。',
      '回頭看剛才那張 Q🔷。對手拿 Q♠️J☘️ 超車，你拿兩張黑桃，只剩三張 A 和兩張 9 能贏。換成 A🔷9🔷，現在手上兩張方塊，加上公共牌的 3🔷 和 Q🔷，九張剩下的方塊都能反超。連幫對手中兩對的 J🔷 也算。',
      '這手和兩張黑桃一樣，翻牌都選擇加注。差別在於留下籌碼打轉牌時，方塊多了找機會繼續打的理由。小加比直接推多賺約 0.053bb。後門花和擋到對手的牌都變了，這個差值包括兩者的影響。'
    ],chart:chart('大盲拿同花 A9，面對 4.75bb 直接推的比例',()=>[
      ['A♠️9♠️',top],['A☘️9☘️','Ac9c'],['A🔷9🔷','Ad9d'],['全部 A9s','A9s']
    ].map(([label,h])=>[label,rate(bb,'RAI',h)]),
    '切換大盲的兩張底牌。對手拿 Q♠️J☘️ 時，能贏的河牌從五張變成十四張。兩對又是另一種情況。','jam'),riverStudy:turn},
    {title:'再把 A♠️ 換成 A❤️，這次幾乎全部跟注',paragraphs:[
      '都是頂對頂踢腳，A❤️9♠️ 有 99.7% 跟注。和 A🔷9🔷 一樣，想成花得連來兩張同花。不同的地方在於，A❤️ 剛好拿走了對手正在聽花的那張牌。',
      '大盲拿兩張黑桃，LJ 打到這裡的 A❤️K❤️、A❤️8❤️、A❤️2❤️ 等等，合計約 2.86 組。換成 A❤️9♠️，整批都不見了。剩下像 Q❤️J❤️ 這樣的牌，就算轉牌 K❤️ 讓他先成花，大盲也還追得到。',
      '這時候還有七張紅心沒看見。逐張翻完，怎麼只有六張能贏？T❤️ 讓對手用 9❤️ 到 K❤️ 湊成同花順。拿到 A❤️ 多了追牌機會，同時也少碰到一些會跟你打大底池的聽牌。這一組改成直接推，比跟注少賺 0.23bb。'
    ],chart:chart('固定大盲的底牌，LJ 這一注裡還有多少組兩張紅心？',()=>[
      ['A♠️9♠️',heartsHeldByLJ(top)],['A❤️9♠️',heartsHeldByLJ('Ah9s')]
    ],'把兩手 A9 輪流放回同一張 K❤️ 轉牌，先看 T❤️，再試試看 8❤️。',null,' 組'),riverStudy:heartTurn},
    {title:'加到 9.75bb，真的能讓 QJ 棄牌嗎？',paragraphs:[
      '現在換你坐 LJ。你已經打了 4.75bb，大盲加到 9.75bb，你只要再跟 5bb。跟完的底池是 5.7 加兩份 9.75，一共 25.2bb。假如沒有後續下注，門檻才 19.84%。',
      '對上大盲所有加到這裡的牌，Q♠️J☘️ 還有 26.63% 權益。只看這個價格，連兩張沒紅心的高牌都有理由考慮跟。換成 Q❤️J❤️，權益直接超過一半。',
      '大盲想讓 QJ 棄牌，還得考慮對方拿這個價錢能看到多少張牌。把那 26.63% 全拿到手要打到河牌，跟完又沒有保證能免費看河牌。單靠攤牌門檻，還不能判定 LJ 一定要跟或蓋。'
    ],chart:chart('大盲加到 9.75bb，這次換算 LJ 對整段加注範圍的權益',()=>[
      ['Q♠️J☘️','QsJc'],['Q❤️J❤️','QhJh'],['T♠️T☘️',tens]
    ].map(([label,h])=>[label,percent(replyEquity(bb,h).actions.find(a=>a.code==='R9.75').equity)]),
    '只算加到 9.75bb 的分支。大盲直接推時，價格和對手拿得到的牌都會換掉。')},
    {title:'回到大盲，加注到底多賺多少？',paragraphs:[
      '把大盲跟注的 EV 當基準。A♠️9♠️ 加到 9.75bb 和直接推都多賺 0.30bb 左右。對這手牌，抓到要加注的理由，比精準分配兩個尺寸重要。',
      '換成 9♠️7♠️，加到 9.75bb 反而少賺 1.13bb，直接推則少賺 1.62bb。像剛才的 Q♠️J☘️，有機會翻到一張 Q 再跟注。對手拿超對繼續打，也正好可以向他拿價值。',
      '別把這個結論記成「拿到一對 9 就要加注」。換成 9♠️8♠️，加到 9.75bb 和跟注只差約 0.004bb。這種差距可能落在收斂誤差裡，即使看到很高的加注比例，也很難說跟注犯了大錯。'
    ],chart:chart('大盲改用這兩個尺寸，相較跟注多賺幾個大盲？',()=>[['A9',top],['97',two]].flatMap(([name,h])=>[
      [name+' 加到 9.75',margin(bb,h,'R9.75','C')],[name+' 全下',margin(bb,h,'RAI','C')]
    ]),'正數代表加注較好，負數代表跟注較好。過牌之前放進去的籌碼，兩條路都已經付過。',['raise','jam','raise','jam'],'bb')},
    {title:'籌碼加深，先把 99 找回來',paragraphs:[
      '回到翻前。30bb 面對 LJ 開到 2.1bb，大盲沒有一組 99 平跟。所以在 973 上，大盲最強的暗三條只能從 77 找。六組 77 裡只有約 0.68 組平跟，公共牌再拿走一張 7，只剩約 0.34 組。',
      '到 35bb，LJ 開到 2.2bb。大盲還是沒有一組 99 平跟，77 卻帶進來四組半。看到一張 7，可以剩下約 2.25 組暗三條。35bb 這兩個位置的翻牌報表未提供，只能比較兩家翻前拿什麼牌走到這裡。',
      '到了 40bb，LJ 開到 2.3bb，99 平跟還不到半組。60bb 和 100bb 同樣開到 2.3bb，大盲卻已經帶了五組多的 99。翻到一張 9，大約還有 2.7 到 2.8 組頂暗三條。這次 77 也都會平跟。',
      '大盲在深碼多了這些能打大底池的牌，LJ 還會拿一樣多的高張打 80% 底池嗎？下次拿 A9 面對大注，先把這一步想清楚，才能判斷還有多少牌值得讓它們棄牌。這裡只驗證到翻前的變化，沒有把 30bb 的加注率套到深碼。'
    ],chart:chart('大盲面對 LJ 開池，六組 99 有多少組平跟？',()=>blindDepths.map(d=>
      [d+'bb',handCombos(blindAt(d),'99','C')]),
    '這張圖在翻牌發出前計數。只移掉公共牌的一張 9，能組出 99 的方式從六組變三組，圖上還要再除以二。','call',' 組',2)}
  ],
  transfer:'如果對手的大注裡幾乎沒有 QJ、KT 這類沒中的牌，主要是超對，你會先重新檢查哪一手的加注？',
  resolution:'先看 A9。能讓高牌棄牌的組合變少了，還願意跟你打大底池的超對又領先你。97 對超對正在領先，如果對方還特別愛跟加注，這手慢打的理由反而值得重新評估。',
  rule:'遇到大注，先把對方的牌分成「加注想讓對手棄牌」和「跟注還想留著」兩群。換一張踢腳，兩群牌對你的價值就可能反過來。'
});

export const middleDeepBasics=[overpair,trap];
