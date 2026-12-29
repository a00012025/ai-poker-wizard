import {chart} from '../../lesson-chart.js';
import {tags,rate,value,delta,share} from './asym-metrics.js';

const ten='ft-8051-BTN-SB-R2',fifteen='ft-7941-BTN-SB-R2',twenty='ft-7949-BTN-SB-R2';
const early='ft-7949-UTG-SB-R2',late='ft-7949-CO-SB-R2';
const openers=['f7949-UTG','f7949-CO','f7949-BTN'];

const smallBlindOpen={
  topic:'chip_open',id:'core-asym-small-blind-open',
  title:'SB 拿 T9s，為什麼 10bb 跟，20bb 反而推？',
  aim:'先固定 BTN 觀察小盲碼量，再改由 UTG 和 CO 開池，比較平跟、非全下 3bet 和全下的分工',
  tags:[...tags,'SB','UTG','CO','BTN','10bb','15bb','20bb','3bet'],
  focus:'T9s',nodeIds:[ten,fifteen,twenty,early,late,...openers,'f8051-BTN','course-8051-btn-vs-10','course-7941-btn-vs-15','course-7949-btn-vs-20'],
  focusByNode:Object.fromEntries(openers.map(id=>[id,'KTo'])),
  intro:'BTN 25bb 開到 2bb，大盲有 45bb，輪到你在 SB 拿 T9s。假設只剩 10bb，你會花 1.5bb 看翻牌，還是趁對手有機會棄牌直接推？如果你的籌碼加倍呢？',
  question:'籌碼越短，越應該把平跟的牌都拿去推嗎？',
  feedback:'先比較推能打掉哪些牌，再算這些牌留下來，自己有多難打。拿 T9s 和 A2o 對照，兩個問題會有很不一樣的答案。',
  sections:[
    {
      title:'同一個 BTN，小盲從 10bb 到 20bb',
      paragraphs:[
        '三桌都是 BTN 25bb、BB 45bb，前五家的籌碼則各不相同。大盲都有能力把兩家推滿。SB 就算只想跟 BTN 單挑，也得考慮平跟可能讓大盲便宜進來，還有被他加注的風險。',
        '先不看手牌。小盲 10bb 時平跟約 8%，到 15bb 剩約 4%，20bb 剩約 3%。那麼少掉的平跟，是不是都移到全下了？',
        '三桌直接推的比例只差約 1%，總防守量卻少了將近 6%。小盲變深的同時，有些牌從平跟換成推，也有一批牌從推換成棄牌。',
      ],
      chart:chart('面對 BTN 開 2bb，SB 直接推的比例',()=>[
        ['SB 10bb',rate(ten,'RAI')],['SB 15bb',rate(fifteen,'RAI')],['SB 20bb',rate(twenty,'RAI')],
      ],'看起來三桌都推四分之一。把兩手有代表性的牌抽出來，才看得到裡面發生什麼事。','jam'),
    },
    {
      title:'T9s 希望哪些牌現在就棄掉？',
      paragraphs:[
        'T9s 碰到一堆 A high、K high，常常只要五張公共牌都沒幫忙就輸。能把這些牌打掉很好。但 SB 只剩 10bb，假設你推、大盲棄牌，BTN 只需要補 8bb 打 22bb，約 36% 就能跟。',
        '如果小盲有 20bb，BTN 要補 18bb 爭 42bb，門檻升到約 43%。同樣是開 2bb，被推回來的代價差很多。BTN 自己也會調整，他開池的範圍從約 35% 擴到約 42%。',
        '大盲已棄牌，BTN 在 10bb 那桌拿 K8s 每次跟，開到 2bb 的 Ax 更是一組都不棄。推到 15bb 就能打掉 K8s、A2o 和 A3o。到了 20bb，連 A6o 都棄牌，A7o 卻還是十二組全跟。',
        'T9s 就算被跟，遇到 AK、AQ 之類還能靠中對反超，兩張牌也能一起做順子或同花。10bb 時平跟明顯較好。到 15bb，直接推已經小幅領先平跟，20bb 差距再拉大。',
      ],
      chart:chart('SB 拿 T9s，平跟和全下各賺多少？',()=>[
        ['10bb 跟',value(ten,'T9s','C')],['10bb 推',value(ten,'T9s','RAI')],
        ['20bb 跟',value(twenty,'T9s','C')],['20bb 推',value(twenty,'T9s','RAI')],
      ],'10bb 直接推也略賺，卻放棄了約 0.33bb 的平跟收益。一個動作有利潤，還要和最好的替代方案比較。',['call','jam','call','jam'],'bb'),
    },
    {
      title:'A2o 擋住大 A，怎麼沒跟著多推？',
      paragraphs:[
        '手裡有一張 A，確實會讓兩個對手少拿到一些 AA、AK、AQ。可是大盲棄牌後，扣掉小盲的 A 和 2，BTN 願意跟注的牌裡，A3 到 AK 從 10bb 的 31.3% 增加到 20bb 的 46.4%。小盲拿 A2o，即使中 A 也常常輸踢腳。',
        '10bb 時 A2o 幾乎都推，跟注其實也只少賺約 0.007bb。到 20bb，跟和推都已經虧，約 2.33% 會加到 5bb，這個尺寸的 EV 接近棄牌。',
        '把 2 換成同花的 5 再看。20bb 的 A5s 推還能賺將近 1bb。兩手都擋 A，但同花、低順和踢腳的差異，會在真的被跟注時一起反映出來。',
      ],
      chart:chart('SB 拿弱 A 直接推，相對棄牌的 EV',()=>[
        ['10bb A2o',value(ten,'A2o','RAI')],['15bb A2o',value(fifteen,'A2o','RAI')],
        ['20bb A2o',value(twenty,'A2o','RAI')],['20bb A5s',value(twenty,'A5s','RAI')],
      ],'阻擋效應只能說明對手拿到某些牌的機會變少，還要估計沒擋住的那一批會怎麼跟。',null,'bb'),
    },
    {
      title:'固定小盲 20bb，把開池的人往前移',
      paragraphs:[
        '同一桌，UTG 有 100bb、CO 有 30bb、BTN 有 25bb。三家都開 2bb，跟你打都是 20bb。各自拿來開池的牌卻從約 18% 到 33%，再到 42%。',
        '像 A8o、KTo、QTo，UTG 都棄牌，到了 CO 和 BTN 則都開。T9s 攻擊後面兩個位置，多了一批可以逼對手做決定的牌。回到 UTG，T9s 推還是賺，平跟卻又多賺約 0.15bb。',
        '55 也有類似的變化。面對 UTG 幾乎都平跟，遇到 CO 和 BTN 則都推。它很樂意讓兩張高牌放棄勝率，前提是對手有開進來，而且有機會棄掉。',
      ],
      chart:chart('SB 20bb，面對不同開池方的全下率',()=>[
        ['UTG 開',rate(early,'RAI')],['CO 開',rate(late,'RAI')],['BTN 開',rate(twenty,'RAI')],
      ],'平跟往相反方向走，從約 14% 到 8% 再到 3%。這裡同時換了開池方的位置和他在整桌的碼量。','jam'),
    },
    {
      title:'對 UTG，非全下 3bet 留給誰？',
      paragraphs:[
        '如果 SB 只加到 5bb，UTG 可以用更多牌補 3bb，也可能再推回來。AA 和 KK 都很歡迎這些額外的投入，兩手在這裡都選非全下 3bet。拿 AA 直接推，反而少賺約 0.67bb。',
        '另一端的 A9o，平跟常常被更好的 A 壓制，直接推 20bb 又比加到 5bb 少賺約 0.298bb。它大多棄牌，少數加到 5bb，讓對手為了繼續多投入籌碼，自己也還留有遇到強力回應時棄牌的空間。',
        '大小兩端都有，一頭是 AA、KK，另一頭是接近棄牌的牌。這種加注範圍就有極化的特徵。不過中間還混著 77、JTs。全下則會一起帶著 88 到 JJ、AQo、AKo 和一些 suited broadway，不宜把兩個尺寸套成同一張強弱排行榜。',
      ],
      chart:chart('面對 UTG，SB 加到 5bb 比直接推多賺多少？',()=>[
        ['AA',delta(early,'AA','R5','RAI')],['A9o',delta(early,'A9o','R5','RAI')],
        ['JTs',delta(early,'JTs','R5','RAI')],['AQo',delta(early,'AQo','R5','RAI')],
      ],'A9o 用較小的尺寸加注，EV 比全下高，卻只跟棄牌打平。AA 用同一個尺寸，卻能比全下多賺不少。',null,'bb'),
    },
  ],
  rule:'小盲要先估計開池範圍有多寬，再看推回去讓對手用哪些牌跟注全下。最後逐手比較，這手牌更在乎逼走高牌、便宜看翻牌，還是讓較弱的牌願意跟注。',
  transfer:'T9s 在 20bb 可以對 BTN 推，87s 照著推行不行？',
  resolution:'87s 平跟已經貼近零，直接推約虧 0.25bb。假設對手拿 99 跟注全下，T9s 還有一張高牌，87s 兩張都在下面。用同花連張挑牌時，除了看能不能成順，也要看有多少張牌能靠中一對反超。',
};

const shoveEight='f7992-UTG+1';
const lj='ft-7992-UTG+1-LJ-RAI',hj='ft-7992-UTG+1-HJ-RAI',co='ft-7992-UTG+1-CO-RAI';
const button='ft-7992-UTG+1-BTN-RAI',sb='ft-7992-UTG+1-SB-RAI',bb='ft-7992-UTG+1-BB-RAI';

const isolateEight={
  topic:'chip_open',id:'core-asym-isolate-eight',
  title:'前位推 8bb，拿 55 要跟注、再推，還是棄牌？',
  aim:'沿著同一張桌子看六個回應位置，分清搶主池和承擔邊池風險的代價',
  tags:[...tags,'LJ','HJ','CO','BTN','SB','BB','8bb','隔離','邊池'],
  focus:'55',nodeIds:[lj,hj,co,button,sb,bb,shoveEight],
  intro:'UTG 棄牌，UTG+1 剩 8bb 直接推。接下來的 LJ 有 29bb、HJ 26bb、CO 32bb、BTN 14bb、SB 23bb、BB 11bb。假設每次輪到你以前，中間的人都已經棄牌了。',
  question:'同一手 55，面對同一個 8bb 的全下，為什麼在 LJ 該棄牌，到了 BTN 卻很常再推？',
  feedback:'跟短碼打，最多都只出 8bb。但你為了單獨跟他打，需要承擔的額外風險，每個位置都不同。',
  sections:[
    {
      title:'前位已經全下，還能逼誰棄牌？',
      paragraphs:[
        'UTG+1 在這桌直接推了約 24% 的牌。不管你拿 AA 還是 55，再加注都沒辦法讓他把牌收回去。要拿走主池，你得在攤牌時贏過他。',
        '那為什麼還要加注？假設 BTN 只跟 8bb、小盲棄牌，大盲只要再補 7bb，就能看到翻牌。這時 BTN 還有 6bb，BB 還有 3bb，兩家在翻牌仍能繼續下注。BTN 推到 14bb 以後，BB 只有 11bb，要跟就得把剩下的 10bb 全部放進去。',
        '這種為了減少一起攤牌的人數而加注的打法，常叫作隔離。把後面的人趕走，可以提高分到主池的機會。代價是有人真的拿強牌跟，可能還要輸掉另外一筆籌碼。',
      ],
      chart:chart('前面都蓋，輪到各家時再推的比例',()=>[
        ['LJ 29bb',rate(lj,'RAI')],['HJ 26bb',rate(hj,'RAI')],['CO 32bb',rate(co,'R23')],
        ['BTN 14bb',rate(button,'RAI')],['SB 23bb',rate(sb,'R11')],
      ],'CO 和 SB 分別只需要推到 23bb 和 11bb，後面就沒有人還能再加。這兩家都會留下一部分自己的籌碼。','jam'),
    },
    {
      title:'同一手 55，先只比較跟 8bb',
      paragraphs:[
        'LJ 後面還有五家。就算只想出 8bb，遇到 CO 拿 32bb 再推，還要決定要不要把剩下的 21bb 一起放進去。這時候就算棄牌，先前跟進去的 8bb 也已經拿不回來。',
        '輪到 CO，後面只剩三家。到 BTN 又少了一家。最後 BB 只要補 7bb，確定不會再有人加注，底池 17.5bb，拿到四成就能回本。',
        '圖裡每一格都是平跟相對現在棄牌的收益，已經把後續可能碰到的回應算進去。只看一開始要不要跟 8bb，看不出這個差距。',
      ],
      chart:chart('持 55，跟到 8bb 的 EV',()=>[
        ['LJ',value(lj,'55','C')],['CO',value(co,'55','C')],['BTN',value(button,'55','C')],
        ['SB',value(sb,'55','C')],['BB',value(bb,'55','C')],
      ],'LJ 跟和再推都虧，CO 已經可以進場。大盲除了少付 1bb，還拿到最後決定的權利。',null,'bb'),
    },
    {
      title:'BTN 的 14bb 到底怎麼分？',
      paragraphs:[
        '假設 BTN 推 14bb，小盲棄牌，大盲用 11bb 跟。三家各拿 8bb，加上 1bb 前注和小盲的 0.5bb，主池一共 25.5bb。BTN 和 BB 再各放 3bb，另外形成 6bb 的邊池，BTN 多出來的 3bb 退回。',
        '如果短碼拿 AA，BTN 拿 55，BB 拿 KQ，公共牌發出 J♠️8❤️6🔷3☘️2♠️，主池歸短碼，BTN 還是贏走 6bb 邊池。如果大盲改拿 88，他翻到三條，主池和邊池就都歸他。',
        '若兩盲都蓋，BTN 跟 8bb 和推 14bb 的結果完全一樣。兩種打法的價值差在後面的人怎麼回應。看看 55、77、99 各有多少次想再推。',
      ],
      chart:chart('BTN 面對 8bb 全下，拿到各手牌時再推的比例',()=>[
        ['55',rate(button,'RAI','55')],['77',rate(button,'RAI','77')],['99',rate(button,'RAI','99')],
        ['AA',rate(button,'RAI','AA')],
      ],'77 推得比 99 多，AA 也保留不少平跟。這些牌兩種繼續方式的 EV 都非常接近，別拿頻率排名代替手牌強弱。','jam'),
    },
    {
      title:'兩張高牌和大對子，想留下的人不一樣',
      paragraphs:[
        '假設 BTN 只跟 8bb，小盲棄牌，又讓大盲拿 KQs 跟進來。BTN 如果是 77，多了兩張要閃的高牌。換成 AA，反而希望 KQs 這種牌願意跟注。把所有強牌都拿去再推，就少了用強牌平跟、讓後手玩家有機會再加注的選項。',
        '換一手 ATo。它擋住一些 AA、AK、AQ，不代表再推一定好。LJ 拿它平跟比再推多賺約 0.23bb。後面還有好幾家，其中 CO 甚至能跟滿你的 29bb。對上那一批願意把底池造大的牌，ATo 會很不好受。',
        '到了 BTN，最多只可能多打 6bb，ATo 也開始常常再推。不過它在這裡跟和推幾乎打平，重點是可以穩定參與主池了。',
      ],
      chart:chart('拿 ATo，平跟比再推多賺多少？',()=>[
        ['LJ',delta(lj,'ATo','C','RAI')],['CO',delta(co,'ATo','C','R23')],
        ['BTN',delta(button,'ATo','C','RAI')],['SB',delta(sb,'ATo','C','R11')],
      ],'最前面一格的差異值得調整。後面幾格接近零，尤其只有千分之幾個大盲時，收斂誤差也可能改變排序。',null,'bb'),
    },
    {
      title:'輪到小盲，怎麼又開始大量平跟？',
      paragraphs:[
        'SB 有 23bb，BB 只剩 11bb。SB 推到 11bb，大盲要跟注也只比原本多補 3bb，小盲能施加的壓力有限。反過來，小盲只跟 8bb，就算大盲推回來，小盲也只要再跟 3bb。',
        '所以從 BTN 到 SB，再推的比例略降，平跟卻多出 5% 以上。把兩種選擇加起來，SB 其實參與了更多手牌。',
        '例如 KJo 在 BTN 跟和推都約虧 0.32bb，到了 SB 兩種選擇都賺約 0.17bb。少了一個還沒表態的人，又已經付了半個盲，就能讓同一手邊緣牌跨過零。',
      ],
      chart:chart('各家直接跟到 8bb 的比例',()=>[
        ['LJ',rate(lj,'C')],['CO',rate(co,'C')],['BTN',rate(button,'C')],
        ['SB',rate(sb,'C')],['BB',rate(bb,'C')],
      ],'最後的大盲沒有隔離的對象了，全部防守都算在跟注裡。讀這張圖時，要把第一張的再推一起放回來。','call'),
    },
  ],
  rule:'短碼已經全下，先確認攤牌能不能分到主池。再問多推能趕走誰，如果沒趕走，邊池最多得多打多少。',
  transfer:'如果你在 CO 有 32bb，推到 23bb，只有 14bb 的 BTN 跟，這手最多會輸多少？',
  resolution:'只會輸 14bb。前面 8bb 要和兩家爭主池，後面 6bb 只和 BTN 爭邊池。推過去卻沒有人能配對的 9bb 會退回，連同原本沒推出去的 9bb，至少還有 18bb 留在手上。',
};

const smallOpens=['f7992-UTG','f7992-HJ','f7992-CO','f7992-BTN'];
const responses=['ft-7992-UTG-BB-R2','ft-7992-HJ-BB-R2','ft-7992-CO-BB-R2','ft-7992-BTN-BB-R2'];
const atSeat=(ids,measure)=>ids.map((id,i)=>[['UTG','HJ','CO','BTN'][i]+' 開',measure(id)]);
const [,faceHJ,,faceBTN]=responses;
const [,openHJ,openCO,openBTN]=smallOpens;

const bigBlindSplit={
  topic:'chip_bb',id:'core-asym-big-blind-split',
  title:'同樣只要補 1bb，為什麼 BB 面對 BTN 開池比面對 HJ 更常棄牌？',
  aim:'把開池和直接推拆開，從 97o、A2o 和 AA 看懂大盲同時多推又多棄的原因',
  tags:[...tags,'BB','UTG','HJ','CO','BTN','11bb','14bb'],
  focus:'97o',nodeIds:[...responses,...smallOpens],
  focusByNode:Object.fromEntries(smallOpens.map(id=>[id,'K9o'])),
  intro:'你坐 BB 有 11bb，手上 97o。這桌 UTG 17bb、HJ 26bb、CO 32bb、BTN 14bb。假設每次只有一家開到 2bb，其他人都棄牌。你只要再補 1bb 就可以看翻牌。',
  question:'越後面的位置開池越寬，那對 BTN 應該是最好防守的吧？',
  feedback:'在這一桌，BB 面對 HJ 只蓋約 11%，面對 BTN 卻會棄牌約 31%。先把 BTN 願意入池的牌，和他真的會開 2bb 的牌拆開。',
  sections:[
    {
      title:'看到尺寸，對手已經告訴你一件事',
      paragraphs:[
        'HJ 幾乎把所有想玩的牌都開到 2bb，約占全部手牌的 24%。CO 開池約 22%，另外還有約 7% 直接推到跟身後三家交手的最大有效籌碼。一直到 BTN，願意入池的牌增加到約 38%。',
        '如果用這 38% 估計大盲平跟的價值，就把一大批根本不會開 2bb 的牌算進去了。BTN 有約 26% 是直接推 14bb。像 A2o、T9s、98s 都走了那一條路。',
        '換句話說，看見 2bb 的瞬間，就要把那些牌拿掉。現在才開始比較面對哪個位置的大盲最好打。',
      ],
      chart:chart('沒人先入池時，各位置開到 2bb 的比例',()=>atSeat(smallOpens,id=>rate(id,'R2')),
        'BTN 進場最多，卻只拿約 12% 的牌開池。這些牌還得繼續拆，看哪一端最會讓大盲難受。','raise'),
    },
    {
      title:'BTN 開池，強牌和弱牌各占多少？',
      paragraphs:[
        '把每家開 2bb 的份量都當作一百。先看 TT 以上的大對子。這些牌在 BTN 還是都開池，分母卻縮小很多，所以大盲遇到大對子的比重反而最高。',
        '另一端也很有趣。像 K8o、K9o、Q9o、J7s 這些牌，BTN 也留在開池裡。用 2bb 有機會偷到 2.5bb，碰到很強的回應又不必每次都把 14bb 一起賭上。',
        '強牌和弱牌都留在開池裡，中間一大段直接推，這就是極化的開池範圍。不過，從大盲的角度再想一次。剛才列在弱牌那一端的牌，碰上手裡的 97o 還算弱嗎？',
      ],
      chart:chart('各家開 2bb 的組合裡，TT 到 AA 占多少？',
        ()=>atSeat(smallOpens,id=>share(id,'R2',h=>['TT','JJ','QQ','KK','AA'].includes(h))),
        '還沒扣除大盲自己的底牌。BTN 開池約每五組就有一組大對子，HJ 則約每十一組才有一組。','raise'),
    },
    {
      title:'97o 最想中的牌，也可能是最麻煩的牌',
      paragraphs:[
        '翻牌如果是 9♠️5🔷2❤️，你拿 97o 中頂對。遇到 K9、Q9、J9，雙方都中了 9，卻是你的 7 輸掉踢腳。這幾手剛好都常出現在 BTN 的開池裡。',
        'BB 再補 1bb 打 5.5bb，表面看只需要約 18% 的底池份額。但補完 1bb 還有 9bb 要打。中對落後時可能還得跟注，沒中又常常得放棄後面反超的機會。',
        '把 97o 換成 97s。就算遇到同一批大 9，同花和同花聽牌還是多了一些可以繼續的牌面。兩手對上 BTN 的平跟收益都掉了，只有不同花的那一手跌到零以下。',
        '再往下找一手 86o。平跟只比棄牌少賺約 0.001bb，比 97o 接近打平將近 0.1bb。K9、Q9、J9 都能在 9 高翻牌壓住 97o 的踢腳，86o 配到 8 卻不會讓這些牌一起中對。',
      ],
      chart:chart('大盲補 1bb，跟注相對棄牌的 EV',()=>[
        ['HJ　97o',value(faceHJ,'97o','C')],['BTN　97o',value(faceBTN,'97o','C')],
        ['HJ　97s',value(faceHJ,'97s','C')],['BTN　97s',value(faceBTN,'97s','C')],
      ],'兩手都會被大 9 壓制，能成同花的那一手還有別的贏法。拿掉同花性，這裡剛好從跟變成棄牌。',null,'bb'),
    },
    {
      title:'大盲棄牌和全下的頻率都提高了',
      paragraphs:[
        '遇到 BTN 這個開池，拿 97o 不容易繼續，換成 A2o 呢？同樣對 K9o、Q9o、J7s，現在是你拿著一張比他們都大的 A。手裡的 A 還能擋掉一些 AA 和 AK。',
        '把這些弱牌打掉，當下就贏底池。如果平跟，很多牌面 A high 雖然還領先，碰到下注卻很難一路跟下去。直接全下就能打掉一部分弱牌，被跟注也能看完五張公牌。',
        'A2o 對 HJ 是平跟，對 BTN 卻幾乎全部直接推。整體看，BB 對 BTN 約四分之一直接推，也有約三成棄牌。這兩塊都是從平跟的空間裡分出來的。',
      ],
      chart:chart('大盲面對 2bb 開池，推 11bb 的比例',()=>atSeat(responses,id=>rate(id,'RAI')),
        '面對 HJ 約 73% 平跟，對 BTN 剩約 44%。只盯著總防守頻率，很容易漏掉大盲其實加注得更積極。','jam'),
    },
    {
      title:'如果連 A2o 都推，AA 呢？',
      paragraphs:[
        '把剛才想讓它們棄牌的 K9、Q9 留下來，誰最高興？AA 很歡迎它們中一個對。尤其 BTN 的開池裡，有不少牌雖然願意用 2bb 偷盲，卻很難承受再補 9bb。',
        '所以 AA 對 HJ 幾乎都推，比平跟多賺約 0.27bb。到了 BTN 這邊，反而有約 99% 平跟，比推多賺約 0.35bb。',
        '這也提醒你，看到 BB 這裡平跟，不能就把大對子全部刪掉。除了 AA，KK 也幾乎都留在跟注範圍裡。',
      ],
      chart:chart('同樣 11bb，BB 拿 AA 直接推的比例',()=>[
        ['HJ 開',rate(faceHJ,'RAI','AA')],['BTN 開',rate(faceBTN,'RAI','AA')],
      ],'A2o 喜歡把對手的兩張活牌打掉，AA 喜歡讓這些牌繼續玩。改變一手牌，對同一批弱牌的期待就反過來。','jam'),
    },
  ],
  rule:'短碼開池和全下並存時，先把另一個尺寸拿走的牌扣掉。弱牌端如果剛好壓制你的踢腳，便宜的跟注也可能不划算。',
  transfer:'面對 BTN，97o 得棄牌，那麼小一級的 86o 是不是更吃虧？',
  resolution:'86o 平跟約虧 0.001bb，反而比 97o 少虧將近 0.1bb。碰到 K9、Q9、J9，86o 中對的那張牌不會同時讓對手中一個比較好的對子。兩手最後都多半棄牌，接近可以跟的卻是 86o。',
};

const vsCOJam='ft-7992-CO-BB-R23',vsBTNJam='ft-7992-BTN-BB-RAI';
const biggerPair=h=>h.length===2&&h!=='22';
const noAceOrPair=h=>h.length===3&&h[0]!=='A';

const bigBlindCap={
  topic:'chip_bb',id:'core-asym-big-blind-cap',
  title:'面對 23bb 和 14bb 兩個全下，BB 都只要補 10bb',
  aim:'把無法跟滿的籌碼退回，從 22 和 A2o 找出真正改變跟注範圍的組合',
  tags:[...tags,'BB','CO','BTN','11bb','14bb','23bb','跟注全下'],
  focus:'22',nodeIds:[vsCOJam,vsBTNJam,openCO,openBTN,responses[2]],
  intro:'8 人桌，你在大盲有 11bb。先是 CO 有 32bb，開到 23bb，BTN 和 SB 都棄牌。另一次是前面棄牌到 BTN，他推 14bb，SB 也棄牌。兩次你都拿 22。',
  question:'CO 推得比較大，跟他是不是需要更高的勝率？',
  feedback:'你總共只有 11bb。兩次跟注全下都只要再補 10bb，打的是相同大小的底池。但這手 22 對 CO 幾乎都蓋，對 BTN 卻可以穩定跟注。',
  sections:[
    {
      title:'先把贏不到的籌碼扣掉',
      paragraphs:[
        'CO 加到 23bb，是因為他身後最多還有一個 23bb 的 SB。等其他人都棄牌，CO 超過你 11bb 的那 12bb 會退回去。BTN 推 14bb 也一樣，超過你的 3bb 退給他。',
        '兩次都是你和對手各放 11bb，還有小盲 0.5bb 和前注 1bb，總共 23.5bb。你已經放了大盲，所以再補 10bb，需要約 42.6% 的底池份額。',
        '接下來看實際的跟注比例。兩個位置差了 5% 以上，等於有七十多組手牌的差距。既然價格相同，差別就要往對手拿哪些牌推去找。',
      ],
      chart:chart('只剩 BB，面對全下願意跟的比例',()=>[
        ['CO 推 23bb',rate(vsCOJam,'C')],['BTN 推 14bb',rate(vsBTNJam,'C')],
      ],'CO 和 BTN 宣告的籌碼不同，BB 真正要冒的風險相同。兩個跟注率都以大盲輪到決定時的手牌為分母。','call'),
    },
    {
      title:'先站在 22 的角度幫對手分組',
      paragraphs:[
        '拿 22，最不想看到的是 33 以上任何一手口袋對。碰到兩張沒配對的高牌，常常可以靠原本這一對撐到攤牌。對上更大的口袋對，反超最直接的機會只剩另外兩張 2。',
        'CO 約 7% 的牌選擇推到 23bb，BTN 約 26% 直接推。兩家都會把 TT 以上留給開池。那讓 22 這麼痛苦的大對子從哪裡來？光是 33 到 77，對 22 就已經全都是大對子。',
        '把全下裡所有比 22 大的口袋對算一次，再找另一批沒有 A、也沒配對的牌。下圖先用對手原來的組合數算比例，還沒扣掉大盲的底牌。',
      ],
      chart:chart('兩種全下裡，各類手牌占多少？',()=>[
        ['CO　33 以上',share(openCO,'R23',biggerPair)],['BTN　33 以上',share(openBTN,'RAI',biggerPair)],
        ['CO　無 A 散牌',share(openCO,'R23',noAceOrPair)],['BTN　無 A 散牌',share(openBTN,'RAI',noAceOrPair)],
      ],'CO 全下約每四組就有一組比 22 大的對子，BTN 約十組才有一組。其他未列出的還包括各種 A 和 22。','jam'),
    },
    {
      title:'把 22 往上挪兩格',
      paragraphs:[
        '大盲拿 22 會擋掉對手自己的 22，卻完全沒擋住 33、44、55。把它換成 44，事情就變了。原本最怕碰到的 33，現在換成對手只剩兩張 3 可以直接反超。',
        '這個差別對 CO 特別大。因為 CO 推的範圍本來就小，22 和 33 兩手加起來，大約占了八分之一。BTN 推的牌裡，同樣兩手合計只占約 3.5%。',
        '所以 22 更歡迎 BTN 推，44 對 CO 卻沒有比較難跟注全下。把牌再升到 66，跟 CO 的 EV 約 3.44bb，跟 BTN 約 2.89bb，方向已經反過來了。',
        '留意 CO 只開到 2bb 的情況。這次大盲拿 22 主動推 11bb，比棄牌多賺約 1.11bb。CO 先開到 2bb 的牌還有一部分會棄，直接推的牌卻一定會和你攤牌。',
      ],
      chart:chart('大盲拿小對子，跟注相對棄牌的 EV',()=>[
        ['CO　22',value(vsCOJam,'22','C')],['BTN　22',value(vsBTNJam,'22','C')],
        ['CO　44',value(vsCOJam,'44','C')],['BTN　44',value(vsBTNJam,'44','C')],
      ],'更寬的全下對 22 幫助很大。44 已經打得贏好幾組小對子，兩邊跟下去反而差不多。',null,'bb'),
    },
    {
      title:'拿 A2o 跟注全下，最想多看到哪類牌？',
      paragraphs:[
        '有一張 A，會擋掉對手一些更好的 A。但拿 A2o 遇到 33 到 77，只有 A 是高牌，碰到另一手更大的 A，連中 A 都可能輸。',
        '這時候回頭看第二張圖裡，沒有 A 也沒有對子的那一批。BTN 多推了 K7s、Q9s、J9s、98s、87s。面對這些牌，A2o 很多時候只要守住 A high 就能贏。',
        '這也解釋了為什麼不能看到 BTN 推得更寬，就單純猜他少了很多 A。光看 A3 到 AK 的組合占比，CO 約 43%，BTN 反而約 45%。差別在於其餘那些牌裡，小對子少了，A high 能領先的散牌多了。',
      ],
      chart:chart('拿 A2 跟注全下，同花性值多少？',()=>[
        ['CO　A2o',value(vsCOJam,'A2o','C')],['BTN　A2o',value(vsBTNJam,'A2o','C')],
        ['CO　A2s',value(vsCOJam,'A2s','C')],['BTN　A2s',value(vsBTNJam,'A2s','C')],
      ],'遇到 CO，就算有同花也只到接近打平。遇到 BTN，連不同花都已經有半個大盲的跟注收益。',null,'bb'),
    },
    {
      title:'同花連張這次有沒有跟著進來？',
      paragraphs:[
        'T9s 沒有 A high 這個優勢。BTN 多推 K9s、J9s、QTo 的時候，它還是落後，有些情況連中一對也贏不了。',
        '把它和 QTo 對照。QTo 同樣沒辦法靠 A high 攤牌，但遇到 T8s、T9s，雙方都中 T 時，Q 踢腳常常是好消息。這也讓 QTo 有機會跨過跟注門檻。',
        '光靠其中一兩手對抗，無法算出整個跟注 EV。最後還是要看大盲拿著這一手，面對對方所有可能推的組合，平均能分到多少。',
      ],
      chart:chart('換成兩手沒有 A 的牌，跟注 EV 怎麼變？',()=>[
        ['CO　T9s',value(vsCOJam,'T9s','C')],['BTN　T9s',value(vsBTNJam,'T9s','C')],
        ['CO　QTo',value(vsCOJam,'QTo','C')],['BTN　QTo',value(vsBTNJam,'QTo','C')],
      ],'T9s 雖然改善了，還是略低於跟注門檻。QTo 則從棄牌變成可以跟注全下。',null,'bb'),
    },
  ],
  rule:'面對蓋過自己的全下，先扣掉對手一定會拿回去的錢。比較範圍時，從自己最怕的牌、最想遇到的牌各挑一組，看它們的占比怎麼變。',
  transfer:'這一桌 BB 拿 22 對 CO 開 2bb 會怎麼做？既然不想跟注全下，也該棄牌嗎？',
  resolution:'遇到 2bb，BB 反而直接推 11bb，期望約賺 1.11bb。CO 已經把部分小對子拿去直接推，留在開池裡的牌還有機會棄掉。同一個對手、同一副 22，能不能讓對手蓋牌，決定了這兩題要分開學。',
};

export const defence={smallBlindOpen,isolateEight,bigBlindSplit,bigBlindCap};
