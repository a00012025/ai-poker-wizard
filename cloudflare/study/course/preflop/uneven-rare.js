import {articleById} from '../../catalog.js';
import {unit,grid,figure} from './evidence.js';

export const unevenRare=unit('core-chip-open',[
  {
    id:'moved-rare-short-call',sources:'moved-rare-button-ten moved-rare-button-jack moved-rare-nine-times moved-field-rare-eight',
    title:'對手幾乎不會這樣開池，還能照著跟注範圍打嗎？',
    intro:'CO 只剩 4bb，拿 A8o。遇到 UTG+1 推 18bb，原解約 2% 跟。換成 LJ 推 22bb，幾乎每次跟。兩邊明明最多都只輸 4bb，這個差距從哪裡來？讀這類非對稱碼量的解，有兩個數字要一起查。開池者多常這樣打，以及真的這樣打時裡面有哪些牌。',
    sections:[
      {title:'先把沒有人能跟到的籌碼扣掉',
        paragraphs:[
          '假設身後三家都棄牌，UTG+1 推 18bb 會退回 14bb，LJ 推 22bb 會退回 18bb。CO 都是拿 4bb 去爭 10.5bb，單挑需要約 38.1% 勝率。',
          'A8o 對 UTG+1 的推牌約有 40% 勝率，對 LJ 約 42%。兩次都高過這條線，卻不保證跟注就賺。BTN 12bb、SB 14bb、BB 16bb 都還能跟進來。把後續行動算進去，前者跟注比棄牌少約 0.04bb，後者多約 0.11bb。'
        ],range:grid('CO 只剩 4bb，切換開池者，先比較 A8o 和 A7o','A8o',{'UTG+1 推 18bb':'ft-7965-UTG+1-CO-RAI','LJ 推 22bb':'ft-7965-LJ-CO-RAI'})},
      {title:'對手拿 77，A8o 和 A7o 還差幾張高牌？',
        paragraphs:[
          'LJ 推的範圍裡有較多 JTs 和 77。A8o 遇到 77，A 和 8 都比 7 大，約有 43% 勝率。A7o 雖然擋掉三組 77，真的遇到時卻只剩一張高牌，勝率約 30%。換對方拿 88，兩手都只剩一張高牌，勝率又差不多了。',
          '再看開池者的選擇。每一百萬次前面棄到他，UTG+1 約有 35 次推，LJ 約 98 次。範圍圖上幾乎看不見這個顏色。這只是原解裡極少用到的打法，不能拿來代表一般玩家常用的 open jam。'
        ],chart:figure('moved-rare-short-call',3,'先問換踢腳有沒有多一張高牌，再算擋掉幾組。這兩種效果可能往相反方向走。'),range:grid('同一桌輪到 UTG+1 或 LJ 開池。留意 77 和 JTs 平常用什麼尺寸。','77',{'UTG+1':'f7965-UTG+1',LJ:'f7965-LJ'},1)},
      {title:'同樣換成 LJ 推，BTN 的 KTs 多跟、KQo 卻少跟',explains:['moved-rare-button-jack'],
        paragraphs:[
          '移到 BTN 12bb，仍比兩位開池者短。先扣掉 KTs，UTG+1 推的範圍裡，KJs 約占 18.8%、JTs 約占 12.3%。換到 LJ，變成約 11% 和 19%。KTs 對 KJs 輸踢腳，對 JTs 卻贏踢腳，所以比較希望看到 LJ 推。',
          '換成 KQo 就不同。你還是擋掉一組 KJs，卻沒擋到 JTs。這時 JTs 在 LJ 全下裡約占 26.7%。KQo 對這兩手都領先，但遇到 KJs 約有七成勝率，對 JTs 只剩約六成。',
          '所以 KTs 的跟注頻率從不到 1% 增到一半，KQo 從約 23% 降到 7%。但 KTs 跟 LJ 的 EV 仍比棄牌略低約 0.02bb。這麼少走到的情境，混合比例容易受收斂誤差影響。',
          '換另一桌 BTN 14bb 拿 KJs，UTG 17bb 的推牌中看不到 JTs 和 KTs，HJ 26bb 卻兩手都有。對前者跟注約虧 0.56bb，對後者約賺 0.63bb。兩家都蓋過 BTN，差在雙方一起中 K 或 J 時，你的踢腳有多常領先。'
        ],chart:figure('moved-rare-button-ten',2,'拿 KTs 和 KQo 分別對上 KJs，勝率差了將近 40%。換成 JTs，反而是 KTs 比較有利。'),range:grid('同一桌 BTN 12bb，看看 KTs 和 KQo 多常跟注','KTs',{'UTG+1 推 18bb':'ft-7965-UTG+1-BTN-RAI','LJ 推 22bb':'ft-7965-LJ-BTN-RAI'},1)},
      {title:'一百萬次只推九次，看到八成跟注要先查 EV',
        paragraphs:[
          '另一次 CO 有 75bb，後面最深只有 26bb。CO 每一百萬次約有三十二萬次開到 2bb，卻只有九次直接加到 26bb。BTN 23bb 面對後者，ATo 和 55 都跟八成左右，ATo 跟注卻虧 0.29bb，55 則賺 1.43bb。',
          '原解把推牌集中在極少量的 55、AJo 和 ATo。55 對 AJo 或 ATo 都是口袋對打兩張高牌。ATo 遇到 AJo 中 A 卻仍然落後。這種極低頻情境更要保留對數值的疑問，尤其不適合把 ATo 的八成跟注當成實戰目標。'
        ],range:grid('CO 加到 26bb，BTN 只剩 23bb，對照 ATo 和 55','ATo',{'BTN 面對全下':'ft-8129-CO-BTN-R26'})},
      {title:'短碼只開到 2bb，也有同一個問題',explains:['moved-field-rare-eight'],
        paragraphs:[
          'UTG+1 只剩 8bb，平均十萬次輪到他開池，用 2bb 不到四次。AA 本身很少用這個尺寸，其他牌用得更少。你在 LJ 拿 88，這批開到 2bb 的牌裡，估計約三分之一是 AA。',
          '換成 AKs，對手能拿到的 AA 從六組變三組，約占兩成。這裡的阻擋效應確實有差，但實戰對手若常用 2bb，還是要先確認 AQ、KQ 和小對子有沒有一起這樣打。'
        ],chart:figure('moved-field-rare-eight',3,'兩桌都先扣掉手牌，再把對手每手牌開到 2bb 的頻率加權。總組數極少，這些比例只適合用來觀察阻擋效應。')}
    ],
    rule:'看罕見打法，先算能贏的底池，接著確認對方有多常用這個尺寸。頻率極低時，優先學踢腳、口袋對和身後玩家如何改變勝率。遇到常用這個尺寸的對手，重新判斷他的範圍。'
  },
  {
    id:'moved-rare-last-four',sources:'moved-rare-isolate-cap moved-rare-large-seat moved-rare-three-winners',
    title:'前面有人全下，隔離加注到底在打誰？從最後 4bb 算到兩個邊池',
    intro:'UTG+1 直接推 18bb，你在 LJ 有 22bb，拿 99。身後還有五家，只有 HJ 的 50bb 能跟滿你推的 22bb。這手最有用的練習，是先想清楚自己跟 18bb 或推 22bb，分別會改變誰的決定。',
    sections:[
      {title:'後面四個短碼都跟，這 4bb 也會退回來',
        paragraphs:[
          'CO 4bb、BTN 12bb、SB 14bb、BB 16bb，都比原本推的 18bb 短。LJ 平跟或再推，這四家繼續的代價一樣，都是手上全部的籌碼。只有 HJ 原本能選擇只放 18bb，現在至少要放 22bb。',
          'HJ 跟滿、後面四家棄牌，主池有三份 18bb 加上盲注和前注，共 56.5bb。兩份 4bb 另成 8bb 的邊池。把 HJ 改成棄牌，即使其他人都跟，也沒有任何一家能跟到你多出的 4bb。'
        ],potStudy:articleById.get('moved-rare-last-four').lesson.sections[1].potStudy},
      {title:'99 很常再推，TT 和 AA 更願意平跟',
        paragraphs:[
          '99 約 97% 推，TT 約 36%，AA 只有約 4%。拿 99，少讓一手有兩張高牌的牌便宜進來很有價值。拿 AA 反而希望 HJ 留在底池，也不怕他再加注。但不能單靠口袋對大小排出平跟順序，88 就比 99 更常平跟。',
          '99 平跟已經比棄牌多賺 3.40bb，再推只多約 0.03bb。原本 UTG+1 直接推 18bb 的打法極少出現，這種差距可能受到收斂誤差影響。先認出哪些手牌能穩定獲利，再來分配跟注和推。'
        ],range:grid('LJ 面對 UTG+1 的推，先比較 88、99、TT，再看 AA','99',{'LJ 22bb':'ft-7965-UTG+1-LJ-RAI'}),chart:figure('moved-rare-last-four',2,'差值大於零代表推的 EV 更高。99、AKo 都略偏向推，TT 和 AA 平跟略好。',1)},
      {title:'自己有 32bb，為什麼最多只加到 23bb？',
        paragraphs:[
          '另一桌 UTG 推 17bb，其他人棄到 CO。BTN 14bb、SB 23bb、BB 11bb。CO 有 32bb，但連最深的 SB 也只能跟到 23bb。加到這裡就能讓所有人面對全下，至少還有 9bb 會留在 CO 手裡。',
          'CO 拿 AQo 約 14% 加到 23bb，其餘平跟。AKo 卻約 67% 加注。兩手都很願意跟 UTG，AKo 遇到 UTG 的 AQo 還有踢腳優勢。整體算下來，AKo 平跟比棄牌多約 5.83bb，隔離加注只比平跟多 0.013bb。'
        ],range:grid('先查 UTG 的 AQo 在哪個尺寸，再看 CO 的 AQo 和 AKo 如何回應全下','AQo',{'UTG 17bb':'f7992-UTG','CO 32bb':'ft-7992-UTG-CO-RAI'})},
      {title:'換成全桌最多的 50bb，AJs 還能繼續嗎？',explains:['moved-rare-large-seat'],
        paragraphs:[
          '第三桌 UTG 推 15bb。UTG+1 有 20bb，AJs 約 96% 繼續。UTG+1 棄牌，輪到 LJ 50bb 卻只剩約 11% 繼續。兩手 AJs 單挑 UTG 都約有 50% 勝率，高過單挑所需的 46.2%。',
          '差別在身後的 BB 有 45bb。UTG+1 再推，若只有 BB 跟，邊池只有兩份 5bb。LJ 加到 45bb，同一位 BB 跟，邊池會有兩份 30bb。即使 LJ 先跟 15bb，BB 一樣能再推。把後面的決策算進來，LJ 平跟和再推都比棄牌少約 0.22bb。'
        ],chart:figure('moved-rare-large-seat',2,'各位置都拿 AJs，分別棄到自己時比較平跟和棄牌。能投入最多籌碼的 LJ，反而是唯一平跟虧錢的座位。')},
      {title:'回到 BTN，有時候一手牌能有三個贏家',explains:['moved-rare-three-winners'],
        paragraphs:[
          'UTG 同樣推 15bb，這次棄到 BTN 25bb 拿 K♠️Q♠️。SB 10bb，BB 45bb。原解 KQs 約 75% 再推，推只比平跟多 0.01bb。用下面這副牌練習分池，先指定兩盲都跟，看看 BTN 多放的 10bb 能跟誰爭。',
          '公共牌是 8♠️7❤️4🔷3♠️2☘️。SB 拿 88 贏四家主池 41bb。UTG 的 AQ 贏三家邊池 15bb，BB 的 AJ 再從 BTN 贏走最後 20bb。把河牌換成 K🔷，BTN 還是輸給 SB，卻能贏兩個邊池。'
        ],potStudy:articleById.get('moved-rare-three-winners').lesson.sections[2].potStudy}
    ],
    rule:'面對全下，先圈出身後還能跟超過原金額的座位。多推的籌碼只跟這些人爭。若有一家能讓你多輸幾十個大盲，連平跟都要把他再推的可能性算進去。'
  }
]);
