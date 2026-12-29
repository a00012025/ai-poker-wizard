import {unit,grid,figure} from './evidence.js';

export const fieldChoices=unit('core-open',[
  {
    id:'short-price-nines',sources:'short-price-ace-nine short-price-five core-field-short',
    title:'10 到 17bb，前面只開到 2bb，什麼時候值得推回去？',
    intro:'10bb，UTG 開到 2bb，UTG+1 拿 99，約 95% 棄牌。換成 17bb，還是 UTG 開到 2bb，99 推卻多賺約 0.69bb。籌碼越短，照理說推的代價越小。為什麼反過來？先把 UTG 直接 open jam 的牌分出去。',
    sections:[
      {title:'面對同樣的 2bb，對方被推後願意跟的牌不同',
        paragraphs:[
          '10bb 時，UTG 只拿 3.6% 的牌開到 2bb，AA、KK 都在裡面。AKo、AQo 和 TT 每次都是 open jam。到了 17bb，UTG 開到 2bb 的範圍增加到 15.8%，這三手也都改開到 2bb。',
          '拿 99 推，先看後面六家都棄牌的情況。扣掉手上兩張 9，UTG 在 10bb 約 44% 棄牌，到 17bb 約 62%。再看願意跟的牌。TT 到 AA 從約占七成降到四成，因為現在連 AKo、AQo 都會跟。99 對兩張高牌好打得多，被跟時的單挑勝率就從約 35% 提高到約 42%。',
          '12bb 是個值得注意的例外。被跟時的勝率比 10bb 還少一點，但 UTG 棄牌已經過半。99 推的收益從接近零，變成約 0.03bb。這裡用的是 UTG+1 做決定時的 EV，已經包含後面六家也可能跟注的情況。'
        ],range:grid('固定 UTG 開到 2bb，看 UTG+1 拿 99 從哪個深度開始推','99',{'10bb':'d10-UTG-UTG+1-2','12bb':'d12-UTG-UTG+1-2','14bb':'d14-UTG-UTG+1-2','17bb':'d17-UTG-UTG+1-2'}),chart:figure('short-price-nines',3,'只看 UTG 已經跟注全下的牌，TT 到 AA 占的比例隨著碼量改變。',1)},
      {title:'對 2bb 可以拿 A5s 推，遇到 open jam 卻不能跟',
        paragraphs:[
          '12bb，UTG+1 開到 2bb 約 7.4%，直接推約 10.2%。LJ 拿 A5s 面對前者，推多賺約 0.11bb。面對後者，跟注要虧 1.06bb。',
          '對方只開到 2bb 時，後面五家棄牌後，拿 A5s 估計能讓 UTG+1 棄掉約 55%。若 UTG+1 已全下，LJ 只能靠攤牌贏，面對的又是另一段範圍。'
        ],range:grid('同一桌先看 UTG+1 開哪些牌，再看 LJ 分別怎麼回應','A5s',{'UTG+1 開池':'c12-UTG+1','LJ 對 2bb':'d12-UTG+1-LJ-2','LJ 對全下':'d12-UTG+1-LJ-2jam'})},
      {title:'把碼量固定在 14bb，換開池位置',explains:['short-price-five'],
        paragraphs:[
          'CO 拿 A5s 對 UTG 開到 2bb，直接推約虧 0.06bb。對 LJ 推約賺 0.07bb，對 HJ 推約賺 0.16bb。後面都棄牌時，三個位置的開池者估計依序約有 52%、55%、57% 棄牌。',
          '被跟時 A5s 的勝率只從約 33% 增到 34%。這次調整比較重要的是開池者能棄掉多少牌。差距雖不大，對一手原本剛好不能推的牌已經夠了。'
        ],chart:figure('short-price-five',0,'固定 CO 和 14bb。這裡是全下與棄牌的比較，還得看能不能平跟。')},
      {title:'14bb 移到 BTN，A9s 能推，卻不一定比平跟好',explains:['short-price-ace-nine'],
        paragraphs:[
          'BTN 拿 A9s 對 UTG、UTG+1、LJ、HJ 開到 2bb，推都比棄牌賺。但前面三桌，平跟分別約賺 0.10、0.16、0.26bb，都比推好。只有面對 HJ，推約賺 0.59bb，超過平跟的 0.50bb。',
          '看對手開到 2bb 的牌。拿 A9s，UTG+1 還有九組 ATo，卻沒有 A8o。HJ 剛好相反，沒有 ATo，卻有九組 A8o。A9s 原本中 A 容易輸給 ATo，現在還有機會向 A8o 拿價值。這會提高平跟的收益。不過兩盲都棄牌後，面對 BTN 全下，HJ 也比 UTG+1 更常棄牌，兩者的棄牌率相差約 5%。'
        ],chart:figure('short-price-ace-nine',2,'先分開 ATo、A8o 的踢腳優勢，再看 HJ 多出來的 KTo。這裡只數開到 2bb 的部分。')}
    ],
    rule:'短碼只開到 2bb，先想對手已把哪些牌拿去 open jam，再分開看他棄牌的機會和被跟時的勝率。坐到後位多花一步比較平跟，有些牌推比棄牌賺，平跟卻賺得更多。'
  },
  {
    id:'core-field-first',sources:'core-field-cutoff short-price-five-blinds short-price-king-queen short-price-ace-queen',
    focus:'ATs',holding:'AsTs',
    title:'17 到 25bb，什麼牌適合 3bet 後棄牌，什麼牌值得直接推？',
    intro:'20bb，UTG 開到 2bb。UTG+1 拿 ATs，全部加到 5bb，遇到 UTG 推卻全部棄牌。已經放了四分之一的籌碼，為什麼不乾脆一開始就推？先換成 AA，看看這兩個尺寸分別會留下誰。',
    sections:[
      {title:'加到 5bb，UTG 還會留下 A5s 和 AJs',
        paragraphs:[
          'UTG+1 加到 5bb，UTG 拿 A5s 或 AJs 都會繼續。直接推 20bb，這兩手卻都棄。AA 很希望這些牌再投入籌碼，所以加到 5bb 比推多賺約 0.70bb。換成 KK 多賺約 0.25bb，QQ 兩種打法幾乎沒差。',
          'ATs 加到 5bb 也能讓對手棄牌。若遇到 UTG 反推，還可以留下最後 15bb。直接推則少了這次選擇，遇到更好的 Ax 和大對子就要打光。',
          '剩兩家時，補 15bb 分 42.5bb，需要約 35.3% 勝率。ATs 跟注虧 0.63bb，AJs 剛好打平。把這些後續都算進去，ATs 先加到 5bb 約賺 0.12bb，直接推卻連棄牌都沒贏過。'
        ],range:grid('20bb，UTG+1 先加到 5bb，對照 UTG 遇到兩個尺寸的回應','ATs',{'UTG+1 決定':'d20-UTG-UTG+1-2','UTG 對 5bb':'d20-UTG-UTG+1-3','UTG 對推':'d20-UTG-UTG+1-3jam'})},
      {title:'同一桌換 CO，對手越晚開池，QJs 卻推得越少',
        paragraphs:[
          'CO 面對 UTG 開池，整體約 5.2% 推，換 HJ 開池增加到 9.54%。看 QJs，卻從每次推降到約 29% 推。JTs 剛好相反，從都不推變成每次推。',
          'UTG 願意棄掉的牌，若和 QJs 攤牌估計仍有約 54% 勝率。HJ 會棄的牌對 QJs 只剩約 48%。QJs 對 HJ 跟注，更能保留自己已經領先的牌。換成 JTs，推比跟從少賺約 0.04bb 變成多賺約 0.02bb。',
          '這個例子裡，總推牌率增加，原本拿來推的某些好牌反而轉去平跟。QJs 兩桌全下和平跟的 EV 都很接近，記得調整方向就好。'
        ],range:grid('固定 CO，從 UTG 開池往後換，看 QJs 和 JTs','QJs',{UTG:'d20-UTG-CO-2','UTG+1':'d20-UTG+1-CO-2',LJ:'d20-LJ-CO-2',HJ:'d20-HJ-CO-2'})},
      {title:'往短碼退到 17bb，BTN 的 KQs 為什麼不用 5bb？',explains:['short-price-five-blinds'],
        paragraphs:[
          'UTG 開池，CO 拿 KQs 推約賺 0.64bb，平跟只賺約 0.52bb。換成 BTN，平跟和推都能賺約 0.71bb，加到 5bb 只賺約 0.65bb。',
          'CO 平跟還要經過 BTN，可能有人跟進來取得位置，也可能再加注。到了 BTN，後面只剩兩盲。能保住位置時，KQs 已經有很好用的平跟，想打掉對手的牌也有全下，沒有必要再記第三種尺寸。'
        ],chart:figure('short-price-five-blinds',1,'從 CO 移到 BTN，改善最多的是平跟的收益。')},
      {title:'25bb，位置改善了 KQs 平跟的收益',
        paragraphs:[
          'UTG+1 開到 2.1bb，LJ 的 KQs 約 59% 推，KJs 幾乎不推。換成 BTN，KQs 都不推，KJs 卻有約 76% 推。',
          '先看 KQs。在 LJ 推和平跟都賺約 0.48bb。到了 BTN，推的 EV 雖然增加到 0.83bb，平跟卻已經能賺 0.96bb。多出的 0.13bb 才是 KQs 在 BTN 不再推的關鍵。',
          'KJs 看起來變化更大，但在 LJ 推只比平跟少賺 0.009bb，在 BTN 只多賺 0.001bb。只看全下頻率會把這兩個位置的差距想得太大。'
        ],range:grid('UTG+1 開到 2.1bb，KQs 和 KJs 各自想怎麼打？','KQs',{LJ:'d25-UTG+1-LJ-2',BTN:'d25-UTG+1-BTN-2'}),
          chart:figure('short-price-king-queen',1,'小於零代表平跟更好。KJs 兩個位置都非常接近，少量混合也可能受收斂誤差影響。',1)},
      {title:'同樣 25bb，AQo 要看 UTG 拿什麼推回來',explains:['short-price-ace-queen'],
        paragraphs:[
          '換 UTG 開池，CO 和 BTN 的 AQo 都有平跟、加到 6.1bb 和直接推。先加到 6.1bb 再被推，兩家跟注分別多賺 1.07 和 1.34bb。拿 AQo 扣牌後，UTG 面對 CO 或 BTN 的 3bet，都還有四組以上的 A5s、A4s 會反推。AQo 能在 A 高牌面靠踢腳贏這些牌。',
          '如果先加到 6.1bb 的是 UTG+1，UTG 這兩手小同花 A 都不推。相同的 AQo，這次跟注和棄牌的 EV 幾乎相同。'
        ],chart:figure('short-price-ace-queen',2,'先看對 CO 和 BTN 推的小同花 A，再比較最後一組 UTG+1。',1)}
    ],
    rule:'手上有 3bet 和直接推兩個尺寸，先問較小的尺寸能留下哪些弱牌，再確認被推能不能跟。位置越好，平跟也越值得比較。ATs 在 20bb 可以獲利 3bet，不能因此就跟注 UTG 的全下。'
  },
  {
    id:'utg-flat',sources:'core-field-seats core-field-lojack single-level-queen',
    focus:'KQo',holding:'KsQd',
    title:'30bb，前位開池，從 UTG+1 移到 BTN，先增加哪些平跟？',
    intro:'UTG 開到 2.1bb。UTG+1 有 4.3% 的牌平跟，BTN 有 14.7%。加到 6.3bb 的比例反而從 5.1% 降到 4.2%。往後移到 BTN，整體入池率跟 UTG+1 差了約 10%，多玩的牌幾乎都拿去平跟。',
    sections:[
      {title:'先拿 KQo、55 和 AJs，沿著位置往後看',
        paragraphs:[
          'KQo 在 UTG+1 只平跟約 9%，到 LJ 是 34%，到 HJ 約 68%，坐到 CO 和 BTN 分別約 82% 和 92%。前兩個位置平跟幾乎打平，後兩個位置已經能賺約 0.20 和 0.38bb。',
          '55 也一樣。UTG+1 只有約 15% 跟，LJ 約 36%，到 CO 和 BTN 就都跟。AJs 卻從 UTG+1 已經約 95% 跟，後面四個位置都平跟。新增加的牌主要在 KQo、小對子這一帶。',
          '越早平跟，後面還能 3bet 或跟進來的人就越多。移到 BTN 後，就算一個盲位跟進來，BTN 也已經確定翻後有位置。KQo 中一對想控制底池，55 沒中暗三條想便宜攤牌，有位置都比較容易做到。'
        ],range:grid('固定 UTG 開到 2.1bb，觀察 KQo、55 和 AJs','KQo',{'UTG+1':'d30-UTG-UTG+1-2',LJ:'d30-UTG-LJ-2',HJ:'d30-UTG-HJ-2',CO:'d30-UTG-CO-2',BTN:'d30-UTG-BTN-2'})},
      {title:'拿 AJo 可以 3bet，為什麼 AJs 卻一直跟？',
        paragraphs:[
          '開池者往後移一席，UTG+1 開到 2.1bb，LJ 拿 AJo 約 55% 加到 6.3bb，剩下平跟。AJs 則全部平跟。兩手都能擋到 A 和 J，扣牌後，UTG+1 願意拿來反推的牌也相近。',
          '真正拉開差距的是平跟的收益。AJo 平跟約賺 0.07bb，加到 6.3bb 也賺這麼多。AJs 平跟約賺 0.61bb，加到 6.3bb 只賺約 0.55bb。同花能多靠聽牌繼續，也能贏下一些只有一對很難贏的底池。',
          '再看 UTG+1 對加注的反應。ATo 全棄，AJo 約七成棄，ATs、AJs 卻都留下來。AJs 平跟，翻牌中 A 有機會向 ATo 拿價值。選擇 3bet，反而會讓這批弱 Ax 棄牌。'
        ],range:grid('UTG+1 開池，LJ 做第一次決定，再換開池者回應','AJo',{'LJ 對開池':'d30-UTG+1-LJ-2','UTG+1 對 3bet':'d30-UTG+1-LJ-3'})},
      {title:'平跟 AJs，不代表後面再加多少都能跟',
        paragraphs:[
          '換 LJ 開池，HJ 平跟，BTN squeeze 到 7.4bb，兩盲和 LJ 都棄牌。HJ 要補 5.3bb，跟完底池 19.4bb。AJs 跟注多賺約 0.66bb，推只多賺約 0.35bb。',
          '同一手換 BTN 直接推 30bb，HJ 再補 27.9bb，最後分 64.6bb，需要約 43.2%。AJs 跟要虧 0.44bb，AQs 跟卻多賺 2.60bb。所以要把 AJs 和 AQs 一起留在初次平跟裡，遇到全下再把兩手分開。'
        ],chart:figure('core-field-hijack',4,'固定兩盲和 LJ 都棄，HJ 再看一次手裡的同花 A。從 ATs 到 AQs，只有 AQs 願意跟注全下。')},
      {title:'改成開到 2bb，3bet 都在 7% 左右，裡面換了哪些牌？',
        paragraphs:[
          '再看 30bb 的 Single Size 解，UTG+1 開到 2bb。LJ 加到 5bb 約 7.3%，BTN 加到 5.5bb 約 7.1%。AQo 從約九組 3bet 減到兩組，AJo 也從約九組減到四組。',
          '空出來的位置有很大一部分換成 ATo。LJ 幾乎沒有 ATo 3bet，BTN 有八組多。在 BTN，AJo 平跟賺約 0.45bb，ATo 只有約 0.14bb。兩手都擋到 AA、AK，輪到同樣的位置，較弱的 ATo 更常用來 3bet，AJo 則保留更多平跟。'
        ],range:grid('另一套 30bb 解，固定 UTG+1 開到 2bb，追蹤 AQo、AJo、ATo','AQo',{LJ:'od-7979-UTG+1-LJ',HJ:'od-7979-UTG+1-HJ',CO:'od-7979-UTG+1-CO',BTN:'od-7979-UTG+1-BTN'})}
    ],
    rule:'固定前位開池，先從最靠近開池者的位置找已經能賺的平跟。往後移時，把原本平跟剛好不虧的 KQo、小對子和不同花 Ax 逐步放進來，再檢查 3bet 是否改用更低一級的踢腳。'
  },
  {
    id:'core-defence-button-trap',sources:'core-structure-button-shift core-structure-button-polar position-depth deep-queen',
    focus:'AA',holding:'AsAd',replayFrom:'d20-CO-BTN-2',
    title:'CO 開池，BTN 從 20bb 加深到 80bb，原本直接推的牌去了哪裡？',
    intro:'CO 開池，輪到 BTN。20bb 大約有 162 組牌直接推，25bb 剩 98 組，30bb 只剩 39 組，35bb 已經不到一組。很多原本直接推的牌，後來都改成平跟。哪些牌才會轉去做非全下 3bet？',
    sections:[
      {title:'20 到 30bb，先把大對子和中對子分開',
        paragraphs:[
          '20bb，BTN 只有平跟、全下、棄牌三個選項。AA、KK 都平跟，QQ 約八成推，TT、88 每次推。AA 不擔心翻出比自己大的一對，還有機會讓兩盲再加注。TT 和 88 則會遇到不少有兩張高牌的對手，讓這些牌現在棄牌，有直接的收益。',
          '25bb 多了加到 5.6bb 的選項。JJ 推已經比平跟少賺約 0.07bb，TT、99、88 推還各多賺約 0.05、0.08、0.11bb。到 30bb，推的 39 組牌裡，口袋對只剩 99 和 88 合計約六組，另外約 21 組 offsuit broadway 來自 AKo、AQo 和 KQo，約十二組 suited broadway 來自 KJs、KTs、QTs 和 JTs。',
          '同樣坐在 BTN，換成 UTG 開池，直接推的頻率從 20bb 的 5.6% 降到 30bb 約 1.1%。加深後少推是共同方向，能拿來推的底牌仍然要按開池位置挑。'
        ],range:grid('CO 開池，沿著 TT 往上找 QQ、AA，再往下找 88','TT',{'20bb':'d20-CO-BTN-2','25bb':'d25-CO-BTN-2','30bb':'d30-CO-BTN-2','35bb':'d35-CO-BTN-2'}),chart:figure('core-structure-button-shift',0,'按每手牌推的頻率換算組合數。口袋對有六組，同花四組，不同花十二組。',1)},
      {title:'30bb，BTN 把六組 AA 全留下來跟，後面會發生什麼？',
        paragraphs:[
          'BTN 平跟，SB 棄牌，BB squeeze 到 8.8bb，CO 棄牌。BTN 拿 AA 再跟比推多賺約 0.64bb。換成 AQs，推反而多賺約 0.75bb。',
          '從大盲的 J9o 看這個差別。對 AA 只有約 17% 勝率，對 AQs 約 34%。BTN 反推，大盲 J9o 跟要虧約 1.51bb，會棄。AA 平跟能留下這些落後很多的牌，AQs 推則能打掉還有約三分之一勝率的對手。',
          '並非所有同花連張都會被打掉。BB 的 T9s 跟這次全下仍多賺約 2bb。AQs 推，還可能被一手落後自己的同花連張跟注。'
        ],range:grid('BB 加到 8.8bb，CO 棄牌，BTN 再決定是否反推','AA',{'BTN 回應':'sq30-CO-BTN-BB-raise-F','BB 對反推':'after30-CO-BTN-BB'})},
      {title:'到了 50bb，為什麼同花 A 的 3bet 中間缺了一段？',
        paragraphs:[
          'CO 開到 2.3bb，BTN 加到 6.9bb。AKs、AQs 合計約 7.55 組，AJs 到 A8s 沒有一組，再往下卻有將近八組較小的同花 A。這就是極化的 3bet，最上面的牌想向較弱的牌拿價值，中間有一批牌保留在平跟。',
          '拿 A8s、A8o 或 A5s，CO 面對 6.9bb 的估計棄牌率都約 37.5%。A8s 平跟能賺約 0.59bb，A5s 約 0.44bb，A8o 卻要虧約 0.06bb。三手都有 A 阻擋，放棄平跟的代價不同。',
          '再遇 CO 加到 15bb，A5s 推比棄牌還多賺約 0.87bb，A8o 推卻虧約 1.77bb。選擇拿來 3bet 的較弱牌，也要想好遇到 4bet 還剩哪些選項。'
        ],range:grid('50bb，先看 BTN 拿哪些同花 A 加到 6.9bb，再看 CO 的 4bet','A8s',{'BTN 決定':'d50-CO-BTN-2','CO 回應':'d50-CO-BTN-3'})},
      {title:'到 80bb，AQo 更常 3bet，遇到全下卻改成棄牌',explains:['deep-queen'],
        paragraphs:[
          'BTN 的 AQo 在 50bb 只有約 1.2% 會先加到 6.9bb。換成 80bb 約 33.5% 會加到 8bb。這一手更常拿來 3bet，但真的遇到 CO 全下，跟注卻從多賺 4.02bb 變成要虧 3.02bb。',
          '50bb 時，面對全下要再補 43.1bb，跟完是 102.5bb，需要約 42% 勝率。80bb 時要補 72bb 分 162.5bb，門檻提高到 44.3%。同時 AQo 的勝率從約 46% 降到 42.5%，跟注就從獲利變成虧損。'
        ],chart:figure('deep-queen',1,'同一手 AQo 限定已經 3bet，而且 CO 選擇直接推。這裡不能用最初 3bet 的頻率預測跟注。')}
    ],
    rule:'看 BTN 面對開池的深度調整，先找中對子在什麼深度從推變跟，再找大對子有沒有留下來慢打。深碼改看 3bet 兩端，哪些希望被更差的牌跟、哪些有阻擋卻不想放棄太多平跟收益。'
  },
  {
    id:'deny-ten',sources:'deny-six jack-ten',
    focus:'TT',holding:'TsTd',
    title:'30bb，TT 被跟還領先，怎麼反而是 AQo 更想直接推？',
    intro:'CO 開到 2.1bb，BTN 拿 TT，約四成跟，六成加到 6.3bb，從不直接推。拿 AQo 卻有 84% 推。只看兩盲都棄、CO 跟注的情況，TT 約有 54.4% 勝率，AQo 只有 43.4%。這兩個數字少算了什麼？',
    sections:[
      {title:'先看能打掉哪些牌，它們原本有多少機會贏',
        paragraphs:[
          '拿 TT 推，CO 棄掉的牌若看完五張公共牌，對 TT 估計仍有約 30.4% 勝率。換成 66，對手棄掉的牌能拿回約 43%。同樣打掉 ATo，對 66 有兩張高牌，對 TT 只剩一張 A 比自己大。讓這兩張底牌棄掉，66 得到的好處更大。',
          '再把開池者換成 UTG。拿 66 推，被跟只約 31% 勝率，推比平跟少賺約 0.89bb。對 CO，被跟提高到約 39%，推已經和平跟幾乎打平。TT 則從對 UTG 兩種打法差不多，變成對 CO 推比跟少賺約 0.13bb。'
        ],range:grid('BTN 面對 UTG 或 CO，看 66、TT 和 AQo 分別用哪些動作','TT',{'對 UTG':'d30-UTG-BTN-2','對 CO':'d30-CO-BTN-2'})},
      {title:'數阻擋牌要分兩次，先數跟注，再數棄牌',
        paragraphs:[
          'CO 遇到 BTN 推，扣掉 BTN 底牌前約有 109 組跟、383 組棄。拿 TT，CO 的 TT 從六組剩一組。但 ATo、KTo、QTo 原本大多要棄牌，也各被擋掉六組。',
          '全部加起來，TT 擋掉約 6.4% 的跟注牌，卻擋掉 11% 的棄牌。換 AQo，跟注部分少約 18.9%，棄牌部分只少 12.6%。對方原本會跟注的牌少得更多，AQo 推才更容易讓 CO 棄牌。',
          '此外 TT 加到 6.3bb，CO 還會拿約 2.76 組 66、4.14 組 88 和 5.67 組 99 推回來。拿 TT 能跟注全下。讓較小的口袋對主動打光，正是加到 6.3bb 有價值的地方。換成 AQo，推也只比加到 6.3bb 多賺 0.002bb，這個差距可能只是收斂誤差。'
        ],range:grid('換 CO，看 66、88 和 99 對兩種 3bet 的打法','88',{'對 6.3bb':'d30-CO-BTN-3','對 30bb':'d30-CO-BTN-3jam'}),chart:figure('deny-ten',2,'分母用原本各自的組合數。跟注本來只有約 109 組，少掉 21 組的影響比棄牌少了 48 組大。',1)},
      {title:'拿 JTs，會希望打掉 KQo 還是 ATs？',explains:['jack-ten'],
        paragraphs:[
          'HJ 開池，BTN 加到 6.3bb，HJ 的 KQo 跟注多賺約 0.47bb。遇到 BTN 推，KQo 跟要虧 1.31bb。這手有兩張高牌，讓它棄牌對 JTs 很有幫助。',
          'ATs 對 JTs 還有踢腳優勢，但 HJ 拿 ATs 跟推仍多賺約 0.49bb，並不會被打掉。BTN 的 JTs 對 HJ 推比跟只多賺 0.006bb。換成 LJ 開池，推比跟少賺 0.025bb。換 CO 開池，推多賺 0.062bb。這三桌有從跟轉推的方向，差距本身都不大。'
        ],chart:figure('jack-ten',2,'KQo 跟 6.3bb 有利，跟 30bb 會虧。ATs 對兩種尺寸都能跟。')},
      {title:'再多一家平跟，阻擋效果要分人算',
        paragraphs:[
          'CO 開、BTN 平跟、SB 棄牌。BB 全下，CO 棄牌、BTN 跟注時，66 估計有 40.7% 勝率，A5s 只有 34.6%。但 66 推比自己補到 2.1bb 少賺約 0.13bb，A5s 推反而略高於跟。',
          '拿 A5s，CO 願意跟注全下的牌約少 16 組。CO 棄牌後，BTN 願意跟的也少約 12 組。拿 66，前者一組都擋不到，後者只少約四組。兩次的對手和條件不同，不能把兩個數字直接相加，但能看出一張 A 同時影響兩家的跟注。'
        ],range:grid('先看 CO 怎麼跟，再看 CO 棄牌後輪到 BTN 的範圍','66',{CO:'sq30-CO-BTN-BB-jam','CO 棄牌後的 BTN':'sq30-CO-BTN-BB-jam-F'}),chart:figure('deny-squeeze',2,'BTN 這一列只看 CO 已經棄牌的情況。CO 先跟後，BTN 則要考慮同時碰上兩家。')}
    ],
    rule:'比較兩手能不能推，先看誰會跟你打光、被跟時的勝率和能打掉哪些牌。再回到平跟和非全下 3bet，檢查有沒有更好的方法向較弱的牌拿價值。'
  },
  {
    id:'five-blocker',sources:'facing-four ace-depth deny-wheel',
    focus:'A5s',holding:'As5s',
    title:'A5s 的阻擋效應，放在 3bet、4bet 和跟注全下有什麼不同？',
    intro:'30bb，UTG 開到 2.1bb，CO 拿 A5s 每次平跟。再從 UTG 的角度看。CO 加到 6.3bb，後面三家都棄牌，UTG 拿 A5s 卻每次推 30bb。同一手牌，在兩個位置都擋到對手的 AA 和 AK。從這兩次決定的底池大小和可選動作，就能看出差別。',
    sections:[
      {title:'CO 平跟 2.1bb，有機會利用位置打翻後',
        paragraphs:[
          'CO 拿 A5s，跟注多賺約 0.05bb，加到 6.3bb 卻要虧約 0.03bb，推要虧約 0.11bb。跟注可以保留同花和低順的機會。選擇 3bet，還有 BTN、SB、BB 能再加注，UTG 也能推回來。',
          '同一桌 CO 的 ATo 卻有約一半加到 6.3bb，AQo 約三成。ATo 缺少同花潛力，跟注翻後容易中一對卻被踢腳壓住。當平跟沒有多少優勢，拿一張 A 來 3bet 的好處就比較明顯。'
        ],range:grid('UTG 開到 2.1bb，先找 CO 的 A5s、ATo，再看 UTG 遇到 3bet 的回應','A5s',{'CO 對開池':'d30-UTG-CO-2','UTG 對 6.3bb':'d30-UTG-CO-3'})},
      {title:'輪到 UTG，CO 已經投入 6.3bb，後面也沒有人了',
        paragraphs:[
          'CO 加到 6.3bb，後面三家都棄。底池已有 10.9bb，UTG 再推只要讓 CO 一家棄牌。UTG 拿 A5s 推比棄牌多賺約 0.32bb，比跟多賺約 0.04bb。ATo 推則比棄牌少賺 0.94bb。',
          '看 CO 會棄哪些牌。ATo 跟注全下虧 2.27bb，AQo 接近打平，AKo 跟多賺 6.45bb。UTG 推 A5s，能打掉像 ATo 這種原本領先自己的 Ax，手上的 A 也讓 CO 比較少拿到能跟的 AK。',
          '換成 HJ 開、BTN 加到 6.3bb，AQo 跟 HJ 推約多賺 3.30bb。對 UTG 只夠打平的牌，現在有更多跟的理由，包含 HJ 約有 4.87 組 88 推，UTG 這條線卻沒有 88。'
        ],range:grid('同樣加到 6.3bb，輪回來跟不跟 30bb 全下？','AQo',{'CO 對 UTG':'d30-UTG-CO-4jam','BTN 對 HJ':'d30-HJ-BTN-4jam'})},
      {title:'A4s 和 A5s 的全下頻率差 91%，只差在那張 5 嗎？',explains:['deny-wheel'],
        paragraphs:[
          '換 BTN 開池，BB 加到 8.2bb。A4s 約 5% 推，A5s 約 96% 推。兩手被跟時估計有 36.9% 和 37.6% 勝率，差不到 1%。',
          '先看 BB 拿 44 加到 8.2bb，遇到全下每次都跟注。BTN 拿 A4s，能把這些 44 從約 1.6 組減到 0.8 組。再看 BB 的 K5o，加到 8.2bb 後遇到全下每次都棄牌。BTN 拿 A5s，這些 K5o 就從 3.19 組減到 2.39 組。',
          '如果只看這兩手，A4s 擋掉跟注，A5s 擋掉棄牌，反而是 A4s 比較有利。回到整段範圍，和各自的平跟相比，A4s 推少賺 0.021bb，A5s 推多賺 0.007bb。兩手都接近打平，不需要為了超過 90% 的全下頻率差距，硬找一手牌來解釋。'
        ],range:grid('BB 加到 8.2bb，遇到 BTN 推 30bb，44 和 K5o 各怎麼回應？','44',{大盲:'d30-BTN-BB-4jam'},1),
          chart:figure('deny-wheel',2,'把相鄰的小同花 A 和 AJs 放在一起看。AJs 推的優勢比小同花 A 清楚得多。',2)},
      {title:'對手已經推了，還有多少阻擋的價值？',explains:['ace-depth'],
        paragraphs:[
          'BTN 開池，SB 直接推，BB 棄牌。20bb 拿 A5s 跟注需要約 42.9% 勝率，從原解回推約有 44.9%，跟多賺約 0.86bb。30bb 時需要約 45%，卻只剩約 43.8%，跟反而虧 0.72bb。',
          '還有一個容易記錯的地方。20bb 的 BTN 拿 A5s 約 83% 直接 open jam，平均只有約 0.7 組先開到 2bb。每次都跟注小盲全下的，是這 0.7 組。走到這一步，手上的 A 仍然擋到部分強牌，但已經不能靠讓對手棄牌獲利。'
        ],chart:figure('ace-depth',2,'到 30bb，要追上的勝率提高，A5s 能分回的比例卻降低。')}
    ],
    rule:'拿到阻擋牌，先看自己能不能讓對手棄牌、還有幾個人沒決定，以及放棄平跟會少賺多少。若只剩跟注或棄牌，改看扣掉自己底牌後的對手範圍和跟注價格。'
  }
]);
