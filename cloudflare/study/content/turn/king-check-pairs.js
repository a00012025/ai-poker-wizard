import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {dealLesson} from '../../lesson-study.js';
import {replyEquity} from '../../reply-equity.js';
import {checkDown,equity,faces,gain,pct,range,rate,share} from './seated-evidence.js';
import {blindAce,blindNine,buttonNine,buttonPrices,cutoff,cutoffAce,cutoffEquity,cutoffNine,cutoffPrice,queenJackBets,sameCards} from './king-check-lines.js';

const tens='TdTc',queens='QsQh',pockets=[tens,queens];
const [short,middle,button]=buttonNine;
const [smallStack,smallBet,overbet]=buttonPrices;
const pocket=dealLesson(cutoffNine,tens,[cutoffAce,cutoff,blindNine,blindAce,...buttonNine,cutoffPrice],{
  id:'king-check-tens',title:'TT 和 QQ 都有八成 equity，怎麼只有 TT 常下注？',
  tags:['Chip EV','50bb','20bb','30bb','CO','BTN','BB','SRP','翻牌雙過','delayed c-bet','拒絕權益'],
  turnAgainst:cutoffAce,focusByNode:{[blindNine]:'QJo',[blindAce]:'QJo',[cutoffPrice]:'QJo'},
  holding:'TdTc',
  intro:'50bb，CO 開到 2.3bb，大盲跟。翻牌 K♠️7🔷2❤️ 兩家都過。轉牌 9☘️，大盲再過。你在 CO，拿 T🔷T☘️ 或 Q♠️Q❤️，底池 6.1bb。',
  question:'兩手都贏過一對 9，都輸給一對 K。手上有一對比較大的 Q，能向你跟注的較弱牌應該更多，為什麼先打的反而是 TT？',
  feedback:'先把三種牌發給大盲。98 是可以跟注的一對。QJ、JT 則是還沒成對，卻能在很多河牌上反超的牌。碰到 TT 和 QQ，同一張河牌能不能讓大盲反超？',
  sections:[
    {title:'先確定對手過牌後，這兩手有多接近',paragraphs:[
      '9☘️ 剛發出來，還沒輪到大盲行動，這兩組口袋對的攤牌權益都在 75% 附近。大盲有一些頂對很常自己先打。等他真的過牌，你更常遇到比較差的一對和沒成對的牌。',
      '從這一步算起，兩手的權益一起升到 82% 左右。可是 T🔷T☘️ 在這裡只過 0.3%，Q♠️Q❤️ 卻過了約 94%。要看出差別，得把目前領先的對手再分一次。',
      '先找大盲會拿哪些比 TT 弱的牌跟注。再看他棄掉的手牌裡，有哪些能靠一張河牌反超。'
    ],chart:chart('面對大盲的過牌範圍，CO 這兩手有多少攤牌權益？',()=>faces(pockets,c=>pct(equity(cutoffNine,c))),
      '兩手都很少在翻牌過回來。這組 TT 只剩約 0.006 組，QQ 約 0.014 組。這裡已經假設你真的這樣走了。')},
    {title:'QJ 只聽四張 T，怎麼能贏 TT 八張？',paragraphs:[
      '對面拿 Q🔷J❤️。你手上有兩張 T，只剩另外兩張 T 能給他湊成 9 到 K 的順子。但河牌發 Q 或 J，他也有一對比你大的牌。另外三張 Q 和三張 J 加進來，一共八張。',
      '改成你拿 QQ。四張 T 全都還在，河牌來 Q 卻是你中三條，來 J 仍然贏。對手能贏的牌反而從八張減到四張。',
      '再拿 J🔷T❤️ 試一次。對 TT，四張 Q、四張 8 和三張 J 都能贏。對 QQ，你自己拿去兩張 Q，J 也沒用了，只剩六張。最後把對面換成 98，兩個口袋對都一樣怕三張 8 和兩張 9。'
    ],riverStudy:{board:'Ks7d2h9c',seats:['CO','BB'],hands:[pockets,['QdJh','JdTh','AhJc','9s8d']],initial:'Js'}},
    {title:'知道一手有多少 outs，也要知道遇得到幾次',paragraphs:[
      '拿 TT 時，對手能拿到的 JT 少了一部分。拿 QQ，這次被擋掉的變成 QJ。再加上這些牌在轉牌本來就可能自己先打，等大盲過牌時，兩種聽牌合計都只占約 1%。',
      '所以不能拿一手 QJ 就解釋整個下注頻率。把範圍再往外看，還有像 A❤️J☘️ 這種連一張成順機會都沒有的牌。對上 TT，三張 A 和三張 J 都能贏。對上 QQ，只剩三張 A。',
    ],chart:chart('大盲過牌後，QJ、JT 合計占他多少範圍？',()=>faces(pockets,c=>
      share(range(cutoffNine,c),r=>['QJ','JT'].includes(r.key.slice(0,2)))),
      '同花和不同花都算進來。即使 QJ 和 JT 的 outs 差很多，兩者加起來也只占大盲過牌範圍的一小部分。')},
    {title:'兩手被跟注後都有 64.5% equity，誰更需要保護？',paragraphs:[
      'CO 打 7.6bb 進 6.1bb，大盲拿 A❤️J☘️ 有 98% 棄牌，拿 9♠️8🔷 有 96% 跟注。前者放棄了反超的機會，後者讓你能向一對 9 收費。那麼 TT 和 QQ 打這一注，差別主要在哪裡？',
      '把每組花色分開算，遇到跟注時兩手都有 64.5% equity。回頭看大盲棄掉的牌，原本對 TT 還有 6.6% equity，對 QQ 只剩 4.9%。打掉這些牌，TT 多拿到一點保護。',
      '遇到加注，兩手的 equity 都掉到四成多。對手跟注或加注之後，河牌還有一輪下注，光看 equity 算不出現在下注多賺多少。回去看 EV，兩手打 7.6bb 跟過牌相差都不到 0.04bb。就算 QQ 幾乎都過牌，打了也沒有損失多少。',
    ],comparison:cutoffEquity(1)},
    {title:'這個差別能從 CO 帶到 BTN 嗎？',paragraphs:[
      '改成 BTN 開池、大盲跟。相同的翻牌兩家都過，相同的轉牌 9☘️，大盲再過。從 20bb、30bb 到 50bb，T🔷T☘️ 都很常打，Q♠️Q❤️ 都更常過。',
      '這個方向可以先記。大小則要分開看。20bb 拿這組 TT，最多用的是 4.55bb 打進 5.5bb。到了 50bb，約 96% 打 7.6bb 進 6.1bb，已經超過底池。',
      '兩家都在 50bb，換回 CO 開池，TT 也大多打，但 5.05bb 和 7.6bb 各占將近一半。把每一桌都背成打超池，會漏掉很多接近的選項。'
    ],chart:chart('換成 BTN 開池，比較兩組口袋對的過牌率',()=>pockets.flatMap((c,i)=>buttonNine.map(id=>
      [(i?'QQ':'TT')+' · '+nodes[id].depth+'bb',rate(id,c,'X')])),'各列都是同一組花色。不同深度的翻前開池金額也不同，底池依序是 5.5、5.7 和 6.1bb。','call')},
    {title:'什麼時候不該繼續拿 TT 收費？',paragraphs:[
      '回到 CO，把 9☘️ 換成 A☘️。剛才想打掉的 AJ 現在已經領先。98 也從一對 9 變回沒對的牌。剛剛能同時找到的兩個理由，現在各少了一個好例子。',
      '兩手都改成幾乎全過。硬把 7.6bb 搬過來，TT 和 QQ 都要比過牌少賺一個大盲以上。對照 9☘️，常被拿來下注的 TT，用這個大小也只比過牌高約 0.03bb。',
      '小數點附近的差異會受收斂影響。最值得練的是辨認哪一張轉牌會讓原本願意跟注的弱牌消失。這時仍用原來的尺寸下注，損失才會明顯。'
    ],chart:chart('CO 打 7.6bb，EV 比過牌多多少？',()=>sameCards([cutoffNine,cutoffAce],pockets,(id,c)=>
      gain(id,c,'R7.6','X')),'原本常過的 QQ，9☘️ 上打這筆也沒有少賺多少。換成 A☘️ 才出現明顯損失。','raise','bb')}
  ],
  transfer:'如果大盲習慣拿 QJ 主動下注，你還能把這手牌當作 delayed c-bet 最想打走的對象嗎？',
  resolution:'先從他過牌的範圍扣掉常主動打的 QJ，再找 AJ、QT、JT 各有多少。有些牌比你差、卻不會棄牌，這時要看自己能不能向這些較弱的牌收費。',
  rule:'相近的權益可能來自不同的對手。口袋對想下注，先問對面中一張底牌能不能贏你，再問他有沒有機會走到這裡。'
});

const replies=()=>replyEquity(overbet,tens);
const parts=['fold','call','raise'];
const labels=['棄牌','跟注','加注'];
const answer=dealLesson(button,tens,[overbet,short,smallStack,middle,smallBet,cutoffPrice],{
  id:'king-check-price',title:'大盲拿 A❤️6❤️ 每次都棄牌，權益更低的 Q🔷J❤️ 怎麼反而都跟？',
  tags:['Chip EV','50bb','30bb','20bb','BTN','BB','SRP','翻牌雙過','delayed c-bet','權益實現'],
  replyStudy:{id:overbet,combo:tens},
  focusByNode:{[cutoffPrice]:'QJo',[overbet]:'QJo',[smallStack]:'QJo',[smallBet]:'QJo'},
  holding:'TdTc',
  intro:'50bb，BTN 開 2.3bb，大盲跟。翻牌 K♠️7🔷2❤️ 雙方過，轉牌 9☘️ 大盲再過。BTN 拿 T🔷T☘️，這次打 7.6bb 進 6.1bb。',
  question:'大盲若拿兩張高牌，這一注希望他棄牌，還是更想要他跟？如果大盲拿 A❤️6❤️ 或 Q🔷J❤️，哪一手比較適合跟注？',
  feedback:'BTN 拿 TT 打大注，能讓一些原本有機會反超的牌棄掉，也能向願意跟注的一對 9 收費。換你坐大盲，A❤️6❤️ 的權益明明高過跟注門檻，為什麼還該棄？',
  sections:[
    {title:'先把下注前後的價格算出來',paragraphs:[
      '只看 BTN 開池這桌。50bb 翻牌雙過以後，大盲在 9☘️ 約六成三再過。這組 TT 到了這裡，有約 96% 打 7.6bb。大盲要補 7.6bb，跟完底池 21.3bb，後面還留約 40bb。',
      '如果一跟就保證攤牌，至少要拿回 7.6 除以 21.3，約 35.7%。現在把自己放到大盲的位置，面對的是 BTN 所有會打這個大小的牌，還不知道他拿 TT。',
      'Q🔷J❤️ 和 A❤️6❤️ 的攤牌權益都超過四成。只按這一道價格算，兩手都可以跟，而且 A high 還多一點。原解裡大盲拿這組 QJ 每次都跟，拿這組 A6 每次都棄牌。'
    ],chart:chart('面對 BTN 7.6bb，假設跟完免費攤牌和實際跟注各值多少？',()=>
      [['QJ','QdJh'],['A6','Ah6h']].flatMap(([hand,c])=>checkDown([overbet],c).map(([,v],i)=>
        [hand+(i?' · 實際跟注':' · 免費攤牌'),v])),
      '兩手都把現在棄牌當作零。A6 原本估計能賺兩個大盲以上，加入河牌的決定以後，跟注反而虧近一個大盲。','call','bb')},
    {title:'換回 BTN，這次知道自己手上是哪兩張牌',paragraphs:[
      'BTN 拿 T🔷T☘️。大盲就不可能帶著這兩張 T 來跟。先把所有衝突的組合扣掉，再按其他每一組牌走到這裡的權重，分別乘上這次棄、跟、加注的比例。',
      '加總以後，約三分之二直接棄，約三成跟，另外有約 3.4% 加注。拿 9♠️8🔷，大盲有約 97% 跟。拿 7♠️6♠️，跟注和棄牌就接近各一半。再換成 2♠️2🔷，這組三條幾乎都加到 19.3bb。',
      '這幾手說明了為什麼要拆三段。打出去確實能留下比 TT 差的一對，但對手願意再加注時，手上的一對 T 沒有原來那麼舒服。'
    ],chart:chart('BTN 固定 T🔷T☘️，大盲面對 7.6bb 的完整回應',()=>parts.map((k,i)=>[labels[i],pct(replies()[k].share)]),
      '這裡知道 BTN 的牌，計算大盲怎麼回應。第一張圖則是大盲知道自己的牌，估計對面整段下注範圍。',parts)},
    {title:'打掉兩張高牌有價值，讓他跟也可以賺',paragraphs:[
      '把大盲選擇棄牌的組合拿出來。TT 面對這些牌還有約 94% 的權益。換句話說，如果能免費攤牌，這些牌合計還有約 6% 可以從你手上分走。',
      '遇到跟注，TT 仍有約七成權益。9♠️8🔷 和 7♠️6♠️ 對你都只有五張能贏，Q🔷J❤️ 則有八張。可以在下方切換成 QQ，看看同一手 QJ 少了哪四張。',
      '真正讓 TT 頭痛的是加注。遇到這一段，權益掉到約 42%。還要分清楚對手加到多少，後面要再跟注幾次，不能把 42% 當作所有加注都能跟注的理由。'
    ],chart:chart('大盲採取不同回應時，T🔷T☘️ 還有多少攤牌權益？',()=>parts.map((k,i)=>[labels[i]+'的牌',pct(replies()[k].equity)]),
      '每一列都站在 BTN 這邊。第一列越高，表示被打掉的那一段原本就越少能反超。'),
    riverStudy:{board:'Ks7d2h9c',seats:['BTN','BB'],hands:[pockets,['Ah6h','QdJh','7s6s','9s8d','2s2d']],initial:'Ad'}},
    {title:'A high 比較常領先，卻未必比較能把底池拿走',paragraphs:[
      '回到大盲。對手拿 K🔷8☘️ 時，A6 只有三張 A 能贏，QJ 有四張 T。對手拿 9♠️7❤️，A6 一張也沒有，QJ 仍然有四張，中了就是最大的順子。兩手面對強牌時，能改善到的程度不同。',
      'A6 原本的權益有一部分來自領先 QJ、JT 等還沒中的牌。這些牌河牌沒中，BTN 若再打大注詐唬，大盲得敢用 A high 跟注才贏得到。換成 QJ，河牌來 T 就有最大順子，還有機會在河牌向 BTN 拿價值。',
      '這是理解權益實現的一種方式。能確定的是原解把後續下注算進來，A6 跟注少賺很多。至於落在哪張河牌、被哪一手詐唬打掉，還沒有逐張河牌的行動解。'
    ],chart:chart('固定大盲底牌，BTN 這筆大注裡有多少手上拿 K？',()=>faces(['QdJh','Ah6h'],c=>
      share(range(overbet,c),r=>r.key.includes('K'))),
      '拿 QJ 其實更常遇到 K。不能把 QJ 能跟單純解釋成擋掉比較多強牌。')},
    {title:'同樣 7.6bb，換成 CO 下注還能每次跟 QJ 嗎？',paragraphs:[
      '維持 50bb 和同一個牌面，改由 CO 開到 2.3bb，翻牌也過牌。大盲拿 Q🔷J❤️ 面對 7.6bb，跟注只比棄牌多賺約 0.05bb。換成 BTN，跟注多賺 0.54bb。兩邊拿 K 的比例卻都在三成左右。',
      '差別之一在於對手用哪些牌詐唬。CO 還有 9.1% 是沒成對的 Ax，BTN 只剩 0.2%。少掉這些 A high，換成 J4、T8 這類牌，QJ 在河牌沒中對、沒補順時，仍有機會贏。',
      '面對 CO，這組 QJ 有 38% 跟注，對上 BTN 每次都跟。實戰想用 Q high 跟注，先問對手打大注的弱牌裡，有多少自己還贏不了。',
    ],comparison:queenJackBets(0)},
    {title:'把價格降下來，A6 還要放嗎？',paragraphs:[
      '換到 30bb，底池 5.7bb，BTN 只打 1.15bb。大盲這組 A6 約 94% 跟，QJ 除了跟以外，還有約 37% 直接加到 5.55bb。價格一變，多出防守的方式。',
      '20bb 的另一桌，底池 5.5bb，BTN 打 4.55bb。大盲拿這組 A6 仍然每次都棄牌，拿這組 QJ 則幾乎每次都跟。這兩桌連後手和下注範圍都換了，不能把差異全歸因於下注尺寸。',
      '實戰遇到 delayed c-bet，底池賠率可以先算。下一步就挑兩手都超過門檻的牌，分別發一張對方可能繼續打的河牌。哪一手還能再跟一街，又是哪一手能反過來收更多？'
    ],chart:chart('大盲拿 A❤️6❤️，三種實際價格下跟注比棄牌多賺多少？',()=>buttonPrices.map((id,i)=>
      [['20bb · 4.55bb','30bb · 1.15bb','50bb · 7.6bb'][i],gain(id,'Ah6h','C','F')]),
      '30bb 跟小注也只比棄牌多賺一點。拿 A high 抓詐時，先算跟注門檻，再想想河牌還會遇到哪些難跟的大注。','call','bb')}
  ],
  transfer:'換成 50bb 的 CO 開池，一樣打 7.6bb。大盲還是拿 A6 跟 QJ，可以照抄這組棄、跟嗎？',
  resolution:'這手 A6 仍然幾乎都會棄牌。QJ 則從每次跟注變成不到四成會跟注。對上 CO，大盲就算猜對他在詐唬，河牌沒補到順子或對子，還是有機會輸給 A high。',
  rule:'當兩手都達到直接攤牌的門檻，從落後時能改善到多強、領先時能不能跟注下一注，分別檢查一次。'
});

export const kingCheckPairs=[pocket,answer];
