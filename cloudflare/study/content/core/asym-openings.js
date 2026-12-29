import {chart} from '../../lesson-chart.js';
import {tags,rate,value,delta,share} from './asym-metrics.js';

const buttons=['f8051-BTN','f7941-BTN','f7949-BTN'];
const smallCalls=['ft-8051-BTN-SB-RAI','ft-7941-BTN-SB-RAI','ft-7949-BTN-SB-RAI'];
const bigCalls=['ft-8051-BTN-BB-RAI','ft-7941-BTN-BB-RAI','ft-7949-BTN-BB-RAI'];
const atSmallBlind=(ids,measure)=>ids.map((id,i)=>['SB '+[10,15,20][i]+'bb',measure(id)]);

const buttonSmallBlind={
  topic:'chip_rfi',id:'core-asym-button-small-blind',
  title:'小盲越深，為什麼大盲反而敢拿 A7o 跟注全下？',
  aim:'固定 BTN 和 BB 的碼量，從 22 的去向推回大盲看到的全下範圍',
  tags:[...tags,'RFI','BTN','SB','BB','25bb'],
  focus:'22',nodeIds:[...buttons,...smallCalls,...bigCalls],
  focusByNode:Object.fromEntries([...smallCalls,...bigCalls].map(id=>[id,'A7o'])),
  intro:'BTN 25bb 拿到 22，BB 有 45bb。第一桌 SB 只剩 10bb，下一桌換他有 15bb，最後一桌有 20bb。三桌都棄牌到 BTN，直接推的話，大盲永遠有能力跟滿 25bb。那小盲的籌碼會影響多少？',
  question:'如果 SB 已經蓋了，大盲還有必要回頭看他原本有多少籌碼嗎？',
  feedback:'要。BTN 決定開多大的時候，還不知道小盲會棄牌。等輪到大盲，小盲的碼量已經影響了 BTN 願意推哪些牌。三桌前五家的籌碼也不同，下面先看哪些手牌換了打法，不能把每一點差距都歸給小盲。',
  sections:[
    {
      title:'先看 22 最想打哪一種底池',
      paragraphs:[
        '假設你拿 22，對手有 QTo。你現在有一對，可是翻到 Q 或 T 就可能被反超。第一桌 BTN 推，SB 拿 QTo 約六成半會棄牌。如果小盲棄牌，換大盲拿 QTo，這一桌大盲每次都棄牌。能讓這兩張高牌不看公共牌就退出，是 22 推的一大好處。',
        '假設 BTN 推，只有 SB 跟。第一桌多出來的 15bb 會退回來，打的是 22bb 的底池。第三桌就得拿 20bb 去打 42bb 的底池。偷成功同樣只賺 2.5bb，被跟注時要負擔的籌碼卻多了一倍。',
        '只看前兩桌，推分別比開 2bb 多賺約 0.10 和 0.07bb。換成第三桌，推依然勝過開池，卻輸給棄牌。這就是比較尺寸時最容易漏掉的一個選項。',
        '同一桌換成 65s，調整方向卻相反。小盲有 10bb 時，BTN 開到 2bb 要虧 0.013bb。小盲有 20bb 時，開池反而賺 0.026bb。兩家能打得更深，22 少了直接推的好處，65s 卻可以保留翻牌後做順子、同花和強聽牌的機會。',
      ],
      chart:chart('BTN 拿 22 直接推，相對棄牌的 EV',()=>atSmallBlind(buttons,id=>value(id,'22','RAI')),
        'SB 到 20bb 時，開池也會虧約 0.12bb。這手牌直接退出開池範圍。',null,'bb'),
    },
    {
      title:'小盲跟注全下的範圍變緊，怎麼推得更少了？',
      paragraphs:[
        'SB 從 10bb 加到 20bb，面對這一推，願意跟注全下的牌從約 23% 降到 17%。單看這一項，偷到小盲的機會的確變高了。',
        '但 BTN 還要過大盲這一關。把兩家拆開看，SB 的數字是剛看到全下時的決定，BB 的數字則限定 SB 已經棄牌。兩個比例不能直接相加。',
        '所以要分開估兩件事。第一，兩家都棄牌的機會究竟有沒有上升？第二，就算多偷到幾次，多賺的 2.5bb 能不能補回小盲跟注時多打的籌碼？',
      ],
      chart:chart('BTN 推後，各自輪到決定時的跟注率',()=>[
        ['第一桌 SB',rate(smallCalls[0],'C')],['第一桌 BB',rate(bigCalls[0],'C')],
        ['第三桌 SB',rate(smallCalls[2],'C')],['第三桌 BB',rate(bigCalls[2],'C')],
      ],'小盲愈來愈少跟注全下，大盲卻多跟注全下約 6%。大盲需要補的籌碼從頭到尾都一樣。','call'),
    },
    {
      title:'把 BTN 推出去的牌當成一整副範圍來看',
      paragraphs:[
        '三桌的 BTN 直接推了 5.2%、2.1%、0.5%。這次先把棄牌和開池的牌拿掉，看看剩下的全下裡，哪些牌會壓制 A7o。',
        '碰到 A8 到 AK，只要雙方都中 A，A7o 的第二張通常派不上用場。這些牌要照實際組合數來算。A9o 有 12 組，第二桌推了約一半，就只算約 6 組。下圖還沒扣掉大盲自己手上的那張 A。',
        '第三桌很少直接推，剩下的牌卻未必更強。像 AA、KK 可以留在開池的範圍裡等盲位再推。要判斷 A7o 能不能跟注全下，關鍵是全下裡還剩下多少會壓住它的 A。',
      ],
      chart:chart('BTN 全下的組合中，A8 到 AK 占多少？',
        ()=>atSmallBlind(buttons,id=>share(id,'RAI',h=>/^A[KQJT98]/.test(h))),
        '小盲 10bb 時，約每三組就有一組大 A。到 20bb 時，這一類剩下約五分之一。','jam'),
    },
    {
      title:'少掉的大 A，換成了什麼？',
      paragraphs:[
        '回到第一手 22。它在最後一桌已經棄牌，那小對子占全下的比重，應該也跟著掉才對？',
        '把 22 到 55 合起來，實際推的組合從約 21 組縮到 4 組。但整個全下範圍縮得更快，從約 69 組縮到不到 7 組，最後光 33 和 44 就占了一半以上。',
        '拿 A7o 對這兩手都有兩張高牌能反超。跟撞到 A9o 相比，連中 A 這條路都重新打開了。單看全下頻率，很容易把這個變化讀反。',
      ],
      chart:chart('BTN 全下的組合中，22 到 55 占多少？',
        ()=>atSmallBlind(buttons,id=>share(id,'RAI',h=>['22','33','44','55'].includes(h))),
        '小對子的組數變少，占比卻提高。站在跟注全下的那一邊，後者才是比較有用的資訊。','jam'),
    },
    {
      title:'最後才看大盲手上的 A7o',
      paragraphs:[
        'SB 棄牌後，BB 已經放了 1bb，再補 24bb 可以打 51.5bb 的底池。把平分底池也算進去，三桌需要的平均底池份額都是 46.6%。',
        '前面只拆了兩類牌，現在把大盲手上的牌會擋掉哪些組合、其他牌的勝率都交回完整的解。直接比較跟注相對棄牌能多拿多少籌碼。',
        '中間那桌，A7o 約有四成半會跟注全下，EV 差也只有百分之一個大盲上下。讀成剛好在邊界就夠了，這麼小的差距也可能受求解收斂影響。',
      ],
      chart:chart('SB 棄牌後，BB 拿 A7o 跟注的 EV',()=>atSmallBlind(bigCalls,id=>value(id,'A7o','C')),
        '同樣的價格，從明顯該棄牌走到可以跟注全下。改變的是大盲跟注後會看到哪些牌。',null,'bb'),
    },
  ],
  rule:'面對很少出現的全下，先找出哪些強牌留在小尺寸，再用剩下的組合評估自己常被壓制，還是常有兩張高牌可追。',
  transfer:'回到 BTN，既然 22 從推變成蓋，65s 也要跟著收掉嗎？',
  resolution:'剛好反過來。小盲 10bb 時，65s 開 2bb 約虧 0.013bb，到 20bb 反而賺 0.026bb。它可以開池，保留翻出順子、同花或強聽牌的機會。拿掉一部分全下，不代表每一種手牌都要同步收緊。',
};

const coDeep='f8037-CO',coMiddle='f8049-CO';
const deepButton='ft-8037-CO-BTN-R2p1',middleButton='ft-8049-CO-BTN-R2p1';
const deepSmall='ft-8037-CO-SB-R2p1',middleSmall='ft-8049-CO-SB-R2p1';
const deepBig='ft-8037-CO-BB-R2p1',middleBig='ft-8049-CO-BB-R2p1';

const cutoffDepth={
  topic:'chip_rfi',id:'core-asym-cutoff-depth',
  title:'CO 都有 64bb，為什麼大盲換個人就要少開一些牌？',
  aim:'從後面三家的再加注尺寸，找出開池範圍裡最受影響的幾手牌',
  tags:[...tags,'RFI','CO','BB','22bb','34bb','64bb'],
  focus:'54s',nodeIds:[coDeep,coMiddle,deepButton,middleButton,deepSmall,middleSmall,deepBig,middleBig],
  focusByNode:{[deepBig]:'ATo',[middleBig]:'ATo'},
  intro:'你在 CO 有 64bb，拿到 54s。第一桌身後依序是 BTN 46bb、SB 52bb、BB 34bb。第二桌是 BTN 52bb、SB 46bb、BB 22bb。兩桌都沒有人可以把你淘汰，最多也都只會打到 52bb。',
  question:'同樣開 2.1bb，哪一桌更容易遇到後面的人直接推？',
  feedback:'先看後面三家各自怎麼回應。遇到一次平跟、一次非全下 3bet 和一次全下，54s 能把勝率打出來的機會差很多。',
  sections:[
    {
      title:'先把 CO 願意開的牌攤開',
      paragraphs:[
        '兩桌都採用同一個開池尺寸。大盲 34bb 時，54s 開池約賺 0.07bb，幾乎每次都開。換到另一桌，開池與棄牌的 EV 很接近，54s 只在六成多的時候開池。',
        '這個差異放在整個範圍裡有多大？把所有手牌依組合數加權，兩桌的開池率從 37.2% 降到 35.1%，相差約 2.1%。',
        '54s 滿打滿算也只有四組。這種調整要累積很多手牌才看得出來。與其直接背一張比較緊的表，先找出身後哪個位置的行動變化最大。',
      ],
      chart:chart('CO 開到 2.1bb 的比例',()=>[
        ['BB 34bb',rate(coDeep,'R2.1')],['BB 22bb',rate(coMiddle,'R2.1')],
      ],'開池頻率差約 2%，換算成 1,326 種兩張底牌的組合，相當於少開了約 28 組。','raise'),
    },
    {
      title:'BTN 和 SB 對調了，先看他們會怎麼 3bet',
      paragraphs:[
        'BTN 平跟後若能進入翻後，每一街都能最後行動。SB 平跟卻要先行動，也有可能把 BB 一起帶進來。這兩家就算碼量相近，平跟和加注的理由也有差別。',
        '先看最會影響 CO 開小牌的壓力來源之一。BTN 看到開池直接非全下 3bet，或 BTN 棄牌後 SB 非全下 3bet，各自占多少？',
        'BTN 的尺寸從 6.82bb 換到 7.35bb，兩桌的 SB 則都是 7.87bb。兩家平跟都略少，直接推也都不到 1%。至少就加注頻率來看，這兩席的變化很小。',
      ],
      chart:chart('輪到 BTN 或 SB 時，非全下 3bet 的比例',()=>[
        ['第一桌 BTN',rate(deepButton,'R6.82')],['第二桌 BTN',rate(middleButton,'R7.35')],
        ['第一桌 SB',rate(deepSmall,'R7.87')],['第二桌 SB',rate(middleSmall,'R7.87')],
      ],'每家各有自己的分母。先在同一個位置比較，就不會把前面有人入池的情況一起算進來。','raise'),
    },
    {
      title:'面對 CO 開池，哪一家最常直接推？',
      paragraphs:[
        '如果擔心 54s 被推走，先比較每一家的直接推。BTN 這兩桌都很少拿四五十個大盲去搶這一池，SB 同樣很少推。輪到 BB，第一桌就比前兩家多，第二桌的差距更明顯。',
        '這裡有個細節。BTN 面對開池時，還不知道兩盲會不會棄牌。換到 BB 這一桌，BTN 和 SB 都已經棄牌，BB 只要面對 CO。把每一家的全下率直接加起來，會多算那些根本輪不到 BB 單挑的情況。'
      ],
      chart:chart('面對 CO 開 2.1bb，各自第一個防守時直接推的比例',()=>
        [[deepButton,deepSmall,deepBig],[middleButton,middleSmall,middleBig]].flatMap((group,i)=>
          group.map((id,j)=>[(i?'第二桌':'第一桌')+' · '+['BTN','SB','BB'][j],rate(id,'RAI')])
        ),'兩桌最多的都是 BB，接著看全下增加時，他原本用小尺寸加注的牌去了哪裡。圖上顯示 0 也可能是極低頻率四捨五入。','jam'),
    },
    {
      title:'大盲少了 12bb，多了哪一種反擊？',
      paragraphs:[
        '現在讓 BTN 和 SB 都棄牌。BB 已經放了 1bb，再補 1.1bb 就能看翻牌。兩桌他都跟了六成多，也都只棄牌兩成左右。',
        '但加注這一段完全變了。34bb 時可以加到 8.4bb，留 25.6bb 打翻後。22bb 時如果加到 7.35bb，對手一跟，身後只剩 14.65bb，底池已經有 16.2bb。',
        '開池的人若拿 54s，遇到非全下 3bet 還能比較補多少錢、跟了能再贏多少。遇到全下，連看翻牌再決定要不要投下剩餘籌碼的機會都沒有。兩桌直接被打出底池的壓力差在這裡。',
      ],
      chart:chart('只剩 BB，對 CO 的 3bet 怎麼分？',()=>[
        ['34bb 加到 8.4bb',rate(deepBig,'R8.4')],['34bb 全下',rate(deepBig,'RAI')],
        ['22bb 加到 7.35bb',rate(middleBig,'R7.35')],['22bb 全下',rate(middleBig,'RAI')],
      ],'兩種加注合起來差約 3%。單看全下，卻從大約四十次一次，增加到八次一次。',['raise','jam','raise','jam']),
    },
    {
      title:'大盲多推的牌，先找 ATo',
      paragraphs:[
        'ATo 擋住一部分 AA、AK、AQ 和 TT。推出去，像 KQ、QJ 這種就算現在落後，還有不少翻盤機會的牌也得決定要不要跟注全下。要是被更好的 A 跟注，自己那張 T 通常就很重要。',
        '34bb 時把這一整段籌碼推進去，代價太高，ATo 大多用跟的。換成 22bb，推和非全下 3bet 都贏過平跟，兩個加注尺寸彼此只差約 0.02bb。',
        '拿 KQs 對照。它能中大對，也有同花和順子的發展，平跟留下 CO 比較差的 K 和 Q 很有價值。22bb 時它反而有約 96% 平跟。把大盲新增的全下統稱為所有大牌往前推，就會漏掉這個差別。',
      ],
      chart:chart('BB 直接推比平跟多賺多少？',()=>[
        ['34bb ATo',delta(deepBig,'ATo','RAI','C')],['22bb ATo',delta(middleBig,'ATo','RAI','C')],
        ['34bb KQs',delta(deepBig,'KQs','RAI','C')],['22bb KQs',delta(middleBig,'KQs','RAI','C')],
      ],'ATo 從平跟明顯較好，變成全下明顯較好。KQs 在第二桌兩個選項很接近。',null,'bb'),
    },
    {
      title:'回到 CO，先檢查哪幾手？',
      paragraphs:[
        '低同花連張、小對子和弱同花 K 都可能想便宜看翻牌。但 65s 和 54s 只差一級，能做出的順子、兩對，以及只中一對時打得過的牌也不一樣。',
        '把 54s 的上下各找一手比較，再加進 22 和 K2s。下圖只看第二桌，正數表示開池仍比蓋牌好。',
        '兩桌同時交換了 BTN 和 SB 的碼量，無法得知光是 BB 變短會讓 54s 少賺多少。兩桌最常直接推的都是 BB。位置一樣，推的頻率卻從約四十手一次變成約八手一次，這對要便宜看翻牌的牌特別重要。',
        '對照 A9o。兩桌開池都賺約 0.21bb，也都每次開池。這張 A 能擋掉幾組大盲會用來全下的 ATo。大盲更常推，先檢查靠便宜看翻牌才有利潤的手牌，別把原本能穩定獲利的 A9o 一起拿掉。',
      ],
      chart:chart('BB 22bb 這桌，CO 開 2.1bb 的 EV',()=>[
        ['65s',value(coMiddle,'65s','R2.1')],['54s',value(coMiddle,'54s','R2.1')],
        ['43s',value(coMiddle,'43s','R2.1')],['22',value(coMiddle,'22','R2.1')],['K2s',value(coMiddle,'K2s','R2.1')],
      ],'65s 仍有一點利潤，54s 已經貼近零，22 掉得更明顯。越接近零的牌越不必執著於精確混合比例。',null,'bb'),
    },
  ],
  rule:'自己蓋過全桌，還是要把後面的人分開看。找出哪一家常常直接推，再回頭檢查原本靠看翻牌才有利潤的手牌。',
  transfer:'如果改拿 A9o，看到 BB 變短，也要把它一起往棄牌區移嗎？',
  resolution:'兩桌的 A9o 開池都約賺 0.21bb，也都全開。手上有一張 A，本來就少碰到一些會用 A 再加注的組合。用這手牌當對照，可以提醒自己把調整集中在真正接近邊界的牌。',
};

const twoLJ='f8080-LJ',twoCO='f8084-CO',fourCO='f8080-CO',fourHigh='f7965-CO';
const isoButton='ft-7965-CO-BTN-RAI',isoSmall='ft-7965-CO-SB-RAI',closeBig='ft-7965-CO-BB-RAI';

const lastOrbit={
  topic:'chip_short_rfi',id:'core-asym-last-orbit',
  title:'剩 2bb，該拿 Q4o 還是 64s 推？',
  aim:'從超短碼全下的底池賠率，分辨靠偷盲、靠攤牌和面對多人時的差別',
  tags:[...tags,'RFI','LJ','CO','BB','2bb','4bb','短碼'],
  focus:'64s',nodeIds:[twoLJ,twoCO,fourCO,fourHigh,isoButton,isoSmall,closeBig],
  focusByNode:{[isoButton]:'A8o',[isoSmall]:'A8o',[closeBig]:'Q4o'},
  intro:'剩兩個大盲，棄牌到你。這種時候看到 Q4o，可能會覺得至少有一張大牌。換成 64s，靠做順子或同花的機會好像也不錯。只夠推一次，哪一手比較值得？',
  question:'如果大盲很少棄牌，把最後 2bb 推進去，需要一半的勝率嗎？',
  feedback:'先假設其他人都蓋，只有大盲跟。底池裡另有小盲的 0.5bb 和 1bb 前注。你出 2bb，可以分 5.5bb，拿到約 36.4% 的底池就回本了。',
  sections:[
    {
      title:'籌碼越少，兩邊都拿到好價格',
      paragraphs:[
        '假設你在 LJ 推 2bb，只有大盲跟注。兩人各放 2bb，加上小盲的 0.5bb 和前注 1bb，最後底池有 5.5bb。你需要拿回 2bb，打平要有 36.4% 的權益。換到大盲，已經放了 1bb，只需再補 1bb，同一個底池有 18.2% 就能跟。',
        '如果推 4bb，大盲要補 3bb，最後底池 9.5bb。把這兩個情況擺在一起。這張圖是固定只有大盲跟注的試算，先不把其他人加入或大盲棄牌算進來。',
        '所以你剩 2bb 能推得很寬，完全可以和大盲也願意用很寬的範圍跟注全下同時成立。只要有足夠的額外籌碼在底池裡，就算兩家都攤牌，雙方都可能比自己棄牌划算。',
      ],
      chart:chart('假設只有 BB 跟注，各自需要的底池份額',()=>[
        ['推 2bb 的人',+(200/5.5).toFixed(1)],['BB 補 1bb',+(100/5.5).toFixed(1)],
        ['推 4bb 的人',+(400/9.5).toFixed(1)],['BB 補 3bb',+(300/9.5).toFixed(1)],
      ],'開池方和大盲各自只計算還要投入的籌碼。已經放出去的大盲，蓋牌也拿不回來。',['jam','call','jam','call']),
    },
    {
      title:'多了兩家在後面，怎麼都推六成？',
      paragraphs:[
        '先看 2bb。LJ 後面還有五家，碼量依序是 14、4、18、8、16bb。另一桌輪到 CO，後面只有 16、4、6bb 三家。兩桌都只能在全下和棄牌之間選。',
        '再找兩桌 CO 4bb，一桌身後是 18、8、16bb，另一桌是 12、14、16bb。比起只換位置，能不能用 2bb 去爭那 2.5bb，對這幾張表的影響還大得多。',
        '但前兩桌的全下率只差一點點，就表示抓一張 2bb 的表到處用，都會拿同樣的牌推嗎？',
      ],
      chart:chart('棄牌到 LJ 或 CO，直接推的比例',()=>[
        ['LJ 2bb',rate(twoLJ,'RAI')],['CO 2bb',rate(twoCO,'RAI')],
        ['CO 4bb 甲',rate(fourCO,'RAI')],['CO 4bb 乙',rate(fourHigh,'RAI')],
      ],'兩個 2bb 的情境連身後碼量也有差別。接下來找的是這兩桌換了哪些牌，不能把差異全算在位置上。','jam'),
    },
    {
      title:'64s 的四組，怎麼跟 Q4o 的十二組交換？',
      paragraphs:[
        'LJ 這桌，53s、64s、74s 都推，Q4o 棄牌。CO 這桌，前面三手全部棄牌，Q4o 卻推了。三手同花牌各有四組，合計剛好等於一手不同花牌。',
        '如果只剩一家用很寬的牌跟，Q 有時什麼都沒中也能贏。多一個對手拿著大牌，Q high 直接贏的機會就小很多，遇到更好的 Q，連中 Q 都嫌不夠。64s 偶爾可以做成一手把兩個人都打敗的牌。',
        '這是理解兩類牌的角度。兩桌沒有逐家跟注的完整比較，不能據此認定 LJ 一定被幾家跟注全下。能驗證的是，連同花連張 76s 在 LJ 這桌也多賺了約 0.08bb，A2o 和 K7o 卻都在 CO 這桌賺更多。',
      ],
      chart:chart('只剩 2bb，直接推比棄牌多賺多少？',()=>[
        ['LJ 64s',value(twoLJ,'64s','RAI')],['CO 64s',value(twoCO,'64s','RAI')],
        ['LJ Q4o',value(twoLJ,'Q4o','RAI')],['CO Q4o',value(twoCO,'Q4o','RAI')],
      ],'64s 和 Q4o 剛好在零的兩側互換。手牌只有一點點優勢，足以讓全部直接推或全部棄牌的顏色完全不同。',null,'bb'),
    },
    {
      title:'剩 4bb，輪到後面的人做選擇',
      paragraphs:[
        '拿第二桌 CO 4bb 來看。推了以後，BTN 12bb 拿 A8o 幾乎全部直接推，BTN 棄牌後，SB 14bb 拿 A8o 也幾乎全部直接推。這是想讓後面的人放棄一起分主池的機會。',
        '如果他們都棄牌，BB 16bb 就不用處理有人再加注的問題。剛剛算出補 3bb 只需要約 31.6%，實際上 BB 有超過八成的牌願意跟注全下。',
        '同樣一手 Q4o，CO 先推要虧約 0.16bb，輪到 BB 跟注全下卻能賺約 0.44bb。這時候說「Q4o 打不了 4bb」，少了最關鍵的資訊。誰已經放了錢，誰還要過三家？',
      ],
      chart:chart('CO 推 4bb，前面依序棄牌，各家拿 Q4o 平跟的 EV',()=>[
        ['BTN 12bb',value(isoButton,'Q4o','C')],['SB 14bb',value(isoSmall,'Q4o','C')],
        ['BB 16bb',value(closeBig,'Q4o','C')],
      ],'BTN 和 SB 還可能被後面的人加注。BB 付得最少，也確定補完就可以直接看完五張牌。',null,'bb'),
    },
  ],
  rule:'超短碼先算已經在底池裡的錢。比較兩手邊緣牌時，再看大牌能不能靠牌高贏，還是常需要同時打贏好幾家。',
  transfer:'4bb 的 CO 如果拿 K7o 和 76s，還適合直接套用剛才 2bb 的偏好嗎？',
  resolution:'兩桌 K7o 都能賺 0.3bb 以上，76s 推卻都略虧。兩手都有一張 7，拿 K 就多了不少不用成順也能贏的方式。起始成本從 2bb 變成 4bb，再檢查一次攤牌能分到多少，不要把剩兩個盲的邊界往上搬。',
};

const shortTable='as20-BTN',longTable='f7965-BTN';
const smallShort='as20-SB-jam',smallLong='ft-7965-BTN-SB-RAI';
const bigShort='as20-BB-jam',bigLong='ft-7965-BTN-BB-RAI';
const smallShortOpen='as20-SB-open',smallLongOpen='ft-7965-BTN-SB-R2';
const bigShortOpen='as20-BB-open',bigLongOpen='ft-7965-BTN-BB-R2';

const buttonShortBig={
  topic:'chip_short_rfi',id:'core-asym-button-short-big',
  title:'BTN 12bb 都推約 27%，98s 和 99 為什麼對調了？',
  aim:'固定小盲 14bb，從大盲的跟注成本解釋 BTN 哪些牌該直接推，哪些牌值得開池',
  tags:[...tags,'RFI','BTN','SB','BB','4bb','12bb','16bb'],
  focus:'98s',nodeIds:[shortTable,longTable,bigShort,bigLong,bigShortOpen,bigLongOpen,
    smallShort,smallLong,smallShortOpen,smallLongOpen],
  focusByNode:{[bigShort]:'64s',[bigLong]:'64s',[bigShortOpen]:'64s',[bigLongOpen]:'64s',
    [smallShort]:'A8o',[smallLong]:'A8o'},
  intro:'BTN 12bb，SB 14bb。大盲第一桌剩 4bb，第二桌有 16bb。棄牌到 BTN，拿 98s 會想開到 2bb 還是直接推？換成 99 呢？',
  question:'假如兩桌全下的比例一樣，是不是練熟其中一張表就好了？',
  feedback:'兩桌有些牌確實可以一起學。像 QQ 都開池，JTo 都直接推。但 98s、99 和 44 在兩個尺寸之間移動的方向和幅度很不一樣。',
  sections:[
    {
      title:'先把兩桌共同的部分留下',
      paragraphs:[
        'BTN 都要先過同一個 14bb 的 SB。如果 SB 願意跟，兩桌都可能輸掉整副籌碼。這也是為什麼第一桌不能直接拿 4bb 的全下範圍來套。',
        '第一桌大盲只有 4bb，第二桌大盲已經有足夠籌碼跟注 12bb 全下。把兩桌 BTN 的全下比例畫出來，幾乎看不出差別。連開池也只從約 13% 降到 11%。',
        'SB 的回應剛好可以當對照。第一桌他跟了約 24%。第二桌除了跟，還可以再推到 14bb，兩個選項加起來約 23%。這一關的總防守量接近。',
      ],
      chart:chart('棄牌到 BTN，剩 12bb 時的全下率',()=>[
        ['BB 4bb',rate(shortTable,'RAI')],['BB 16bb',rate(longTable,'RAI')],
      ],'這兩個比例告訴你全下要分到多少組牌。接著才要決定，同花連張和口袋對各占多少。','jam'),
    },
    {
      title:'拿 98s 推，究竟能讓哪些牌棄牌？',
      paragraphs:[
        '假設小盲棄牌。大盲只有 4bb 的時候，面前雖然寫著 BTN 全下 12bb，但他只要補 3bb 就能打 9.5bb 的底池。多出來的 8bb 會退回給 BTN。',
        '換成有 16bb 的大盲，要補 11bb 去打 25.5bb。跟注要回本，需要的底池份額從 31.6% 升到 43.1%。現在連 64s、Q4o 這兩手都從跟注全下變成棄牌。',
        '98s 讓 Q4o 棄牌有什麼好處？例如公共牌是 K♠️J🔷7❤️5☘️2♠️，雙方都沒中對，卻是 Q4o 贏。讓 64s 棄牌也有價值，少給原本落後的對手靠中對反超的機會。',
      ],
      chart:chart('SB 棄牌後，BB 面對 BTN 全下的跟注率',()=>[
        ['BB 4bb',rate(bigShort,'C')],['BB 16bb',rate(bigLong,'C')],
      ],'大盲比較短，直接推能讓他放棄的牌也少很多。對 98s 這種攤牌不一定贏的牌特別重要。','call'),
    },
    {
      title:'同樣是 98s，開池留下什麼機會？',
      paragraphs:[
        '如果 BTN 開到 2bb，4bb 的大盲可以只補 1bb。實際上他約 64% 平跟，約 31% 再推。平跟的時候，底池 5.5bb，後手只剩 2bb，BTN 仍然可以先看翻牌再決定要不要投入。',
        '還有一個常被忽略的好處。兩桌開到 2bb 以後，SB 都有兩成多直接推回來。這時 BTN 可以選擇只損失開池的錢。直接推就沒有這個退路了。',
        '換到 16bb 的大盲，對 2bb 開池已經棄牌 37%，面對全下卻棄掉超過七成。第二桌開池也賺，直接推能讓大盲更多牌棄牌。把兩條路各自的 EV 放在一起，就知道為什麼 98s 會換尺寸。',
        'BTN 把 98s 換成 87s。大盲只有 4bb 時，這手連開到 2bb 都要虧 0.050bb，直接棄牌。大盲有 16bb 時，開到 2bb 賺 0.030bb，全下賺約 0.036bb。後一桌兩個尺寸差距很小，先記得前一桌能開 98s 卻不能開 87s。',
      ],
      chart:chart('BTN 拿 98s，開池和全下各自的 EV',()=>[
        ['4bb 開池',value(shortTable,'98s','R2')],['4bb 全下',value(shortTable,'98s','RAI')],
        ['16bb 開池',value(longTable,'98s','R2')],['16bb 全下',value(longTable,'98s','RAI')],
      ],'列首是大盲的碼量。第一桌推會虧，第二桌則連開池都賺，只是直接推多賺約 0.06bb。',null,'bb'),
    },
    {
      title:'99 和 44 都是口袋對，怎麼走不同方向？',
      paragraphs:[
        '拿 99 再看一次。同樣是大盲用很寬的範圍跟注全下，98s 有時連比高牌都會輸，99 卻很樂意立刻跟這些牌攤牌。大盲變深、面對全下棄掉更多弱牌以後，開池把那些牌留下來就比較有吸引力。',
        '44 難處理的地方是，大盲的 76o、T8o、Q9o 都有兩張高牌能反超它。這三手在 4bb 那桌都跟注全下，換到 16bb 那桌卻都棄牌。換成 99，T8 就只剩一張高牌。',
        '第一桌 44 幾乎都開池，卻只比推多賺約 0.002bb。這樣的差距可能受求解收斂影響。真正值得記的是第二桌，44 明顯傾向推，99 則願意把對手留在底池裡。',
      ],
      chart:chart('BTN 直接推比開 2bb 多賺多少？',()=>[
        ['4bb　99',delta(shortTable,'99','RAI','R2')],['16bb　99',delta(longTable,'99','RAI','R2')],
        ['4bb　44',delta(shortTable,'44','RAI','R2')],['16bb　44',delta(longTable,'44','RAI','R2')],
      ],'正數偏向直接推，負數偏向開池。比較兩手口袋對時，先想像大盲會拿哪些兩張高牌繼續。',null,'bb'),
    },
    {
      title:'小盲也會跟著換打法',
      paragraphs:[
        '現在坐到 SB，拿 A8o 看到 BTN 推 12bb。第一桌 BB 只剩 4bb，SB 跟到 12bb 就能看完五張牌。第二桌 BB 還有 16bb，SB 就算只跟，也可能再被要求補 2bb。',
        'SB 可以乾脆推到 14bb，讓 BB 一開始就得決定要不要跟滿。多推的 2bb 只有 BB 跟進來才會形成邊池，也只有 SB 和 BB 能分到。',
        '第二桌 A8o 大部分直接推，平跟和推的 EV 卻非常接近。若只比較兩桌小盲的跟注率，會誤以為第二桌小盲收得很緊，其實有不少牌移到另一個動作去了。',
      ],
      chart:chart('BTN 全下後，SB 拿 A8o 怎麼繼續？',()=>[
        ['4bb　跟注',rate(smallShort,'C','A8o')],['16bb　跟注',rate(smallLong,'C','A8o')],
        ['16bb　再推',rate(smallLong,'RAI','A8o')],
      ],'第一桌沒有更深的對手，SB 跟下去就已經封住所有加注空間。第二桌才有兩種選擇。',['call','call','jam']),
    },
  ],
  rule:'兩盲一深一淺，先確認哪一家能跟滿，再看另一家只要補多少就能跟注。全下打掉兩張高牌的價值，會隨你手上的對子大小改變。',
  transfer:'把 98s 換成 87s。大盲只有 4bb 時，也可以照樣開池嗎？',
  resolution:'這手連開池都虧約 0.05bb，直接棄牌。到大盲 16bb 的那桌，開池和全下都賺約 0.03bb。相鄰兩手同花連張的調整方向類似，但會不會先跨過棄牌這條線，還要看各自的 EV。',
};

export const openings={buttonSmallBlind,cutoffDepth,lastOrbit,buttonShortBig};
