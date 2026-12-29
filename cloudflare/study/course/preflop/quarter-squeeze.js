import {unit,grid,figure} from './evidence.js';
import {chart} from '../../lesson-chart.js';

// UTG opens to 2.1bb and HJ flats. BB can call, squeeze to 8.1bb or jam.
const big='x-MTTMRonlyGeneral-25.0-R2.1-F-F-C-F-F-F';

// 512M deals per BB pair, mt19937_64 seeds 281268014 (88) and 281268013 (99).
// Draw legal HJ jam × UTG flat combinations from sq25-BB-R8.1-UTG-C and its
// replies. Weight the board and five earlier folds jointly, retaining UTG's
// cards even when folded. For 99, HJ's AQs has mass .289096 and net +13.0173bb.
// Columns: outcome, probability, BB pot share, pot.
const utgReplies=[
  ['88 · 棄其他牌',.851870,.298647,59.6],['99 · 棄其他牌',.826973,.299020,59.6],
  ['88 · 棄 88',.002681,.152182,59.6],['99 · 棄 99',.017153,.150119,59.6],
  ['88 · 拿 AA 跟',.145449,.173363,76.5],['99 · 拿 AA 跟',.155873,.169782,76.5]
];

export const quarterSqueeze=unit('core-squeeze',[
  {
    id:'squeeze-quarter-price',sources:'squeeze-quarter-caller squeeze-quarter-ace-jack squeeze-quarter-king-jack squeeze-quarter-two-kings',
    focus:'KJs',holding:'KsJs',replayFrom:'x-MTTMRonlyGeneral-25.0-R2.1-F-F-C-F-F-F',
    title:'25bb 擠壓①　一開一跟，值得放棄平跟的牌有哪些？',
    intro:'UTG 開到 2.1bb，HJ 平跟，其他人棄牌到大盲。KJs 和 KQs 推 25bb 的 EV 都是 +1.012bb。結果 KJs 一部分全下，KQs 卻全部平跟。要找出值得擠壓的牌，第一步就要算清楚平跟有多划算。',
    sections:[
      {title:'底池都是 6.7bb，跟注的價格差很多',
        paragraphs:[
          '一開一跟，加上兩盲和前注，底池是 6.7bb。CO 要跟 2.1bb。換到小盲，只要再補 1.6bb。大盲只要再補 1.1bb。假設付完這一次就能攤牌，需要的 equity 各約 24%、19%、14%。',
          '大盲還有另一個優勢。跟完就能看翻牌。小盲跟注後，大盲可以再加注。CO 後面還有 BTN 和兩盲，平跟有可能付完 2.1bb 卻得在翻前棄牌。',
          '這三組解的前兩家也不同。CO 面對 UTG+1 開、HJ 跟，小盲面對 UTG+1 開、CO 跟，大盲面對 UTG 開、HJ 跟。拿來比較價格很有用，但不能把所有差異都歸給自己的位置。'
        ],chart:figure('squeeze-quarter-price',1,'三組都是 25bb，一開一跟後，只有大盲能靠跟注結束翻前行動。',1)},
      {title:'先看 AJo，平跟的人也可能有更好的 A',
        paragraphs:[
          '大盲拿 A♠️J🔷，UTG 開池、HJ 平跟。UTG 拿 AQo、AQs 都會開。HJ 拿 AQo 只有約 56% 平跟，拿 AQs 每次跟。直覺容易以為 UTG 比較常有 AQ。',
          '但 HJ 平跟的範圍小很多。用手牌組合數乘上各自的行動頻率，扣掉已知的 A♠️J🔷 和兩家互相衝突的牌，UTG 有 AQ 約 5.7%，HJ 有 AQ 卻接近 9%。',
          '這時大盲拿 AJo 平跟能多賺約 0.70bb，直接推只賺約 0.16bb。跟注比推多賺約 0.54bb。換成 AQo，平跟賺 1.40bb，全下賺 2.17bb。兩手都擋到一張 A，但 AQo 遇到另一手 AQ 多半能平分底池，AJo 被 AQ 跟注卻很吃虧。'
        ],range:grid('UTG 開池、HJ 平跟，再看大盲的選擇','AJo',{'大盲':big,'HJ 對 UTG':'d25-UTG-HJ-2'},1)},
      {title:'兩手同花 K，同樣能推，平跟的收益差在哪裡？',explains:['squeeze-quarter-king-jack'],
        paragraphs:[
          '大盲拿 KJs 平跟賺 0.924bb，換成 KQs 賺 1.262bb。KQs 中頂對時，可以向哪些牌拿價值？大盲拿著一張 Q，UTG 還有三組 QJs 會開池。HJ 不會拿 QJs 平跟，但扣掉大盲手上的 K，還有三組 KJs 會跟。翻牌出 K，KQs 希望碰到 HJ 的 KJs。換成自己拿 KJs，對上 KQ 就得考慮反向隱含賠率。',
          '兩手直接推都賺 1.012bb。對 KQs，推就放棄了約 0.25bb。對 KJs，推比跟多賺約 0.09bb，加到 8.1bb 又和推幾乎一樣。最後 KJs 約 58% 加到 8.1bb、42% 推，KQs 每次都平跟。',
          '這個差距也跟位置有關。保持 UTG 開池、HJ 平跟，改從 BTN 做決定。KJs 推只比平跟多賺 0.04bb，KQs 平跟也只比推多賺 0.01bb。換到大盲，少付 1bb 又能確定看到翻牌，才會看到 KQs 平跟有這麼大的優勢。'
        ],chart:figure('squeeze-quarter-king-jack',1,'固定 UTG 開、HJ 跟、大盲做決定。推的 EV 一樣，差別來自平跟。')},
      {title:'KQs 更常讓兩家棄牌，為什麼全下沒有比較賺？',explains:['squeeze-quarter-two-kings'],
        paragraphs:[
          '拿 KQs 推，兩家都棄牌約 56%，KJs 約 53%。多擋掉一部分 QQ、AQ，確實讓 KQs 更容易直接拿到底池。',
          '假設 UTG 棄牌，單看 HJ 願意跟注的 AQ。拿 KJs 時，HJ 還有約 10.70 組 AQ，K、J 都有機會讓你反超，對這些 AQ 約有 39.8% equity。換成 KQs，雖然只剩約 8.02 組 AQ，翻出 Q 卻常要輸踢腳，對這些 AQ 的 equity 也降到 29.1%。',
          '把 HJ 其他會跟的牌也加回來，只有 HJ 跟注時，KJs 約有 37% equity，KQs 約 34%。兩家都跟的情況不到 2%。只看至少有一家跟注的牌局，KQs 平均虧 6.13bb，KJs 虧 5.27bb。比較常直接拿下底池的好處，剛好被攤牌的損失抵銷。'
        ],range:grid('大盲推 25bb，UTG 棄牌後，HJ 怎麼跟？','AQo',{'HJ 跟注全下':'sq25-BB-RAI-UTG-F'},1),
        chart:figure('squeeze-quarter-two-kings',5,'這裡只計算至少一家跟注的牌局，排除兩家都棄牌的收益。',2)},
      {title:'移到小盲，換開池者還要重新分配',
        paragraphs:[
          '同樣是 HJ 平跟，小盲拿 AJs，UTG 開池時平跟和加到 7.6bb 都賺約 0.69bb，推約賺 0.65bb。換成 UTG+1 開池，加到 7.1bb 和推都能賺約 0.95bb，平跟只有約 0.88bb。',
          '小盲平跟還得面對身後的大盲。對手範圍一換，平跟的收益追不上兩種加注。值得調整的是要不要放棄平跟。至於加到 7.1bb 或直接推，兩者只差 0.003bb。'
        ],range:grid('25bb，小盲拿 AJs，固定 HJ 平跟','AJs',{'UTG 開':'sq-d25-UTG-HJ-SB','UTG+1 開':'sq-d25-UTG+1-HJ-SB'})}
    ],
    rule:'先算平跟要補多少、後面還有誰能再加注。再比較全下能打掉哪些牌，以及被跟注時的收益。兩手同樣能靠全下獲利，優先拿放棄平跟代價較小的那手。'
  },
  {
    id:'squeeze-quarter-behind',sources:'squeeze-quarter-sb-flat squeeze-quarter-nines squeeze-quarter-last-nine squeeze-quarter-suited-price squeeze-quarter-last-king squeeze-quarter-last-sevens',
    title:'25bb 擠壓②　面對全下，跟注之後誰還能跟進來？',
    intro:'UTG+1 開到 2.1bb，HJ 平跟，CO 直接推 25bb。BTN 拿 AQs 棄牌，換到小盲卻能跟。兩個位置只差半個大盲，還有一個容易忽略的差別。BTN 要先決定，小盲卻已經看到 BTN 棄牌。',
    sections:[
      {title:'先用單挑價格當起點',explains:['squeeze-quarter-sb-flat'],
        paragraphs:[
          'BTN 還沒投錢，要跟 25bb。小盲跟 24.5bb，大盲跟 24bb，輪回 UTG+1 只要跟 22.9bb。先假設各自跟完以後都沒人再跟，打平需要的 equity 大約是 44.1%、43.6%、43.1%、41.9%。',
          'BTN 拿 AQs 跟注比棄牌少賺約 0.26bb。小盲已經知道 BTN 棄牌，拿同一手跟注反而多賺約 0.11bb。這裡有價格的差異，也有後面還剩幾家可能跟的差異。',
          '特別留意前兩家的位置。CO 推完，BTN 做決定時，兩盲、UTG+1、HJ 都還沒回應。不能只用 AQs 對 CO 一家估計勝率就跟。',
          '25bb，UTG+1 開到 2.1bb，CO 跟，SB 直接推。BB 拿 AJs 再補 24bb，若只剩單挑，打平需要約 43.5% 勝率。BB 棄牌後，UTG+1 拿 AJs 只要補 22.9bb，還少了一家可能跟注的人。原解讓 BB 棄牌，卻讓 UTG+1 跟注。'
        ],range:grid('CO 擠壓全下 25bb，每次都讓中間的人棄牌','AQs',{BTN:'sq25-CO-RAI-BTN',小盲:'sq25-CO-RAI-SB',大盲:'sq25-CO-RAI-BB'})},
      {title:'都已經投了 2.1bb，開池和跟注的人差在哪裡？',
        paragraphs:[
          'BTN 和兩盲都棄牌後，UTG+1 拿 KQs 跟注比棄牌少賺約 0.55bb。UTG+1 一棄牌，HJ 拿 KQs 就接近打平，有約四成跟注。兩個人付的籌碼完全一樣。',
          'HJ 這次可以確定只有 CO 一家。UTG+1 卻仍然有機會遇到 HJ 拿強牌跟進來。同一桌換成 99，也可以比較兩個決策。大盲還要補 24bb，UTG+1 和 HJ 都能再跟，跟注比棄牌少賺 0.10bb。輪到 UTG+1，只要補 22.9bb，後面也只剩 HJ，跟注就多賺 0.77bb。',
          '再看 UTG+1 開池、CO 平跟、小盲推 25bb、大盲棄牌。UTG+1 拿 KQs 每次都棄，輪到 CO 收尾時，同一手 KQs 約 98% 跟注。如果小盲只加到 7.1bb，UTG+1 拿 KQs 還可以選擇跟注看翻牌，結果約 64% 跟注、36% 推，完全不棄牌。'
        ],range:grid('CO 全下，先看 UTG+1，再看他棄牌後的 HJ','KQs',{'UTG+1':'sq25-CO-RAI-UTG+1','HJ':'sq25-CO-RAI-UTG+1-F'})},
      {title:'還有一家沒決定，99 單挑的利潤剩多少？',
        paragraphs:[
          '換另一桌，UTG 開到 2.1bb、HJ 平跟、大盲推 25bb。UTG 拿 99 要補 22.9bb。考慮已棄牌玩家可能拿走的底牌後，估計 HJ 約 9% 也會跟注。',
          'HJ 棄牌時，最後底池 53.6bb，99 約能分回 44.6%，扣掉成本後多賺約 1.01bb。HJ 跟注時，底池增加到 76.5bb，99 卻只分回約 17%，跟注比棄牌少賺約 9.9bb。',
          '把 91% 的 +1.01bb 和 9% 的 −9.9bb 合起來，結果只多賺約 0.03bb。原解跟注比棄牌多 0.008bb。兩者都已經接近打平。光看比較常發生的單挑，會高估這手的跟注價值。'
        ],chart:figure('squeeze-quarter-last-nine',4,'UTG 拿 99，分開估計 HJ 棄牌和跟注的結果。三家這一列已經扣掉 22.9bb。',1)},
      {title:'把 HJ 可能跟進來的牌找出來',
        paragraphs:[
          'UTG 已跟大盲的全下，HJ 再跟，光是 AA 就約有 3.83 組。TT、JJ、QQ、KK 分別只有約 1 到 1.5 組。先平跟的人，最後願意再打光的牌可能非常強。',
          '所以一樣是拿 99，面對不同擠壓位置不能只比價格。先問最後還有誰沒棄，接著看他原先會不會平跟 AA、KK。能慢打到這裡的強牌，正是最容易讓邊緣跟注轉虧的那一段。'
        ],range:grid('大盲推 25bb，UTG 棄牌或跟注後，HJ 的跟注範圍','TT',{'UTG 棄牌':'sq25-BB-RAI-UTG-F','UTG 跟注':'sq25-BB-RAI-UTG-C'})}
    ],
    rule:'先算只有一家時能賺多少，再估計多一家跟注會少賺多少。就算不到一成會打三人底池，輸掉的金額夠大，也能讓原本舒服的跟注變成接近打平。'
  },
  {
    id:'squeeze-quarter-ten-block',sources:'squeeze-quarter-three-folds squeeze-quarter-swap squeeze-quarter-five-queen',
    focus:'TT',holding:'TsTd',replayFrom:'sq25-CO-R7.1-BTN',
    title:'25bb 擠壓③　後面還沒入池的人，怎麼挑 Cold 4b jam？',
    intro:'UTG+1 開到 2.1bb，HJ 跟注，CO 加到 7.1bb。BTN 拿 TT 棄牌，AQs 卻推 25bb。如果 CO 直接推，兩手剛好對調。先分清楚跟注和再加注各自面對哪一段範圍，再看大盲遇到小盲擠壓時，99 和 TT 的順序為什麼也會顛倒。',
    sections:[
      {title:'跟注全下就得攤牌，主動推還可能直接拿下底池',
        paragraphs:[
          'CO 直接推，BTN 用 TT 跟注比棄牌多賺 3.12bb，拿 AQs 跟卻少賺 0.26bb。換成 CO 加到 7.1bb，BTN 再推，TT 少賺 0.12bb，AQs 多賺 0.24bb。',
          '先看 CO 的兩個尺寸。99 和 TT 分別約 95%、88% 直接推，KK 和 AA 每次都加到 7.1bb。TT 面對全下會遇到較多小對子和兩張高牌。CO 只加到 7.1bb 時，TT 再推就得面對更多大對子。',
          '這組解的 BTN 面對 7.1bb 只有棄牌和全下兩個選項。BTN 推 25bb，要兩盲和原本入池的三家都棄牌，才能直接拿下底池。如果 BTN 和小盲棄牌，改由大盲考慮全下，少補 1bb，還沒回應的也只剩三家。這次 TT 和 AQs 都能推，分別比棄牌多賺 0.19bb 和 0.68bb。'
        ],range:grid('BTN 還沒入池，面對 CO 的兩種擠壓尺寸','TT',{'加到 7.1bb':'sq25-CO-R7.1-BTN','推 25bb':'sq25-CO-RAI-BTN'})},
      {title:'AK 和大對子，AQs 希望擋掉哪一群？',
        paragraphs:[
          '拿 TT，CO 加到 7.1bb 的範圍裡約有 18.6 組 JJ 以上。改拿 AQs，AA 和 QQ 各少三組可用的底牌，再乘上加注頻率，剩下約 13.4 組 JJ 以上。',
          '同時 CO 還有約 3.7 組 AK，拿 AQs 會降到約 2.8 組。對 AQs 而言，少遇到 AA、QQ、AK，都能改善全下被跟注的結果。真正要檢查的是，擋掉的有多少原本就不會棄牌。',
          '用大盲全下、只有 CO 可能跟注的簡化情境算一次。大盲再投入 24bb，假設被跟注時有 30% equity，平均虧 24 − 55.7 × 30%＝7.29bb。直接贏能拿到 13.8bb，約有 34.6% 的機會直接贏就打平。反過來，輪到 CO 考慮跟注時，只要拿 17.9bb 去爭 55.7bb，所需 equity 是 32.1%。這兩個比例分別回答推需要多少棄牌率、跟需要多少勝率。'
        ],chart:figure('squeeze-quarter-swap',3,'扣掉 BTN 的手牌，依 CO 原本加到各尺寸的頻率加權。兩欄的差距比單看 CO 整體擠壓率更有用。')},
      {title:'會擋到對方棄牌的組合，也要扣回來',
        paragraphs:[
          '換成 UTG+1 開池、CO 跟注、小盲擠到 7.1bb。大盲拿 99 幾乎全推，TT 卻只推約 6.5%。單看攤牌，TT 對小盲整個 7.1bb 範圍有約 45% equity，99 只有約 43%。',
          '但小盲面對大盲全下、前面兩家都棄牌後，會棄掉 ATo、KTs 等牌。大盲拿 TT 擋掉約 2.09 組小盲會棄的牌，99 只擋掉約 1 組。可跟注的組合也有差，但差距只有約 0.26 組。',
          '把前面兩家也算進去，估計 TT 能讓三家都棄牌約 32.3%，99 約 33.9%。用底池的 13.3bb 乘上這段差距，99 平均每次推就多出約 0.21bb。',
          '拿 TT 時，前面兩家都棄牌約 80.59%。等到真的輪回小盲，他棄牌的機會約 32.33% ÷ 80.59%＝40.1%。小盲棄牌四成，跟大盲能直接贏三成多，說的是同一手牌，只是後者還要算進前兩家可能跟注。'
        ],range:grid('小盲擠到 7.1bb，大盲的 Cold 4b jam','TT',{大盲:'sq25-SB-R7.1-BB'},1)},
      {title:'比較最後結果，哪些數字值得記？',
        paragraphs:[
          '大盲推 25bb，88 相對棄牌少賺約 0.20bb，99 多賺 0.04bb，TT 少賺 0.09bb，JJ 多賺約 1bb。99 和 TT 被跟注時的勝率也有差異，剛才的 0.21bb 只解釋三家都棄牌的部分。',
          '兩手都在分界附近，TT 仍有少量全下，頻率和 EV 的落差也可能包含收斂誤差。牌桌上更實用的是分清楚 JJ 和 88 的距離，拿 99、TT 再查擠壓者有多少 ATo、KTs 會棄。'
        ],chart:figure('squeeze-quarter-ten-block',1,'JJ 推的收益明顯高於其他三手。99 和 TT 的順序不能直接套到不同的擠壓範圍。')}
    ],
    rule:'還沒入池就遇到 squeeze，先比較對手的全下和非全下兩段。想做 Cold 4b jam，把擋掉的跟注和棄牌分開數，特別留意自己是否剛好擋掉對方拿來加注再棄牌的踢腳。'
  },
  {
    id:'squeeze-quarter-twice',sources:'squeeze-quarter-aces squeeze-quarter-ace-queen squeeze-quarter-last-ten squeeze-quarter-flat-jacks',
    focus:'99',holding:'9s9d',replayFrom:'sq25-CO-R7.1-UTG+1-F',
    title:'25bb 擠壓④　先平跟的人，看到開池方再跟一次該怎麼調整？',
    intro:'UTG+1 開到 2.1bb，你在 HJ 拿 99 平跟，CO 擠到 7.1bb，後面三家都棄牌。UTG+1 棄牌，HJ 約 85% 推回去。UTG+1 改成跟注，現在底池更大，反而只剩約 6% 全下。多出的 5bb 附帶了什麼資訊？',
    sections:[
      {title:'多了 5bb，先看 UTG+1 拿哪些牌跟注',explains:['squeeze-quarter-aces'],
        paragraphs:[
          'UTG+1 棄牌，HJ 再補 5bb，底池是 18.8bb。若 UTG+1 跟注，HJ 補同樣 5bb，底池增加到 23.8bb。假設接下來不再下注，打平需要的 equity 從約 27% 降到 21%。',
          '這兩種局面的最大差別，是 UTG+1 約 76% 棄牌、23% 全下，只有約 1.4% 選擇跟注。願意跟這 5bb 的牌裡有 AA、JJ、AQo、AJs。你看到的已經是非常窄的一段。',
          'UTG+1 棄牌時，99 推只要打掉 CO 一家的牌就能贏。UTG+1 跟注後，兩家都有機會跟，其中一家還可能拿 AA 慢打。',
          '如果是 CO 先跟 UTG+1 的 2.1bb，SB 擠到 7.1bb，前面的人都棄牌，CO 手裡還可能有 AA。它原本約八成平跟，現在每次都只補 5bb。底池 18.3bb，後手 17.9bb，又有位置，不急著在翻前打光。'
        ],range:grid('UTG+1 面對 CO 的 7.1bb 擠壓','AA',{'UTG+1':'sq25-CO-R7.1-UTG+1'})},
      {title:'固定 HJ 的 99，比較三種回應',
        paragraphs:[
          'UTG+1 棄牌，99 平跟和推各賺約 0.91bb，兩者差 0.002bb。換成 UTG+1 跟注，99 再推已經接近打平，平跟還能多賺約 0.11bb。',
          '如果 UTG+1 直接推，HJ 只剩跟注全下或棄牌。這時 99 跟注會比棄牌少賺約 3.21bb。HJ 自己推還可能讓 CO 棄牌直接贏，現在起碼得贏過 UTG+1 才能拿到底池。',
          '這裡前位平跟的情況很少發生，99 在原解仍有部分棄牌。判斷方向用 EV 較可靠，細小的混合比例可能受收斂影響。'
        ],range:grid('HJ 已經平跟 2.1bb，前位如何回應 CO？','99',{'前位棄牌':'sq25-CO-R7.1-UTG+1-F','前位跟注':'sq25-CO-R7.1-UTG+1-C','前位全下':'sq25-CO-R7.1-UTG+1-RAI'})},
      {title:'比較 99 和 TT，差的可能是一整段能打贏的牌',explains:['squeeze-quarter-last-ten','squeeze-quarter-flat-jacks'],
        paragraphs:[
          '再看 UTG 開池、HJ 跟注、大盲加到 8.1bb，UTG 平跟。HJ 拿 99 推少賺 0.62bb，換 TT 推卻多賺 0.58bb。兩手都擔心 JJ 以上，差別在誰還有 99。',
          '拿 TT 全下，真正能向誰的 99 拿價值？大盲加到 8.1bb 的範圍裡有 2.51 組 99，但遇到全下只跟約 6%，剩 0.16 組。大盲棄牌後，UTG 平跟的 1.69 組 99 卻有 1.66 組會跟到底。如果大盲先跟了，UTG 就只拿 AA 跟注。',
          '先看大盲棄牌這條線。自己拿 99，UTG 的 99 只剩六分之一，遇到也多半平分底池。換成 TT，不但保留對手的 99，還有約 82% 的勝率。只按 UTG 會跟注的手牌和頻率估算，99 對這整段範圍約有 35.5% equity，TT 約有 41.9%。',
          '再把 UTG 的動作改成全下。HJ 這時拿 TT 跟注少賺約 0.41bb。前位願意先推的牌裡，TT 能領先的中對就減少了。',
          '如果 UTG 棄牌，HJ 拿 TT 推只比跟多賺 0.013bb，換成 JJ 卻是平跟多賺 0.108bb。看大盲會拿哪些牌加到 8.1bb 就容易理解。對 TT 來說，AJo、KJs 都有兩張高牌。對 JJ 來說，這兩手只剩一張高牌，翻牌出 J 還能讓對手中一對，自己中暗三條。',
          '換成 UTG+1 開池，HJ 拿 JJ 只有約 22% 先跟到 2.1bb。這約 1.32 組遇上 BTN 擠壓全下、UTG+1 棄牌時也要棄牌，換成 BB 推卻可以跟。比較 JJ 和 TT 以前，先確認是誰在推。'
        ],range:grid('HJ 推 25bb，誰會拿 99 跟注？','99',{'大盲':'sq25-BB-R8.1-UTG-C-RAI','大盲棄，UTG':'sq25-BB-R8.1-UTG-C-RAI-F','大盲跟，UTG':'sq25-BB-R8.1-UTG-C-RAI-C'},1),
        chart:figure('squeeze-quarter-last-ten',2,'固定 UTG 已跟到 8.1bb，從 99 換成 TT，平跟和推都轉為獲利。',2)},
      {title:'A、Q 兩張大牌還要看花色',explains:['squeeze-quarter-ace-queen'],
        paragraphs:[
          '同樣面對大盲加到 8.1bb。UTG 棄牌，HJ 拿 AQo 只要再補 6bb 就能爭 19.8bb。雖然對大盲的範圍只有約 46% equity，平跟比棄牌多賺 0.915bb，推也多賺 0.918bb。UTG 跟注，AQo 再跟反而少賺約 0.45bb。換成 AQs，平跟仍能多賺 1.26bb。',
          '不管 HJ 拿哪一手，扣掉手上的 A，UTG 平跟的範圍裡都還有 1.95 組 AA。換成看 UTG 的 AQo，自己拿 AQs 時，對方約有 1.91 組，拿 AQo 時約有 2.23 組。兩家都是 AQ，多半要平分底池，但拿 AQs 還有機會靠最大同花獨贏。多一個人一起看翻牌，能做出最大同花也更有價值。'
        ],chart:figure('squeeze-quarter-ace-queen',1,'前位跟注後，三手的平跟 EV 都下降，只有 AQs 仍明顯獲利。')}
    ],
    rule:'平跟後再遇到擠壓，先看開池者棄牌、跟注還是反推。多一家跟注，跟注的價格會更好，推回去卻要多打掉一家。想讓 suited broadway 跟著看翻牌、想拿口袋對直接打光，得分開評估。'
  },
  {
    id:'squeeze-quarter-open-stays',sources:'squeeze-quarter-king-ten squeeze-quarter-queen-ten squeeze-quarter-last-queen squeeze-quarter-button-ace squeeze-quarter-big-ace squeeze-quarter-big-nines',
    focus:'AQo',holding:'AsQd',replayFrom:'sq25-CO-R7.1-UTG+1-F-RAI',
    title:'25bb 擠壓⑤　做完 squeeze，是誰推回來？',
    intro:'UTG+1 開池，HJ 平跟，CO 拿 AQo 擠到 7.1bb。原本平跟的 HJ 現在推 25bb，CO 還差 17.9bb。先看 UTG+1 剛才棄牌還是跟注。UTG+1 多跟 5bb，跟注的價格變好，AQo 卻從每次都跟變成幾乎都棄。',
    sections:[
      {title:'先固定 HJ 推，找出多跟一次的影響',
        paragraphs:[
          'UTG+1 棄牌，HJ 再推，CO 約 71% 跟注。UTG+1 先跟到 7.1bb，HJ 再推，CO 只剩約 50% 跟注。拿 AQo，前一種跟注多賺 4.06bb，後一種卻少賺 0.28bb。',
          '先看 HJ 的全下範圍。扣掉 CO 手上的 AQo，前位棄牌時 TT 以上約占 39%，前位跟注時卻占約 70%。原本 HJ 推只需要讓 CO 棄牌，現在還要顧慮 UTG+1 也可能投入剩下的籌碼。',
          'CO 跟注全下之後，UTG+1 還能再跟。這裡不能把多出來的 5bb 只當成死錢，它既影響 HJ 的推牌範圍，也可能把這次跟注變成三人攤牌。'
        ],range:grid('CO 擠到 7.1bb，HJ 反推，先看前位的動作','AQo',{'前位棄牌':'sq25-CO-R7.1-UTG+1-F-RAI','前位跟注':'sq25-CO-R7.1-UTG+1-C-RAI'})},
      {title:'如果是還沒入池的人直接推呢？',explains:['squeeze-quarter-queen-ten','squeeze-quarter-button-ace','squeeze-quarter-last-queen'],
        paragraphs:[
          '一樣是 CO 擠到 7.1bb。這次不用等到 HJ，先有 BTN、小盲或大盲其中一家直接推，其他人都棄牌。CO 拿 AQo，依序需要約 31.6%、31.9%、32.1% equity。',
          '遇到 BTN 推，從原解跟注 EV 反推只有約 28.5%。小盲推約 31.7%，大盲推約 32.1%。BTN 這一段 AK 約占 37%，大盲約 30%，還多了 TT、A5s 和 KQs。AQo 能打贏的組合變多，面對大盲全下就接近打平。',
          '同樣面對 BTN 推，換個位置看 JJ。兩盲跟 UTG+1 都棄牌，先前平跟的 HJ 要補 22.9bb，身後還有 CO，跟注少賺 0.99bb。HJ 棄牌後，做過 squeeze 的 CO 拿 JJ 只需補 17.9bb，又能確定單挑，跟注反而多賺 4.34bb。',
          'AKo 也有類似的差別。BTN 推回來，小盲拿 AKo 跟注要虧 2.568bb。等其他人都棄牌，已經放了 7.1bb 的 CO 拿 AKo 就能跟。'
        ],chart:figure('squeeze-quarter-last-queen',6,'其他人都已經棄牌，只比較誰推回 25bb。每一家都有自己的價格和跟注所需的 equity。')},
      {title:'換成開池方反推，別忘了自己已經放了多少',explains:['squeeze-quarter-king-ten'],
        paragraphs:[
          '還是 25bb，換成自己拿 KTs 做 squeeze。開池方推，平跟方棄牌。CO 原先加到 7.1bb，跟注比棄牌只多賺約 0.01bb。小盲加到 7.1bb，跟注能多賺約 0.83bb。大盲加到 8.1bb，跟注能多賺約 0.34bb。',
          '三組不是完全相同的對局。CO 面對 UTG+1 和 HJ，小盲面對 UTG+1 和 CO，大盲面對 UTG 和 HJ。扣掉 KTs，開池方推的組合中 TT 以上依序占約 44%、31%、40%。價格接近時，還是要找出自己最不想碰到的牌有多少。',
          '同一桌小盲擠到 7.1bb，改成大盲推，UTG+1、CO 都棄牌。小盲拿 KTs 跟注反而少賺 0.04bb，QTs 卻多賺 0.12bb。KTs 雖然擋掉四組 AK，碰上剩下的 AK 卻只剩一張不被壓制的 T。QTs 對 AK 還有 Q、T 兩張能中。只看擋掉幾組，會漏掉兩手攤牌勝率的差異。'
        ],chart:figure('squeeze-quarter-king-ten',6,'開池方推、原本平跟者棄牌後，KTs 對這三個全下範圍的跟注 EV。')},
      {title:'換成大盲做 squeeze，為什麼 88 比 99 更常跟？',explains:['squeeze-quarter-big-ace','squeeze-quarter-big-nines'],
        paragraphs:[
          'UTG 開到 2.1bb，HJ 平跟，大盲加到 8.1bb。UTG 跟注，HJ 再推 25bb。這時大盲拿 88 約 88% 會跟注，換成 99 卻只跟約 6%。原解裡，88 跟注比棄牌多賺 0.247bb，99 少賺 0.077bb。',
          '從 88 換成 99，多贏了 HJ 哪些牌？切到 HJ 的範圍看一下。他雖然會拿 88 和 99 平跟開池，但這次兩手都不會再推。全下的對子最小是 TT，其他只有 AQs。',
          '所以 99 和 88 一樣，落後 HJ 全下的每一手對子，也沒擋到任何一組全下。只算對 HJ 的權益，兩手都在 29% 左右。接下來還得看 UTG 拿什麼跟到 8.1bb，又會拿什麼繼續跟。',
          '換成大盲拿 AQo，先看 HJ 把 AA 放在哪裡。UTG 棄牌時，HJ 拿 AA 每次都只跟到 8.1bb，全下範圍裡一組 AA 都沒有。大盲拿 AQo 跟注 HJ 的全下能多賺 6.45bb。UTG 先跟注，HJ 拿 AA 就每次都推，大盲拿 AQo 跟注反而少賺 0.28bb。'
        ],range:grid('大盲怎麼跟？HJ 拿什麼推？','99',{'大盲':'sq25-BB-R8.1-UTG-C-RAI','HJ':'sq25-BB-R8.1-UTG-C'}),
        chart:figure('squeeze-quarter-big-nines',2,'HJ 推回來的 12.12 組牌，約七成是 TT 以上的對子，三成是 AQs。',1)},
      {title:'換到 UTG，底池變大，77 反而要棄牌',
        paragraphs:[
          '還是同一桌。UTG 拿 77 面對大盲的 8.1bb，只有 0.4% 會跟。先把這少數跟注的牌留下來，看看 HJ 全下以後，大盲的決定有多重要。',
          '大盲棄牌，他放的 8.1bb 都留在底池。UTG 補 16.9bb，跟 HJ 爭 59.6bb，打平需要 28.36%。原解裡 77 每次都跟，跟注比棄牌多賺 0.948bb。把 16.9bb 加回去，平均能分回 17.848bb，約占底池的 29.95%。',
          '大盲也跟，UTG 同樣只要補 16.9bb，這次能爭 76.5bb，打平只需要 22.09%。可是大盲拿 JJ 以上的對子都願意跟，兩張高牌只剩 AKs 和 AQs。77 平均只能分回 20.25%，跟注少賺 1.406bb，這次全部棄牌。',
          '大盲多放的 16.9bb 讓打平門檻從 28% 降到 22%，77 實際能分回的比例卻從 30% 掉到 20%。再看整張圖，連 QQ 都不夠跟，UTG 只剩 AA 跟注。'
        ],range:grid('HJ 全下以後，UTG 拿什麼跟注？','77',{'大盲棄牌':'sq25-BB-R8.1-UTG-C-RAI-F','大盲跟注':'sq25-BB-R8.1-UTG-C-RAI-C'}),
        chart:figure('squeeze-quarter-big-nines',12,'UTG 最後行動，跟注就攤牌。用跟注與棄牌的 EV 差加回 16.9bb，再除以跟完的底池。',2)},
      {title:'回到大盲，UTG 棄了哪兩張牌也有差',
        paragraphs:[
          'UTG 拿 99 有 28.2% 跟到 8.1bb，拿 88 只有 4.8%。你拿 9♠️9🔷，UTG 原本六種 99 只剩 9❤️9☘️。你拿 88 也會擋掉五種 88，但 UTG 本來就很少拿 88 走到這裡。',
          '這會影響兩件事。第一，大盲跟注全下以後，UTG 的 99 和 88 都會棄牌。你擋掉比較多會棄的 99，AA 一組都沒少，UTG 再跟的機會就比較高。',
          '第二，UTG 偶爾剛好拿到剩下兩張 9，兩張都棄了。你只要跟 HJ 單挑，卻已經沒有 9 可以中 set。按各家範圍重新配牌，假設大盲在這裡跟注，拿 99 約每 58 次就遇到一次這種情況，拿 88 則約每 373 次才遇到一次。'
        ],chart:figure('squeeze-quarter-big-nines',4,'同樣擋掉五種花色組合，UTG 拿 99 和 88 跟到 8.1bb 的頻率不同，扣掉的加權組數也不同。')},
      {title:'同樣是 UTG 棄牌，怎麼還會差將近 9bb？',
        paragraphs:[
          '固定大盲拿 99，補 16.9bb 跟注。把 UTG 棄牌的牌局分成兩組。UTG 棄掉 99 以外的牌時，大盲平均能分回 59.6bb 底池的 29.9%，跟注約賺 0.92bb。UTG 剛好棄掉另外兩張 9，大盲平均只分到約 15%，跟注反而要虧 7.95bb。',
          '比較意外的是，連 UTG 拿 AA 跟進來，大盲都沒虧這麼多。這時還有機會中 set，三人池又有 76.5bb。大盲平均分到約 17%，跟注約虧 3.91bb。',
          '做決定時看不到 UTG 的牌，得把每種結果的損益乘上它出現的機率。大盲拿 99，UTG 棄掉另外兩張 9 的機率約 1.7%。把這些牌局平均虧的 7.95bb 攤到每次跟注，光這一項就虧了約 0.14bb。換成 88，UTG 只有約 0.27% 會棄掉另外兩張 8，這一項只虧約 0.02bb。',
          '把三種結果加起來，估計 88 跟注多賺 0.216bb，99 只多賺 0.016bb。這次試算和原解都看得出 88 比 99 好跟。不過 99 在原解裡跟注要虧 0.077bb，和試算相差 0.093bb，目前還無法確定原因。',
          '那 99 靠什麼賺錢？把同一批牌局改按 HJ 的手牌來分。碰到 TT 以上的對子，大盲跟注平均虧 5.27bb。碰到 AQs，平均賺 13.02bb。大約 29% 的時候會遇到 AQs，賺的剛好夠補回碰到大對子時的損失。',
          '實戰遇到先平跟再推的對手，先看他會不會拿 AQs 這類牌推，再看他最小會推到哪一對。要是他連 88 都會推，99 就多贏一批對子，這桌的跟注順序未必適用。'
        ],chart:chart('大盲跟注全下，把 UTG 的三種情況分開算',()=>utgReplies.map(([label,rate,share,pot])=>
          [label,+(rate*(pot*share-16.9)).toFixed(3)]),
          '每列先標大盲的手牌，再標 UTG 的動作。每手模擬 5.12 億次，計入前面五家棄牌的資訊。圖上的損益都已乘上出現機率，同一手牌的三列可以直接相加。',null,'bb',2)}
    ],
    rule:'有人平跟後再全下，先看他保留了哪些大對子。多一家跟注，底池雖然變大，還得比較自己的權益掉了多少。兩手對子都打不贏對手最小的對子時，再看哪一手更常擋掉對手會棄的牌。'
  },
  {
    id:'squeeze-quarter-paid-tens',sources:'squeeze-quarter-paid-jacks squeeze-quarter-paid-blinds squeeze-quarter-paid-last squeeze-quarter-paid-small-jacks squeeze-quarter-last-jack squeeze-quarter-last-pair squeeze-quarter-last-suits squeeze-quarter-king-queen squeeze-quarter-queens',
    title:'25bb 擠壓⑥　已經一家推、一家跟，口袋對還能贏誰？',
    intro:'UTG+1 開到 2.1bb，後面一家平跟，接著一家推 25bb，又有一家跟。你拿 TT，底池已經很大。三組解裡，只有底池最小的那一組能跟。先把推和跟兩個範圍分開看，才知道價格改善的同時，哪一家的大對子也變多了。',
    sections:[
      {title:'先固定開池方，換成三種推和跟',explains:['squeeze-quarter-last-jack'],
        paragraphs:[
          '前兩桌都是 HJ 平跟、CO 全下。第一桌 BTN 跟注，兩盲都棄牌。第二桌是 BTN 和小盲棄牌、大盲跟注。第三桌改成 CO 平跟、小盲推、大盲跟。三桌輪回 UTG+1 都要再補 22.9bb。',
          '第一桌原先放在桌上的盲注都留在底池，第三桌兩盲自己都打光了，額外的死錢最少。但拿 TT，前兩桌跟注分別少賺 1.77bb、1.18bb，第三桌卻能多賺 1.48bb。AKo 也只有第三桌跟。',
          '換成 JJ 三桌都跟，還是第三桌最賺。這個差異有多大？第一桌跟注約多賺 3.42bb，第三桌約多賺 5.58bb。',
          '這裡還不能拿跟注的 EV 直接反推三人攤牌勝率。以第一桌為例，UTG+1 跟完底池是 79.6bb，HJ 還能補 22.9bb。若 HJ 也跟，最後要爭的是四人底池 102.5bb，對手的範圍也會不同。',
          '25bb，UTG+1 開、HJ 跟，CO 擠到 7.1bb。UTG+1 拿 JJ 約 92.5% 直接推，只有 7.5% 先跟。這 0.45 組若再遇 HJ 全下，得先看 CO 有沒有跟注。CO 棄牌，原本的 7.1bb 留在底池。CO 跟注，最後的底池更大，卻得同時贏過兩家。'
        ],range:grid('UTG+1 開池，後面兩家已經打光','TT',{'CO 推 BTN 跟':'quarter-CO-BTN-paid-UTG+1','CO 推 BB 跟':'quarter-CO-BB-paid-UTG+1','SB 推 BB 跟':'quarter-SB-BB-paid-UTG+1'},1)},
      {title:'先看至少一家有大對子的機率',explains:['squeeze-quarter-paid-jacks','squeeze-quarter-paid-last','squeeze-quarter-paid-blinds'],
        paragraphs:[
          '拿 TT，依兩人拿各手牌推或跟的比例加權，排除彼此搶到同一張牌的組合。估計至少一家拿 JJ 以上，第一桌約 66%，第二桌約 61%，第三桌降到約 49%。',
          'TT 對上兩手大牌，有機會靠一對贏到底。只要其中一家拿到更大的對子，TT 想反超就常常需要中暗三條。兩桌底池只差 1.5bb，大對子出現的比例卻相差超過 10%，對 TT 的影響大得多。',
          '往下換 99，第三桌至少一家有 TT 以上的機率又升到約 62%。所以開池方可以把 TT 放進跟注，不代表再下一對也能一起跟。',
          '同樣看到一推一跟，先認出跟注的是誰。25bb，UTG+1 開池，HJ 跟，CO 全下。若是 BTN 先跟，他只留 TT 以上和 AK，HJ 原本平跟的 TT 得棄牌。若 BTN 和盲位棄牌，改成 UTG+1 跟，HJ 的 TT 卻能再跟。',
          '沿著同一條 CO 推、BTN 跟的行動往下看，SB 拿 AKs 只約 2% 跟，SB 棄牌以後，BB 的 AKs 卻有約 44.5% 跟。大盲少補半個大盲，身後也少了一家能跟進來的人。'
        ],chart:figure('squeeze-quarter-paid-tens',2,'這裡計算的是兩個對手至少一家有 JJ 以上的機率，不能直接把兩家各自的比例相加。')},
      {title:'換成自己做過擠壓，底池一樣大還能有差嗎？',explains:['squeeze-quarter-last-suits','squeeze-quarter-last-pair'],
        paragraphs:[
          'UTG+1 開、CO 跟，小盲拿 JJ 擠到 7.1bb，大盲推 25bb。若只有 UTG+1 跟，小盲再跟比棄牌多賺約 1.09bb。若只有 CO 跟，改成少賺約 4.95bb。兩次都還差 17.9bb，打平都約需 23% equity。',
          '拿走小盲的兩張 J，UTG+1 跟注裡還有約十組 AK，CO 的跟注卻只剩 JJ 以上。估計至少一家有 QQ 以上，前者約 75%，後者高達約 97%。CO 跟的時候，小盲的 JJ 平均只能分回 (17.9 − 4.95) ÷ 78.1，約 16.6%，明顯低於打平需要的 22.9%。只看跟注的人數，會把這兩個決定混在一起。',
          '25bb，UTG+1 開池、HJ 跟、CO 加到 7.1bb。UTG+1 推、HJ 跟，CO 最後補 17.9bb 爭 77.5bb，至少要分到 23.1%。這時 AKs 每次跟，AKo 卻每次棄牌。遇到兩家願意打光，能靠兩張底牌做成同花的機會就更重要了。',
          'CO 換成 KK，估計約 58% 會碰到至少一家拿 AA。可是兩家拿 QQ、JJ 這些牌時，KK 又明顯領先。原解裡 KK 平均能分回 34.54%，比打平需要的 23.1% 高出許多，跟注多賺 8.87bb。'
        ],range:grid('大盲推 25bb，只有一家跟注時小盲怎麼回應？','JJ',{'UTG+1 跟':'quarter-SB-BB-push-UTG+1-C-F','CO 跟':'quarter-SB-BB-push-CO-C'})},
      {title:'QQ 比 JJ 更強，也可能擋掉更想遇到的牌',explains:['squeeze-quarter-king-queen','squeeze-quarter-queens'],
        paragraphs:[
          '最後一桌。UTG 開、HJ 跟、大盲加到 8.1bb，UTG 平跟，HJ 推 25bb。大盲棄牌，UTG 拿 QQ 跟注多賺約 7.51bb。大盲也跟，QQ 反而少賺約 0.72bb，JJ 少賺約 0.33bb。',
          'QQ 把 HJ 全下裡的 AQs 從約 3.65 組減到 1.82 組，也把大盲跟注範圍的 AQs 從四組減到兩組。QQ 還會擋掉對手的 QQ，對上 AA、KK 的機會卻還在。已經窄到這個程度，必須同時考慮兩家的組合。',
          '兩手最後都沒達到約 22.1% 的打平門檻。QQ 和 JJ 之間這一點順序差異，不需要拿去推廣到其他三人底池。要記的是第二家跟注能把 QQ 從明顯獲利變成棄牌。',
          '切回大盲棄牌，只剩 UTG 跟 HJ 單挑。UTG 拿 KQs 每次棄牌，KJs 和 KTs 卻跟了八成以上。原因之一是 HJ 還會推 AQs，KQs 就算中 Q 也被壓制，KJs 中 J、KTs 中 T 卻能反超這批 AQs。'
        ],range:grid('HJ 反推後，UTG 的最後一次決定','QQ',{'大盲棄牌':'sq25-BB-R8.1-UTG-C-RAI-F','大盲跟注':'sq25-BB-R8.1-UTG-C-RAI-C'})}
    ],
    rule:'一家推、一家跟，優先找跟注方有沒有大量 AK 或較小的對子。若跟注幾乎只剩大對子，原本打得贏推牌範圍的中對，即使底池價格改善，也可能必須棄牌。'
  }
]);
