import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {replyMass,shoveResult} from './turn-responses.js';
import {chart} from '../../lesson-chart.js';
import {suitDecision} from '../../suit-decisions.js';
import {dealLesson} from '../../lesson-study.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {madeCategory} from '../../runout.js';
import {duels,step} from '../flop/ring-single-study.js';
import {equity,faces,gain,pct,range,rate,round,share} from './seated-evidence.js';
import {blank,called,direct,first,king,nine,paired,twoKing,pairOfTurns} from './blind-ten-lines.js';
import {routes,tableRate} from './blind-turn-evidence.js';

const checks=twoKing.map(id=>id+'-X'),small=checks.map(id=>id+'-vs-R2');
const aceNine='Ac9c',diamonds='Ad5d',queenFive='Qh5h';

const ace=dealLesson(checks[1],aceNine,[checks[0],...small,...twoKing,called],{
  id:'blind-ten-ace-nine',title:'小盲過牌，大盲拿 A9 打 2bb，想讓誰跟注？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','A9s','同花聽牌','雙頭順'],
  replyStudy:{id:small[1],combo:aceNine},
  focusByNode:Object.fromEntries([...small,...twoKing].map(id=>[id,'A5s'])),
  holding:'Ac9c',
  intro:'30bb，小盲 limp，你在大盲拿 A☘️9☘️ 加到 3.5bb，小盲跟注。翻牌 T❤️8🔷7☘️，小盲打 6bb，你跟注。轉牌 K🔷，小盲過牌。底池 20bb，兩家還有 20.5bb。',
  question:'現在可以免費看河牌，為什麼還要拿 A high 打十分之一池？如果轉牌換成 2♠️，這一注想達到的效果還一樣嗎？',
  feedback:'把兩張轉牌的大盲整體策略擺在一起，打 2bb 的比例都在 36% 左右。可是單獨看 A9，兩邊相差超過 40%。先看看要遇到什麼情況，大盲才有機會下注。',
  sections:[
    {title:'一樣是 36%，有一邊其實很少看得到',paragraphs:[
      '小盲跟到轉牌，遇到 2♠️ 有約 41% 過牌。換成 K🔷，小盲更常自己打，過牌只剩 7.6% 左右。所以兩張轉牌都有三成多打 2bb，只能說看到小盲過牌以後，大盲打這個尺寸的頻率很接近。',
      '現在退回剛發轉牌，兩家都還沒行動。2♠️ 上，先碰到小盲過牌，再碰到大盲打 2bb，機會約是 41% 乘以 36%，將近 15%。同樣的算法換到 K🔷，連 3% 都不到。'
    ],chart:chart('看見小盲過牌以後，和剛發出轉牌時，各有多少機會看到這一注？',()=>[
      ...pairOfTurns('過牌後',checks,id=>tableRate(id,'R2')),
      ...pairOfTurns('兩步都發生',checks,id=>pct(nodes[nodes[id].parent].actions.find(a=>a.code==='X').freq*
        nodes[id].actions.find(a=>a.code==='R2').freq))
    ],'兩組都看大盲的完整範圍。後兩列把先看到小盲過牌的機會也算進去，兩個機率要相乘。',['raise','raise','call','call'])},
    {title:'單獨拿出 A☘️9☘️，看到的卻是另一個方向',paragraphs:[
      '小盲已經過牌，這組 A9 在 2♠️ 上只有約 35% 打 2bb。K🔷 上有 81%。有趣的是，兩邊的 equity 都接近三分之二。',
      '為什麼 A high 有這麼多 equity？扣掉手上的 A☘️9☘️，小盲過牌的牌裡，兩邊都還有約七成連一對都沒有。A9 現在常常領先，就算落後，也有機會靠 6 或 J 反超。'
    ],chart:chart('大盲拿 A☘️9☘️，對過牌範圍的 equity 和打 2bb 的頻率',()=>[
      ...pairOfTurns('權益',checks,id=>pct(equity(id,aceNine))),
      ...pairOfTurns('打 2bb',checks,id=>rate(id,aceNine,'R2'))
    ],'A9 在 2♠️ 還有約四成過牌、四分之一打 5bb。只看 2bb，其他兩種選擇就看不到了。',['call','call','raise','raise'])},
    {title:'先分開看棄牌和跟注',paragraphs:[
      '打 2bb 進 20bb 的底池，小盲只要再跟 2bb 就有機會分到 24bb。這個價格很便宜。可是 K🔷 上大盲拿著這組 A9，小盲仍然會棄掉過半的牌。',
      '再看願意跟的部分。2♠️ 上大盲被跟之後還有約 74% 的 equity，K🔷 上卻只剩 47%。同樣拿 A high 下注，在 2♠️ 上能向哪些聽牌拿價值？換成 K🔷，被跟注時已經落後，還得看能打掉哪些更好的牌。',
      'K🔷 上大盲更常直接拿下底池，也打掉一些還有機會反超的牌。留下來跟注的那一段，能跟 A9 競爭的牌明顯多了。'
    ],chart:chart('大盲拿 A☘️9☘️ 打 2bb，小盲怎麼回應？',()=>[
      ...pairOfTurns('棄牌',small,id=>pct(replyEquity(id,aceNine).fold.share)),
      ...pairOfTurns('被跟後權益',small,id=>replyPercent(replyEquity(id,aceNine).call.equity))
    ],'前兩列是小盲棄牌率。後兩列只對小盲的跟注範圍算大盲的 equity，尚未計入河牌下注。',['fold','fold','call','call'])},
    {title:'同樣一手 A5，為什麼開始願意跟注？',paragraphs:[
      '先給小盲一組 A🔷5🔷。翻牌打過 6bb，轉牌 2♠️ 過牌，面對這一小注有四分之三會棄牌。轉牌換成 K🔷，如果小盲先過牌，碰到 2bb 反而從來不棄牌。',
      '翻牌有 8🔷，轉牌又來一張方塊。現在小盲除了三張 5 能湊對，還有九張方塊能成同花。大盲也有一些原本以為很好的河牌，現在反而會輸。'
    ],chart:chart('小盲拿 A🔷5🔷，過牌後面對 2bb',()=>[
      ...pairOfTurns('棄牌',small,id=>rate(id,diamonds,'F')),
      ...pairOfTurns('跟注',small,id=>rate(id,diamonds,'C'))
    ],'K🔷 上剩下約 11% 會過牌加注。不能把不棄牌的部分全部當成跟注。',['fold','fold','call','call'])},
    {title:'把河牌 6🔷 放上去看看',paragraphs:[
      '河牌 6🔷 讓大盲補到 T 高順，J🔷 讓大盲補到 J 高順。兩張都讓小盲補成同花。把河牌數完，小盲能贏十二張，還有五張可以平分。',
      '這五張是剩下的三張 8，還有兩張非方塊的 7。桌面配對，兩家都用到 A、K 和 T 當踢腳，手上的 9 和 5 都用不上了。',
      '再換成小盲拿 Q❤️5❤️。翻牌的紅心沒等到第二張，兩張轉牌上碰到 2bb 都直接棄牌。就算這手牌只剩六張河牌能反超，大盲小小打 2bb，也省下讓他免費看最後一張的代價。'
    ],chart:chart('A☘️9☘️ 對上 A🔷5🔷 和 Q❤️5❤️，能分到多少底池？',()=>[diamonds,queenFive].flatMap(h=>
      pairOfTurns('對 '+boardText(h),twoKing,id=>duels(nodes[id].board,aceNine,h)[0][1])),
      '前兩列固定小盲拿方塊，後兩列固定拿紅心。大盲手上都沒有方塊。',['call','call','raise','raise']),
      riverStudy:{board:nodes[king].board,seats:['BB','SB'],hands:[[aceNine],[diamonds,queenFive]],initial:'6d'}},
    {title:'下次在牌桌上，怎麼判斷這一小注？',paragraphs:[
      '拿著有機會攤牌的 A high，先找一手現在輸給你、會被你打掉、卻還有機會反超的牌。Q5 就是這一類。再找一手跟得動的弱牌，像剛才的 A5。把兩張底牌的花色補上去，可能會發現自己並沒有想像中領先那麼多。',
      '最後別漏掉過牌加注。K🔷 上，大盲拿這組 A9 打 2bb，面對小盲推回來只剩約 31% 的 equity。被跟注還有 47%，不代表遇到全下也能照樣跟。',
      '兩個尺寸一樣的下注可以有不同的理由。要不要加入自己的打法，還得跟免費看一張河牌的收益比。',
      '打 2bb 後遇到小盲全下，大盲只要再補 18.5bb，跟完底池有 61bb，需要約 30.3%。A☘️9☘️ 對這段全下約有 30.7% equity，剛好略高。如果把已經打的 2bb 又算進去，誤以為還要跟 20.5bb，這手就會從跟注變成棄牌。'
    ],chart:chart('大盲拿 A☘️9☘️ 打 2bb，比過牌多賺多少？',()=>
      pairOfTurns('差額',checks,id=>gain(id,aceNine,'R2','X',3)),
      '兩邊都只差約 0.02bb。頻率會變動，EV 接近時要保留求解誤差的可能。','raise','bb')}
  ],
  transfer:'K🔷 上拿 A☘️9☘️ 打了 2bb，面對小盲全下還要跟 18.5bb。剛才的 31% 夠不夠？',
  resolution:'跟完總共 61bb，需要約 30.3%。這組 A9 對小盲全下的範圍還有約 30.7%，剛好略高一點。原本打進去的 2bb 已經在底池裡，再拿 20.5bb 當成要跟的金額，答案就會剛好算反。',
  rule:'小注要分三步。先看能打掉哪些有機會反超的牌，再看跟注的牌有多強，最後重算面對加注的價格。'
});

const low='7h6h',eightSix='8h6d',jams=twoKing.map(id=>id+'-vs-RAI');
const shove=dealLesson(king,low,[blank,...jams,called],{
  id:'blind-ten-shove',title:'大盲棄牌率提高，全下卻少賺了 1bb？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','76s','全下','棄牌率'],
  replyStudy:{id:jams[1],combo:low},
  focusByNode:{[jams[0]]:'86o',[jams[1]]:'86o',[called]:'86o'},
  holding:'7h6h',
  intro:'30bb，你拿 7❤️6❤️ 在小盲 limp，大盲加到 3.5bb，你跟注。翻牌 T❤️8🔷7☘️，你先打 6bb，大盲跟注。轉牌 K🔷，底池 20bb，你還有 20.5bb。',
  question:'如果現在全下，大盲會比轉牌發 2♠️ 的時候更常棄牌。你覺得這一注能多賺多少？',
  feedback:'K🔷 上小盲全下約賺 4.27bb，換成 2♠️ 卻有 5.40bb。先算一件有點反直覺的事。大盲棄牌率提高，真的有比較多組牌棄掉嗎？',
  sections:[
    {title:'桌上多一張 K，哪些底牌就不可能發給大盲了？',paragraphs:[
      '先扣掉小盲手上的 7❤️6❤️。轉牌發 2♠️，大盲可以拿 K🔷9☘️ 或 K🔷8☘️。轉牌發 K🔷，這些牌就全部消失。反過來，原本跟 2♠️ 衝突的底牌可以放回來了。',
      '拿 K 跟拿 2 的牌，翻前加注跟翻牌跟注的頻率並不一樣。算到這裡，2♠️ 上大盲大約有 207 組，K🔷 上只剩 198 組左右。'
    ],chart:chart('小盲拿 7❤️6❤️ 全下，大盲各有幾組棄牌、幾組跟注？',()=>[
      ...pairOfTurns('棄牌',jams,id=>round(replyEquity(id,low).fold.mass)),
      ...pairOfTurns('跟注',jams,id=>round(replyEquity(id,low).call.mass))
    ],'把每一組牌到達這裡的頻率和跟棄頻率都乘進去。兩邊的棄牌恰巧都在 88.7 組附近。',['fold','fold','call','call'],' 組')},
    {title:'分子幾乎沒變，分母卻少了九組',paragraphs:[
      '現在用剛才的數字算一次。2♠️ 上約 88.7 組除以 207 組，K🔷 上約 88.7 組除以 198 組。後面那一個比例自然比較高。',
      '可是不要把這句話理解成大盲棄掉的是完全相同的牌。有些牌遇到 K🔷 從跟注變成棄牌，另一些牌卻剛好拿到頂對。兩邊最後加起來的組合數，才會這麼接近。'
    ],chart:chart('扣掉 7❤️6❤️，大盲面對全下的棄牌率',()=>pairOfTurns('棄牌率',jams,id=>pct(replyEquity(id,low).fold.share)),
      '這裡知道小盲的兩張牌。看整個小盲全下範圍時，大盲的平均棄牌率會略有不同。','fold')},
    {title:'大盲拿 A9 或 86，現在跟得動嗎？',paragraphs:[
      '把視角換到大盲。跟注要補 20.5bb，跟完總共 61bb，需要約 33.61% 的 equity。這時不知道小盲拿 76，所以要對小盲全部的全下範圍算。',
      '拿 A☘️9☘️，轉牌 2♠️ 剛好在邊界，有約九成跟注。K🔷 上大盲仍然有雙頭順，但 equity 掉到 30% 以下，全部棄牌。',
      '換成 8❤️6🔷。2♠️ 上還有 41% 的 equity，每次都跟。K🔷 上只剩 33.56%，看起來跟門檻幾乎相同。實際上跟比棄少約 0.03bb，大盲幾乎都棄掉了。這手一對 8，正好是小盲拿 76 全下想打掉的牌。'
    ],chart:chart('從大盲看，跟注全下會有多少 equity？',()=>[aceNine,eightSix].flatMap(h=>
      pairOfTurns(boardText(h),jams,id=>pct(equity(id,h)))),
      'A9 在 2♠️ 上的跟棄 EV 只差約 0.007bb。這種邊界手牌不要靠四捨五入後的整數判斷。',['call','call','raise','raise'])},
    {title:'再把牌翻回來，小盲不想看到哪一張 K？',paragraphs:[
      '小盲確實打掉了更多 86。可是大盲如果拿 K♠️9☘️，轉牌 2♠️，76 還有十張河牌會輸。換成 K🔷，大盲已經領先，小盲只剩兩張 7 和三張 9 能贏。小心別把 6 也算進去，河牌 6 雖然讓小盲補到兩對，卻讓大盲拿到順子。',
      '把所有手牌一起算，K🔷 上大盲棄掉的牌，原本能從小盲手上分到約 38% 的底池，比 2♠️ 上的 26% 多。這是全下的好處。代價是遇到跟注，小盲反而只剩不到兩成的 equity。'
    ],chart:chart('小盲拿 7❤️6❤️，分開看大盲棄掉和跟注的牌',()=>[
      ...pairOfTurns('對棄牌',jams,id=>pct(replyEquity(id,low).fold.equity)),
      ...pairOfTurns('對跟注',jams,id=>pct(replyEquity(id,low).call.equity))
    ],'圖上看的是小盲的 equity。對棄牌的 61.79%，代表如果讓這批牌看到攤牌，大盲原本能分到約 38.21%。',['fold','fold','call','call']),
      riverStudy:{board:nodes[king].board,seats:['SB','BB'],hands:[[low],['Ks9c',eightSix,aceNine]],initial:'6c'}},
    {title:'先只算被跟注的時候',paragraphs:[
      '兩家都打光，平均能拿回多少？2♠️ 上小盲可以分到 61bb 的 24.51%，大約 14.95bb。再減掉這次剛推出去的 20.5bb，這一部分平均虧 5.55bb。',
      '換成 K🔷，被跟注只拿回約 12bb。每遇到一次跟注，平均就要少 8.49bb。兩邊都常常用 76 全下，被跟的代價卻差了將近 3bb。'
    ],chart:chart('只看大盲跟注的情況，小盲平均賺多少？',()=>pairOfTurns('被跟',jams,id=>round(shoveResult(id,low).net)),
      '翻前跟翻牌已經放進去的籌碼都算在原有底池裡，這一步只扣掉轉牌的 20.5bb。','call','bb')},
    {title:'把兩種結果依發生機率加回來',paragraphs:[
      '大盲棄牌，小盲淨賺原本的 20bb。把 20bb 乘上棄牌率，K🔷 比 2♠️ 多賺約 0.39bb。接著用剛才算出的被跟損失，分別乘上跟注率。',
      '這一部分 K🔷 要多虧約 1.52bb。兩個差額合起來，剛才從棄牌率多賺的還不夠補。這就是為什麼大盲比較常棄牌，小盲的全下 EV 卻低了約 1.13bb。'
    ],chart:chart('每次全下，棄牌和跟注各貢獻多少 EV？',()=>[
      ...pairOfTurns('對手棄牌',jams,id=>round(shoveResult(id,low).won)),
      ...pairOfTurns('對手跟注',jams,id=>round(shoveResult(id,low).showdown))
    ],'這次兩個結果都已經乘上發生機率。同一張轉牌的正負兩項可以直接相加。',['fold','fold','call','call'],'bb')},
    {title:'全下少賺了，那要改過牌嗎？',paragraphs:[
      '小盲能選擇要怎麼打，不能選擇轉牌要發哪一張。拿 K🔷 上的全下去跟 2♠️ 比，只能解釋牌面變化。最後還是要回到 K🔷 上，比較全下跟過牌。',
      '2♠️ 上過牌的 EV 大約 5.40bb，K🔷 上剩 4.24bb。全下的收益下降，過牌的收益也下降。這組 76 兩邊都有八成左右全下，實際跟過牌的差距卻都很小。'
    ],chart:chart('回到原解，同一張牌上的全下和過牌',()=>[
      ...pairOfTurns('全下',twoKing,id=>round(suitDecision(id,low).ev.at(-1),3)),
      ...pairOfTurns('過牌',twoKing,id=>round(suitDecision(id,low).ev[0],3))
    ],'2♠️ 上全下和過牌只差 0.001bb 左右，可能來自收斂誤差。K🔷 上全下比過牌多約 0.023bb。',['jam','jam','call','call'],'bb')}
  ],
  transfer:'大盲如果把 K🔷 上的 8❤️6🔷 也改成每次都跟，誰比較開心？',
  resolution:'固定小盲這組 76，對上 86 只剩約 9% 的 equity，當然希望他棄牌。可是在大盲的位置，對手並不只拿 76。對上完整的全下範圍，86 跟注和棄牌幾乎一樣好。',
  rule:'算全下先分開看直接拿下底池和被跟注的收益。換牌面要重算兩邊，決定打法要比較同一張牌上的其他選擇。'
});

const onNine=[2,5,10],bets=onNine.map(size=>nine+'-vs-R'+size),quarter=bets[1];
const sizes=read=>bets.map((id,i)=>[onNine[i]+'bb',read(id,i)]);
const aEight='As8c',dEight='Ad8c',redEight='Ah8c';
const vsBet=keep=>sizes(id=>share(range(id,aEight),r=>keep(r,nodes[id].board)));
const spade=dealLesson(quarter,aEight,[bets[0],bets[2],nine,called],{
  id:'blind-ten-spade',title:'四種花色都到齊了，A8 還會挑黑桃全下？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','A8o','阻擋效應','四連張'],
  holding:'As8c',
  intro:'30bb，小盲 limp，你在大盲拿 A♠️8☘️ 加到 3.5bb，小盲跟注。翻牌 T❤️8🔷7☘️，小盲打 6bb，你跟注。轉牌 9♠️，底池 20bb，小盲打 5bb。',
  question:'你手上的 A 如果換成方塊，會影響這一手嗎？牌面四種花色都有，不管發哪張河牌都不可能有同花。',
  feedback:'固定梅花 8，拿黑桃 A 有 97.8% 全下，換成方塊 A 卻只剩 15.7%。先把這個差距留在心裡，從對手為什麼打 5bb 開始看。',
  sections:[
    {title:'小盲打得越大，大盲的 A8 反而越有 equity',paragraphs:[
      '只看小盲拿這個範圍來下注，大盲有一對 8，另外還有一張 A。在 T987 這種任何一張 J 或 6 都能成順的牌面，你會比較希望看到對手打 2bb、5bb 還是 10bb？',
      '只論攤牌能分到的比例，A♠️8☘️ 最喜歡看到 10bb。面對這個尺寸大約有 34% 的 equity。換成最便宜的 2bb，反而只剩 22% 左右。'
    ],chart:chart('小盲下注，大盲拿 A♠️8☘️ 有多少 equity？',()=>sizes(id=>pct(equity(id,aEight))),
      '同一張轉牌，大盲的底牌也沒有換。會讓 equity 改變的是小盲用每個尺寸下注的牌。','call')},
    {title:'先把順子依照用到哪一張底牌分開',paragraphs:[
      '小盲如果有 J，至少是 J 高順。有 6 卻沒有 J，就只有 T 高順。我們的一對 8 對上這兩種順子都不可能獨贏，最多靠桌上的順子平分。例如對手拿 JT，只剩三張 J 能平分。換成 76，剩下三張 6 和四張 J 都能平分。可是對小盲來說，選擇哪一種下注尺寸，差別就很大。',
      '面對 2bb，小盲帶 J 的牌超過四分之一。5bb 還有約 16%。打 10bb 的範圍裡，這次已經找不到 J 了。反過來看，手裡有 6 沒有 J 的 T 高順，卻占了小盲半池下注的四成多。',
      '所以不能看到大盲的 equity 提高，就說小盲把所有順子都留去打小注了。小順還在，而且比例更高。'
    ],chart:chart('大盲拿 A♠️8☘️，小盲的下注裡面有幾成順子？',()=>[
      ...vsBet(r=>r.key.includes('J')).map(([b,v])=>[b+' 有 J',v]),
      ...vsBet(r=>r.key.includes('6')&&!r.key.includes('J')).map(([b,v])=>[b+' 只有 6',v])
    ],'J6 放在有 J 的那一組。這裡固定大盲的底牌，只算小盲實際到達的組合。',['raise','raise','raise','call','call','call'])},
    {title:'那麼 A8 到底多贏了誰？',paragraphs:[
      '現在改看另一端。小盲打 2bb，連一對都沒有的牌大約佔 12%。到 10bb，已經超過四分之一。裡面可以找到 K5、A5、K4 跟 A4。',
      '拿 T 高順打大一點，配一些沒有攤牌價值的牌一起打，就能讓大盲手上的一對很難決定。A8 可以打贏更多詐唬，可是一旦小盲有 6，大盲就算河牌補到一張 A 也贏不了。'
    ],chart:chart('小盲打不同大小，連一對都沒有的牌各佔多少？',()=>vsBet((r,board)=>madeCategory(board,r.combo)===0),
      '這張圖只看目前的成牌。沒湊對的牌也可能還有機會反超。','fold')},
    {title:'equity 變多，願意拿去加注的頻率也會提高嗎？',paragraphs:[
      '從 2bb 開始。大盲拿這組 A8，四分之三會加到 9.9bb。面對 5bb，幾乎每一次都推到 20.5bb。再多打到 10bb，大盲卻有約 85% 直接棄牌。',
      '大盲面對 5bb 推到 20.5bb，小盲還要跟 15.5bb。換成小盲原本就打了 10bb，他只要再跟 10.5bb。兩次打光都是 61bb 的底池，但對手的跟注門檻從約 25.4% 變成 17.2%。',
      '這些價格要跟剛才的範圍一起看。小盲本來就打得比較大，裡面又有四成是 T 高順，大盲能用加注打掉哪些更好的牌，就要重新想過。'
    ],chart:chart('大盲拿 A♠️8☘️，面對每個尺寸有多常加注？',()=>
      sizes((id,i)=>rate(id,aEight,i===0?'R9.9':'RAI')),
      '面對 2bb 看加到 9.9bb，面對 5bb 和 10bb 看全下。面對 2bb 這手牌沒有直接推。',['raise','jam','jam'])},
    {title:'回到 5bb，只換 A 的花色',paragraphs:[
      '現在固定一樣的價格。大盲手上的 8☘️ 不動，把黑桃 A 換成 A🔷，或是換成 A❤️。大盲的全下頻率就從接近每次都推，降到一成多。',
      '河牌不可能出現同花，那差別從哪裡來？回想翻牌，當時桌面上有紅心、方塊和梅花。小盲如果拿兩張方塊，還有後門同花。兩張黑桃就沒有這個機會。'
    ],chart:chart('面對 5bb，固定大盲有 8☘️，換一張 A',()=>faces([aEight,dEight,redEight],h=>rate(quarter,h,'RAI')),
      '花色不再影響河牌能不能成花，卻還會影響翻牌有哪些牌願意先打 6bb。','jam')},
    {title:'拿小盲的 A4 算一次',paragraphs:[
      '小盲拿 A🔷4🔷，翻牌有 60% 先打 6bb。轉牌沒補到方塊，這組牌有 44.1% 繼續打 5bb。乘起來，大約剩 0.265 組。',
      '換成 A♠️4♠️，翻牌約 48% 打 6bb。轉牌同樣打 5bb 的頻率只剩約 15%，乘起來是 0.073 組。這就是為什麼你手上的 A♠️ 跟 A🔷 不能直接當成一樣。',
      '大盲拿 A♠️，還留著對手的 A🔷4🔷。拿 A🔷，擋掉的是比較常走到這裡的一組 A4。這一手是用來示範如何追溯阻擋效應。要判斷全下靠什麼賺錢，還要把其他 Ax 和它們面對全下的反應一起算進去。'
    ],chart:chart('還沒扣掉大盲的 A，小盲各有多少 A4 打到 5bb？',()=>
      faces(['Ad4d','As4s'],h=>round(suitDecision(nine,h).reach*rate(nine,h,'R5')/100,3)),
      '先看小盲自己的翻前、翻牌跟轉牌行動。大盲拿走哪一張 A，對應的那一列就會變成零。','fold',' 組')},
    {title:'有必要把黑桃 A 另外背起來嗎？',paragraphs:[
      'A♠️8☘️ 全下比跟注多約 0.034bb。A🔷8☘️ 的方向相反，跟注反而稍好。看到兩手的全下頻率差距這麼大，回頭看 EV，就知道跟注和全下其實很接近。',
      '更值得留意的是要不要棄牌。黑桃這組全下比棄牌多 0.28bb，跟注也多約 0.25bb。方塊這組三個選項卻都在 0.03bb 以內。實戰想簡化，先保留黑桃這組繼續玩的理由，再決定要怎麼分配跟注和全下。'
    ],chart:chart('面對 5bb，大盲全下比跟注多賺多少？',()=>faces([aEight,dEight],h=>gain(quarter,h,'RAI','C',3)),
      '差距很小，求解收斂也可能影響個別花色的混合頻率。','jam','bb')}
  ],
  transfer:'如果轉牌已經四種花色都有，遇到花色差異要從哪一街開始查？',
  resolution:'回到翻牌，先找當時有後門同花的組合。再把翻牌下注和轉牌下注的機率乘起來。即使兩組牌在河牌只看點數，前面走到這裡的比重也可能差好幾倍。',
  rule:'先拆下注範圍兩端的牌，再看自己擋掉了哪一端。只有知道對方實際會不會棄牌，才算得出加注的收益。'
});

const sixes=[low,'8h6h'],twoReplies=[small[0],checks[0]+'-vs-R5'],sevenReply=paired+'-X-vs-R5';
const bothPrices=read=>sixes.flatMap(h=>twoReplies.map((id,i)=>[boardText(h)+(i?' 對 5bb':' 對 2bb'),read(id,h)]));
const groupAfterBet=keep=>twoReplies.map((id,i)=>[(i?'5bb':'2bb'),share(range(id,low),r=>keep(madeCategory(nodes[id].board,r.combo)))]);
const response=dealLesson(twoReplies[0],low,[twoReplies[1],checks[0],blank,sevenReply,paired+'-X',paired,called],{
  id:'blind-ten-check-raise',title:'對 2bb 幾乎每次都推，對 5bb 卻只想跟？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','過牌加注','76s','86s'],
  focusByNode:{[checks[0]]:'A8o',[paired+'-X']:'A8o',[called]:'A8o'},
  holding:'7h6h',
  intro:'30bb，小盲拿 7❤️6❤️ limp，大盲加到 3.5bb，小盲跟注。翻牌 T❤️8🔷7☘️，小盲領打 6bb，大盲跟。轉牌 2♠️，底池 20bb，小盲過牌。大盲只打 2bb，兩家這一街開始時都還有 20.5bb。',
  question:'如果你想拿這手牌過牌全下，大盲把 2bb 換成 5bb，底池多了 3bb，會不會更想推？',
  feedback:'先看 76，再把 7❤️ 換成 8❤️。兩手都有一對加卡順。大盲下注變大，一手全下的頻率掉了九成多，另一手卻提高了。',
  sections:[
    {title:'只看小盲過牌以後怎麼回應',paragraphs:[
      '遇到大盲打 2bb，小盲拿 76 有 98.8% 直接全下。大盲打 5bb，就剩 3.8%。而且面對 5bb，另外 96.2% 全是跟注。這手牌並沒有因為對手打大一點就改成棄牌。',
      '換成 86，方向反過來。但有一件事要先說清楚。大盲打 2bb，小盲拿 86 除了全下，還有約四成加到 9.9bb。大盲打 5bb，原解只提供全下這個加注選項。光比較全下頻率，會把原本願意加小的牌漏掉。'
    ],chart:chart('轉牌 2♠️，小盲過牌以後全下的頻率',()=>bothPrices((id,h)=>rate(id,h,'RAI')),
      '面對 2bb，小盲拿 86 合計約 79% 加注。跟面對 5bb 時的 85% 相比，差距比只看全下小很多。','jam')},
    {title:'76 真的會這麼常過牌全下嗎？',paragraphs:[
      '回到大盲還沒有下注之前。小盲拿 76 在 2♠️ 上只有 14.1% 會先過牌。這裡的 98.8%，要先碰到小盲過牌，還要等大盲剛好打 2bb。',
      '小盲拿 86 就不同了。這組牌幾乎每一次都會先過牌。如果你在大盲拿一手牌打 2bb，想知道被推回來以後常遇到誰，還要把小盲走到轉牌的組合數放回來。',
      '即使假設大盲每次都打 2bb，從剛發 2♠️ 開始算，這組 76 走到過牌全下的頻率也只有 14.1% 乘上 98.8%，還不到 14%。實際上大盲也會過牌或選別的尺寸。這就是為什麼面對 2bb 幾乎都推，整手牌卻很少這樣打。'
    ],chart:chart('剛發出轉牌，小盲選擇先過牌的頻率',()=>[blank,paired].flatMap(id=>
      faces(sixes,h=>rate(id,h,'X')).map(([h,v])=>[boardText(nodes[id].board.slice(-2))+' · '+h,v])),
      '前兩列是 2♠️，後兩列先放上另一個對照。下一次轉牌改發 7♠️，兩手又都很常過牌。','call')},
    {title:'大盲打 2bb，裡面也有比你想像中更多的強牌',paragraphs:[
      '固定小盲拿 76。大盲打 2bb 的範圍，將近一半連一對都沒有。看起來很適合加注。但另一端，暗三條以上的牌也佔了約 13%。',
      '大盲改打 5bb，沒湊對的牌少了，暗三條以上也只剩 3.5% 左右。這時占最多的是一對。一手 A8 或 JJ 跟一手需要看最後一張的 QJ，面對全下的決定當然不同。'
    ],chart:chart('小盲拿 7❤️6❤️，大盲兩種下注裡各有哪些牌？',()=>[
      ...groupAfterBet(c=>c===0).map(([b,v])=>[b+' 沒有對子',v]),
      ...groupAfterBet(c=>c>=3).map(([b,v])=>[b+' 暗三條以上',v])
    ],'中間的一對和兩對沒有列出。兩種尺寸各自以大盲打這一注的所有牌為分母。',['fold','fold','raise','raise'])},
    {title:'挑一手順子和一手第二對來看',paragraphs:[
      '大盲拿 9❤️6☘️，翻牌就是順子。到了 2♠️，小盲先過牌，他約有 73% 打 2bb，只有 13% 打 5bb。拿到這麼強的牌，小盲肯加注當然很好，跟注也能把很多弱牌留到河牌。',
      '大盲拿 A♠️8☘️，這次約有 65% 打 5bb。小盲拿兩張高牌跟注，大盲能向它們收費。小盲直接把高牌棄掉，也省下被反超的風險。兩手各自偏好的尺寸，剛好能幫我們理解上一張圖的分布。'
    ],chart:chart('小盲過牌，大盲怎麼選擇下注尺寸？',()=>['9h6c',aEight].flatMap(h=>
      ['R2','R5'].map((code,i)=>[boardText(h)+(i?' 打 5bb':' 打 2bb'),rate(checks[0],h,code)])),
      '這一張改成固定大盲手牌。96 還有約 14% 過牌，A8 這組每次都打。','raise')},
    {title:'有更多散牌，也有更多順子，哪一邊影響比較大？',paragraphs:[
      '把大盲兩種下注的完整範圍放回來算。76 對小注有約 45% 的 equity，對 5bb 有 42%。86 對小注則有 53%，對 5bb 掉到約 45%。',
      '所以即使小注裡面有更多很強的牌，兩手對上大盲的小注還是有比較多 equity。可是大盲面對加注可以棄牌，剛才那一大段高牌未必會全部跟進來。'
    ],chart:chart('小盲面對這一注，還沒加注以前的 equity',()=>bothPrices((id,h)=>pct(equity(id,h))),
      '先看大盲拿什麼下注。要算過牌全下，還得分開看大盲會棄哪些牌、跟哪些牌。','call')},
    {title:'全下和跟注到底差多少？',paragraphs:[
      '算到這裡，先別替 98.8% 和 3.8% 各編一個非推不可或非跟不可的理由。兩個頻率差了 95%，這組 76 面對兩種價格，跟注和全下的 EV 都差不到 0.003bb。',
      '同樣檢查 86。兩個選項還是幾乎一樣好。剛才看到的範圍差異值得記，但精確分配還會受求解收斂影響。現在換一張能讓差距比較明顯的牌。'
    ],chart:chart('轉牌 2♠️，過牌全下比過牌跟注多賺多少？',()=>bothPrices((id,h)=>gain(id,h,'RAI','C',3)),
      '面對 2bb，86 還可以加到 9.9bb，三種繼續玩的方式也都很接近。','jam','bb')},
    {title:'換成 7♠️，大盲還是打 5bb',paragraphs:[
      '這次 76 拿到三條，86 拿到兩對。小盲拿這兩手牌都很常先過牌。等大盲打 5bb，76 每次都推，86 幾乎全部跟注。',
      '大盲拿 J☘️T☘️，這時約有 98% 打 5bb。小盲拿 76 可以贏 38 張河牌。小盲換成 86，卻只有兩張 8 能反超。連河牌 9 都是對方拿到更大的順子。這次兩手牌對上大盲 T 和 7 兩對的勝算，跟剛才完全不同。'
    ],chart:chart('轉牌 7♠️，面對 5bb，小盲過牌全下的頻率',()=>faces(sixes,h=>rate(sevenReply,h,'RAI')),
      '同一筆下注，76 的 equity 約 82%，86 則只有 42% 左右。','jam'),
      riverStudy:{board:nodes[paired].board,seats:['SB','BB'],hands:[sixes,['JcTc','Jd9h','QhJd']],initial:'9h'}},
    {title:'先過牌跟打算慢打兩街，是兩個決定',paragraphs:[
      '小盲拿 76 在 7♠️ 先過牌，是為了讓大盲有機會拿更弱的牌下注。等到這一注已經進來，再讓對手只花 5bb 就能看河牌，和現在加注，就是另一個比較。',
      '這次過牌全下比平跟多賺約 0.65bb。遇到同樣的對手和價格，86 全下反而比跟注少約 0.08bb。下一手要簡化策略時，可以優先處理這種差距。剛才只差 0.001bb 或 0.002bb 的決定，留到後面再看。'
    ],chart:chart('轉牌 7♠️，過牌全下比跟注多賺多少？',()=>faces(sixes,h=>gain(sevenReply,h,'RAI','C',3)),
      '只在大盲已經打 5bb 的前提下比較。這個數字不能拿來跟小盲轉牌直接下注的 EV 相加。','jam','bb')}
  ],
  transfer:'大盲只打 2bb，小盲拿 76 有將近 99% 推。回到剛發 2♠️ 的時候，這條過牌全下的路最多能有多常出現？',
  resolution:'就算大盲看到過牌一定打 2bb，14.1% 乘以 98.8% 也不到 14%。實際上大盲還能過牌或用別的尺寸，走到這裡的頻率更低。',
  rule:'看到很高的過牌加注頻率，往前查這手牌有多常先過牌，往後查它和跟注差多少 EV。'
});

const jackPair='Jh8c',kings=[checks[1],direct+'Kd-X'],twos=[checks[0],direct+'2s-X'];
const afterKing=(label,keep)=>routes(label,kings,id=>share(range(id,jackPair),keep));
const turnJam=kings[0]+'-vs-RAI',fiveOnTwo=twos[1]+'-vs-R5';
function foldsToJack(keep){
  const mass=code=>replyMass(turnJam,jackPair,code,c=>keep(handClass(c).slice(0,2)));
  const folded=mass('F');
  return pct(folded/(folded+mass('C')));
}
const jackEight=dealLesson(kings[1],jackPair,[...twos,turnJam,fiveOnTwo,kings[0],king,blank,direct+'2s',direct+'Kd',called,first+'-vs-R6'],{
  id:'blind-ten-jack-eight',title:'K🔷 發下來，為什麼有一手 J8 會推，另一手卻過牌？',
  tags:['Chip EV','30bb','SB','BB','隔離加注','SRP','轉牌','J8o','範圍比較'],
  focusByNode:{[turnJam]:'A5s',[king]:'A5s',[blank]:'A5s'},
  holding:'Jh8c',
  intro:'30bb，小盲開到 3.5bb，你在大盲拿 J❤️8☘️ 跟注。翻牌 T❤️8🔷7☘️，小盲打 6bb，你跟注。轉牌 K🔷，小盲過牌。底池 20bb，兩家剩下 20.5bb。',
  question:'把翻前改成小盲 limp，你加到 3.5bb，他跟注。翻牌和轉牌都照原本的方式打。最後看到小盲過牌，這手 J8 還有多少理由 check back？',
  feedback:'小盲開池，大盲有 93% check back。小盲先 limp，大盲拿同一組 J8，卻有 96% 全下。要理解這個落差，先把 K🔷 暫時換成 2♠️。',
  sections:[
    {title:'沒有發出高張以前，兩邊都會打',paragraphs:[
      '兩種翻前走法，大盲都會拿這組 J8 跟翻牌的 6bb。到了轉牌 2♠️，小盲過牌，J8 還是第二對，外加一個卡順。兩邊大盲每次都下注。',
      '不過，小盲從 limp 開始，大盲固定只打 2bb。換成小盲開池，大盲約九成打 5bb。同樣想下注，對哪一些牌可以收多少，就已經開始有差別了。'
    ],chart:chart('轉牌 2♠️，小盲過牌，大盲拿 J❤️8☘️ 怎麼打？',()=>[
      ...routes('打 2bb',twos,id=>rate(id,jackPair,'R2')),
      ...routes('打 5bb',twos,id=>rate(id,jackPair,'R5'))
    ],'每一列先標小盲翻前的動作，再看大盲的下注尺寸。兩次大盲手上的 8 都是梅花。','raise')},
    {title:'現在把 K🔷 放回去',paragraphs:[
      '小盲如果有 K，大盲的一對 8 就再往後掉一名。原本只需要擔心 T，現在還多了一張 K。你可能會直覺想，看到這種高張，兩手都可以安心過牌。',
      '但看過上一張圖，我們還少問了一件事。小盲拿到 K 會不會自己先打？既然他選擇過牌，原本擔心的 K 還留了多少？'
    ],chart:chart('轉牌 K🔷，大盲拿同一組 J8 的全下和過牌頻率',()=>[
      ...routes('全下',kings,id=>rate(id,jackPair,'RAI')),
      ...routes('過牌',kings,id=>rate(id,jackPair,'X'))
    ],'其餘是沒有打光的下注。小盲自己開池這邊，大盲還有約 7% 打 2bb。',['jam','jam','call','call'])},
    {title:'先看小盲有沒有湊對',paragraphs:[
      '扣掉 J❤️8☘️，小盲先 limp 再跟注，轉牌過牌的牌有 76% 連一對都沒有。小盲開池再走到這裡，也有 72%。剛才看到那張 K，顯然沒有讓每一手過牌的牌都進步。',
      '大盲的 J8 兩邊都有七成左右的 equity。想知道要不要把剩下的籌碼都放進去，還是得看全下會打掉哪些牌，哪些牌很可能跟注。'
    ],chart:chart('小盲過牌以後，大盲的 J8 領先多少？',()=>[
      ...routes('沒湊對',kings,id=>share(range(id,jackPair),r=>madeCategory(nodes[id].board,r.combo)===0)),
      ...routes('J8 權益',kings,id=>pct(equity(id,jackPair)))
    ],'前兩列只數小盲的高牌。後兩列讓兩家看到河牌，計入平分。',['fold','fold','call','call'])},
    {title:'都沒有對子，裡面是哪些牌？',paragraphs:[
      '小盲先 limp，A5 一種牌就占了過牌範圍約 27%。小盲開池，這裡找不到 A5，反而有將近四成是 Q6。這兩批看起來都很弱的牌，面對 J8 有幾張可以贏？',
      '先拿 A❤️5❤️，三張 A 能夠反超。換成 Q❤️6☘️，好像多了四張 9 可以補成順子。可是那四張 9 也剛好讓大盲拿到 J 高順，只有三張 Q 能贏。'
    ],chart:chart('小盲的過牌範圍裡，A5 和 Q6 各佔多少？',()=>[
      ...afterKing('A5',r=>r.key.startsWith('A5')),
      ...afterKing('Q6',r=>r.key.startsWith('Q6'))
    ],'兩邊只看已經過牌的組合。看到 0%，不能倒過來說小盲翻前從來不玩這手牌。',['call','call','raise','raise'])},
    {title:'找到一個差異，還要確認它能不能解釋結果',paragraphs:[
      '同樣各有三張牌能贏，代表如果兩家一路過牌，對手從這兩組高牌拿回的份額都很小。單靠「他有很多 Q6」這句話，還沒解釋為什麼兩邊全下頻率差那麼多。',
      '現在來找一手很難打掉的牌。小盲自己開池，有機會拿 K♠️K❤️ 在轉牌過牌。大盲的 J8 碰到這一手，就只剩四張 9 可以贏。'
    ],chart:chart('J❤️8☘️ 遇到小盲三種不同的過牌',()=>duels(nodes[king].board,jackPair,'Ah5h','Qh6c','KsKh'),
      'A❤️5❤️ 取自小盲先 limp 的範圍。Q❤️6☘️ 和 K♠️K❤️ 則來自小盲開池的範圍。','call'),
      riverStudy:{board:nodes[king].board,seats:['BB','SB'],hands:[[jackPair],['Ah5h','Qh6c','KsKh']],initial:'9d'}},
    {title:'過牌的強牌也不一樣',paragraphs:[
      '小盲自己開池，到了這裡仍有約 4% 帶 K，裡面絕大部分是 KK。另一邊，小盲先 limp 再跟，過牌以後帶 K 的牌只剩 0.1% 左右。',
      '再看帶 T 的牌。小盲開池，比另一邊多了約 7%。這些也是大盲要留意的牌。J8 現在落後一對 T，想讓對手棄牌，就得評估打多少才有機會打掉這些 T。',
      '還有一個反例。小盲先 limp，雖然過牌以後幾乎沒有 K，卻仍然有約 5% 是順子。用有幾張 K 就斷定誰比較強，很容易漏掉這一段。'
    ],chart:chart('K🔷 上小盲過牌，剩下多少帶 K 或 T 的牌？',()=>[
      ...afterKing('有 K',r=>r.key.includes('K')),
      ...afterKing('有 T',r=>r.key.includes('T'))
    ],'每次各問一個問題。有 KT 的組合會同時符合兩個條件，不用把兩列相加。',['raise','raise','call','call'])},
    {title:'小盲有四分之三棄牌，能打掉一對 T 嗎？',paragraphs:[
      '先看小盲 limp 那桌。這組 J8 遇到過牌會很常推，對手也的確棄了四分之三。可是小盲有一張 T 的牌，這裡一組都不棄。光是 A5 就占過牌範圍約 27%，其中超過九成五都會棄牌。',
      '所以大盲雖然能讓很多牌棄掉，裡面有相當多原本就輸給 J8。打掉 A5，主要好處是讓對手沒有機會在河牌反超。剩下願意跟注全下的牌，讓 J8 只剩約 31% 勝率。',
      '小盲棄牌時，大盲能直接贏 20bb，這一項平均貢獻約 15.06bb。被跟注時，則要拿 20.5bb 去分最後的 61bb。算進被跟注的機會，這一項平均虧約 0.4bb。兩項合併，全下約賺 14.66bb。'
    ],chart:chart('轉牌 K🔷，小盲過牌以後，面對大盲拿 J❤️8☘️ 全下',()=>{
      const {fold,call}=replyEquity(turnJam,jackPair);
      return [['A5 棄牌',foldsToJack(k=>k==='A5')],['帶 T 的牌棄牌',foldsToJack(k=>k.includes('T'))],
        ['小盲整體棄牌',replyPercent(fold.share)],['J8 被跟後勝率',replyPercent(call.equity)]];
    },'前三列看小盲的棄牌頻率。最後一列只對願意跟注全下的牌計算勝率。',['fold','fold','fold','call'])},
    {title:'換回 2♠️，打完 5bb 被推回來呢？',paragraphs:[
      '回到開頭小盲開池的那桌。轉牌是 2♠️，小盲過牌，大盲拿 J8 打 5bb。這次小盲有三成左右會全下，甚至比跟注還常見。',
      '為什麼只有第二對，還有理由考慮跟？看看小盲的 K9。大盲拿著一張 J，能讓 K9 湊成順子的 J 少了一張。把 K9、97、95、94、93 放在一起，就占小盲全下牌的約 21%。對上這幾手，J8 有八成勝率。',
      '現在大盲要再補 15.5bb，跟到底只需要 25.4% 左右的勝率，實際有 32.35%。假設對手拿這五種牌都不會推，其他牌照舊，勝率就會降到約 20%。跟注成本沒變，勝率卻已經低於跟注門檻。'
    ],chart:chart('小盲開池，轉牌 2♠️ 過牌後，大盲的 J8 打 5bb 會遇到什麼？',()=>{
      const {fold,call,raise}=replyEquity(fiveOnTwo,jackPair);
      return [['小盲棄牌',replyPercent(fold.share)],['小盲跟注',replyPercent(call.share)],
        ['小盲全下',replyPercent(raise.share)],['J8 被跟後勝率',replyPercent(call.equity)],
        ['J8 對全下勝率',replyPercent(raise.equity)],['跟注全下門檻',pct(15.5/61)]];
    },'前三列看小盲的選擇。最後兩列比較大盲跟注的條件。拿掉五種牌只是假設對手改變打法，並未重新求解。',['fold','call','jam','call','call','call'])},
    {title:'回到 K🔷，把全下換成小注看看',paragraphs:[
      '小盲開池，大盲全下比過牌少賺約 0.52bb。可是打 2bb 跟過牌幾乎一樣好。遇到這種範圍，可以先從過牌跟小注比較起，不必勉強把底池打到最大。',
      '小盲先 limp，大盲全下比過牌多約 0.10bb，打 2bb 也比過牌多約 0.12bb。這邊全下頻率雖然很高，和小注的 EV 仍然很接近。兩條路都值得先看小盲有哪些牌願意跟，再決定要用多少籌碼向那些牌施壓。'
    ],chart:chart('拿 J❤️8☘️ 全下或打 2bb，各比過牌多賺多少？',()=>[
      ...routes('全下',kings,id=>gain(id,jackPair,'RAI','X',3)),
      ...routes('打 2bb',kings,id=>gain(id,jackPair,'R2','X',3))
    ],'小盲先 limp 這邊，最高頻的動作和 EV 最高的動作不同。小幅落差可能來自求解收斂誤差。',['jam','jam','raise','raise'],'bb')}
  ],
  transfer:'如果實戰碰到一位對手，會拿所有頂對自己先打，看到他過牌就能拿 J8 推嗎？',
  resolution:'先看兩對、暗三條跟順子會不會過牌，再看一對 T 願意跟多少。對手少了頂對，但如果剩下的牌常常跟注全下，或有很多牌只會跟小注，J8 的最佳尺寸仍然可能改變。',
  rule:'高張出現以後，先估哪些牌會自己下注，再看留下來的牌。從過牌範圍找出想打掉跟想讓他跟注的兩群牌。'
});



const redBlack=[aEight,dEight],finalFive=quarter+'-vs-RAI';
const byAce=(label,read)=>redBlack.map(h=>[boardText(h)+' '+label,read(shoveResult(finalFive,h),h)]);
const foldedAces=(h,keys)=>replyMass(finalFive,h,'F',c=>keys.includes(handClass(c).slice(0,2)));
function withoutFour({fold,call,net},h){
  const left=fold.mass-foldedAces(h,['A4']);
  return round((nodes[quarter].pot*left+net*call.mass)/(left+call.mass),3);
}
const eightCalls=dealLesson(quarter,aEight,[called,nine,finalFive],{
  id:'blind-ten-eight-calls',title:'小盲棄牌率只差 0.66%，A8 的全下頻率能差到八成？',
  tags:['Chip EV','30bb','SB','BB','轉牌','A8o','A4s','阻擋效應','棄牌率'],
  replyStudy:{id:finalFive,combo:aEight},
  holding:'As8c',
  intro:'30bb 盲戰，小盲 limp，你拿 A♠️8☘️ 在大盲加到 3.5bb。小盲跟注，翻牌 T❤️8🔷7☘️ 先打 6bb，你跟。轉牌 9♠️，底池 20bb，小盲再打 5bb。你還有 20.5bb。',
  question:'還記得小盲的 A🔷4🔷 嗎？因為翻牌多了後門花，這一組 A4 比 A♠️4♠️ 更常打到這裡。但如果小盲面對全下根本不棄掉 A4，大盲為什麼還要在意自己擋到哪一組？',
  feedback:'這篇把動作再往後看一步。讓大盲拿 A♠️8☘️ 和 A🔷8☘️ 都推回去，先把小盲實際棄掉的組合找出來，再算棄牌率差這麼一點，值多少籌碼。',
  sections:[
    step('先別把兩種頻率讀成同一件事',[
      '大盲拿 A♠️8☘️，約有 98% 直接推。換成 A🔷8☘️，剩下約 16%。兩組牌只差一張 A 的花色，全下的頻率差了 82%。',
      '反過來，已經看到大盲全下，小盲當然不知道是哪一組 A8。固定他面對全下的打法，拿掉大盲手上的兩張牌，再算剩下有多少牌會棄。這次兩個數字只差 0.66%。'
    ],'大盲有多常推，和推了以後小盲有多常棄',()=>[
      ...byAce('全下',(_,h)=>rate(quarter,h,'RAI')),
      ...byAce('讓小盲棄牌',a=>replyPercent(a.fold.share))
    ],'前兩列是大盲自己的選擇。後兩列才是已知這組 A8 全下，小盲會棄牌的機會。','%',['jam','jam','fold','fold']),
    step('先查 A4，再查其他幾手 A high',[
      '小盲拿 A4 打 5bb，面對全下每次都棄。翻牌 T❤️8🔷7☘️，A🔷4🔷 有後門同花，A♠️4♠️ 沒有。前者更常打到轉牌。要算一張 A 一共擋掉多少棄牌，除了這兩組同花牌，還要把不同花的 A4 算進來。',
      '大盲拿 A♠️，留給小盲約 0.95 組會棄的 A4。拿 A🔷 則剩 0.70 組。光是這一手牌，就讓黑桃那組多打掉約四分之一組。',
      '再把 A3 和 A2 放回去，這兩類相加，黑桃這組又多打掉約 0.15 組。不過其他 A 還會往反方向影響結果。'
    ],'大盲全下，小盲拿哪些 A high 下注之後會棄牌？',()=>[
      ...byAce('留下的 A4',(_,h)=>round(foldedAces(h,['A4']),4)),
      ...byAce('留下的 A3、A2',(_,h)=>round(foldedAces(h,['A3','A2']),4))
    ],'每一組都已經乘上小盲走到這裡、打 5bb 再棄牌的頻率。',' 組','fold'),
    step('多打掉了牌，會不會同時也多碰到一些跟注？',[
      '會。小盲拿 A6 已經有順子，這些組合都會跟到最後。你手上的 A 也會擋到它們。這次兩組 A8 對應的小盲跟注組數只差約 0.005 組。',
      '反過來，會棄牌的部分就差了約 0.34 組。到這一步才知道，這張 A 的花色主要影響的是對方有多少牌會棄。'
    ],'把小盲所有打 5bb 的牌分成棄牌和跟注',()=>[
      ...byAce('對上棄牌',a=>round(a.fold.mass,4)),
      ...byAce('對上跟注',a=>round(a.call.mass,4))
    ],'兩組 A8 對應的分母也不一樣。黑桃那組約 32.52 組，方塊約 32.17 組。',' 組',['fold','fold','call','call']),
    step('被跟只剩不到一成勝率，對手棄多少才夠？',[
      '大盲全下被跟，底池最後是 61bb。兩組 A8 都只分到約 9.78%，換算約 5.97bb。扣掉自己剛推的 20.5bb，被跟一次平均要虧約 14.53bb。',
      '小盲棄牌一次，你贏走原本的 20bb 加上他剛打的 5bb。被跟虧 14.53bb，對手棄牌贏 25bb。把 14.53 除以兩個數字的和，得到打平所需的棄牌率，約 36.76%。',
      '回頭看小盲的棄牌率。對上黑桃這組是 37.47%，方塊這組是 36.81%。方塊那組剛好在打平的邊緣。'
    ],'大盲全下被跟的勝率，以及全下比棄牌好所需的棄牌率',()=>[
      ...byAce('被跟勝率',a=>replyPercent(a.call.equity)),
      ...byAce('所需棄牌率',a=>pct(-a.net/(nodes[quarter].pot-a.net)))
    ],'這裡的門檻只拿全下和棄牌比，還沒有比較跟注 5bb 的價值。'),
    step('對手多棄一次，差的其實是將近 40bb',[
      '從被跟改成對手棄牌，結果從平均虧 14.53bb 變成贏 25bb，兩者相差約 39.53bb。棄牌率相差 0.66%，拿 39.53 乘上 0.0066，就多了約 0.26bb。',
      '如果你只把 25bb 乘上 0.0066，會漏掉原本被跟注時要虧的那一筆。把兩筆分開算一次，就能看出差在哪。'
    ],'大盲選擇全下，兩種結果各貢獻多少收益？',()=>[
      ...byAce('小盲棄牌',a=>round(a.won,3)),...byAce('小盲跟注',a=>round(a.showdown,3))
    ],'同一手牌的正負兩筆相加。計算保留完整數值，各列顯示到小數點後三位。','bb',['fold','fold','call','call']),
    step('如果對手從來不會拿 A4 在這裡打 5bb 呢？',[
      '假設小盲把原本打 5bb 的 A4 全部拿去過牌，其他牌照舊。你看到這筆下注，剛才可以打掉的 A4 就一組也沒有了。',
      '再算一次，黑桃這組的棄牌率會降到約 35.6%，方塊那組約 35.4%。兩組都不夠。原本比較喜歡推的黑桃 A8，現在推一次平均會虧約 0.46bb。'
    ],'大盲全下比棄牌多賺多少？拿掉 A4 前後各算一次',()=>[
      ...byAce('原本',a=>round(a.total,3)),...byAce('沒打 A4',withoutFour)
    ],'只改一件事，讓小盲的 A4 不再出現在這個尺寸。這是試算，無法推論對手會連帶調整哪些牌。','bb','jam'),
    step('最後還有跟 5bb 這個選項',[
      '回到原解。大盲拿 A♠️8☘️，全下比棄牌好約 0.28bb，但跟注也有約 0.25bb。另一組 A🔷8☘️，跟注和全下都只比棄牌好約 0.02bb。',
      '所以花色的確會改變全下能打掉多少牌。至於要用多高頻率推，還要看跟注的 EV 有沒有跟著變。差距這麼小，也要保留求解收斂誤差的可能。'
    ],'回到小盲打 5bb 的那一刻，兩種行動各比棄牌好多少？',()=>[
      ...byAce('全下',(_,h)=>gain(quarter,h,'RAI','F',3)),
      ...byAce('跟注',(_,h)=>gain(quarter,h,'C','F',3))
    ],'這一張直接讀原解。前面拿掉 A4 的試算沒有重算跟注後的河牌策略。','bb',['jam','jam','call','call'])
  ],
  transfer:'對手在這裡打 5bb 的頻率和原解一樣，但你知道他比較少拿 A high 打。能不能直接照原本的頻率推？',
  resolution:'先看他多拿哪些牌來打。少了 A4，換成另一手同樣下注再棄的牌，可能影響很小。換成願意跟到底的順子，就會同時影響棄牌率和被跟的勝率。',
  rule:'要靠阻擋效應決定能不能推，先分清楚自己擋掉的是對手哪些會跟的牌、哪些會棄的牌。再算現在離打平還差多少，最後別忘了跟注本身也有價值。'
});

export const tenPrices=[ace,shove,spade,eightCalls,response,jackEight];
