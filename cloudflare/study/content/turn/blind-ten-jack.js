import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {handClass} from '../../hand-classes.js';
import {boardText} from '../../notation.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {duels,step} from '../flop/ring-single-study.js';
import {blank,called,direct,first,king,twoKing,pairOfTurns} from './blind-ten-lines.js';
import {routes} from './blind-turn-evidence.js';
import {equity,gain,pct,price,range,rate,round,share} from './seated-evidence.js';
import {shoveResult,replyMass} from './turn-responses.js';

const matchHalf=twoKing.map(id=>id+'-vs-R10');

const jTen='JsTc',openKing=direct+'Kd',openBlank=direct+'2s',turnJacks=[openBlank,openKing];
const kingChoices=['Kc9c','KcJc','KcQc'];
const kingRange=k=>routes(k==='K'?'Kx':k,[king,openKing],id=>share(range(id,jTen),r=>r.key.slice(0,2).includes(k)));
const allKings=[king,openKing].map(id=>id+'-vs-RAI');
const allResults=(label,read)=>routes(label,allKings,id=>read(shoveResult(id,jTen),id));
const calledGroup=(label,keys)=>allResults(label,({call},id)=>
  pct(replyMass(id,jTen,'C',c=>keys.includes(handClass(c).slice(0,2)))/call.mass));
const jackTen=dealLesson(openKing,jTen,[openBlank,king,blank,first,first+'-vs-R6',called,...allKings],{
  id:'blind-ten-king-jack-ten',title:'頂對遇到 K，JT 反而從很少全下變成幾乎每次都推？',
  tags:['Chip EV','30bb','SB','BB','盲戰','轉牌','JTo','全下'],
  replyStudy:{id:allKings[1],combo:jTen},
  focusByNode:{[called]:'K9o',[allKings[0]]:'K9o'},
  holding:'JsTc',
  intro:'30bb 盲戰。你拿 J♠️T☘️ 在小盲開到 3.5bb，大盲跟注。翻牌 T❤️8🔷7☘️，你打 6bb，他跟。轉牌 K🔷，底池 20bb，兩家各剩 20.5bb。',
  question:'一對 T 從頂對變成第二對。如果轉牌換成 2♠️，手上的牌強了不少。哪一張轉牌更常讓這手 JT 直接全下？',
  feedback:'先講一個前提。翻前拿這組 JT 約有 17% 會直接開池，開池以後，翻牌有約 41% 會打 6bb。現在只看打了 6bb 又被跟注的這一條打法。',
  sections:[
    step('這張 K 讓 JT 的勝率下降超過 8%',[
      '轉牌是 2♠️ 時，JT 主要在過牌和打半池之間選。換成 K🔷，幾乎都改用全下。',
      '大盲在翻牌跟注的時候還不知道轉牌會發什麼。拿同一手 KJ 跟注，下一張是 2 或 K，對 JT 的威脅就完全不同。'
    ],'大盲跟完翻牌，兩張轉牌對 JT 的影響',()=>[
      ...pairOfTurns('勝率',turnJacks,id=>pct(equity(id,jTen))),
      ...pairOfTurns('全下',turnJacks,id=>rate(id,jTen,'RAI'))
    ],'都只看小盲拿 J♠️T☘️。頻率和勝率分開看。','%',['call','call','jam','jam']),
    {...step('河牌發 J，兩對有時候還是輸',[
      '轉牌是 K🔷，河牌再發 J。大盲拿 KQ，你用兩對贏過一對 K。換成 KJ，他也有兩對，還是他贏。換成 K9 呢？他已經有 7 到 J 的順子。',
      '所以碰到 KQ，三張 J、兩張 T 和四張 9 都能贏。碰到 K9，三張 J 不算，9 還被拿走一張，剩五張能贏。',
      '最麻煩的是 KJ。河牌來 9，兩家都能拿 J 湊順子。你只剩兩張 T 能獨贏，四張 9 能平分。加起來只分得到約 9% 的底池。'
    ],'先看 2♠️ 上的 KJ，再看 K🔷 上三種不同的 Kx',()=>[
      ['2♠️ 對 KJ',duels(nodes[openBlank].board,jTen,kingChoices[1])[0][1]],
      ...kingChoices.map(c=>['K🔷 對 '+c[0]+c[2],duels(nodes[openKing].board,jTen,c)[0][1]])
    ],'先選河牌 J❤️，換一張大盲的底牌。再把河牌改成 9♠️，看哪一手會平分。'),
      riverStudy:{board:nodes[openKing].board,seats:['SB','BB'],hands:[[jTen],kingChoices],initial:'Jh'}},
    step('大盲是跟注進翻牌，還是自己加注進來的？',[
      '現在多看另一桌。小盲改成 limp，大盲加到 3.5bb，小盲跟。翻牌一樣是小盲打 6bb 被跟，轉牌一樣是 K🔷。',
      '小盲拿這組 JT，這桌卻有約 97% 打半池，幾乎不推。直覺上可能會猜，大盲拿 K 的機會變低了。結果反而稍微高了一點。',
      '如果繼續拆，會看到另一個差別。大盲跟注進翻牌的那桌，有六組 KT 和九組 87 走到這裡。大盲自己加注那桌，兩種兩對都沒留下來。'
    ],'手上有一張 T，大盲的範圍裡還有多少 Kx、KT 和 87？',()=>
      ['K','KT','87'].flatMap(kingRange),
      '「limp」和「開池」都指小盲翻前的動作。KT 已經算在 Kx 裡。'),
    step('大盲要跟 20.5bb，哪些牌會留下來？',[
      '現在兩桌都讓小盲拿 JT 推。先說清楚，小盲翻前開池那桌，這是他最常用的打法。翻前 limp 那桌，則是假設他改成推，沿用大盲原本面對全下的策略來算。',
      '先數 KT、87，再加上 J9。小盲開池那桌，這三種牌共二十七組，全部會跟，已經占大盲跟注範圍的兩成多。另一桌加起來只有 2.3 組。',
      '反過來，踢腳比 JT 小的 T2 到 T6，大盲隔離加注那桌有十四組多會跟，另一桌只剩大約五組。當你被跟，這些差異就會反映在剩下的勝率上。'
    ],'這兩群牌各占大盲跟注範圍的幾成？',()=>[
      ...calledGroup('KT、87、J9',['KT','87','J9']),...calledGroup('T2 到 T6',['T2','T3','T4','T5','T6'])
    ],'每一桌都把大盲所有會跟注的組合當作 100%。'),
    step('小盲翻前開池，轉牌全下被跟，勝率只剩 35%',[
      '如果只看能不能讓對手棄牌，翻前 limp 那桌也略好。大盲有 50.6% 會棄。另一桌只有 46.9%，連一半都不到。',
      '這裡最容易誤會的地方，是看到小盲很常推，就以為對手特別常棄牌，或者拿很多更弱的牌跟注。這手 JT 碰到剛好相反的情況。'
    ],'兩桌都讓 JT 全下，大盲有多常棄牌？跟注以後 JT 還剩多少勝率？',()=>[
      ...allResults('大盲棄牌',a=>replyPercent(a.fold.share)),
      ...allResults('JT 勝率',a=>replyPercent(a.call.equity))
    ],'第一組看大盲怎麼選。第二組已經知道他選擇跟注，再把河牌逐張算完。','%',['fold','fold','call','call']),
    step('那 35% 夠不夠？先把全下的收益拆成兩筆',[
      '小盲開池那桌，對手棄牌，你拿走原本的 20bb。乘上 46.9% 左右的棄牌率，平均貢獻 9.37bb。',
      '對手跟注，最後的底池是 61bb。JT 平均分到約 21.27bb，扣掉自己剛推的 20.5bb，這部分還是賺約 0.77bb。再乘上 53% 左右的跟注率，平均貢獻約 0.41bb。',
      '兩項相加，拿 JT 全下約賺 9.78bb。回頭一看，另一桌假設全下卻能賺 12.50bb。為什麼最後會選擇在賺得比較少的那桌推？'
    ],'大盲棄牌和跟注，分別貢獻了多少 EV？',()=>[
      ...allResults('棄牌時',a=>round(a.won,3)),
      ...allResults('跟注時',a=>round(a.showdown,3))
    ],'已經乘上對手採取各動作的機會。把同一桌的兩筆加起來，就是 JT 全下的 EV。','bb',['fold','fold','call','call']),
    step('回到同一桌，看看不推能賺多少',[
      '小盲翻前 limp 那桌，過牌也能賺 12.52bb 左右，打半池同樣有 12.52bb。就算全下看起來很好，另外兩種打法都略高一點。',
      '小盲直接開池那桌，過牌的 EV 只剩 9.78bb，和直接全下相同。半池則落後約 0.04bb。這次全下才追上過牌。',
      '這些 EV 很接近。求解時的收斂誤差也可能影響動作排序。實戰上比較有用的是看懂，兩桌大盲跟注的牌差很多，自己過牌能賺多少也差很多。單靠這些數字，還無法把每一組牌對過牌 EV 的影響拆開。'
    ],'小盲拿 JT，每個選擇比過牌多賺多少？',()=>[
      ...routes('全下',[king,openKing],id=>gain(id,jTen,'RAI','X',3)),
      ...routes('打半池',[king,openKing],id=>gain(id,jTen,'R10','X',3))
    ],'兩桌各用自己的過牌 EV 作基準。數字越接近零，兩種打法越接近。','bb',['jam','jam','raise','raise'])
  ],
  transfer:'看到另一張牌面上你推完有更高的棄牌率，被跟以後也有更高的勝率，可以直接判斷那一桌更應該推嗎？',
  resolution:'還不能。這兩桌拿 JT 被跟注時，平均賺的都比對手棄牌時的 20bb 少，所以多一些棄牌有利。換成很強的牌，被跟反而能賺更多，對手多棄牌就未必是好事。算出全下的 EV，還要和同一桌過牌、打小一點各能賺多少比較。',
  rule:'先把對手棄牌和跟注的結果分開算。最後回到自己同一手牌、同一張轉牌，看看選擇全下會放棄什麼。'
});

const byTurn=(label,read)=>pairOfTurns(label,matchHalf,read);
const jamSize=keys=>byTurn(keys.length===5?'T2 到 T6':'四種 Kx',id=>
  round(replyMass(id,jTen,'RAI',h=>keys.includes(handClass(h).slice(0,2))),3));
const less='Td4h',draw='Kc9h',pair='8s6h';
const lastCall=matchHalf.map(id=>id+'-vs-RAI'),compareJacks=[jTen,'7h6h'];
const afterJam=read=>compareJacks.flatMap(h=>pairOfTurns(boardText(h),lastCall,id=>read(id,h)));
const reshove=dealLesson(king,jTen,[blank,called,...matchHalf,...lastCall],{
  id:'blind-ten-ten-reshove',title:'同樣打 10bb 被推回來，JT 的勝率怎麼從 66% 降到 28%？',
  replayFrom:lastCall[1],holding:jTen,
  tags:['Chip EV','30bb','SB','BB','隔離加注','轉牌','JTo','跟注全下'],
  replyStudy:{id:matchHalf[1],combo:jTen},
  focusByNode:{[called]:'K9o',[matchHalf[0]]:'K9o',[matchHalf[1]]:'K9o'},
  intro:'30bb 盲戰。你在小盲拿 J♠️T☘️ limp，跟注大盲加到 3.5bb。翻牌 T❤️8🔷7☘️，你先打 6bb，大盲跟。轉牌 K🔷，你在 20bb 的底池打 10bb，大盲把剩下的 20.5bb 全推了。',
  question:'先想想大盲有哪些牌會走到這裡。如果轉牌換成 2♠️，大盲還是推回來，你會覺得哪一種情況比較好跟？',
  feedback:'兩桌都只要再跟 10.5bb。最容易誤判的地方，是把兩桌全下頻率接近，當成兩次都會碰到差不多的牌。',
  sections:[
    step('小盲兩次都會打，大盲全下的機會也只差 2%',[
      '你拿這組 JT 先打半池，兩張轉牌都有九成六以上。知道你手裡是 J♠️T☘️ 以後，大盲面對這一注有 13% 到 16% 直接推。',
      '如果這時候只想到對手有 J9、96 這些順子，就會高估他的全下範圍。這兩手在兩張轉牌上，其實都選擇跟注。'
    ],'小盲打半池有多常見？打了以後，大盲有多常推回來？',()=>[
      ...pairOfTurns('小盲打半池',twoKing,id=>rate(id,jTen,'R10')),
      ...byTurn('大盲全下',id=>replyPercent(replyEquity(id,jTen).raise.share))
    ],'前兩列看小盲，後兩列只看小盲已經打了 10bb 的情況。','%',['raise','raise','jam','jam']),
    step('大盲拿比你弱的 T，為什麼也想推？',[
      '先看 2♠️。大盲的全下範圍裡，光是 T2 到 T6 就有十一組。拆開來看，T2 已經有兩對，卻沒有拿來全下。這十一組來自 T3、T4、T5 和 T6。',
      '大盲拿 T4，跟注可以留下你的詐唬，但很多沒中的牌還能靠河牌贏他。推回來，像是兩張高牌或部分順子聽牌如果棄掉，大盲就能直接贏下底池。碰到 JT 願意跟，代價就是被更強的 T 壓制。',
      '轉牌換成 K🔷，這一群剩四組多。另一邊，大盲拿 K7、K8、K9 和 KQ 推的組合加起來，從不到一組增加到十二組多。前兩手是兩對，後兩手都贏你的一對 T。'
    ],'拿走 J♠️T☘️，大盲全下的牌裡還有多少弱 T 和這四種 Kx？',()=>[
      ...jamSize(['T2','T3','T4','T5','T6']),...jamSize(['K7','K8','K9','KQ'])
    ],'按每組牌走到這裡的頻率與全下頻率加權。只取兩群牌來比較，沒有列完所有全下。',' 組','jam'),
    step('有一手牌兩次都推，角色卻完全不同',[
      '拿 K☘️9❤️ 當例子。2♠️ 上，大盲只有 K high 和雙頭順。K🔷 上，大盲是頂對加雙頭順。兩次都推，第一次是你希望他拿到的牌，第二次卻是你最不想看到的那幾手之一。',
      '再看 8♠️6❤️。2♠️ 上還有第二對和卡順，這組牌幾乎每次都推。換成 K🔷，它變成第三對，這組牌直接放棄全下。連原本可能把籌碼送進來的那些一對，也少了好幾組。'
    ],'同一個大盲，兩張不同的轉牌，面對 10bb 各有多常全下？',()=>
      [draw,pair].flatMap(h=>byTurn(boardText(h),id=>rate(id,h,'RAI'))),
      '前兩列固定大盲的 K9，後兩列固定 86。','%','jam'),
    {...step('先把河牌發完，就知道落差出在哪裡',[
      '轉牌是 2♠️，對上 K☘️9❤️，河牌三張 K、三張 J 或四張 6 會讓你輸。換成 K🔷，現在輪到你要追。三張 9 可以讓 JT 成順，另外兩張 T 可以湊三條。河牌發 J，你雖然有兩對，卻會讓 K9 成順。',
      '再看大盲的 T🔷4❤️。這次兩張轉牌你都領先。可是在 K🔷 上，河牌來 8 或 7，兩家都是兩對，還能一起用公牌的 K 當踢腳。原本靠 J 贏的六張河牌改成平分。'
    ],'同樣是 JT 要不要跟，大盲這兩手全下會分別讓你拿回多少？',()=>
      [draw,less].flatMap(h=>pairOfTurns('對 '+h[0]+h[2],twoKing,id=>duels(nodes[id].board,jTen,h)[0][1])),
      '下方固定轉牌 K🔷。先對 K9 試河牌 J❤️，再對 T4 試河牌 7♠️。'),
      riverStudy:{board:nodes[king].board,seats:['SB','BB'],hands:[[jTen],[draw,less]],initial:'Jh'}},
    step('大盲一推，JT 從約 66% 降到約 28%',[
      '現在把所有組合照原本的比例放回去。2♠️ 上，對手拿來推的一對裡面有很多踢腳比你小的 T，另一部分是還沒完成的聽牌。面對全下，JT 還有約 66%。',
      'K🔷 上面對同樣大小的全下，只剩 28% 左右。不過這個數字要和跟注所需的勝率比較，不能看到自己落後，就認為這是一手很勉強的跟注。'
    ],'小盲的 JT 對大盲實際全下範圍的勝率',()=>
      byTurn('JT 勝率',id=>replyPercent(replyEquity(id,jTen).raise.equity)),
      '只算大盲選擇全下的部分，每一組實體手牌都把剩下的河牌算完。'),
    step('已經打進去的 10bb，會把門檻降到多少？',[
      '跟完兩家一共 61bb，你只差 10.5bb。10.5 除以 61，約 17.2% 就能打平。即使只有 28% 勝率，跟注還是比棄牌多賺將近 6.8bb。',
      '在轉牌還沒下注之前，你要考慮的是拿 JT 打半池好不好。被推回來之後，已經投入的 10bb 不能再拿回去。這時只看多放 10.5bb 能換到多少。'
    ],'小盲跟完剩下的籌碼，比直接棄牌多賺多少？',()=>
      byTurn('跟注',id=>round(replyEquity(id,jTen).raise.equity*61-10.5,3)),
      '用大盲全下範圍的勝率估算，原解跟注 EV 顯示的小數末位可能略有差異。','bb','call'),
    step('同樣只差 10.5bb，有一手牌剛好跟不起來',[
      '這次直接看小盲最後怎麼選。把 JT 換成 7❤️6❤️。轉牌 2♠️ 這次剩約 26%，換成 K🔷 卻只剩約 16.7%，離打平還差 0.5% 左右。',
      '再看大盲拿 JJ 的情況。轉牌 K🔷，你拿著 J♠️T☘️，擋掉一張 J，大盲只剩三組 JJ 能推。換成 76，大盲六組 JJ 全部都能拿到，而且在 K🔷 上全都會推。',
      '再看小盲拿 76 被 K9 推。河牌三張 9 讓你成順，兩張 7 讓你成三條。看起來可以拿兩對的 6 卻會讓 K9 成順，不能算進去。'
    ],'大盲全下後，小盲換一手牌再算一次',()=>[
      ...afterJam((id,h)=>pct(equity(id,h))),
      ['跟注門檻',pct(price(lastCall[0]).due/price(lastCall[0]).final)]
    ],'前兩列是 JT，後兩列是 76。同樣兩張轉牌，但大盲能拿到的 JJ 已經不同。'),
    step('核對小盲的最後一次決定',[
      '原解拿 JT 兩次都跟。76 遇到 2♠️ 也跟，遇到 K🔷 卻棄牌。這次勉強跟注，比直接棄牌少賺約 0.30bb。',
      '如果把一對加卡順都當成同樣的牌來跟，對手推回來時就很容易多跟幾手。先看自己的對子還贏過哪些牌，再看能讓你成順的牌還剩幾張，最後對照跟注的門檻。'
    ],'小盲面對全下，跟注 10.5bb 比棄牌多賺多少？',()=>
      afterJam((id,h)=>gain(id,h,'C','F',3)),
      '這次直接從小盲的原解讀出跟注和棄牌的 EV。','bb','call')
  ],
  transfer:'如果大盲在 K🔷 上很少拿弱 T 或聽牌推，能不能直接把 JT 改成棄牌？',
  resolution:'先問他還會拿哪些一對 K 和兩對推，也要看他有多少順子會從跟注改成全下。只有調整後 JT 的勝率跌到約 17.2% 以下，棄牌才會比較好。',
  rule:'面對全下，先算還要補多少。再拆開兩種變化。原本會推的牌，現在有沒有反超你？原本輸給你又願意推的牌，還有多少會繼續推？'
});

export const blindJackTen=[jackTen,reshove];
