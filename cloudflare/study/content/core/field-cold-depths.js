import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {byDepth,byHand,callEV,equity,round} from './rfi-evidence.js';
import {percent,versus,equityWithout} from './defence-ranges.js';

const short=[10,12,14,17,20];
const first=d=>'d'+d+'-UTG-SB-2';
const price=d=>d===25?'R7.1':'R5.5';
const big=(d,action='RAI',seat='UTG')=>{
  const line=Array(6).fill('F');
  line[seat==='UTG'?0:2]=d===25?'R2.1':'R2';
  return 'x-MTTMRonlyGeneral-'+d+'.0-'+[...line,action].join('-');
};
const vsSmallRaise=d=>big(d,price(d));
const back=d=>d===20?'d20-UTG-SB-3jam':'br-'+first(d)+'-RAI-F';
const aceJack='AJs';
const frame=['翻前','Chip EV','UTG','SB','BB','AJs','第三人'];
const current=[17,20,25];
const atTwenty=first(20);
const raised=vsSmallRaise(20);
const hit=big(20);

const thirdJack={
  slug:'cold-jack',topic:'threebet',focus:aceJack,
  title:'UTG 開、小盲推，大盲連著三個深度都跟注 5.88%。多帶 3bb，先少了哪手？',
  aim:'追蹤大盲的 AJs 和 88，再把同一手牌交給開池方，分清楚誰還要等第三家行動',
  tags:[...frame,'10bb','12bb','14bb','17bb','20bb','25bb','88'],
  nodeIds:[...short.map(d=>big(d)),big(25),...short.map(first),...[12,14,17,20,25].map(back)],
  focusByNode:Object.fromEntries(short.map(d=>[first(d),'ATo'])),
  holding:'AcJc',
  intro:'8 人桌，每人 10bb。UTG 開到 2bb，中間都棄牌，小盲推 10bb。大盲拿 A☘️J☘️，前面已經有兩家放錢，現在跟注全下還能賺 0.271bb。加深到 12bb、14bb，這手牌也都能跟注。',
  question:'到了 17bb，大盲和開池的 UTG 如果分別拿到 AJs，會做一樣的決定嗎？',
  feedback:'先坐在大盲，把小盲推進來的範圍拆開。等大盲的決定看完，再把 AJs 交到 UTG 手上。',
  sections:[
    {
      title:'先看看 5.88% 裡面是哪幾手',
      paragraphs:[
        '小盲推完，UTG 還沒決定要不要跟注。大盲如果跟進去，有機會和小盲單挑，也有可能 UTG 一起跟。先只看大盲在這一步跟了多少。',
        '10、12、14bb 都是 5.88%。把三個範圍攤開，裡面也完全一樣。口袋對從 88 到 AA，suited broadway 有 AJs、AQs、AKs，不同花只有 AQo、AKo。',
        '七種口袋對各六組，三種同花牌各四組，兩種不同花牌各十二組，合計 78 組。拿全部 1,326 種兩張底牌當分母，剛好約 5.88%。到 17bb，少掉的 0.30%，差不多就是四組牌。'
      ],
      chart:chart('UTG 開到 2bb、小盲全下，大盲跟注比例',()=>byDepth(short,d=>rate(big(d),'C')),
        '這是大盲面對兩家已經入池的策略。UTG 後面會不會再跟，現在還不知道。','call')
    },
    {
      title:'先退出的是 AJs，88 還在',
      paragraphs:[
        '從 14bb 到 17bb，大盲拿 AJs，跟注比棄牌多賺 0.264bb 變成少賺 0.485bb。剛才那四組，正好是四種花色的 AJ。',
        '跟著這手牌多看幾個深度。有一個地方值得注意，從 12bb 加深到 14bb，跟注的價值還增加了一點。光用要跟多少錢，沒辦法排出這五桌的順序。',
        '先回頭看小盲。AJs 最喜歡遇到哪種全下？一個很直接的例子，就是對方也有 A，踢腳卻比 J 小。'
      ],
      chart:chart('大盲拿 AJs 跟注小盲全下，相對於棄牌的 EV',()=>byDepth(short,d=>callEV(big(d),aceJack)),
        '每一列都是大盲這一步的完整 EV，已經把 UTG 後續可能的回應算進去。','call','bb')
    },
    {
      title:'小盲的 ATo 跑到哪裡去了？',
      paragraphs:[
        '大盲拿 AJs，和 ATo 單獨攤牌，平均能分到 73.88%。翻牌再來一張 A，兩邊都中頂對，J 踢腳還是贏。',
        '10bb 小盲拿到 ATo，遇到 UTG 開池全部推。到了 14bb，全下只剩三成左右。再到 17bb，這手牌全部改成平跟。',
        '小盲在 14bb 和 17bb 的整體全下率分別是 10.41% 和 9.24%。總量只少一點，對 AJs 很有利的 ATo 卻整批離開了。拿 ATs 再看一次，推的比例也從全部降到約三分之二。'
      ],
      chart:chart('小盲拿 ATo 面對 UTG 開池，直接推多少',()=>byDepth(short,d=>rate(first(d),'RAI','ATo')),
        '這次每列的分母是小盲拿到 ATo 的那十二組。12bb 和 14bb 沒推的部分都平跟。17bb 也都平跟，到了 20bb 才有 14.5% 加到 5.5bb。','jam')
    },
    {
      title:'只算和小盲單挑，會漏掉什麼？',
      paragraphs:[
        '先做一個假設，讓 UTG 每次都棄牌。14bb 大盲跟 13bb，最後兩家的 28bb 加上 UTG 的 2bb 和整桌前注 1bb，會有 31bb，需要 41.94%。17bb 則要跟 16bb 打 37bb，需要 43.24%。',
        '再按照小盲的推牌權重，移除大盲的 AJs 之後估算單挑權益。17bb 的價格變貴，能分回來的比例也下降，但估算值仍然略高於剛才那條打平線。',
        '如果到這裡就停，會以為 17bb 也能跟注。回到實際牌局，UTG 可以帶著很強的牌一起進來。底池會變大，大盲能分到的比例也會變。這張圖還省略其他玩家棄牌的資訊，不能直接拿估算值當成跟注 EV。',
        '所以真正下決定時，要回到第二張圖的 −0.485bb。前面那筆假設的用途，是找出為什麼只拿自己的牌去跟小盲跑一次勝率，可能會做出不同決定。'
      ],
      chart:chart('假設 UTG 總是棄牌，大盲 AJs 單挑需要多少',()=>[14,17].flatMap(d=>[
        [d+'bb 假設門檻',percent((d-1)/(nodes[big(d)].pot+d-1))],
        [d+'bb 單挑估計',equity(first(d),aceJack,'RAI')]
      ]),'每兩列放在一起看。門檻假設只剩兩家，估計只用大盲的兩張牌和小盲的全下範圍。')
    },
    {
      title:'換成 UTG 拿 AJs，這一次真的只剩兩家',
      paragraphs:[
        '現在回到牌局開頭，讓 UTG 拿 AJs 開到 2bb。小盲推 17bb，大盲棄牌，輪回 UTG。這次 UTG 已經放了 2bb，只要跟 15bb 打 36bb，門檻約 41.67%。',
        '除了跟注比較便宜，這次跟下去就是單挑。沒有另一家能在後面拿著 AA 跟進來。UTG 的 AJs 可以多賺 1.071bb。',
        '一路加深到 25bb，UTG 開到 2.1bb，被推後大盲棄牌，AJs 還是能跟注。圖裡從 12bb 開始，因為 10bb 的 UTG 拿 AJs 第一次行動就會全下，沒有先開到 2bb 再跟注全下的機會。'
      ],
      chart:chart('改由 UTG 拿 AJs，等大盲棄牌後跟注全下的 EV',()=>byDepth([12,14,17,20,25],d=>callEV(back(d),aceJack)),
        '每列都和 UTG 現在棄牌相比。25bb 的開池尺寸是 2.1bb，其他四桌是 2bb。','call','bb')
    },
    {
      title:'下一手碰到邊界的牌是 88',
      paragraphs:[
        '再坐回大盲。17bb 拿 AJs 已經棄牌，88 還能跟注。88 碰到小盲的 AQ、AK，大部分時候是兩張高牌來追自己，和 AJs 碰到更好踢腳的處境很不一樣。',
        '到了 20bb，88 跟注和棄牌的 EV 只差 0.002bb，原解的跟注率仍有四成左右。再到 25bb，跟注會少賺 1.191bb，連 AQo 也會棄牌。',
        '所以從 10bb 往上學，先記住大盲那 78 組的出發點。17bb 先檢查 AJs，20bb 再檢查 88。到了這種接近零的分界，混合比例容易受收斂影響，實戰更值得確認小盲還有沒有在推那些弱 A 和比較小的對子。'
      ],
      chart:chart('大盲拿 88 跟注小盲全下，相對於棄牌',()=>byDepth([14,17,20,25],d=>callEV(big(d),'88')),
        '這幾桌都是 UTG 開池。換成後位開，兩個對手的範圍都會跟著改。','call','bb')
    }
  ],
  transfer:'拿 AJs 碰到小盲推，先看是自己開池，還是自己坐在大盲，後面還有一家要回應。再找小盲會推到哪一手比 J 小的 A。',
  resolution:'17bb，UTG 開、小盲推，大盲 AJs 會蓋。換成 UTG 拿 AJs，等大盲棄牌再跟注，跟注比棄牌多賺 1.071bb。',
  rule:'跟注全下先確認跟下去會剩幾家。若後面還有人能跟注，單挑的門檻只能拿來做對照。'
};

const jackQueen=[aceJack,'AQo'];
const smallRaise=h=>versus(atTwenty,h,'R5.5');
const opener='after20-UTG-SB-BB-UTG';
const headsUp='after20-UTG-SB-BB-F-SB',threeWay='after20-UTG-SB-BB-C-SB';

const thirdShove={
  slug:'cold-shove',topic:'threebet',focus:aceJack,
  title:'20bb 大盲拿 AJs 願意冷推，卻不願跟注全下，換成 AQo 呢？',
  aim:'把小盲的兩種 3bet 分開，找出大盲冷 4b 想逼走的牌，和留下來最難打的牌',
  tags:[...frame,'17bb','20bb','25bb','AQo','ATs','KQs','冷 4b'],
  nodeIds:[raised,hit,atTwenty,opener,headsUp,threeWay,big(20,'R5.5','LJ'),big(20,'RAI','LJ'),
    vsSmallRaise(17),vsSmallRaise(25),first(17),first(25)],
  focusByNode:{[opener]:'AKo',[headsUp]:'99',[threeWay]:'99',[atTwenty]:'AA',[first(17)]:'AA',[first(25)]:'AA'},
  holding:'AsJs',
  intro:'UTG 開到 2bb，中間五家棄牌，小盲加到 5.5bb。大家都有 20bb，大盲 A♠️J♠️ 直接推。換成小盲自己推 20bb，大盲拿這手卻會棄牌。',
  question:'如果把大盲換成 A♠️Q🔷，這兩種價格都會比較容易打嗎？',
  feedback:'先把兩次決定分清楚。這一手大盲還沒跟過，直接對小盲的 3bet 再加注，叫做冷 4b。另一手大盲只能跟注全下或棄牌。',
  sections:[
    {
      title:'兩次都要再放 19bb，想要的結果卻不同',
      paragraphs:[
        '小盲先加到 5.5bb，大盲如果推，UTG 和小盲都有可能棄牌。兩家都棄牌，就拿下眼前的 9.5bb。小盲如果已經全下，大盲要贏一定得靠攤牌，還要等 UTG 決定是否一起跟。',
        '把兩手牌放在一起。大盲 AJs 對 5.5bb 全部推，面對全下全部棄牌。AQo 則會跟注全下，對 5.5bb 只有 24.5% 會推。',
        'AQo 冷推比棄牌少 0.014bb，已經非常接近，混合頻率可能受收斂影響。比較值得追的是，兩張同花的 AJ 為什麼對 5.5bb 有明確的全下價值，面對全下卻連跟注都不夠？'
      ],
      chart:chart('20bb 大盲現在放進剩下的籌碼，和棄牌差多少',()=>jackQueen.flatMap(h=>[
        [h+' 冷推',gap(raised,h,'RAI','F')],[h+' 跟注全下',callEV(hit,h)]
      ]),'UTG 還沒回應。這份解遇到小盲 5.5bb，大盲只有棄牌和推 20bb 兩個選項。',['jam','call','jam','call'],'bb')
    },
    {
      title:'先看小盲拿什麼牌加到 5.5bb',
      paragraphs:[
        '小盲遇到 UTG 開池，有 8.06% 會直接推，只有 1.29% 會加到 5.5bb。這兩個範圍怎麼分配強牌？',
        '挑 AA 和 AKo 來看。AA 大部分都加到 5.5bb，AKo 卻全部推。再挑兩手較弱的 A，ATo 和 AJo 都有一部分會加到 5.5bb。',
        '這個小尺寸有極化的特徵。一端有很想看到有人再加注的 AA，另一端有希望先拿下底池的弱 A。中間的 AKo 在這裡全部推。對手棄牌就能直接拿下底池，被跟注了，兩張高牌也有贏面。',
        '先記住小盲的 ATo 和 AJo。大盲推完要等 UTG 先回應，等一下再看這兩手有沒有留下來攤牌。'
      ],
      chart:chart('小盲拿到這一手，加到 5.5bb 的比例',()=>byHand(['AA','AKo','ATo','AJo'],h=>rate(atTwenty,'R5.5',h)),
        '這四列各自從一手牌開始算，沒有用加到 5.5bb 的部分也可能選擇跟注。','raise')
    },
    {
      title:'大盲有一張 A，先少撞幾組 AA？',
      paragraphs:[
        '六組 AA 裡，小盲用 88% 加到 5.5bb，等於約 5.28 組。大盲如果拿 KQs，四張 A 都還在。換成 AJs，外面只剩三張 A，兩張一組只有三種組合。',
        '三組乘上 88%，剩 2.64 組。AQo 一樣拿走一張 A，所以移除 AA 的效果相同。',
        '這能幫忙理解為什麼大盲拿 KQs 冷推，會比棄牌少賺 1.009bb。它沒有擋到這一大批 AA。不過只用這一點，還解釋不了為什麼 AJs 推得比 AQo 好。'
      ],
      chart:chart('估算小盲加到 5.5bb 的 AA 還剩幾組',()=>byHand([...jackQueen,'KQs'],h=>
        round(smallRaise(h).kept.find(x=>x.name==='AA').w)),
        '只從小盲的加注範圍扣除大盲實際拿走的兩張牌，還沒有假設 UTG 會怎麼做。',null,'組')
    },
    {
      title:'要是剛好撞上 AA，J 和 Q 哪一張更重要？',
      paragraphs:[
        '先把對手手上的兩張牌翻開。碰到 AA，兩手都已經輸很多。AQo 的 Q 比 J 大，單獨中一對 Q 仍然追不上 AA。AJs 多了兩張同花，能做出同花反超的機會高一些。',
        '碰到 KK，兩手都能靠一張 A 反超，AJs 還多保留同花的可能。把兩個對手分別放進去算。',
        '如果對手是 AJo，結果會反過來。AQo 有 73.88% 權益，AJs 只有 52.51%。這就給了我們一個判斷方法。要問 Q 踢腳和同花哪一個重要，先想對方真的會留下多少比 Q 小的 A。'
      ],
      chart:chart('兩手牌單獨攤牌，大盲能分到多少',()=>['AA','KK'].flatMap(v=>
        jackQueen.map(h=>[h+' 對 '+v,percent(smallRaise(h).kept.find(x=>x.name===v).eq)])),
        '只指定小盲的一手牌做比較。這些數字還沒有乘上小盲加注或跟注全下的頻率。')
    },
    {
      title:'直接算小盲整段範圍的勝率可以嗎？',
      paragraphs:[
        '小盲拿 AJo，約 59% 會直接推，只有約 6% 加到 5.5bb。大盲跟注全下時，一旦小盲是 AJo，就一定會一起發到河牌，AQo 的好踢腳可以派上用場。',
        '如果先加到 5.5bb，小盲沒有承諾一定跟注全下。先試著放寬假設，讓小盲加進來的每一手都和大盲攤牌，看看兩種尺寸分別會得到什麼結果。',
        '有趣的是，對小盲整個 5.5bb 範圍，AQo 的單挑權益還略高。回到第一張圖，冷推的 EV 卻是 AJs 比較高。光比加注範圍的平均勝率，連順序都可能看反。',
        '要是小盲見到大盲推，就把被 AQo 壓住的弱 A 都棄掉，AQo 還有這麼好的權益嗎？接著照出手順序看。'
      ],
      chart:chart('只對小盲原本的範圍估算單挑攤牌權益',()=>['R5.5','RAI'].flatMap(c=>
        jackQueen.map(h=>[h+' 對 '+(c==='RAI'?'全下':'5.5bb'),equity(atTwenty,h,c)])),
        '按各牌型權重移除大盲兩張牌，未納入 UTG、已棄牌玩家，或小盲被推後再選牌的效果。')
    },
    {
      title:'大盲冷推，UTG 連 AKo 都會棄牌',
      paragraphs:[
        '先坐回 UTG。你已經開到 2bb，面對小盲的 5.5bb 和大盲的 20bb，要補 18bb。眼前有 28.5bb，小盲還沒決定要不要一起跟，不能當成補完就和大盲單挑。',
        'UTG 只拿 JJ 以上和 AKs 跟注。拿 AKo 跟反而少賺 0.172bb。這十二組 AKo 都會棄牌，所以大盲拿 AJs 或 AQo 去推，有機會讓開池時領先自己的牌放棄。',
        '先不扣另外兩家的牌，UTG 跟注的是四種口袋對各六組，加四組 AKs，共二十八組。大盲拿 AJs 和 AQo 都會擋住三組 AA、一組 AKs，再分別擋住三組 JJ 或 QQ，剩下都只有二十一組。光數組合，還不能解釋兩手冷推的差別。'
      ],
      chart:chart('面對大盲冷推，UTG 跟注比棄牌多賺多少？',()=>byHand(['TT','JJ','AKo','AKs'],h=>callEV(opener,h)),
        'UTG 先決定。這四手的 EV 都已經算進小盲可能跟注全下的情況。','call','bb')
    },
    {
      title:'UTG 棄牌後，小盲還會讓 AQo 靠踢腳贏嗎？',
      paragraphs:[
        '現在固定 UTG 棄牌。小盲還要補 14.5bb，跟完底池 43bb。先前加到 5.5bb 的 ATo 和 AJo 全部棄牌，AA、KK、QQ 和 AQs、KQs 卻每次都跟。',
        '再看大盲的 AQo。對小盲的 AJo 原本有約 74%，現在趕走了這批自己大幅領先的牌，並沒有機會靠踢腳再多贏他 14.5bb。碰上 AA、KK，又比 AJs 少了做同花的機會。',
        '用小盲實際跟注的那段牌重算，AJs 的攤牌權益反而領先 AQo 約 2.4%。這是冷推能改變相對價值的一個原因。大盲還能靠兩家都棄牌直接拿走底池，偶爾也會遇到 UTG 跟注，不能只拿這張圖算整筆冷推的收益。'
      ],
      chart:chart('大盲對小盲的單挑權益，換成跟注範圍後誰領先？',()=>[
        ...jackQueen.map(h=>[h+' 對 5.5bb',equity(atTwenty,h,'R5.5')]),
        ...jackQueen.map(h=>[h+' 對跟注',equity(headsUp,h,'C')])
      ],'前兩列假設小盲加到 5.5bb 的牌都攤牌。後兩列只用 UTG 棄牌後小盲肯跟的牌。都扣掉大盲兩張，未還原其他人的棄牌。')
    },
    {
      title:'UTG 跟了，小盲的價格變好，99 怎麼反而棄牌？',
      paragraphs:[
        '小盲拿 99，六組裡只有 5% 會先加到 5.5bb，平均 0.3 組。UTG 棄牌，這一小部分都跟注全下，平均比棄牌多賺 2.636bb。',
        '假如 UTG 也把剩下的 18bb 放進來，小盲同樣補 14.5bb，這次能爭 61bb。打平只需要分到約 23.8%，比單挑的 33.7% 低。可是 UTG 跟的二十八組裡，有二十四組都是比 99 大的口袋對。多了這位對手，跟注反而少賺約 3bb。',
        '小盲的 AQs 也從每次都跟，變成約 75% 跟注。這次跟注比棄牌少 0.008bb，可能有收斂誤差。看見底池變大時，先找出新加入的是哪些牌，再決定跟注門檻降得夠不夠。'
      ],
      chart:chart('小盲補 14.5bb 的 EV，UTG 先棄或先跟差多少？',()=>['99','AQs'].flatMap(h=>[
        [h+'，UTG 棄',callEV(headsUp,h)],[h+'，UTG 跟',callEV(threeWay,h)]
      ]),'正值表示跟注比棄牌好。UTG 棄牌時小盲和大盲單挑，UTG 跟注時再跟就要三家攤牌。','call','bb')
    },
    {
      title:'開池方移到 LJ，小盲推進來也能跟注了',
      paragraphs:[
        '維持 20bb，前面改由 LJ 開到 2bb，小盲的 3bet 仍有 5.5bb 和全下。把大盲的 AJs 放回去，這次冷推和跟注全下都有明顯正 EV。',
        'UTG 開池時，小盲推到底，大盲跟注 AJs 少賺 0.472bb。LJ 開池時，同樣跟注多賺 0.785bb。成本還是 19bb。',
        '換一個開池方，會一起改動小盲怎麼選牌，以及大盲跟注之後，開池方還可能拿什麼牌繼續。這兩個變化不能單靠最後投入的 19bb 看出來。'
      ],
      chart:chart('大盲拿 AJs，開池從 UTG 換成 LJ',()=>['UTG','LJ'].flatMap(p=>[
        [p+' 開，冷推',gap(big(20,'R5.5',p),aceJack,'RAI','F')],[p+' 開，跟注全下',callEV(big(20,'RAI',p),aceJack)]
      ]),'每兩列都先固定開池方，再分別看小盲加到 5.5bb 和直接推。',['jam','call','jam','call'],'bb')
    },
    {
      title:'回到 UTG，這條經驗可以用到多深？',
      paragraphs:[
        '17bb 小盲加到 5.5bb，這個尺寸只占 0.05%，拿 AA 也只用了 3%。大盲 AJs 的冷推 EV 雖然是正的，這麼少出現的分支不適合拿來當主要依據。',
        '20bb 小盲把大量 AA 放進 5.5bb。25bb 又換成加到 7.1bb，這一次 AA、KK、QQ 全部用小尺寸加注，大盲的 AJs 冷推已經虧 0.248bb。',
        '所以看到小盲沒有全下，先把他的強牌找出來。拿走一張 A 可以減少碰到 AA 的機會，KK 和 QQ 卻一組都沒少。這對大盲願不願意多推 5bb 很重要。'
      ],
      chart:chart('UTG 開池、小盲非全下 3bet，大盲 AJs 冷推的 EV',()=>byDepth(current,d=>gap(vsSmallRaise(d),aceJack,'RAI','F')),
        '17、20bb 的小盲加到 5.5bb，25bb 加到 7.1bb。每列都相對於大盲棄牌。','jam','bb')
    }
  ],
  transfer:'當小盲把 AK 全部推、卻把大部分 AA 留給非全下 3bet，試著分開想。面對全下要跟哪些弱 A 攤牌？自己冷推，又會留下哪些大對子？',
  resolution:'20bb UTG 開、小盲加到 5.5bb，大盲 AJs 冷推有 0.244bb 的優勢。小盲先推，大盲拿 AJs 改成棄牌，AQo 可以跟注。位置換成 LJ 開池，AJs 也能跟注。',
  rule:'要跟注全下，先看已經承諾攤牌的範圍。要冷推，還得想兩個對手分別會放棄哪一段。'
};

const jamButton='d30-CO-BTN-2';
const jamSmall='d30-CO-SB-2';
const smallTurn='br-'+jamButton+'-RAI';
const bigTurn=smallTurn+'-F';
const afterSmall='br-'+jamSmall+'-RAI';
const cutoffButton='d30-CO-BTN-3jam';
const cutoffSmall='d30-CO-SB-3jam';
const buttonSeats=[['小盲',smallTurn,29.5],['大盲',bigTurn,29],['CO',cutoffButton,27.9]];
const kingJack='KJs';
const jackHands=[kingJack,'AJo'];
const shoving=(id,hero)=>versus(id,hero,'RAI');
const matchup=(id,hero,villain)=>percent(shoving(id,hero).kept.find(x=>x.name===villain).eq);

const switches={
  slug:'cold-kings',topic:'threebet',focus:kingJack,
  title:'大盲的 KJs 能跟注 BTN 全下，換成小盲推得更寬，反而得棄牌？',
  aim:'先把同一手牌換三個位置，再看誰在推，找出 KJs 和 AJo 的跟注順序為什麼會對調',
  tags:['翻前','Chip EV','第三人','CO','BTN','SB','BB','30bb','KJs','AJo','KQs'],
  nodeIds:[smallTurn,bigTurn,cutoffButton,jamButton,jamSmall,afterSmall,cutoffSmall],
  focusByNode:{[jamButton]:'AQo',[jamSmall]:'AJo',[cutoffSmall]:'AJo'},
  holding:'KcJc',
  intro:'8 人桌，每人 30bb。CO 開到 2.1bb，BTN 直接推。小盲拿 K☘️J☘️ 全部棄牌。如果小盲棄牌，換大盲拿這手牌，卻是全部跟注。',
  question:'只多放了半個大盲，跟注真的差這麼多嗎？如果 BTN 棄牌、小盲直接推，大盲還能不能跟注？',
  feedback:'先固定 BTN 全下，看看哪個位置拿到最好的價格。再把自己留在大盲，分別去打 BTN 和小盲主動推進來的那一批牌。',
  sections:[
    {
      title:'小盲、大盲、CO 分別要補多少？',
      paragraphs:[
        'BTN 推完，池裡有 34.6bb，沒有其他人跟注。小盲已經投入 0.5bb，還要補 29.5bb。小盲棄牌，輪到大盲只要補 29bb。如果兩盲都棄牌，CO 開池放過 2.1bb，只要再補 27.9bb。',
        '先假設自己投入這筆籌碼，接下來所有人都棄牌，只和 BTN 攤牌。用這次要補的金額，除以跟注後的底池，就知道單挑要多少權益才打平。',
        '小盲比大盲多需要約 0.42% 的權益。兩人還有另一個差別。小盲跟注後，大盲和 CO 都還能跟注。大盲跟注後，只有 CO 還能跟注。真正能確定只跟 BTN 單挑的，是最後決定的 CO。'
      ],
      chart:chart('BTN 直接推，假設最後單挑，跟注打平需要的權益',
        ()=>buttonSeats.map(([p,id,due])=>[p,percent(due/(nodes[id].pot+due))]),
        '三列各自從前面的人都棄牌開始。小盲、大盲這兩列是單挑試算，實際仍有人能加入。')
    },
    {
      title:'KJs 在三個位置各值多少？',
      paragraphs:[
        '把 BTN 全下的牌攤開，扣掉自己的 KJs，估計單挑攤牌有 46.16% 權益。比剛才三個價格都高，尤其小盲只高了一點點。',
        '真的把 KJs 依序交給這三個人，直接看跟注和棄牌的 EV，小盲卻已經不該跟注。',
        '單挑估算只拿掉自己兩張底牌，沒有還原其他人蓋過哪些牌，也沒把有人再跟的情況算進去。拿它找邊界很方便，靠近邊界就要回到自己這個位置的解。'
      ],
      chart:chart('面對 BTN 全下，KJs 跟注相對棄牌的 EV',()=>buttonSeats.map(([p,id])=>[p,callEV(id,kingJack)]),
        '從小盲換到大盲，跟注多了約 0.51bb。這裡價格和後面人數一起改變。','call','bb')
    },
    {
      title:'先看大盲整體會怎麼調整',
      paragraphs:[
        '接下來固定自己在大盲。第一桌 CO 開到 2.1bb，BTN 推，小盲棄牌。第二桌 CO 一樣開，BTN 棄牌，換成小盲推。兩桌都是大盲先決定，CO 還在後面。',
        '小盲已經投入 0.5bb。由他全下，池裡會比 BTN 推少 0.5bb。大盲一樣要補 29bb，單挑打平需要的權益從 45.60% 升到 45.96%。',
        '雖然稍微貴一點，小盲的全下範圍比 BTN 寬了一倍多。大盲整體跟注率也確實提高約 1.4%。要是只記得對方全下範圍寬，自己就跟注得寬，很容易把剛才的 KJs 也留在跟注範圍裡。'
      ],
      chart:chart('BTN 和小盲的全下率，以及大盲分別跟注多少',()=>[
        ['BTN 推',rate(jamButton,'RAI')],['小盲推',rate(jamSmall,'RAI')],
        ['大盲跟注 BTN',rate(bigTurn,'C')],['大盲跟注小盲',rate(afterSmall,'C')]
      ],'前兩列的分母各是輪到該位置面對 CO 開池的全部手牌。後兩列只看已經遇到全下的大盲。',['jam','jam','call','call'])
    },
    {
      title:'結果 KJs 被換掉，AJo 進來了',
      paragraphs:[
        '先把兩手牌的踢腳都固定成 J。面對 BTN，KJs 跟注比棄牌多賺約 0.2bb，AJo 卻要少賺 1.43bb。換成小盲推進來，反而是 AJo 能跟注、KJs 要棄牌。',
        '如果只有價格變貴，兩手牌都應該更難跟。這裡一手變差、另一手變好，先回去找兩個人推的牌裡，有哪幾種會特別影響這兩手。',
        '先看 AJo 最不想遇到的組合。對上 AQ 和 AK，翻牌發一張 A，兩個人都中頂對，自己的 J 卻不夠大。'
      ],
      chart:chart('大盲拿 KJs、AJo 跟注全下，跟注相對棄牌的 EV',()=>jackHands.flatMap(h=>[
        [h+' 對 BTN',callEV(bigTurn,h)],[h+' 對小盲',callEV(afterSmall,h)]
      ]),'同樣拿 AJo，換一個人推，跟注的價值多了 1.686bb。KJs 卻少了近 1.3bb。','call','bb')
    },
    {
      title:'BTN 全下裡的 AQ、AK 多不多？',
      paragraphs:[
        'BTN 面對 CO，AQo 有 84% 全下，AKo 有 60.5% 全下。自己拿 AJo，已經把這兩手不同花 A 各從十二組擋到九組。乘上剛才的全下率，兩手合計還有約十三組。',
        '這十三組占扣牌後 BTN 全下範圍的約 39%。碰到它們，AJo 大約只剩四分之一的權益。KJs 打 AQo 的時候，至少 K、J 兩張都有機會中一對反超。',
        'KJs 碰到 AKo，K 被壓制，這個好處就小了很多。所以看到對方常推 offsuit broadway，要再分一次，有多少是 AQ、多少是 AK。'
      ],
      chart:chart('分別遇到 BTN 的 AQo、AKo，兩手牌的單挑權益',
        ()=>['AQo','AKo'].flatMap(v=>jackHands.map(h=>[h+' 對 '+v,matchup(jamButton,h,v)])),
        '這張圖一次只跟一種牌比，還沒有加權到整個全下範圍。')
    },
    {
      title:'小盲多推了一整手 AJo',
      paragraphs:[
        'BTN 的 AJo 有 98.5% 跟注，剩下加到 6.3bb，沒有直接推。換成小盲，AJo 每次都推進去。',
        '這次大盲拿 KJs，擋掉一張 J，小盲還有九組 AJo。翻牌來一張 J，本來以為中了一對不錯，現在卻被對方的 A 壓住。',
        '換成大盲自己也拿 AJo，對方剩下七組不同花 AJ，多數時候平分。換成 KQs，對方的 A、J 一張都沒擋到，卻還有兩張不同的高張能反超。能擋幾組和碰到以後有多少勝率，得分開看。'
      ],
      chart:chart('假設小盲拿 AJo，大盲各手牌的單挑權益',
        ()=>byHand([...jackHands,'KQs'],h=>matchup(jamSmall,h,'AJo')),
        '大盲拿 KJs、AJo、KQs 時，小盲的 AJo 分別還有九、七、十二組。')
    },
    {
      title:'只把 AJo 抽掉看看',
      paragraphs:[
        '再做一個簡單的比較。把小盲的全下範圍照原本的組數加權一次，再先抽掉 AJo，其他牌用原本的比例重新加權。',
        '對 KJs 來說，去掉這一批牌，單挑權益多了約 2%。對 AJo 來說，反而少了約 0.37%。原本遇到可以平分的牌，還比碰到其他手牌的平均結果好。',
        '這一步只用來看 AJo 對整體的影響。實戰小盲如果把 AJo 拿去做非全下 3bet，其他牌也可能一起改。CO 還能跟注，目前也沒有把他加進試算，不能用這張圖替新打法算跟注 EV。'
      ],
      chart:chart('大盲對小盲全下的估計單挑權益，抽掉 AJo 前後',
        ()=>jackHands.flatMap(h=>{
          const group=shoving(jamSmall,h);
          return [[h+' 原本',percent(group.eq)],[h+' 抽掉後',equityWithout(group,['AJo'])]];
        }),'保留其餘手牌的相對權重，沒有重新求解。')
    },
    {
      title:'最後換回 CO，KJs 值得跟注嗎？',
      paragraphs:[
        '小盲推 30bb，大盲棄牌。CO 已經放了 2.1bb，只要補 27.9bb 就能保證單挑。這時 KJs 跟注的價值剛好回到棄牌附近。',
        '原解的跟注率有 96%，跟注和棄牌的 EV 卻只差 0.005bb。換成 AJo，兩個位置都跟，但 CO 比大盲多賺將近兩個大盲。',
        '這樣就能分出兩種調整。對手換人推，回去看哪些牌進入全下範圍。推的人沒換、自己換了位置，先扣掉已經投入的籌碼，再數身後還有誰。光是改變其中一個條件，就可能讓 KJs 從跟注變成棄牌。'
      ],
      chart:chart('小盲全下，跟注相對棄牌的 EV',()=>jackHands.flatMap(h=>[
        ['大盲 '+h,callEV(afterSmall,h)],['CO '+h,callEV(cutoffSmall,h)]
      ]),'兩列 CO 都在大盲棄牌之後才輪到他。CO 的棄牌 EV 是 0.015bb，圖上已經扣掉。','call','bb')
    }
  ],
  transfer:'如果大盲把 KJs 的 J 換成 Q，遇到小盲全下還會棄牌嗎？',
  resolution:'KQs 全部跟注，跟注比棄牌多賺 0.481bb。遇到小盲的 AJo，KQs 不會再因為同中一張 J 卻輸踢腳而吃虧。',
  rule:'對手推得更寬，先確認多出來的牌壓住誰。整體跟注範圍變寬，不代表原本能跟的每一手牌都會留下。'
};

export const coldDepths=[thirdJack,thirdShove,switches];
