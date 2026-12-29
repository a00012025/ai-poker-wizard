import {unit,grid,figure} from './evidence.js';

export const blindCall=unit('core-bb',[
  {
    id:'tiny-blinds-queen',sources:'tiny-blinds-king-three tiny-blinds-seven tiny-blinds-button-eight jam-small-two jam-small-ten',
    title:'2 到 5bb，兩盲的跟注範圍和後位全下的範圍差在哪？',
    intro:'4bb，CO 約四成一直接推，SB 也有約四成一會跟。看起來記一張範圍就夠了。實際拿 Q8o，CO 會推，SB 卻要棄。換成 76s，CO 不推，SB 卻願意跟。先看兩個動作的差別。CO 推能讓身後三家都棄牌，SB 跟注卻一定要和 CO 攤牌。',
    sections:[
      {title:'CO 拿 Q8o，可以擋到後面的人用強 Qx 跟注',
        paragraphs:[
          'CO 拿一張 Q，BTN 和兩盲各自能拿到 QQ、AQ、KQ 的組合都變少。即使被跟注不輕鬆，全下還有機會直接贏走兩盲和前注。',
          'SB 面對這個全下，Q 仍然能擋強牌，卻沒辦法再讓 CO 棄牌。扣掉自己的 Q 和 8，CO 的 Q9 到 AQ 還有約六十組會推。碰到 AQ 或 KQ，Q8o 單挑都只有約四分之一勝率。',
          '76s 則能靠兩張活牌、順子和同花改善。對上 AQ、KQ、Q9o 都還有四成左右勝率。這就是 4bb 的 SB 跟注範圍裡保留 97s、87s、76s，卻先放掉 Q8o 的一個理由。'
        ],range:grid('4bb 的 CO 和 SB，兩邊約四成的範圍差在哪？','Q8o',{'CO 先推':'c4-CO','SB 對 CO':'d4-CO-SB-2jam'})},
      {title:'回到 2bb 和 3bb，先算已經放進去的盲注',explains:['jam-small-two','tiny-blinds-seven'],
        paragraphs:[
          'HJ 推 2bb，SB 補 1.5bb。若 BB 棄牌，最後爭 6bb，只要四分之一的勝率。換成 SB 棄牌，BB 只要補 1bb 爭 5.5bb，約 18% 就夠。',
          'HJ 改推 3bb，SB 跟注單挑的門檻就變成 31.25%，BB 也要約 26.7%。SB 拿 94s，2bb 跟注能多賺約 0.18bb，3bb 跟注卻要虧約 0.12bb。',
          '越接近兩三個大盲，已經放在桌上的半個或一個大盲影響越大。兩家還有一個差別，SB 先跟完不一定能單挑，BB 最後跟則不用再估後面的人。',
          '3bb，SB 面對 UTG+1 全下，87o 跟能賺 0.023bb，T7o 跟卻要虧 0.015bb。換成 CO 推得更寬，反而跟 T7o、棄 87o。邊界上別只看全下頻率，還要看對方多推了哪些 Tx。'
        ],chart:figure('jam-small-two',1,'同樣 HJ 全下，這四手牌在 SB 都隨著多一個大盲從能跟變成棄牌。')},
      {title:'5bb，拿一手 K3s 和一手 K8o 比較',
        paragraphs:[
          'CO 推 5bb，SB 的 K3s 跟注賺約 0.08bb，K8o 賺約 0.07bb。兩手對不同的牌各有優勢。對方拿 A8o，K3s 有兩張活牌和同花機會，約四成勝率，K8o 卻只剩四分之一。',
          '對手拿 66，K8o 有兩張高牌，約 44% 勝率。K3s 只剩一張 K 高過 66，約 33%。換 BTN 推，K8o 跟注的收益已經超過 K3s。對手加入更多弱 Kx 和低張牌，踢腳就開始更有用。'
        ],range:grid('5bb，SB 面對不同位置推，先找 K3s，再看 K8o','K3s',{'UTG+1':'d5-UTG+1-SB-2jam',CO:'d5-CO-SB-2jam',BTN:'d5-BTN-SB-2jam'})},
      {title:'換到 BB，連 SB 不夠跟的 T8o 也可以跟',explains:['tiny-blinds-button-eight','jam-small-ten'],
        paragraphs:[
          '5bb 棄牌到 BTN，T8o 已經不推。BTN 推，SB 拿 T8o 也不跟。換成 BB，補 4bb 爭 11.5bb，跟注還能多賺約 0.10bb。',
          '換成 87o，要補的籌碼相同，跟注卻虧約 0.13bb。對手推 77，T8o 還有兩張高牌，87o 想靠中一對反超，卻只剩 8。兩手的牌力很接近，但只要跟注的 EV 接近零，這點差距就夠讓一手跟、一手棄。',
          '把推的人固定在 LJ。BB 拿 T3o 跟 3bb 的全下能多賺 0.199bb，跟 4bb 卻少賺 0.226bb。加深一個大盲，打平需要的勝率就從 26.7% 提高到 31.6%。'
        ],chart:figure('tiny-blinds-button-eight',2,'固定 BTN 推、SB 棄，補到 5bb 時 T8o 和 87o 才分開。')}
    ],
    rule:'比較 open jam 和跟注範圍，先找哪些弱高張要靠對手棄牌才能賺，再找被跟注時有兩張活牌的同花連張。輪到 BB，再用已投入的一個大盲重新算跟注門檻。'
  },
  {
    id:'jam-small-folds',sources:'jam-small-eight tiny-blinds-button-seven tiny-blinds-button-three tiny-blinds-eight-seven tiny-blinds-six-folds',
    title:'BB 單挑全下，為什麼自己算的勝率比原解高？',
    intro:'HJ 推 4bb，前後其餘六家都棄牌，BB 拿 83s。補 3bb 爭 9.5bb，跟注需要 31.6% 勝率。把 83s 和 HJ 推的範圍放進勝率計算器，大約有 33.6%。原解卻棄牌。漏掉的資訊來自已經棄牌的六家。',
    sections:[
      {title:'先從最容易重算的 72o 開始',
        paragraphs:[
          'BTN 推，SB 棄。2bb 的 BB 只要補 1bb，拿 72o 跟注還能多賺 0.41bb。3bb 要補 2bb，已經虧 0.05bb。換 73o，跟又能多賺約 0.05bb。',
          '固定有一張 2，另一張從 3 往上換，3bb 的 32o、42o 都棄，52o 跟，62o、72o 又棄，82o 開始能跟。52o 能同時用兩張底牌做出 A2345 或 23456，72o 則沒有這種順子。',
          '對手拿 AKo，52o 比 72o 多約 2% 勝率。這些牌本來就很靠近 26.7% 的跟注門檻，差 2% 到 3% 就足以讓跟注變成棄牌。'
        ],range:grid('BTN 推，BB 最後決定，找不同花 2 的底線','72o',{'2bb':'c2-BB-BTN','3bb':'c3-BB-BTN','4bb':'c4-BB-BTN','5bb':'c5-BB-BTN'})},
      {title:'4bb 這桌，把六次棄牌分兩步算進去',
        paragraphs:[
          '假設只知道 BB 拿 83s 和 HJ 的全下範圍，其他牌隨機發，估計約有 33.6% 勝率。再依照其餘各家原本會棄哪些牌，調整 HJ 拿到每手牌的機會。這一步只讓 83s 的勝率增加約 0.03%。',
          '接著才把六家可能已經拿走的十二張牌扣掉，從剩下的牌發公共牌。83s 的勝率下降約 2.76%，只剩約 30.9%。這就低於要跟注的 31.6%。',
          '前面六家更容易把低張棄掉，留給公共牌的低張也會變少。例如對手拿 AKo，五張公共牌至少有一張 8 或 3 的機會，從約 50% 降到 48%。'
        ],chart:figure('jam-small-folds',2,'第一項只調整 HJ 的手牌組成，第二項才把六家已經拿走的底牌也算進公共牌。')},
      {title:'那 63s 為什麼還跟得動？',
        paragraphs:[
          '63s 受到的影響其實更大，光是公共牌的變化就讓勝率少約 3.5%。只是它原本有約 35.3%，能做的順子比 83s 多，最後仍在門檻以上。',
          '回到原解，83s 跟注虧 0.063bb，63s 多賺 0.029bb。用原解跟注 EV 倒推，兩手勝率約 30.9% 和 31.9%，跟剛才考慮棄牌後的估算一致。'
        ],range:grid('HJ 推 4bb，BB 拿哪些低張同花牌還能跟？','83s',{'HJ 推':'c4-BB-HJ','LJ 推':'c4-BB-LJ'})},
      {title:'換成 6bb，對方推得更寬，87s 反而跟不了',
        paragraphs:[
          '面對 6bb 的 open jam，其他人都棄牌，BB 補 5bb 爭 13.5bb，需要約 37.0%。UTG+1 推約 26%，CO 推約 36%。只算兩家，87s 對前者約 38.9%，對後者約 39.5%。',
          '計入六家棄牌，兩桌分別約 37.2% 和 36.8%。原解對 UTG+1 跟注多賺 0.015bb，對 CO 少賺 0.028bb。換 K9o，對 CO 跟反而多賺約 0.66bb，離邊界遠得多。',
          '實戰不用逐張猜誰棄了什麼。知道低張同花牌特別容易受到影響，就能避免把簡單的單挑試算當成原解有錯的證據。'
        ],range:grid('6bb，先比較 UTG+1 和 CO 直接推的範圍','K9o',{'UTG+1':'c6-UTG+1',CO:'c6-CO',BTN:'c6-BTN'}),
        chart:figure('tiny-blinds-six-folds',1,'同樣是六次棄牌，誰在開池前棄、誰在看到全下後才棄，會改變剩下牌堆的組成。',1)}
    ],
    rule:'守大盲先用底池賠率找跟注門檻。若低張牌只比門檻高一點，再檢查計算有沒有考慮前面各家的棄牌。剛好打平的差異留作校準，明顯夠跟或明顯不夠的牌優先記。'
  },
  {
    id:'tiny-blinds-deuces',sources:'tiny-blinds-nine-folds tiny-blinds-ace-seven tiny-blinds-king-ten tiny-blinds-king-nine jam-small-deuces',
    title:'7 到 9bb，對手從哪裡推，SB 拿弱 A 跟注全下會比拿小對子更賺？',
    intro:'8bb，CO 推，SB 拿 22 跟注能賺 0.07bb，A2o 跟注要虧 0.07bb。換 BTN 推，兩手都能跟，A2o 卻比 22 多賺約 0.23bb。這時候要找的是對手多推的那些牌，哪一批最能改善 A 高的勝率。',
    sections:[
      {title:'先把 22 留在手上，看中位多推了什麼',
        paragraphs:[
          '8bb，LJ 和 HJ 都拿 33 到 AA 的七十二組直接推。SB 拿 22 面對 LJ，這些比自己大的對子占對手全下約 22%。換成 HJ 推，相同七十二組只占不到 19%。',
          '因為 HJ 還會拿更多兩張高牌的組合全下。22 遇到高張能爭取接近一半的底池，碰到更大的對子卻很吃虧。大對子的比例降下來，跟注從虧 0.04bb 變成賺 0.07bb。'
        ],range:grid('8bb，SB 拿 22 和 A2o，換四個位置推','22',{LJ:'d8-LJ-SB-2jam',HJ:'d8-HJ-SB-2jam',CO:'d8-CO-SB-2jam',BTN:'d8-BTN-SB-2jam'})},
      {title:'越到後位，A 高能直接贏的牌越多',explains:['tiny-blinds-deuces'],
        paragraphs:[
          'CO 換成 BTN，22 跟注多賺約 0.11bb，A2o 卻多賺約 0.48bb。兩張沒成對、也沒有 A 的牌多了，A2o 即使沒中也更有機會贏。遇到 K9o 這類牌，22 和 A2o 都領先。假如翻牌 A、K、6，A2o 仍靠頂對領先 K9o，22 卻被反超了。',
          '拿 K9o 也能看到類似的變化。7bb 面對 CO 推，跟注虧約 0.16bb，對 BTN 則賺 0.44bb。BTN 扣掉自己的 K9o，還有約 45 組 K4o 到 K8o 會推。到了 9bb 只剩十三組，K9o 跟注剛好回到打平附近。'
        ],range:grid('BTN 直接推，有哪些較弱的 Kx 會被 K9o 壓制？','K8o',{'7bb':'c7-BTN','8bb':'c8-BTN','9bb':'c9-BTN'}),
        chart:figure('tiny-blinds-king-nine',1,'BTN 碼量加深，拿較弱的 Kx 全下的組數減少，SB 拿 K9o 跟注的收益也跟著降低。',1)},
      {title:'面對前位，先找對手最後一手會推的 Axo',
        paragraphs:[
          'UTG+1 推 7bb，SB 拿 A7o 就夠跟。到 8bb，A7o 跟注虧約 0.25bb，A8o 還能賺約 0.13bb。',
          '扣掉自己的 A7o，7bb 對手還有九組 A5o 和七組 A7o 直接推。8bb 的 A5o 都沒了，A7o 只剩約兩組半，A8o 卻還有九組。跟注範圍就得把踢腳往上提。',
          'UTG 推 9bb 的範圍裡雖然沒有 AA，也不能只靠這點放寬。這桌 KTs 跟注還虧約 0.10bb。對 UTG+1 反而可以跟，因為多了 QJo 這類 K 高能領先的牌。'
        ],range:grid('SB 面對 UTG+1 的全下，從弱 A 看向 KTs','A7o',{'7bb':'d7-UTG+1-SB-2jam','8bb':'d8-UTG+1-SB-2jam','9bb':'d9-UTG+1-SB-2jam'})},
      {title:'最後到 BB，前面六次棄牌還會再改一次排序',
        paragraphs:[
          '9bb 面對 BTN，BB 拿 A2o 跟注能賺 1.03bb，22 賺 0.69bb。如果暫時不考慮另外六家的棄牌，A2o 的勝率約 45.7%，22 卻還有 46.2%，反而稍微領先。',
          '加進六家已經棄牌的資訊，A2o 提高到約 46.3%，22 下降到約 44.6%。兩手本來就很接近，從牌堆中扣掉對手更常棄的低張以後，22 補成三條的機會減少，場上也更容易發出能讓高張反超的牌。'
        ],chart:figure('tiny-blinds-nine-folds',1,'每手先只算兩家，再依序納入先前四次、六次棄牌。')}
    ],
    rule:'小對子先算更大對子占對手全下多少。弱 Ax、Kx 再看踢腳能贏哪一段，特別是對手會不會拿更弱的同點數牌推。對手往後位放寬，兩種手牌會一起受益，改善的幅度卻可能差很多。'
  },
  {
    id:'core-defence-bb-threes',sources:'jam-small-rare short-price-deuces',
    focus:'33',holding:'3s3d',
    title:'14 到 20bb，只有幾手牌會 open jam，小對子該怎麼跟？',
    intro:'14bb，UTG 推，BB 拿 33 跟能多賺 0.15bb。換成 UTG+1 或 LJ 推，反而要棄牌。移到 HJ，又開始能跟。推得越多通常代表範圍越寬，但一手小對子的收益，要看多出來的究竟是高張還是更大的對子。',
    sections:[
      {title:'第一步先算 33 最怕的牌占多少',
        paragraphs:[
          'UTG、UTG+1 和 LJ 分別推約 3%、5%、7%。扣掉自己的 33，對方全下範圍裡 44 以上的對子卻從約 18% 增加到 21%、23%。開池者往後移，BB 反而更容易被更大的對子壓制。',
          '換成 HJ，大對子的比例降到約 17%，BTN 更只剩約 8%。同一手 33，對 HJ 跟注多賺 0.26bb，對 BTN 已經能多賺約 1.36bb。',
          '這也是小對子面對前位最容易記反的地方。UTG 直接推得少，很多強牌卻留在最小加注裡。真正會推的那一批，高張占了很大一部分。'
        ],range:grid('14bb，BB 拿 33，開池者往後移時跟注會怎麼變？','33',{UTG:'d14-UTG-BB-2jam','UTG+1':'d14-UTG+1-BB-2jam',LJ:'d14-LJ-BB-2jam',HJ:'d14-HJ-BB-2jam',BTN:'d14-BTN-BB-2jam'})},
      {title:'17bb，LJ 只推約 0.2%，連 22 都夠跟',
        paragraphs:[
          '這桌 LJ 約兩成開到 2bb。直接推的只有 KTs、AJo、AQo、66、KQo，五手合計約 2.63 組。其中 KTs 約 0.88 組，AJo 約 0.72 組，66 只有 0.36 組。',
          'BB 拿 22 一組都沒擋到。這幾手牌多半是兩張高牌。即使遇到 KTs 這類 suited broadway，22 也不需要有五成勝率才值得跟。補 16bb 爭 35.5bb，打平只需要約 45%。原解跟注能多賺約 0.14bb。',
          '換成 66，對手原本推 66 的組合又少很多。拿 77 則連 66 都能壓制，跟注收益從 22 的 0.14bb，增加到 66 的 2.22bb、77 的 3.63bb。'
        ],range:grid('17bb，LJ 哪些牌用最小加注，哪些牌才直接推？','66',{'LJ 開池':'c17-LJ','BB 對全下':'d17-LJ-BB-2jam'})},
      {title:'到了 20bb，BTN 只剩十二組比 22 大的口袋對，還是不能跟',explains:['short-price-deuces'],
        paragraphs:[
          '改坐 SB，面對 BTN 推 20bb。拿 22，估計只有約 45% 的單挑勝率。即使身後 BB 棄牌，補 19.5bb 爭 42bb 也需要約 46.4%。',
          '對手剩下的更大對子雖然只有十二組，分母也縮小了。12bb 時，大於 22 的口袋對占 BTN 全下約一成。到 20bb，這十二組已經占約兩成。'
        ],chart:figure('short-price-deuces',1,'同樣是 BTN 全下、SB 拿 22。組合數少了，對手拿到更大對子的比例卻提高。')},
      {title:'把 22 換成 44，原本的麻煩反而成了價值',
        paragraphs:[
          'SB 拿 44，BTN 的 22 和 33 在 20bb 也占了全下約兩成。自己單挑勝率提高到約 61%，跟注可以多賺 3.63bb。跟同桌 22 要虧 1.55bb 的結果差了五個大盲以上。',
          '所以當對手只推少數幾手，先把裡面最常出現的對子找出來。自己剛好高一對，手牌價值可能大幅改變。實戰遇到 17bb 的 LJ 常拿中對子直接推，那手 22 就不能照剛才的例子跟注。'
        ],chart:figure('short-price-deuces',0,'比較 22 和 44 的跟注收益，兩手在 20bb 剛好走向兩端。')}
    ],
    rule:'看到很少見的 open jam，先找大對子有多少留在一般開池，再算直接推的範圍裡哪個口袋對占比最高。手上這一對剛好高一階或低一階，往往比對手的全下率相差 1% 到 2% 更重要。'
  }
]);
