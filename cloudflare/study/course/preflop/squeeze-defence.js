import {unit,grid,figure} from './evidence.js';

export const squeezeDefence=unit('core-squeeze',[
  {
    id:'third-conditions-eight',sources:'third-conditions-fours third-conditions-flat-jack third-conditions-nine-open',
    title:'20bb 遇到 squeeze 全下，原本開池的人和平跟的人，誰比較能跟？',
    intro:'CO 開到 2bb，BTN 平跟，小盲推 20bb，大盲棄牌。CO 拿 A♠️8♠️ 跟注少賺約 0.09bb。CO 一棄，現在輪到 BTN 拿 A8s，跟注卻多賺約 0.63bb。兩個人明明都已經放了 2bb，還要補的也都是 18bb。',
    focus:'A8s',holding:'As8s',
    sections:[
      {title:'BTN 多放的 2bb，CO 一定拿得到嗎？',paragraphs:[
        '先看 BTN 沒入池的情況。小盲推、大盲棄，CO 補 18bb 爭 42bb，打平需要 42.9% equity。這次 A8s 跟注能多賺約 0.49bb。',
        'BTN 已經平跟，輪回 CO，桌上多了 2bb。CO 跟，BTN 棄，最後是 44bb。CO 只需約 40.9% equity，看起來更便宜。可是 BTN 也跟，CO 就要同時對付兩家，最後要能分到 62bb 的 29% 左右。',
        '換成 CO 棄牌後的 BTN，這次就真的只要面對小盲，補 18bb 爭 44bb。兩個人跟注的成本相同，只有 BTN 能確定跟完就和小盲單挑。'
      ],range:grid('同一手 A8s，誰還能在你跟注後加入？','A8s',{'CO 對小盲':'d20-CO-SB-3jam','CO 後面還有 BTN':'sq20-CO-BTN-SB-jam','CO 棄牌後的 BTN':'sq20-CO-BTN-SB-jam-F'},1),
        chart:figure('third-conditions-eight',4,'中間這一列把 BTN 可能跟注的情況也算進去了。',2)},
      {title:'BTN 只平跟，最強的牌應該已經不多了吧？',paragraphs:[
        '看 BTN 第一次面對 CO 開池。你拿一張 A，對方還有三組 AA、六組 KK。這九組在這桌全部平跟。QQ 反而只有 16% 平跟，JJ 則全部先推。你擔心 BTN 跟進來，先看範圍最頂端的兩手牌。',
        '小盲自己也會調整。沒人平跟時，小盲約 17% 推，KQo 十二組全推，KJo 也有約 8.88 組。BTN 已平跟，小盲只推約 14%，KQo 和 KJo 都消失了。少了 A8s 有將近六成 equity 的對局，即使只看小盲那一邊，跟注條件也變差。'
      ],range:grid('BTN 面對 CO 的 2bb，從 AA 往下看，哪些對子會留到第二輪？','KK',{'BTN 第一次決定':'d20-CO-BTN-2'}),
        chart:figure('third-conditions-eight',3,'這裡先只算 A8s 對小盲全下範圍的單挑 equity。額外那位平跟者也改變了小盲的選牌。',1)},
      {title:'輪到 BTN 拿 44，對手不推更小的對子，為什麼還能跟？',paragraphs:[
        '先分清楚自己有多常走到這一步。BTN 拿 44 面對 CO 開池約 87% 自己先推，平跟只剩約 0.78 組。拿 55 還有約 1.32 組留下，拿 66 就每次先推。所以最後的跟注範圍找不到 66，不代表它太弱。',
        '小盲拿 33 會平跟，44 只有約兩成推，55、66 則全推。BTN 的 44 已經遇不到更小的口袋對，卻還有很多對上兩張高牌、攤牌能小幅領先的機會。確定單挑只需約 41% equity，對完整範圍跟注仍多賺 0.22bb。',
        '回到 CO，拿 44 要顧慮 BTN 再跟，跟小盲就少賺約 0.69bb。換成 55，跟注反而多賺約 0.08bb。這個差距有多少來自能贏過 44？',
        '小盲只推約 1.23 組 44，更值得看的是他的 55。自己拿 44，對方有六組 55 能壓制你。自己拿 55，對方只剩一組，還能跟他平分底池。先單看小盲整段全下範圍，44 約有 41.7% equity，55 約有 43.6%。兩手都還要考慮 BTN 可能再跟。'
      ],range:grid('BTN 先平跟 CO，輪到小盲。比較 44 和 55 的全下頻率。','44',{'小盲回應':'sq20-CO-BTN-SB'},2),
        chart:figure('third-conditions-fours',1,'CO 的邊界落在 44 和 55 之間。BTN 在 CO 棄牌以後，兩手都夠跟。',1)},
      {title:'換成大盲推，最後決定的 CO 也有不能跟的牌',paragraphs:[
        'UTG+1 開池，CO 平跟，大盲推，UTG+1 棄牌。現在 CO 最後決定，拿 A9s 跟注仍然少賺約 0.89bb。改成 CO 開、BTN 跟、大盲推，CO 要先決定，拿 A9s 卻能多賺約 0.39bb。',
        '看大盲的全下範圍，前一桌約 9%，後一桌約 14%。固定你拿 A9s，大盲對前一桌完全不推 A5o，對後一桌卻有九組 A5o 會推。這次對手選牌的差別，足以改變先後順序給你的優勢。'
      ],range:grid('換開池和平跟的位置，看大盲會不會拿 A5o 推','A5o',{'UTG+1 開，CO 跟':'sq20-UTG+1-CO-BB','CO 開，BTN 跟':'sq20-CO-BTN-BB'},1),
        chart:figure('third-conditions-nine-open',4,'每桌先看開池者，再看他棄牌後的平跟者。前一桌兩家都棄，後一桌兩家都能跟。',1)},
      {title:'最後分清楚，比較常跟和留下比較多組是兩件事',explains:['third-conditions-flat-jack'],paragraphs:[
        '回到 UTG+1 開、CO 跟的牌局。大盲推、UTG+1 棄。CO 拿 AJo 約 33% 跟，66 約 40% 跟。兩手跟和棄的 EV 都幾乎一樣。',
        'CO 原本留下約 8.18 組 AJo 和 5.36 組 66，乘回跟注頻率，結果反而是 AJo 約 2.66 組，比 66 的 2.17 組多。想知道平跟的人最後會拿什麼牌跟注全下，先看有多少組願意跟第一輪，才會知道第二輪常遇到什麼。'
      ],chart:figure('third-conditions-flat-jack',3,'77 和 88 遇到全下都每次跟，但 88 大多第一輪就先推了。',1)},
    ],
    rule:'看到 squeeze，先確認對方是對哪兩個位置推，再看平跟的人留了哪些強牌。開池者先決定，要顧慮身後再跟。輪到最後一家，先前的平跟範圍才是現在能拿來跟注全下的全部。'
  },
  {
    id:'squeeze-return-king-eight',sources:'core-field-squeeze-back squeeze-return-queen-jack squeeze-return-ace-eight squeeze-return-king-nine squeeze-return-ace-five squeeze-return-five-folds',
    focus:'A8o',holding:'As8d',
    title:'20bb，BTN 開、小盲跟、大盲擠到 6bb，哪一家該推回去？',
    intro:'BTN 開到 2bb，小盲平跟，大盲加到 6bb。BTN 拿 A8o 每次跟，BTN 棄牌之後換成小盲拿 A8o，卻每次推回 20bb。兩家都先放了 2bb，差在這次推回去，還有幾個人能跟。',
    sections:[
      {title:'先看大盲加到 6bb 的牌有多特別',
        paragraphs:[
          '大盲面對 BTN 開池、小盲平跟，約 60% 跟注、22% 直接推，只有約 2% 加到 6bb。把這段範圍打開來，先看 AA、KK，再看旁邊的 AK。',
          'AA 全部加到 6bb，KK 只有約 29%，QQ 甚至不到 1%。AKs 約八成加到 6bb，AKo 卻完全沒有。這個尺寸保留了不少想引誘再加注的強牌。',
          '再看其他區域，QTs 有約 59% 加到 6bb，J5o 也有約 9%。既有大對子，也有較弱的同花牌和少量不同花牌。這讓原先開池的 BTN 很難用單一牌力門檻決定要不要推。'
        ],range:grid('大盲的 6bb 擠壓與 20bb 全下','AKs',{大盲:'sq20-BTN-SB-BB'})},
      {title:'第一個回應的人，先保留便宜看翻牌的機會',
        paragraphs:[
          'BTN 再補 4bb，至少能爭取 15bb 的底池。若小盲棄牌，翻後有位置，還有 14bb 後手。A8o 跟注能多賺約 0.28bb，直接推只多賺約 0.08bb。',
          'K8s 跟注也能勉強多賺 0.026bb，推卻少賺 0.705bb。先假設小盲棄牌。大盲確實會拿 QTs、JTo 這些較弱的牌跟注全下，K8s 對這兩手約有 56.6% equity。但它們合計只有約 4.22 組。手上的 K 可以擋掉部分 KK、AKs，大盲的六組 AA 卻都還在。把大盲願意跟的牌都算進去，K8s 的 equity 只剩約 36.6%。',
          '往下看到 K7s，再往上看 K9s、KTs，跟注相對棄牌依序約為 −0.004bb、+0.17bb、+0.81bb。K8s 跟得下來，不需要因此再多推一段同花 K。'
        ],range:grid('大盲加到 6bb，BTN 與 BTN 棄牌後的小盲','A8o',{BTN:'sq20-BTN-SB-BB-raise',小盲:'sq20-BTN-SB-BB-raise-F'})},
      {title:'小盲推 A8o，哪些牌願意跟？',
        paragraphs:[
          '如果 BTN 棄牌，輪到小盲。這時只要補 4bb 也能看翻牌，但翻後要先行動。改成推 20bb，大盲的 J5o、J7o、T6o 都會棄牌，A8o 直接拿下 11bb，裡面還有 BTN 留下的 2bb。',
          '大盲也會拿較弱的 QTs 和 JTo 跟注，兩手合計約 4.22 組，A8o 對它們約有 54.4% 勝率。可是扣掉小盲手上的 A 和 8，大盲還有三組 AA 和約 2.42 組 AKs。對整個跟注範圍，A8o 只剩約 36.7% 勝率。光靠被跟時分回的底池，還不夠抵這次多放的 18bb。連同讓對手棄牌的收益一起看，原解推比跟多賺約 0.195bb。',
          '再往下看 A7o、A6o，兩手推和跟的 EV 差都不到 0.01bb。A8o 的打法不能直接套到所有不同花 Ax。',
          '反過來看，如果 BTN 面對 6bb 直接推，小盲拿 A8o 就得棄牌。跟注比棄牌少賺 3.26bb，現在打不掉 BTN，還得讓大盲挑牌跟進來。另有一種容易搞混的情況。大盲一開始就推 20bb，BTN 跟，這時小盲拿 QJs 補 18bb 爭 61bb，跟注比棄牌多賺 1.53bb。大盲直接推和先加到 6bb，強牌占比差很多。'
        ],range:grid('BTN 棄牌，小盲推回 20bb，從 J5o 對照到 JTo','JTo',{'大盲對小盲全下':'course-sq20-sb-return-bb'},2),
        chart:figure('core-field-squeeze-back',3,'BTN 已棄牌，固定小盲先平跟、再面對 6bb。這三手 A 都有相同的高牌阻擋。')},
      {title:'從 20bb 到 50bb，A8o 和 A8s 逐漸分開',
        paragraphs:[
          '20bb 小盲先平跟，遇到大盲擠壓、BTN 棄牌後約 15.5% 反推。30bb 仍約 15.7%。但小盲最初平跟的範圍從約 4.7% 擴大到 9.6%。這兩個相近的反推率，分母已經很不一樣。',
          '30bb，大盲加到 8.1bb。小盲 A8o 平跟和推都略低於棄牌，A8s 跟注卻賺約 1.31bb，反推賺約 1.43bb。A8o 在解裡仍然有約 59% 推，三個選項只差 0.018bb，細部比例可能受收斂誤差影響。',
          '50bb 時 BTN 開到 2.3bb，大盲擠到 10.3bb，BTN 棄牌。小盲的 A8o 平跟比棄牌少賺 1.43bb，A8s 平跟卻多賺 0.30bb。翻後沒位置，又要再付 8bb，能不能靠同花聽牌繼續，就特別重要。'
        ],range:grid('BTN 已棄牌，面對大盲擠壓的小盲','A8o',{'20bb':'sq20-BTN-SB-BB-raise-F','30bb':'sq30-BTN-SB-BB-raise-F','50bb':'sq50-BTN-SB-BB-raise-F'})}
    ],
    rule:'兩家都放了 2bb，先回應的人得把另一個可能跟進的對手算進去。最後回應的人，可以確定單挑，也要比較平跟後的位置。再把原先平跟的範圍放回分母，才知道反推用的是哪群牌。'
  },
  {
    id:'squeeze-return-kings',sources:'squeeze-return-nine-eight squeeze-return-eights squeeze-return-pair-price',
    title:'20bb 大盲做完擠壓，小盲跟注之後，連 KK 都能棄？',
    intro:'BTN 開到 2bb、小盲跟，大盲拿 KK 加到 6bb，BTN 推 20bb。小盲棄牌，大盲當然跟。小盲也跟注全下，原解卻要大盲棄掉 KK。這種看起來很奇怪的結果，先查小盲是哪一步把範圍縮到只剩強牌。',
    sections:[
      {title:'把小盲可能採取的兩條路分開',
        paragraphs:[
          '面對 BTN 開池，小盲只有約 4.7% 平跟。他拿 AA 卻有約 48% 選擇平跟。六組 AA 乘上這個比例，已經有約 2.88 組留在裡面。',
          '大盲擠到 6bb，BTN 若先棄牌，小盲還能拿 A8o 主動推，也有 QJs、KTs 之類的同花牌可以考慮跟。換成 BTN 已經推完，小盲只能決定要不要跟到 20bb。',
          '這次小盲的 A8o、QJs、KTs 都不跟，最後跟注的只有 AA。原本可以主動推的牌，並沒有一起出現在跟注全下的範圍。'
        ],range:grid('BTN 已經先推，小盲還能跟注哪些牌？','AA',{'先平跟 2bb':'d20-BTN-SB-2','面對 20bb':'pair-sq20-BTN-SB-BB-raise-SB-RAI'})},
      {title:'大盲拿 KK，兩個 K 都擋不到 AA',
        paragraphs:[
          '大盲拿 KK，小盲原先平跟的 AA 仍有 2.88 組。換成大盲拿 AKs，就少一半。大盲自己拿 AA 時，對手只剩一組同點數的對子能發到，乘上平跟比例後剩約 0.48 組。',
          '要分清楚兩件事。手上有 A，會讓小盲能跟注的次數變少。可是看到他跟了，2.88 組也好、0.48 組也好，裡面還是只有 AA。除非小盲會拿其他牌跟，這時拿 AKs 仍然一定會遇到 AA。'
        ],chart:figure('squeeze-return-kings',3,'只看小盲的 AA。根據大盲的兩張底牌，先移除拿不到的組合，再乘上行動頻率。')},
      {title:'打平所需的 equity 少了將近 10%，還是不夠',
        paragraphs:[
          '小盲棄牌，大盲再跟 14bb，最後底池 43bb，約要 32.6% equity。KK 對 BTN 單挑約有 72%。小盲跟注，底池變成 61bb，門檻降低到約 23%，KK 的 equity 卻只剩 18%。',
          '大盲跟注的 EV 從 +16.94bb 降到 −2.97bb。這次小盲的跟注讓對手的牌力改變太多，價格的改善完全補不回來。',
          '對照大盲的 98s。小盲棄牌時，已經放了 6bb 的大盲拿 98s 再跟仍有約 +1.17bb。小盲也跟時就剩 −1.88bb。影響的不只大對子。'
        ],range:grid('BTN 推 20bb，輪回已經擠到 6bb 的大盲','KK',{'小盲棄牌':'duo-sq20-BB-btn','小盲跟注':'duo-sq20-BB-both'})},
      {title:'換成小盲主動推，BTN 的 88 反而比 77 更想棄牌',
        paragraphs:[
          '大盲擠到 6bb，這次 BTN 先跟，小盲推，大盲也跟。輪回 BTN，77 跟注多賺 0.492bb，88 卻少賺 0.127bb。小盲現在有 AA，還會拿 A8o 推。',
          '以小盲的 A8o 來算。12 組裡約 20.5% 先平跟，再拿其中約 95% 推回去，合計約 2.33 組。BTN 拿 88 就擋掉一半。按三家行動頻率加權，先不計前五家的棄牌資訊，估計小盲拿 AA 的比例就從 BTN 拿 77 時約 35%，提高到 BTN 拿 88 時約 42%。',
          '分開看，小盲拿 A8o 時，88 平均能分到約 31.6%，77 約 31.3%。小盲拿其他牌時，88 約 22.9%，77 約 22.6%。兩種情況都是 88 稍微好一點。但 88 比較少遇到 A8o，全算進來反而是 77 跟注更賺。',
          '沿著對角線往下看 55。大盲棄牌，BTN 跟注全下約賺 2.57bb。大盲跟，BTN 再跟卻虧 0.09bb。兩次補的都是 14bb，第二次底池雖然多了 14bb，卻得同時贏過兩家。'
        ],range:grid('BTN 跟到 6bb，小盲主動推。比較大盲棄牌與跟注後，BTN 怎麼打。','88',{'大盲棄牌':'duo-sq20-BTN-F','大盲跟注':'duo-sq20-BTN-C'})},
      {title:'這個例外能帶去哪裡？',
        paragraphs:[
          '固定 20bb，BTN 先推、小盲棄牌，大盲整體約八成會跟注全下。小盲也跟，只剩約兩成。換成 BTN 先跟到 6bb、小盲主動推，大盲反而約三分之二會跟。',
          '實戰如果看到對手平跟後也常拿 JJ、QQ、AK 跟別人的全下，這一桌的 KK 就不能直接照搬。該帶走的是先查小盲用什麼牌「先平跟、再跟注全下」，以及「先平跟、再主動推」各有多少強牌。'
        ],chart:figure('squeeze-return-kings',1,'同一個小盲，跟注全下跟主動推有不同的選牌理由。')}
    ],
    rule:'多人池準備棄掉大對子之前，必須找到具體證據。先平跟的範圍保留了哪幾手強牌？再跟注全下時，哪些較弱牌已經不在？兩件事都確認後，才值得把這種例外用到實戰。'
  },
  {
    id:'squeeze-third-fives',sources:'squeeze-return-nines squeeze-return-fives @squeeze-third-nines',
    title:'30bb，CO 多跟一次，BTN 的 55 和 ATo 為什麼反向調整？',
    intro:'Single Size 的 30bb。CO 開到 2bb，BTN 平跟，小盲擠到 7.5bb，大盲棄牌。如果 CO 跟，BTN 的 55 從幾乎每次棄牌變成約 86% 跟注。反過來，原本可以推的 ATo 卻每次都棄牌。先把這兩手靠什麼贏錢分開看。',
    sections:[
      {title:'同樣補 5.5bb，55 多得到什麼？',
        paragraphs:[
          'CO 棄牌，BTN 跟完底池 19bb。CO 跟注，底池變成 24.5bb。跟注成本占最後底池的比例從約 29% 降到 22%。',
          '55 對一家的跟注 EV 是 −0.14bb，對兩家變成 +0.21bb。兩家都在，當然更容易碰到大對子。根據三家的組合，估計至少一家拿了比 55 大的對子約 55%。',
          '但 BTN 有位置，跟完確定能看翻牌。起手就領先兩家只是其中一種贏法。中暗三條時，原先擔心的大對子，反而是最有機會繼續跟注的牌。改推就完全不同。要再投入 28bb，還得讓兩家都棄牌才能直接贏，推比棄牌少賺 4.26bb。'
        ],range:grid('BTN 已跟過 2bb，小盲擠到 7.5bb，CO 怎麼回應？','55',{'CO 棄牌':'cold-7979-sq-BTN','CO 跟注':'pair-cold-7979-sq-CO-BTN-C'})},
      {title:'三人底池更划算，因為比較容易中暗三條嗎？',
        paragraphs:[
          '扣掉對手可能拿走的牌，單挑時翻牌至少一張 5 的機率約 12.1%，三人約 12.3%。差距很小。比較大的變化，是中暗三條時需要從對手身上再贏多少。',
          '先用一個簡單的估算，只在翻牌中 5 時贏、其他時候放棄。要回收這次的 5.5bb，單挑需要對面平均再投入約 26.3bb，已經超過剩下的 22.5bb。三人底池則需要兩家合計再投入約 20.4bb。',
          '這個算法沒有計入沒中也能贏、中暗三條仍可能輸的情況。它能說明跟注後的籌碼夠不夠，最後仍然要看原解包含所有翻後行動的 EV。'
        ],chart:figure('squeeze-third-fives',5,'中暗三條時還得贏多少，算的是對手額外投入的籌碼合計。',1)},
      {title:'ATo 能打贏小盲的一部分牌，怎麼反而不跟？',
        paragraphs:[
          'CO 棄牌，BTN 拿 ATo 跟注賺約 0.42bb，推賺約 0.43bb。多了 CO 平跟，兩個動作分別變成 −0.33bb、−1.23bb。',
          '看小盲和 CO 的範圍。小盲拿 AJo 大部分時間直接推，只有約 4% 擠到 7.5bb。CO 拿 KJs 面對這個尺寸，約 87% 跟注。單挑時 ATo 對 AJo 只有約 27% equity，對 KJs 則有約 56%。多一個人時，贏過其中一手仍然可能整個底池都拿不到。中 A 或 T 以後，牌力也不像中暗三條那樣能放心打光。',
          '更重要的是，原本推只要打掉小盲，現在 CO 也有機會跟。ATo 這次平跟和反推的收益一起降低，原本拿來施壓的不同花 A 就得收緊。'
        ],chart:figure('squeeze-third-ace-ten',1,'比較相同的 ATo。多一個人已經跟到 7.5bb，全下的收益降幅比跟注更大。'),
        range:grid('先看小盲用哪些牌擠到 7.5bb，再看 CO 會用哪些牌跟。','KJs',{'小盲擠壓':'cold-7979-sq-SB','CO 面對 7.5bb':'cold-7979-sq-CO'},1)},
      {title:'換成同花，或把踢腳提高一點',
        paragraphs:[
          'CO 已經跟到 7.5bb，BTN 的 ATo 從近八成推變為每次棄牌，AJo 還有約 35% 推，ATs 也有約 44% 推。AJo 能壓制更多 Ax，ATs 則多了同花的贏法。再往上看 AJs，四組裡約 82.91% 會平跟 CO 的開池，走到這裡再拿 95.47% 推。兩個比例乘起來，約 3.17 組。要評估小盲跟注會遇到多少 AJs，前面平跟那次也得算進去。',
          '小對子也有分界。這時 33 跟注只多賺約 0.03bb，44 少賺約 0.07bb，55、66 分別多賺約 0.21bb、0.72bb。先記住 55、66 這一段跟注比較穩定，才不會因為價格很好，就把所有小對子都當成一樣。'
        ],range:grid('BTN 第一次已平跟，換成同花或換一張踢腳，比較 CO 棄牌及跟注兩種情形。','ATo',{'CO 棄牌':'cold-7979-sq-BTN','CO 跟注':'pair-cold-7979-sq-CO-BTN-C'}),
        chart:figure('squeeze-third-ace-ten',0,'CO 跟注後，不同花的 ATo 完全退出全下範圍，ATs 卻更常推。',1)},
      {title:'面對同一個 7.5bb，為什麼大盲拿 99 推，BTN 卻只跟？',
        paragraphs:[
          '大盲還沒入池，面對小盲的 7.5bb，這組解只提供棄牌、加到 15bb 和直接推。99 推能賺 0.80bb，比加到 15bb 多賺約 0.29bb。沒有平跟可以選。',
          '大盲棄牌，CO 拿 99 已經可以只補 5.5bb。平跟賺 1.44bb，推賺 1.41bb，兩種打法都常見。CO 也棄牌後，BTN 補完一定能看翻牌，還有位置。平跟比反推多賺約 0.28bb。',
          '小盲的 AA、KK 都加到 7.5bb，A9o 和 A7o 也會用這個尺寸。BTN 跟注能把後兩手留在底池，遇到前兩手也不用立刻投入全部籌碼。'
        ],range:grid('固定小盲擠到 7.5bb。假設前面的人都棄牌，依序看大盲、CO、BTN 的選擇。','99',{'先到 BB':'cold-7979-sq-BB','BB 棄，輪到 CO':'cold-7979-sq-CO','CO 棄，輪到 BTN':'cold-7979-sq-BTN'})},
      {title:'有人先推 30bb，拿 99 要跟誰？',
        paragraphs:[
          '回到小盲剛擠到 7.5bb 的時候。若大盲先推，CO 的 99 幾乎每次都跟，跟比棄多賺 0.68bb。若大盲棄牌、換成 CO 推，BTN 的 99 只跟約 27%，跟比棄少賺 0.17bb。這個混合頻率還要留意收斂誤差。',
          '兩次都還要補 28bb，但身後的小盲仍然能跟。即使只跟 CO 單挑時 99 有約五成勝率，也不能用這個數字估算整手跟注。輪到小盲，AA、KK 還有機會一起打光。',
          '再看 BTN 面對 CO 推的範圍，跟注只占先前平跟範圍約 1%。AQs 看起來整格都跟，第一輪願意平跟開池的卻只剩約 0.95 組。這就占了最後跟注的將近一半。'
        ],range:grid('面對 30bb 全下，先看誰在考慮跟注。兩次小盲都還能繼續。','99',{'BB 推，CO 回應':'pair-cold-7979-sq-BB-CO-RAI','CO 推，BTN 回應':'pair-cold-7979-sq-CO-BTN-RAI'})},
      {title:'如果 BB 和 CO 都棄牌，BTN 推回來，小盲拿 ATo 呢？',
        paragraphs:[
          '現在把大盲和 CO 都改成棄牌。小盲拿 A9o 和 ATo 都可能先擠到 7.5bb。遇到 BTN 推，兩手都只需補 22.5bb，跟完底池有 64bb，打平需要 35.2% equity。',
          'BTN 的 ATo 有約八組先跟注、再全下。小盲拿 A9o 還會遇到其中約六組，兩家中 A，自己經常得靠 9 反超。換成 ATo，遇到對手同樣拿 ATo，多半就能分池。用 BTN 的全下範圍估算，A9o 只有約 34.8% equity，ATo 卻有 40.1%。',
          '原解裡，A9o 跟注比棄牌少賺 0.40bb，ATo 多賺 3.19bb。面對同一個人先平跟再推，先想他平跟時留下哪些同踢腳或較弱的 A，比把所有 Ax 當成同一類有效。'
        ],range:grid('小盲做完擠壓，BB 和 CO 已棄牌，只有 BTN 推回來','A9o',{'先看小盲擠壓':'cold-7979-sq-SB','小盲面對全下':'pair-cold-7979-sq-BTN-SB-RAI'})}
    ],
    rule:'看到有人多跟一次，先想自己想做成哪種牌。需要靠強成牌贏大底池的小對子，可能因此更值得跟。主要靠一對贏的不同花牌，則要先排除被壓制和推不走兩家的風險。'
  },
  {
    id:'core-defence-squeeze-cutoff',sources:'core-squeeze-king-nine core-squeeze-king-ten',
    title:'30 到 50bb，兩盲擠壓之後，開池方和平跟方各自怎麼防守？',
    intro:'30bb，CO 開到 2.1bb，BTN 平跟，大盲擠到 8.8bb。CO 的 KQo 只要再補 6.7bb，卻每次都棄牌。等 CO 棄牌，BTN 的 K9s 補一樣多卻能跟。先換掉 BTN 的決定，再換擠壓的盲位，看價格和對手範圍怎麼一起改變。',
    sections:[
      {title:'大盲的尺寸只差 0.6bb，KQo 的 EV 差多少？',
        paragraphs:[
          'BTN 棄牌，大盲加到 8.2bb，CO 補 6.1bb 占跟完底池約 34%。BTN 平跟，大盲擠到 8.8bb，CO 補 6.7bb 卻只占約 32%。先不考慮 BTN 後續行動，第二個價格比較好。',
          'KQo 的結果相反。第一手跟比棄多賺約 0.45bb，第二手反而少賺約 0.02bb。先只看大盲，KQo 對前者的加注範圍約有 47% equity，對後者只有約 38%。',
          '大盲多面對一個已經平跟的人，仍然選擇加注。這時要先把大盲的牌重新估過，才能判斷多出的底池夠不夠補。'
        ],range:grid('CO 開池，BTN 棄牌或平跟後，大盲怎麼加注？','AQo',{'BTN 棄牌':'c30-BB-CO','BTN 平跟':'sq30-CO-BTN-BB'})},
      {title:'有機會跟注的人還藏了哪些大對子？',
        paragraphs:[
          '30bb 的 BTN 平跟 CO，AA 有六組、KK 約 2.25 組。CO 拿著 KQo，BTN 的 KK 只剩約 1.13 組，六組 AA 卻都還在。CO 補完 6.7bb 不保證能看翻牌，BTN 還能再加注。',
          '換成 50bb，CO 開到 2.3bb。BTN 的 AA、KK 已經全部再加注，平跟範圍少了這兩手。大盲擠到 10.4bb，CO 的 KQo 跟注還能賺約 0.53bb。BTN 和小盲都棄牌、大盲加到 9.8bb 時能賺約 0.88bb，差距還在，但這次仍值得繼續。'
        ],range:grid('同樣是 BTN 面對 CO，AA 和 KK 會不會留在平跟裡？','AA',{'30bb':'d30-CO-BTN-2','50bb':'d50-CO-BTN-2'})},
      {title:'CO 跟了，BTN 推的頻率幾乎沒變，換了哪些牌？',
        paragraphs:[
          '回到 30bb，大盲擠到 8.8bb。CO 棄牌，BTN 約 12.6% 推。CO 跟注，BTN 約 12.8% 推。只看這兩個數字，很容易以為 CO 怎麼選都沒差。',
          '先看 AJo。CO 棄牌時，BTN 先平跟的 11.83 組 AJo 全推。CO 跟注後，現在要讓兩家都棄牌，AJo 反而全部棄牌。再看 AA，原先可以慢打，現在底池已經有 21.2bb，兩家都可能跟注全下。AA 六組全推，推比跟多賺約 1.83bb。連 TT 到 QQ 也從跟注改成全下。',
          '所以 CO 拿 KQo 跟到 8.8bb，碰上 BTN 推回來時，要小心這些大對子。另一個變化是 BTN 棄牌從約 58% 增加到 84%。例如 K9s，CO 跟了，它再跟就少賺 0.99bb。'
        ],range:grid('先切換兩張圖看 AJo，再比較 AA 和 TT','AJo',{'CO 棄牌':'sq30-CO-BTN-BB-raise-F','CO 跟注':'course-sq30-co-call-btn'},1)},
      {title:'輪到 BTN 回應，K9s 反而願意跟比較大的尺寸',
        paragraphs:[
          '回到 30bb。CO 已經棄牌，BTN 剩下 K9s。若是小盲擠到 8.1bb，跟注接近打平。大盲擠到 8.8bb，跟注卻能多賺約 0.16bb。',
          '原因之一是小盲 8.1bb 的範圍裡，扣掉 K9s 後 QQ 以上約占 38%。大盲 8.8bb 裡卻只占約 25%。K9s 對兩家的 equity 分別約 34% 和 38%。假設跟完就能攤牌，打平門檻只從約 30% 升到 32%，增加的 equity 足以補回多付的成本。翻後還要看這些 equity 能實現多少。',
          '換成 A3s，結果又反過來。對小盲接近打平，對大盲跟注少賺約 0.07bb。再把 K9s 換成 K8s，面對大盲的跟注雖然還是賺，優勢卻只剩 0.018bb。若大盲的加注比這桌更集中在強牌，K8s 就是最先要重看的牌。'
        ],range:grid('CO 棄牌，BTN 最後回應兩盲的擠壓','K9s',{'小盲 8.1bb':'sq30-CO-BTN-SB-raise-F','大盲 8.8bb':'sq30-CO-BTN-BB-raise-F'})},
      {title:'50bb 兩盲直接全下，先找會壓制 KTs 的牌',explains:['core-squeeze-king-ten'],
        paragraphs:[
          '固定 CO 開池、BTN 平跟。小盲或大盲其中一家推 50bb，另一個盲位和 CO 都棄牌，BTN 拿 KTs。對小盲跟注約少賺 1.99bb，對大盲卻接近打平。兩邊的價格只差約 0.2%。',
          '扣掉自己的 K 和 T，小盲全下範圍裡約有三組 KJs，卻沒有 T9s。大盲只剩約 0.46 組 KJs，另有三組 T9s。KTs 對 KJs 約有三成 equity，對 T9s 約有七成。兩邊推的金額一樣，哪一群組合多，更能解釋跟注的差距。',
          '同樣面對大盲推，踢腳從 T 升成 J，KJs 跟注反而少賺 0.091bb。找大盲的 AJo 就能看見其中一個差別。KTs 中 K 或 T 都可能反超，KJs 中 J 卻還輸踢腳，對 AJo 的 equity 從約 41% 降到 30%。J 也會擋掉一部分 AJo，所以還要把其他全下的牌一起算。'
        ],chart:figure('core-squeeze-king-ten',2,'固定 BTN 拿 KTs，已經扣掉兩張底牌。剩下的 KJs 和 T9s 對 KTs 有完全不同的影響。')}
    ],
    rule:'開池方要先確認平跟的人還能不能反推。輪到最後一個人跟注，才把重心放到尺寸與單挑 equity。換盲位時，找出對手多了哪些會壓制自己的踢腳。'
  },
  {
    id:'core-defence-squeeze-hijack',sources:'core-field-squeeze-pairs squeeze-trap core-field-hijack',
    title:'HJ 已經平跟過一次，面對 BTN 擠壓，什麼時候還能跟？',
    intro:'LJ 開池，HJ 拿 JTs 平跟，BTN 擠壓，兩盲和 LJ 棄牌。這次跟完一定能看翻牌。20bb 可以跟，30bb 卻要棄，到 50bb 又能跟。沿著同一條行動比較，先看每次付了多少，再看 BTN 願意留後手的牌。',
    sections:[
      {title:'價格增加得比攤牌 equity 更快',
        paragraphs:[
          '20bb，BTN 從 2bb 擠到 5bb。HJ 只補 3bb，跟完底池 14.5bb，約占 21%。30bb 從 2.1bb 擠到 7.4bb，HJ 要補 5.3bb，跟完底池 19.4bb，已經超過 27%。',
          '扣掉 JTs，對 BTN 非全下擠壓範圍的估計 equity 從約 29% 提高到約 32%。多出的 3%，不一定補得回跟注價格的漲幅。HJ 還要先行動，沒中時不容易實現全部 equity。',
          '比較跟注 EV，20bb 賺 0.006bb，30bb 少賺 0.177bb。20bb 的跟注本來就接近打平，跟注成本再增加就可能要棄牌。',
          '30bb 遇到這次擠壓要棄牌，不能推論一開始就不該平跟。回到 HJ 第一次面對 2.1bb 時，JTs 平跟或加到 6.3bb 都比棄牌多賺 0.152bb。後面有人擠壓而被迫棄牌的損失，已經算進第一次平跟的 EV。'
        ],range:grid('LJ 已棄牌，HJ 拿 JTs 面對 BTN 兩種擠壓尺寸','JTs',{'20bb 對 5bb':'sq20-LJ-HJ-BTN-raise-F','30bb 對 7.4bb':'sq30-LJ-HJ-BTN-raise-F','50bb 對 8.1bb':'sq50-LJ-HJ-BTN-raise-F'})},
      {title:'同樣 30bb，換成 AJs，為什麼可以再跟一次？',
        paragraphs:[
          'LJ 開到 2.1bb，HJ 拿 AJs 平跟比棄牌多賺 0.801bb，還略高於 3bet 和全下。四組 AJs 都在平跟範圍。BTN 加到 7.4bb，兩盲和 LJ 棄牌，輪到 HJ 補 5.3bb。',
          '先看 BTN 的 AJo，約 53% 擠到 7.4bb。JTs 在 J 高翻牌碰到 AJo，中了頂對還輸踢腳。換成 AJs，這批 AJo 就只打成一樣的頂對，自己還多了同花的機會。HJ 平跟能賺 0.656bb，直接推只賺 0.354bb。',
          '如果 BTN 一開始就推 30bb，HJ 得補 27.9bb。AJs 跟注反而虧 0.435bb，AQs 卻仍然多賺約 2.60bb。第一次都能平跟，第二次遇到不同尺寸，值得留下的踢腳就不一樣。'
        ],range:grid('HJ 拿 AJs，先面對 LJ 開池，再看 LJ 棄牌後兩種擠壓尺寸','AJs',{'LJ 開池':'d30-LJ-HJ-2','BTN 到 7.4bb':'sq30-LJ-HJ-BTN-raise-F','BTN 推 30bb':'sq30-LJ-HJ-BTN-jam-F'})},
      {title:'30bb，LJ 也跟到 7.4bb，HJ 還要拿 AA 慢打嗎？',explains:['squeeze-trap'],
        paragraphs:[
          'HJ 一開始平跟的 AA 約有 1.38 組。BTN 加到 7.4bb，兩盲棄牌。如果 LJ 也棄牌，HJ 的 AA 有 79% 跟注，跟和推只差 0.001bb。換成 LJ 跟到 7.4bb，AA 每次都推，比跟注多賺約 1.96bb。',
          'LJ 這一跟，底池從 14.1bb 增加到 19.4bb。HJ 手上的 AA 把 LJ 跟注的 AA 從 1.67 組擋到約 0.28 組，卻留下 3.18 組 TT 和 JJ。這時候有兩家可能拿較弱的牌跟你打光。若只跟，就讓兩家一起看翻牌。',
          '換 HJ 拿 99，LJ 的 TT、JJ 和 AA 全都還在。LJ 棄牌時，99 約四分之三會推，直接推和平跟只差 0.002bb。LJ 跟了，99 卻每次只跟，推反而要少賺約 0.19bb。HJ 整個範圍的全下率從 18.9% 降到 11.4%，最強的牌反而更想打光。'
        ],range:grid('兩盲棄牌後，先看 LJ 留下哪些牌，再切到 HJ 比較 AA、99 和 A5s。','AA',{
          'LJ 對 7.4bb':'sq30-LJ-HJ-BTN-raise','LJ 棄，輪 HJ':'sq30-LJ-HJ-BTN-raise-F','LJ 跟，輪 HJ':'course-sq30-lj-call-hj'
        },1)},
      {title:'到了 50bb，價格沒有變便宜',
        paragraphs:[
          '50bb，LJ 開到 2.3bb，BTN 擠到 8.1bb。HJ 補 5.8bb，跟完底池 21bb，仍然要付約 28%。這次 JTs 跟注賺 0.148bb。',
          '先看 BTN 擠到 8.1bb 的牌。30bb 的 T9s 每次平跟，50bb 卻有約 48% 用這個尺寸擠壓。JTs 能壓制這手牌，但也要小心 KJs，原本每次推 30bb，現在約 65% 擠到 8.1bb。把整個範圍算進去，JTs 的 equity 提高到約 34%。',
          '再看後手。30bb 跟完只剩約 1.16 倍底池。50bb 跟完還有 41.9bb，接近兩倍底池。翻牌中順子有空間拿更多價值，拿到聽牌也能半詐唬。不過，碰到 KJs 又一起中頂對，JTs 同樣可能多輸。兩種情況都會影響跟注的 EV。'
        ],chart:figure('core-defence-squeeze-hijack',3,'跟注後的有效後手除以翻牌底池。20bb 到 30bb 的差距，比 30bb 到 50bb 小得多。'),
        range:grid('LJ 開池、HJ 平跟，BTN 的 T9s 和 KJs 何時開始擠壓又保留後手？','T9s',{'20bb':'sq20-LJ-HJ-BTN','30bb':'sq30-LJ-HJ-BTN','50bb':'sq50-LJ-HJ-BTN'},1)},
      {title:'再看 99、TT 和 JJ，哪些該反推？',
        paragraphs:[
          '同樣是 50bb，HJ 第一次平跟後還留下約 3.70 組 99、4.21 組 TT、1.70 組 JJ。面對 8.1bb，99 平跟比推多賺 1.54bb，TT 兩者接近，JJ 反而推多賺約 0.26bb。',
          '看 BTN 的回應就知道差在哪。加到 8.1bb 的 TT 約有五組，遇到 HJ 全下全部跟注。HJ 拿 99，對這五組牌約有 18.1% 勝率。換成 JJ，馬上變成 81.9%。同樣讓 AQo 棄牌，JJ 還能向 TT 拿價值。',
          '把 BTN 跟注的 AA、KK、AK 等其他牌也算進來，扣掉 HJ 的手牌，99 被跟注時約有 29.5% 勝率，JJ 約有 42.3%。推 99 和推 JJ 都得冒 47.7bb 的風險，差別在於被跟注時能分回多少。'
        ],range:grid('LJ 棄牌，HJ 推回 50bb。先看 BTN 拿 TT 會不會跟','TT',{'BTN 對 HJ 全下':'course-sq50-hj-return-btn'},2),
        chart:figure('core-field-squeeze-pairs',1,'固定 LJ 棄牌，再比較 HJ 如何回應 8.1bb。負數代表平跟的收益更高。')},
      {title:'不想反推 99，怎麼又願意跟注 50bb？',
        paragraphs:[
          '若 BTN 一開始就推 50bb，LJ 棄牌，HJ 拿 99 跟注比棄牌多賺 0.29bb。BTN 的 QQ 每次加到 8.1bb，AKo 反而有約 84% 直接推。兩個尺寸的牌力分布很不一樣。',
          '拿 99 面對 8.1bb 再推 50bb，對手還可以把較弱的牌棄掉。拿 99 跟對方主動推的 50bb，那些 AKo 必須每一手跟你攤牌。往下看一對，88 跟注比棄牌少賺 0.001bb，原解仍有約 68% 跟。這個差距太小，實戰先確認對手的大對子裡有多少會直接推。JTs 在三個碼量面對直接推則都棄牌。'
        ],range:grid('50bb，HJ 已平跟過一次，面對 BTN 兩個尺寸','99',{'擠到 8.1bb':'sq50-LJ-HJ-BTN-raise-F','推 50bb':'sq50-LJ-HJ-BTN-jam-F'})}
    ],
    rule:'最後一個回應擠壓的人，先算補到哪裡可以看翻牌，再估跟完的後手。遇到全下時改看對手自己選來推的牌，別用「我拿這手不想推」替代跟注判斷。'
  }
]);
