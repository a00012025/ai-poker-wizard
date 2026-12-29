import {unit,grid,figure} from './evidence.js';

export const jamCalls=unit('core-open',[
  {
    id:'short-price-sixes',sources:'short-price-ten short-price-queen-jack call-ten jam-small-position jam-small-fours',
    title:'10 到 14bb，前位推，跟注底線從哪個位置開始？',
    intro:'12bb，UTG 推，手上有 66。從 UTG+1 到 BTN，每一個人要付的籌碼都一樣，但要等到 CO 才剛好夠跟。換成 14bb，連 CO 都不夠。比較這些跟注，先看自己後面還有誰，再看開池者把哪幾手牌從全下移走。',
    sections:[
      {title:'先固定 UTG 推 12bb，沿著 66 往後移',explains:['jam-small-position'],
        paragraphs:[
          'UTG+1 拿 66 跟注少賺 0.24bb，LJ 少賺 0.19bb，HJ 少賺 0.10bb。到 CO，跟和棄剛好打平。移到 BTN，跟注多賺 0.13bb。',
          'UTG 的全下範圍相同，身後還能跟注的人卻從六家減少到兩家。66 如果遇到另一家也拿著大對子跟，原本對 UTG 兩張高牌的優勢很可能全部消失。',
          '同樣的道理用在 LJ 推 12bb。自己拿 44，從 HJ 移到 BTN，跟注從虧 0.51bb 變成虧 0.23bb。再到 SB，已經投入半個盲注，跟注就多賺 0.21bb，BB 則多賺 0.68bb。',
          '12bb 的 LJ 推，HJ 拿 44 對他的範圍單挑約有 46.77% 勝率。假設後面都棄牌，補 12bb 爭 26.5bb，看起來能賺 0.39bb。算進後面還有四家可以跟注，原解跟注卻虧 0.511bb。'
        ],range:grid('UTG 推 12bb，手上 66，從前位看到 BTN','66',{'UTG+1':'d12-UTG-UTG+1-2jam',LJ:'d12-UTG-LJ-2jam',HJ:'d12-UTG-HJ-2jam',CO:'d12-UTG-CO-2jam',BTN:'d12-UTG-BTN-2jam'})},
      {title:'全桌從 10bb 加深到 14bb，為什麼 88 更想跟？',explains:['jam-small-fours'],
        paragraphs:[
          '固定 CO 面對 UTG。66 跟 10bb 賺約 0.31bb，跟 12bb 打平，跟 14bb 虧約 0.46bb。換成 88，這三次分別賺約 1.47、1.80 和 2.24bb。',
          '扣掉兩張 6，對手在 10bb、12bb 直接推的範圍，都還有約 4.7% 是比 66 小的對子。到 14bb，這些小對子全部消失。比 66 大的對子卻仍占約 18%。',
          '看 14bb 的 77 和 88。拿 66，對面的 77 和 88 分別有 3.45 和 3.81 組，都領先你。拿 88 的時候，這 3.45 組 77 卻變成你最想遇到的牌，對手的 88 只剩一組，這一組又只有約 64% 會推。更關鍵的是，UTG 的 99 到 AA 這時全部開到 2bb。你拿 88 跟注全下，已經不會碰到 UTG 的大對子。',
          '也有反覆改變的邊界。HJ 直接推，CO 拿 44 在 9bb、12bb 每次都跟，10bb、14bb 卻每次都棄牌。跟注成本逐漸提高，但 HJ 會把一部分強牌改成開到 2bb，得同時看是哪一批牌離開了全下範圍。'
        ],range:grid('UTG 的開池範圍，從 77 往上看哪些對子不再 open jam','77',{'10bb':'c10-UTG','12bb':'c12-UTG','14bb':'c14-UTG'},1),
          chart:figure('short-price-sixes',2,'固定 UTG 推、CO 跟。66 接近打平時，88 仍有明顯的跟注優勢。')},
      {title:'換成 ATo，看 AJ 以上占全下多少',
        paragraphs:[
          'UTG+1 推 12bb，ATo 從 LJ 一路到 BTN，跟注分別約虧 0.26bb、虧 0.12bb、打平、賺 0.17bb。這手跟剛才的 66 一樣，到 CO 才開始可以跟。',
          '加深到 14bb，ATo 就算在 BTN 也要虧 0.55bb。扣掉自己的牌，UTG+1 推的 AJ、AQ、AK 合計占比，從 10bb 不到兩成，增加到 14bb 超過三成五。',
          '往上換一手 AJo，或只把 ATo 改成 ATs，14bb 在 LJ 就已經夠跟。遇到更好踢腳的機會越高，同花給的額外勝率就越值得檢查。'
        ],range:grid('固定 UTG+1 推，CO 看 ATo、ATs 和 AJo','ATo',{'10bb':'d10-UTG+1-CO-2jam','12bb':'d12-UTG+1-CO-2jam','14bb':'d14-UTG+1-CO-2jam'})},
      {title:'越後位推，QJs 反而更難跟？',explains:['short-price-queen-jack','call-ten'],
        paragraphs:[
          '10bb，BB 拿 KJo，對 UTG 推略虧，UTG+1 推剛好打平。換成 LJ、HJ、CO、BTN，跟注收益逐一提高，對 BTN 已能多賺約 1.79bb。',
          '但換 SB 拿 QJs，對 UTG 推剛好打平，面對 UTG+1 卻虧 0.14bb。扣掉自己的一張 J，UTG+1 比 UTG 多推約九組 KJo，還多了一些 KK 和 QQ。這些牌剛好讓 QJs 中 J 或中 Q 也很容易落後。',
          '所以大方向可以先記越後位推，通常越容易跟。遇到接近打平的 suited broadway，再回去看對方多推的是自己希望看到的弱踢腳，還是更多會壓制自己的牌。',
          '遇到前位全下，大盲也有一組很接近的比較。10bb 的 BB 拿 KJo，補 9bb 爭 21.5bb，要有約 41.86% 勝率。對 UTG 推約有 41.78%，對 UTG+1 推約有 41.86%。一桌略虧、一桌打平，都沒有明顯的跟注優勢。'
        ],chart:figure('short-price-queen-jack',1,'10bb 的 SB，KJs 對兩家都能跟，QJs 則剛好是例外。')}
    ],
    rule:'前位推 12bb，先用 CO 的兩手邊界記位置。對 UTG 的 66、對 UTG+1 的 ATo 都接近打平。移到前面收緊，移到兩盲把價格算回來。再加深時，重新檢查小對子是否消失、AJ 以上是否更集中。'
  },
  {
    id:'jam-small-ace',sources:'jam-small-kicker jam-small-fives short-price-king-ten',
    title:'14 到 17bb，LJ、HJ 和 CO 的 open jam，怎麼挑跟注的踢腳？',
    intro:'14bb，LJ 推，CO 拿 A9s 跟要虧 0.19bb，ATo 卻幾乎每次跟。17bb，CO 推，SB 拿 KJo 跟注會虧，KTs 反而夠跟。同花和大一點的踢腳，各有什麼情況更重要？',
    sections:[
      {title:'A9s 和 ATo，先看對手有多少 Tx',
        paragraphs:[
          'LJ 推 14bb，對上對手的 ATo，A9s 只有約 32% 勝率，換成 ATo，兩家平均各分一半。再碰到 JTs，A9s 約有 55% 勝率，ATo 卻有約 67%。一張 T 同時改善了兩類對抗。',
          '碰到 AJo 就不一樣。兩手都輸踢腳，A9s 靠同花還有約 31% 勝率，ATo 只剩約 27%。要比較這兩手，先把對手推的 Ax 和 Tx 分開看。',
          '把 LJ 的全下範圍加總，A9s 約有 47.2% 勝率，ATo 約 48.2%。兩手都超過單挑需要的 45.9%，但 CO 後面還有三家。算進他們可能跟注後，ATo 只比棄牌多賺 0.003bb。A9s 在 CO 卻不夠。往後到 BTN 還差約 0.02bb，換 SB 則能多賺約 0.43bb。'
        ],range:grid('LJ 推 14bb，觀察 A9s 和 ATo 隨位置變化','A9s',{CO:'d14-LJ-CO-2jam',BTN:'d14-LJ-BTN-2jam',SB:'d14-LJ-SB-2jam',BB:'d14-LJ-BB-2jam'})},
      {title:'HJ 推 17bb，A9o 要棄，但兩個方向都能補回勝率',explains:['jam-small-kicker'],
        paragraphs:[
          '坐在 SB，HJ 推 14bb，A9o 跟注約賺 0.40bb。推到 17bb 卻要虧約 0.66bb。拿 A9o，對手全下裡 AT 到 AK 的比例已經從約 24% 增加到 31%。',
          '先把 9 換成 T，ATo 跟能多賺約 0.85bb。或者保留 9 改成 A9s，跟也能多賺約 0.49bb。這是踢腳和同花兩個方向都能跨過門檻的例子。'
        ],chart:figure('jam-small-kicker',0,'同樣 SB 面對 HJ，只有 A9o 在 17bb 跌到門檻以下。')},
      {title:'CO 推 17bb，KTs 比 KJo 更適合跟',
        paragraphs:[
          'SB 面對 CO 的全下，KTo 跟注少賺約 1bb。把 T 換成 J，KJo 還是虧約 0.45bb。保留 T 換成 KTs 卻能賺 0.11bb，KJs 更能賺 0.62bb。',
          '只算兩家，KJo 對 CO 的勝率約 44.6%，KTs 約 46.1%。跟完若單挑，SB 補 16.5bb 爭 36bb，約需 45.8% 勝率。KTs 剛好夠跟，KJo 還差約 1.2%。BB 還能跟進來，最後仍以整個決策的 EV 為準。'
        ],range:grid('17bb，SB 面對 HJ 或 CO，從 KTo 往 KTs、KJo 比','KTs',{HJ:'d17-HJ-SB-2jam',CO:'d17-CO-SB-2jam'})},
      {title:'同樣的思路，也能找出口袋對的跟注分界',explains:['jam-small-fives'],
        paragraphs:[
          'HJ 推 17bb，CO 拿 44 跟注虧約 0.79bb，55 能多賺約 0.26bb，66 多賺約 1.47bb。從 44 換到 55，對手會推的 55 從約 3.3 組減到 0.55 組，碰到時也從明顯落後變成平均分池。',
          '再換到 66，對手的 55 恢復成 3.3 組，這一次卻換自己大幅領先。三手牌差得最明顯的對抗，剛好就是對手這批 55。'
        ],chart:figure('jam-small-fives',1,'扣掉自己的對子，看看 HJ 全下的 55 和 66 還剩幾組。')}
    ],
    rule:'比較兩手高張時，先問多一點踢腳能不能把對手常推的幾手牌從落後變成領先。若兩手都常輸踢腳，再看同花夠不夠把勝率補回來。口袋對則找出對手最常推、又剛好卡在自己兩手牌中間的那一對。'
  }
]);
