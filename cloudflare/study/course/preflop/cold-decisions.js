import {unit,grid,figure} from './evidence.js';

export const coldDecisions=unit('core-threebet',[
  {
    id:'third-conditions-eleven',sources:'third-conditions-third-ace third-conditions-kings-small third-conditions-behind-fours third-conditions-nine-return three-jack',
    title:'10 到 17bb，小盲推回來，大盲為什麼不能只看小盲的牌？',
    intro:'全桌 12bb，大盲拿 A♠️J🔷。UTG+1 直接推，其他人都棄牌，你跟注能多賺 2.16bb。換成 UTG+1 開到 2bb、小盲推 12bb。這次底池裡還多了 1.5bb，你卻該棄牌。要找出差別，先算一次跟注的價格。',
    focus:'AJo',holding:'AsJd',
    sections:[
      {title:'兩次都補 11bb，第二次卻還不知道跟誰打',explains:['three-jack'],paragraphs:[
        'UTG+1 直接推，大盲補 11bb 爭 25.5bb，需要 43.1% equity。小盲推回來，大盲跟完是 27bb。如果 UTG+1 棄牌，門檻降到 40.7%。問題是他還可以再跟 10bb，三個人一起爭 37bb。',
        '你拿走一張 A 和一張 J，剩下 JJ 到 AA 合計 18 組。UTG+1 直接推，這 18 組一組都沒有。換成只開 2bb，這 18 組都在。小盲這次雖然會拿 AA 平跟，KK、QQ 和 JJ 卻全部推。兩家都有可能拿到你最不想看到的大對子。',
        '只算 AJo 對小盲全下範圍，估計還有 48% equity，看起來夠跟。讓 UTG+1 也能決定要不要跟，完整解卻是大盲跟一次少賺約 0.19bb。',
        '10bb，BB 拿 JTs，若 BTN 推、SB 跟，補 9bb 爭 31bb，跟能賺 0.974bb。若 BTN 只開到 2bb，SB 推，BB 跟了以後還得等 BTN 決定。BTN 棄牌，底池只有 23bb。BTN 跟注，面對的又是他挑過的範圍。JTs 在這裡反而要棄牌。'
      ],range:grid('都是 12bb，大盲拿 AJo 或 ATs，誰推有什麼差？','AJo',{'UTG+1 直接推':'d12-UTG+1-BB-2jam','UTG+1 開池，小盲推':'x-MTTMRonlyGeneral-12.0-F-R2-F-F-F-F-RAI'}),
        chart:figure('third-conditions-eleven',4,'把 UTG+1 換成 LJ，AJo 又剛好能跟。兩種開池位置的差距，要在小盲已經推的條件下比較。',2)},
      {title:'換成 AJs，從 14bb 加深到 17bb 會怎樣？',paragraphs:[
        '仍是 UTG+1 開到 2bb、小盲推。這次你在大盲拿 A♠️J♠️。14bb 跟注多賺約 0.54bb，17bb 卻少賺約 0.41bb。除了要多補三個大盲，還有兩個地方同時變了。',
        '先看 UTG+1。扣掉你的 A，14bb 的 AQo 沒有一組開到 2bb，17bb 卻有完整九組。再換到小盲，你能主導的 ATo 從九組全下變成一組都不推。光看你中 A 以後可能遇到的踢腳，就知道兩桌對 AJs 的差別。'
      ],range:grid('UTG+1 開池，小盲還會拿 ATo 推嗎？','ATo',{'14bb':'d14-UTG+1-SB-2','17bb':'d17-UTG+1-SB-2'},1),
        chart:figure('third-conditions-third-ace',5,'同一個位置，AJo 兩桌都要棄。AJs 多了同花的機會，只有在 14bb 足以改變決定。')},
      {title:'把開池者往後移，大盲要先多跟哪些牌？',explains:['third-conditions-kings-small'],paragraphs:[
        '12bb，LJ 開池、小盲推，大盲拿 KQs 跟注少賺約 0.09bb。移到 HJ 開池，跟注多賺約 0.24bb。這次可以直接找 KQs 希望小盲多推的牌。對 LJ，小盲完全不推 KJo、QJo。對 HJ，扣掉你的 K 和 Q，這兩手合計還有約 3.2 組會推。',
        '14bb 和 17bb 也看得到同樣方向。但縮短到 10bb，HJ 雖然更後位，卻只有約 0.94% 開到 2bb，強牌在裡面占了很大一部分。大盲拿 KQs 跟注接近打平。要分清楚他有哪些牌願意入池，哪些牌會特別選最小加注。'
      ],chart:figure('third-conditions-kings-small',4,'固定小盲推、大盲跟。10bb 和 12bb 差兩個大盲，HJ 最小加注的範圍卻差很多。')},
      {title:'44 卻是加深到 17bb 才能跟',explains:['third-conditions-behind-fours'],paragraphs:[
        '改成 BTN 開到 2bb、小盲推，大盲拿 44。只看小盲，14bb 和 17bb 都有約 49% equity。再把 BTN 放回來，14bb 跟注少賺約 0.03bb，17bb 卻多賺約 0.31bb。',
        '對 44 而言，最大的麻煩是碰到更大的口袋對。扣完自己的牌，BTN 拿 55 以上開到 2bb 的組數雖然從約 42 組增加到 53 組，整個最小加注範圍卻從約 186 組增加到 332 組。小盲也從幾乎每次拿 AA 推，變成完全不拿 AA 推。',
        '把兩家的手牌配在一起，排除花色衝突後，至少一家拿更大的口袋對的機會從約 36% 降到 31%。這是看到開池和全下當下的估計，還沒限定 BTN 一定要跟。'
      ],chart:figure('third-conditions-behind-fours',5,'換成 CO 開，三種深度都不夠跟。記住 17bb 這個例外時要連位置一起記。',1)},
      {title:'同一手 A9o，為什麼 CO 能跟，大盲卻要棄牌？',explains:['third-conditions-nine-return'],paragraphs:[
        '12bb，CO 開到 2bb，小盲全下。大盲拿 A9o 跟少賺 0.22bb。等大盲棄牌，輪到 CO 拿 A9o，補 10bb 就能確定單挑，對小盲還有 A8o、A6o 這類被主導的牌，跟注多賺約 2.72bb。',
        '再看 10bb 的 BTN。BTN 推、小盲跟，大盲的 JTs 能多賺約 0.97bb。BTN 開到 2bb、小盲推，大盲的 JTs 卻少賺 0.66bb。等大盲棄牌，BTN 自己拿 JTs 跟反而多賺約 1.07bb。牌力相同，三次輪到你時知道的事完全不同。'
      ],chart:figure('three-jack',2,'同樣看到 BTN 開池、小盲推，第一列還要等 BTN 做決定，接下來三列已經確定單挑。',1)},
    ],
    rule:'大盲跟注以前，先分清開池者把哪些牌留在 2bb，再找小盲會不會拿你主導的牌推。拿 Ax 看踢腳，拿小對子看兩家遇到更大對子的機會。只算對小盲的單挑 equity，很容易多跟。'
  },
  {
    id:'core-field-cold-kings',sources:'core-field-cold-jack core-cold-button cold-kicker-cross cold-sixes cold-price',
    title:'20 到 30bb，對手推得更寬，大盲的 KJs 卻從跟注變棄牌？',
    intro:'CO 開到 2.1bb，有人推 30bb，輪到你在大盲拿 K♠️J♠️。BTN 推，小盲棄牌，跟注多賺約 0.2bb。BTN 棄牌，小盲推，跟注反而少賺約 1.1bb。小盲明明推得比 BTN 寬一倍以上，這些多出來的牌到底對誰有利？',
    focus:'KJs',holding:'KsJs',nodeIds:['br-d30-CO-BTN-2-RAI-F','br-d30-CO-SB-2-RAI','d30-CO-BTN-2','d30-CO-SB-2'],
    sections:[
      {title:'一張 J，會讓誰中頂對？',explains:['core-field-cold-jack'],paragraphs:[
        '先看 CO 開池以後，BTN 推約 3%，小盲推約 6.7%。點開 AJo。BTN 約 98.5% 平跟，完全不推。小盲卻是每次推。你拿 KJs，扣掉一張 J，還有九組 AJo 能跟你一起中一對 J，又靠 A 踢腳贏你。',
        '反過來看大盲自己也拿 AJo。碰到同一手牌，兩邊平均各分一半。看到對方多推了 AJo，對 KJs 和 AJo 的意義當然不一樣。',
        '再看 BTN 原本會推的 AQo。KJs 還有兩張不同的牌可以反超，單挑約有 41% equity。AJo 踢腳被壓住，只有約 26%。所以面對 BTN 推，反而是 KJs 能跟，AJo 要棄。',
        '把位置固定在 UTG 開池、SB 推。從 14bb 加深到 17bb，BB 拿 AJs 從跟注多賺 0.264bb 變成要虧 0.485bb。跟注全下得補更多籌碼時，先重新算一遍 AJs 這類接近打平的 suited broadway。'
      ],range:grid('CO 開池，沿著最左邊比較 AJo 和 AQo','AJo',{'BTN 面對 CO':'d30-CO-BTN-2','小盲面對 CO':'d30-CO-SB-2'}),
        chart:figure('core-field-cold-kings',3,'固定大盲面對全下，CO 還能跟。換成小盲推，兩手的跟注 EV 剛好往不同方向走。',2)},
      {title:'同樣是 AQo，為什麼越靠近大盲越能跟？',paragraphs:[
        '這次 25bb，LJ 開到 2.1bb，CO 推。先拿 AQo 坐 BTN，再把同一手牌放到小盲、大盲。扣掉已放的盲注，BTN 要跟 25bb，小盲補 24.5bb，大盲只補 24bb。',
        '把還沒做決定的玩家也數一次。BTN 跟完，兩盲和 LJ 都還能進來。換成大盲，前面兩家都已經棄了，只剩 LJ。價格便宜一點，還可能撞到強牌的人也更少。',
        '完整解裡，BTN 跟一次少賺 0.42bb，小盲接近打平，大盲多賺 0.42bb。加上同花換成 AQs，三家跟注都多賺超過 1bb。實戰先找這些跨位置都能跟的牌，再處理 AQo 這種會隨位置改變的邊界。'
      ],range:grid('LJ 開池，CO 推 25bb，AQo 在哪裡能跟？','AQo',{'BTN':'br-d25-LJ-CO-2-RAI','小盲':'br-d25-LJ-CO-2-RAI-F','大盲':'br-d25-LJ-CO-2-RAI-F-F'},1),
        chart:figure('core-cold-button',4,'要把前面已經棄牌的人一起算進情境。三個位置的兩張牌相同，能跟到最後的人數不同。',2)},
      {title:'25bb 加深到 30bb，怎麼變成 KQs 比 AQo 更接近能跟？',explains:['cold-kicker-cross'],paragraphs:[
        '先只算大盲對 CO 的單挑 equity。25bb 時 AQo 約 48%，KQs 約 44%。30bb 時 AQo 降到約 44.5%，KQs 卻升到約 46.6%。',
        'CO 拿 AQo 從十二組全推，降到約 1.49 組。少遇到 AQo，KQs 少了被壓制的對局，AQo 卻少了可以平分的對局。大盲自己拿 AQo 時，CO 的 AKo 雖然也從九組減到約 5.65 組，在整個全下範圍裡的占比反而從 19% 上升到 35%。',
        '把還能跟注的 LJ 算回去，30bb 的大盲兩手都該棄。不過 KQs 跟注只少賺 0.16bb，AQo 少賺約 1.36bb。'
      ],chart:figure('cold-kicker-cross',1,'這裡先看 CO 全部會推的組數，還沒扣大盲手上的兩張牌。AQo 比 AKo 少得更快。',1)},
      {title:'拿小對子，改找比自己更小的對子',explains:['cold-sixes'],paragraphs:[
        '20bb，LJ 開到 2bb、小盲推，大盲拿 66 跟注少賺約 0.33bb。開池者只往後移一位到 HJ，跟注就多賺約 0.79bb。這次最值得找的是 22 到 55。',
        '對 LJ，小盲這四手合計只推約十組。對 HJ，幾乎完整的 24 組都推。這些牌遠比多出幾手 KQ 對 66 有利。再移到 CO，能多推的小對子已經很少，大盲 66 跟注仍然只多賺約 0.78bb。',
        '20bb，SB 面對 HJ 開池約推 13.5%，面對 CO 開池推到 17.1%。BB 拿 66 跟注分別多賺 0.789bb 和 0.777bb。全下範圍放寬，跟注這一手能賺的籌碼幾乎沒變。'
      ],chart:figure('cold-sixes',0,'最明顯的變化在 LJ 到 HJ。後面幾個位置沒有每往後移一位，66 就一定多賺一點的規律。')},
      {title:'最後別忘了回頭看開池的人',explains:['cold-price'],paragraphs:[
        '25bb，UTG 開池、小盲推。大盲拿 AQo 跟一次少賺約 0.21bb。大盲棄牌以後，輪到 UTG 拿 AQo 卻能跟，因為他已經投入 2.1bb，而且確定能單挑。',
        '如果大盲已經跟了，UTG 的 AQo 再跟卻少賺約 5.38bb，連 AKo 都略低於棄牌。這次多進來的是看過前位開池和全下，還願意把 25bb 放進底池的牌。'
      ],chart:figure('cold-price',5,'在 UTG 視角，跟注的成本相同。大盲跟進來以後，底池更大，但對手的牌也更難打。',1)},
    ],
    rule:'判斷要多跟哪些牌，先找對手新增的全下組合。高牌要看誰的踢腳被壓制，小對子要看能領先幾組更小的對子。最後再看身後有誰能跟。如果還有第三家能跟進來，單挑時值得跟的牌也可能得棄牌。'
  },
  {
    id:'core-field-cold-shove',sources:'cold-bb-ace-jack cold-bb-tens cold-bb-limits cold-bb-aces cold-tens core-defence-cold-nines',
    title:'20bb 大盲的冷 4b，哪些牌想讓兩家棄牌，哪些希望有人跟？',
    intro:'UTG 開到 2bb，小盲加到 5.5bb。大盲拿 A♠️J♠️ 可以推 20bb。小盲要是自己先推，大盲卻該棄牌。換成 AQo，跟注全下多賺約 0.14bb，自己推卻和棄牌打平。多了讓對手棄牌的機會，為什麼沒有讓兩手都更想推？',
    focus:'AJs',holding:'AsJs',
    sections:[
      {title:'小盲的 5.5bb 裡，AA 比你想像的多',paragraphs:[
        '小盲拿 AA 約 88% 加到 5.5bb，拿 AKo 卻完全不選這個尺寸。換成大盲拿 TT，不擋任何一張 A，小盲約有 5.28 組 AA，KK 和 QQ 加起來卻只有約 1.53 組。',
        '把兩種動作分開，大盲的 TT 跟注小盲全下能多賺 3.47bb，自己推回去卻只多賺 0.04bb。小盲願意用 5.5bb 留你進來的牌，和他自己一次推滿的牌差很多。'
      ],range:grid('UTG 開池，小盲把 AA、AKo、ATo 放在哪個尺寸？','AA',{'小盲面對 2bb':'d20-UTG-SB-2'}),
        chart:figure('core-field-cold-shove',0,'一次是大盲面對 5.5bb 自己推，另一次是小盲先推、大盲跟注。兩次都還要等 UTG 決定。',1)},
      {title:'輪到大盲推，先看最後決定的小盲',paragraphs:[
        '小盲拿 99 加到 5.5bb，大盲推 20bb。UTG 棄牌，輪回小盲只要補 14.5bb，跟完底池 43bb，打平需要約 33.7%。99 每次跟，多賺約 2.64bb。',
        'UTG 也跟了，最後底池變成 61bb，同樣補 14.5bb 只需約 23.8%。但 UTG 看過兩次加注還跟進來，連 TT 都棄，JJ 才會跟。小盲的 99 很容易已經撞到更大的口袋對，跟注反而少賺約 3bb。',
        '所以你在大盲計算能讓多少牌棄掉，不能拿小盲一個固定的跟注率乘上去。要先看 UTG 跟或棄，再分別看小盲的回應。'
      ],range:grid('大盲推 20bb，UTG 怎麼打會改變小盲的跟注範圍','99',{'UTG 棄牌':'after20-UTG-SB-BB-F-SB','UTG 跟注':'after20-UTG-SB-BB-C-SB'},1),
        chart:figure('core-field-cold-shove',7,'小盲拿 AQs 也一樣。UTG 一跟，原本很賺的跟注就只剩接近打平。',2)},
      {title:'兩家都棄，AQo 確實更常直接拿下底池',explains:['cold-bb-ace-jack'],paragraphs:[
        '回到大盲。推 20bb 要再放 19bb，兩家都棄，眼前 9.5bb 就是你的。用各家的開池、棄牌、3bet 和跟注範圍估算，AQo 約 40.4% 直接拿下，AJs 約 38.5%。這項收入 AQo 每次推平均多約 0.19bb。',
        '但最常遇到的結果是 UTG 棄牌、小盲跟注。兩手都擋到一張 A，小盲還有約 2.64 組 AA。對 AA，AJs 還有約 13% equity，AQo 只剩約 7%。連兩家都跟的時候，AJs 估計也有 15% equity，AQo 只有約 10%。',
        '把每一種結果的損益乘上發生的機會，AJs 在被跟注時少虧的部分，足以補回比較少直接收下底池的差距。完整解裡 AJs 推多賺約 0.24bb，AQo 推比棄牌少約 0.014bb，後者接近收斂誤差。'
      ],range:grid('大盲推完以後，UTG 會拿 TT、JJ 和 AKo 跟嗎？','TT',{'UTG 回應全下':'after20-UTG-SB-BB-UTG'}),
        chart:figure('cold-bb-ace-jack',5,'各列已乘上該結果發生的機會。只有小盲跟這一項，AJs 平均就比 AQo 少虧約 0.37bb。試算用來看方向，精確 EV 以完整解為準。',1)},
      {title:'拿 AA 推，哪一種跟注讓大盲賺最多？',explains:['cold-bb-aces'],paragraphs:[
        '大盲拿 AA 推，兩家都棄的機會約 41%，跟剛才的 AQo 很接近。但 AA 推比棄牌多賺 12.703bb，已經超過眼前的 9.5bb。多出來的收益，得從願意跟注的牌找。',
        '先看只有小盲跟。拿走兩張 A，小盲原本加到 5.5bb 的 AA 從約 5.28 組減到 0.88 組。KK、QQ 和 99 還是會跟。大盲平均分回 43bb 底池的約 77%，扣掉剛才再放的 19bb，這種情況約賺 14.21bb。',
        '換成只有 UTG 跟。小盲棄掉的 5.5bb 還在底池裡，最後要分的是 46.5bb。UTG 願意跟注的牌包含 JJ、QQ、KK，大盲約有 80.6% equity，平均賺 18.48bb。兩家都跟，雖然底池增加到 61bb，AA 卻只分回約 57.7%，平均賺 16.18bb。',
        'AA 在這三種有人跟注的情況都比直接拿下底池賺，但兩家都跟未必最賺。剛才小盲的 99 就是例子。UTG 一跟，小盲會把 99 棄掉，繼續打光的牌更強。不能把兩種結果的差額全部算在多一個人跟注上。',
        '把四種結果各自乘上發生的機率再加總，試算約賺 12.709bb，和原解的 12.703bb 很接近。決定一手牌要不要推，先比較對手跟注和棄牌時各賺多少，才知道該把注意力放在向弱牌拿價值，還是讓對手棄牌。'
      ],chart:figure('cold-bb-aces',4,'各列是這種情況發生時，大盲拿 AA 推比棄牌多賺多少，還沒乘上發生機率。只有一家跟注的兩列，另一家已棄牌。',1)},
      {title:'99 有時候比 TT 更容易讓對手棄牌',explains:['cold-bb-tens'],paragraphs:[
        '拿 99 不會擋到小盲的 ATo，約有 1.74 組加到 5.5bb。換成 TT，剩下約 0.87 組，JTs、QTs、KTs 也各少了一半。你擋掉了一些原本有機會棄給全下的牌。',
        '估計大盲拿 99 推，兩家都棄約 34.3%，TT 約 31.4%。TT 被小盲跟時 equity 稍高，卻比較少直接贏下 9.5bb。完整解裡 99 推比棄牌多賺約 0.16bb，TT 約 0.04bb。兩手幾乎都會推，沒必要把這個例外記成 TT 要棄。'
      ],chart:figure('cold-bb-tens',0,'再往下看到 88，只剩 0.008bb。邊界附近的小差距會受求解精度影響。',1)},
      {title:'加深到 30bb，先把開池位置也換一輪',explains:['core-defence-cold-nines'],paragraphs:[
        '全桌 30bb，前面有人開到 2bb，小盲加到 6.5bb。大盲拿 99，面對 UTG 開池，推比棄牌少賺 0.281bb。換成 UTG+1，少賺 0.088bb。到 LJ 開池才轉成多賺 0.345bb。小盲的尺寸一樣，開池者和小盲兩家的範圍都變了。',
        '再換成 CO 開池。小盲加到 6bb，大盲推 99 多賺約 0.42bb。小盲直接推，99 跟注卻多賺約 7bb。這裡小盲的 JJ 以上都加到 6bb，77、88、AJo 卻有九成以上直接推。大盲拿 99 跟注全下時，還有一批較小的對子會跟你打光。'
      ],chart:figure('core-defence-cold-nines',1,'這四桌固定小盲加到 6.5bb。大盲都還能改加到 13bb，圖裡單看直接全下相對棄牌的收益。',0)},
    ],
    rule:'要做冷 4b，先把對手兩個 3bet 尺寸的強牌分開，再看開池者跟不跟，最後才估另一家的跟注。邊緣牌比較容易靠兩家都棄賺錢，AA 則連兩家一起跟都很有利。'
  },
  {
    id:'cold-flat',sources:'cold-flat-jack cold-five cold-quarter-kings cold-later-jacks cold-button-ace-jack',
    title:'25 到 40bb，誰能冷跟 3bet？大盲只跟，原本想推的牌怎麼調整？',
    intro:'全桌 25bb，BTN 開到 2.1bb，小盲加到 6bb。你在大盲拿 A♠️A🔷，通常推，約 14.5% 會平跟。換成 AKo、KQs 或 A5s，卻直接推。為什麼平跟的範圍這麼窄，裡面還會留一些 AA？',
    focus:'AA',holding:'AsAd',
    sections:[
      {title:'大盲跟完，後手已經只剩一個底池左右',paragraphs:[
        '大盲補 5bb，底池 15.1bb，兩盲各剩 19bb。BTN 棄牌，兩邊剩下的籌碼也才約 1.26 倍底池。BTN 也跟，底池和三家的後手剛好都是 19bb。AA 就算現在只跟，翻後還是很容易打光。',
        '在這桌，AA 推比冷跟只多賺 0.006bb。AKo 推卻比冷跟多賺 0.82bb。拿 AK，直接推有機會讓兩家棄牌、拿下眼前的 10.1bb，遇到跟注也能看完五張。換成 AA，就算 BTN 跟進來，翻牌沒中暗三條，通常還是有超對可以拿價值。',
        '再往下看 A5s。小盲棄牌時，大盲只要補 1.1bb 就能看翻牌，平跟比推多賺約 0.08bb。小盲加到 6bb，現在要補 5bb 還不確定能不能看翻牌，推反而比冷跟多賺約 0.21bb。'
      ],range:grid('BTN 開池，小盲加到 6bb，大盲哪些牌願意平跟？','AA',{'大盲面對 3bet':'x-MTTMRonlyGeneral-25.0-F-F-F-F-F-R2.1-R6'}),
        chart:figure('cold-five',2,'A5s 在兩個情境都值得繼續，差別在平跟的條件變了。',2)},
      {title:'大盲冷跟只是多放 5bb，BTN 為什麼反而推得更少？',paragraphs:[
        '換到 BTN。小盲加到 6bb，大盲棄牌，你約 25% 推回去。大盲只跟，推的比例降到約 15%。看 KQo 特別明顯，原本約六成推，看到大盲跟就完全不推。',
        '先不扣 BTN 的牌。大盲冷跟裡約有 0.87 組 AA，TT 卻只有 0.09 組。可是換成 BTN 自己拿 AA，反而從每次平跟變成每次推。六種 AA 的花色組合只剩一種，大盲冷跟的 AA 也只剩約 0.15 組。',
        '這次推，先看小盲能拿哪些牌跟注。光是 5.46 組 KK 和 3.18 組 QQ，就都願意跟你打光。如果小盲棄牌，大盲原本冷跟的 KJs、QJs 也會跟注。小盲一跟，大盲就會把這兩手都棄掉。所以兩家都有機會給你價值，卻很少兩家一起拿弱牌跟到底。'
      ],range:grid('同一個 3bet，輪回 BTN 比較 AA 和 KQo','AA',{'大盲棄牌':'x-MTTMRonlyGeneral-25.0-F-F-F-F-F-R2.1-R6-F','大盲冷跟':'after25-BTN-SB-flat-BTN'}),
        chart:figure('cold-flat',6,'最強的 AA 和較弱的 KQo 往不同方向變。TT 推得更多，推和平跟卻只差約 0.02bb。',1)},
      {title:'BTN 推了，兩個盲位都剩 19bb，KJs 怎麼打？',explains:['cold-flat-jack'],paragraphs:[
        '小盲先決定。大盲一開始就棄牌，KJs 跟注多賺約 1.77bb。現在大盲已經冷跟，BTN 的全下範圍變強，大盲還能再跟。小盲拿 KJs 跟注就少賺約 1bb。',
        '小盲棄牌，換成大盲拿 KJs。你補 19bb 就能單挑，底池 57bb，只需要三分之一的 equity，跟注多賺約 0.95bb。但小盲跟進來，最後底池雖然有 76bb，KJs 卻少賺約 3.81bb。',
        '這次你手上的 K 已經擋掉小盲一半的 KK。只扣掉自己的兩張牌，小盲的跟注範圍裡還有 5.70 組 AA、2.73 組 KK，合計 8.43 組。碰到這兩手，翻牌中一對 K 還是落後，更何況還得贏過 BTN。',
        '沿著口袋對往上找，TT 在三人底池約有 24.6% equity，JJ 約 25.3%。補 19bb 爭 76bb 剛好要 25%，兩手就在門檻兩邊。'
      ],range:grid('BTN 推 25bb，先看小盲的跟注範圍，再換大盲拿 KJs','KJs',{'小盲回應':'after25-BTN-SB-flat-jam-SB','小盲棄，大盲回應':'after25-BTN-SB-flat-jam-F-BB','小盲跟，大盲回應':'after25-BTN-SB-flat-jam-C-BB'}),
        chart:figure('cold-flat-jack',5,'固定大盲已經跟到 6bb，兩種情況都要再補 19bb。小盲的決定改變了底池，也改變了你要贏過的牌。',1)},
      {title:'換成 LJ 開池、CO 再加注，為什麼 BTN 加深後能多跟？',paragraphs:[
        '25bb，LJ 開到 2.1bb，CO 加到 6.1bb。BTN 拿 KQs，平跟、推和棄牌幾乎一樣。等兩家都棄，輪到大盲只需補 5.1bb，平跟能多賺約 0.49bb，推又多賺約 0.10bb。',
        '但到 40bb，LJ 開到 2.3bb，CO 加到 6.9bb。整體冷跟率最高的是 BTN，約 1.37%，小盲和大盲都不到 0.2%。BTN 跟完還有 33.1bb，又有位置。AJs、KQs、AQs 加起來約 8.9 組，占了 BTN 冷跟範圍將近一半。',
        '看 AJs 從 25bb 到 30bb 再到 40bb。BTN 先只有約 0.1 組冷跟，後來約 0.64 組，最後四組全跟。但 40bb 平跟也只比棄牌多賺 0.019bb。位置讓你有理由留下一些可打性好的牌，還是得防 LJ 推回來。'
      ],range:grid('LJ 開池、CO 3bet，輪到 BTN 拿 AJs','AJs',{'25bb 對 6.1bb':'br-d25-LJ-CO-2-R6.1','30bb 對 6.3bb':'br-d30-LJ-CO-2-R6.3','40bb 對 6.9bb':'br-d40-LJ-CO-2-R6.9'},1),
        chart:figure('cold-button-ace-jack',2,'40bb 兩個位置的 AJs 全下都不理想。在 BTN 可以平跟，小盲約 95% 直接棄牌。',2)},
    ],
    rule:'考慮冷跟，先算跟完剩幾倍底池，再看誰還能推。後手很短，AA 能在窄範圍裡慢打。加深又有位置，同花高牌才比較有機會靠翻後拿回平跟的成本。站在開池者的角度，還要看冷跟的那家保留了多少強牌。'
  },
  {
    id:'cold-wheel',sources:'cold-early-sixes cold-raise-price cold-cutoff cold-quarter-folds cold-late-fives',
    title:'A5s 能冷推，AQo 反而棄牌。怎麼判斷哪些牌適合拿來打掉更好的牌？',
    intro:'40bb，LJ 開到 2.3bb，CO 加到 6.9bb，輪到大盲。你拿 A♠️5♠️，推比棄牌多賺約 0.13bb。把同花小 A 換成 AQo，跟注接近打平，推卻少賺約 0.43bb。明明只看 CO 的 3bet 範圍，AQo 的 equity 還比 A5s 高了 10%。',
    focus:'A5s',holding:'As5s',
    sections:[
      {title:'AQo 原本贏的那些牌，推完以後還在嗎？',paragraphs:[
        '先看 CO 加到 6.9bb 的牌。AQo 對這段範圍估計有 51% equity，A5s 約 41%。其中 AJo 和 ATo 都很重要。對 AQo 來說，中了 A 還有機會向它們拿價值。對 A5s 來說，中了 A 反而得擔心輸踢腳。',
        '大盲推，LJ 棄牌，CO 拿 AJo、ATo、KQo 連同 AQo 都棄牌。打掉同樣一手 AJo，A5s 讓一手比自己強很多的牌放棄，AQo 卻只是讓一手自己本來就能主導的牌棄掉。',
        '更何況遇到 AKo，AQo 的單挑 equity 約 26%，A5s 卻還有約 32%。換成 TT，AQo 的兩張高牌才比 A5s 多出約 10%。推完能保留多少勝率，要看對手跟進來的牌以哪一種居多。'
      ],range:grid('CO 哪些牌會加到 6.9bb，卻不跟大盲的全下？','AJo',{'面對 LJ 開池':'d40-LJ-CO-2','大盲推，LJ 棄牌':'x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F-RAI-F'},1),
        chart:figure('cold-wheel',0,'這是大盲推 40bb 相對於棄牌的 EV。A4s 只在打平附近，AKo 推則多賺將近 4bb。',2)},
      {title:'AQo 擋住兩家的 QQ，還不夠嗎？',paragraphs:[
        'LJ 跟注以後，CO 還有一次選擇。你拿 AQo，兩家原本可能跟注的 QQ 各少一半。把 LJ 和 CO 的底牌逐組配對，排除兩家不可能同時拿到的組合。已知 LJ 跟，CO 再跟的機會估計約 23.4%，你拿 A5s 則約 25.1%。',
        '這確實是 AQo 的好處，但只能解釋其中一種情況。更常發生的是 LJ 棄牌，這時 CO 的 TT、AKo 都會跟。換成 LJ 已經跟注，這兩手卻都棄掉。要算你推的收益，這兩段跟注範圍不能混用。'
      ],range:grid('大盲推 40bb，LJ 的動作怎麼影響 CO？','TT',{'LJ 棄牌':'x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F-RAI-F','LJ 跟注':'after40-LJ-BB-paid-CO'},1),
        chart:figure('cold-wheel',6,'CO 拿 TT 或 AKo，從想跟變成棄牌。換成 JJ 和 AKs，三人打光也還有利。',1)},
      {title:'原本開池的 LJ 為什麼也拿 A5s 推，卻能留下 AQo？',paragraphs:[
        '大盲棄牌，輪回 LJ。這次看翻牌只要再補 4.6bb，確定單挑。AQo 平跟比棄牌多賺約 1.29bb，推也能多賺 1.22bb。兩種都賺，平跟還能把對手的 AJo 留在底池。',
        'A5s 剛好相反。平跟多賺約 0.63bb，直接推多賺約 0.71bb。AQo 和 A5s 都擋到一張 A，真正區分它們的，是平跟讓哪些好打或難打的對局留下。'
      ],range:grid('同一手 A5s，換成已經開池的 LJ 比較，再點 AQo','A5s',{'BB 面對兩家':'x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F','BB 棄牌，輪到 LJ':'x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F-F'}),
        chart:figure('cold-wheel',5,'這兩列比較 LJ 推和平跟。數字雖接近，方向和兩手的踢腳優勢相符。',1)},
      {title:'把開池和 3bet 的位置都換掉，再試一次',explains:['cold-raise-price','cold-quarter-folds'],paragraphs:[
        '40bb，HJ 開池、小盲加到 7.8bb，或 CO 開池、小盲加到 8.6bb。大盲拿 A4s 推分別少賺約 0.14bb 和 0.68bb。等大盲棄牌，再看 HJ 或 CO 自己推，反而都比棄牌多賺約 0.27bb。開池者已投入更多，還只要對付小盲。CO 開池這桌，大盲有 12 種手牌的權重超過實際組數。A4s 仍是完整四組，這裡只比較它的 EV，不能拿整張表推算大盲會跟幾組。',
        '25bb，LJ 開池、CO 加到 6.1bb，換成 BTN 要冷推。兩盲和 LJ 都棄以後，CO 拿 ATo、AJo 不會跟。KQs 沒有擋到這兩手，可以把約 7.46 組有 A 高優勢的牌打掉。AQo 一方面少留四分之一的組合，另一方面還本來就領先它們。',
        '完整解裡，BTN 拿 KQs 推接近打平，AQo 和 AJs 推都少賺約 0.67bb。兩個深度的例子都提醒我們，擋住強牌之餘，也要留意有沒有擋到對方原本想棄的牌。'
      ],chart:figure('cold-quarter-folds',2,'這次算的是 CO 棄掉的牌原本有多少 equity。KQs 能讓對手放棄的勝率較多。',1)},
      {title:'口袋對也會出現類似的例外',explains:['cold-early-sixes','cold-late-fives'],paragraphs:[
        '30bb，LJ 開到 2.1bb，CO 加到 6.3bb。BTN 推 55 只比棄牌少 0.015bb，推 99 卻少賺約 0.46bb。扣掉 BTN 的牌，兩盲棄牌後，LJ 和 CO 也一起棄的機會，拿 55 約 48%，拿 99 約 45%。被 CO 跟注時兩手的 equity 卻都在 31% 到 32% 左右。',
        '換成 UTG 開、LJ 加到 6.3bb，輪到大盲。66、TT 推和棄都接近打平，中間的 99 推卻少賺約 0.6bb。先看大盲推、UTG 棄牌以後，LJ 拿哪些對子願意跟。',
        '你拿 66，LJ 加到 6.3bb 的約 1.96 組 99 遇到全下都會棄牌。換你拿 99，能打掉的 99 只剩 0.33 組。至於會跟注的 2.56 組 TT，一組都沒少。你得拿到 TT，才會把這些跟注減到約 0.43 組。',
        '把 UTG 也算進來，估計兩家都棄的機率從你拿 66 的 45.2% 降到拿 99 的 43.2%。如果只有 LJ 跟，兩手卻都只有約 31% 勝率。99 比 66 大，推完既少打掉幾組牌，被跟也沒有多贏多少。'
      ],range:grid('大盲推 30bb，UTG 棄牌後，LJ 的 99 和 TT 會跟注嗎？','99',{'LJ 回應':'br-d30-UTG-LJ-2-R6.3-F-F-F-F-RAI-F'},1),
        chart:figure('cold-early-sixes',4,'這組解大盲只能推或棄。66 到 TT 中間，代價最高的恰好是 99。',2)},
    ],
    rule:'考慮冷推，先找出能打掉哪些更好的牌，再檢查被跟時是遇到大對子還是 AK。兩種都看過，再回頭比較平跟。能讓 AJo 棄牌對 A5s 很有價值，對 AQo 可能恰好放掉了最想留的對手。'
  },
  {
    id:'third-cold-blinds',sources:'third-cold-opener third-cold-squeeze',
    title:'接近泡沫，兩家已經入池，小盲和大盲的施壓空間差多少？',
    intro:'千人賽剩 152 人，八人桌各 30bb。CO 開到 2bb，BTN 加到 6bb，小盲拿 T♠️T🔷 幾乎每次棄牌。小盲一棄，大盲拿同一手卻約 99% 推。兩家都只剩三十個大盲，差半個盲注有這麼重要嗎？',
    focus:'TT',holding:'TsTd',nodeIds:['cold-11564-cold-SB','cold-11564-cold-BB','cold-7979-cold-SB','cold-7979-cold-BB'],
    sections:[
      {title:'先換回 Chip EV，看看原本哪兩家都能推',paragraphs:[
        '同樣 30bb，Chip EV 這桌 BTN 加到 5.5bb，兩盲拿 TT 每次都推。換成泡沫前的 6bb，兩盲幾乎各走一邊。這兩組解連尺寸和範圍也有變，先固定在泡沫前這桌找差別。',
        '小盲再放 29.5bb，大盲只要再放 29bb。更重要的是，小盲還要過大盲這一關，三家都能讓他出局。輪到大盲，只有 CO 和 BTN 兩家能跟。小盲的 TT 推比棄牌少約 0.050 獎金 EV，大盲則多約 0.027。這裡用的是原解的獎金單位，不能當作 bb。',
        '往下一格看 99，小盲反而約六成推，但推和棄的獎金 EV 只差 0.00146，可能受收斂誤差影響。先記 TT 在兩盲之間的差別，比精準記 99 推多少有用。'
      ],range:grid('剩 15.2%，兩個盲位面對同一個 6bb，先點 TT 再看 JJ','TT',{'小盲':'cold-11564-cold-SB','大盲':'cold-11564-cold-BB'}),
        chart:figure('third-cold-blinds',0,'這裡比較 TT 直接推的頻率。要判斷一手牌有沒有繼續，還要檢查加到 12bb 的部分。',1)},
      {title:'拿 TT 擋掉的，恰好有一批比你弱的牌',paragraphs:[
        'BTN 拿 ATo 約 72.5% 加到 6bb，十二組裡大約有 8.7 組。你拿兩張 T，就只剩 4.35 組。連 KTo、QTo 一起算，少掉約 5.85 組。拿 99，這三手一組都不擋。',
        'TT 和 99 都沒擋到 AA、KK、QQ 和 AK，所以換成 TT，這批強牌在 BTN 的 3bet 範圍裡占比反而更高。雖然 TT 對整段 3bet 範圍的 equity 仍然比較高，拿去推以後能不能保留這個優勢，還要看哪些牌願意跟。'
      ],range:grid('BTN 面對 CO 的 2bb，看看 ATo、KTo 和 QTo','ATo',{'全桌 30bb':'cold-11564-CO-BTN'}),
        chart:figure('third-cold-blinds',2,'只扣小盲的底牌。這是 BTN 加到 6bb 當下的強牌占比，還沒算他面對全下是否跟注。',1)},
      {title:'換成非對稱碼量，先從開池者看誰能淘汰誰',paragraphs:[
        '第一桌 CO 有 24bb，BTN 有 32bb。第二桌 CO 有 40bb，BTN 有 20bb。都是 CO 開到 2bb、BTN 加到 4.5bb、兩盲棄牌。CO 拿 AJs，第一桌每次跟，第二桌約 97% 加到 9bb。',
        '第一桌，CO 輸了出局，對 BTN 的風險溢價約 14.9%，反過來 BTN 只有約 4.8%。第二桌，CO 輸了還有 20bb，風險溢價只有約 2.6%，BTN 卻接近 16%。這是兩人把有效籌碼打光、不計死錢的比較，不能直接加在這次平跟的底池賠率上。',
        '兩盲的處境也翻轉了。第一桌小盲有 36bb，拿 TT 幾乎每次加到 9bb。第二桌小盲剩 10bb，三家都比他深，TT 每次棄。換成 15bb 的大盲，TT 又幾乎每次推。'
      ],range:grid('只改看兩桌 CO 對 4.5bb 的回應，AJs 留在哪裡？','AJs',{'CO 24bb 對 BTN 32bb':'cold-11617-cold-CO','CO 40bb 對 BTN 20bb':'cold-11601-cold-CO'}),
        chart:figure('third-cold-opener',2,'從左邊位置看右邊位置，數字是打光時比 Chip EV 多需要的 equity。其他座位的碼量也跟著改變。',1,'兩家打光時，誰要承擔較高的風險溢價？')},
      {title:'有了施壓空間，哪些牌反而想留下來平跟？',paragraphs:[
        '40bb 的 CO 連 K4o 都會約一半加到 9bb，43s 卻全部跟。K4o 擋住 KK 和 AK，卻也少了約 1.95 組遇到 9bb 會棄的 KJo。把剩下的總組數也算進去，BTN 的估計棄牌率還是從你拿 43s 的 44.8%，稍微升到拿 K4o 的 45.7%。',
        '更明顯的是平跟的差距。43s 有同花和順子的機會，平跟比棄牌多約 0.089 獎金 EV，加到 9bb 反而低約 0.025。K4o 平跟、加到 9bb 和棄牌都很接近。覆蓋對手以後，仍然要把原本值得平跟的牌留下來。'
      ],range:grid('CO 加到 9bb，BTN 拿 KJo 和 AK 怎麼回應？','KJo',{'BTN 剩 15.5bb':'fu-11601-cold-BTN-R9'})},
      {title:'如果 BTN 只跟，兩盲面對的就是另一種範圍',paragraphs:[
        '回到全桌 30bb，CO 開、BTN 跟。小盲 squeeze 的總頻率，Chip EV 和泡沫前都約 14%。但加到 7bb 左右的部分從 3% 增至約 5.6%，直接推從約 11.2% 降到 8.6%。',
        '泡沫前，99 平跟比全下多約 0.106 獎金 EV，55 推反而比平跟多約 0.023。BTN 平跟的對子裡，99 還能領先約 22 組，55 卻只能領先不到一組。99 留在底池還有價值，55 更願意現在就讓對手棄牌。',
        '小盲加到 7bb，大盲和 CO 都棄。BTN 原本跟進來的 A5s 約 85% 推回去，AJs 卻幾乎全部跟。和剛才 CO 的 43s 一樣，先估放棄平跟的代價，就容易理解為什麼有些牌特別適合拿去加注。'
      ],chart:figure('third-cold-squeeze',2,'只看 BTN 已經平跟的口袋對。拿 99 可以領先一整段小對子，拿 55 就常常落後。',1)},
    ],
    rule:'泡沫前碰到兩家入池，先看第二家是跟還是加注，再數還有幾家能讓你出局。換成自己覆蓋對手，也別只想推。先找一個足以讓對手考慮打光的尺寸，把翻後還有價值的牌留在平跟。'
  },
]);
