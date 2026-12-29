import {unit,grid,figure} from './evidence.js';

export const blindRaises=unit('core-bvb-preflop',[
  {
    id:'core-bvb-same-price',sources:'blind-rare-six blind-rare-jack blind-rare-nines blind-last-king',
    title:'12 到 25bb，兩盲都加到 3bb 再被推，跟注範圍差在哪？',
    intro:'20bb，SB 直接開到 3bb，BB 全下。SB 拿 JTo 跟能多賺 0.20bb。下一手 SB 先補盲，BB 加到 3bb，SB 全下。現在換 BB 拿 JTo，同樣補 17bb，跟卻虧 0.80bb。兩次價格完全一樣，兩家用來推的 Ax 卻差很多。',
    sections:[
      {title:'先找哪一邊有更多 A2o 到 A9o',
        paragraphs:[
          'SB 開到 3bb，BB 拿 A4o 有約八成會推。你拿 JTo，雖然目前落後 A 高，J 和 T 卻都可能中一對就反超，對這手約有 45% 勝率。換成對手拿 AJo 或 ATo，一張牌中對還是輸踢腳，勝率只剩約 29%。',
          '扣掉 JTo，面對 SB 直接開池，BB 推的範圍裡約 41% 是 A2o 到 A9o，只有約 25% 是 ATo 到 AKo。換成 SB 補盲再推，弱 Axo 只剩約 1%，強的那一段卻有約 48%。',
          '跟注都要約 41.5% 勝率。JTo 只在第一桌夠跟。換到第二桌，JTs 有同花機會，KTo 點數更大，兩手倒是都能跟。'
        ],range:grid('20bb，跟注都要補 17bb，換成哪一方決定？','JTo',{'SB 開池被推':'d20-SB-BB-3jam','BB 隔離被推':'bc20-C-R3-RAI'})},
      {title:'先開池後被 3bet，留後手的尺寸要另外看',
        paragraphs:[
          '17bb，SB 開到 2.5bb，BB 推回來。SB 拿 77 到 TT，每一手跟注都能多賺接近 7bb 或更多。BB 改成加到 5.5bb，77 每次推，88 每次跟，99 一半推，TT 又每次推。',
          '把這四格放大。77 推比跟多賺約 0.07bb，88 跟比推多賺約 0.01bb，99 兩邊只差 0.001bb。先記這一段中對都能繼續，遇到小尺寸，平跟和推之間可以有彈性。'
        ],range:grid('17bb，SB 開到 2.5bb，BB 用兩種尺寸 3bet','99',{'對 5.5bb':'bc17-R2.5-R5.5','對全下':'bc17-R2.5-RAI'})},
      {title:'大盲準備 3bet，先算小盲反推時還要補多少',explains:['blind-rare-jack','blind-rare-six'],
        paragraphs:[
          '12bb，SB 開到 2bb，BB 拿 KJo 平跟、加到 4.5bb 和直接推，收益差距都不到 0.01bb。一旦選了 4.5bb，SB 再推，補 7.5bb 爭 25bb 只需要三成勝率，KJo 跟能多賺約 3.15bb。',
          '同樣面對 SB 開池，也有拿來再加卻準備棄牌的牌。20bb 的 T6o，面對 3bb 平跟略虧，偶爾加到 6.5bb，和棄牌一樣打平。直接推要虧約 0.32bb。'
        ],chart:figure('blind-rare-six',1,'從 17bb 到 25bb，BB 拿 T6o 偶爾能 3bet 再棄牌，直接推的 EV 卻低得多。')},
      {title:'30bb 的 KJo，補盲後能跟注全下，開到 3bb 卻要棄牌',explains:['blind-last-king'],
        paragraphs:[
          '另一組 30bb 的解，SB 拿 KJo 先補盲，遇到 BB 推，需要 47.5% 勝率。改成開到 3bb 再被推，跟注只需 44.3%。結果是補盲那桌剛好夠跟，開池那桌跟卻要虧 1.18bb。',
          'BB 對補盲直接推，約六成是 22 到 44，KJo 有兩張高牌。面對 3bb 推回來，小對子只占約 22%，還多了約 14% 的 AJo。KJo 碰到 AJo，勝率只剩約 26%。'
        ],chart:figure('blind-last-king',1,'先分 SB 補盲或直接開池，BB 的全下範圍就會少掉一大批小對子。')}
    ],
    rule:'盲戰已經投入一樣的籌碼，先分清楚是開池被推，還是隔離後被推。拿兩張高牌要跟，先找對手的小對子和弱 Ax，再扣掉那些自己中一對還是輸踢腳的組合。'
  },
  {
    id:'core-bvb-three-bet',sources:'core-bvb-open-aces core-bvb-open-deuce',
    title:'25 到 50bb，SB 直接開池，BB 把哪些全下改成平跟或 3bet？',
    intro:'固定 SB 開到 3.5bb。BB 在 30bb 拿 ATo 約八成推，35bb 剩四成，40bb 已經完全不推。A2o 比 ATo 弱，卻到 40bb 還保留三成多全下。把小對子和 AA 一起放進來，才看得出 BB 怎麼重新分配範圍。',
    sections:[
      {title:'BB 整體平跟的比例，從 30 到 50bb 都在五成三附近',
        paragraphs:[
          '30bb，BB 約 53% 平跟、5% 加到 9bb、6% 直接推。50bb，平跟仍約 53%，加到 9bb 卻增加到約 13%，全下幾乎消失。',
          '只看總量，像是原本全下的牌全都換成 3bet 到 9bb。拿 ATo 逐格看，30bb 約 84% 推，50bb 卻約四分之三平跟。55 在 30bb 約 87% 推，50bb 全部平跟。',
          'BB 已經有位置，跟注就能看到翻牌。ATo 還能壓制 SB 開池的一些弱 A，55 則有機會翻出暗三條。籌碼加深後，兩手都有理由保留這個選擇。'
        ],range:grid('固定 SB 開到 3.5bb，BB 的 ATo、55 和 A2o 分別去哪裡？','ATo',{'30bb':'c30-BB-SB','35bb':'br-c35-SB-R3.5','40bb':'br-c40-SB-R3.5','50bb':'c50-BB-SB'})},
      {title:'到了 50bb，反倒是 A2o 更常加到 9bb',explains:['core-bvb-open-deuce'],
        paragraphs:[
          'A2o 平跟和加到 9bb 都能賺約 0.57bb，約四分之三拿去加。這手一樣能擋 AA 和 AK，平跟中 A 之後卻幾乎沒有踢腳優勢。拿它加注，不太需要擔心打掉原本可以從中拿價值的弱 A。',
          'ATo 的平跟就能賺約 2.74bb。加到 9bb 和平跟的 EV 相同，但推已經少賺 0.30bb。對手棄牌時贏得一樣多，被跟時卻要跟更集中的強牌打更大的底池。'
        ],chart:figure('core-bvb-open-deuce',0,'A2o 的全下比 ATo 晚消失一點。40bb 的跟注、加到 9bb 和直接推都賺約 0.75bb。')},
      {title:'另一邊，AA 從慢打變成每次加到 9bb',explains:['core-bvb-open-aces'],
        paragraphs:[
          '25bb 和 30bb，BB 的 AA 每次都跟。30bb 跟到 3.5bb，底池 8bb，身後 26.5bb。翻後即使沒有再加注，仍有機會靠幾次下注打光。',
          '50bb 若只跟，同樣底池 8bb，身後卻有 46.5bb。加到 9bb 對手跟，底池先到 19bb，剩 41bb。這時 AA 加到 9bb 比平跟多賺約 0.42bb。',
          '可以向誰拿價值？SB 拿 KJo 開池，幾乎每次都會跟到 9bb，約有 5.47 組。你拿 AA，一組 KJo 都沒擋到。這手有機會在翻牌中頂對，繼續跟注。',
          '加深以後，BB 加到 9bb 的範圍更極化。一端是 AA 希望做大底池，另一端是 A2o 能擋住強牌。ATo、55 這些有平跟價值的牌則能留在中間。'
        ],chart:figure('core-bvb-open-aces',1,'固定 SB 開到 3.5bb，35 到 40bb 剛好是 AA 兩種打法接近打平的位置。')},
      {title:'3bet 以後被推，還要算最後一次跟注',
        paragraphs:[
          '先看 SB 面對 9bb 的反應。35bb 時，SB 拿 A9o 約有 74% 推，55 幾乎每次推。到了 50bb，A9o 一次都不直接推，55 也只推約 9%。',
          '拿 ATo 最想遇到哪些全下？扣掉手上的 A，35bb 還有約 7.22 組 A2o 到 A9o 會開池再推，40bb 減到 2.95 組，50bb 一組也沒有。你原本能靠踢腳領先的這批牌，已經離開對手的全下範圍。',
          '如果 SB 直接推回來，BB 拿 ATo 要不要跟？35bb 跟能多賺約 2.25bb，40bb 只多賺 0.06bb，50bb 跟反而要虧 0.96bb。',
          '同樣 9bb 的 3bet，後面可能要補 26bb、31bb 或 41bb。自己可以加注，不代表每一個深度都準備好跟對手打光。'
        ],range:grid('BB 加到 9bb，SB 的 A9o 還有幾成會推回來？','A9o',{'35bb':'br-c35-SB-R3.5-R9','40bb':'br-c40-SB-R3.5-R9','50bb':'d50-SB-BB-3'}),
        chart:figure('core-bvb-three-bet',4,'三個深度都先加到 9bb，再比較 ATo 跟注全下的收益。',1)}
    ],
    rule:'面對 SB 開池，BB 碼量越深，逐漸把中對和較好的 Axo 從全下移回平跟。加到 9bb 的範圍裡，一邊是想把底池造大的大對子，另一邊是能擋強牌、平跟又容易輸踢腳的弱 Axo。'
  },
  {
    id:'core-bvb-four-bet',sources:'core-bvb-open-fives blind-seventeen',
    title:'40 到 60bb，SB 開池被 3bet，哪些牌適合加到 17bb 再棄牌？',
    intro:'50bb，SB 開到 3.5bb，BB 加到 9bb。SB 的 A9o 有八成加到 17bb，A5s 卻一次都不選這個尺寸。兩手都有 A 可以擋強牌，接下來得比較的是兩件事。跟到 9bb 有多賺？加完遇到全下，還有沒有辦法繼續？',
    sections:[
      {title:'A9o 和 A5s 最初開池的組數很接近',
        paragraphs:[
          'SB 拿 A9o 約有 3.42 組開到 3.5bb，A5s 約 3.36 組。遇到 9bb 以後，A9o 平跟只賺 0.27bb，加到 17bb 也差不多，直接推只賺 0.14bb。',
          'A9o 加到 17bb 能讓對手一些有位置的牌棄牌。被跟時，自己有機會中頂對。若 BB 推回來，補 33bb 跟注要少賺約 1.49bb，剩下的碼量還可以棄。',
          'A5s 平跟卻能賺約 1.64bb，直接推也差不多。加到 17bb 只剩約 0.87bb。這手有機會做成小順子和最大同花，放棄便宜看翻牌的代價大得多。'
        ],range:grid('50bb，SB 開池遇到 9bb，對照 A9o 和 A5s','A9o',{'SB 對 9bb':'d50-SB-BB-3'})},
      {title:'看 BB 如何回應，才知道加到 17bb 能打掉什麼',
        paragraphs:[
          'BB 約 42% 棄牌、27% 跟注、31% 推。A2o、A3o、J9o 和 T8o 到這裡都棄牌。其中 J9o 和 T8o 雖然大多落後 A9o，看到翻牌後卻有機會中 J 或 T 反超。拿 KJo 面對 17bb，跟注比棄牌多賺 2.12bb。換成 BB 自己拿 A9o，平跟也還能多賺 0.43bb。',
          '所以不能期待 SB 只要加到 17bb，就能讓所有這類高張棄牌。遇到 BB 再推，SB 的 ATo 也差約 0.32bb 才夠跟，TT 卻可以多賺 11.5bb。兩手都能拿來加注，後面要走的路完全不同。'
        ],range:grid('BB 原本加到 9bb，遇到 17bb 後哪些牌只跟？','KJo',{'BB 對 17bb':'d50-SB-BB-4'})},
      {title:'55 為什麼願意加到 17bb，44 卻寧願自己推？',explains:['core-bvb-open-fives'],
        paragraphs:[
          '回到 SB。44 在 50bb 約兩成直接開池，55 只有 7%。遇到 9bb 以後，走到這裡的 44 每次推，55 約九成加到 17bb。',
          '44 推比加到 17bb 多賺 0.14bb。55 推和加到 17bb 卻差不到 0.01bb，而且選了 17bb 再被推，跟注能多賺 6.92bb。',
          '例如 BB 拿 A5o 加到 9bb，看到 SB 推就棄牌。但 SB 只加到 17bb，他反而每次都推。即使你拿走兩張 5，還有約 1.92 組 A5o 會這樣打。55 對上 A5o 約有 67.5% 勝率，這就是加到 17bb 可以多拿到的價值。',
          '換成 SB 的 A9o，遇到 BB 再推，就算知道對手可能有 A5o，對上他整個全下範圍還是得棄牌。'
        ],range:grid('SB 加到 17bb 以後被推，A9o、55 和 TT 的分界','55',{'SB 對全下':'bc50-R3.5-R9-R17-RAI'})},
      {title:'同樣加到 17bb，40bb 和 50bb 的 KJo 要分開',
        paragraphs:[
          '兩桌的 KJo 都只有約 0.12 組走到這裡。40bb 加到 17bb 以後被推，補 23bb 只需要約 28.4% 勝率，KJo 有約 30.2%。50bb 補 33bb 就要約 32.7%，KJo 約 31.6%，不夠跟了。',
          '再加深到 60bb、80bb，SB 原本能用的 4bet 尺寸變成 20bb、26bb。A9o 用這兩個尺寸加注，收益都和平跟接近，A5s 卻分別少賺 0.74bb 和 1.05bb。起初用平跟收益區分這兩手的方式，換尺寸仍有用。'
        ],chart:figure('core-bvb-four-bet',4,'先算普通 4bet 比平跟多賺多少，負值表示留在平跟更好。')}
    ],
    rule:'SB 被 3bet 想留後手再加，先把能跟下一次全下的價值牌找出來。再從平跟收益有限、能擋強牌、被推還能棄的牌裡挑 bluff。A9o 比 A5s 更適合這個角色。'
  },
  {
    id:'blind-last-queen',sources:'blind-last-jack blind-last-ten',
    title:'60bb，SB 推 AQo 可以打掉哪些牌？BB 的 AJo 和 T9s 要怎麼跟？',
    intro:'60bb，SB 開到 4bb，BB 加到 11bb。SB 拿 AQo 推到 60bb，被跟時估計只有約 35% 勝率，光看對手跟的那部分，平均少賺約 13.5bb。但把對手棄牌放回來，直接推卻能賺 4.71bb。',
    sections:[
      {title:'先算對手棄牌時，SB 會拿到多少',
        paragraphs:[
          '前面六家棄牌，兩盲已投入 4bb 和 11bb，加上前注，底池 16bb。SB 若推，對手棄牌，跟現在棄牌相比，完整拿到這 16bb。',
          'AQo 先擋住一些 AA、QQ、AK 和 AQ。按 BB 的跟注權重，未扣牌時約有 60.4 組跟注全下，扣掉 A♠️Q🔷 只剩約 45 組。',
          '被跟時確實很辛苦。只看 BB 願意跟的牌，AA、KK、AK 合計約 47%，原本被 AQo 壓制的 AJo、KQo 都棄牌。這個全下的收益很依賴直接拿到那 16bb。'
        ],chart:figure('blind-last-queen',1,'25bb 和 60bb 兩桌都扣掉相同的 AQo，再看 BB 還剩幾組跟注全下。')},
      {title:'AQo 全下能賺，還要跟其他尺寸比',
        paragraphs:[
          'SB 跟到 11bb 賺約 4.46bb，加到 20bb 賺 4.71bb，直接推也賺 4.71bb。加到 20bb 還能讓 BB 拿一批原本會棄給全下的牌繼續，兩個尺寸都可行。',
          '回到 25bb，SB 開到 3bb、BB 加到 8bb。這時 AQo 推比平跟多賺約 1.04bb，而且 BB 跟注全下的牌裡還有約 11% 是 AJo 或 KQo。短碼的 AQo 更能靠被較差的牌跟注拿價值。'
        ],range:grid('SB 面對 3bet，AQo、AKs 和 AA 會怎麼分配？','AQo',{'25bb':'bc25-R3-R8','60bb':'br-c60-SB-R4-R11'})},
      {title:'只加到 20bb，能讓 A5o 自己推進來',
        paragraphs:[
          'BB 面對 4bb，拿 A5o 約兩成加到 11bb。若 SB 直接推，這些 A5o 都會棄牌。換成 SB 只加到 20bb，BB 的 A5o 卻都會推。',
          '這個推可以打掉 SB 先加到 20bb 的 ATo 和 AJo，兩手都在踢腳上領先 A5o。換成 SB 拿 AQo，還有約 1.98 組會被自己壓制的 A5o 主動推進來。這時再補 40bb 跟注，對 BB 整個全下範圍能多賺約 5.99bb。'
        ],range:grid('SB 先加到 20bb，BB 的 A5o 會怎麼做？','A5o',{'BB 對 20bb':'br-c60-SB-R4-R11-R20'})},
      {title:'坐回 BB，對手不推 AA、KK、QQ，AJo 還是不夠跟',
        paragraphs:[
          '60bb，BB 要補 49bb 爭 121bb，需要約 40.5% 勝率。扣掉自己的 AJo，SB 推的牌裡光 AK 和 AQ 就占約 55%。即使沒有 AA、KK、QQ，AJo 仍很常輸踢腳。',
          'AJo 跟注約虧 0.50bb。換成 AJs 能多賺約 3.26bb，T9s 也能賺 1.24bb。T9s 對兩張大牌通常有兩張活牌，還有順子和同花的機會。',
          '所以 SB 推 AQo，確實會讓一部分更弱的 A 棄牌。也正因為 SB 有這麼多大 A，BB 選擇跟注時，某些看似小很多的同花連張反而更有利。'
        ],range:grid('60bb，BB 已經加到 11bb，面對 SB 全下還能跟什麼？','AJo',{'BB 對全下':'br-c60-SB-R4-R11-RAI'})},
      {title:'T9s 和 87s 都有兩張活牌，為什麼一手跟、一手棄？',
        paragraphs:[
          '只拿兩家手牌算，T9s 和 87s 對 SB 全下都約有 43% 勝率。但前面六個人都已經棄牌。他們更容易棄掉低張，牌堆裡不同點數的比例會跟著變。',
          '把六家的棄牌一起放進估算，T9s 還有約 42%，87s 只剩約 40.5%。原解的 87s 跟注虧 0.15bb，98s 則只差約 0.03bb。這幾手接近邊界，公開的加權組數和抽樣估計不一定能重現每個小數。'
        ],chart:figure('blind-last-ten',0,'最後用原解的跟注 EV 檢查。T9s 明顯夠跟，98s 最接近打平。')}
    ],
    rule:'看到一手全下被跟時落後，先算它能直接拿走多大的底池、擋掉多少跟注。輪到自己要跟，若對手的全下集中在 AK 和 AQ，比較會輸踢腳的大 A 和仍有兩張活牌的同花連張。'
  },
  {
    id:'core-bvb-open-wheel',sources:'blind-ace-queen blind-rare-forty-three',
    title:'80 到 100bb，SB 4bet 後會發生什麼？從 A5s 看到 AA',
    intro:'SB 開到 4bb，BB 加到 12bb。80bb 很少有 SB 直接推，100bb 反而多了 A4s、A5s。這些牌值得照著推嗎？先算一下，從一開始棄牌到 SB，真正拿這兩手推的組合還剩多少。',
    sections:[
      {title:'面對 12bb，絕大部分加注都留後手',
        paragraphs:[
          '100bb，SB 面對 12bb 約一半棄牌、三分之一平跟，約 15% 加到 27bb，只有約 0.85% 全下。這些比例只看 SB 原本開到 4bb 又遇到 3bet 的牌。',
          '把翻前每一步的頻率乘回原本的組數，AKo 直接推約 0.77 組，A4s 和 A5s 各自連 0.2 組都不到。A5s 已經開到 4bb 的部分，有約 12% 選擇推，其他都跟。',
          'A5s 推比跟少賺約 0.006bb。它有一張 A 能擋 AA 和 AK，也保留同花、順子的勝率。這解釋了它有資格偶爾推，但看到更深的解多出這一小格，沒有必要把 A5s 都改成全下。'
        ],range:grid('SB 開到 4bb，BB 加到 12bb，先找 A4s、A5s 和 AKo','A5s',{'80bb':'d80-SB-BB-3','100bb':'br-c100-SB-R4-R12'})},
      {title:'最常見的 4bet 到 27bb，哪些牌希望 BB 再推？',
        paragraphs:[
          'SB 拿 AA，加到 27bb 比直接推多賺約 4.86bb。AKs 也多賺約 0.64bb。AKo 兩種打法則都賺約 10.87bb。',
          '換到 BB，面對 27bb，AA 每次都平跟。跟完底池 55bb，後手 73bb，兩次下注就有機會打光。BB 直接推 100bb，反而比跟注少賺約 5.06bb。',
          'BB 拿 AA 平跟會多留下哪些牌？扣掉兩張 A，SB 還有約 1.59 組 AJo 和 AQo 會加到 27bb，遇到全下卻都棄牌。假如翻牌是 Q 高或 J 高，對手有機會拿頂對繼續下注。',
          '換成 BB 拿 AKo，每次都推。自己手上的 A 和 K 各讓 AA、KK 少一半。SB 棄牌，你直接拿到眼前的 40bb。被跟時能看完五張公共牌，對上 SB 的跟注範圍估計還有約 41.5% 勝率。兩種情況合計，原解推能賺約 19.09bb，平跟能賺約 18.86bb。'
        ],range:grid('100bb，面對 27bb，BB 的 AA、AKs 和 AKo 如何分配？','AA',{'BB 對 27bb':'br-c100-SB-R4-R12-R27'})},
      {title:'AQo 在 100bb 有更高的勝率，卻只能棄牌',explains:['blind-ace-queen'],
        paragraphs:[
          '80bb，SB 加到 26bb 再被推，要約 33.5% 勝率，AQo 約有 35.5%。100bb，SB 加到 27bb，被推要約 36.3%，AQo 雖然提高到約 35.7%，還是不夠。',
          '所以 80bb 跟注能多賺約 3.11bb，100bb 卻要虧 1.30bb。加到 27bb 並沒有讓自己一定得打光。這手牌在上一輪跟到 12bb 跟再加到 27bb 也都賺約 3.61bb。'
        ],chart:figure('blind-ace-queen',0,'每個深度先看要多少勝率，接著看 AQo 對全下實際有多少。')},
      {title:'最後跟注很賺，不能倒推前面應該再加一次',
        paragraphs:[
          '100bb 的 BB 遇到 27bb 還有一個很少選的尺寸，可以加到 43bb。AKs 只有約 0.02 組走到這裡。真的加到 43bb 再被推，最後補 57bb 跟注比棄牌多賺約 30.86bb。',
          '回到面對 27bb 的決定，AKs 加到 43bb 比平跟還少賺 0.031bb。因為 SB 可能棄牌、平跟，也可能全下。只挑最後遇到全下的那一段來看，漏掉了其他回應，也漏掉 BB 已經多投入的籌碼。'
        ],chart:figure('blind-rare-forty-three',1,'從 BB 面對 27bb 的同一個決定，比較直接推和加到 43bb 相對於平跟的收益。')}
    ],
    rule:'深碼連續再加，把每一輪可以選的動作分開比較。先用 AA 看平跟能留下哪些牌，再看 AKo 願不願意打光。像 AQo 這種能 4bet 的牌，到了最後一輪仍要重新計算跟注。'
  },
  {
    id:'blind-bounty',sources:'blind-pressure bounty-blinds',
    focus:'AQo',holding:'AsQd',replayFrom:'d30-SB-BB-3jam',
    title:'從 Chip EV 盲戰走到泡沫和 PKO，先看打光後誰能淘汰誰',
    intro:'盲戰只有一個對手，最適合觀察打光後的風險。先比較對稱 30bb 的 Chip EV 和泡沫期，接著把兩盲換成 36bb 和 34bb，在剩 25% 的一般賽和 PKO 各走一次。重點是分開看誰願意主動做大底池，誰願意跟到全下。',
    sections:[
      {title:'對稱 30bb，泡沫期的 AQo 開池以前先想好被推怎麼辦',
        paragraphs:[
          '先看 Chip EV。SB 的 AQo 約三成開到 3.5bb，BB 面對這個尺寸約 6.4% 會直接推。輪回 SB，拿 AQo 每次都跟，跟注比棄牌多賺約 11.29bb。',
          '到了泡沫期，SB 的 AQo 超過九成都補盲。偶爾開到 3.5bb，BB 約 6% 加到 8bb，不到 1% 直接推。這個全下裡還是有小對子，光 22 就有約 3.2 組。',
          'AQo 遇到 8bb 可以跟，跟完翻後還有 22bb。遇到 30bb 直接推，估計約有 51% 的攤牌勝率，已經超過只算籌碼的 43.4% 門檻。算進被淘汰的代價，AQo 跟注卻比棄牌低約 0.70 獎金 EV。',
          '換 TT 對同一段全下有約 73% 勝率，已經可以跟。這些小對子跟 AQo 還能打得有來有往，卻很難反超 TT。'
        ],range:grid('SB 開到 3.5bb，泡沫期的 AQo 還能跟到哪裡？','AQo',{'Chip EV 對全下':'d30-SB-BB-3jam','泡沫期對全下':'bi15-R3.5-R30','泡沫期對 8bb':'bi15-R3.5-R8'},1)},
      {title:'剩 25%，SB 36bb，BB 34bb，換成 PKO',
        paragraphs:[
          '千人賽剩 250 人，兩盲只差 2bb。打光以後 SB 輸了還有 2bb，贏了卻能淘汰 BB 拿賞金。BB 就算贏了，也拿不到 SB 的賞金。',
          '先比較同桌碼量一致的兩個解。一般 ICM，SB 約兩成開到 3bb、六成四補盲。PKO 約四成一開池、四成三補盲。總入池率都在八成四上下，差別主要在主動開池的比例。',
          '55 和 66 特別明顯。一般賽兩手都超過九成補盲，PKO 卻分別有約 62% 和 54% 主動開池。這兩場的其他桌碼量也有差異，因此不能把所有變化都歸給賞金。'
        ],range:grid('固定 SB 36bb、BB 34bb，從小對子看開池和補盲','55',{'一般賽':'i25a-SB',PKO:'p25-SB'})},
      {title:'22 還是幾乎都補，遇到隔離加注才開始推',
        paragraphs:[
          'BB 加到 3.25bb，一般賽的 22 選擇平跟，PKO 幾乎每次推到有效 34bb。留意 BB 面對這個全下，跟注比例從約 18% 增加到 23%。SB 並沒有因此更容易讓對手棄牌。',
          '一般賽的 BB 拿 55 和 ATo 幾乎都棄牌。換成 PKO，約有 1.2 組 55、10.1 組 ATo 會先加到 3.25bb 再跟注全下。拿 22 對上 55，勝率只有約 18%，對上 ATo 卻有約 52%。',
          '把 PKO 的跟注範圍分成兩類。較大的對子約 55 組，兩張高牌約 71 組。兩類一起算，22 被跟時約有 37% 的攤牌勝率。即使被跟時整體落後，SB 贏下底池還能拿到 BB 的賞金。判斷這個全下，要把這部分收益也算進來。'
        ],range:grid('BB 隔離到 3.25bb，再面對 SB 推到有效 34bb','55',{'一般賽':'bi25a-C-R3.25-R34',PKO:'bp25-C-R3.25-R34'})},
      {title:'BB 比對手短，拿強牌也未必要推',
        paragraphs:[
          'PKO 那桌 SB 開到 3bb，BB 拿 TT。加到 7.5bb 比平跟好，直接推反而比跟注差。看對手會拿哪些牌繼續，KJo 面對 7.5bb 還有約九組會跟，面對 34bb 就全部棄牌。',
          '所以 BB 想從較弱的牌拿價值，留後手的 3bet 就很有用。反過來拿 22、66，平跟和推的收益都很接近。比較兩場的策略，使用各自的 EV 排序，不把賽事獎金的單位換成 bb 直接相減。'
        ],chart:figure('bounty-blinds',3,'剩 25% 的 PKO，BB 加到 7.5bb 可以留下更多 KJo，99 對兩個尺寸都願意跟。')}
    ],
    rule:'盲戰換計分方式，先分清楚打光輸了誰會出局、贏了誰能拿賞金。再比較對手願意拿哪些小對子和高張跟注全下。整體入池率差不多，也可能看到開池、補盲和補完再推的比例大幅改變。'
  }
]);
