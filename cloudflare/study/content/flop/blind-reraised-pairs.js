import {chart} from '../../lesson-chart.js';
import {showdown} from './deep-family.js';
import {reraiseLesson} from './reraise-depth-study.js';
import {equity,group,portion,range,topPair} from './short-report-study.js';

const pot=(depth,pot,family,role='oop')=>({depth,pot,opener:'SB',defender:'BB',role,family});
const jacks=[20,30,50,80].map(d=>pot(d,'3bet','jack'));
const jack=jacks[3],flop='Jh5h2d';
const aces=['AcJd','AhJd'],labels=['A☘️J🔷','A❤️J🔷'];
const both=(read)=>aces.map((h,i)=>[labels[i],read(h)]);
const heartDraw=t=>t.combo[1]==='h'&&t.combo[3]==='h';
const pairAtLeast=t=>t.category>=2||topPair(t,flop)||['AA','KK','QQ'].includes(t.hand);

export const blindJack=reraiseLesson('blind-jack',jack,'AJo',{
  seat:'SB',also:jacks.slice(0,3),extra:['c80-SB'],
  tags:['單 J 或 T','領打','後門花','頂對'],
  focusByNode:{
    'c80-BB-SB':'K2s','d20-SB-BB-3':'KJs','d30-SB-BB-3':'KJs',
    'c20-BB-SB':'JJ','c30-BB-SB':'JJ','c50-BB-SB':'K2s'
  },
  title:'J52 兩家都有十一組頂對，哪一家更常拿到 J？',
  lead:{board:'Jh5h2d',hero:'SB'},holding:'AcJd',
  intro:'80bb，棄牌到小盲，他開到 4bb，大盲加到 12bb，小盲跟。底池 25bb，兩家各剩 68bb。翻牌 J❤️5❤️2🔷。先蓋住自己的底牌。大盲有六組 AA、六組 KK、六組 QQ。現在翻開小盲的 A☘️J🔷，還想不想自己先打？',
  question:'先猜小盲整個範圍會有多常領打。再把 A☘️ 換成 A❤️，想一想大盲有哪些牌會突然不見，哪些牌還在，卻沒剛才那麼難打。',
  feedback:'這張翻牌小盲有 66.39% 先打。單看十八組超對，很難想到這個答案。先讓兩家都把頂對攤出來。',
  sections:[
    {title:'大盲加回去以後，小盲在什麼牌面最常先打？',paragraphs:[
      '同樣是小盲開池、跟大盲的 3bet，先看只有一張 J 或 T 是高張的散面。20bb，小盲在這一組大約十五次先打一次。到 80bb，變成三次就會打兩次。',
      '所以籌碼越深，小盲越應該搶著打嗎？換成單 A 彩虹面，30bb 還有 23.22% 先打，50bb 卻只剩 0.01%。剛才的規律有個很重要的條件，就是最高的那張公共牌。',
      '再回到 80bb。這一組單 J 或 T high 面，小盲用 40% 底池以內的小注就占了 49.93%。即使大盲還有十八組超對，其他牌也得決定要不要跟注這筆小注。'
    ],chart:chart('單 J 或 T high 面，小盲跟完 3bet 後的領打率',()=>jacks.map(m=>[m.depth+'bb',group(m).bet]),
      '20bb 從 3bb 加到 6.5bb，30bb、50bb 都從 3.5bb 加到 9bb，80bb 則從 4bb 加到 12bb。兩家翻前的價格也會改變。','raise','%',0)},
    {title:'數完有幾組，還要除以什麼？',paragraphs:[
      '固定 J❤️5❤️2🔷，先不看自己的兩張牌。把每一手牌走到翻牌的組數算進來，再扣掉三張公共牌。小盲有 10.85 組單對 J，大盲有 10.83 組。差這麼少，為什麼圖上第一列長這麼多？',
      '小盲一共只跟進來約 50.17 組。大盲加到 12bb 的卻有 130.74 組。分別除回去，小盲平均五手就有一手頂對，大盲要十二手才有一手。',
      '現在把超對、兩對和暗三條加回來。大盲的十八組超對一算進去，兩家立刻都到了 23% 左右。打小注時，小盲有很多頂對能向大盲的高牌拿價值。碰到大盲願意把底池繼續做大，就要回頭找那十八組牌。'
    ],chart:chart('J52，各自的範圍有多少頂對？',()=>[false,true].flatMap(all=>['SB','BB'].map(seat=>
      [seat+(all?' 頂對以上':' 只有頂對'),portion(range(jack,seat,flop),t=>all?pairAtLeast(t):topPair(t,flop))])),
      '每一列的分母是這一家自己帶到翻牌的組數。加上超對以後，兩家的強牌占比接近，內容還是很不一樣。')},
    {title:'如果小盲多打是因為每一手 J 都更強呢？',paragraphs:[
      '把 50bb 和 80bb 都發成這一張 J52。固定小盲拿 A☘️J🔷，兩桌大盲的 AA 都從六組變三組，十八組超對只剩十五組。對大盲加到 9bb 的全部手牌，攤牌權益約 76.85%。換到加 12bb 那一桌，反而少了 2%。',
      '把踢腳換成 K，這次擋掉三組 KK，剩下的超對也是十五組。拿 J♠️T♠️ 卻連一組都沒擋。這兩手也都是 50bb 的攤牌權益比較高。要解釋整組翻牌的領打增加，單看某一手頂對能贏多少還不夠。',
      '而且小盲在 80bb 拿 AJo，原本就有八成多先 limp。真的開到 4bb，被加到 12bb，又只有約 23% 跟進來。AJo 剩下不到半組。KJs 和 JTs 各有將近三組，練習時這些頂對也值得一起看。'
    ],chart:chart('固定 J❤️5❤️2🔷，小盲對大盲翻前 3bet 範圍的權益',()=>[['AJ','AcJd'],['KJ','KsJs'],['JT','JsTs']].flatMap(([label,h])=>
      jacks.slice(2).map(m=>[m.depth+'bb '+label,equity(m,'BB',flop,h)])),
      '這裡固定 A☘️J🔷、K♠️J♠️、J♠️T♠️，每次都重新扣牌。50bb 用同一張牌面試算攤牌權益，沒有把整組的領打率套給 J52。')},
    {title:'兩家都中了一對，竟然是底對領先？',paragraphs:[
      '大盲拿 K❤️2❤️。這手翻前約有兩成會加到 12bb。現在一邊有一對 2，一邊還有同花聽牌。轉河多一張紅心、再中一張 2、配到 K，都可能讓小盲輸掉底池。',
      '把轉河的 990 種組合發完，A☘️J🔷 只分到 48.99%。換成 A❤️J🔷 就變成 54.85%。明明大盲的兩張底牌完全沒換，怎麼換一張 A 的花色就差這麼多？',
      '假設轉牌發 7❤️。大盲已經成花。拿 A☘️ 的小盲連中 J 變三條都沒用。換成 A❤️，剩下七張紅心都能反超。再把對手換成 K🔷K☘️，這次除了三張 A、兩張 J，還有九張紅心也會贏。'
    ],chart:chart('從翻牌發到底，哪一組頂對能拿到一半以上？',()=>[['K2','Kh2h'],['KK','KdKc']].flatMap(([label,c])=>
      both(h=>showdown(flop,h,c)).map(([name,v])=>[name+' 對 '+label,v])),
      '上圖從翻牌開始算。下方先發 7❤️，再點 9❤️，換一張 A 的花色。這裡只比較攤牌，沒有假設兩家會怎麼下注。'),
      riverStudy:{board:flop+'7h',seats:['SB','BB'],hands:[aces,['Kh2h','KdKc']],initial:'9h'}},
    {title:'把對手會聽最大同花的牌全部拿掉呢？',paragraphs:[
      '剛才固定大盲有紅心 K2。回到大盲整個範圍，小盲拿 A☘️J🔷 還會碰到 A❤️K❤️、A❤️Q❤️，以及少量的 A❤️8❤️、A❤️7❤️。這些牌加起來約 2.32 組，占大盲整個範圍約 2.1%。',
      '假設小盲繼續拿 A☘️J🔷，只把大盲這四手拿掉，其他牌照常出現。小盲的權益只從 74.78% 升到 75.22%。真的換成 A❤️ 卻有 78.12%。',
      '除了拿掉這四手之外，拿 A❤️ 還會拿掉 A❤️K♠️ 這類牌，也會把 A☘️K♠️ 放回去。怎麼把對手換牌的影響先排除？'
    ],chart:chart('對大盲的加注範圍，移除最大同花聽牌有多大影響？',()=>[
      [labels[0],equity(jack,'BB',flop,aces[0])],
      ['只移除聽牌',equity(jack,'BB',flop,aces[0],t=>!(t.combo.includes('Ah')&&heartDraw(t)))],
      [labels[1],equity(jack,'BB',flop,aces[1])]
    ],'中間那一列還是 A☘️J🔷。只改大盲的範圍，重新用剩下的組數當分母。')},
    {title:'兩次都讓大盲拿到完全相同的牌',paragraphs:[
      '凡是有 A☘️ 或 A❤️ 的底牌，兩次都不讓大盲拿。兩次都還有約 97.28 組，現在比較的是同樣一群對手。',
      'A❤️J🔷 還是多了約 2.6%。像剛才碰上兩張 K，兩家都不必換牌，只要轉河多出兩張紅心，小盲就多了一條贏法。',
      '下次在兩張同花的翻牌拿頂對，碰到加注，先找一手對方的同花聽牌，看看他成花那一刻自己還能不能追。再把對手換成超對。這兩次都算過，才知道手裡那一張紅心除了少遇到幾手聽牌，還能做什麼。'
    ],chart:chart('只留兩次都可能遇到的底牌，哪一手能拿得更多？',()=>both(h=>
      equity(jack,'BB',flop,h,t=>!t.combo.includes('Ac')&&!t.combo.includes('Ah'))),
      '試算只限制大盲的底牌。剩下沒發出的 A 仍有機會出現在轉河。這是換花色的比較，不能直接當成下注和過牌的 EV 差。')}
  ],
  transfer:'改拿大盲的 K🔷K☘️。轉牌發 7❤️，河牌再發 K❤️。自己中了三條，還有可能輸給一手 AJ 嗎？',
  resolution:'遇到 A☘️J🔷 當然贏。可是 K❤️ 正好是小盲拿 A❤️J🔷 能贏的九張紅心之一。大盲的三條輸給同花。兩張能中三條的 K 裡，只有 K♠️ 能保證贏過這兩手 AJ。',
  rule:'先算雙方有多少頂對，再把超對補回去。遇到兩張同花的翻牌，分開估計擋掉對方哪些牌，以及自己多了哪些反超的機會。'
});

const low=[50,80].map(d=>pot(d,'4bet','small'));
const [fifty,eighty]=low,nine='9h6h4d';
const highPairs=[['AA','AhAd'],['KK','KhKd']];
const middles=t=>['T9s','98s','87s','76s','T8s'].includes(t.hand);
const pairShares=keep=>highPairs.map(([,h])=>equity(eighty,'BB',nine,h,keep));

export const blindMiddle=reraiseLesson('blind-middle',eighty,'KK',{
  seat:'SB',also:[fifty],tags:['4bet 跟注','低張散面','超對','同花順'],
  focusByNode:{'d50-SB-BB-4':'87s','d80-SB-BB-4':'87s'},
  title:'把 87s 這一批牌拿掉，AA 變強，KK 卻變弱？',
  lead:{board:'9h6h4d',hero:'SB'},holding:'KhKd',
  intro:'80bb，SB 開到 4bb，BB 加到 12bb，SB 再加到 26bb，BB 跟。翻牌 9❤️6❤️4🔷，底池 53bb，後手 54bb。你在小盲拿 K❤️K🔷，看見兩張紅心，第一個想到的是大盲有沒有 8❤️7❤️。',
  question:'假如對手翻前打得再緊一點，T9s、98s、87s、76s 和 T8s 都不跟這個 4bet。大盲拿不到這幾手，你手上的 KK 是更想打光，還是更想留點錢？',
  feedback:'先不替大盲決定翻牌會跟哪些牌。光是把這五手從翻前跟注範圍裡拿掉，KK 的攤牌權益就會下降。換成 A❤️A🔷，方向卻反過來了。',
  sections:[
    {title:'只剩一個底池的後手，先看哪幾張翻牌還能常打',paragraphs:[
      '再加一桌 50bb。小盲開到 3.5bb，大盲加到 9bb，小盲加到 17bb，大盲跟。翻牌底池 35bb，兩家剩 33bb。兩桌後手差很多，可是除以底池，都在一倍左右。',
      '單 A 彩虹面，兩桌小盲的延續下注頻率都接近 99%。改成沒有成對、同花或現成順子的低張散面，50bb 還有 98%，80bb 卻只剩約 65%。',
      '9❤️6❤️4🔷 就在這一組，80bb 這張牌小盲打 65.36%。先查一個最簡單的猜想。低張面最容易遇到的強牌是超對，這兩桌各有多少？'
    ],chart:chart('兩桌都由小盲 4bet，翻牌有多常繼續下注？',()=>['small','aceDry'].flatMap(f=>low.map(m=>
      [m.depth+'bb '+(f==='small'?'低張':'單 A'),group({...m,family:f}).bet])),
      '這裡比較兩組翻牌。後面再固定 964，同時放進兩桌翻前留下來的牌。','raise')},
    {title:'TT 以上，兩桌都有哪幾對？',paragraphs:[
      '50bb 先扣公共牌。小盲從 TT 到 AA 合計有 15.32 組，除以全部約 36.8 組，是 41.64%。大盲只有 11.64 組，占 27.43%。',
      '80bb，大盲其實少了約半組超對，占比卻增加了。因為全部跟進來的牌也從約 42 組縮到 33 組。小盲的超對則少了一半，只剩 7.58 組，占比已經低於大盲。',
      '這是兩家還不知道對手拿什麼的樣子。現在固定自己拿 KK。大盲少了一些 KK，六組 AA 卻一組也沒有少。'
    ],chart:chart('固定 9❤️6❤️4🔷，兩家的超對占幾成？',()=>low.flatMap(m=>['SB','BB'].map(seat=>
      [m.depth+'bb '+seat,portion(range(m,seat,nine),t=>['TT','JJ','QQ','KK','AA'].includes(t.hand))])),
      '只扣掉三張公共牌。兩桌後手和底池的比例接近，超對比較密集的那一家卻換了。')},
    {title:'大盲的 AA 怎麼都沒推？',paragraphs:[
      '80bb 大盲拿 AA 面對 26bb，跟注約值 58.48bb，推約值 55.07bb。原解六組都跟。換成 AKo，則十二組都推。兩手都很強，但讓對手留在底池的代價不一樣。',
      '小盲例如有約 2.47 組 A9o 加到 26bb。遇到 AA，這手就算翻到一對 A 也還追不上。遇到 AK，翻出這張 9 卻輪到 AK 在追。先跟還是先推，要看留住這些牌以後自己好不好打。',
      '固定 964，拿 K❤️K🔷 時，大盲的 AA 占跟注範圍約 20.4%。換成 A❤️A🔷，對方只剩一組 AA，占約 4.3%。假設大盲改成 AA 全部直接推，其他牌照舊，KK 這次就多出將近 15% 的權益。'
    ],chart:chart('80bb，假設大盲不再用 AA 跟注',()=>{
      const all=pairShares(),noAces=pairShares(t=>t.hand!=='AA');
      return [all,noAces].flatMap((scores,i)=>scores.map((v,j)=>[highPairs[j][0]+(i?' 移除 AA':' 原範圍'),v]));
    },'每次都先扣掉自己兩張牌，再看大盲哪些手能出現。假設大盲改打法，沒有重算小盲的翻前反應。',null,'%',2)},
    {title:'只碰到 87s，兩手超對的勝率一樣嗎？',paragraphs:[
      '原解有約 1.44 組 87s 跟到翻牌，四個花色各約 0.36 組。讓大盲先拿 8❤️7❤️。四張 T 和四張 5 可以成順，另外還聽同花。拿著紅心的 AA 和 KK 都只分到 47.37%。',
      '換成 8♠️7♠️，小盲兩手都回到 67.58%。同樣的點數，只換花色，這一次兩手超對一起多了 20%。',
      '試著發 4❤️。大盲拿兩張紅心已經成花。小盲拿 K❤️K🔷，還有兩張 K 和兩張 4 可以補葫蘆。外面另有七張紅心，卻只有五張能靠同花贏。少掉哪兩張？',
      '點一下 T❤️ 和 5❤️。這兩張會讓 8❤️7❤️ 做成同花順。再把大盲換成 8♠️7♠️，這回他只有順子，剛才讓你輸的兩張紅心都變成你贏。'
    ],chart:chart('固定翻牌 964，對手拿紅心或黑桃 87 的差別',()=>highPairs.flatMap(([label,h])=>
      [['8❤️7❤️','8h7h'],['8♠️7♠️','8s7s']].map(([name,c])=>[label+' 對 '+name,showdown(nine,h,c)])),
      '上圖分別用 A❤️A🔷 和 K❤️K🔷，從翻牌發完轉河。下方先把轉牌定在 4❤️，再換掉 KK 的一張紅心。',null,'%',1),
      riverStudy:{board:nine+'4h',seats:['SB','BB'],hands:[['KhKd','KsKd'],['8h7h','8s7s']],initial:'Th'}},
    {title:'兩手贏一樣多，為什麼一手想留下對手，一手想把對手拿掉？',paragraphs:[
      '把開頭那五種同花牌都放進來。扣掉公共牌，合計約 7.02 組。小盲兩手超對各自對這一群都有 74.18% 權益。',
      '關鍵在其他牌。A❤️A🔷 對其餘的跟注牌有 91.79% 權益，遇到這五手會把平均拉低。K❤️K🔷 對其餘的牌只剩 66.20%，碰到這五手反而提高平均。大盲留下的六組 AA 正是其中一個原因。',
      '所以對手把這五手都棄掉，KK 的權益反而從 68.11% 掉到 66.20%。真正要判斷能不能打光，還要再看對手會拿哪些牌跟注全下。要是把翻前跟進來的牌都當成會跟注全下，反而會漏掉最重要的一次篩選。'
    ],chart:chart('固定 80bb，超對碰上這五手和其他手牌的攤牌權益',()=>{
      const middle=pairShares(middles),rest=pairShares(t=>!middles(t));
      return [middle,rest].flatMap((scores,i)=>scores.map((v,j)=>[highPairs[j][0]+(i?' 對其他牌':' 對這五手'),v]));
    },'這裡把兩群各自算一次平均。要合併成整體權益，還得按各群能遇到的組數加權，兩群不能各算一半。')}
  ],
  transfer:'要是對手連 AA 也不再跟這個 4bet，只看 KK，剛才希望五種同花牌留下來的理由還成立嗎？',
  resolution:'KK 對拿掉 AA 的整個跟注範圍有 82.84%，已經高於那五手的 74.18%。此時再拿掉那五手，平均又會上升。同樣是把對手想得更緊，先拿掉哪一端會改變結論。',
  rule:'估計對手少跟一批牌會有何影響，拿自己對這批牌的權益，和對其餘手牌的權益比較。先確認頂端有沒有埋伏的 AA，再決定中間這群到底有多難打。'
});
