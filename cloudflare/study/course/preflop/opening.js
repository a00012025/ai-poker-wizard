import {unit,grid,figure,gains} from './evidence.js';

export const opening=unit('core-rfi',[
  {
    id:'core-rfi',sources:'core-rfi-early core-rfi-late first-in queen-nine single-level-offsuit-nine',
    title:'從 UTG 到 BTN，開池範圍怎麼一步步放寬？',
    intro:'8 人桌，對稱碼量 30bb，前注合計 1bb。UTG 約開 19%，棄牌到 BTN，他約開 49%。多出來的這三成手牌裡，哪些只要少一個對手就能開，哪些得等到後面只剩兩盲？先固定開到 2.1bb，把每一類牌開始入池的位置找出來。',
    focus:'A9o',holding:'As9d',nodeIds:['c30-UTG','c30-BTN','c17-BTN','c20-BTN','c25-BTN'],
    sections:[
      {title:'前位先看 A 的踢腳，再看花色',explains:['core-rfi'],
        paragraphs:[
          '先固定 Multi Size 的 30bb，從 UTG 一路切換到 BTN，觀察 A9o 從哪個位置開始進入開池範圍。UTG 拿 ATo 每次都開，A9o 每次都棄牌。換成同花，A9s 不只會開，連 A3s 都在開池範圍裡。沿著第一排和第一欄各看一次，差距最明顯的地方就是小踢腳。',
          '拿到 A，對手能拿的 AA 從六組減到三組，AK 從十六組減到十二組。這是 A9o 值得考慮開池的理由之一。不過 A9s 也有一樣的阻擋效應，而且有機會在沒中 A 的牌面拿到最大的同花聽牌。',
          '兩者的 EV 差多少？UTG 開 A9s 比棄牌多賺 0.257bb，開 A9o 卻少賺 0.05bb。不同花有十二組，同花只有四組。把第一欄照著第一排開，很快就會多出一大段弱 Ax。'
        ],openingGrid:true},
      {title:'中 A 之後，誰會拿更弱的牌跟注？',
        paragraphs:[
          '假設你在 UTG 也開了 A9o，其他人都棄牌到 BTN。面對 UTG 開池，BTN 的 AJs 每次平跟，AJo 約七成平跟，A6o 卻每次棄牌。先想想，兩家都中頂對時，你比較常遇到哪一手？',
          '假設只有 BTN 跟注，翻牌 A❤️7🔷2☘️。你用 A9 下注，BTN 拿 88 可能只願意跟注一次。換成他拿 AJ，你卻可能在轉牌、河牌多跟注一兩次。弱 Axo 在前位開池，常常贏的時候只能拿到小底池，輸的時候卻輸得更多。這就是反向隱含賠率。',
          '再把平跟的人固定在大盲。面對 UTG 開池，AJo 和 A6o 都會平跟。換成 BTN 開池，大盲拿 AJo 每次都全下，A6o 卻還有約 87% 會平跟。到翻牌兩家都中 A，A9 能向較弱的 A6 拿價值，又少遇到一批壓制自己的 AJ。',
          '大盲面對 BTN 並沒有多跟 A6o。真正的差別是平跟範圍裡少了 AJo，甚至 ATo 也都改成全下。再往前看，UTG 開池還可能遇到 UTG+1 到 BTN 帶著位置跟進來，這才是前位要多考慮的成本。'
        ],range:grid('遇到 2.1bb 開池，誰把 AJ 留在平跟範圍？','AJo',{'BTN 對 UTG':'d30-UTG-BTN-2','BB 對 UTG':'c30-BB-UTG','BB 對 BTN':'c30-BB-BTN'},1)},
      {title:'UTG+1 到 HJ，留意原本接近打平的兩群牌',explains:['core-rfi-early','single-level-offsuit-nine','first-in'],
        paragraphs:[
          '先看對子。UTG 的 55 每次開，44 約六成開，33 全部棄牌。到 LJ，44 每次都開，33 已經能開一半。再到 HJ，33 幾乎都開。拿小對子很少能安心跟到河牌。拿 33 在 K🔷9❤️6☘️ 面對下注，對方即使只有 QJ，也還有兩張高牌能反超你。少一個能帶著位置平跟或 3bet 的對手，這類難題就會少一點。',
          '同花連張的界線也在往下移。87s 從 UTG 的 3% 變成 UTG+1 每次都開，開池 EV 卻只多了 0.002bb。76s 在 UTG+1 約三成開，到 LJ 約八成，兩次都幾乎打平。',
          '再看 A9o。UTG 開池會虧 0.05bb，UTG+1 約一半會開，剛好打平。到 LJ，每次都開，已經比棄牌多賺 0.065bb。實戰先記這種從虧損轉為獲利、而且漏開代價愈來愈大的牌。',
          '同一段邊界也會移動。換到 Single Size 40bb，開到 2bb，UTG+1 的 A9o 全棄，LJ 卻開約 98%。LJ 這次開池只多賺 0.001bb。兩桌都在 LJ 開得很勤，漏開的代價卻差很多。'
        ],chart:figure('core-rfi',2,'UTG+1 的 A9o 還在邊界。移到 HJ，漏開一次的代價已經是 LJ 的兩倍多。',2)},
      {title:'同花 K 往下開一格，QJo、JTo 也跟著放寬嗎？',
        paragraphs:[
          '看第二排。UTG 的 K7s 約八成半會開，K6s 就只剩約 17%。換到 UTG+1，K6s 已經每次開。接著 LJ 多開 K5s，HJ 多開 K4s，到了 CO，連 K2s 都在範圍裡。',
          '沿著這一排往下記，還得分清楚花色和連接性。像 JTs 在 UTG 已經每次開，JTo 卻只開 13%。翻牌 Q♠️8♠️2🔷，拿 J♠️T♠️ 有同花聽牌，還能等 9 成順。換成 J♠️T❤️，少了同花聽牌，面對大注就比較難繼續。',
          '再看左下半。UTG 拿 KJo 每次開，QJo 約三分之二會開，JTo 則很少開。到了 LJ，前兩手都會開，JTo 也能開到九成。少了兩家可以在你身後平跟或再加注，同樣一手 JTo 比較有機會實現它的 equity。'
        ],range:grid('從 K6s 往右看同花 K，再比較左下半的 KJo、QJo、JTo','K6s',{UTG:'c30-UTG','UTG+1':'c30-UTG+1',LJ:'c30-LJ',HJ:'c30-HJ',CO:'c30-CO'},0)},
      {title:'CO 到 BTN，多出來的牌靠什麼獲利？',explains:['core-rfi-late'],
        paragraphs:[
          '看範圍圖左下半。CO 的 J9o 已經常開，T8o 還是全部棄牌。到了 BTN，T8o 每次都開，T7o 仍然棄牌。兩手都容易被更好的 Tx 壓制。T8 卻能搭配 679、79J 或 9JQ 做成順子，T7 只有 689 或 89J 這兩種。',
          '比較兩組常見的對手。T8o 對上 BTN 平跟 CO 的範圍，單挑 equity 約 37%，CO 翻後還要先行動。換成 BTN 開池，大盲平跟，T8o 對這段範圍的 equity 接近 49%，翻後還有位置。即使盲位防守很寬，BTN 也能利用位置向更弱的牌收費，或讓中等牌力更常看到攤牌。'
        ],chart:figure('core-rfi-late',0,'T8s 在兩個位置都能開。真正需要用位置區分的是不同花的 T8。')},
      {title:'位置夠好，碼量變短還是一樣開嗎？',
        paragraphs:[
          '接著固定 BTN 的 A9o，將碼量從 30bb 一路調到 17bb。30bb、25bb 都開到 2.1bb。縮到 20bb，約三成半改成 open jam，其餘開到 2bb。17bb 就每次直接全下。',
          '這手牌一直都值得入池，變的是要不要讓大盲平跟看翻牌，或保留他先全下的機會。用 30bb 的範圍判斷「能不能玩」之後，短碼還要多問一次「值得留後手嗎？」'
        ],depthTrack:true}
    ],
    rule:'30bb 先從前位的 ATo、55 往下找邊界。移到中位，再把弱 Axo、小對子和同花連張分開調整。最後看 BTN 才多出的不同花牌，先想清楚少了哪一家平跟、翻後誰有位置。'
  },
  {
    id:'core-rfi-middle',sources:'core-rfi-lojack-fours core-single-gapper single-level-threes single-level-jack-ten single-level-six',
    title:'同一個位置，為什麼有些連張比帶 K 的牌更值得開？',
    intro:'30bb，HJ 拿 JTo 每次都開到 2.1bb，K9o 只開約 64%。往前移一個位置到 LJ，JTo 還有九成會開，K9o 卻每次棄牌。K 比 J 大，還能擋掉一部分 AK 和 KK，為什麼兩個位置都更想開 JTo？',
    focus:'JTo',holding:'JsTd',nodeIds:['c30-HJ','c30-LJ','d30-HJ-BTN-3','c25-LJ','d30-LJ-BTN-3'],
    sections:[
      {title:'先看哪些不同花牌已經在範圍裡',explains:['single-level-jack-ten'],
        paragraphs:[
          'JTo 能和 AKQ、KQ9、Q98、987 一起做成順子。K9o 想用兩張底牌做順子，缺的是 QJT。這個差別在翻牌就會出現。翻出 9♠️8🔷2❤️，JT 有雙頭順，K9 中頂對，兩手都有理由繼續。翻出 Q♠️8🔷2❤️，JT 還有卡順，K9 只剩一張高牌和後門機會。',
          '再比較同花的版本。K9s 多了一條能靠同花贏大底池的路，在 HJ 開池比棄牌多賺約 0.33bb。K9o 還在打平附近。把位置固定在 HJ，JTo 開池比棄牌多賺 0.08bb，還是比 K9o 好。要靠點數比較兩手牌，得先看沒中對時誰更容易繼續。',
          '換到 Single Size 也能拿 JTo 和 QJo 比。LJ 在 55bb 幾乎每次都開 QJo，JTo 約開一半。開池尺寸從 2bb 改到 2.2bb、碼量加深到 160bb，十二組 JTo 約開 9.6 組，比 QJo 還多了 1.2 組。因為尺寸和碼量一起變了，不能只靠這兩桌認定是碼量造成差異。'
        ],range:grid('開到 2.1bb，找 JTo、K9o 和 K9s 開始入池的位置','JTo',{LJ:'c30-LJ',HJ:'c30-HJ',CO:'c30-CO'})},
      {title:'K9o 其實有更高的攤牌權益',
        paragraphs:[
          '固定 HJ 開池。單挑 BTN 的平跟範圍，K9o 約有 44% equity，JTo 只有 42% 左右。換大盲平跟也一樣，K9o 仍然領先。扣掉手上的牌，K9o 讓 BTN 和大盲能 3bet 的組合也都比較少。',
          '如果直接用攤牌權益加上阻擋效應選牌，兩項都是 K9o 比較好。不過你只開到 2.1bb，還有將近 28bb 要打。想知道這些 equity 好不好實現，得回頭看對手跟了哪些牌。'
        ],chart:figure('core-rfi-middle',1,'兩個位置分別單挑估算。攤牌權益比較高，開池的 EV 仍可能比較低。')},
      {title:'中 K 以後，願意把底池造大的牌有哪些？',
        paragraphs:[
          '先看 BTN。KTo、KJo、KQo 都有八成以上平跟。翻牌 K♠️6🔷2❤️，拿 K9 領先的中小對子比較難跟到河牌，踢腳較好的 Kx 卻可能一路向你拿價值。就算 JTo 也會在 J 高牌面被壓制，能用兩張牌做強聽牌的機會仍然比較多。',
          '換成大盲平跟，K7s、K8s 都在，KJo、KQo 也還在。大盲過牌，你可以在翻牌向弱 Kx 收費。如果轉牌又過牌給你，擔心落後 KJ、KQ 時還能 check back，少打一輪。這就是有位置時，一手中等踢腳的頂對比較容易發揮的地方。'
        ],range:grid('HJ 開到 2.1bb，中間玩家棄牌後的防守','KJo',{BTN:'d30-HJ-BTN-2',BB:'c30-BB-HJ'})},
      {title:'遇到 3bet，能跟下來的通常是哪一批？',
        paragraphs:[
          'BTN 加到 6.3bb，HJ 的 JTo 和 K9o 都該棄牌。把兩手各自換成同花，又都能跟了。JTs 比棄牌多賺約 0.54bb，K9s 多賺 0.07bb。這裡同花帶來的好處很具體，面對同一個 3bet 尺寸，多了可以獲利的跟注。',
          '回到 2.1bb 開池，既然兩手不同花都會棄給這個尺寸，就不能用「JTo 能跟 3bet」解釋兩者的差距。比較有力的線索是進到單次加注底池之後，中一對、聽順或拿到強牌時，各自能怎麼打。'
        ],chart:figure('core-rfi-middle',3,'這裡只比 HJ 已經開池，面對 6.3bb 時要不要再補 4.2bb。')},
      {title:'換一組邊界，較小的兩張牌也可能先入池',explains:['core-single-gapper','single-level-six','single-level-threes'],
        paragraphs:[
          'Single Size 的 200bb 解裡，HJ 開到 2.2bb。75s 幾乎每次開，J7s 每次棄牌。固定一張 7，兩手都是同花，但 J7 只能用 89T 湊成順子，75 還能跟 346、468、689 配合。',
          '別把規律推得太遠。換 74s，雖然仍有兩種順子，開池已經少賺 0.14bb 左右。75s 本身也只比棄牌多約 0.002bb。用 75s 記這一帶的界線。把 5 換成 4，少一種順子。把花色拆開，75o 少了用兩張底牌做同花的機會。兩種改法都讓原本打平的牌開始虧損。',
          '不同花的 A 也有類似的例外。45bb，CO 會開 A5o 和 A7o，夾在中間的 A6o 卻只開約一半。A7o 多一點踢腳優勢，A5o 還有機會用到兩張底牌做順子。',
          '小對子也要分位置。Single Size 的 HJ 在 28bb 約一半開 33，到 32bb 每次都開。相同 32bb 的碼量，在 LJ 卻幾乎不開 33。雖然都能開到 2bb，LJ 還得多面對一個有位置的 HJ。'
        ],chart:figure('core-single-gapper',2,'75s 在邊界，76s 較明確能開。少了同花的 75o，連這個位置都差得很遠。')}
    ],
    rule:'比較 JTo 和 K9o 這類不同花牌時，把被更好踢腳壓制的機會和沒中對時能保留的聽牌一起看。遇到 3bet，再檢查同花和不同花能不能繼續。不要只按最高點數或攤牌權益把手牌排成一列。'
  },

  {
    id:'core-rfi-deep',
    sources:'core-rfi-cutoff-ace core-single-wheel open-button open-middle single-premium single-button-deuce single-queen-eight deep-width single-level-fives core-single-low-connectors',
    title:'從 40bb 打到 100bb，為什麼 UTG 越開越少，BTN 越開越多？',
    intro:'8 人桌，對稱碼量 100bb。UTG 拿 ATo，約四次才開一次。換成 40bb，同樣開到 2.3bb，卻每次都開。這次把 UTG 和 BTN 放在一起比較。假設開池後只有大盲平跟，翻牌底池都是 6.1bb，兩家後手從 37.7bb 增加到 97.7bb。多出來的 60bb，哪個位置比較能利用？',
    focus:'ATo',holding:'AsTd',nodeIds:['c100-UTG','c40-UTG','c40-CO','c100-CO','c40-BTN','c100-BTN'],
    sections:[
      {title:'同樣加深，UTG 少開不同花牌，BTN 反而多開',explains:['single-button-deuce'],
        paragraphs:[
          'UTG 開池率從 19% 降到 16.5%，BTN 從 51% 升到接近 56%。先找出變動最大的一群。UTG 的不同花牌從約 83 組降到 57 組，BTN 卻從 362 組增加到 402 組。組數都已經乘上原本的開池頻率。',
          'UTG 後面有好幾家可能帶著位置平跟。拿 ATo 中了 A，愈深愈要考慮對手願意跟你多大，以及你落後較好踢腳時要付出多少。換成 BTN，除了對手只剩兩家，還能在翻牌後最後行動，自己決定要不要拿一對繼續把底池造大。',
          '同樣是 BTN 開到 2.5bb，52s 在 130bb 幾乎不開，160bb 卻開了約 98%。這種跳動先記它出現在同花小牌，再回頭看開池和棄牌的 EV 差多少。'
        ],range:grid('同樣開到 2.3bb，交叉看 UTG 和 BTN 的不同花牌','ATo',{'UTG 40bb':'c40-UTG','UTG 100bb':'c100-UTG','BTN 40bb':'c40-BTN','BTN 100bb':'c100-BTN'})},
      {title:'先從前位少開的 ATo 看起',explains:['core-single-wheel'],
        paragraphs:[
          '40bb 的 UTG 拿 ATo 開池，EV 比棄牌多 0.059bb。60bb 只剩一半左右會開。到 100bb，開池反而比棄牌少賺 0.001bb，這種差距可能只是收斂誤差。換成 A9s，100bb 開池仍比棄牌多賺 0.137bb。',
          '同花不只提高成花的機會。翻牌有兩張同花時，A 高同花聽牌碰上大注仍有不少機會繼續。就算沒能立刻贏走底池，也有機會讓對手拿次強同花跟注。只靠 A 高或一對走到攤牌的 ATo，能利用深碼的機會相對少。',
          '再深一點看這個差別。Single Size 的 UTG 在 200bb 開到 2.1bb，AJo 和 A2s 都幾乎每次開。但漏開 AJo 一次少賺約 0.019bb，漏開 A2s 卻少賺約 0.055bb。'
        ],chart:figure('core-rfi-deep',2,'ATo 開池越來越少。前位開始少開一些不同花 Ax，同花 Ax 卻未必也要跟著縮緊。')},
      {title:'大盲不再推，小對子和中對子都受益嗎？',explains:['single-level-fives'],
        paragraphs:[
          'BTN 開池，小盲棄牌。40bb 時 BB 拿 22 和 88 都直接全下。100bb 換成 22 每次平跟，88 約三分之二平跟，其餘 3bet 到 11.5bb。從 60bb 開始，大盲整體已經幾乎不再直接推。',
          '站在 BTN 這邊，拿 22 面對 40bb 全下只能棄牌，勉強跟注會少賺 7.76bb。到了 100bb，大盲拿 33 到 55 每次都平跟。你能先看翻牌，偶爾中暗三條，還有更多籌碼可以向強的一對拿價值。即使大盲加到 11.5bb，22 也有約 34% 跟注，跟注和棄牌只差 0.001bb。',
          '換成 88，面對 40bb 全下，跟注比棄牌多賺約 15.67bb。原本能讓對手的 33、77 在翻前跟自己打光，現在那些牌大多只補到 2.3bb，翻牌還可能出現好幾張高牌。大盲越少推，22 越容易看到翻牌，88 卻少了能直接拿價值的機會。',
          '前位的小對子也能用類似的方法檢查。Single Size 的 UTG 在 20bb 和 45bb 都開約 17%，55 卻從約三分之一開池變成每次開池。20bb 漏開幾乎不影響 EV，45bb 棄掉 55 就少賺 0.076bb。開池總量相近，對角線上值得記的邊界仍然會變。'
        ],range:grid('BTN 開到 2.3bb，BB 的口袋對怎麼分配？','88',{'40bb':'c40-BB-BTN','50bb':'c50-BB-BTN','60bb':'c60-BB-BTN','100bb':'c100-BB-BTN'}),
        chart:figure('core-rfi-deep',4,'同樣兩手牌都會開，22 的開池 EV 增加，88 反而少了將近半個大盲。',2)},
      {title:'把同花 A 和同花連張放回整段範圍',explains:['core-single-low-connectors','open-button','single-queen-eight'],
        paragraphs:[
          'BTN 拿 65s，40bb 開池比棄牌多 0.133bb，100bb 多 0.358bb。87s 和 A2s 也有類似變化。這些牌有位置、能做出順子或同花，開池後還能保留很多不同的翻後打法。',
          '再把連張一路往下移。100bb，BTN 的 54s 開池多賺 0.34bb，43s 卻只多賺約 0.02bb。往前移到 CO，54s 還能多賺約 0.07bb，43s 就要虧約 0.07bb。從 BTN 移回 CO 時，43s 是可以先拿掉的一手。',
          '換到 UTG 就要保守一點。100bb 的 65s 雖然有約兩成開，開池和棄牌的 EV 仍然只差 0.001bb。A2s 反而每次棄牌。所以這裡會優先在 BTN 增加小同花連張，移到 UTG 就要重新檢查。',
          '也可以把開池尺寸固定在 2.1bb，只比較 Single Size 的 BTN。45bb 和 55bb，43s 的開池率從 18% 升到幾乎每次都開。其實開池比棄牌多賺的 EV 只從 0.001bb 提高到 0.040bb。當選擇很接近時，跨過打平的界線一點點，整格顏色就可能改變。',
          '位置往前挪也能看到這種交換。UTG+1 固定開到 2bb，22bb 的 Q8s 幾乎每次都開，45bb 全部棄牌，65s 卻變得更常開。Q8s 中頂對之後，手上還有四十幾個大盲，遇到願意把底池造大的 Qx，踢腳就容易出問題。'
        ],chart:gains('BTN 開到 2.3bb，相對棄牌多賺多少？',{
          '65s · 40':['c40-BTN','65s','R2.3'],'65s · 100':['c100-BTN','65s','R2.3'],
          '87s · 40':['c40-BTN','87s','R2.3'],'87s · 100':['c100-BTN','87s','R2.3'],
          'A2s · 40':['c40-BTN','A2s','R2.3'],'A2s · 100':['c100-BTN','A2s','R2.3']
        },'同樣都開，深碼下錯過一次開池的代價仍會不同。')},
      {title:'AQo 和 AJs 都會開，打深了哪一手賺得更多？',explains:['single-premium'],
        paragraphs:[
          '換到 CO。40bb 拿 AQo 開池，比 AJs 多賺約 0.20bb。到了 60bb，兩手的順序對調，100bb 反而是 AJs 多賺約 0.46bb。',
          '乍看會以為打深了，AJs 賺更多。查各自的開池 EV，AJs 從 1.94bb 降到 1.78bb，AQo 從 2.13bb 降到 1.33bb。兩手都少賺，AQo 掉得更多。接著看一個會讓 AQo 少賺的情況。',
          'Single Size 的 UTG 到了 200bb，連 AQs 都超過 AKo。從 55bb 到 200bb，AQs 開池賺的籌碼只從 1.13bb 變成 1.10bb。真正變化大的是 AKo，從 1.58bb 降到 0.70bb。'
        ],chart:figure('core-rfi-cutoff-ace',0,'正數表示 AQo 開池賺得更多，負數是 AJs 賺得更多。兩手在這幾組解都應該開。')},
      {title:'大盲 3bet 之後，AQo 能直接推嗎？',
        paragraphs:[
          'CO 開到 2.3bb，BTN 和小盲都棄牌。40bb 的大盲加到 9.2bb，CO 拿 AQo 每次都推，直接推比平跟多賺 0.191bb。AJs 則每次都平跟，全下反而少賺 0.166bb。',
          '到了 100bb，大盲加到 11.5bb。AQo 約 81% 平跟，另外 19% 加到 24bb。兩種打法的 EV 只差 0.001bb，直接推卻比平跟少賺 2.46bb。'
        ],range:grid('大盲再加注，CO 用什麼牌跟注、4bet 或全下？','AQo',{'40bb 對 9.2bb':'br-c40-BB-CO-R9.2','100bb 對 11.5bb':'br-c100-BB-CO-R11.5'})},
      {title:'全下能打掉更多牌，剛好打掉了哪些？',
        paragraphs:[
          '40bb 的大盲先 3bet，再面對 CO 全下。AJs 每次都跟注，AJo 也有約 54% 跟注。CO 拿 AQo 打光，能遇到一些跟到最後還被自己壓制的 A。',
          '100bb 時，CO 面對 3bet 只剩約 1.1% 會直接全下。大盲遇到這段範圍，連 AQs 都棄牌。AQo 最想留住的 AJ 跟著消失，偏偏 AA、AK 還會跟注。這也是為什麼到了這個深度，AQo 不會拿來直接推。',
          '實戰想判斷一手牌值不值得打光，先找出對方願意拿哪手更弱的牌跟注全下。加深之後，如果這批牌都改成棄牌，保留它們進翻牌的機會就更重要。'
        ],range:grid('大盲已經 3bet，面對 CO 的 4bet jam','AJs',{'40bb':'br-c40-BB-CO-R9.2-RAI','100bb':'br-c100-BB-CO-R11.5-RAI'})}
    ],
    rule:'深碼先看誰能利用位置。前位注意不同花、容易被壓制的一對。後位則檢查原本會被全下打掉的小對子與同花連張，現在能多常看到翻牌。已經每次開的牌，還可以從遇到 3bet 的回應看出價值怎麼變。'
  },
  {
    id:'core-rfi-sizing',
    sources:'core-opening-early-low core-opening-price-exception core-opening-button-low open-price',
    title:'開到 2bb 比 2.1bb 便宜，為什麼有些牌反而不開了？',
    intro:'30bb，CO 拿 5♠️4♠️。開到 2.1bb 的解裡，只有約 14% 會開。改看開到 2bb 的解，54s 每次都開，乍看很合理。再看 96s，卻從每次開池變成每次棄牌。便宜了 0.1bb，哪一方最容易改變決定？',
    focus:'54s',holding:'5s4s',nodeIds:['c30-CO','f7979-CO','d30-CO-BB-3','fu-7979-CO-BB-R7.5'],
    sections:[
      {title:'先算總共多開、少開哪些牌',explains:['core-opening-button-low'],
        paragraphs:[
          '對照兩套解。Multi Size 的 CO 開到 2.1bb，整體開 37.15%。Single Size 的 CO 開到 2bb，整體開 36.31%。整體只差 0.84%，把每格的頻率乘上組合數，會發現少開約 16.7 組、多開約 5.6 組。',
          '54s 跟 96s 就是在不同方向移動的兩手牌。拿 54s 開到 2bb 比棄牌多賺 0.024bb，96s 則少賺約 0.015bb。開到 2.1bb 時，兩者都在打平附近。實戰不必為了這兩格重背一張表，但要能看出是哪些牌在交換位置。',
          '固定 50bb 的 BTN，兩份解大約都開一半。從 Multi Size 的 2.3bb 換成 Single Size 的 2.1bb，43s 從四組都不開變成幾乎全開，Q7o 卻從約 97% 降到 40%。相同的開池率可以由不同區域的手牌組成。'
        ],range:grid('30bb，CO 的開池範圍','54s',{'開 2.1bb':'c30-CO','開 2bb':'f7979-CO'})},
      {title:'對大盲而言，差的是最後要補多少',
        paragraphs:[
          'CO 開池，BTN 和小盲棄牌。開到 2.1bb 時，大盲再補 1.1bb，跟進來的底池為 5.7bb。開到 2bb 時只要再補 1bb，跟進來有 5.5bb。先不計翻後下注，把大盲要補的籌碼除以跟注後的底池，打平需要的 equity 分別是 19.3% 和 18.2%。',
          '大盲整體平跟從 64.9% 提高到 70.1%，直接全下卻從 7.6% 降到 4.8%。部分原本要再加注的牌，現在光是跟注就值得玩。CO 雖然開得便宜，遇到的回應也跟著變了。'
        ],range:grid('棄牌到 BB，面對 CO 兩種開池尺寸的回應','44',{'對 2.1bb':'c30-BB-CO','對 2bb':'ap-7979-CO-BB-R2'})},
      {title:'拿 44 檢查平跟與反擊的取捨',
        paragraphs:[
          '面對 2.1bb，BB 拿 44 約 86% 全下，其餘加到 8.2bb。兩種再加注都比平跟多賺接近 0.14bb。換成 2bb，多數改成平跟，全下剩約 22%，加到 7.5bb 相對平跟還少賺約 0.15bb。',
          '拿 44 看翻牌，幾乎每次都要面對高牌。直接全下能打掉一批兩張都比 4 大的牌。這個好處還在，只是當平跟的收益追上來，就不需要每次都用全下來保護自己的 equity。'
        ],chart:figure('core-rfi-sizing',4,'比較基準是 BB 平跟。對 2bb 時，平跟和直接推只差約 0.004bb。')},
      {title:'回到 CO，54s 能靠跟 3bet 賺錢嗎？',
        paragraphs:[
          '兩桌都不行。BB 加到 8.2bb，CO 再補 6.1bb 比棄牌少賺 0.289bb。換成 BB 加到 7.5bb，補 5.5bb 仍然少賺約 0.092bb。開池和跟注 3bet 要分開判斷。',
          '大盲如果平跟，兩手牌就各有優勢。翻牌 8☘️3🔷2❤️，54s 有雙頭順，A 或 6 都能成順。96s 在這張牌面只有一張高於 8 的牌，還得連續中兩張才能成順。換到 9 高的翻牌，能中頂對的又是 96s。要解釋這兩手為什麼改變開池頻率，不能只看 BB 的 3bet。還有 BTN、小盲、各家平跟的組合，以及兩套解可用的尺寸都要一起考慮。'
        ],chart:figure('core-rfi-sizing',5,'兩邊的再加注都不值得跟。開 2bb 時比較少遇到大盲全下，也不代表要跟得更寬。')},
      {title:'換到前位，開得便宜也會讓大盲多跟',explains:['core-opening-early-low'],
        paragraphs:[
          '40bb UTG 開到 2.3bb，棄牌到 BB 時約 47% 平跟。換到 2bb，BB 約 63% 平跟。64o 和 72s 跟注相對棄牌的 EV 都從負變正。UTG 的範圍雖然加入部分 65s，整體卻少開了約二十組。',
          '用另一套開池尺寸練習時，可以先看對手多跟的是原本會棄的牌，還是原本會加注的牌。前者讓你更難直接收下底池。後者則讓更多進到開池範圍的牌有機會看到翻牌。兩種情形對邊緣牌的影響並不相同。'
        ],chart:figure('core-opening-early-low',3,'40bb，面對 UTG。這兩手原本不值得補 1.3bb，改成補 1bb 後都能獲利。',0,'BB 平跟 UTG 的開池，相對棄牌的 EV')}
    ],
    rule:'開得小，自己少冒一些風險，大盲也能用更便宜的價格看翻牌。先看整段範圍，再看大盲把哪些牌從棄牌或加注改成平跟。跨兩套解比較時，別把差異全歸給那 0.1bb。'
  }
]);
