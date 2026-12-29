import {chart} from '../../lesson-chart.js';
import {tags,rate,value,delta} from './asym-metrics.js';

const ten='s17636-SB',seventeen='s17687-SB',full='s17657-SB';
const vsLimp=['s17636-BB-limp','s17687-BB-limp','s17657-BB-limp'];
const overLimp='as10-limp-iso',overLarge='fu-8026-SB-C-R4',overPush='as10-limp-jam';
const deepLimp='fu-8011-SB-C-R3.25';

const blindLimp={
  topic:'chip_bvb_preflop',id:'core-asym-blind-limp',
  title:'SB 先 limp，T9s 遇到 2.5bb 和 4bb 為什麼換打法？',
  aim:'比較 10、17、34bb BvB，把小盲 limp、面對加注再推，以及大盲過牌的價值串起來',
  tags:[...tags,'SB','BB','BvB','Limp','10bb','17bb','34bb'],
  focus:'T9s',nodeIds:[ten,overLimp,overLarge,overPush,seventeen,full,...vsLimp,deepLimp,'course-8011-bb-vs-975','course-8011-bb-vs-34'],
  focusByNode:{[deepLimp]:'88',...Object.fromEntries(vsLimp.map(id=>[id,'55']))},
  replayFrom:overLimp,
  intro:'棄牌到 SB，你有 10bb，BB 有 15bb。你拿 T9s 補到 1bb。大盲加到 2.5bb 時幾乎都跟，改成 4bb 卻幾乎都推回去。平常直覺是對手加得越大，自己應該打得越緊，怎麼這裡反而更積極？',
  question:'有沒有可能一邊棄掉更多牌，同時也把一部分平跟改成全下？',
  feedback:'可以。先看整個 limp 範圍還能繼續多少，再從留下來的牌裡面挑，哪些牌值得跟，哪些牌願意直接打完。',
  sections:[
    {
      title:'先確認什麼牌會走到 limp 這一步',
      paragraphs:[
        '小盲多放半個大盲，跟到 1bb，這個動作叫 limp。只剩兩個盲位以後，BB 有權直接過牌，SB 可以用很低的成本爭取看翻牌的機會。代價是翻後每一街都得先行動。',
        '看三張桌子。第一桌 SB 10bb、BB 15bb。第二桌 SB 26bb、BB 17bb。第三桌 SB 36bb、BB 34bb。有效籌碼從 10bb 到 17bb，再到 34bb，小盲直接推的比例從約一半降到約六分之一，最後幾乎消失。',
        '有效 10bb 時小盲整體較少 limp。單看 AA，卻有近九成只補到 1bb，拿 T9s 更有 98% 這樣打。到了 17bb，這兩手大多改成開到 3bb。34bb 更是幾乎都先加注。大盲不能看到同一個 limp 動作，就直接套用同一種反擊。',
      ],
      chart:chart('棄牌到 SB，先補到 1bb 的比例',()=>[
        ['10bb',rate(ten,'C')],['17bb',rate(seventeen,'C')],['34bb',rate(full,'C')],
      ],'17bb 和 34bb limp 比例很接近。最大的變化在其他牌，原本有些直接推，現在多用 3bb 開池。','call'),
    },
    {
      title:'大盲已經能免費看翻牌，怎麼挑加注？',
      paragraphs:[
        '拿 55 做例子。10bb 時 SB 不少弱牌直接推了，反而會用 88、JJ、AA limp。BB 拿 55 直接過牌就有價值。主動加注能讓弱牌棄牌，卻也會留下強對子。',
        '17bb 時 SB 補得更寬，AA 已經有將近九成先加注。BB 的 55 反而直接推，讓兩張高牌放棄反超的機會。到了 34bb，為了搶現在的 3bb 一次押上整副籌碼代價太大，55 會加到 3.25bb。',
        '注意這裡的比較基準。大盲過牌不用再放錢，卻能實現一部分勝率。要判斷加注划不划算，應該把過牌的收益扣掉。',
      ],
      chart:chart('BB 拿 55，這些加注比免費過牌多賺多少？',()=>[
        ['10bb 推',delta(vsLimp[0],'55','R10','X')],['17bb 推',delta(vsLimp[1],'55','RAI','X')],
        ['34bb 推',delta(vsLimp[2],'55','RAI','X')],['加到 3.25',delta(vsLimp[2],'55','R3.25','X')],
      ],'最後兩格都在 34bb。直接推雖然比過牌多賺，還是比加到 3.25bb 少賺約 0.1bb。',null,'bb'),
    },
    {
      title:'回到 10bb，大盲加到 2.5bb 和 4bb 的差別',
      paragraphs:[
        'BB 可以過牌、加到 2.5bb、加到 4bb，或是直接推到 10bb。兩種非全下加注各占約 18%，但一樣常見，裡面的牌卻不同。AA 幾乎都加到 2.5bb，AJo 大部分加到 4bb。',
        '假設你剛才已經 limp，現在要跟 2.5bb，只需再出 1.5bb，打 6bb 的底池。對 4bb 則要再出 3bb，底池 9bb，剩下能打的籌碼只剩 6bb。',
        '第二種情況價格變差，後面也比較難利用翻牌的資訊節省籌碼。整個 limp 範圍有一半以上撐不住。不過直接推回去的比例反而從約 17% 提高到約 23%。',
      ],
      chart:chart('10bb 的 SB 已經 limp，遇到不同加注時的棄牌率',()=>[
        ['加到 2.5bb',rate(overLimp,'F')],['加到 4bb',rate(overLarge,'F')],
        ['推到 10bb',rate(overPush,'F')],
      ],'棄牌率的確一路上升。從 2.5bb 到 4bb，縮得最快的是平跟，從約 65% 掉到約 24%。','fold'),
    },
    {
      title:'留下來的 T9s，為什麼從跟變成推？',
      paragraphs:[
        '拿 T9s 平跟，碰到一張大牌沒中可以少投入籌碼，翻出好聽牌又能繼續。面對 2.5bb，便宜看牌很有吸引力。面對 4bb，跟完後手比底池還小，能留到翻後再決定的空間變少了。',
        '如果改成直接推，對手棄牌時拿走的是目前的 6bb。被跟注時，T9s 面對兩張沒有配對的高牌也常有靠中對或做成順子、同花反超的機會。這裡連大盲的加注範圍也一起換了，不能光靠籌碼比例解釋。',
        '真的遇到 BB 直接把你推滿 10bb，T9s 也願意跟注全下。這時候小盲已經無法靠加注讓大盲棄牌，再補 9bb 打 21bb，單靠攤牌就足夠。',
        '同一桌拿 JJ 補盲，遇到大盲加到 4bb，卻有約九成平跟，只留一成再推。JJ 比較少遇到兩張高牌，讓較弱的牌繼續下注也有價值。這兩個動作只差約 0.004bb。',
      ],
      chart:chart('SB 已經用 T9s limp，各自跟或再推的 EV',()=>[
        ['2.5bb 跟',value(overLimp,'T9s','C')],['2.5bb 推',value(overLimp,'T9s','RAI')],
        ['4bb 跟',value(overLarge,'T9s','C')],['4bb 推',value(overLarge,'T9s','RAI')],
      ],'頻率從幾乎全部跟注變成幾乎全部直接推，EV 差卻只有約 0.01 和 0.05bb。看懂調整的方向就好。',['call','jam','call','jam'],'bb'),
    },
    {
      title:'34bb 也能補完盲再全下嗎？',
      paragraphs:[
        '34bb 的 SB 一開始幾乎不直接推。但先補到 1bb，遇到 BB 加到 3.25bb 以後，卻有約一成直接推到 34bb。對手先放進 3.25bb 和面對還沒表態的大盲，底池大小和手牌範圍都不同。',
        '88 是其中一手。它 limp 後幾乎全部再推，JJ 卻會加到 9.75bb。大盲的 88、99 面對兩個尺寸都會繼續，差別要往 KJo 和 QJo 找。遇到小盲直接推，兩手都棄牌。遇到 9.75bb，兩手卻幾乎都跟注。',
        '小盲拿 88，大盲跟到 9.75bb 的 KJo 和 QJo 約有 13.35 組，都是兩張高牌。換成小盲拿 JJ，對方只剩約 6.67 組，還都只剩一張高牌。翻出 J 時，對方有機會中頂對，JJ 卻已經是暗三條。',
        '98s 又回到平跟。多花 2.25bb，跟完還有 30.75bb 能打，保留翻後做大牌的空間比直接推有用得多。這三手的差別，得在先 limp 的前提下看。',
      ],
      chart:chart('34bb limp 再面對 3.25bb，直接推比最佳替代方案多賺多少？',()=>[
        ['88 對 9.75bb',delta(deepLimp,'88','R34','R9.75')],['JJ 對 9.75bb',delta(deepLimp,'JJ','R34','R9.75')],
        ['98s 對跟注',delta(deepLimp,'98s','R34','C')],
      ],'JJ 一開始只拿約 18% limp，所以第二格比較的也只是這一小部分 JJ。它加到 9.75bb，比直接推多賺約三分之一個大盲。',null,'bb'),
    },
  ],
  rule:'小盲 limp 前先找好各尺寸的下一步。換到大盲，先算出免費過牌的價值，再看加注能不能賺得更多。',
  transfer:'10bb 的小盲已經 limp，拿大對子 JJ 看到大盲加到 4bb，也應該像 T9s 一樣急著推嗎？',
  resolution:'JJ 反而約九成跟，只留一成再推。它比較不怕對手有兩張高牌，讓對手的弱牌有機會繼續下注很有價值。不過兩種做法只差約 0.004bb，這手適合拿來理解為什麼強牌可以慢打，無須追求精確比例。',
};

const lowOpen='s17636-BB-SB',midOpen='s17687-BB-SB',deepOpen='s17657-BB-SB';
const shortCatch='fu-8026-SB-R2-R10';
const smallRaise='fu-8011-SB-R3-R7.5',bigPush='fu-8011-SB-R3-RAI';

const blindRaise={
  topic:'chip_bvb_preflop',id:'core-asym-blind-raise',
  title:'SB 開到 3bb，A2o 怎麼敢再加到 15bb？',
  aim:'比較三種深度的大盲 3bet，再看小盲如何分配跟注、小 4bet、4bet jam 和直接跟注全下',
  tags:[...tags,'SB','BB','BvB','10bb','17bb','34bb','3bet','4bet'],
  focus:'A2o',nodeIds:[full,deepOpen,smallRaise,bigPush,ten,lowOpen,shortCatch,seventeen,midOpen,'course-8011-bb-vs-15'],
  focusByNode:{[ten]:'98s',[lowOpen]:'AA',[shortCatch]:'98s',[seventeen]:'AA',[midOpen]:'AA'},
  replayFrom:smallRaise,
  intro:'SB 有 36bb，BB 34bb。你在小盲拿 A2o，這次選擇加到 3bb。大盲 3bet 到 7.5bb。平跟只要補 4.5bb，看起來還可以接受，怎麼反而要加到 15bb？',
  question:'手裡只有一張 A，跟進去可以看翻牌。把底池再做大，想讓對手哪一段牌為難？',
  feedback:'先找大盲會加到 7.5bb 的弱牌，再看 A2o 平跟能不能贏到它們的錢。這桌如果只記「有 A 可以反擊」，碰到大盲直接推，就很容易高估 A2o 跟注的價值。',
  sections:[
    {
      title:'同樣是小盲先加注，大盲的回應怎麼換？',
      paragraphs:[
        '有效 10bb 時，小盲除了 limp 和全下，只有不到 1% 的牌會開到 2bb。有效 17bb 和 34bb 時，開到 3bb 的比例分別約 16% 和 30%。先弄清楚有幾手牌能走到這裡，再往下看。',
        '10bb 和 17bb 的大盲要再加注，幾乎都直接推到有效籌碼。34bb 就很不一樣，差不多九成的 3bet 都會選 7.5bb 這個非全下的尺寸。',
        '以 AA 為例。10bb 和 17bb 的大盲面對小盲加注，幾乎全部先跟。34bb 時，AA 卻約 96% 加到 7.5bb。後面還有比較多籌碼要放進去，先把底池造大開始有價值。',
      ],
      chart:chart('小盲已經開池，BB 直接推的比例',()=>[
        ['對 2bb 推 10',rate(lowOpen,'R10')],['對 3bb 推 17',rate(midOpen,'RAI')],
        ['對 3bb 推 34',rate(deepOpen,'RAI')],
      ],'34bb 的全下只剩約 2%，大盲卻另有約 11% 加到 7.5bb。兩個尺寸裡的牌會長得很不一樣。','jam'),
    },
    {
      title:'先拆 7.5bb 這一邊，強牌旁邊還有誰？',
      paragraphs:[
        'AA、KK、QQ 和 AK 都喜歡用 7.5bb。另一端也看得到 K4o、Q3o、J5o 這些不算強的牌。K4o 手上的 K 擋掉一些 KK 和 AK，要是對手棄牌，直接拿下現在的 5bb。',
        '有意思的是中間那段。T9s、A5s 都幾乎全部平跟，99 也大多用跟的。它們本來就能用位置打翻後，沒必要每次都拿去加注，讓自己再面對一次 4bet。',
        '所以 7.5bb 有極化的特徵。看到這個尺寸，不能只想到 AA 和 AK。連 K4o 也有超過一半會加，平跟和加注卻只差約 0.002bb，這類牌很適合拿來混合。',
      ],
      chart:chart('34bb，BB 拿各手牌加到 7.5bb 的比例',()=>[
        ['AA',rate(deepOpen,'R7.5','AA')],['99',rate(deepOpen,'R7.5','99')],
        ['A5s',rate(deepOpen,'R7.5','A5s')],['K4o',rate(deepOpen,'R7.5','K4o')],
      ],'大對子、小踢腳的 K 都會加注，位在中間且翻後好打的牌反而常常平跟。','raise'),
    },
    {
      title:'小盲看到 7.5bb，能用哪幾種方式繼續？',
      paragraphs:[
        '平跟要補 4.5bb，跟完底池 16bb，還能打 26.5bb。T9s 很適合用這個價格去看翻牌，拿 AA 也可以跟，讓大盲用前面提到的 K4o、Q3o 繼續打。',
        '加到 15bb 則要再投 12bb。對方棄牌，可以馬上贏下桌上的 11.5bb。對方跟注，底池 31bb，最多只剩 19bb 可以打。另一個選項是現在就推到 34bb，讓大盲決定要不要再跟 26.5bb。',
        '兩個加注的用量很接近，但不能把它們當成隨便選。像 AKs 幾乎都加到 15bb，55 大多選擇直接推，99 則幾乎全部平跟。',
      ],
      chart:chart('SB 開到 3bb 再遇到 7.5bb，怎麼分配？',()=>[
        ['棄牌',rate(smallRaise,'F')],['跟注',rate(smallRaise,'C')],
        ['加到 15bb',rate(smallRaise,'R15')],['推到 34bb',rate(smallRaise,'R34')],
      ],'小盲約一半平跟。想找小 4bet 的牌，先找平跟不划算、直接推又得冒太大風險的牌。',['fold','call','raise','jam']),
    },
    {
      title:'A2o 其實在第一步就分過一次了',
      paragraphs:[
        'SB 拿 A2o，約 73% 直接 limp，只有約 27% 開到 3bb。下面只看後面這部分。平跟碰到更好的 A，中頂對容易輸踢腳。遇到 K4o 這種本來打得贏的牌，翻後自己先行動，也不見得能守住 A high。',
        '跟直接推相比，加到 15bb 還能保留最後 19bb。大盲剛才拿來加注的 K4o、Q3o 和 J5o，合計約 16.97 組都會棄牌。扣掉小盲的 A，還能打掉約 3.65 組踢腳更好的 A3o 和 A6o。',
        '這裡解幾乎全選 15bb。但先前只有約四分之一的 A2o 走到開池，加上大盲也得剛好非全下 3bet，實戰很少會走到這一步。看到底下的數字，不需要特地把每一手 A2o 都拿去開 3bb。',
      ],
      chart:chart('已經用 A2o 開到 3bb，面對 7.5bb 的各項 EV',()=>[
        ['跟到 7.5bb',value(smallRaise,'A2o','C')],['加到 15bb',value(smallRaise,'A2o','R15')],
        ['推到 34bb',value(smallRaise,'A2o','R34')],
      ],'棄牌是零。小 4bet 只多賺約 0.07bb，推滿就變成虧損。阻擋效應有價值，值得投入多少籌碼才是重點。',null,'bb'),
    },
    {
      title:'如果大盲跳過 7.5bb，直接推呢？',
      paragraphs:[
        '這桌 BB 直接推的比例很低。裡面有 55、66、77，還有一些 ATo、AJo、AQo 和弱 A。AA、KK、QQ 幾乎都走了非全下 3bet。拿到 55，雖然怕更大的對子，面對兩張高牌卻常常有接近一半的勝率。',
        'SB 再補 31bb，打 69bb 的底池，需要約 45%。整體只拿先前開池的牌裡約四分之一跟下去。這裡 55 和 ATo 都跟，A5s 和 A2o 都棄牌。',
        'A2o 剛才適合加注，有一部分價值來自能夠逼對手棄牌。大盲直接推滿以後，這個選項已經消失了。A2o 能擋 A，卻沒辦法讓已經推進來的 AJo 自己棄牌。',
        '比較 98s，這桌小盲開到 3bb 再跟注全下，比棄牌少賺約 0.53bb。換到小盲 10bb 那桌，98s 雖然只有約 5% 開到 2bb，真的開池又面對大盲全下，只要補 8bb 就能爭 21bb，跟注比棄牌多賺約 0.81bb。',
      ],
      chart:chart('SB 已經開 3bb，大盲直接推 34bb 時的跟注 EV',()=>[
        ['55',value(bigPush,'55','C')],['ATo',value(bigPush,'ATo','C')],
        ['A5s',value(bigPush,'A5s','C')],['A2o',value(bigPush,'A2o','C')],
      ],'能主動加注的 A2o 跟下去會虧超過 7bb。這裡要用攤牌能分到多少錢，重新挑一次防守牌。',null,'bb'),
    },
  ],
  rule:'面對 3bet 先分尺寸。面對 7.5bb 還能用阻擋牌反擊，對方已經推滿時，把棄牌獲利拿掉，只看這手牌攤牌能不能回本。',
  transfer:'換回 10bb，SB 偶爾開到 2bb，拿 98s 遇到大盲推滿也得棄牌嗎？',
  resolution:'這條路只占少數。98s 一開始大多 limp，約 5% 開到 2bb。真的開了又遇到大盲推，補 8bb 打 21bb，這手接下來約賺 0.81bb。34bb 那桌開到 3bb 再跟注全下，同一手卻約虧 0.53bb。先算價格，再看兩個全下範圍的差異。',
};

export const blinds={blindLimp,blindRaise};
