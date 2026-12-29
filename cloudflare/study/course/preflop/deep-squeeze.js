import {unit,grid,figure} from './evidence.js';

export const deepSqueeze=unit('core-squeeze',[
  {
    id:'deep-squeeze-exceptions',sources:'deep-squeeze-button deep-squeeze-king squeeze-deep-field-big-ace hundred-squeeze-ace-king squeeze-deep-field-two-pairs',
    title:'從 50 到 100bb，哪兩種牌還會直接 squeeze jam？',
    intro:'八人桌挑三個位置，第一家開池，第二家平跟，輪到第三家決定。從 50bb 加深到 60bb，56 種組合中有 54 種減少全下。兩個例外都發生在 UTG 開池、UTG+1 平跟。這兩家看起來特別強，為什麼兩盲還想多推？',
    sections:[
      {title:'把多出來的全下拆回組合數',
        paragraphs:[
          'SB 從 0.56% 增加到 0.84%，BB 從 0.70% 增加到 0.96%。拿 BB 當例子，1,326 組底牌當中，其實只多推三組半。',
          'AKo 從約 6.7 組增加到 9.5 組，QQ 從約 2 組增加到 3.2 組。JJ 原本還有半組，現在連這半組都不推。範圍裡的牌型變少，整體卻推得更頻繁。',
          '這幾手的差別可以直接數。拿 JJ，UTG 的 QQ 以上和 AK 全部都還在，共 34 組。拿 QQ 剩 29 組。拿 AKo 剩 21 組，連 AA 和 KK 都各減了一半。'
        ],range:grid('UTG 開池、UTG+1 平跟，輪到 BB','AKo',{'50bb':'br-d50-UTG-UTG+1-2-C-F-F-F-F-F','60bb':'br-d60-UTG-UTG+1-2-C-F-F-F-F-F'})},
      {title:'QQ 沒擋到 AA 和 KK，為什麼也能推？',
        paragraphs:[
          '先看 UTG。大盲拿 QQ，UTG 開池的 16 組 AK 都還在，單挑時 QQ 約有 56% 勝率。碰到 JJ，更有八成左右的勝率。換成對手的 QQ，六組只剩一組。自己拿 JJ 就擋不到這六組 QQ，每一組都壓制你。',
          '再看平跟的 UTG+1。他的 AKs 全部再加注，平跟的只有約 8.98 組 AKo，另外還有約 4.48 組 JJ。這兩手都是 QQ 願意碰到的牌，但能向其中多少組拿價值，仍要看對方願意跟到多大。',
          '另一個好對照是 AKs。它也能把 AA、KK 都減半，但 60bb 加到 10.9bb 比推多賺約 0.12bb。同花讓它在對手跟注後多了做成最大同花和用強聽牌繼續進攻的機會。',
          'AKo 和 QQ 的兩種加注 EV 都只差 0.002bb。如果想簡化，AKo 加到 10.9bb 賺 2.822bb，平跟只有 1.626bb。把全下改成另一個加注尺寸，差距很小。全改成跟注，每次卻會少賺將近 1.2bb。'
        ],chart:figure('deep-squeeze-exceptions',4,'60bb 的全下集中在 QQ 和 AKo，AA、AKs 留在加到 10.9bb 的範圍。')},
      {title:'換到 BTN，開池的人越後位，AKo 推的 EV 越高，卻越少推',explains:['deep-squeeze-button'],
        paragraphs:[
          '固定 CO 平跟。UTG 開池，BTN 拿 AKo 直接推約賺 2.29bb，換成 LJ 開池能賺 3.20bb。LJ 開得比較寬，遇到前兩家有 QQ 以上的機會也從 8.2% 降到 4.9%。',
          '但對 LJ 加到 8.2bb 一樣賺 3.20bb，還比平跟多賺 0.31bb。面對 UTG 則連平跟都在 2.29bb 左右。比較不同開池位置時，知道全下賺更多，還得接著問有沒有其他打法也跟著改善。固定 LJ 開、CO 跟，換成 QQ，推賺 9.777bb，加到 8.2bb 賺 10.854bb。同樣兩種加注都獲利，QQ 選錯尺寸的代價就大得多。',
          '50bb，HJ 開到 2.3bb、CO 跟，BTN 整體有 2.82% 直接推。光是 KJs、QJs 各四組、接近六組 TT 和約 10.6 組 AKo，就有約 24.6 組。先找這幾手，比只記全下率容易還原範圍。'
        ],range:grid('60bb，CO 平跟，BTN 拿 AKo 的三個選擇','AKo',{UTG:'br-d60-UTG-CO-2-C',LJ:'br-d60-LJ-CO-2-C'})},
      {title:'60bb，QQ 減少全下，JJ 卻增加了',explains:['deep-squeeze-king'],
        paragraphs:[
          'UTG+1 開到 2.3bb，HJ 跟注。輪到 CO，QQ 約 28% 推，JJ 只有 5%。改成 CO 棄牌，BTN 的 QQ 只剩 6% 推，JJ 反而增加到約 26%。',
          '先看 BTN 加到 8.2bb 的收益。QQ 加注比推多賺約 0.01bb，JJ 只多賺約 0.006bb。實戰拿到這兩手牌，都能用較小的尺寸加注。坐在對面評估 BTN 的全下範圍，卻要把 JJ 和 QQ 分開數。六組 JJ 會留下約 1.5 組，QQ 只剩約 0.36 組。',
          '60bb，BTN 都是平跟，SB 拿 KQs 遇到 LJ 開池每次推，換成 HJ 開池卻每次都不推。把 Q 換成 J，遇到 LJ 約 22% 推，遇到 HJ 卻每次都推。只記開池越晚要推越多，兩手至少會記錯一手。'
        ],range:grid('固定 UTG+1 開、HJ 平跟，換 CO 和 BTN 拿 QQ、JJ 擠壓。','QQ',{'輪到 CO':'br-d60-UTG+1-HJ-2-C','輪到 BTN':'br-d60-UTG+1-HJ-2-C-F'})},
      {title:'到 100bb，先分盲位和非盲位',explains:['hundred-squeeze-ace-king'],
        paragraphs:[
          '同樣 56 組對抗，非盲位已經沒有全下。兩盲翻後通常要先行動，直接推還能避免拿一對或兩張高牌，翻後被有位置的對手連續施壓。',
          'UTG+1 開池，LJ 平跟，SB 拿 AKo 和 QQ 推到 100bb，跟加到 11.5bb 相差都不到 0.01bb。換成 JJ，推卻少賺 2.54bb。連 AA 推都少賺快 4bb，因為加到 11.5bb 能讓更多比自己差的牌繼續。'
        ],chart:figure('hundred-squeeze-ace-king',2,'只看這組 100bb 的 SB 對抗。負值表示全下比加到 11.5bb 少賺。')}
    ],
    rule:'深碼一開一跟，先找適合加注又保留後手的牌。若盲位還是偶爾全下，先找能擋 AA、KK 的 AKo 和能領先 AK 的 QQ，再看 AA、KK 加到 11.5bb 能比直接推多賺多少。'
  },
  {
    id:'squeeze-deep-field-last-call',sources:'@squeeze-deep-field-last-call deep-squeeze-balance deep-squeeze-price',
    title:'BTN 推 60bb，兩盲都棄 AKo，為什麼原本平跟的 HJ 連 TT 都跟？',
    intro:'UTG+1 開到 2.3bb，HJ 跟注，BTN 直接推 60bb。分別坐在 SB、BB、UTG+1 和 HJ，前面的人遇到全下都棄牌。四次面對同一個 BTN，拿一樣的 AKo，跟注的收益卻能從少賺將近 2bb 變成多賺 1.37bb。',
    sections:[
      {title:'第一步，找出 BTN 會跳過 8.2bb 直接推的牌',
        paragraphs:[
          'BTN 推的頻率只有約 0.55%，大部分是 AKo 和 JJ，另有一點 QQ。AA、KK、AKs 都加到 8.2bb。TT 則在平跟和加到 8.2bb 之間選。',
          '所以看到直接推，可以先把對手想成一群高張加少數口袋對。這對自己的 TT 很重要。對手有很多高張，自己被兩張高牌反超之前還稍微領先。碰到 JJ 或 QQ 就落後很多。'
        ],range:grid('有 AA、KK 和 AKs 時，BTN 都選什麼尺寸？','AKo',{BTN:'br-d60-UTG+1-HJ-2-C-F'})},
      {title:'自己拿 AKo，對手最常推的那手也變少了',
        paragraphs:[
          '以 A♠️K🔷 為例。剩下三張 A 和三張 K，可以組成九組 AK。扣掉同花的兩組，只剩七組 AKo。原本 BTN 用約 5.35 組 AKo 推，現在只剩約 3.12 組。',
          '大家都拿 AKo，平均各分一半。剩下的 JJ 和 QQ 合計約 1.89 組，遇上它們卻只有約 43% 勝率。算起來對 BTN 單挑約有 47% 到 48% 的 equity。這個數字剛好落在四個位置跟注所需的勝率附近。'
        ],chart:figure('squeeze-deep-field-last-call',2,'手上有 A 和 K，會擋掉原本最常跟自己平分底池的牌。')},
      {title:'兩盲除了要補更多，跟完還有人能跟',
        paragraphs:[
          'SB 要補 59.5bb，BB 補 59bb。原本已經入池的兩家只需要補 57.7bb。若最後只剩自己對 BTN，四個位置各自需要約 47%、46.8%、46.2%、46.2% 的勝率。',
          '但 SB 跟完，BB、UTG+1 和 HJ 都還能跟。自己拿 AKo 只擋掉一半 AA、KK，沒有把這些牌都排除。特別是原本開池的 UTG+1，翻前開池的範圍本來就包含所有 AA 和 KK。',
          '去看四個位置的跟注決策。兩盲拿 AKo 跟注全下分別少賺 1.86bb、1.42bb，到 UTG+1 已能多賺 0.57bb，最後的 HJ 多賺 1.37bb。'
        ],range:grid('前面遇到全下都棄牌，現在輪到誰？','AKo',{SB:'sq60-early-jam-SB',BB:'sq60-early-jam-BB','UTG+1':'sq60-early-jam-UTG+1',HJ:'sq60-early-jam-HJ'},1)},
      {title:'TT 對 UTG+1 和 HJ 的差別，不能只用底池賠率解釋',
        paragraphs:[
          '兩家補的一樣多。UTG+1 拿 TT 跟注少賺約 0.51bb，HJ 卻多賺約 1.17bb。TT 一組 AKo 都沒擋到，也沒擋到 JJ、QQ。最希望的結果是單挑 BTN 的 AKo。',
          '輪到 HJ，這手跟完就能看完五張牌。輪到 UTG+1，還得算進 HJ 原本平跟的大對子。只要對方也跟，這手 TT 可能既要躲兩張高牌，還得想辦法反超另一個對手的大對子。',
          '再往上換 JJ，自己直接減少 BTN 的 JJ，對手剩下更多比例的 AKo。這次連 SB 跟注都有約 5.68bb 的優勢。',
          '最後確認 HJ 的 1.17bb 是在哪個條件下算的。UTG+1 已經棄牌，HJ 補 57.7bb 爭 124.8bb。若 UTG+1 先跟，HJ 跟完會變成三家爭 182.5bb。打平門檻降到約 31.6%，但得先算 TT 對兩家的 equity，不能直接沿用單挑時的收益。'
        ],chart:figure('squeeze-deep-field-last-call',4,'固定同一個 BTN 全下，TT 只有最後決定的 HJ 願意跟。')},
      {title:'同樣剩最後一家，換成大盲推，該怎麼重算？',
        paragraphs:[
          '另看 60bb，HJ 開到 2.3bb，CO 平跟。分別讓 BTN 或 BB 直接推，其他人都棄牌，輪到 CO 拿 AQo 補 57.7bb。BTN 推時，BB 的 1bb 留在底池，跟完有 124.8bb。BB 自己推，這 1bb 算在他的 60bb 裡，跟完只有 123.8bb。',
          '跟 BTN 推需要 46.2% equity，跟 BB 推要 46.6%。大盲會拿 QJs 每次都推，BTN 只有約一成推。那 CO 拿 AQo，遇到大盲全下真的比較容易碰到 QJs 嗎？',
          '扣掉 CO 的 AQo，BTN 全下的 2.24 組裡，QJs 只有約 0.31 組，卻占 13.9%。大盲推的 33.51 組裡有三組 QJs，反而只占 9.0%。分母增加得更快。AQo 對 QJs 有約 68.8% 勝率，單看這一手，對 BTN 更有利。',
          '再看會壓制 AQo 的 AKo。它在 BTN 的全下裡占 42.6%，在大盲卻只占 24.2%。AQo 對 AKo 約有 25.5% 的勝率，少遇到這一手影響很大。把整段全下範圍算完，AQo 對 BTN 約有 44.2% equity，對 BB 卻有 46.6%。後一桌雖然需要更高的勝率，反而接近打平。',
          '80bb，CO 開、BTN 跟，大盲推，CO 棄牌。輪到 BTN 補 77.7bb，打平需要約 47.4%。大盲只有約 1% 推，仍能找到 JTs、QJs 和 KJs。拿 KQs 的單挑估計也在 47.4% 附近。這兩組是按對手範圍估的勝率，沒有把其他人的棄牌資訊算進去，接近打平時不足以判斷要跟多少。'
        ],range:grid('先看 60bb 的 BTN 和 BB 直接推哪些牌，再換成 80bb CO 開、BTN 跟的對局。','QJs',{'60bb BTN 推牌範圍':'br-d60-HJ-CO-2-C','60bb BB 推牌範圍':'br-d60-HJ-CO-2-C-F-F','80bb BB 推牌範圍':'br-d80-CO-BTN-2-C-F'},1)}
    ],
    rule:'面對大額 squeeze jam，先看對手拿哪些手牌直接推，扣掉自己的阻擋牌後再算勝率。剛好在跟注邊界時，把後面還能跟注的玩家一個個算進來，特別留意已經開池或平跟過的那兩家。'
  },
  {
    id:'squeeze-deep-field-king-ten',sources:'@squeeze-deep-field-king-ten squeeze-deep-field-two-nines deep-squeeze-seats deep-squeeze-windows',
    focus:'KTs',holding:'KsTs',replayFrom:'br-d60-UTG-LJ-2-C',
    title:'深碼選同花牌 squeeze，KTs 和 ATs 誰擋到更多強牌？',
    intro:'60bb，UTG 開到 2.3bb，LJ 平跟。HJ 拿 KTs 約 58% 加到 8.2bb，ATs 約 35%。兩手都同花，ATs 還有一張 A 可以擋 AA、AK、AQ。那 KTs 到底擋到了什麼？',
    sections:[
      {title:'先看 A 和 K 各自能在誰的範圍裡發揮作用',
        paragraphs:[
          '面對 UTG，A 和 K 都能擋到三組大對子，也都會擋掉四組 AK。真正有差別的地方在第二家。LJ 拿到 AA 每次都再加注，KK 卻有約 18% 平跟。這樣 AA 一組也沒有留下，KK 還有約 1.1 組。',
          '把開池和平跟的頻率都算進去，拿 ATs 時，至少一家有 AA 或 KK 的機會約 5.37%。換 KTs，約 4.69%。這一桌拿 K 擋 KK，比拿 A 擋 AA 更有用。',
          '再把 TT 到 QQ 和 AK 放回來看。對手至少一家有這些強牌的機會，拿 ATs 約 31%，KTs 約 29.7%。KTs 的優勢還在。'
        ],range:grid('UTG 開池，先看 LJ 用 AA 和 KK 平跟的比例','KK',{LJ:'d60-UTG-LJ-2','UTG+1':'d60-UTG-UTG+1-2'})},
      {title:'被跟注後，哪一手比較怕頂對輸踢腳？',
        paragraphs:[
          'K♠️T♠️ 遇到 K❤️7🔷2☘️，前面兩家原本入池的牌只要有人拿 KJ、KQ、AK，就可能讓自己中頂對還是落後。換成 A♠️T♠️ 遇到 A❤️7🔷2☘️，要小心 AJ、AQ、AK。',
          '用原本一開一跟的範圍算，LJ 平跟這一桌，前一種有約 21% 碰上更好踢腳，後一種接近 25%。這說明兩手在原範圍裡面對的風險。對手願意跟到 8.2bb 以後，比例還會變。',
          '回到 HJ 的選擇，這兩手加注都只比棄牌多賺不到 0.005bb。這份解沒有提供 HJ 平跟的選項，因此不能拿 58% 的加注率證明 KTs 一定比平跟好。如果平跟的換成 UTG+1，兩手加注都略虧，乾脆全棄。'
        ],range:grid('固定 HJ，前一個平跟的人從 UTG+1 換成 LJ','KTs',{'UTG+1 跟':'br-d60-UTG-UTG+1-2-C-F','LJ 跟':'br-d60-UTG-LJ-2-C'})},
      {title:'把位置換到 BTN，多了可以平跟看翻牌的價值',explains:['squeeze-deep-field-two-nines','squeeze-deep-field-low-ace','deep-squeeze-seats'],
        paragraphs:[
          '改看 UTG 開池、HJ 平跟。BTN 拿 Q9s，60bb 幾乎全棄，80bb 有一半加到 9.2bb，到 100bb 又完全不加了。80bb 的加注只比棄牌多賺 0.003bb，100bb 加到 8.5bb 卻少賺 0.062bb。',
          '換 J9s，80bb 和 100bb 跟注或加注都賺，兩種打法也很接近。例如翻牌 T♠️8❤️2🔷，J9 有雙頭順聽牌，Q9 則只靠 J 能在轉牌成順。中一對的牌力和改善成強牌的機會要分開看。100bb 的 K9s 約 44% 擠到 8.5bb，J9s 只有 18%，但 K9s 這樣加注只賺 0.002bb，J9s 卻能賺約 0.07bb。後者也有很好的平跟，才會比較少加注。',
          '80bb，UTG 開池、LJ 平跟，A5s 在 HJ、CO 和 BTN 都有一部分加到 9.2bb。擠壓頻率最高的卻是 HJ。移到 BTN 雖然身後只剩兩盲，也更有機會靠平跟發揮位置優勢。',
          '換成 UTG 開、UTG+1 跟，80bb 的 LJ 約 81.5 組加到 9.2bb，BTN 約 90 組。只看 QJs，LJ 每次棄牌，CO 約 34.5% 加注，到 BTN 約 79.5% 加注。四組同花牌的變化，已經能解釋整體多出來的好幾組。'
        ],chart:figure('squeeze-deep-field-two-nines',2,'同樣是 Q9s，CO 三桌加注都虧。BTN 只在中間那桌略高於零。')},
      {title:'再看兩盲，一張 Q 能擋更多強牌，還是沒有拿來加',explains:['deep-squeeze-windows'],
        paragraphs:[
          '80bb，換成 HJ 開池、CO 跟注。BTN 拿 Q9s 和 J9s 都有約 56% 加注。到 BB，Q9s 全部平跟，J9s 卻有 77% 加注。',
          'Q9s 比 J9s 多擋了 HJ 三組 QQ。單獨跟 CO 平跟範圍比，兩手也都有約 43% 的勝率。但 BB 加注後通常沒有位置，Q9s 加注比跟注少賺約 0.15bb，J9s 則一樣賺。',
          '只看手上有沒有高張，會同時錯過 KTs 和 J9s 這兩個例外。前者要看對手平跟留下哪些大對子，後者得把翻後的發展和原本跟注的收益一起考慮。'
        ],chart:figure('deep-squeeze-windows',2,'同一組 HJ 和 CO，換位置後比較兩手加注相對平跟的收益。')}
    ],
    rule:'挑同花牌 squeeze，先對照兩個對手分別留下哪些大對子、哪些更好的同點數高牌。兩手擋到的強牌差不多時，比較中一對被壓制的風險、能做成哪些強聽牌，以及自己平跟是否已經很賺。'
  },
  {
    id:'hundred-squeeze-deuces',sources:'hundred-squeeze-eights @squeeze-deep-field-jack-ten @squeeze-deep-field-ace-off field-squeeze-deuces squeeze-deep-field-shared-straight squeeze-deep-field-eight-gap',
    focus:'JTs',holding:'JsTs',replayFrom:'br-d60-UTG+1-LJ-2-C-F-F',
    title:'一開一跟，從 60bb 到 100bb，多了平跟選項會留下哪些牌？',
    intro:'UTG+1 開到 2.3bb，LJ 平跟，BTN 拿 JTs。60bb 有約 95% 加到 8.2bb，100bb 只剩 35% 加到 8.5bb。要解釋這個差異，先看看兩張範圍圖上到底有幾種顏色。',
    sections:[
      {title:'能不能跟，也會改變加注頻率',explains:['squeeze-deep-field-king-queen'],
        paragraphs:[
          '60bb 這組對抗的解沒有提供 BTN 跟注。JTs 加到 8.2bb 比棄牌多賺 0.007bb，兩種打法幾乎打平。留下這手，就只能加注。',
          '到 100bb，JTs 加注能賺 0.493bb，比 60bb 好得多。這次還多了平跟，值 0.495bb。兩種進底池的方式都很好，最後約三分之二的 JTs 選擇平跟。',
          '所以這兩桌能學到的是有平跟時如何分配。只靠這兩個解，無法知道 60bb 開放平跟後會有多少 JTs 改跟。',
          '換成 LJ 開池、HJ 平跟，三桌 BTN 都能平跟。KQs 在 60bb 約 53% 跟、29% 加到 8.2bb、18% 推。到 100bb，每次都加到 8.5bb。這回才有機會比較平跟和擠壓的取捨，但仍要留意兩桌尺寸不同。'
        ],range:grid('固定 UTG+1 開池、LJ 跟，BTN 的 JTs 和小對子怎麼分？','JTs',{'60bb':'br-d60-UTG+1-LJ-2-C-F-F','100bb':'br-d100-UTG+1-LJ-2-C-F-F'})},
      {title:'22 和 JTs 都想看翻牌，差在加注的代價',
        paragraphs:[
          '同一桌 100bb，22 平跟賺 0.719bb，加到 8.5bb 卻要虧 0.363bb。JTs 在兩種打法間幾乎無差，22 卻要差超過一個大盲。',
          'JTs 遇到 Q❤️9🔷8☘️ 能直接做成最大的順子，換成 Q❤️9🔷2☘️，還有雙頭順聽牌可以繼續。22 沒中暗三條，下一張能明顯改善牌力的往往只剩兩張 2。',
          '所以把底池做大以前，要看自己面對跟注後有多少牌面能繼續。光知道兩手都喜歡深碼、有位置，不足以決定怎麼進底池。'
        ],chart:figure('squeeze-deep-field-jack-ten',2,'100bb 時，位置從 HJ 往 BTN 移，JTs 平跟的收益跟著增加。')},
      {title:'中了暗三條，還要再拿多少價值？',explains:['squeeze-deep-field-bottom-set'],
        paragraphs:[
          '固定 UTG 開到 2.3bb、LJ 平跟，輪到 HJ。先粗估 22 靠中暗三條賺錢的條件。不考慮前兩家拿走的牌，翻牌至少出現一張 2 的機率約 11.76%。',
          '若只靠這些牌面回收，2.3bb 除以 11.76%，每次中牌平均要拿回約 19.57bb 才打平。HJ 跟完，身後都棄牌，底池才 9.4bb。還差約 10.17bb 要從對手身上拿到。',
          '這還沒算中暗三條卻輸掉大底池的機會。100bb，改成 UTG 開池、UTG+1 跟，BTN 拿 66 平跟。翻牌 8❤️7🔷6☘️，兩家的範圍裡有人會拿 88，也有人會拿 T9s。轉牌再來一張 7，66 做成葫蘆，能贏過 T9s，卻還是輸給 88。判斷隱含賠率時，也要看對手願意打光的牌裡，有多少已經贏過你的暗三條。'
        ],range:grid('100bb，換成 UTG 開、LJ 跟，22 和 66 怎麼選？','22',{HJ:'br-d100-UTG-LJ-2-C',BTN:'br-d100-UTG-LJ-2-C-F-F'})},
      {title:'同花連張能平跟，換成 AJo 呢？',explains:['squeeze-deep-field-ace-off'],
        paragraphs:[
          '先在 80bb 比較兩桌。CO 平跟，輪到 BTN，T9s 面對 UTG 開池約 86% 平跟，換成 LJ 開池約一半平跟。兩桌的平跟收益卻都在 0.25bb 左右，另一個選擇加到 9.2bb 也幾乎一樣。',
          '再看 100bb，同樣 CO 平跟，UTG 開池時，BTN 拿 T8s 平跟約賺 0.08bb，AJo 只打平。換成 HJ 開池，T8s 平跟約賺 0.16bb，AJo 卻有 0.20bb。當前面兩家比較容易有 AQ、AK，AJo 中頂對仍有可能落後。能做順子和同花的 T8s，比較不依賴中一對贏錢。',
          '80bb，UTG+1 開池、HJ 跟，CO 就算可以平跟，也完全不拿 AJo 這樣打。十二組裡約 12% 加到 9.2bb，其餘棄牌。能用一張 A 減少對手的 AA 和 AK，並沒有解決跟進去以後常輸踢腳的問題。'
        ],range:grid('CO 平跟，輪到 BTN。前兩桌比較 T9s，後兩桌看 AJo 與 T8s 的收益。','T9s',{'80bb UTG 開':'br-d80-UTG-CO-2-C','80bb LJ 開':'br-d80-LJ-CO-2-C','100bb UTG 開':'br-d100-UTG-CO-2-C','100bb HJ 開':'br-d100-HJ-CO-2-C'},1)},
      {title:'把小對子的邊界畫出來',explains:['field-squeeze-deuces','hundred-squeeze-eights'],
        paragraphs:[
          '這組 UTG 開池、LJ 跟注，22 在 HJ 平跟只賺 0.084bb。換到 CO 有 0.31bb，到 BTN 有 0.58bb。前面兩家的碼量一樣，能不能最後行動和還有誰能加注就足以拉開差距。',
          '八人桌一共有 56 組位置，但 UTG 開、UTG+1 跟，輪到 LJ 或 HJ 時，這兩份解沒有算平跟的 EV。只看剩下 54 組。22 到 55 全部都只跟。到 66 剩 41 組只跟，77 剩 34 組。回到 UTG 開、LJ 跟的例子，HJ 的 66 平跟和加注都賺約 0.43bb，已經能兩邊分配。',
          '再看 BTN 開、小盲跟。大盲拿 77，加注比平跟少賺 0.067bb。換成 88，卻每次加到 12bb。小盲拿 88 有 42% 平跟，你拿 77 時要面對約 2.52 組比你大的 88。你拿 88 時，小盲只剩 0.42 組 88，卻保留了約 2.10 組你能領先的 77。這也是相鄰兩對值得分開評估的原因。'
        ],chart:figure('hundred-squeeze-deuces',0,'同一手口袋對，在多少組對抗只用平跟入池？')}
    ],
    rule:'比較兩個深度時先對齊可選動作。100bb 一開一跟，22 到 55 優先平跟，66、77 往上再看加注。JTs 這種翻後能做成強聽牌的牌，還要衡量有位置平跟的收益。'
  },
  {
    id:'hundred-squeeze-wheel',sources:'hundred-squeeze-seven deep-squeeze-weak-ace squeeze-big-five squeeze-big-cutoff-overpair squeeze-big-button-nine squeeze-big-small-deuce squeeze-big-button-nines',
    title:'深碼守 BB，哪一家的平跟會讓你多留同花牌、少留弱 A？',
    intro:'100bb，BTN 開到 2.3bb，BB 拿 A5s。SB 棄牌，自己幾乎每次加到 11.5bb。SB 跟注，卻每次都跟，反倒是 A5o 有一半加到 12bb。多一家跟注，兩手同樣能擋 A，為什麼會往反方向走？',
    sections:[
      {title:'先看新加入的對手有多少比你大的 A',
        paragraphs:[
          '面對 BTN，SB 的 AA 和 AKo 都不平跟，卻會跟約 58% 的 AQo、85% 的 A9o、94% 的 A8o。跟完少有最強的牌，仍然有很多牌能在 A 高牌面贏過 A5。',
          '拿 A5s，BTN 或 SB 至少一家有 A6 到 AK 的機會約 29%。換 A5o，還是約 29%。兩手都可能翻出頂對輸踢腳，差別在 A5s 還能拿最大同花聽牌繼續。'
        ],range:grid('BTN 開池，SB 留了哪些 Ax 在跟注範圍？','A9o',{SB:'d100-BTN-SB-2'})},
      {title:'A5s 平跟很賺，A5o 更需要打掉一些牌',
        paragraphs:[
          'SB 平跟後，BB 的 A5s 平跟賺 1.673bb，加注賺 1.668bb。A5o 兩種打法都只賺約 0.58bb。兩手是否同花，光平跟就差了一個多大盲。',
          '例如你拿 A♠️5♠️，BTN 拿 K♠️Q♠️ 每次都開，小盲拿這手約 18.5% 會平跟。假設其中一家拿著這手牌，翻牌 J❤️8♠️3♠️，轉牌 6♠️。你做成最大同花，對方也做成很難棄的 K 高同花。這就是讓較弱同花牌一起看翻牌的好處。換成 A♠️5🔷，同樣的轉牌你還在聽同花。',
          '兩手各自的跟注和加注 EV 都很接近。看到範圍圖整格從紅色換成綠色，先記住它可以這樣分配，不必把 A5s 加注當成大錯。'
        ],range:grid('BTN 都開到 2.3bb，切換 SB 有沒有平跟','A5s',{'SB 棄牌':'c100-BB-BTN','SB 跟注':'br-d100-BTN-SB-2-C'})},
      {title:'換成前面兩家都比自己有位置',
        paragraphs:[
          'LJ 開池、HJ 平跟，BB 在 60bb 約跟 597 組，到 80bb 只跟 471 組。少掉的主要是不同花牌。HJ 平跟裡的 JJ 以上和 AK，從約 7.2% 增加到 9.2%。',
          '80bb 的 A5o 單獨跟 LJ 或 HJ 攤牌都有四成以上勝率，65o 各自只有三成三。但 A5o 跟注要虧 0.035bb，65o 卻還在打平附近。',
          '拿 A5o 要提防兩家有更好的 A，又得最先行動。65o 中低張順子時可以向對手的大對子拿價值。拿兩張牌單獨跟一家比勝率，忽略了多一個對手和翻後的位置。再看 22，兩桌都是每次平跟，80bb 還能賺 1.66bb。雖然大盲整體少跟一百多組，最小的口袋對仍然值得留著看翻牌。'
        ],range:grid('LJ 開到 2.3bb、HJ 平跟，大盲拿 A5o 與 65o 怎麼回應？','A5o',{'60bb':'br-d60-LJ-HJ-2-C-F-F-F','80bb':'br-d80-LJ-HJ-2-C-F-F-F'},2),
        chart:figure('deep-squeeze-weak-ace',4,'這張圖只算對各家單挑的勝率，下一步再比較真正三人底池的跟注 EV。')},
      {title:'拿 TT，想平跟等一張低翻牌會少賺多少？',
        paragraphs:[
          '80bb，CO 平跟，BTN、小盲棄牌。若是 UTG 開池，TT 平跟和加到 11.4bb 都賺約 2.78bb。若是 LJ 開池，TT 平跟賺 3.14bb，加到 11.5bb 卻有 3.53bb。兩桌都能靠平跟打到有價值的翻牌，第二桌少加一次卻放棄了將近 0.4bb。',
          '把兩個位置都再往後移，改成 HJ 開、BTN 跟。大盲拿 99，加到 11.4bb 比平跟多賺約 0.09bb。換成 TT，優勢一下增加到 1.81bb。拿較大的口袋對確實比較少被翻牌反超，翻前能向對手拿的價值卻可能更多。'
        ],range:grid('80bb，先固定 CO 平跟，最後再換成 HJ 開、BTN 跟。','TT',{'UTG、CO':'br-d80-UTG-CO-2-C-F-F','LJ、CO':'br-d80-LJ-CO-2-C-F-F','HJ、BTN':'br-d80-HJ-BTN-2-C-F'})},
      {title:'小盲平跟，誰開池，大盲才有機會跟 A2o？',
        paragraphs:[
          '先看小盲平跟的三桌。80bb 都是開到 2.3bb，輪到大盲拿 A2o。UTG+1 開池，平跟比棄牌少賺 0.084bb。換成 HJ 開，平跟多賺 0.038bb。再換成 CO，已經多賺 0.176bb。',
          '這次大盲翻後都比小盲晚行動，改變的是開池和跟注的牌。扣掉 A2o，兩家至少一家拿 AT 到 AK 的機會估計從約 29% 降到 22%，再降到 17%。輪到自己中一對 A，可以少遇到一些贏我們踢腳的牌。'
        ],range:grid('80bb，固定小盲平跟，從 UTG+1 一路看到 CO。','A2o',{'UTG+1 開':'br-d80-UTG+1-SB-2-C','HJ 開':'br-d80-HJ-SB-2-C','CO 開':'br-d80-CO-SB-2-C'})},
      {title:'能跟 T9s，踢腳換成 5 還剩多少？',
        paragraphs:[
          '80bb，UTG 開池，UTG+1 平跟，其他人都棄牌到大盲。T5s 平跟比棄牌少賺 0.040bb。換成 HJ 跟，仍然少賺 0.034bb。加深到 100bb，後一桌的 T5s 約七成跟，跟注收益卻只到打平。',
          '100bb，換成 UTG+1 開、BTN 跟，T5s 平跟多賺 0.032bb。旁邊的 T9s 卻能賺 0.585bb。翻牌 8❤️7🔷2♠️，T9 還有雙頭順聽牌，T5 只剩少數後門機會或靠一對反超。兩張同花，能做成的強牌還是差很多。'
        ],range:grid('BB 都只要補 1.3bb，先看 T5s，再改看同一排的 T9s。','T5s',{'80bb UTG、UTG+1':'br-d80-UTG-UTG+1-2-C-F-F-F-F-F','80bb UTG、HJ':'br-d80-UTG-HJ-2-C-F-F-F','100bb UTG、HJ':'br-d100-UTG-HJ-2-C-F-F-F','100bb UTG+1、BTN':'br-d100-UTG+1-BTN-2-C-F'},1)},
      {title:'最後用 72s 檢查價格和位置，哪個更重要',explains:['hundred-squeeze-seven'],
        paragraphs:[
          '100bb，UTG 開到 2.3bb，BTN 跟，BB 補 1.3bb。跟注後的底池 8.4bb。換成 SB 跟，底池只有 7.9bb。拿 72s 對 BTN 那桌跟注少賺 0.031bb，對 SB 反而剛好打平。',
          'SB 跟注時，翻後還有他先行動。BTN 跟注時，自己三家裡最先行動。換成更容易做順子的 32s，兩桌都能跟，而且一樣是面對 SB 跟注更賺。',
          '把位置擴大看，100bb 的 21 組一開一跟，前面跟的是非盲位，72s 全棄。跟的是 SB，六桌都跟。但這個規律不能套到 72o。即使 UTG 開、小盲跟，72o 跟注比棄牌仍少賺 0.24bb。少了兩張底牌一起做成同花的機會，價格和位置的好處就不夠了。'
        ],chart:figure('hundred-squeeze-seven',4,'固定 UTG 開池，比較不同平跟位置下，BB 補到 2.3bb 的收益。')}
    ],
    rule:'BB 面對一開一跟，先看翻後誰最先行動。兩家都有位置，先把容易頂對輸踢腳的弱 Axo 拿出來檢查。若是 SB 平跟，多看一眼低張同花牌，自己已經能在其中一個對手之後行動。'
  }
]);
