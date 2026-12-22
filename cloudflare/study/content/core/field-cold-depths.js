import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {byDepth,byHand,callEV,equity,round} from './rfi-evidence.js';
import {percent,versus} from './defence-ranges.js';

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
const frame=['翻前','ChipEV','UTG','SB','BB','AJs','第三人'];
const current=[17,20,25];
const atTwenty=first(20);
const raised=vsSmallRaise(20);
const hit=big(20);

const thirdJack={
  id:'core-field-cold-jack',topic:'threebet',focus:aceJack,
  title:'UTG 開、小盲推，大盲連著三桌都接 5.88%。多帶 3bb，先少了哪手？',
  aim:'追蹤大盲的 AJs 和 88，再把同一手牌交給開池者，分清楚誰還要等第三家行動',
  tags:[...frame,'10bb','12bb','14bb','17bb','20bb','25bb','88'],
  nodeIds:[...short.map(d=>big(d)),big(25),...short.map(first),...[12,14,17,20,25].map(back)],
  focusByNode:Object.fromEntries(short.map(d=>[first(d),'ATo'])),
  intro:'八人桌，每人 10bb。UTG 開到 2bb，中間都蓋，小盲推 10bb。大盲拿 A☘️J☘️，前面已經有兩家放錢，現在接全下還能賺 0.271bb。加深到 12bb、14bb，這手牌也都能接。',
  question:'到了 17bb，大盲和開池的 UTG 如果分別拿到 AJs，會做一樣的決定嗎？',
  feedback:'先坐在大盲，把小盲推進來的範圍拆開。等大盲的決定看完，再把 AJs 交到 UTG 手上。',
  sections:[
    {
      title:'先看看 5.88% 裡面是哪幾手',
      paragraphs:[
        '小盲推完，UTG 還沒決定要不要接。大盲如果跟進去，有機會和小盲單挑，也有可能 UTG 一起跟。先只看大盲在這一步跟了多少。',
        '10、12、14bb 都是 5.88%。把三個範圍攤開，裡面也完全一樣。口袋對從 88 到 AA，同花大牌有 AJs、AQs、AKs，不同花只有 AQo、AKo。',
        '七種口袋對各六組，三種同花牌各四組，兩種不同花牌各十二組，合計 78 組。拿全部 1,326 種兩張底牌當分母，剛好約 5.88%。到 17bb，少掉的 0.30 個百分點，差不多就是四組牌。'
      ],
      chart:chart('UTG 開到 2bb、小盲全下，大盲跟注比例',()=>byDepth(short,d=>rate(big(d),'C')),
        '這是大盲面對兩家已經入池的策略。UTG 後面會不會再跟，現在還不知道。','call')
    },
    {
      title:'先退出的是 AJs，88 還在',
      paragraphs:[
        '從 14bb 到 17bb，大盲拿 AJs，跟比蓋多賺 0.264bb 變成少賺 0.485bb。剛才那四組，正好是四種花色的 AJ。',
        '跟著這手牌多看幾個深度。有一個地方值得注意，從 12bb 加深到 14bb，跟注的價值還增加了一點。光用要跟多少錢，沒辦法排出這五桌的順序。',
        '先回頭看小盲。AJs 最喜歡遇到哪種全下？一個很直接的例子，就是對方也有 A，踢腳卻比 J 小。'
      ],
      chart:chart('大盲拿 AJs 接小盲全下，相對於蓋牌的 EV',()=>byDepth(short,d=>callEV(big(d),aceJack)),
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
        '這次每列的分母是小盲拿到 ATo 的那十二組。沒有推的部分，還能平跟或小加。','jam')
    },
    {
      title:'只算和小盲單挑，會漏掉什麼？',
      paragraphs:[
        '先做一個假設，讓 UTG 每次都蓋掉。14bb 大盲跟 13bb，最後兩家的 28bb 加上 UTG 的 2bb 和整桌前注 1bb，會有 31bb，需要 41.94%。17bb 則要跟 16bb 打 37bb，需要 43.24%。',
        '再按照小盲的推牌權重，移除大盲的 AJs 之後估算單挑權益。17bb 的價格變貴，能分回來的比例也下降，但估算值仍然略高於剛才那條打平線。',
        '如果到這裡就停，會以為 17bb 也能接。回到實際牌局，UTG 可以帶著很強的牌一起進來。底池會變大，大盲能分到的比例也會變。這張圖還省略其他玩家蓋牌的資訊，不能直接拿估算值當成跟注 EV。',
        '所以真正下決定時，要回到第二張圖的 −0.485bb。前面那筆假設的用途，是找出為什麼只拿自己的牌去跟小盲跑一次勝率，可能會做出不同決定。'
      ],
      chart:chart('假設 UTG 總是蓋掉，大盲 AJs 單挑需要多少',()=>[14,17].flatMap(d=>[
        [d+'bb 假設門檻',percent((d-1)/(nodes[big(d)].pot+d-1))],
        [d+'bb 單挑估計',equity(first(d),aceJack,'RAI')]
      ]),'每兩列放在一起看。門檻假設只剩兩家，估計只用大盲的兩張牌和小盲的全下範圍。')
    },
    {
      title:'換成 UTG 拿 AJs，這一次真的只剩兩家',
      paragraphs:[
        '現在回到牌局開頭，讓 UTG 拿 AJs 開到 2bb。小盲推 17bb，大盲蓋掉，輪回 UTG。這次 UTG 已經放了 2bb，只要跟 15bb 打 36bb，門檻約 41.67%。',
        '除了跟注比較便宜，這次跟下去就是單挑。沒有另一家能在後面拿著 AA 跟進來。UTG 的 AJs 可以多賺 1.071bb。',
        '一路加深到 25bb，UTG 開到 2.1bb，被推後大盲蓋掉，AJs 還是能接。圖裡從 12bb 開始，因為 10bb 的 UTG 拿 AJs 第一次行動就會全下，沒有先開到 2bb 再接推的機會。'
      ],
      chart:chart('改由 UTG 拿 AJs，等大盲蓋牌後接全下的 EV',()=>byDepth([12,14,17,20,25],d=>callEV(back(d),aceJack)),
        '每列都和 UTG 現在蓋牌相比。25bb 的開池尺寸是 2.1bb，其他四桌是 2bb。','call','bb')
    },
    {
      title:'下一手碰到邊界的牌是 88',
      paragraphs:[
        '再坐回大盲。17bb 拿 AJs 已經蓋掉，88 還能接。88 碰到小盲的 AQ、AK，大部分時候是兩張高牌來追自己，和 AJs 碰到更好踢腳的處境很不一樣。',
        '到了 20bb，88 跟或蓋只差 0.002bb，這份解還有約四成跟注。再到 25bb，跟會少賺 1.191bb，連 AQo 也會蓋掉。',
        '所以從 10bb 往上學，先記住大盲那 78 組的出發點。17bb 先檢查 AJs，20bb 再檢查 88。到了這種接近零的分界，混合比例容易受收斂影響，實戰更值得確認小盲還有沒有在推那些弱 A 和比較小的對子。'
      ],
      chart:chart('大盲拿 88 接小盲全下，相對於蓋牌',()=>byDepth([14,17,20,25],d=>callEV(big(d),'88')),
        '這幾桌都是 UTG 開池。換成後位開，兩個對手的範圍都會跟著改。','call','bb')
    }
  ],
  transfer:'拿 AJs 碰到小盲推，先看是自己開池，還是自己坐在大盲，後面還有一家要回應。再找小盲會推到哪一手比 J 小的 A。',
  resolution:'17bb，UTG 開、小盲推，大盲 AJs 會蓋。換成 UTG 拿 AJs，等大盲蓋掉再接，跟比蓋多賺 1.071bb。',
  rule:'接全下先確認跟下去會剩幾家。若後面還有人能接，單挑的門檻只能拿來做對照。'
};

const jackQueen=[aceJack,'AQo'];
const smallRaise=h=>versus(atTwenty,h,'R5.5');

const thirdShove={
  id:'core-field-cold-shove',topic:'threebet',focus:aceJack,
  title:'20bb 大盲的 AJs 能推回去、不能接，AQo 怎麼剛好倒過來？',
  aim:'把小盲的兩種 3bet 分開，找出大盲冷 4bet 想逼走的牌，和留下來最難打的牌',
  tags:[...frame,'17bb','20bb','25bb','AQo','ATs','KQs','冷 4bet'],
  nodeIds:[raised,hit,atTwenty,big(20,'R5.5','LJ'),big(20,'RAI','LJ'),
    vsSmallRaise(17),vsSmallRaise(25),first(17),first(25)],
  focusByNode:{[atTwenty]:'AA',[first(17)]:'AA',[first(25)]:'AA'},
  intro:'UTG 開到 2bb，中間都蓋，小盲加到 5.5bb。大家都有 20bb，大盲 A♠️J♠️ 直接推。換成小盲自己推 20bb，大盲這手卻會蓋。',
  question:'如果把大盲換成 A♠️Q🔷，這兩種價格都會比較容易打嗎？',
  feedback:'先把兩次決定分清楚。這一手大盲還沒跟過，直接對小盲的 3bet 再加注，叫做冷 4bet。另一手大盲只能接全下或蓋牌。',
  sections:[
    {
      title:'兩次都要再放 19bb，想要的結果卻不同',
      paragraphs:[
        '小盲先加到 5.5bb，大盲如果推，UTG 和小盲都有可能蓋。兩家都蓋，就拿下眼前的 9.5bb。小盲如果已經全下，大盲要贏一定得靠攤牌，還要等 UTG 決定是否一起跟。',
        '把兩手牌放在一起。大盲 AJs 對小加注全部推，面對全下全部蓋。AQo 則會接全下，對小加注只有 24.5% 會推。',
        'AQo 冷推比蓋少 0.014bb，已經非常接近，混合頻率可能受收斂影響。比較值得追的是，兩張同花的 AJ 為什麼對小加注有明確的全下價值，面對全下卻連跟都不夠？'
      ],
      chart:chart('20bb 大盲現在放進剩下的籌碼，和蓋牌差多少',()=>jackQueen.flatMap(h=>[
        [h+' 冷推',gap(raised,h,'RAI','F')],[h+' 接全下',callEV(hit,h)]
      ]),'UTG 還沒回應。這份解遇到小盲 5.5bb，大盲只有蓋牌和推 20bb 兩個選項。',['jam','call','jam','call'],'bb')
    },
    {
      title:'先看小盲拿什麼牌加到 5.5bb',
      paragraphs:[
        '小盲遇到 UTG 開池，有 8.06% 會直接推，只有 1.29% 會加到 5.5bb。這兩個範圍怎麼分配強牌？',
        '挑 AA 和 AKo 來看。AA 大部分都加到 5.5bb，AKo 卻全部推。再挑兩手較弱的 A，ATo 和 AJo 都有一部分會加到 5.5bb。',
        '這個小尺寸有極化的特徵。一端有很想看到有人再加注的 AA，另一端有希望先拿下底池的弱 A。中間有些能靠兩張高牌攤牌、也很希望現在讓對手棄牌的牌，像 AKo，就大量放在全下。',
        '這裡只看得到小盲先怎麼加。大盲推完之後，還要由 UTG 先回應。不能直接把圖裡的 ATo 和 AJo 全部算成大盲一定能逼走的牌。'
      ],
      chart:chart('小盲拿到這一手，加到 5.5bb 的比例',()=>byHand(['AA','AKo','ATo','AJo'],h=>rate(atTwenty,'R5.5',h)),
        '這四列各自從一手牌開始算，沒有用小加注的部分也可能選擇跟注。','raise')
    },
    {
      title:'大盲有一張 A，先少撞幾組 AA？',
      paragraphs:[
        '六組 AA 裡，小盲用 88% 加到 5.5bb，等於約 5.28 組。大盲如果拿 KQs，四張 A 都還在。換成 AJs，外面只剩三張 A，兩張一組只有三種組合。',
        '三組乘上 88%，剩 2.64 組。AQo 一樣拿走一張 A，所以移除 AA 的效果相同。',
        '這能幫忙理解為什麼大盲拿 KQs 冷推，會比蓋少賺 1.009bb。它沒有擋到這一大批 AA。不過只用這一點，還解釋不了為什麼 AJs 推得比 AQo 好。'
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
        '只指定小盲的一手牌做比較。這些數字還沒有乘上小盲加注或接推的頻率。')
    },
    {
      title:'直接算小盲整段範圍的勝率可以嗎？',
      paragraphs:[
        '小盲拿 AJo，約 59% 會直接推，只有約 6% 加到 5.5bb。大盲接全下時，一旦小盲是 AJo，就一定會一起發到河牌，AQo 的好踢腳可以派上用場。',
        '如果先加到 5.5bb，小盲沒有承諾一定接全下。先試著放寬假設，讓小盲加進來的每一手都和大盲攤牌，看看兩種尺寸分別會得到什麼結果。',
        '有趣的是，對小盲整個 5.5bb 範圍，AQo 的單挑權益還略高。回到第一張圖，冷推的 EV 卻是 AJs 比較高。光比加注範圍的平均勝率，連順序都可能看反。',
        '真正推下去，有兩家都蓋牌、只有一家接、兩家一起接的可能。誰留下來和願意放多少錢，都會重新改變各手牌的價值。上面對 AA 和 KK 的例子提供了一個方向，沒有兩家後續完整的回應，還不能精確歸因這筆差額。'
      ],
      chart:chart('只對小盲原本的範圍估算單挑攤牌權益',()=>['R5.5','RAI'].flatMap(c=>
        jackQueen.map(h=>[h+' 對 '+(c==='RAI'?'全下':'5.5bb'),equity(atTwenty,h,c)])),
        '按各牌型權重移除大盲兩張牌，未納入 UTG、已棄牌玩家，或小盲被推後再選牌的效果。')
    },
    {
      title:'開池者移到 LJ，小盲推進來也能接了',
      paragraphs:[
        '維持 20bb，前面改由 LJ 開到 2bb，小盲的 3bet 仍有 5.5bb 和全下。把大盲的 AJs 放回去，這次冷推和接推都有明顯正 EV。',
        'UTG 開池時，小盲推到底，大盲 AJs 接下去少賺 0.472bb。LJ 開池時，同樣接下去多賺 0.785bb。成本還是 19bb。',
        '換一個開池者，會一起改動小盲怎麼選牌，以及大盲接了之後，開池者還可能拿什麼牌繼續。這兩個變化不能單靠最後付的 19bb 看出來。'
      ],
      chart:chart('大盲拿 AJs，開池從 UTG 換成 LJ',()=>['UTG','LJ'].flatMap(p=>[
        [p+' 開，冷推',gap(big(20,'R5.5',p),aceJack,'RAI','F')],[p+' 開，接推',callEV(big(20,'RAI',p),aceJack)]
      ]),'每兩列都先固定開池者，再分別看小盲加到 5.5bb 和直接推。',['jam','call','jam','call'],'bb')
    },
    {
      title:'回到 UTG，這條經驗可以用到多深？',
      paragraphs:[
        '17bb 小盲加到 5.5bb，這個尺寸只占 0.05%，拿 AA 也只用了 3%。大盲 AJs 的冷推 EV 雖然是正的，這麼少出現的分支不適合拿來當主要依據。',
        '20bb 小盲把大量 AA 放進 5.5bb。25bb 又換成加到 7.1bb，這一次 AA、KK、QQ 都全部加小，大盲的 AJs 冷推已經虧 0.248bb。',
        '所以看到小盲沒有全下，先把他的強牌找出來。拿走一張 A 可以減少碰到 AA 的機會，KK 和 QQ 卻一組都沒少。這對大盲願不願意多推 5bb 很重要。'
      ],
      chart:chart('UTG 開池、小盲非全下 3bet，大盲 AJs 冷推的 EV',()=>byDepth(current,d=>gap(vsSmallRaise(d),aceJack,'RAI','F')),
        '17、20bb 的小盲加到 5.5bb，25bb 加到 7.1bb。每列都相對於大盲蓋牌。','jam','bb')
    }
  ],
  transfer:'當小盲把 AK 全部推、卻把大部分 AA 留給小 3bet，試著分開想。面對全下要跟哪些弱 A 攤牌？自己冷推，又會留下哪些大對子？',
  resolution:'20bb UTG 開、小盲加到 5.5bb，大盲 AJs 冷推有 0.244bb 的優勢。小盲先推，AJs 改蓋，AQo 可以接。位置換成 LJ 開池，AJs 也能接了。',
  rule:'要接推，先看已經承諾攤牌的範圍。要冷推，還得想兩個對手分別會放棄哪一段。'
};

export const coldDepths=[thirdJack,thirdShove];
