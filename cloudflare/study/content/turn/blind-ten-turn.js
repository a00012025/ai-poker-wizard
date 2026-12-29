import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {replyEquity} from '../../reply-equity.js';
import {suitDecision} from '../../suit-decisions.js';
import {dealLesson} from '../../lesson-study.js';
import {rate as preflopRate} from '../../third-weights.js';
import {boardText} from '../../notation.js';
import {duels} from '../flop/ring-single-study.js';
import {madeCategory,riverOutcomes} from '../../runout.js';
import {equity,faces,gain,mass,pct,price,range,rate,round,share} from './seated-evidence.js';

import {blank,called,cards,direct,first,flop,king,nine,paired,turns} from './blind-ten-lines.js';
import {replyMass} from './turn-responses.js';
import {routes,tableRate} from './blind-turn-evidence.js';
const sevens='7h6h',queen='QhJd';
const compare=read=>turns.map((id,i)=>[boardText(cards[i]),read(id)]);
const frequencies=code=>compare(id=>rate(id,sevens,code));

const seven=dealLesson(blank,sevens,[king,nine,paired,flop,called,paired+'-X'],{
  id:'blind-ten-seven',title:'拿 76，為什麼轉牌剩一對反而比較常全下？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','76s','拒絕權益','三條'],
  focusByNode:{[called]:'QJo',[paired+'-X']:'QJo'},
  holding:'7h6h',
  intro:'30bb，棄牌到小盲，你拿 7❤️6❤️，limp 之後跟注大盲加到 3.5bb。翻牌 T❤️8🔷7☘️，你先打 6bb，大盲跟注。底池 20bb，兩家各剩 20.5bb。',
  question:'轉牌先發一張 2♠️。現在只有一對 7，你願意把剩下的籌碼全部打進去嗎？如果改發 7♠️ 呢？',
  feedback:'先把這兩張牌放在一起想。拿一對 7 全下，有哪些牌棄掉會讓你很開心？拿三條 7 的時候，還想不想讓同一批牌棄掉？',
  sections:[
    {title:'大盲跟完 6bb，還有多少牌輸給一對 7？',paragraphs:[
      '先回到翻牌。這組 76 對大盲整個隔離加注範圍有接近 59% 的 equity，超過九成會直接打 6bb。大盲跟完這注，很多連一對 7 都打不贏的牌已經棄掉了。可是他拿到兩張高牌加順子聽牌，還是有理由跟。',
      '所以轉牌發 2♠️，小盲只剩一對 7 加卡順，對大盲的跟注範圍仍有約 46% 的 equity。試著把 2♠️ 換成 K🔷。大盲拿 K9，翻牌靠雙頭順跟注，現在連這種牌也超車了。',
      '另外兩張會讓我們進步。9♠️ 讓 76 湊成 T 高順，7♠️ 則讓我們拿到三條。如果光看牌型，很容易認為順子最想打光。可是 9♠️ 也會讓大盲手上任何一張 J 變成更大的順子。這四種情況，反而是三條的 equity 最高。'
    ],chart:chart('小盲拿 7❤️6❤️，對大盲整段範圍的 equity',()=>compare(id=>pct(equity(id,sevens))),
      '固定翻牌的下注和跟注，只換轉牌。每次都扣掉和底牌、公共牌衝突的組合。','call')},
    {title:'把最強的兩種情況先遮起來',paragraphs:[
      '2♠️ 和 K🔷 上，小盲拿一對 7 全下，至少有兩種結果值得分開想。第一種是大盲把一手比 7 強的牌棄掉。第二種是他把一手現在落後，卻有不少張河牌能反超的牌棄掉。',
      '第二種常常被低估。你可能會想，我原本就贏他，為什麼要打掉他？假設他有四分之一的機會拿走底池。就算不再投入任何籌碼，光是讓他免費看河牌，這個 20bb 的底池平均就有 5bb 會分給他。',
      '這 5bb 是拿來跟兩家一路過牌比。要判斷全下划不划算，還得看哪些牌願意跟注，以及如果先過牌，能不能讓更弱的牌自己下注。'
    ],chart:chart('剩下 20.5bb，小盲拿 76 有多常全下？',()=>frequencies('RAI'),
      '全下頻率最高的是 K🔷，剛好是這四張裡面 76 的 equity 最低的一張。','jam')},
    {title:'固定大盲拿 Q❤️J🔷，把河牌數完一次',paragraphs:[
      '翻牌大盲拿兩張高牌加卡順。轉牌 2♠️，他有三張 Q、三張 J 可以湊對，再加四張 9 湊成 Q 高順。一共十張，接近四分之一。',
      '轉牌換成 K🔷，大盲連 A 都可以拿來成順。能贏的河牌從十張變成十四張。反過來，如果轉牌是 7♠️，河牌就算再發一張 Q 或 J，也打不贏小盲的三條。大盲只剩四張 9。',
      '還有一個極端。轉牌 9♠️，兩邊都成順。試著發一張 J，桌上已經有 789TJ，小盲卻連平分都做不到。大盲手上還有一張 Q。'
    ],chart:chart('44 張河牌裡，Q❤️J🔷 可以獨贏幾張？',()=>compare(id=>
      riverOutcomes(nodes[id].board,sevens,queen).filter(row=>row.result<0).length),
      '這裡只比較 76 對 QJ。遇上 9♠️，44 張河牌全都輸。','raise',' 張'),
      riverStudy:{board:nodes[blank].board,seats:['SB','BB'],hands:[[sevens],[queen,'Ac9c','Jh8c']],initial:'9d'}},
    {title:'成了小順，還有很多一對可以跟注',paragraphs:[
      '回到 9♠️。小盲手上有 6，除了輸給 QJ，還輸給其他帶 J 的牌。即使大盲沒有 J，只要也有一張 6，這副順子通常就沒辦法獨贏。',
      '把順子以外的牌也放回來看。小盲拿著這組 76，大盲仍然有超過一半的範圍只有一對。像 A☘️9☘️，河牌發 A 也贏不了 76。',
      '如果多打一點就讓一對棄牌，能繼續跟注的 J 卻幾乎一手都不少，把底池打大對誰比較有利？這也是為什麼要分開比較下注 10bb 和直接全下。'
    ],chart:chart('同一手 76，小盲打半池的頻率',()=>frequencies('R10'),
      '9♠️ 上有 97.1% 打 10bb。打完被跟，河牌還有 10.5bb，這時候仍然要再判斷一次。','raise')},
    {title:'轉出三條，先過牌能留下什麼？',paragraphs:[
      '大盲拿 Q❤️J🔷，轉牌 7♠️ 只剩四張牌能贏。這時候有個更好的問題。如果先過牌，大盲會拿這種牌過牌看河牌，還是會主動詐唬？',
      '小盲過牌以後，這組 QJ 有超過一半會打 5bb。再換一手 J❤️8☘️，大盲幾乎每次都下注，最常打 2bb。他拿到一對 8 加公對，還能向更弱的 8 或順子聽牌拿價值，這次卻剛好碰到三條。',
      '大盲下注時看見的是小盲整段過牌範圍。小盲拿 76 比較不怕免費送一張牌，也就有機會從這兩類主動下注的牌身上多拿價值。',
      '換大盲拿 A☘️9☘️。轉 2♠️，三張 A、三張 6 和四張 J 能反超 7❤️6❤️。河牌 9 雖然讓 A9 中對，卻讓 76 成順。轉 7♠️，A 已經贏不了三條，河牌 6 還讓 76 補成葫蘆，大盲只剩四張 J。小盲給一張免費河牌的代價就小了很多。'
    ],chart:chart('換成先過牌，76 會怎麼選？',()=>frequencies('X'),
      '7♠️ 上小盲整體約有一半過牌，這組 76 卻有 92% 過牌。不能看到小盲過牌就把三條刪掉。','call')},
    {title:'哪個判斷錯了會比較嚴重？',paragraphs:[
      '看完頻率，再把同一手牌全下和過牌的 EV 相減。2♠️ 上將近八成全下，但過牌幾乎沒有損失。K🔷 上全下略好，跟打半池也只差約 0.003bb。',
      '真正需要留意的是 7♠️。這張牌上過牌和半池幾乎一樣好，全下卻比過牌少了 1bb 以上。把「三條先過牌」記成「三條不能下注」，還是會漏掉半池這個選項。',
      '實戰拿到這一類小對子，先挑一手你希望對手棄掉的牌，數它還有幾張河牌能贏。等到自己進步，再看剛才那手牌有沒有機會主動詐唬。兩次都用同一手對手牌來想，就能看出為什麼轉到三條，反而比較不急著全下。'
    ],chart:chart('小盲全下比過牌多賺多少？',()=>compare(id=>gain(id,sevens,'RAI','X',3)),
      '負值表示過牌較好。2♠️ 上約 0.001bb 的差距可能來自求解收斂誤差。','jam','bb')}
  ],
  transfer:'大盲拿 A☘️9☘️，如果你在 2♠️ 上過牌，讓他免費看一張河牌會有多傷？換成 7♠️ 呢？',
  resolution:'2♠️ 上大盲有三張 A、三張 6 和四張 J 能贏。不要把 9 算進去，河牌 9 雖然讓大盲湊對，卻也讓你成順。轉牌換成 7♠️，A 沒有用，河牌 6 又會讓你拿到葫蘆，大盲只剩四張 J。',
  rule:'想讓對手棄牌，先數他能反超的牌。想慢打，再查他有沒有足夠多的弱牌願意自己下注。'
});

const jacks='JsTc',pairs=[paired,direct+'7s'];
const count=(id,hero,rank)=>round(mass(range(id,hero).filter(x=>x.key.startsWith(rank))));

const matchSeven=pairs.map(id=>id+'-vs-R10'),matchBlank=direct+'2s-vs-R10';
const afterHalf=(id,rank,code)=>round(replyMass(id,jacks,code,c=>handClass(c).startsWith(rank)),3);
const jack=dealLesson(pairs[1],jacks,[paired,flop,called,first,first+'-vs-R6',...pairs.map(id=>id+'-X'),...matchSeven,matchBlank,direct+'2s'],{
  id:'blind-ten-jack',title:'兩家都放了 9.5bb，先加注的是誰還有差嗎？',
  tags:['Chip EV','30bb','SB','BB','SRP','隔離加注','轉牌','JTo','公對','組合數'],
  focusByNode:{[called]:'J9o',[paired+'-X']:'J9o',[matchSeven[0]]:'J9o'},
  holding:'JsTc',
  intro:'30bb，棄牌到小盲，你拿 J♠️T☘️。開到 3.5bb，大盲跟注。翻牌 T❤️8🔷7☘️，你打 6bb，大盲跟注。轉牌 7♠️，底池 20bb，兩家都剩 20.5bb。',
  question:'如果你翻前先 limp，改成大盲加到 3.5bb，你跟注，接下來完全照剛才的方式打。轉牌還會不會想拿 JT 再打半池？',
  feedback:'把兩個底池並排看，大小一模一樣。差別藏在大盲的底牌裡。從一手在翻牌就已經成順的 J9 開始找。',
  sections:[
    {title:'先確認兩邊真的會這樣打',paragraphs:[
      '小盲拿到這組 JT，約有 17% 直接開池，另外 83% 會先 limp。選擇 limp 以後，如果大盲剛好加到 3.5bb，這組 JT 都會跟注。兩種情況都會打到這張翻牌，只是後者更常見。',
      '大盲是翻前加注者，小盲拿這組 JT 每次都領打 6bb。換成小盲自己開池，輪到他打 c-bet，同樣的 6bb 卻只佔四成左右，另外還有接近四成會過牌。',
      '如果只看這組底牌，小盲先開池再打 6bb 的比重約是 17% 乘以 40.8%，剩不到 7%。接下來我們就看這一小部分牌打到轉牌會碰到什麼。這裡還沒乘上大盲平跟的機會。'
    ],chart:chart('小盲已經到了翻牌，J♠️T☘️ 打 6bb 的頻率',()=>
      routes('打 6bb',[flop,first],id=>rate(id,jacks,'R6')),
      '下文的 limp 指小盲補到 1bb，再跟注大盲的隔離加注。開池指小盲自己加到 3.5bb。','raise')},
    {title:'大盲拿 96，哪一種花色會加注？',paragraphs:[
      '先把自己移到大盲。小盲只補到 1bb，拿 9♠️6♠️，可以直接過牌去看翻牌。兩張牌有機會一起做成同花，還有位置，就算不把底池打大也很好發揮。這四組 96s 全部過牌。',
      '換成 9♠️6❤️，少了一個成同花的機會。大盲如果加注，有機會直接讓對手棄牌。被跟注的時候還能靠兩張牌一起成順。結果十二組 96o 有 61% 加到 3.5bb，換算是 7.32 組。',
      'J9 也有一樣的分法，四組同花都過牌，不同花才有一部分加注。要留意的是，96o 加注跟過牌只差約 0.001bb，J9o 更是顯示到小數第三位還一樣。看到這個分配，先記住哪些牌會出現在後面的底池就好。'
    ],chart:chart('小盲 limp，大盲加到 3.5bb 的頻率',()=>['J9s','J9o','96s','96o'].map(h=>
      [h,preflopRate('c30-BB-limp','R3.5',h)]),
      '還沒看見小盲的底牌，這一步先用大盲面對 limp 的完整翻前策略。','raise')},
    {title:'同樣的 J9，為什麼差了將近十組？',paragraphs:[
      '小盲拿走一張 J，牌堆還剩三張 J、四張 9。三乘以四，大盲最多能有十二組 J9。小盲開到 3.5bb，大盲會把這十二組全部跟進來。翻牌小盲打 6bb，這十二組又全部平跟。',
      '如果是小盲 limp，剛才剩下的十二組 J9 裡，同花三組不加注，另外九組各有約四分之一加到 3.5bb。它們也會跟注翻牌的 6bb。算到轉牌，剩約 2.3 組。',
      '這樣看起來，大盲自己加注的範圍比較缺順子。同樣的算法再用到 96 上，方向卻相反。大盲會拿一部分 96o 隔離加注，面對小盲開池能跟進來的卻只有四組 96s。',
      '如果把小盲手上的 J♠️T☘️ 換成 T♠️9♠️，J9 從三張 J 乘四張 9，變成四張 J 乘三張 9，上限仍是十二組。87 也仍有六組，但 96 從十六組降到十二組。這些只算能發出的組合，還要乘上大盲每一步選擇這條線的頻率。'
    ],chart:chart('轉牌大盲還有幾組 J9 和 96？',()=>['J9','96'].flatMap(rank=>
      routes(rank,pairs,id=>count(id,jacks,rank))),
      '同樣有一張 9，J9 和 96 在翻前的用途不同。每一組都按大盲自己走到轉牌的頻率計算。',['raise','raise','call','call'],' 組')},
    {title:'公對還讓哪一手牌變強了？',paragraphs:[
      '先想想 87。翻牌是最小的兩對，轉牌直接變成葫蘆。桌上有一張 8 和兩張 7，還剩三張 8、兩張 7，最多六組。',
      '小盲開池，這六組全在大盲的跟注範圍裡。換成大盲隔離加注，打到這裡一組都沒有。即使翻牌都沒看到大盲加注，轉牌還是差了整整六組葫蘆。'
    ],chart:chart('手上有 J♠️T☘️，大盲剩下的 87',()=>routes('87',pairs,id=>count(id,jacks,'87')),
      '大盲翻牌沒有加注，不代表轉牌一定沒有葫蘆。先回頭看翻前能不能帶進來。','raise',' 組')},
    {title:'碰上大牌，還有幾張河牌可以贏？',paragraphs:[
      '遇到 8❤️7🔷，小盲只剩兩張 T 可以反超。河牌如果發 7，大盲拿到四條。發 J 也沒有用，兩對依然打不贏葫蘆。',
      '對上 J🔷9❤️ 就有趣了。剩下兩張 T、兩張 7 都能讓 JT 成葫蘆。另外三張 9 會讓桌面排出 789T，兩家手上的 J 剛好可以平分。所以四張獨贏加三張平分，換算成 equity 是 12.5%。',
      '再拿掉大盲的成牌，換成 Q❤️J🔷，小盲就有八成四的 equity。這種牌在大盲的範圍裡多一點，跟多一組 J9，對小盲來說完全是兩回事。'
    ],chart:chart('J♠️T☘️ 對上這幾手牌的 equity',()=>duels(nodes[paired].board,jacks,'8h7d','Jd9h','9h6c',queen),
      '大盲的 8❤️7🔷 來自小盲開池這條路，9❤️6☘️ 則來自大盲隔離加注。每一列都只看兩家拿到這兩手牌時的結果。','call'),
      riverStudy:{board:nodes[paired].board,seats:['SB','BB'],hands:[[jacks],['8h7d','Jd9h','9h6c',queen]],initial:'7h'}},
    {title:'把分母也換回來',paragraphs:[
      '我們已經找到好幾組更強的牌了。不過小盲開池時，大盲能跟進來的牌也比較多。如果每一類手牌剛好都多一倍，換算成比例，JT 的處境其實沒有改變。',
      '把大盲所有的三條、順子、葫蘆和四條放在一起，再除以各自的總組合數。小盲先 limp，這些牌約佔六分之一。小盲開池，比例就超過兩成。',
      '最後把所有的牌都放回去算，JT 在兩邊的權益差了快 7%。其中也包含大盲其他一對、兩對的差異。不能把整個落差都算在剛才那六組 87 身上。'
    ],chart:chart('大盲的強牌變多，小盲的 JT 還有多少 equity？',()=>[
      ...routes('三條以上',pairs,id=>share(range(id,jacks),r=>madeCategory(nodes[id].board,r.combo)>=3)),
      ...routes('JT 勝率',pairs,id=>pct(equity(id,jacks)))
    ],'前兩欄算大盲的組成，後兩欄才是小盲的 equity，包含平分的份額。',['raise','raise','call','call'])},
    {title:'整體打得更多，JT 卻常常過牌',paragraphs:[
      '回頭看小盲整個範圍，翻前開池的那桌反而比較常打半池，將近 56%。可是這一組 JT 只剩 13.6%。',
      '小盲先 limp，這組 JT 會有將近 77% 打半池。大盲如果拿 QJ 或 A9 跟注，小盲都還領先。現在換成大盲帶了更多 J9 和 87 進來，想拿同樣一手 JT 收費，就得先問多出來的強牌有多少。'
    ],chart:chart('小盲打 10bb，整段範圍和這組 JT 分開看',()=>[
      ...routes('全範圍',pairs,id=>tableRate(id,'R10')),
      ...routes('JT',pairs,id=>rate(id,jacks,'R10'))
    ],'大盲遇到過牌也有不同的打法。拿 J🔷9❤️，第一種情況約四分之三會過牌，第二種只剩兩成左右。',['raise','raise','raise','raise'])},
    {title:'真正能向哪些 8x 收費？',paragraphs:[
      '拿一手比 JT 弱、又有機會跟注的 A8 來看。兩桌都有大約十組 A8 走到轉牌。你打 10bb，大盲自己隔離加注那桌，光是跟注就有約 9.5 組。換成大盲翻前跟注，剩約 3.5 組會跟。',
      '換成 Q8，方向反過來。大盲翻前跟注進來的 Q8 比較多，即使他拿到 Q8 之後比較常棄牌，最後留下來跟注的 Q8 還是稍多一點。',
      '把大盲所有跟注的牌算在一起。小盲先 limp，JT 被跟後約有 59% 勝率。小盲先開池，剩約 54%。差別除了哪些一對願意跟，也跟大盲拿強牌時會不會加注有關。'
    ],chart:chart('JT 打半池以後，大盲願意跟注的 A8 和 Q8 各有幾組？',()=>
      ['A8','Q8'].flatMap(rank=>routes(rank,matchSeven,id=>afterHalf(id,rank,'C'))),
      '先乘上每組牌走到轉牌的頻率，再乘上面對 10bb 的跟注頻率。','call',' 組')},
    {title:'那六組葫蘆，一組都沒加注',paragraphs:[
      '固定小盲翻前開池。轉牌換成 2♠️，大盲有九組 87。對上 10bb，大約 7.7 組直接推回來。河牌還可能出現讓兩對很難繼續的牌。像是 9，一張 J 或 6 就能湊成順子。',
      '再把轉牌換回 7♠️。大盲只剩六組 87，現在全是葫蘆，即使河牌出 9，也不怕對手的順子。這六組全部留在跟注範圍裡。JT 的河牌如果沒有改善，連大盲只跟注的範圍都不能小看。'
    ],chart:chart('固定小盲開池，大盲拿 87 面對 10bb 的選擇',()=>
      ['C','RAI'].flatMap(code=>[matchBlank,matchSeven[1]].map((id,i)=>[
        boardText(i?'7s':'2s')+(code==='C'?' 跟注':' 全下'),afterHalf(id,'87',code)
      ])),'前後兩張牌面能拿到的 87 總數不同。直接加總，可以驗算每一張轉牌各有幾組。',['call','call','jam','jam'],' 組')},
    {title:'回到小盲，實戰先看哪裡？',paragraphs:[
      '如果只能記得一件事，就記大盲對 limp 有免費看翻牌的選項。大盲看起來很喜歡玩的 J9 和 87，不一定都會拿去加注。從這個選項想回去，就比較容易重建兩段範圍。',
      '反過來，看到 JT 的下注頻率相差超過 60%，先不用急著把它分成必打跟必過。實際上兩邊打半池跟過牌的 EV 都很接近。這裡用 JT 來找到兩段範圍的差異，遇到另一手牌，再重新看有哪些更弱的牌會跟注。'
    ],chart:chart('J♠️T☘️ 打半池比過牌多賺多少？',()=>routes('差額',pairs,id=>gain(id,jacks,'R10','X',3)),
      '差距只有 0.01bb 左右或更小。最常用的打法偶爾少一點 EV，可能來自收斂誤差。','raise','bb')}
  ],
  transfer:'還是小盲自己開池，改拿 T♠️9♠️，剛才的十二組 J9 和六組 87 都要跟著改嗎？',
  resolution:'手上不再有 J，改成拿走一張 9。四張 J 乘以三張 9，還是十二組。87 也一張都沒擋到。反過來，96 從十六組上限變成十二組。這些是發牌可能性，下一步還要乘上大盲各自的行動頻率。',
  rule:'比較同樣大小的底池，先還原雙方翻前可以怎麼打，再算牌面和手牌拿掉哪些組合。'
});

const nuts='QsJs',straights=[sevens,jacks,nuts],jEight='Jh8c';
const ranks=['T 高順','J 高順','Q 高順'];
const byStraight=read=>straights.map((h,i)=>[ranks[i],read(h,i)]);
const top=dealLesson(nine,nuts,[nine+'-X',flop,called],{
  id:'blind-ten-queen',title:'三手順子，最大的那一手為什麼先過牌？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','QJs','四連張','慢打'],
  holding:'QsJs',
  intro:'30bb，你在小盲 limp，大盲加到 3.5bb，你跟注。翻牌 T❤️8🔷7☘️，你領打 6bb，大盲跟注。轉牌 9♠️，底池 20bb，兩家各剩 20.5bb。這次小盲手上是 Q♠️J♠️。',
  question:'大盲拿到一張 J 就有 J 高順。如果想拿這些牌的價值，轉牌該收多少？',
  feedback:'在這條路上，這組 QJ 每次都過牌。先別急著把它記成大順要慢打。我們把 T 高順、J 高順也放進來，看看大盲拿一樣的牌，三手各自能贏多少。',
  sections:[
    {title:'大盲只需要一張牌，小盲卻有三種順子',paragraphs:[
      '小盲拿 7❤️6❤️，用 6 接上桌面的 789T。大盲拿一張 6 就能平分，拿一張 J 就能領先。小盲改拿 J♠️T☘️，現在對方的 6 輸給我們，普通的 J 多半只能平分。',
      '換成 Q♠️J♠️，兩張底牌一起用，組成 89TJQ。大盲原本可以靠一張 J 平分的牌，現在幾乎都輸給我們了。這是同一個順子牌面上，要先分清楚的三層。'
    ],chart:chart('小盲的三手順，對上大盲翻牌跟注範圍的 equity',()=>byStraight(h=>pct(equity(nine,h))),
      '每一列都重新扣掉小盲拿走的牌。例如小盲有 6，大盲比較少拿到另一手 T 高順。','call')},
    {title:'把最常用的打法各挑一個出來',paragraphs:[
      'T 高順約有 97% 打 10bb。到了 J 高順，同樣的 10bb 幾乎不打了，改成打 2bb 或 5bb，兩種頻率很接近。再往上一層，Q 高順竟然每次都過牌。',
      '如果覺得這個方向很奇怪，先站到大盲那邊。轉牌拿 J❤️8☘️，看到小盲打半池，自己手上已經有 J 高順。碰到剛才三手裡的哪一手，你會最想把底池打大？'
    ],chart:chart('同一張 9♠️，小盲這三手牌各自最常怎麼打？',()=>
      [['76 打 10bb',rate(nine,sevens,'R10')],['JT 打 2bb',rate(nine,jacks,'R2')],['QJ 過牌',rate(nine,nuts,'X')]],
      'JT 還有 47.6% 打 5bb。三列各看一手牌，分母不同。',['raise','raise','call'])},
    {title:'只換小盲的底牌，大盲還是 J❤️8☘️',paragraphs:[
      '小盲拿 76，河牌發 J 可以平分，其他牌都輸。三張 J 各拿半個底池，折算只有 3.41%。換成 JT，兩家每張河牌都平分。最後換成 QJ，現在改成只剩三張 Q 會平分，其他牌都是小盲獨贏。',
      '這就是 QJ 有趣的地方。大盲有能力跟注的 J，也是他看到過牌後可能願意自己下注的牌。即使他過牌，多數河牌也不會改變兩手牌的相對強弱。',
      '試著把大盲換成 K☘️J☘️。再發一張 Q 看看。這次他用 K 接在上面，反而會超車。遇到 8♠️8☘️ 也要留意，公共牌再配對就可能讓大盲補成葫蘆或四條。'
    ],chart:chart('固定大盲拿 J❤️8☘️，小盲可以分到多少底池？',()=>byStraight(h=>
      duels(nodes[nine].board,h,jEight)[0][1]),
      'JT 的 50% 全部來自平分。這手沒有任何一張河牌能獨贏。','call'),
      riverStudy:{board:nodes[nine].board,seats:['SB','BB'],hands:[straights,[jEight,'KcJc','8s8c']],initial:'Qd'}},
    {title:'過牌之後，還能多拿多少價值？',paragraphs:[
      '先做一個簡單的比較。假設兩家從現在開始都不再放籌碼，QJ 的 equity 約 96.5%，乘以 20bb，平均可以拿回 19.3bb。現在讓小盲過牌，後面兩家都照原本的策略打，過牌的 EV 卻有 30.43bb。',
      '多出來的 11bb 左右從哪裡來？小盲過牌，大盲的整段範圍約有一半會下注。剛才那手 K☘️J☘️ 有接近八成打 5bb。大盲就算過牌，河牌也還有一個底池可以拿價值。',
      '這個差額把對手主動下注、小盲後續的加注和河牌上的決策全算在一起。光看差額，沒辦法說其中幾個 bb 一定來自大盲詐唬。'
    ],chart:chart('直接攤牌的平均份額，和小盲先過牌的 EV',()=>straights.flatMap((h,i)=>[
      [ranks[i]+' 攤牌',round(equity(nine,h)*nodes[nine].pot)],
      [ranks[i]+' 過牌',round(suitDecision(nine,h).ev[0])]
    ]),'左邊假設沒有人再下注。右邊只固定小盲過牌，仍會走完後面的行動。',['call','raise','call','raise','call','raise'],'bb')},
    {title:'有慢打的理由，就一定要慢打嗎？',paragraphs:[
      '剛才只能說過牌以後還有錢可以賺。現在改跟直接下注比。QJ 打 2bb，EV 只比過牌少約 0.15bb。打半池就差了 1.19bb。一次把 20.5bb 都推進去，差距擴大到 2.25bb 左右。',
      '想像大盲手上一張 J 或 6 都沒有。小盲直接推，他可以把大量的一對棄掉。小盲先過牌，他還有機會拿其中一些牌主動下注，或是等到河牌再跟注。QJ 願意讓這些牌多看一張，也就多留了一次讓大盲投入籌碼的機會。'
    ],chart:chart('小盲拿 Q♠️J♠️，過牌比直接下注多賺多少？',()=>
      ['R2','R5','R10','RAI'].map((code,i)=>[['打 2bb','打 5bb','打 10bb','全下'][i],gain(nine,nuts,'X',code,3)]),
      '四個數字都和過牌比。打 2bb 和直接全下，讓對手面對的決定差很多。','raise','bb')},
    {title:'這個例子有一個很重要的限制',paragraphs:[
      '回頭看翻牌。小盲拿這組 QJ 會有 95.2% 過牌，只有 0.6% 領打 6bb。換句話說，這手牌走到我們剛才討論的地方，只剩約 0.006 組。相同的 6bb，76 有 92.2% 會打，JT 則是每次都打。',
      '所以這個例子很適合拿來理解慢打的條件，卻不適合拿來猜小盲過牌以後是不是經常有 QJ。實戰想算大盲拿著一張 J 有多常遇上更大的順子，要從翻牌的 6bb 開始算，不能從轉牌的 100% 過牌開始算。'
    ],chart:chart('已經看到翻牌，小盲拿這三組牌有多常打 6bb？',()=>
      [sevens,jacks,nuts].map(h=>[boardText(h),rate(flop,h,'R6')]),
      '這一張看的是翻牌。當時桌上還沒有 9，小盲拿 QJ 只有兩張高牌加卡順。','raise')}
  ],
  transfer:'如果對手只要看到過牌就 check back，還能拿剛才的 30.43bb 來估 QJ 過牌的收益嗎？',
  resolution:'不能。大盲原本有不少 J 願意先下注，現在這部分收入會改變。要再看他面對你直接下注會不會跟，以及哪些河牌讓你有機會一次拿到 20.5bb。只知道轉牌的過牌率，還無法重算慢打的收益。',
  rule:'慢打要看兩件事。送一張牌有多容易被反超，過牌又能讓哪些牌多投入籌碼。估算這種打法出現幾次，記得從前一街開始。'
});

const tenOnSeven=paired+'-vs-R10',tenOnTwo=blank+'-vs-R10',halfPots=[tenOnTwo,tenOnSeven];
const twoEights=['As8c','8h6d'],bluffCatchers=[...twoEights,queen];
const backToTwo=read=>['8h6d',queen].flatMap(h=>halfPots.map((id,i)=>[boardText(h)+' · '+boardText(i?'7s':'2s'),read(id,h)]));
const eights=dealLesson(tenOnSeven,twoEights[1],[tenOnTwo,paired,blank,called],{
  id:'blind-ten-eights',title:'跟半池只需要 25%，為什麼 33.5% 的 86 要棄牌？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','底池賠率','隱含賠率','86o','QJo','A8o'],
  focusByNode:{[paired]:'JTo',[blank]:'JTo'},
  holding:'8h6d',
  intro:'30bb，小盲 limp，你在大盲拿 8❤️6🔷 加到 3.5bb，小盲跟注。翻牌 T❤️8🔷7☘️，小盲領打 6bb，你跟注。轉牌 7♠️，小盲在 20bb 裡打 10bb，還剩 10.5bb。',
  question:'大盲有一對 8 加上桌面的公對，還能等一張 9。換成 A♠️8☘️ 或 Q❤️J🔷，你覺得哪一手比較有理由跟？',
  feedback:'這組 86 每次都棄牌，A8 幾乎都跟。最容易漏掉的是 QJ，對上小盲這一注的 equity 最低，卻每次都會跟。',
  sections:[
    {title:'先固定小盲已經打了半池',paragraphs:[
      '拿 86 跟 A8 比，一手有卡順，一手有 A 踢腳。算到攤牌，兩手的權益差不到 0.02%。換成 QJ，只有約 24%。',
      '這裡要用小盲打 10bb 的範圍來算。假如把小盲在轉牌選擇過牌的牌也放進去，即使底牌和公共牌一模一樣，算出來的數字也不能直接拿來決定這一注要不要跟。'
    ],chart:chart('面對小盲打 10bb，大盲的 equity',()=>faces(bluffCatchers,h=>pct(equity(tenOnSeven,h))),
      '這三手都實際跟過翻牌的 6bb。轉牌固定 7♠️，每一手都重新扣掉撞牌組合。','call')},
    {title:'25% 這個數字怎麼用？',paragraphs:[
      '現在底池裡有 30bb，跟注要再放 10bb，跟完一共是 40bb。假設從這一步開始不准再下注，用 10 除以 40，剛好需要 25%。',
      '把每手牌的 equity 乘以 40bb，再扣掉剛才付的 10bb。這樣算，兩手 8 跟注都能多賺 3.4bb 左右。QJ 差了約 0.45bb，應該要棄牌。'
    ],chart:chart('假設跟完就攤牌，跟注比棄牌多賺多少？',()=>{
      const {due,final}=price(tenOnSeven);
      return faces(bluffCatchers,h=>round(equity(tenOnSeven,h)*final-due));
    },'先暫時拿掉河牌的下注，才能看到剩下那 10.5bb 對三手牌各有多少影響。','call','bb')},
    {title:'現在把河牌放回去',paragraphs:[
      '跟完之後底池 40bb，最多還可以再打 10.5bb。大盲沒進步，河牌又碰到全下，有時明明拿著比較好的牌卻只能棄牌。有時跟注抓詐，碰到更大的兩對還得再輸 10.5bb。',
      '另一面，如果大盲在河牌補成很強的順子，遇到小盲願意再投入籌碼，就有機會比直接攤牌多賺。對一手只差 0.45bb 的牌來說，多贏幾次就有可能改變決定。',
      '把原解的跟注 EV 放回來看。86 從正 3.41bb 變成負 0.11bb，A8 只比棄牌多約 0.009bb。QJ 反而多賺約 0.046bb。'
    ],chart:chart('保留河牌的行動，跟注比棄牌多賺多少？',()=>
      faces(bluffCatchers,h=>gain(tenOnSeven,h,'C','F',3)),
      '差額已經包含所有河牌的後續決策。不能只拿其中一種河牌來解釋全部的差距。','call','bb')},
    {title:'看起來很想要的 9，真的有用嗎？',paragraphs:[
      '先發給小盲 J♠️T☘️。這是小盲打半池時常見的牌，對上這組 86，光是 JT 就佔了約六分之一。',
      '大盲拿 86，先數四張 9？發一張 9，自己用 6 做出 T 高順，小盲用 J 做出 J 高順。換成河牌 6，大盲有 8 和 6 兩對，但桌面本來就有一對 7。最後還是 8 和 7 兩對，打不贏小盲的 T 和 7。真正能贏的只剩兩張 8。',
      '拿 A8 還多三張 A。換成 QJ，四張 9 全都能贏，三張 Q 也有用。這次小盲拿 J 成順，反而有可能在大盲拿到 Q 高順時願意打光。這就是兩手卡順隱含賠率不同的地方。'
    ],chart:chart('小盲固定拿 J♠️T☘️，大盲還有多少 equity？',()=>
      faces(bluffCatchers,h=>duels(nodes[paired].board,h,jacks)[0][1]),
      '44 張河牌，A8 贏五張，86 贏兩張，QJ 贏七張。換小盲拿 T9，再看一次河牌 9。','call'),
      riverStudy:{board:nodes[paired].board,seats:['BB','SB'],hands:[bluffCatchers,[jacks,'Tc9d','Ts8s']],initial:'9h'}},
    {title:'如果轉牌沒有配對呢？',paragraphs:[
      '換成小盲拿 T♠️8♠️，翻牌已經有兩對。轉牌發 2♠️，大盲拿 QJ，就算河牌發 Q 或 J，也贏不了 T 和 8 兩對，只剩四張 9。',
      '轉牌發 7♠️，河牌再發 Q。大盲用手上的 Q 加上桌面的 7，湊成 Q 和 7 兩對，現在贏過 T 和 8 了。河牌 J 也一樣能贏。原本沒用的六張高牌，現在都能讓你反超。',
      '不過，小盲拿 T8 在這兩張轉牌打半池的比重也不同。轉牌 7♠️，大盲拿 QJ 面對半池，遇到 T8 的比例大約只剩一半。只看這一手對局，很容易高估公對帶來的幫助。'
    ],chart:chart('對上 T8 能贏多少，和遇到 T8 有多常，分開算',()=>[
      ...halfPots.map((id,i)=>[boardText(i?'7s':'2s')+' 對 T8',duels(nodes[id].board,queen,'Ts8s')[0][1]]),
      ...halfPots.map((id,i)=>[boardText(i?'7s':'2s')+' 遇到 T8',share(range(id,queen),x=>x.key.startsWith('T8'))])
    ],'前兩列固定一組 T8 算大盲的 equity。後兩列算全部 T8 佔小盲下注範圍的比例。',['call','call','raise','raise'])},
    {title:'換回整段範圍，局部的優勢還在嗎？',paragraphs:[
      '看完 T8，很自然會猜 QJ 在 7♠️ 有比較多 equity。結果放回整段範圍，反而比 2♠️ 少了一點。雖然兩張高牌現在都能打贏 T8，但小盲還有其他牌，而且各自出現的次數也變了。',
      '86 在 2♠️ 有 36% 的 equity，到了 7♠️ 還有約 33.5%。兩個數字都高過剛才算的 25%。如果照這條線決定跟棄，兩次都會選跟注。'
    ],chart:chart('同樣跟 10bb，換一張轉牌的 equity',()=>backToTwo((id,h)=>pct(equity(id,h))),
      '四個情況都還有河牌可以打。25% 只是在後面不再下注時，剛好不賺不賠的門檻。',['call','call','raise','raise'])},
    {title:'真正要帶到牌桌上的是哪個差別？',paragraphs:[
      '86 在 2♠️ 跟注比棄牌多約 0.9bb，還常常直接推。換到 7♠️，跟注和全下都比棄牌差。同樣一張 9 會讓兩家一起成順，同樣一張 6 卻不一定能讓自己拿到更好的兩對。',
      'QJ 的差額小很多，兩邊都接近跟棄的邊界。要記的是這兩手牌能拿價值的河牌有什麼不同，以及拿到一手勉強能攤牌的 8 時，對手還能不能再用一注讓你棄牌。'
    ],chart:chart('兩張轉牌各算一次，跟注比棄牌多賺多少？',()=>backToTwo((id,h)=>gain(id,h,'C','F',3)),
      '在 2♠️ 上，86 全下比棄牌約多賺 0.909bb，跟注和全下很接近。QJ 跟注和棄牌只差 0.008bb 左右。',['call','call','raise','raise'],'bb')}
  ],
  transfer:'如果小盲轉牌打的 10bb 已經是最後的籌碼，還能直接套用剛才的跟注範圍嗎？',
  resolution:'先假設小盲打的牌完全不變，而且跟完就攤牌，這時才可以直接拿 25% 判斷。86 可以跟，QJ 要棄。真實牌局剩下的籌碼不同，小盲願意打進去的牌也可能改變，還要重新估一次範圍。',
  rule:'先算跟完就攤牌的價格，再數哪些河牌能向更弱的牌拿價值，哪些河牌贏了也可能被迫棄牌。'
});

const checkNine=nine+'-X',afterFive=checkNine+'-vs-R5';
const bigNine=direct+'9s',checkOpen=bigNine+'-X';
const aceJack='AcJc',jackNine='Jd9h',sameJack=[aceJack,jackNine];
const onePair=r=>r.key.startsWith('Q9');
function shareAfterCheck(keep){
  return faces(sameJack,h=>share(range(checkNine,h),keep));
}

const pricesOnNine=[afterFive,checkOpen+'-vs-R5'];
const queenNineCalls=read=>pricesOnNine.flatMap((id,i)=>sameJack.map(h=>[
  (i?'開池':'limp')+' 對 '+boardText(h),read(id,h,replyMass(id,h,'C',c=>handClass(c).startsWith('Q9')))
]));
const nines=dealLesson(checkNine,aceJack,[...pricesOnNine,nine,called,checkOpen,bigNine,first+'-vs-R6'],{
  id:'blind-ten-nine',title:'兩手都是 J 高順，為什麼 AJ 打 5bb，J9 卻 check back？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','四連張','AJs','J9o','阻擋效應'],
  replyStudy:{id:afterFive,combo:aceJack},
  focusByNode:Object.fromEntries([...pricesOnNine,nine,bigNine].map(id=>[id,'Q9o'])),
  holding:'AcJc',
  intro:'30bb，小盲 limp，你在大盲拿 A☘️J☘️ 加到 3.5bb，小盲跟注。翻牌 T❤️8🔷7☘️，小盲先打 6bb，你跟注。轉牌 9♠️，小盲過牌。底池 20bb，還有 20.5bb 可以打。',
  question:'如果手上換成 J🔷9❤️，現在最大的五張牌還是 789TJ。多出來的那張 9，會影響你能向哪些牌收費嗎？',
  feedback:'大盲拿 AJ 有九成以上會打 5bb，J9 卻幾乎每次都過牌。先把大盲拿來湊順子的 J 固定，看看另外一張牌擋住了什麼。',
  sections:[
    {title:'順子一樣大，對整段範圍的 equity 也差不多',paragraphs:[
      '小盲在這張 9♠️ 上只有約 2% 會過牌。現在既然看到過牌，就只看這一小段。大盲拿 AJ 有約 84% 的 equity，換成 J9 也有 83% 左右。',
      '兩手都有一張 J，能擋掉一部分 QJ，也少碰到一些會平分的 J。比較不直覺的地方，是換掉另外一張牌，竟然會讓兩手的下注頻率差了九成以上。'
    ],chart:chart('大盲拿到 J 高順，這兩手牌有多常打 5bb？',()=>[
      ...sameJack.map(h=>[boardText(h)+' 權益',pct(equity(checkNine,h))]),
      ...sameJack.map(h=>[boardText(h)+' 下注',rate(checkNine,h,'R5')])
    ],'前兩列先算發完河牌能分到多少。後兩列只看小盲過牌後，大盲有多常打四分之一池。',['call','call','raise','raise'])},
    {title:'手上的 9，剛好拿掉小盲很多可以跟的牌',paragraphs:[
      '把轉牌先遮起來。翻牌 T87，小盲拿 Q9 或 K9 都有雙頭順。拿 T9 或 98，除了順子聽牌還有一對。這四類牌都有機會主動領打 6bb。',
      '轉牌發 9，前兩手湊成一對，後兩手湊成兩對。桌面只差一張就有順子，小盲拿這些牌先過牌，很合理。結果大盲拿 AJ 看到過牌，小盲有接近一半的範圍都帶一張 9。',
      '大盲自己拿走 9❤️，桌上又有 9♠️，小盲只剩兩張 9 可以用。小盲過牌範圍裡，帶 9 的手牌從將近 47% 降到 37% 左右。'
    ],chart:chart('換掉大盲的 A，小盲過牌的牌裡還剩多少 9？',()=>[
      ...shareAfterCheck(r=>r.key.includes('9')).map(([h,v])=>[h+' 對 9x',v]),
      ...shareAfterCheck(onePair).map(([h,v])=>[h+' 對 Q9',v])
    ],'Q9 包含在 9x 裡。這四列都先扣掉大盲手上的兩張底牌，再依小盲一路打到過牌的頻率加權。',['call','call','raise','raise'])},
    {title:'擋住 9 之前，先確認那手牌真的會跟',paragraphs:[
      '假設對方拿一對 9 全部棄牌，J9 擋住的反而是棄牌。現在讓大盲真的打出 5bb，看小盲的選擇。',
      '小盲拿 Q🔷9☘️ 每次都跟注。換成 K♠️9☘️，卻有約 98% 棄牌。兩手牌都只有一對 9，明明 K 踢腳大一點，怎麼反而比較難跟？',
      '先別把它記成 K9 一律棄。換成 K☘️9🔷，小盲就有約 37% 跟注，另外約兩成全下。只有 K9 在邊界附近。同樣是圖上這兩組，Q9 跟注比棄牌多 1.77bb 左右，K9 則少約 0.02bb。'
    ],chart:chart('面對 5bb，小盲平跟的頻率',()=>faces(['Qd9c','Ks9c',nuts],h=>rate(afterFive,h,'C')),
      '最後一手是目前最大的順子，也會平跟。讀到小盲沒有加注，還不能直接排除 QJ。','call')},
    {title:'牌面多一張 J，Q 和 K 的差別就出現了',paragraphs:[
      '大盲固定拿 A☘️J☘️。河牌發 J，桌面變成 789TJ。小盲拿 K9，兩家平分。換成 Q9，小盲可以把 7 換成 Q，直接贏過大盲的 J 高順。',
      '同一張 Q 也會擋到大盲的 QJ。不過 Q9 能跟，不會只靠這三張 J。小盲要面對的是大盲打 5bb 的整段範圍，裡面還包括現在就輸給一對 9 的詐唬。',
      '這也說明，打 5bb 想讓對手跟注的時候，要檢查自己有沒有擋到 Q9 這些牌。只看自己擋不擋更大的順子，會少算一件事。'
    ],chart:chart('A☘️J☘️ 對上小盲這幾手牌的 equity',()=>duels(nodes[nine].board,aceJack,'Qd9c','Ks9c',jacks,nuts),
      '小盲拿 JT 時，兩家每張河牌都平分。小盲拿 QJ 時，大盲只剩河牌 Q 能分到一半。','call'),
      riverStudy:{board:nodes[nine].board,seats:['BB','SB'],hands:[sameJack,['Qd9c','Ks9c',jacks,nuts]],initial:'Jh'}},
    {title:'大盲下注後，最強的牌都會加注嗎？',paragraphs:[
      '大盲拿 AJ 打 5bb，小盲約有 69% 平跟，另外約 10% 會推。再把這兩段分開，AJ 對平跟範圍只有約八成的 equity，對全下範圍居然超過九成。',
      '回頭看剛才那手 QJ。小盲拿這組最大的順子會平跟，讓大盲有機會在河牌再下注。反過來，小盲拿 T☘️9🔷 兩對有將近四成會推。假如大盲拿 J 以外的牌，還要面對這些全下，不能看見加注就只給對方最大的順子。'
    ],chart:chart('大盲拿 A☘️J☘️ 打 5bb，平跟和全下各留下什麼？',()=>{
      const {call,raise}=replyEquity(afterFive,aceJack);
      return [['小盲平跟',pct(call.share)],['小盲全下',pct(raise.share)],
        ['對平跟的權益',pct(call.equity)],['對全下的權益',pct(raise.equity)]];
    },'前兩列的分母包括小盲的棄牌。後兩列分別對平跟或全下的牌算到攤牌。',['call','jam','call','jam'])},
    {title:'回到小盲自己開池，9 仍然有一樣的影響嗎？',paragraphs:[
      '再打一次。改成小盲開到 3.5bb，大盲跟注。翻牌一樣小盲打 6bb，大盲跟。轉牌同一張 9♠️，小盲過牌。',
      '這次小盲的過牌率有 18% 左右。大盲拿 J🔷9❤️，剩下的 Q9 只佔小盲過牌範圍約 3%，跟剛才的 12% 已經差很多。拿同一組 J9，大盲打 5bb 的頻率從不到 1% 變成超過九成。'
    ],chart:chart('兩家交換翻前主動權，J🔷9❤️ 還會過牌嗎？',()=>[
      ...routes('小盲過牌',[nine,bigNine],id=>tableRate(id,'X')),
      ...routes('J9 打 5bb',[checkNine,checkOpen],id=>rate(id,jackNine,'R5'))
    ],'前兩列看小盲整段範圍，後兩列是小盲已經過牌，大盲剛好拿著這組 J9 的選擇。',['call','call','raise','raise'])},
    {title:'同一張 9❤️，真的都會擋掉三分之一的 Q9 嗎？',paragraphs:[
      '桌上已經有 9♠️。大盲再拿走一張 9，還有兩張 9 可以發給小盲。如果三種花色一樣常走到這裡，應該會少掉三分之一的 Q9。',
      '先看小盲 limp 的那桌。大盲從 AJ 換成 J9，小盲拿 Q9 過牌再跟 5bb 的組合從 0.23 組多，降到約 0.15 組。少了約 35%，跟剛才的估計很接近。',
      '換成小盲開池，卻只少了約 6%。因為這次小盲拿著 9❤️ 的 Q9，本來就很少過牌再跟注。拿走這一張 9，影響當然小得多。'
    ],chart:chart('大盲都打 5bb，小盲有幾組 Q9 會過牌跟注？',()=>
      queenNineCalls((id,h,m)=>round(m,4)),
      '翻前、翻牌和轉牌的頻率都算進去。小盲 limp 那桌，大盲拿 J9 很少打 5bb，這裡沿用小盲對 5bb 的回應做比較。','call',' 組')},
    {title:'剩下的 Q9，在跟注範圍裡有多重要？',paragraphs:[
      '我們剛才只看 Q9。現在把大盲固定成 AJ，兩桌小盲願意過牌跟注的 Q9 都在 0.24 組左右。既然組數這麼接近，拿走一張 9 的影響怎麼會差那麼多？',
      '小盲 limp 那桌，過牌本來就很少見。大盲拿 AJ，光是 Q9 就占小盲跟注範圍約四分之一。換成 J9，這個比例降到 18% 左右。小盲開池那桌有更多其他牌也會過牌跟注，Q9 只占約 5%，換牌前後幾乎一樣。'
    ],chart:chart('只看小盲願意跟注 5bb 的牌，Q9 占幾成？',()=>
      queenNineCalls((id,h,m)=>pct(m/replyMass(id,h,'C'))),
      '分母是小盲拿所有牌過牌跟注的組合數。這次把兩對和順子也算在分母裡。','call')},
    {title:'一張阻擋牌的作用，取決於對手有哪些牌',paragraphs:[
      '小盲先 limp，過牌的牌裡面剛好留下很多 Q9 和 K9。大盲的 9 擋掉一部分願意跟注的牌，拿 J9 過牌比打 5bb 多賺約 0.18bb。',
      '換成小盲開池，整個範圍改變，打 5bb 反而多賺約 0.04bb。差距不大。兩手真正值得一起記的，是為什麼同樣拿一張 9，放在不同的範圍裡，會影響不同的跟注組合。'
    ],chart:chart('大盲拿 J🔷9❤️ 打 5bb，比 check back 多賺多少？',()=>
      routes('差額',[checkNine,checkOpen],id=>gain(id,jackNine,'R5','X',3)),
      '改變翻前行動，到了轉牌，雙方的範圍都換了。這個差額包含所有後續行動。','raise','bb')}
  ],
  transfer:'回到小盲先 limp 的牌局，把大盲的 A☘️J☘️ 換成 Q❤️J🔷。小盲的 Q9 還剩多少？',
  resolution:'大盲拿 AJ，小盲過牌的牌裡有 16.6% 是 Q9。換成 QJ，拿走一張 Q，剩約 13.7%。如果改拿 J9，拿走的是一張 9，剩約 12.3%。因為桌上本來就有一張 9，這次少掉一張 9 的影響更大。',
  rule:'拿同樣大的順子，先列出對方會跟的弱牌，再看另外一張底牌擋住幾組。換一條翻前路線，要重新列一次。'
});

export const blindTen=[seven,jack,top,eights,nines];
