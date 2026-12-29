import {handCombos} from '../../frequency.js';
import {chart} from '../../lesson-chart.js';
import {versus} from '../core/defence-ranges.js';
import {showdown} from './deep-family.js';
import {middleLesson,versusBlind} from './middle-short-study.js';
import {boards} from './small-depth-study.js';
import {caller,count,equity,firstBets,flow,larger,opening,portion,range,round} from './short-report-study.js';

const hundred=(s,f,r='ip')=>versusBlind(100,s,f,r);
const seats=['UTG+1','LJ','HJ'];
const kings=seats.map(s=>hundred(s,'gap1'));
const [early]=kings;
const answer=m=>'br-'+caller(m)+'-R11.5';
const ak='AsKd',kq='QsKd';
const compareK=read=>[['AK',ak],['KQ',kq]].map(([label,h])=>read(label,h));
const kickerTurn=c=>({board:'KhJdTc'+c,seats:['BB','UTG+1'],hands:[[ak,kq],['AhKs','AhQc']],initial:'Kc'});
const queen=kickerTurn('Qh'),ace=kickerTurn('Ad');
const kickers=t=>compareK((label,h)=>t.hands[1].map((v,i)=>
  [label+' 對 '+(i?'AQ':'AK'),showdown(t.board,h,v)])).flat();

export const middleBroadway=middleLesson('broadway',early,'AKo',{
  series:'middle-deep',also:kings.slice(1),extra:kings.map(answer),
  tags:['AKo','頂對','踢腳','最大順','平跟','3bet','阻擋'],
  focusByNode:Object.fromEntries(kings.flatMap(m=>[[opening(m),'AQo'],[answer(m),'AQo']])),
  title:'100bb 大盲拿 AK 平跟，翻到 KJT，踢腳越大越好嗎？',
  lead:{board:'KhJdTc',hero:'BB'},holding:'AsKd',
  intro:'UTG+1 開到 2.3bb，大盲拿 A♠️K🔷，有將近一半的機會只跟。翻出 K❤️J🔷T☘️，頂對頂踢腳，還有四張 Q 可以補到最大順。',
  question:'假如換成 Q♠️K🔷，遇到 AK 當然難打。可是把對手的牌蓋回去，面對整個開池範圍，你覺得哪一手能分到比較多底池？',
  feedback:'兩手只差不到 1%。先回到翻前看一次，為什麼這桌大盲會留下這麼多 AK，再找出 KQ 究竟在哪幾種情況把差距追回來。',
  sections:[
    {title:'同樣開到 2.3bb，換一個位置，AK 就全去加注了',paragraphs:[
      '100bb 面對 UTG+1，大盲的 AKo 有 46% 平跟，54% 加到 11.5bb。兩個選擇的 EV 都在 2.355bb 左右。換成 LJ 開池，平跟還有 26%。換成 HJ，十二組全都加到 11.5bb。',
      '同花的 AK 呢？三桌都直接加到 11.5bb。對 UTG+1，AKs 加注比平跟多賺 0.131bb。拿到 AKo，這個差距才縮小到幾乎看不見。'
    ],chart:chart('十二組 AKo 有幾組會在大盲平跟？',()=>kings.map(m=>
      ['對 '+m.opener,handCombos(caller(m),'AKo','C')]),
    '這三個位置都開到 2.3bb，只有大盲還沒行動。平跟就能關閉翻前行動。','call',' 組')},
    {title:'用 AK 加注，最希望哪一手牌多跟一點？',paragraphs:[
      '先挑 AQo。你拿了一張 A，對方十二組 AQo 還有九組。UTG+1 面對 11.5bb，只有 14% 跟注。九組乘以 14%，剩下 1.26 組會跟你進翻牌。',
      '同樣是再補 9.2bb，換成 HJ 開池，AQo 有 76.5% 跟，另外 23.5% 加到 24bb，一組都不棄牌。光是平跟進來的 AQo，就有約 6.88 組。翻到一張 A，這是 AK 最希望在 24.5bb 的底池裡見到的對手之一。',
      '再把開池方所有會平跟這次加注的牌放回來。扣掉 AKo 的阻擋，對 UTG+1 約有 54% 的攤牌權益，對 HJ 約有 57%。願意拿較弱的 A 再跟注一筆的對手變多了，這是加注更有吸引力的一個原因。'
    ],chart:chart('大盲拿 AKo 加到 11.5bb，對方會拿幾組 AQo 跟注？',()=>kings.map(m=>{
      const call=versus(answer(m),'AKo','C');
      return [m.opener,round(call.kept.find(x=>x.name==='AQo').w)];
    }),'按各桌走到這一步的組數和跟注頻率估計，扣掉大盲的一張 A。跟注、棄牌和再加注分開計算。','call',' 組',2)},
    {title:'回到大盲只跟，KJT 兩家都有順子',paragraphs:[
      '大盲選擇平跟，底池 6.1bb。先不指定你手上的兩張牌。K❤️J🔷T☘️ 上，UTG+1 有十六組 AQ，還有四組 Q9s。大盲的順子有 28.72 組，數量更多，怎麼反而是開池方占優？',
      '因為 UTG+1 開池比較緊，拿掉公共牌後只剩兩百一十組左右，大盲還有六百多組。對手每十手就有將近一手順子。大盲只占約二十分之一。',
      '現在把 K❤️ 換成 8❤️。翻牌 J🔷T☘️8❤️，AQ 還差一張 K。能做成順子的變成 Q9 和 97。UTG+1 開了四組 Q9s，97s 只有 7% 開池，合計 4.28 組。大盲還是有接近二十九組。'
    ],chart:chart('開池和跟注的牌各自有多少比例翻到順子？',()=>boards(early).flatMap(r=>['UTG+1','BB'].map(s=>
      [r.label+' '+s,portion(range(early,s,r.board),x=>x.category===4)])),
    '先用各自的翻前範圍扣掉公共牌。大盲從 KJT 到 JT8 的順子只多了 0.26 組，變化最大的是開池方。',null,'%',2)},
    {title:'開池方打大注的那一半，去哪裡了？',paragraphs:[
      'KJT 上大盲幾乎都過牌，UTG+1 幾乎都下注。約 47% 打 40% 底池以內，約 53% 打得更大。JT8 上，大盲還是約 99% 過牌，輪到 UTG+1，小注也還在 48% 左右。',
      '少掉的幾乎全是大注。現在開池方的 AA、KK、QQ 雖然都是超對，想靠大注讓一對 J 跟注，就得多考慮大盲拿哪些順子和強聽牌來加注。'
    ],chart:chart('大盲過牌後，UTG+1 的下注和超過 40% 底池的下注',()=>[
      ...boards(early).map(r=>[r.label+' 下注',r.bet]),...boards(early).map(r=>[r.label+' 超過四成',larger(r)])
    ],'兩組的分母都包含過牌。這裡看到的是整個開池範圍的調整，還沒有指定拿 AK 的人怎麼打。','raise')},
    {title:'頂對的踢腳差了一級，為什麼權益還這麼接近？',paragraphs:[
      '現在把大盲的底牌翻開。A♠️K🔷 和 Q♠️K🔷 都在對 UTG+1 的平跟範圍裡。KJT 上，一手有 68.67%，另一手有 68.94%，幾乎打平。',
      '對方最強的 AQ，兩手其實都擋掉四組，原本十六組各剩十二組。KQ 上的 Q♠️，還順便拿掉了一組 Q♠️9♠️。但是 AK 也有自己的好處。KJT 桌上一張 K，你再拿一張 K 和一張 A，對手剩六組 AK。換成 KQ，他就有八組 AK 可以靠踢腳壓著你打。'
    ],chart:chart('大盲拿這一組花色，對 UTG+1 開池範圍的攤牌權益',()=>boards(early).flatMap(r=>
      compareK((label,h)=>[r.label+' '+label,equity(early,early.opener,r.board,h)])),
    '每一組對手底牌都算完 990 種轉河牌，再按翻前開池頻率加權。JT8 上兩手都還沒成對。')},
    {title:'如果對手已經有三條，A 踢腳還值多少？',paragraphs:[
      '對方拿 J♠️J☘️。現在不管 A 踢腳還是 Q 踢腳，一對 K 都在後面。KQ 可以等 A 或 9 接出順子，AK 卻只等一張 Q。拿 KQ 幾乎多了 12%。',
      '換成對手拿 A❤️A☘️，雖然兩張 A 都被拿走，KQ 還能靠四張 9 成順。輪到對方也有 AK，大小踢腳的差別才很明顯。AK 保證平分，KQ 卻只剩約 28%。'
    ],chart:chart('KJT，讓對手分別拿 AA、JJ 和 AK',()=>['AhAc','JsJc','AhKs'].flatMap(c=>
      compareK((label,h)=>[label+' 對 '+c[0]+c[2],showdown('KhJdTc',h,c)])),
    '這張彩虹面上，最後一組對手的 AK 和大盲的 AK 都是不同花，沒有一邊可以靠連發同花獨贏。')},
    {title:'拿 KQ，轉牌多中一張 Q',paragraphs:[
      '轉牌發 Q❤️。你拿 KQ，現在是頂兩對。可是對手拿 AK 或 AQ，已經有 A 到 T 的順子。以對面拿 A❤️K♠️ 來說，你只剩兩張 Q 和一張 K 補成葫蘆可以獨贏，三張 A 可以平分。',
      '如果大盲原本拿的是 AK，Q❤️ 讓你補到最大順。對手拿剛才那兩手牌，也各有一張 A。這次你四十四張河牌都不會輸，卻也沒有一張能獨贏。'
    ],chart:chart('轉牌 Q❤️，大盲的 AK 和 KQ 各能分到多少？',()=>kickers(queen),
    '選大盲 KQ、對手 AK，試試 K☘️ 和 A☘️。再把大盲切回 AK，看河牌還能不能改變結果。',null,'%',1),riverStudy:queen},
    {title:'換一張 A，輪到拿 AK 的人中頂兩對',paragraphs:[
      '這次轉牌是 A🔷。大盲的 AK 中了頂兩對，對手的 AQ 卻有順子。剛才 KQ 碰到 AK 只能分到一成左右，現在 AK 碰到 AQ 也只剩一成左右。',
      '反過來，手上拿 Q 的人已經做成最大順。KQ 對 AK，四十四張河牌能獨贏三十八張。對手如果也有一張 Q，則又變成全部平分。',
      '實戰拿一對 K，先問對手有多少 K 是你可以靠踢腳贏的。再看看碰到兩對、三條時，自己的踢腳能接哪一頭順子。最後再想一次，中兩對的那張牌，會不會剛好把對手需要的順子也一起補上？'
    ],chart:chart('轉牌改成 A🔷，兩家其他條件全部保留',()=>kickers(ace),
    '同樣試 K☘️ 和 Q🔷。注意哪些牌能換成自己獨贏，哪些只能讓公共牌也排出順子。',null,'%',2),riverStudy:ace}
  ],
  transfer:'換成 HJ 開池，大盲拿 AKo 在 KJT 中頂對頂踢腳，還能沿用上面的比較嗎？',
  resolution:'先看底池。100bb 對 HJ 的 AKo 全部加到 11.5bb，HJ 跟注的話，會進入 3bet 底池。開池方多了很多 AQo 跟進來，他的範圍和上面完全不同。',
  rule:'先把翻前會加注的牌拿走。再比較頂對踢腳時，把能壓住的同一對，和落後時可以靠踢腳追順的情況分開看。'
});

const monotones=seats.map(s=>hundred(s,'mono','oop'));
const [,red]=monotones;
const flush=x=>x.category===5;
const kingEight='Kh8h';
const fourth={board:'Ah9h7h4h',seats:['BB','LJ'],hands:[[kingEight,'Kh8s','Ks8h'],['6h5h','QhJh']],initial:'3h'};
const redEquity=(board,h,keep)=>equity(red,'LJ',board,h,keep);

export const middleHeartBlock=middleLesson('heartblock',red,'K8s',{
  series:'middle-deep',also:[monotones[0],monotones[2]],
  tags:['同花面','最大同花','阻擋','同花順','領打','底池賠率'],
  focusByNode:{[opening(red)]:'65s',[opening(monotones[0])]:'AQs',[opening(monotones[2])]:'AQs'},
  title:'K❤️8❤️ 翻到同花，對手也有同花的時候，還能贏幾成？',
  lead:{board:'Ah9h7h',hero:'BB'},holding:'Kh8h',
  intro:'100bb，LJ 開到 2.3bb，你在大盲拿 K❤️8❤️ 跟。翻牌 A❤️9❤️7❤️，你有最大同花。現在把 A❤️ 換成 4❤️，桌上還是三張紅心。',
  question:'換成 9❤️7❤️4❤️，LJ 開池的牌全部算進來，你還有 93% 以上的權益。如果只留下他翻到同花的那幾手牌呢？',
  feedback:'只剩大約三成二。先別急著拿這個數字決定跟不跟。一步一步把 A❤️ 放回對手可能拿到的牌裡，就能看到這個差距是從哪裡來的。',
  sections:[
    {title:'換掉一張 A，哪一邊更常先下注？',paragraphs:[
      'A❤️9❤️7❤️ 上，大盲有 7.34% 領打。輪到 LJ，約 39% 會下注。每一百次發出同一張翻牌，大約七次大盲先打，三十六次開池方先打，剩下五十七次兩邊都過牌。',
      '換到 9❤️7❤️4❤️，大盲幾乎都過牌，LJ 大約六十二次先打。兩家還沒指定底牌，為什麼少了一張原本有利於開池方的 A，他反而多打了這麼多次？'
    ],chart:chart('每一百次翻出這張牌，兩邊各有幾次先下注？',()=>firstBets(red),
    '第二個人先打的次數，已經扣掉大盲領打、沒有輪到他的情況。','raise',' 次')},
    {title:'大盲少了兩組同花，開池方反而多了九組',paragraphs:[
      '先數 LJ。A❤️ 在公共牌上，沒有人可以拿 A❤️K❤️、A❤️Q❤️ 這些牌。LJ 也沒有拿 K❤️4❤️、Q❤️4❤️ 這些不帶 A 的紅心 4 開池。',
      '把 A❤️ 拿走，放入 4❤️。原來的同花一組都不用扣，反而可以多拿 A❤️ 配 K、Q、J、T、8、6、5、3、2，一共九組。每一組都能贏過 K❤️8❤️。',
      '大盲的情況不同。他平跟進來的 K❤️4❤️、Q❤️4❤️、J❤️4❤️，連同其他帶紅心 4 的同花，一共約 8.55 組。公共牌拿走這些牌，能補回來的 A high 同花卻只有約 6.35 組。像 A❤️K❤️，翻前在大盲就加注了。'
    ],chart:chart('把兩家底牌都蓋回去，各自能翻到幾組同花？',()=>boards(red).flatMap(r=>['BB','LJ'].map(s=>
      [r.label+' '+s,count(range(red,s,r.board),flush)])),
    '兩張翻牌上，大盲的同花組數都比較多。除回各自的範圍，974 上反而是 LJ 的 7.04% 高過大盲的 5.99%。',null,' 組',2)},
    {title:'A97 上，K8 只有一張紅心，想要哪一張？',paragraphs:[
      '先把 A❤️ 放回桌上。大盲拿 K♠️8☘️，沒中對，也沒有紅心。對著 LJ 整段開池範圍，一路發到攤牌只能分到約 20% 底池。',
      '把 8 換成紅心，權益已經多了一倍。如果換成 K 是紅心，又可以從四成出頭增加到接近五成。理由很簡單，下一張再來紅心的時候，K❤️ 可以排出最大的同花，8❤️ 卻要擔心對方也有一張更大的紅心。'
    ],chart:chart('A❤️9❤️7❤️，同樣是 K8，換一個花色能差多少？',()=>[
      ['K❤️8♠️','Kh8s'],['K♠️8❤️','Ks8h'],['K♠️8☘️','Ks8c'],['K❤️8❤️',kingEight]
    ].map(([label,h])=>[label,redEquity(boards(red)[0].board,h)]),
    '每次都先把大盲這兩張牌從 LJ 的開池範圍扣掉，再按翻前組合數加權。')},
    {title:'把對手縮小到已經成花的牌',paragraphs:[
      '改成大盲拿 K❤️8❤️。A97 上，LJ 原本帶 K❤️ 或 8❤️ 的同花都被你拿掉了。最後只剩 QJ、QT、JT 和 65 這四手紅心。前三手都有開池，65s 只開 35%，合計 3.35 組。',
      '到了 974，剛才多出來的九組 A high 同花裡，A❤️K❤️ 和 A❤️8❤️ 也給你擋掉了。剩下七組，加上原來的 3.35 組，總共 10.35 組。你領先的只占 3.35 除以 10.35，約三成二。',
      '還沒挑對手底牌時，K❤️8❤️ 對 974 上的整段開池範圍有 93.14%。只留下對方已經有同花的牌，發完所有轉河牌就只剩 32.36%。'
    ],chart:chart('只對 LJ 已經翻到的同花，大盲分到多少？',()=>[
      [kingEight,'兩張紅心'],['Kh8s','只有 K❤️'],['Ks8h','只有 8❤️']
    ].flatMap(([h,name])=>boards(red).map(r=>[r.label+' '+name,redEquity(r.board,h,flush)])),
    '同樣是三張紅心，這次只跟手裡還有兩張紅心的對手算權益。這群牌沒有包含暗三條，也沒有假設對方拿哪些牌下注。',null,'%',2)},
    {title:'A97 已經有最大同花，為什麼是 99.99%？',paragraphs:[
      '回到 A❤️9❤️7❤️。大盲拿 K❤️8❤️，面對那 3.35 組紅心，發到底居然沒有百分之百。這次差的那一點，跟 solver 的收斂誤差沒有關係。',
      '把 LJ 的 6❤️5❤️ 翻開。只要轉河牌剛好是 4❤️ 和 3❤️，LJ 就會排出 3 到 7 的同花順。順序不用管，九百九十種轉河牌裡剛好一種。',
      '如果一開始就在 9❤️7❤️4❤️，已經有了 4❤️。接下來兩張只要其中一張是 3❤️ 就夠了。任選另一張搭配，這次有四十四種會輸。'
    ],chart:chart('K❤️8❤️ 對兩手較小的同花，各有多少攤牌權益？',()=>boards(red).flatMap(r=>
      [['QJ','QhJh'],['65','6h5h']].map(([label,v])=>[r.label+' 對 '+label,showdown(r.board,kingEight,v)])),
    '65s 翻前只開 35%，還要再乘上它在 3.35 組裡所占的比重。A97 上，整群同花只有這一手能贏你。',null,'%',2)},
    {title:'同樣拿最大同花，少一張 8❤️ 會怎樣？',paragraphs:[
      'A❤️9❤️7❤️ 再來 4❤️。這次大盲拿 K❤️8♠️ 也有最大同花。對手的 6❤️5❤️，除了用 3❤️ 湊出七高同花順，現在還能用 8❤️ 湊出更大的九高同花順。',
      '把大盲換成 K♠️8❤️。看起來手上的同花變小了，可是對上 6❤️5❤️，河牌反而少輸一張。換成對手拿 Q❤️J❤️，只有 8❤️ 的那一手不管河牌發什麼都贏不了。'
    ],chart:chart('轉牌 4❤️，大盲三手 K8 面對 6❤️5❤️',()=>fourth.hands[0].map((h,i)=>
      [['K❤️8❤️','K❤️8♠️','K♠️8❤️'][i],showdown(fourth.board,h,'6h5h')]),
    '先試 3❤️，再把大盲換成 K❤️8♠️，找到剛剛還在你手上的 8❤️。',null,'%',1),riverStudy:fourth},
    {title:'另兩個位置，翻到 A high 同花面也會多領打嗎？',paragraphs:[
      '對 UTG+1，從 J85 換到 AJ8，三張都是紅心。開池方能拿到同花的比例從 6.54% 變成 3.47%。這次大盲的領打從幾乎沒有來到一成左右。',
      '對 HJ，把 K82 換成 AK8，開池方的同花也從 6.43% 變成 4%。大盲雖然多領打了一點，仍然只有 1.27%。少掉一批最大的同花，不能直接推成大盲就要常常先打。'
    ],chart:chart('100bb，三組紅心翻牌，大盲各有多常領打？',()=>monotones.flatMap(m=>
      boards(m).map(r=>[m.opener+' '+r.label,r.bet])),
    '每一桌各自換掉一張 A。三桌保留的另外兩張牌也不同，不能拿這六個數字單獨衡量位置的影響。','raise')},
    {title:'真的面對一個滿池下注，剛才的三成二能用嗎？',paragraphs:[
      '做一個簡化。974 三紅心，假設對手打滿池，跟完就直接攤牌。你跟注一份，爭取最後的三份，門檻是三分之一。假如對方只有剛才那群同花，而且每一組下注的機會都相同，32.36% 還差一點點。',
      '現在只把對手下注的牌分出 5% 給 9♠️9☘️。你對這手暗三條有 65.56%，兩群加權後變成 34.02%，已經跨過門檻。連詐唬都還沒加進來。',
      '回到 100bb 的實戰，跟一注也沒有保證可以看完兩張牌。看到對手願意把底池造大，除了他有幾組 A high 同花，你還得問暗三條、較小的同花、只有 A❤️ 的聽牌，各有多少會用這個尺寸。'
    ],chart:chart('K❤️8❤️ 對三種假設的下注範圍，直接攤牌能拿幾成？',()=>{
      const b=boards(red)[1].board,vsFlush=redEquity(b,kingEight,flush),vsSet=showdown(b,kingEight,'9s9c');
      return [['只打同花',vsFlush],['包含 5% 暗三條',round(.95*vsFlush+.05*vsSet)],['只打 99',vsSet]];
    },'滿池和 5% 是用來檢查判斷的假設。報表提供兩家整體下注頻率，沒有列出這個滿池下注的手牌組成。',null,'%',2)}
  ],
  transfer:'三紅心的翻牌，大盲拿到 K❤️。是不是一定能追到最大同花？',
  resolution:'先看 A❤️ 在哪裡。已經在公共牌上，K❤️ 是最大一張沒出現的紅心。如果 A❤️ 不在桌上，要先把對手能拿到的 A high 同花和 A high 同花聽牌算進去。再看公共牌有沒有可能接成同花順。',
  rule:'先分清楚你在跟整個範圍比，還是在跟會把底池造大的那群牌比。只差幾組暗三條，一個看來很接近的跟注就可能改變方向。'
});

const hj=hundred('HJ','gap2');
const button=hundred('BTN','gap2');
const buttons=[25,35].map(d=>versusBlind(d,'BTN','gap2')).concat(button);
const sixHigh=m=>boards(m).find(r=>r.board==='6h5d2c');
const connector='8s7s',aces='AsAd';
const afterFour=b=>({board:b+'4h',seats:['HJ','BB'],hands:[[connector,'As4s'],['4d3c','5c4d','6s6c']],initial:'5s'});
const highTurn=afterFour('6h5d2c'),lowTurn=afterFour('6h3d2c');
const pairOfCards=(m,read)=>boards(m).flatMap((r,i)=>[['87',connector],['AA',aces]].map(([label,h])=>
  [r.label+' '+label,read(r.board,h,i)]));
const straightOuts=t=>t.hands[1].map((v,i)=>['對 '+['43','54','66'][i],showdown(t.board,connector,v)]);

export const middleSevens=middleLesson('sevens',hj,'87s',{
  series:'middle-deep',also:buttons,replayFrom:opening(hj),
  tags:['低張','最大順','雙頭順','後門順','領打','位置','超對'],
  focusByNode:Object.fromEntries([hj,...buttons].map(m=>[caller(m),'43o'])),
  title:'652 碰到最大順，87 能贏將近三成，AA 怎麼只剩 3%？',
  lead:{board:'6h5d2c',hero:'HJ',afterCheck:true},holding:'8s7s',
  intro:'100bb，你在 HJ 拿 8♠️7♠️ 開到 2.3bb，只有大盲跟。翻出 6❤️5🔷2☘️，大盲過牌。你手上只有 8 高，下一張來 4 或 9 都可以完成順子。',
  question:'把 5🔷 換成 3🔷，你還是 8 高。對手如果已經翻到最大順，這兩張翻牌各有幾種轉河牌能讓你贏？',
  feedback:'第一張有 287 種，第二張只剩 37 種。從開池方怎麼下注開始看，會發現比較常下注的那一張，反而是這手 87 最不容易追上去的地方。',
  sections:[
    {title:'同是 6 高的彩虹面，一邊多打大注，一邊多打小注',paragraphs:[
      '6❤️5🔷2☘️ 上，大盲過牌後 HJ 有 38.89% 下注。光是打超過 40% 底池就占 37.43%。假設已經看到他下注，差不多每一百次裡有九十六次打得超過 40% 底池。',
      '換成 6❤️3🔷2☘️，下注增加到 55.68%。可是打超過 40% 底池的只剩 17.15%。這次已經看到的下注裡，大約三成打得這麼大。'
    ],chart:chart('大盲過牌，HJ 多常下注？多常打超過 40% 底池？',()=>[
      ...boards(hj).map(r=>[r.label+' 下注',r.bet]),...boards(hj).map(r=>[r.label+' 超過四成',larger(r)])
    ],'圖裡兩組比例都包含過牌。後面那組除以前面那組，才是已經下注的時候有多常打大。','raise')},
    {title:'大盲在哪一邊拿到比較多順子？',paragraphs:[
      '652 上只有 43 可以翻到順子。大盲拿 43s 全部平跟，但 43o 只有 1.5% 跟。十二組不同花乘上 1.5% 只有 0.18 組，加上同花的四組，一共 4.18 組。HJ 連 43s 都沒有開。',
      '632 上換成 54。大盲十二組 54o 都跟，54s 再帶進來 2.14 組。兩邊都只有一種順子，大盲這次卻多了將近十組。開池方也能拿到其中一小部分，54s 有 50.5% 開池。',
      '大盲在 632 的確比較常自己先打，約 15%，652 只有約 5%。但他過牌以後，為什麼在順子更多的那一邊，開池方還能比剛才多打這麼多小注？'
    ],chart:chart('各用自己的翻前頻率加權，兩家有幾組順子？',()=>boards(hj).flatMap(r=>['BB','HJ'].map(s=>
      [r.label+' '+s,count(range(hj,s,r.board),x=>x.category===4)])),
    '這裡只扣公共牌，還沒把大盲會領打的牌拿掉，不能把 14.14 組全部放進過牌範圍。',null,' 組',2)},
    {title:'先找兩張牌，看看小注會讓誰難決定',paragraphs:[
      '把位置互換一下。大盲拿 87o 的十二組，對 HJ 都有跟進來。652 可以等 4 和 9，還有兩張比 6 大的牌。632 拿著同一手 87，連一張轉牌就能補成的順子都沒有了。',
      '再換回 HJ，固定拿 8♠️7♠️。同樣的問題出現在你這邊。對大盲整個平跟範圍，652 還有 45% 左右，632 只剩 23%。如果你拿 AA，兩張翻牌都有八成以上，差得很少。',
      '這裡有兩件事一起發生。652 對手有一批不太怕小注的雙頭順，你自己也有一些現在還沒贏、被跟卻能繼續追的牌。想找願意打大注的半詐唬，先從這裡找。'
    ],chart:chart('不做後續下注，HJ 兩手牌對大盲翻前平跟範圍的權益',()=>
      pairOfCards(hj,(b,h)=>equity(hj,'BB',b,h)),
    '每組牌算完 990 種轉河牌再加權。這裡沒有大盲逐手過牌的頻率，也沒有 HJ 拿 87 的逐手下注頻率。',null,'%',2)},
    {title:'只留對方的最大順，結果整個反過來了',paragraphs:[
      '先看 652。大盲拿 4🔷3☘️，現在是六高順。你手上的 87 有三張 4、四張 9 可以補成更大的順子。對手拿掉一張 4，還剩七張。',
      '兩家底牌都翻開，剩下四十五張牌。兩張都沒來，等於從另外三十八張裡任選兩張，一共 703 種。把它從 990 扣掉，還有 287 種，正好是 28.99%。兩家都沒有同花的可能，這七張中任何一張都能贏。',
      '假設換成 A♠️A🔷，原本面對整段範圍最輕鬆，現在卻只剩 3.28%。拿 AA 把底池造大希望碰到很多較差的對子，拿 87 被對手最好的牌跟住或加注，至少還有機會靠一張牌超車。'
    ],chart:chart('對手只拿最大順，87 和 AA 各能分到多少？',()=>
      pairOfCards(hj,(b,h,i)=>showdown(b,h,i?'5c4d':'4d3c')),
    '652 上是 4🔷3☘️，632 上換成 5☘️4🔷。前者翻前很少跟，後者每組都跟。這張圖只比較真的遇到它們以後的情況。',null,'%',2)},
    {title:'652 再來 4❤️，這次比較怕三條',paragraphs:[
      '桌上 6❤️5🔷2☘️4❤️。手上的 87 補成八高順，大盲的 43 還是六高順。你會發現，不管怎麼發河牌，對方都不可能追到你。',
      '如果改成大盲拿 5☘️4🔷，現在兩對。河牌還有兩張 5 和兩張 4 可以補葫蘆。換成 6♠️6☘️，公共牌上任何一個點數再來一次都能反超，總共十張。',
      '原來翻牌上對方手裡最強的牌，到了這裡，反而是你最希望他拿到的。'
    ],chart:chart('652 再發 4❤️，HJ 拿 87 對三手牌的攤牌權益',()=>straightOuts(highTurn),
    '下方試 5♠️。再把 HJ 換成 A♠️4♠️，看看這張 4 對兩手牌的幫助差多少。',null,'%',2),riverStudy:highTurn},
    {title:'632 上還剩三十七種，怎麼一組一組數出來？',paragraphs:[
      '回到 6❤️3🔷2☘️。大盲有 5☘️4🔷。你的 8♠️7♠️ 想贏過六高順，得靠兩張牌。第一種是 4 加 5，兩個點數各被對手拿走一張，剩下三乘三，共九種。',
      '第二種是 5 加 9，三乘四，共十二種。第三種是 9 加 T，四乘四，共十六種。三群沒有重複，合起來三十七種，除以 990 就是 3.74%。',
      '這次轉牌如果也發 4❤️，後面兩群就都沒了。河牌只有三張 5 可以贏。換成 HJ 拿 A♠️4♠️，同樣三張 5 卻全部只能平分。'
    ],chart:chart('632 再發 4❤️，還是拿 87 對同樣三手牌',()=>straightOuts(lowTurn),
    '選大盲的 5☘️4🔷，河牌用 5♠️。整條順子已經在桌上，換一手 HJ 的牌，看誰還能往上接。',null,'%',2),riverStudy:lowTurn},
    {title:'換成 BTN 開池，明明下注頻率較高，怎麼反而較少先打？',paragraphs:[
      '固定 100bb 和 6❤️5🔷2☘️。HJ 開到 2.3bb，大盲的 43o 只跟 1.5%。BTN 開到 2.3bb，大盲的 43o 就跟了 80%。連同四組 43s，順子從 4.18 組增加到 13.60 組。',
      '面對 HJ，大盲大約只有 5% 領打。對 BTN，領打增加到約 24%。所以 BTN 就算輪到自己時打得比 HJ 勤快，每一百次發出這張翻牌，實際由 BTN 先打的次數還是比 HJ 少。'
    ],chart:chart('同一張 652，換兩種方式問開池方多常打',()=>[
      ...[hj,button].map(m=>[m.opener+' 輪到時',sixHigh(m).bet]),
      ...[hj,button].map(m=>[m.opener+' 先打',flow(m,sixHigh(m)).second])
    ],'前兩列只看大盲過牌之後。後兩列把大盲領打的那些局也放回來，計算開池方先下注的機會。','raise')},
    {title:'BTN 開池，再把籌碼從 25bb 加深到 100bb',paragraphs:[
      '25bb 開到 2.1bb，大盲把十六組 43 全部平跟進來。35bb 開到 2.2bb，平跟的 43 只有 10.30 組。100bb 開到 2.3bb，又回到 13.60 組。',
      '領打的比例卻從 57% 降到 36%，再降到 24%。最後一桌，大盲就算比 35bb 多拿三組多的順子，對手也多了四組 43s。原本 BTN 沒有的最大順，這次他拿得到了。'
    ],chart:chart('同樣是 BTN 開池，大盲在 652 有多常領打？',()=>buttons.map(m=>
      [m.depth+'bb',flow(m,sixHigh(m)).first]),
    '三桌固定同一組花色。碼量、開池價格和兩家範圍一起改變，不能只用順子的組數預測領打。','raise')}
  ],
  transfer:'假設你拿 87，在 652 補到順子，接下來公共牌成對。對方的 43 和 66 哪一手比較值得擔心？',
  resolution:'43 已經被你超過，下一張公共牌成對也救不了它。66 卻能靠桌上另一張 6 變四條，或靠其他公共牌成對補成葫蘆。',
  rule:'看到一張小牌換掉，先重算兩家各有幾組最大順。再問自己手裡有哪些牌，碰到這種最強的對手，仍然有機會反過來贏一個大底池。'
});
