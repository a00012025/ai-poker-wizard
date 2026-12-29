import {gap,handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {rankDraws} from '../../postcombo.js';
import {showdown} from './deep-family.js';
import {middleLesson,versusBlind} from './middle-short-study.js';
import {boards} from './small-depth-study.js';
import {caller,count,equity,firstBets,flow,opening,portion,range} from './short-report-study.js';

const seven=(d,s)=>versusBlind(d,s,'gap2');
const [early,lj,hj]=['UTG+1','LJ','HJ'].map(s=>seven(40,s));
const [lj60,hj60]=['LJ','HJ'].map(s=>seven(60,s));
const sameLow=[early,lj,hj,lj60,hj60];
const deeper=[early,lj,hj].map(m=>seven(100,m.opener));
const lowRows=read=>sameLow.map(m=>[m.depth+'bb '+m.opener,read(m,boards(m)[0])]);
const hero='8s8c';
const turn={board:'Tc7h6d9h',seats:['BB','HJ'],hands:[[hero],['Jh8h','JsJc','AdAs','9d8d']],initial:'8d'};

export const middleEights=middleLesson('eights',hj,'88',{
  series:'middle-deep',also:[early,lj,lj60,hj60],extra:['c35-BB-HJ',...deeper.map(caller)],
  tags:['35bb','100bb','99','超對','卡順','再加注','領打'],
  focusByNode:{[opening(hj)]:'98s','c35-BB-HJ':'99',[caller(hj60)]:'99','c100-BB-UTG+1':'QQ','c100-BB-LJ':'JJ','c100-BB-HJ':'99'},
  title:'大盲的 99 不推了，為什麼在 763 上還是找不到它？',
  intro:'35bb，HJ 開到 2.2bb。你在大盲拿到 99，超過九成會直接推。換到 40bb，HJ 開到 2.3bb，99 已經完全不推了。',
  question:'現在假設大盲跟注，翻牌發 7❤️6🔷3☘️。大盲能拿到的最大超對是哪一手？',
  feedback:'最大的只有 88，而且六組裡面只跟進來一組多。先找翻前那些 99 去了哪裡，再看看好不容易跟進來的 88，遇到一張比自己大的公共牌會少贏多少。',
  sections:[
    {title:'99 多出來的籌碼，先用來做什麼？',paragraphs:[
      '35bb 時，99 有 92.8% 全下，其餘加到 8.8bb。來到 40bb，多了一個加到 14bb 的選項。現在 99 有 83% 加到 14bb，剩下 17% 加到 9.3bb。平跟還是零。',
      '加到 14bb 被跟的話，加上小盲和前注，底池是 29.5bb，各剩 26bb。只要再下一個不到滿池的注，就有機會把剩下的籌碼全部放進去。對方還是得在翻前決定，哪些兩張高牌願意再跟注 11.7bb 看翻牌。',
      '繼續往深看。60bb 的非全下尺寸是 10.3bb，被跟後還有兩個多底池可以打，99 開始大量平跟。100bb 幾乎六組都留在平跟範圍。這四桌連可選的尺寸也有變，不能把差別全歸在多了幾個大盲。'
    ],chart:chart('HJ 開池，六組 99 有幾組由大盲平跟？',()=>[35,40,60,100].map(d=>
      [d+'bb',handCombos('c'+d+'-BB-HJ','99','C')]),
    '35bb 的 HJ 對大盲有 K❤️7🔷3☘️ 這一張翻牌的解。後面要比較整組翻牌的平均，從有完整報表的 40bb 開始。','call',' 組',2)},
    {title:'只差一個點數，為什麼 88 可以跟？',paragraphs:[
      '回到 40bb。大盲面對 2.3bb，手上 99 如果選擇補 1.3bb，EV 有 2.412bb。看起來相當不錯，可是加到 14bb 有 2.625bb。選擇平跟，等於少賺了 0.213bb。',
      '換成 88，平跟和加到 14bb 都有 1.848bb，加到 9.3bb 也只多 0.001bb。這種小差距可能來自運算收斂和取位。實際分配是 18% 跟，63% 加到 9.3bb，19% 加到 14bb。',
      '所以看到一手牌平跟很賺，還得拿它跟同一手牌的其他選項比。回到剛才的 763，六組 88 乘上 18%，只剩 1.08 組超對。'
    ],chart:chart('40bb，加到 14bb 比其他選擇多賺多少？',()=>['99','88'].flatMap(hand=>
      [['平跟','C'],['加到 9.3','R9.3'],['全下','RAI']].map(([label,code])=>
        [hand+' 比'+label,gap(caller(hj),hand,'R14',code)])),
    '同一手牌各自比較。正數表示加到 14bb 比這個選項多賺，負數表示少賺。',null,'bb',2)},
    {title:'對手往前移，大盲反而有更多超對',paragraphs:[
      '固定 40bb，把開池位置移到 UTG+1。這次大盲的 99 有一半以上平跟，88 也跟了超過八成。翻出 763，超對從一組多變成八組多了。',
      '再試試看換碼量。60bb 面對 HJ，光 88 就有 5.424 組，99 有 4.08 組，連 TT 都有 0.396 組。三手加起來 9.9 組。你覺得多了這些領先 7 的口袋對，大盲會多常自己先下第一注？'
    ],chart:chart('7❤️6🔷3☘️，大盲的平跟範圍裡有幾組超對？',()=>lowRows((m,r)=>
      count(range(m,'BB',r.board),x=>rankDraws(r.board,x.hand).made==='超對')),
    '用每一手翻前平跟的頻率乘上合法組數。這裡還沒指定大盲拿哪兩張牌。',null,' 組')},
    {title:'超對多了八組，領打只多了 3%',paragraphs:[
      '面對 HJ，大盲從 40bb 的 17.70% 領打，增加到 60bb 的 20.94%。面對 LJ，超對也變多了，領打卻從 22.11% 降到 19.86%。',
      '回到 40bb，對 UTG+1 的時候超對最多，領打反而最少。別忘了，開池方手上也有超對。從 88 到 AA 都開進來，一共四十二組。對 UTG+1，這批牌占了他剩餘範圍的 15.27%。對 HJ，跟其他牌放在一起，只占 11.50%。',
      '再把 3☘️ 換成 T☘️，得到 T☘️7❤️6🔷。現在五桌都看不到大盲領打了。原本 HJ 在 763 只有約一組半的 54s 能翻到順子，這次有整整四組 98s。大盲自己的 88、99 也都被 T 超過去了。'
    ],chart:chart('同樣五桌，翻出 763，大盲多常先下注？',()=>lowRows((m,r)=>r.bet),
    '這裡看整段平跟範圍。還不能從這些比例判斷 88 本身會不會領打。','raise','%',2)},
    {title:'大盲真的拿到 88，翻出 T 有多糟？',paragraphs:[
      '把 8♠️8☘️ 翻開。40bb 對 HJ，從 763 換到 T76，對他全部開池範圍的攤牌權益從 66.57% 變成 61.30%。掉了 5% 以上，還能分到超過 60% 底池。',
      '一方面，T 確實讓 AT、KT 這些原本落後的牌趕上來。另一方面，HJ 的四組 98s 扣掉手上的兩張 8，只剩紅心和方塊。你自己還多了一個機會。只要來一張 9，88 就能做成順子。'
    ],chart:chart('8♠️8☘️ 對開池範圍，直接發到攤牌',()=>[early,hj,hj60].flatMap(m=>boards(m).map(r=>
      [m.depth+' '+m.opener+' '+r.label,equity(m,m.opener,r.board,hero)])),
    '移除公共牌和兩張 8，再按對手各手牌的翻前開池頻率加權。沒有假設誰會跟注或棄牌。')},
    {title:'對上更大的口袋對，反而多贏了',paragraphs:[
      '把 HJ 的 J♠️J☘️ 攤開。763 上拿 88，想靠下一張牌超車，只能等兩張 8。換到 T76，四張 9 也有用，權益從約 13% 增加到 26%。換成對手拿 A🔷A♠️ 也差不多。',
      '但如果對手拿的是 9🔷8🔷，原本接近五五波，這次他已經成順。轉牌再來一張 9，你也只能跟他排出同一條順子。'
    ],chart:chart('40bb，對手換一手牌，8♠️8☘️ 的攤牌權益怎麼變？',()=>[
      ['JJ','JsJc'],['AA','AdAs'],['98','9d8d']
    ].flatMap(([label,c])=>boards(hj).map(r=>[label+' '+r.label,showdown(r.board,hero,c)])),
    '每一對底牌都算完 990 種轉河牌。這次只換對手的牌，沒有改變你的花色。')},
    {title:'轉牌真的來 9❤️，河牌補到三條呢？',paragraphs:[
      '公共牌現在是 T☘️7❤️6🔷9❤️，大盲 88 已經有 T high 順。先發一張河牌 8🔷。桌上五張牌排成順子，AA 可以平分，JJ 卻能接出 J high 順，讓你整池都拿不到。',
      '再把 HJ 換成 J❤️8❤️。剛才覺得很好的一張 9，轉牌就已經讓他排出更大的順子。四十四張河牌裡，你沒有一張能獨贏，只剩另外三張 J 可以平分。',
      '下一次在 T76 拿 88，先分開想。遇到超對，多出來的四張 9 非常重要。遇到 98，這四張裡有一張在對手手上，剩下三張還得跟他分。遇到 J8，補到了順子反而可能把底池輸得更大。'
    ],chart:chart('轉牌發 9❤️ 之後，大盲這手順子能分到多少？',()=>turn.hands[1].map((c,i)=>
      ['對 '+['J8','JJ','AA','98'][i],showdown(turn.board,hero,c)]),
    '先讓河牌停在 8🔷，切換對手的 JJ 和 AA，再換成 J❤️8❤️ 找找看哪三張能平分。',null,'%',2),riverStudy:turn},
    {title:'100bb 連 QQ 都能平跟，這次誰先打？',paragraphs:[
      '回到 7❤️6🔷3☘️。100bb 對 UTG+1，現在連 QQ 都有 12.5% 平跟。從 88 算到 QQ，大盲合計有 22.59 組超對。對 LJ 只有 20.01 組，對 HJ 剩 16.26 組。',
      '超對最多的大盲，還是三桌裡領打最少的。反而是面對 LJ 最有趣。大盲領打 35.02%，過牌以後 LJ 會打 52.14%。看起來像是 LJ 打得比較多，對嗎？',
      '大盲過牌才輪到 LJ。每一百次發出 763，LJ 可以先打的約六十五次，再乘上 52.14%，剩下約三十四次。比大盲自己先打的次數還少一點。換回 T76，大盲三桌領打都不到 0.5%，連 QQ 也能平跟的那桌一樣。'
    ],chart:chart('100bb，每一百次翻出 763，兩家各有幾次先下注？',()=>deeper.flatMap(m=>{
      const {first,second}=flow(m,boards(m)[0]);
      return [['對 '+m.opener+' · 大盲',first],[m.opener+' · 開池方',second]];
    }),'先看同一桌的兩列。兩個數字加起來不到一百，剩下的就是兩邊都過牌。','raise',' 次',2)}
  ],
  transfer:'T76 上，對手拿著 JJ 和 AA 都領先你。為什麼這兩手看起來差不多，JJ 反而稍微難追一點？',
  resolution:'轉牌 9 讓你反超，若河牌剛好是 8，JJ 可以用 J 接到更大的順子，AA 只能平分。把 8 和 9 出現的順序交換也一樣。',
  rule:'先用翻前的其他選擇找出哪些口袋對真的平跟進來，再把你補中的那張公共牌也發給對手，看看他能不能接得更高。'
});

const tripSpots=['UTG+1','LJ','HJ'].map(s=>versusBlind(60,s,'pairLow'));
const [,paired]=tripSpots;
const pairKinds=(label,keep)=>boards(paired).map(r=>[r.label+' '+label,count(range(paired,'BB',r.board),keep)]);
function straightDraws(min){
  const [flop]=boards(paired);
  return ['BB','LJ'].map(s=>[s+(min===1?' 能補順':' 雙頭順'),portion(range(paired,s,flop.board),
    x=>rankDraws(flop.board,x.hand).next.length>=min)]);
}
const pairs=['9d9c','6d6c','AdAs'];
const onTurn=(c,h)=>({board:'8d8c7h'+c,seats:['BB','LJ'],hands:[[h],pairs],initial:'8s'});
const nine=onTurn('9h','6s5s'),six=onTurn('6h','Ts9s');
const shareAfter=t=>pairs.map((v,i)=>['對 '+['99','66','AA'][i],showdown(t.board,t.hands[0][0],v)]);

export const middleBoats=middleLesson('boats',paired,'65s',{
  series:'middle-deep',also:[tripSpots[0],tripSpots[2],versusBlind(40,'LJ','pairLow')],
  tags:['疊牌面','雙頭順','葫蘆','三條','領打','outs'],
  focusByNode:{[opening(paired)]:'99'},
  title:'887，T9 和 65 對 AA 權益相同，碰到 99 怎麼差了 23%？',
  lead:{board:'8d8c7h',hero:'BB'},
  intro:'60bb，LJ 開到 2.3bb，大盲跟。翻牌 8🔷8☘️7❤️。大盲差不多每三次就自己先打一次。把 7❤️ 換成 3❤️，兩張 8 都沒動，卻變成二十幾次才打一次。',
  question:'是因為大盲在 887 有更多 8 嗎？先想一手兩張翻牌都能拿到的 8♠️7♠️。再換成手裡沒有 8 的 6♠️5♠️，哪一手受影響比較大？',
  feedback:'一手從葫蘆變三條，另一手原本轉牌就有機會成順，現在得連著來兩張好牌。先看看兩家各有幾組牌受到影響。',
  sections:[
    {title:'等大盲過牌，兩次都能打六成左右',paragraphs:[
      'LJ 拿到下注機會時，887 打 59.89%，883 打 59.21%。如果你只看開池方的延續下注，可能會以為這兩張翻牌打起來很像。',
      '但是 887 大盲有 30.82% 先打，剩下約六十九次才輪到 LJ。在這六十九次裡面打六成，每一百次看到翻牌，最後只有約四十一次是 LJ 先打。',
      '換成 883，大盲有 95.74% 過牌。這回 LJ 在每一百次裡可以先打約五十七次。兩邊差了十幾次，原因出在大盲先做的決定。'
    ],chart:chart('每一百次發出同一張翻牌，第一注是誰下的？',()=>firstBets(paired),
    '大盲的兩列直接看領打。LJ 的兩列用大盲過牌率乘上 LJ 有機會行動時的下注頻率。','raise',' 次',2)},
    {title:'把三條、葫蘆和四條合起來數',paragraphs:[
      '回到 8🔷8☘️7❤️。大盲跟進來的 87o 還有五組，87s 只剩 8♠️7♠️ 這一組，翻前有 62.5% 平跟。再加上三組 77，一共約 8.63 組葫蘆。',
      '換成 8🔷8☘️3❤️。大盲翻前沒有跟 83o，只剩一組 83s 和三組 33 可以湊出葫蘆。可是，剛才那些 87 現在是三條了。只數三條，883 反而多了五組多。',
      '兩邊再加上剩下的那一組 88。三條以上的牌占大盲平跟範圍的 10.83% 和 10.76%。也就是說，雖然在 887 有更多牌能放心把底池造大，三條以上的總占比卻非常接近。'
    ],chart:chart('大盲各有多少組強牌？',()=>[
      ...pairKinds('三條',x=>x.category===3),...pairKinds('葫蘆',x=>x.category===6),...pairKinds('三條以上',x=>x.category>=3)
    ],'先扣掉公共牌，再把每組牌平跟進來的比例加總。最後兩列包含上面的三條和葫蘆。',null,' 組',2)},
    {title:'再找一批現在沒贏，下一張就能超車的牌',paragraphs:[
      '8 和 3 差了五個點數，沒辦法排在同一條順子裡。翻出 883，兩家拿任何兩張底牌，轉牌都還做不出順子。換成 887，大盲光是 T9o 和 65o 就可以拿到一大批雙頭順。',
      '把能補順的牌全部算進來。大盲有約九十組，LJ 只有二十一組左右。兩人的範圍大小不一樣，各自除回去，大盲占 14.72%，剛好是開池方的兩倍。',
      '有了這些牌，領打更容易找到有機會改善的半詐唬。現在即使打不過兩張高牌，對手棄牌可以直接贏，對手跟注也有機會補成大牌。這裡數的是候選組合，沒有假設九十組全部都打。'
    ],chart:chart('887 上，有多少牌轉牌能成順？',()=>[...straightDraws(1),...straightDraws(2)],
    '前兩列含只差一個點數的卡順。後兩列只算兩個點數都能補順的牌。',null,'%',2)},
    {title:'同樣雙頭順，碰到 99 一手還有四成，另一手剩一成多',paragraphs:[
      '大盲拿 T♠️9♠️，轉牌來 6 或 J 都可以。換成 6♠️5♠️，改等 4 或 9。兩手都有八張可能補順的牌，也都不可能追到同花。把 LJ 的 A🔷A♠️ 翻開，兩手對 AA 的攤牌權益剛好一樣。',
      '如果對手換成 9🔷9☘️ 呢？拿 T9 還有兩個點數能補順，來一張 T 也能反超。拿 65 的時候，對方先拿掉兩張 9，另外兩張 9 還會讓他的 99 做成葫蘆。',
      '再把對手換成 6🔷6☘️。這次 T9 也有一頭不能用了。可是 T 和 9 都比 6 大，兩個點數中對就有機會贏。即使少了半邊順子的機會，T9 對 66 仍然有接近四成四。'
    ],chart:chart('固定 887，換一手口袋對，大盲一路攤牌能分到多少？',()=>['AdAs','9d9c','6d6c'].flatMap(c=>
      [six,nine].map(({hands:[[h]]})=>[h[0]+h[2]+' 對 '+c[0]+c[2],showdown('8d8c7h',h,c)])),
    '兩手都拿黑桃，各自發完 990 種轉河牌，平分取一半。',null,'%',2)},
    {title:'轉牌 9❤️，拿 65 的人已經補到了',paragraphs:[
      '先讓 LJ 拿 AA。現在對手要靠剩下兩張 A 或兩張 8 翻成葫蘆。河牌四十四張，大盲有四十張可以獨贏。',
      '換成 99，已經是三張 9 帶兩張 8。你拿的順子再也追不回來。換成 66，轉牌還是你領先，但河牌再來一張 5，對手也能用手上的 6 接出同一條順子。',
      '所以估算自己能承受多大的下注，得先知道對方有多少 AA、多少 99。有八張牌能排出順子，不等於有八張牌能讓自己領先。'
    ],chart:chart('6♠️5♠️ 補到 9❤️，面對不同口袋對的攤牌權益',()=>shareAfter(nine),
    '下面先試 8♠️，再試 5🔷。換一手對手的牌，看獨贏、平分、輸掉各有幾張。',null,'%',2),riverStudy:nine},
    {title:'換成 T9，轉牌發 6❤️',paragraphs:[
      '這次換 66 拿到葫蘆。剛才讓 65 一張河牌都贏不了的 99，現在反過來，只剩三張河牌能獨贏。',
      '兩張 8 讓 99 做成三張 8 帶兩張 9。剩下那張 9❤️，則讓他做成三張 9 帶兩張 8。河牌還有哪三張能讓 99 分到半池？',
      '剩下三張 T 都能平分。桌上有 6、7、8、T，兩家各拿一張 9，都排得出 T high 順。先數會超車的牌，再數只能平分的牌，兩種都比直接把八張 outs 加進去準。'
    ],chart:chart('T♠️9♠️ 補到 6❤️，重新換回同樣三手口袋對',()=>shareAfter(six),
    '選 99，再點 T🔷。如果把同一張 T 發給對手拿 AA 的那局，就不會平分了。',null,'%',2),riverStudy:six},
    {title:'把疊牌面換成 66，還能這樣判斷嗎？',paragraphs:[
      '60bb 對 HJ，766 有 98、54 兩種很自然的雙頭順，J66 連一組轉牌可以成順的牌都沒有。領打也從約三成降到接近零。換成 UTG+1 開池，988 和 882 也有同樣的方向。',
      '再回到 LJ 開池，改成 40bb。這次是兩張紅心的翻牌，兩邊都多了同花聽牌。887 領打 26.81%，883 領打 3.38%，差距仍然很大。',
      '實戰看到低張疊牌面，除了誰有更多三條，可以再看剩下那張公共牌靠不靠近。靠近的時候，大盲往往同時多出一些能打很大的葫蘆，以及有機會補成順子的牌。再看對手的口袋對，你等的哪一頭比較乾淨？'
    ],chart:chart('60bb，大盲對三個開池位置各有多常領打？',()=>tripSpots.flatMap(m=>
      boards(m).map(r=>[m.opener+' '+r.label,r.bet])),
    '每個位置各取同一組疊牌面、同一種花色結構的兩張翻牌。這是三組配對觀察，不能把三成套到所有相鄰疊牌面。','raise')}
  ],
  transfer:'887 拿 T9，碰到 66，來一張 6 就一定比沒有補順好嗎？',
  resolution:'這張 6 讓對手成了葫蘆。反過來，來一張 9 雖然還沒有順子，卻能靠兩對先領先。判斷 outs 時，先把它放到兩個人的牌裡。',
  rule:'看到相連的低張疊牌面，先把兩家的葫蘆和順子聽牌組合各數一遍。真正輪到你拿聽牌，再扣掉會讓對方同時做成葫蘆的點數。'
});

const lowPairs=tripSpots.map(m=>({...m,role:'ip'}));
const [deuces]=lowPairs;
const deepPairs=lowPairs.map(m=>({...m,depth:100}));
const samePair=(label,read)=>boards(deuces).map(r=>[label+' '+r.label,read(r.board)]);
const acesUp='As2s',nines='9s9c';
const shared={board:'5h2d2cAh',seats:['UTG+1','BB'],hands:[[acesUp,nines],['5s5c','Kh2h','Ad9d']],initial:'2h'};
const aceEffect=(label,keep)=>samePair(label,b=>equity(deuces,'BB',b,nines,keep));

export const middleDeuces=middleLesson('deuces',deuces,'A2s',{
  series:'middle-deep',also:[...lowPairs.slice(1),...deepPairs],replayFrom:opening(deuces),
  tags:['三條','葫蘆','A high','口袋對','延續下注','低張疊牌面'],
  focusByNode:Object.fromEntries([
    ...lowPairs.map(m=>[caller(m),'A2o']),...deepPairs.flatMap(m=>[[caller(m),'AKo'],[opening(m),'99']])
  ]),
  title:'522 幾乎每一手都打，換成更有利的 A22，怎麼反而過牌了？',
  lead:{board:'5h2d2c',hero:'UTG+1',afterCheck:true},
  intro:'60bb，UTG+1 開到 2.3bb，大盲跟。翻牌 5❤️2🔷2☘️，大盲過牌。這裡開池方拿到三條的機會連百分之一都不到，下注卻幾乎是百分之百。',
  question:'把 5❤️ 換成 A❤️，你會覺得這張翻牌更適合哪一邊？再把自己手上的牌從 A🔷K❤️ 換成 9♠️9☘️，你的答案還一樣嗎？',
  feedback:'A 來的時候，開池方有很多牌受益，可是原本想向兩張高牌拿價值的口袋對，剛好輸給了其中一大批。先找出是哪一批。',
  sections:[
    {title:'A 來了，平均權益多了將近 5%',paragraphs:[
      '5❤️2🔷2☘️ 上，大盲幾乎都過牌。輪到 UTG+1，99.97% 延續下注。大部分打 40% 底池以內，另外約 15% 打得更大。',
      '換到 A❤️2🔷2☘️，開池方的平均權益從 60.09% 升到 64.74%，下注卻只剩 69.65%。超過 40% 底池的下注，連 1% 都不到。',
      '先別急著想哪一手要過牌。兩張翻牌上，兩個人最容易拿到三條的那張 2，翻前是怎麼進來的？'
    ],chart:chart('大盲過牌後，UTG+1 的範圍權益和延續下注頻率',()=>[
      ...boards(deuces).map(r=>[r.label+' 權益',r.eq]),...boards(deuces).map(r=>[r.label+' 下注',r.bet])
    ],'每一列都看開池方的整段範圍。不能把平均權益直接當成應該下注的比例。',[null,null,'raise','raise'], '%',2)},
    {title:'大盲有二十組三條，開池方連一組都湊不到',paragraphs:[
      'UTG+1 的翻前範圍裡，除了 22，帶一張 2 的只有 A2s，而且只開 20.5%。翻出 522，還能拿到 A♠️2♠️ 或 A❤️2❤️，兩組乘上 20.5%，合起來只有 0.41 組三條。',
      '到了 A22，A❤️ 在桌上，最後那組 A♠️2♠️ 已經是葫蘆。UTG+1 反而一組剛好三條的牌都沒有了。',
      '大盲這邊，兩張翻牌都有二十組三條。聽起來多很多，實際上他有接近六百組平跟的牌，每一百手只有三手多是三條。回到 522，開池方的小注大部分時間會碰到什麼？'
    ],chart:chart('只數三條，先把葫蘆和四條分開',()=>['UTG+1','BB'].flatMap(s=>
      samePair(s,b=>count(range(deuces,s,b),x=>x.category===3))),
    '522 的大盲有一組 52s 做成葫蘆。換成 A22，變成一組 A2s 做成葫蘆。',null,' 組',2)},
    {title:'如果是 HJ 開池，大盲有幾組 A2？',paragraphs:[
      '明明還有三張 A 和兩張 2，怎麼會只剩一組 A2 呢？另外五組全是不同花。面對 UTG+1，大盲的 A2o 平跟比棄牌少 0.038bb，十二組都棄牌了。',
      '同樣開到 2.3bb，對手換成 LJ，A2o 平跟比棄牌多 0.010bb。對 HJ 多 0.126bb。這兩個位置開池，大盲的 A2o 就都跟進來了。翻到 A22，原本少掉的五組葫蘆也都在。'
    ],chart:chart('固定兩張翻牌，三個位置開池，大盲各能拿到幾組 A2？',()=>boards(deuces).flatMap(r=>
      lowPairs.map(m=>[r.label+' 對 '+m.opener,count(range(m,'BB',r.board),x=>x.hand.startsWith('A2'))])),
    '只用各桌自己的翻前頻率扣掉同一組公共牌。LJ、HJ 兩桌沒有沿用 UTG+1 的翻牌策略。',null,' 組')},
    {title:'把開池方的牌一手一手換回來',paragraphs:[
      '回到 UTG+1。先拿 A♠️2♠️，從三條變成葫蘆。再拿 A🔷K❤️，原本只能靠桌上的一對 2 加 A high 比踢腳，現在有了頂對，對大盲平跟範圍的權益一下子多了將近 27%。',
      '換成 9♠️9☘️，情況完全不同。522 上有約 79%，換成 A22 只剩 68%。看起來有意思的是，兩張翻牌上，大盲那些 KQ、KJ、QT，照樣都可能中一對反超你。',
      '那 99 少掉的 11%，究竟是被什麼牌拿走的？'
    ],chart:chart('指定一組花色，發到底，開池方可以分到多少？',()=>[['A2',acesUp],['AK','AdKh'],['99',nines]].flatMap(([h,c])=>
      samePair(h,b=>equity(deuces,'BB',b,c))),
    '拿掉公共牌與自己的牌，用大盲翻前平跟的頻率加權，沒有再篩選大盲會跟哪一注。',null,'%',2)},
    {title:'把大盲手上所有的 A 先拿掉',paragraphs:[
      '只留下沒有 A 的牌，再算一次 99。這次在 A22 上反而多贏一點。剛才從 79% 掉到 68% 的落差，已經整個不見了。',
      '改成只看大盲有 A 的牌。522 上，99 還有約 77%。換成 A22，剩下約 8%。像 A🔷9🔷，剛才大部分時候贏不了你，現在你能靠一張牌超車的 9，還有一張偏偏就在他手上。',
      '所以在 522 考慮用口袋對打小注，可以問對手有多少 A high 願意跟，還有哪些帶兩張高牌的組合可能棄牌。到了 A22，原本那批 A high 全都超車了。想向更弱的牌拿價值，得另外找對象。'
    ],chart:chart('9♠️9☘️ 分開對兩群牌，差別出現在哪裡？',()=>[
      ...aceEffect('沒有 A',x=>!x.hand.includes('A')),...aceEffect('有 A',x=>x.hand.includes('A'))
    ],'兩群各自加權到百分之百。這裡分析攤牌權益，報表沒有單列 99 的實際下注頻率。',null,'%',2)},
    {title:'把兩張翻牌接成同一張轉牌',paragraphs:[
      '從 522 開始，轉牌來 A。或者從 A22 開始，轉牌來 5。現在公共牌都是 5❤️2🔷2☘️A❤️。你拿 A♠️2♠️ 有葫蘆，對手拿 5♠️5☘️ 也有。你還有幾張能贏？',
      '三張。剩下兩張 A 能排成三張 A 帶兩張 2，最後一張 2 能湊成四條。對手換成 K❤️2❤️，河牌即使補到紅心同花或一張 K 做出葫蘆，都贏不了你。',
      '再把自己換成 9♠️9☘️，對方換成 A🔷9🔷。看到這張轉牌以後，剩下四十四張裡，只有 9❤️ 可以救你。'
    ],chart:chart('先回到兩張翻牌，還有兩張牌要發的時候',()=>[
      ...samePair('A2 對 55',b=>showdown(b,acesUp,'5s5c')),
      ...samePair('99 對 55',b=>showdown(b,nines,'5s5c')),
      ...samePair('99 對 A9',b=>showdown(b,nines,'Ad9d'))
    ],'從兩張翻牌出發的權益差很多。下方已經發到同一張轉牌，固定兩家底牌後，剩下能贏的河牌就一樣了。',null,'%',2),riverStudy:shared},
    {title:'換成 33、77，開池方也少打嗎？',paragraphs:[
      'LJ 開池，332 換成 A33，下注從幾乎每次降到約四分之三。HJ 開池，772 換成 A77，也從六成左右降到不到一半。',
      '但 HJ 這桌還有一處不同。A77 上大盲有 12.33% 領打，772 上只有 2.21%。也就是說，除了輪到 HJ 時比較常過牌，他連拿到第一個下注機會的次數都變少了。',
      '下次遇到 A 加一個低疊牌面，可以先找剛才那些小注最希望誰跟。如果原本比自己差的牌，現在已經變成頂對，就算整個開池範圍更強，也有理由讓一部分中間的牌 check back。'
    ],chart:chart('60bb，固定同一個疊牌面，旁邊換成 A',()=>lowPairs.flatMap(m=>
      boards(m).sort((a,b)=>a.label.startsWith('A')-b.label.startsWith('A')).map(r=>[m.opener+' '+r.label,r.bet])),
    '三組都只看大盲過牌後，開池方延續下注的比例。不同位置用的是不同疊牌面。','raise')},
    {title:'同一張 A22，100bb 的 99 還有差不多的權益',paragraphs:[
      '最後固定在 A❤️2🔷2☘️，從 60bb 加深到 100bb。UTG+1 手上還是 9♠️9☘️，對大盲平跟範圍的攤牌權益從 68.01% 變成 67.94%。只看這一手，好像沒什麼要調整的。',
      '但是整個開池範圍，從將近七成下注變成只有三成多。底池同樣 6.1bb，雙方剩下的籌碼從約九個半底池加深到十六個。大盲也有更多好踢腳的 A。只扣掉公共牌，AK 和 AQ 加起來從約七組增加到十四組多。',
      '想像你拿 AJ 打一注。對手跟了，後面還有兩條街。他會不會把更好的 A 留在翻前平跟的範圍裡？這會影響你還要不要繼續下注，向較弱牌拿價值。這些變化同時發生，不能把下注少掉的 30% 以上都算在 AK、AQ 身上。'
    ],chart:chart('A22，三個位置的延續下注頻率和 UTG+1 的 99 權益',()=>[
      ...[deuces,...deepPairs].map(m=>[m.depth+' '+m.opener+' 下注',boards(m)[1].bet]),
      ...[deuces,deepPairs[0]].map(m=>[m.depth+'bb 99 權益',equity(m,'BB',boards(m)[1].board,nines)])
    ],'前四列看整段範圍的下注，最後兩列只看 99 的攤牌權益。100bb 對 UTG+1，連 AKo 都有 46% 平跟。',['raise','raise','raise','raise',null,null],'%',2)}
  ],
  transfer:'如果你看到的是 A22，有什麼理由先確認對方是面對哪個位置開池？',
  resolution:'大盲拿 A2o，對 UTG+1 時全部棄牌，對 HJ 卻全部平跟。同樣 A22，大盲光是不同花 A2 做成的葫蘆就能相差五組。',
  rule:'先看 A 讓誰的範圍整體變強，再回到自己這手牌。原本願意跟小注的牌，現在還有幾手輸給你？'
});
